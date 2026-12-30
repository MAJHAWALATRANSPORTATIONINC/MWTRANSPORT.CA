"""Driver accounts, guest sends, dispatch review, trips, and route conditions."""

from __future__ import annotations

import base64
import hashlib
import hmac
import io
import json
import os
import secrets
import time
from datetime import datetime, timezone
from typing import Any

import bcrypt
import httpx
from fastapi import APIRouter, File, Form, Header, HTTPException, Request, UploadFile
from pydantic import BaseModel, Field

import dispatch_store as store

router = APIRouter()

_login_hits: dict[str, list[float]] = {}
_conditions_cache: dict[str, tuple[float, dict[str, Any]]] = {}
_geo_cache: dict[str, tuple[float, float]] = {}


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


def _jwt_secret() -> str:
    secret = os.environ.get("JWT_SECRET", "").strip()
    if not secret:
        raise HTTPException(status_code=503, detail="Driver accounts are not configured")
    return secret


def _b64(data: bytes) -> str:
    return base64.urlsafe_b64encode(data).rstrip(b"=").decode("ascii")


def make_token(driver_id: str) -> str:
    header = _b64(json.dumps({"alg": "HS256", "typ": "JWT"}).encode())
    payload = _b64(json.dumps({"sub": driver_id, "exp": int(time.time()) + 60 * 60 * 24 * 30}).encode())
    sig = _b64(hmac.new(_jwt_secret().encode(), f"{header}.{payload}".encode(), hashlib.sha256).digest())
    return f"{header}.{payload}.{sig}"


def read_token(token: str) -> str:
    try:
        header, payload, sig = token.split(".")
        expected = _b64(hmac.new(_jwt_secret().encode(), f"{header}.{payload}".encode(), hashlib.sha256).digest())
        if not hmac.compare_digest(sig, expected):
            raise ValueError("bad sig")
        padded = payload + "=" * (-len(payload) % 4)
        data = json.loads(base64.urlsafe_b64decode(padded.encode()))
        if int(data["exp"]) < time.time():
            raise ValueError("expired")
        return str(data["sub"])
    except Exception as exc:
        raise HTTPException(status_code=401, detail="Sign in required") from exc


def current_driver(authorization: str | None) -> dict[str, Any]:
    if not authorization or not authorization.lower().startswith("bearer "):
        raise HTTPException(status_code=401, detail="Sign in required")
    driver_id = read_token(authorization.split(" ", 1)[1].strip())
    driver = store.fetchone("SELECT * FROM drivers WHERE id = ?", (driver_id,))
    if not driver or driver["status"] != "approved":
        raise HTTPException(status_code=403, detail="Account is not approved")
    return driver


def _client_ip(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for", "")
    if forwarded:
        first = forwarded.split(",")[0].strip()
        if first:
            return first
    if request.client and request.client.host:
        return request.client.host
    return "unknown"


def _pin_matches(given: str) -> bool:
    expected_hash = os.environ.get("DISPATCH_ADMIN_PIN_SHA256", "").strip().lower()
    salt = os.environ.get("DISPATCH_ADMIN_PIN_SALT", "").strip()
    if expected_hash:
        digest = hashlib.sha256(f"{salt}:{given}".encode()).hexdigest()
        return hmac.compare_digest(digest, expected_hash)
    pin = os.environ.get("DISPATCH_ADMIN_PIN", "").strip()
    if not pin:
        return False
    return hmac.compare_digest(hashlib.sha256(given.encode()).digest(), hashlib.sha256(pin.encode()).digest())


def _pin_configured() -> bool:
    return bool(os.environ.get("DISPATCH_ADMIN_PIN_SHA256", "").strip() or os.environ.get("DISPATCH_ADMIN_PIN", "").strip())


_pin_failures: dict[str, list[float]] = {}


def _limit_pin_failures(ip: str) -> None:
    now = time.time()
    hits = [stamp for stamp in _pin_failures.get(ip, []) if now - stamp < 900]
    if len(hits) >= 5:
        raise HTTPException(status_code=429, detail="Too many PIN attempts")
    hits.append(now)
    _pin_failures[ip] = hits


def require_admin(request: Request) -> None:
    if not _pin_configured():
        raise HTTPException(status_code=503, detail="Dispatch is not configured")
    given = request.headers.get("x-dispatch-pin", "")
    if not _pin_matches(given):
        _limit_pin_failures(_client_ip(request))
        raise HTTPException(status_code=401, detail="Owner PIN required")


def require_api_key(request: Request) -> None:
    expected = os.environ.get("DISPATCH_API_KEY", "").strip()
    if not expected:
        raise HTTPException(status_code=503, detail="Dispatch API key is not configured")
    given = request.headers.get("x-api-key", "")
    if not hmac.compare_digest(hashlib.sha256(given.encode()).digest(), hashlib.sha256(expected.encode()).digest()):
        _rate(f"api:{request.client.host if request.client else 'unknown'}", limit=20)
        raise HTTPException(status_code=401, detail="Invalid API key")
    _rate(f"api-ok:{request.client.host if request.client else 'unknown'}", limit=60)


def _rate(ip: str, limit: int = 8) -> None:
    now = time.time()
    hits = [stamp for stamp in _login_hits.get(ip, []) if now - stamp < 600]
    if len(hits) >= limit:
        raise HTTPException(status_code=429, detail="Too many attempts")
    hits.append(now)
    _login_hits[ip] = hits


def public_driver(driver: dict[str, Any]) -> dict[str, Any]:
    return {
        "id": driver["id"],
        "name": driver["name"],
        "email": driver["email"],
        "phone": driver["phone"],
        "truck": driver["truck"],
        "status": driver["status"],
    }


class RegisterBody(BaseModel):
    name: str = Field(..., min_length=1, max_length=120)
    email: str = Field(..., min_length=3, max_length=200)
    phone: str = Field(..., min_length=3, max_length=40)
    truck: str = Field(..., min_length=1, max_length=40)
    password: str = Field(..., min_length=8, max_length=200)
    device_id: str | None = Field(default=None, max_length=80)


class LoginBody(BaseModel):
    email: str
    password: str
    device_id: str | None = None


@router.post("/api/driver/register")
def register(payload: RegisterBody, request: Request) -> dict[str, Any]:
    _rate(request.client.host if request.client else "unknown")
    email = payload.email.strip().lower()
    if "@" not in email or "." not in email.split("@")[-1]:
        raise HTTPException(status_code=422, detail="Enter a valid email")
    if store.fetchone("SELECT id FROM drivers WHERE email = ?", (email,)):
        raise HTTPException(status_code=409, detail="An account with that email already exists")
    driver_id = secrets.token_urlsafe(12)
    password_hash = bcrypt.hashpw(payload.password.encode(), bcrypt.gensalt()).decode()
    store.execute(
        "INSERT INTO drivers (id, name, email, phone, truck, password_hash, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
        (driver_id, payload.name.strip(), email, payload.phone.strip(), payload.truck.strip(), password_hash, "pending", _now()),
    )
    try:
        from server import _email_ready, _send_via_mailer, _send_email_with_attachments

        subject = f"New driver account pending - {payload.name.strip()}"
        body = f"Name: {payload.name}\nEmail: {email}\nPhone: {payload.phone}\nTruck: {payload.truck}\nApprove this driver on /dispatch."
        if _email_ready():
            if os.environ.get("MAILER_URL", "").strip():
                _send_via_mailer(subject, body, [])
            else:
                _send_email_with_attachments(subject, body, [])
    except Exception:
        pass
    return {"ok": True, "status": "pending"}


@router.post("/api/driver/login")
def login(payload: LoginBody, request: Request) -> dict[str, Any]:
    _rate(request.client.host if request.client else "unknown")
    driver = store.fetchone("SELECT * FROM drivers WHERE email = ?", (payload.email.strip().lower(),))
    if not driver:
        raise HTTPException(status_code=401, detail="Email or password is incorrect")
    if float(driver["locked_until"] or 0) > time.time():
        raise HTTPException(status_code=423, detail="Account locked. Try again later.")
    if not bcrypt.checkpw(payload.password.encode(), driver["password_hash"].encode()):
        failed = int(driver["failed_logins"] or 0) + 1
        locked = time.time() + 900 if failed >= 5 else 0
        store.execute("UPDATE drivers SET failed_logins = ?, locked_until = ? WHERE id = ?", (failed, locked, driver["id"]))
        raise HTTPException(status_code=401, detail="Email or password is incorrect")
    if driver["status"] != "approved":
        raise HTTPException(status_code=403, detail="Account is waiting for dispatch approval")
    store.execute("UPDATE drivers SET failed_logins = 0, locked_until = 0 WHERE id = ?", (driver["id"],))
    if payload.device_id:
        store.execute("UPDATE submissions SET driver_id = ?, device_id = NULL WHERE device_id = ? AND driver_id IS NULL", (driver["id"], payload.device_id))
    return {"token": make_token(driver["id"]), "driver": public_driver(driver)}


@router.post("/api/driver/forgot-password")
def forgot_password() -> dict[str, str]:
    return {"detail": "Call dispatch at (269) 325-1241 to reset your password."}


@router.get("/api/driver/vapid-public-key")
def vapid_public_key() -> dict[str, str]:
    return {"key": os.environ.get("VAPID_PUBLIC_KEY", "").strip()}


class DeleteAccountBody(BaseModel):
    email: str
    password: str


@router.post("/api/driver/delete-account")
def delete_account(payload: DeleteAccountBody, request: Request) -> dict[str, Any]:
    _rate(_client_ip(request))
    driver = store.fetchone("SELECT * FROM drivers WHERE email = ?", (payload.email.strip().lower(),))
    if not driver or not bcrypt.checkpw(payload.password.encode(), driver["password_hash"].encode()):
        raise HTTPException(status_code=401, detail="Email or password is incorrect")
    store.execute("DELETE FROM push_subs WHERE driver_id = ?", (driver["id"],))
    store.execute("UPDATE submissions SET driver_id = NULL WHERE driver_id = ?", (driver["id"],))
    store.execute("UPDATE loads SET driver_id = NULL WHERE driver_id = ?", (driver["id"],))
    store.execute("DELETE FROM drivers WHERE id = ?", (driver["id"],))
    return {"ok": True}


@router.get("/api/driver/me")
def me(authorization: str | None = Header(default=None)) -> dict[str, Any]:
    return public_driver(current_driver(authorization))


@router.post("/api/driver/claim")
def claim(payload: dict[str, str], authorization: str | None = Header(default=None)) -> dict[str, Any]:
    driver = current_driver(authorization)
    device_id = (payload.get("device_id") or "").strip()
    if device_id:
        store.execute("UPDATE submissions SET driver_id = ? WHERE device_id = ? AND driver_id IS NULL", (driver["id"], device_id))
    return {"ok": True}


@router.get("/api/driver/history")
def driver_history(authorization: str | None = Header(default=None)) -> dict[str, Any]:
    driver = current_driver(authorization)
    rows = store.fetchall(
        "SELECT id, kind, subject, created_at, send_result, guest_name, unit FROM submissions WHERE driver_id = ? ORDER BY created_at DESC",
        (driver["id"],),
    )
    return {"items": rows}


@router.get("/api/dispatch/drivers")
def list_drivers(request: Request) -> dict[str, Any]:
    if request.headers.get("x-api-key"):
        require_api_key(request)
    else:
        require_admin(request)
    rows = store.fetchall("SELECT id, name, email, phone, truck, status, created_at FROM drivers ORDER BY created_at DESC")
    return {"drivers": rows}


@router.post("/api/dispatch/drivers/{driver_id}/approve")
def approve_driver(driver_id: str, request: Request) -> dict[str, Any]:
    require_admin(request)
    store.execute("UPDATE drivers SET status = 'approved' WHERE id = ?", (driver_id,))
    return {"ok": True}


@router.post("/api/dispatch/drivers/{driver_id}/disable")
def disable_driver(driver_id: str, request: Request) -> dict[str, Any]:
    require_admin(request)
    store.execute("UPDATE drivers SET status = 'disabled' WHERE id = ?", (driver_id,))
    return {"ok": True}


@router.post("/api/dispatch/drivers/{driver_id}/reset")
def reset_driver(driver_id: str, request: Request) -> dict[str, Any]:
    require_admin(request)
    temporary = secrets.token_urlsafe(6)
    password_hash = bcrypt.hashpw(temporary.encode(), bcrypt.gensalt()).decode()
    store.execute("UPDATE drivers SET password_hash = ?, failed_logins = 0, locked_until = 0 WHERE id = ?", (password_hash, driver_id))
    return {"temporary_password": temporary}


def _pdf_text(data: bytes) -> str:
    try:
        from pypdf import PdfReader

        reader = PdfReader(io.BytesIO(data))
        return "\n".join((page.extract_text() or "") for page in reader.pages).strip()
    except Exception:
        return ""


async def _extract_from_image(data: bytes, mime: str, prompt: str) -> str:
    import httpx
    from server import _gemini_config

    api_key, base_url, model = _gemini_config()
    if not api_key:
        raise HTTPException(status_code=502, detail="Could not read the rate confirmation")
    encoded = base64.b64encode(data).decode("ascii")
    payload = {
        "model": model,
        "messages": [
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": prompt},
                    {"type": "image_url", "image_url": {"url": f"data:{mime};base64,{encoded}"}},
                ],
            }
        ],
        "max_tokens": 2000,
        "temperature": 0.1,
    }
    try:
        async with httpx.AsyncClient(timeout=45.0) as client:
            response = await client.post(
                f"{base_url}/chat/completions",
                headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
                json=payload,
            )
        response.raise_for_status()
        return response.json()["choices"][0]["message"]["content"]
    except Exception as exc:
        raise HTTPException(status_code=502, detail="Could not read the rate confirmation") from exc


async def extract_rate_confirmation(data: bytes, mime: str) -> dict[str, Any]:
    from server import complete_chat

    text = _pdf_text(data) if mime == "application/pdf" or data.startswith(b"%PDF") else ""
    prompt = (
        "Extract this rate confirmation as JSON only with keys: broker, load_no, po_numbers, bol, "
        "stops (array of type pickup|delivery, company, address, city, region, appointment, contact, phone, references, instructions), "
        "equipment, commodity, weight, temperature, miles, rate. Use empty strings when missing. "
        "Do not invent values.\n\n"
        + (text[:12000] if text else "The file is a scan or photo. Extract what you can from the attached description.")
    )
    if not text and mime.startswith("image/"):
        reply = await _extract_from_image(data, mime, prompt)
    elif not text:
        return {
            "broker": "",
            "load_no": "",
            "po_numbers": "",
            "bol": "",
            "stops": [],
            "equipment": "",
            "commodity": "",
            "weight": "",
            "temperature": "",
            "miles": "",
            "rate": "",
            "rate_hidden": True,
            "extract_note": "No text was found in this file. Review and type the load details.",
        }
    else:
        reply = await complete_chat([{"role": "user", "content": prompt}])
    start = reply.find("{")
    end = reply.rfind("}")
    if start < 0 or end < 0:
        raise HTTPException(status_code=502, detail="Could not read the rate confirmation")
    parsed = json.loads(reply[start : end + 1])
    parsed["rate_hidden"] = True
    return parsed


@router.post("/api/dispatch/extract")
async def dispatch_extract(request: Request, file: UploadFile = File(...)) -> dict[str, Any]:
    require_admin(request)
    data = await file.read()
    if not data:
        raise HTTPException(status_code=422, detail="File is empty")
    extracted = await extract_rate_confirmation(data, (file.content_type or "application/pdf").lower())
    return {"extracted": extracted, "filename": file.filename}


class AssignBody(BaseModel):
    extracted: dict[str, Any]
    driver_id: str
    truck: str = ""
    trailer: str = ""
    attach_original: bool = False
    filename: str | None = None
    file_base64: str | None = None
    mime: str | None = None


def _save_load(payload: dict[str, Any], driver_id: str | None, truck: str, trailer: str, attach: bool, filename: str | None, mime: str | None, file_bytes: bytes | None) -> str:
    load_id = secrets.token_urlsafe(10)
    store.execute(
        "INSERT INTO loads (id, payload, driver_id, truck, trailer, attach_original, filename, mime, file_bytes, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        (load_id, json.dumps(payload), driver_id, truck, trailer, 1 if attach else 0, filename, mime, file_bytes, "upcoming", _now()),
    )
    return load_id


def _notify_driver(driver_id: str, title: str, body: str) -> None:
    row = store.fetchone("SELECT subscription FROM push_subs WHERE driver_id = ?", (driver_id,))
    public = os.environ.get("VAPID_PUBLIC_KEY", "").strip()
    private = os.environ.get("VAPID_PRIVATE_KEY", "").strip()
    if not row or not public or not private:
        return
    try:
        from pywebpush import webpush

        webpush(
            subscription_info=json.loads(row["subscription"]),
            data=json.dumps({"title": title, "body": body}),
            vapid_private_key=private,
            vapid_claims={"sub": "mailto:dispatch@mwtransport.ca"},
        )
    except Exception:
        pass


@router.post("/api/dispatch/assign")
def assign_load(payload: AssignBody, request: Request) -> dict[str, Any]:
    require_admin(request)
    driver = store.fetchone("SELECT * FROM drivers WHERE id = ?", (payload.driver_id,))
    if not driver or driver["status"] != "approved":
        raise HTTPException(status_code=422, detail="Choose an approved driver")
    file_bytes = base64.b64decode(payload.file_base64) if payload.file_base64 else None
    load_id = _save_load(payload.extracted, payload.driver_id, payload.truck, payload.trailer, payload.attach_original, payload.filename, payload.mime, file_bytes)
    _notify_driver(payload.driver_id, "New trip assigned", f"Load {payload.extracted.get('load_no') or load_id}")
    try:
        from server import _email_ready, _send_via_mailer, _send_email_with_attachments

        subject = f"Trip assigned - {payload.extracted.get('load_no') or load_id} - {driver['name']}"
        body = f"Driver: {driver['name']}\nTruck: {payload.truck}\nTrailer: {payload.trailer}"
        if _email_ready():
            if os.environ.get("MAILER_URL", "").strip():
                _send_via_mailer(subject, body, [])
            else:
                _send_email_with_attachments(subject, body, [])
    except Exception:
        pass
    return {"id": load_id}


def _clip(value: Any, limit: int) -> str:
    return str(value or "").strip()[:limit]


def _fuel_plan_row(row: dict[str, Any]) -> dict[str, Any]:
    today = datetime.now(timezone.utc).date().isoformat()
    return {
        "id": row["id"],
        "trip_id": row.get("trip_id") or "",
        "load_ref": row.get("load_ref") or "",
        "unit": row.get("unit") or "",
        "driver_email": row.get("driver_email") or "",
        "title": row.get("title") or "",
        "valid_date": row.get("valid_date") or "",
        "route_summary": row.get("route_summary") or "",
        "advice": row.get("advice") or "",
        "stops": json.loads(row.get("stops") or "[]"),
        "message_text": row.get("message_text") or "",
        "created_at": row.get("created_at") or "",
        "stale": bool(row.get("valid_date") and row["valid_date"] < today),
    }


def _match_fuel_trip(trip_id: str, load_ref: str, unit: str) -> dict[str, Any] | None:
    if trip_id:
        row = store.fetchone("SELECT * FROM loads WHERE id = ?", (trip_id,))
        if row:
            return row
    if load_ref:
        rows = store.fetchall("SELECT * FROM loads ORDER BY created_at DESC")
        needle = load_ref.lower()
        for row in rows:
            payload = json.loads(row["payload"] or "{}")
            hay = " ".join(
                [
                    str(payload.get("load_no") or ""),
                    str(payload.get("bol") or ""),
                    json.dumps(payload.get("po_numbers") or ""),
                ]
            ).lower()
            if needle and needle in hay:
                return row
    if unit:
        rows = store.fetchall("SELECT * FROM loads WHERE truck = ? ORDER BY created_at DESC", (unit,))
        for status in ("current", "upcoming"):
            for row in rows:
                if row.get("status") == status:
                    return row
    return None


@router.post("/api/dispatch/fuel-plans")
async def create_fuel_plan(request: Request) -> dict[str, Any]:
    require_api_key(request)
    payload = await request.json()
    unit = _clip(payload.get("unit"), 40)
    title = _clip(payload.get("title"), 160)
    valid_date = _clip(payload.get("valid_date"), 10)
    if not unit or not title or not valid_date:
        raise HTTPException(status_code=422, detail="unit, title, and valid_date are required")
    try:
        datetime.strptime(valid_date, "%Y-%m-%d")
    except ValueError as exc:
        raise HTTPException(status_code=422, detail="valid_date must be YYYY-MM-DD") from exc
    stops_in = payload.get("stops") or []
    if not isinstance(stops_in, list) or len(stops_in) > 20:
        raise HTTPException(status_code=422, detail="stops must be a list of at most 20")
    stops = []
    for index, stop in enumerate(stops_in):
        if not isinstance(stop, dict):
            raise HTTPException(status_code=422, detail="Each stop must be an object")
        stops.append({
            "order": int(stop.get("order") or index + 1),
            "name": _clip(stop.get("name"), 120),
            "city": _clip(stop.get("city"), 80),
            "state_prov": _clip(stop.get("state_prov"), 40),
            "highway_exit": _clip(stop.get("highway_exit"), 80),
            "lat": stop.get("lat"),
            "lon": stop.get("lon"),
            "price": stop.get("price"),
            "currency": _clip(stop.get("currency"), 8) or "CAD",
            "unit": _clip(stop.get("unit"), 8) or "L",
            "card": _clip(stop.get("card"), 40),
            "miles_from_start": stop.get("miles_from_start"),
            "note": _clip(stop.get("note"), 240),
        })
    trip = _match_fuel_trip(_clip(payload.get("trip_id"), 80), _clip(payload.get("load_ref"), 80), unit)
    driver_email = _clip(payload.get("driver_email"), 200).lower()
    driver_id = trip.get("driver_id") if trip else None
    if driver_email:
        driver = store.fetchone("SELECT * FROM drivers WHERE email = ?", (driver_email,))
        if driver:
            driver_id = driver["id"]
    plan_id = secrets.token_urlsafe(10)
    store.execute(
        """INSERT INTO fuel_plans (id, trip_id, load_ref, unit, driver_id, driver_email, title, valid_date, route_summary, advice, stops, message_text, created_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)""",
        (
            plan_id,
            trip["id"] if trip else "",
            _clip(payload.get("load_ref"), 80),
            unit,
            driver_id or "",
            driver_email,
            title,
            valid_date,
            _clip(payload.get("route_summary"), 400),
            _clip(payload.get("advice"), 400),
            json.dumps(stops),
            _clip(payload.get("message_text"), 4000),
            _now(),
        ),
    )
    if driver_id:
        _notify_driver(driver_id, "New fuel plan for your trip", title)
    return {"id": plan_id, "trip_id": trip["id"] if trip else ""}


@router.get("/api/dispatch/fuel-plans")
def list_fuel_plans(request: Request, unit: str = "", load_ref: str = "") -> dict[str, Any]:
    if request.headers.get("x-api-key"):
        require_api_key(request)
    else:
        require_admin(request)
    rows = store.fetchall("SELECT * FROM fuel_plans ORDER BY created_at DESC")
    if unit:
        rows = [row for row in rows if str(row.get("unit") or "") == unit]
    if load_ref:
        rows = [row for row in rows if load_ref.lower() in str(row.get("load_ref") or "").lower()]
    return {"plans": [_fuel_plan_row(row) for row in rows[:100]]}


@router.delete("/api/dispatch/fuel-plans/{plan_id}")
def delete_fuel_plan(plan_id: str, request: Request) -> dict[str, Any]:
    require_api_key(request)
    store.execute("DELETE FROM fuel_plans WHERE id = ?", (plan_id,))
    return {"ok": True}


@router.get("/api/driver/fuel-plans")
def driver_fuel_plans(authorization: str | None = Header(default=None)) -> dict[str, Any]:
    driver = current_driver(authorization)
    rows = store.fetchall("SELECT * FROM fuel_plans ORDER BY created_at DESC")
    mine = [
        row for row in rows
        if str(row.get("driver_id") or "") == driver["id"]
        or str(row.get("unit") or "") == str(driver.get("truck") or "")
        or str(row.get("driver_email") or "") == str(driver.get("email") or "")
    ]
    return {"plans": [_fuel_plan_row(row) for row in mine[:20]]}


@router.post("/api/dispatch/loads")
async def ingest_load(request: Request) -> dict[str, Any]:
    require_api_key(request)
    payload = await request.json()
    driver_id = None
    email = (payload.get("driver_email") or "").strip().lower()
    if email:
        driver = store.fetchone("SELECT * FROM drivers WHERE email = ?", (email,))
        if not driver or driver["status"] != "approved":
            raise HTTPException(status_code=422, detail="Driver email is not an approved account")
        driver_id = driver["id"]
    file_bytes = base64.b64decode(payload["file_base64"]) if payload.get("file_base64") else None
    load_id = payload.get("id") or secrets.token_urlsafe(10)
    existing = store.fetchone("SELECT id FROM loads WHERE id = ?", (load_id,))
    if existing:
        store.execute("UPDATE loads SET payload = ?, driver_id = ? WHERE id = ?", (json.dumps(payload), driver_id, load_id))
    else:
        store.execute(
            "INSERT INTO loads (id, payload, driver_id, truck, trailer, attach_original, filename, mime, file_bytes, status, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
            (load_id, json.dumps(payload), driver_id, payload.get("truck") or "", payload.get("trailer") or "", 0, payload.get("filename"), payload.get("mime"), file_bytes, "upcoming", _now()),
        )
    if driver_id:
        _notify_driver(driver_id, "New trip assigned", f"Load {payload.get('load_no') or load_id}")
    return {"id": load_id}


def _driver_load(row: dict[str, Any]) -> dict[str, Any]:
    payload = json.loads(row["payload"])
    for key in ("rate", "pay", "amount", "driver_pay", "linehaul"):
        payload.pop(key, None)
    events = store.fetchall("SELECT stop_index, status, at FROM stop_events WHERE load_id = ? ORDER BY at", (row["id"],))
    return {
        "id": row["id"],
        "status": row["status"],
        "truck": row["truck"],
        "trailer": row["trailer"],
        "attach_original": bool(row["attach_original"]),
        "load": payload,
        "events": events,
    }


@router.get("/api/driver/trips")
def driver_trips(authorization: str | None = Header(default=None)) -> dict[str, Any]:
    driver = current_driver(authorization)
    rows = store.fetchall("SELECT * FROM loads WHERE driver_id = ? ORDER BY created_at DESC", (driver["id"],))
    return {"trips": [_driver_load(row) for row in rows]}


@router.get("/api/driver/trips/{load_id}/file")
def driver_trip_file(load_id: str, authorization: str | None = Header(default=None)):
    from fastapi.responses import Response

    driver = current_driver(authorization)
    row = store.fetchone("SELECT * FROM loads WHERE id = ? AND driver_id = ?", (load_id, driver["id"]))
    if not row or not row["attach_original"] or not row["file_bytes"]:
        raise HTTPException(status_code=404, detail="No rate confirmation attached")
    return Response(content=row["file_bytes"], media_type=row["mime"] or "application/pdf")


class StopBody(BaseModel):
    stop_index: int
    status: str


@router.post("/api/driver/trips/{load_id}/status")
def trip_status(load_id: str, payload: StopBody, authorization: str | None = Header(default=None)) -> dict[str, Any]:
    driver = current_driver(authorization)
    if payload.status not in {"arrived", "loaded", "delivered", "pod_received"}:
        raise HTTPException(status_code=422, detail="Invalid status")
    row = store.fetchone("SELECT * FROM loads WHERE id = ? AND driver_id = ?", (load_id, driver["id"]))
    if not row:
        raise HTTPException(status_code=404, detail="Trip not found")
    store.execute(
        "INSERT INTO stop_events (id, load_id, stop_index, status, at) VALUES (?, ?, ?, ?, ?)",
        (secrets.token_urlsafe(8), load_id, payload.stop_index, payload.status, _now()),
    )
    if payload.status == "delivered":
        store.execute("UPDATE loads SET status = 'completed' WHERE id = ?", (load_id,))
    else:
        store.execute("UPDATE loads SET status = 'current' WHERE id = ?", (load_id,))
    return {"ok": True, "at": _now()}


@router.post("/api/driver/push")
def save_push(payload: dict[str, Any], authorization: str | None = Header(default=None)) -> dict[str, Any]:
    driver = current_driver(authorization)
    store.upsert_push(driver["id"], json.dumps(payload))
    return {"ok": True}


@router.get("/api/dispatch/loads")
def admin_loads(request: Request) -> dict[str, Any]:
    require_admin(request)
    rows = store.fetchall("SELECT id, payload, driver_id, truck, trailer, status, created_at FROM loads ORDER BY created_at DESC")
    events = store.fetchall("SELECT load_id, stop_index, status, at FROM stop_events ORDER BY at")
    return {"loads": [{**row, "payload": json.loads(row["payload"])} for row in rows], "events": events}


@router.get("/api/dispatch/submissions/{submission_id}/file")
def admin_submission_file(submission_id: str, request: Request):
    from fastapi.responses import Response

    require_admin(request)
    row = store.fetchone("SELECT filename, mime, file_bytes FROM submissions WHERE id = ?", (submission_id,))
    if not row or not row["file_bytes"]:
        raise HTTPException(status_code=404, detail="File not found")
    filename = row["filename"] or "submission.pdf"
    return Response(
        content=row["file_bytes"],
        media_type=row["mime"] or "application/pdf",
        headers={"Content-Disposition": f'attachment; filename="{filename}"'},
    )


@router.get("/api/driver/history/{submission_id}/file")
def driver_history_file(submission_id: str, authorization: str | None = Header(default=None)):
    from fastapi.responses import Response

    driver = current_driver(authorization)
    row = store.fetchone(
        "SELECT filename, mime, file_bytes FROM submissions WHERE id = ? AND driver_id = ?",
        (submission_id, driver["id"]),
    )
    if not row or not row["file_bytes"]:
        raise HTTPException(status_code=404, detail="File not found")
    return Response(content=row["file_bytes"], media_type=row["mime"] or "application/pdf")


@router.get("/api/dispatch/submissions")
def admin_submissions(request: Request, name: str = "", unit: str = "") -> dict[str, Any]:
    require_admin(request)
    rows = store.fetchall(
        "SELECT id, driver_id, guest_name, unit, device_id, kind, subject, body, created_at, send_result FROM submissions ORDER BY created_at DESC"
    )
    if name:
        rows = [row for row in rows if name.lower() in str(row.get("guest_name") or "").lower()]
    if unit:
        rows = [row for row in rows if unit.lower() in str(row.get("unit") or "").lower()]
    return {"submissions": rows}


@router.post("/api/dispatch/submissions/{submission_id}/link")
def link_submission(submission_id: str, payload: dict[str, str], request: Request) -> dict[str, Any]:
    require_admin(request)
    store.execute("UPDATE submissions SET driver_id = ? WHERE id = ?", (payload.get("driver_id"), submission_id))
    return {"ok": True}


def record_submission(*, driver_id: str | None, guest_name: str, unit: str, device_id: str, kind: str, subject: str, body: str, filename: str, mime: str, file_bytes: bytes, send_result: dict[str, Any]) -> None:
    store.execute(
        "INSERT INTO submissions (id, driver_id, guest_name, unit, device_id, kind, subject, body, filename, mime, file_bytes, send_result, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
        (secrets.token_urlsafe(10), driver_id, guest_name, unit, device_id, kind, subject, body, filename, mime, file_bytes, json.dumps(send_result), _now()),
    )


def _km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    return ((lat1 - lat2) ** 2 + (lon1 - lon2) ** 2) ** 0.5 * 111


def _geocode(query: str) -> tuple[float, float] | None:
    if query in _geo_cache:
        return _geo_cache[query]
    try:
        response = httpx.get(
            "https://nominatim.openstreetmap.org/search",
            params={"q": query, "format": "json", "limit": 1},
            headers={"User-Agent": "MWTransport/1.0 (dispatch@mwtransport.ca)"},
            timeout=15.0,
        )
        data = response.json()
        if not data:
            return None
        point = (float(data[0]["lat"]), float(data[0]["lon"]))
        _geo_cache[query] = point
        time.sleep(1)
        return point
    except Exception:
        return None


def _route_line(points: list[tuple[float, float]]) -> list[tuple[float, float]]:
    if len(points) < 2:
        return points
    coords = ";".join(f"{lon},{lat}" for lat, lon in points)
    try:
        response = httpx.get(
            f"https://router.project-osrm.org/route/v1/driving/{coords}",
            params={"overview": "full", "geometries": "geojson"},
            timeout=20.0,
        )
        geometry = response.json()["routes"][0]["geometry"]["coordinates"]
        return [(lat, lon) for lon, lat in geometry]
    except Exception:
        return points


def _sample_route(points: list[tuple[float, float]]) -> list[tuple[float, float]]:
    line = _route_line(points)
    if len(line) < 2:
        return line
    sampled = [line[0]]
    for point in line[1:]:
        prev = sampled[-1]
        km = ((point[0] - prev[0]) ** 2 + (point[1] - prev[1]) ** 2) ** 0.5 * 111
        if km >= 50:
            sampled.append(point)
    if sampled[-1] != line[-1]:
        sampled.append(line[-1])
    return sampled[:12]


@router.post("/api/driver/conditions")
async def route_conditions(payload: dict[str, Any], request: Request) -> dict[str, Any]:
    _rate(f"cond:{request.client.host if request.client else 'unknown'}", limit=30)
    stops = payload.get("stops") or []
    points: list[tuple[float, float]] = []
    for stop in stops:
        query = ", ".join(part for part in [stop.get("address"), stop.get("city"), stop.get("region")] if part)
        point = _geocode(query) if query else None
        if point:
            points.append(point)
    if payload.get("lat") and payload.get("lon") and not points:
        points.append((float(payload["lat"]), float(payload["lon"])))
    cache_key = json.dumps(points)
    cached = _conditions_cache.get(cache_key)
    if cached and time.time() - cached[0] < 300 and not payload.get("refresh"):
        return cached[1]

    sources = []
    reasons = []
    level = "green"
    segments = []
    route_line = _route_line(points) if points else []
    sampled = _sample_route(points) if points else []
    for index, (lat, lon) in enumerate(sampled):
        segment = {"lat": lat, "lon": lon, "notes": []}
        try:
            weather = httpx.get(
                "https://api.open-meteo.com/v1/forecast",
                params={
                    "latitude": lat,
                    "longitude": lon,
                    "hourly": "temperature_2m,precipitation,snowfall,visibility,wind_gusts_10m,weather_code",
                    "forecast_days": 2,
                    "timezone": "auto",
                },
                timeout=15.0,
            ).json()
            hourly = weather.get("hourly") or {}
            gust = max(hourly.get("wind_gusts_10m") or [0])
            snow = max(hourly.get("snowfall") or [0])
            visibility = min(hourly.get("visibility") or [10000])
            temp = min(hourly.get("temperature_2m") or [0])
            if snow and snow > 0:
                segment["notes"].append(f"Snow expected near {lat:.2f},{lon:.2f}")
                level = "amber" if level == "green" else level
            if gust and gust >= 60:
                segment["notes"].append(f"Wind gusts up to {gust} km/h. Use extra care with an empty trailer.")
                level = "amber" if level == "green" else level
            if visibility < 1000:
                segment["notes"].append("Low visibility or fog in the forecast.")
                level = "amber" if level == "green" else level
            if temp <= 0 and (hourly.get("precipitation") or [0]) and max(hourly.get("precipitation") or [0]) > 0:
                segment["notes"].append("Freezing conditions with precipitation in the forecast.")
                level = "red"
            segment["temperature_c"] = temp
            sources.append({"name": "Open-Meteo", "url": "https://open-meteo.com/"})
        except Exception:
            segment["notes"].append("Open-Meteo unavailable right now")
        if 41 <= lat <= 84 and -141 <= lon <= -52:
            try:
                alerts = httpx.get(
                    "https://api.weather.gc.ca/collections/weather-alerts/items",
                    params={"bbox": f"{lon-0.4},{lat-0.4},{lon+0.4},{lat+0.4}", "limit": 5, "f": "json"},
                    timeout=15.0,
                ).json()
                for feature in alerts.get("features") or []:
                    title = (feature.get("properties") or {}).get("alert_name_en") or (feature.get("properties") or {}).get("headline")
                    if title:
                        segment["notes"].append(f"Environment Canada: {title}")
                        level = "red"
                sources.append({"name": "Environment Canada", "url": "https://weather.gc.ca/"})
            except Exception:
                segment["notes"].append("Environment Canada unavailable right now")
        if 24 <= lat <= 50 and -125 <= lon <= -66:
            try:
                alerts = httpx.get(
                    f"https://api.weather.gov/alerts/active?point={lat},{lon}",
                    headers={"User-Agent": "MWTransport/1.0 (dispatch@mwtransport.ca)", "Accept": "application/geo+json"},
                    timeout=15.0,
                ).json()
                for feature in alerts.get("features") or []:
                    title = (feature.get("properties") or {}).get("headline")
                    if title:
                        segment["notes"].append(f"NWS: {title}")
                        level = "red"
                sources.append({"name": "US National Weather Service", "url": "https://www.weather.gov/"})
            except Exception:
                segment["notes"].append("US NWS unavailable right now")
        segments.append(segment)
        reasons.extend(segment["notes"])

    road_events = []
    route_regions = route_line or sampled or points
    wants_on = any(41.6 <= lat <= 57.0 and -95.2 <= lon <= -74.3 for lat, lon in route_regions)
    wants_ab = any(48.9 <= lat <= 60.1 and -120.1 <= lon <= -109.9 for lat, lon in route_regions)
    feeds = []
    if wants_on or not route_regions:
        feeds.append((
            "Ontario 511",
            "https://511on.ca/",
            "https://services6.arcgis.com/Yx1h0qHJ9wIpQWuU/arcgis/rest/services/Ontario_511_Events_Public/FeatureServer/0/query",
        ))
    if wants_ab or not route_regions:
        feeds.append((
            "Alberta 511",
            "https://511.alberta.ca/",
            "https://services.arcgis.com/wjcPoefzjpzCgffS/ArcGIS/rest/services/Alberta511/FeatureServer/1/query",
        ))
    for name, link, url in feeds:
        try:
            response = httpx.get(
                url,
                params={
                    "where": "1=1",
                    "outFields": "*",
                    "returnGeometry": "true",
                    "outSR": "4326",
                    "f": "json",
                    "resultRecordCount": "1000",
                },
                headers={"User-Agent": "MWTransport/1.0 (dispatch@mwtransport.ca)"},
                timeout=20.0,
            )
            payload_json = response.json()
            features = payload_json.get("features")
            if response.status_code >= 400 or not isinstance(features, list):
                reasons.append(f"{name} unavailable right now")
                continue
            sources.append({"name": name, "url": link})
            for feature in features:
                attrs = feature.get("attributes") or {}
                geom = feature.get("geometry") or {}
                elat = geom.get("y")
                elon = geom.get("x")
                if elat is None or elon is None:
                    continue
                if route_regions and not any(_km(float(elat), float(elon), lat, lon) <= 15 for lat, lon in route_regions):
                    continue
                event_type = str(attrs.get("EventType") or "event")
                title = str(attrs.get("Description") or attrs.get("RoadwayName") or "Road event").strip()
                closure = str(attrs.get("IsFullClosure") or "").lower() in {"true", "yes", "1"} or event_type == "closures"
                road_events.append({
                    "source": name,
                    "type": event_type,
                    "road": attrs.get("RoadwayName") or "",
                    "description": title,
                    "closure": closure,
                    "lat": float(elat),
                    "lon": float(elon),
                })
                reasons.append(f"{name}: {title}")
                if closure or event_type == "accidentsAndIncidents":
                    level = "red" if closure else ("amber" if level == "green" else level)
                elif level == "green":
                    level = "amber"
        except Exception:
            reasons.append(f"{name} unavailable right now")

    if any("unavailable" in reason for reason in reasons) and level == "green":
        level = "amber"
    banner = {"green": "No major issues", "amber": "Caution", "red": "Warning"}[level]
    result = {
        "level": level,
        "banner": banner,
        "reasons": reasons[:24] or ["No major issues reported by the sources that responded."],
        "road_events": road_events[:40],
        "segments": segments,
        "sources": list({item["name"]: item for item in sources}.values()),
        "updated": _now(),
        "points": [{"lat": lat, "lon": lon} for lat, lon in points],
        "routing_note": "Google and Apple routes are not truck-specific. Follow posted truck routes.",
    }
    _conditions_cache[cache_key] = (time.time(), result)
    return result
