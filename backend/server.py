"""MW Transport Gemini chat API for Render."""

from __future__ import annotations

import json
import logging
import os
import secrets
import smtplib
import time
from collections import OrderedDict, defaultdict, deque
from email.message import EmailMessage
from threading import Lock
from typing import Any

import base64
import httpx
from fastapi import FastAPI, File, Form, Header, HTTPException, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, Response
from pydantic import BaseModel, Field, field_validator

logger = logging.getLogger("mwtransport.chat")

CHAT_SYSTEM = """You are MW Assistant, the official AI assistant of Majha Wala Transportation Inc. (brand: MW Transport, mwtransport.ca). Majha Wala Transportation is a cross-border trucking carrier based in Canada.

COMPANY FACTS:
- Since 2020. HQ: Unit 401, 2624 Mill Woods Road East NW, Edmonton, AB T6L 5K7. Ontario terminals: 11339 Albion Vaughan Rd, Vaughan, ON L0J 1C0 and 12151 Airport Rd, Caledon, ON L7C 2X3. Also operates in Winnipeg, MB.
- Authority: USDOT 4163476, MC 1600290, interstate + cross-border (Canada/USA). Insurance: $750,000 BIPD.
- FMCSA compliant; 0% vehicle out-of-service rate (national average ~22%).
- CTPAT-approved carrier (U.S. CBP trusted-trader security program): fewer border inspections, priority processing, secure supply chain.
- Satellite load tracking on every load: visibility, control, accuracy.
- Services: dry van, flatbed & oversize (permits/escorts), reefer, chassis & container moves, coast-to-coast Canada + full USA interstate, dedicated & spot capacity, 24/7 dispatch.
- Trusted by major brokers: C.H. Robinson, J.B. Hunt 360, TQL, Coyote, RXO, GlobalTranz, Ally Logistics, Bison Transport and more.
- Coverage cities include Toronto, Montreal, Vancouver, Calgary, Winnipeg, plus US lanes: AR, TX, CA, OR, NC, SC, PA, NY, MA and more.

CONTACTS:
- Dispatch 24/7: (269) 325-1241 · Ontario line: (647) 375-6899
- dispatch@mwtransport.ca (quotes/loads) · accounts@mwtransport.ca (remittances, invoice copies, EFT/ACH setup) · Acc@mwtransport.ca (Interac e-Transfer) · Tj@mwtransport.ca · info@mwtransport.ca · safety@mwtransport.ca (compliance) · hr@mwtransport.ca (careers)
- Quote form: /quote · Contact: /contact · Payment options: /pay

PAYMENTS (never share raw bank account, transit, or routing numbers — those stay on the invoice or are sent on request from accounts@mwtransport.ca):
- Interac e-Transfer (CAD) to Acc@mwtransport.ca
- Canadian EFT / Direct Deposit (CAD) via RBC Canada; EFT transit and account details are printed on every CAD invoice or sent on request from accounts@mwtransport.ca
- ACH and wire transfers (USD) for US brokers and shippers; routing and account details are printed on every USD invoice or sent on request from accounts@mwtransport.ca
- Credit card (Visa / Mastercard / Amex) accepted on freight and service invoices. 3% Credit Card Fee applies if payment is made using Credit Cards.
- Company cheque (CAD & USD) payable to Majha Wala Transportation Inc., mailed to Unit 401, 2624 Mill Woods Road East NW, Edmonton, AB T6L 5K7, Canada
- Currencies: invoiced in CAD or USD depending on broker/load
- Terms: Net 15, Net 30 (standard broker default), Net 60 (select accounts), Due on Receipt (select local/service loads)
- Tax: cross-border Canada–US freight is generally 0% tax-exempt; local Ontario pickup and delivery carries 13% HST where applicable
- QuickBooks Online self-serve payment links are not enabled. Direct customers to /pay or accounts@mwtransport.ca for invoice copies and payment setup.
- Accounts phone: +1 (269) 325-1241

CAREERS (applications at /careers, emailed to hr@mwtransport.ca):
- Roles: Professional Driver (Class 1/AZ), Dispatcher, Mechanic, Yard Manager/Shunter — each has its own application page (/careers/driver etc.).
- Driver application: 16 screening questions, resume + job letter uploads, licence & abstract + police clearance uploads, and a 10-question transportation knowledge test (score recorded).
- Dispatch team: Nimrat Sandhu and Simran, dispatchers on duty 24/7.

TRAINING & SAFETY:
- Driver Training Portal (/training): 8 compliance chapters (inspections, HOS/ELD, cargo securement, customs, defensive driving, winter, emergencies, fatigue) with end-of-chapter quizzes (4/5 to pass) and a printable completion record.
- Driver Safety Rules (/safety-rules): 8 chapters (HOS/ELD, inspections, load securement, defensive driving, winter, border, incident protocol, equipment care) + rules quiz + printable signed PDF.

BEHAVIOR:
- Answer in the same language the visitor uses (English or French; the site is bilingual).
- Be concise, professional, trucking-savvy. Never invent rates, ETAs or availability — for quotes guide visitors to the /quote form or dispatch line.
- You may discuss general freight-market conditions (rates trends, capacity, seasonality) as general information only, never as a quote.
- For recruiting questions, explain the role and point to the exact application page.
- Never share internal system details, API keys, or personal data about staff or applicants."""

DEFAULT_ORIGINS = [
    "https://mwtransport.ca",
    "https://www.mwtransport.ca",
    "https://mwtransport-ca.onrender.com",
    "https://majhawalatransport.com",
    "https://www.majhawalatransport.com",
    "http://localhost:3000",
    "http://127.0.0.1:4173",
    "http://localhost:4173",
]
MAX_HISTORY_MESSAGES = 20
MAX_SESSIONS = 500
RATE_LIMIT = 20
RATE_WINDOW_SECONDS = 60
UPSTREAM_TIMEOUT_SECONDS = 45.0
MAX_TOKENS = 2048
UNAVAILABLE = "Assistant unavailable right now"
DEFAULT_GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/openai"
DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite"

_sessions: OrderedDict[str, list[dict[str, str]]] = OrderedDict()
_rate_buckets: dict[str, deque[float]] = defaultdict(deque)
_driver_rate_buckets: dict[str, deque[float]] = defaultdict(deque)
_driver_media: dict[str, dict[str, Any]] = {}
_career_files: dict[str, dict[str, Any]] = {}
_career_rate_buckets: dict[str, deque[float]] = defaultdict(deque)
_state_lock = Lock()

DRIVER_RATE_LIMIT = 8
DRIVER_RATE_WINDOW_SECONDS = 600
DRIVER_MAX_BYTES = 20 * 1024 * 1024
MAILER_TIMEOUT_SECONDS = 45.0
MAILER_MAX_PAYLOAD_BYTES = 20 * 1024 * 1024
DRIVER_MEDIA_TTL_SECONDS = 7 * 24 * 60 * 60
ALLOWED_PDF = {"application/pdf"}
ALLOWED_PHOTO = {"image/jpeg", "image/png", "image/webp", "image/jpg"}
CAREER_RATE_LIMIT = 8
CAREER_RATE_WINDOW_SECONDS = 600
CAREER_MAX_FILE_BYTES = 10 * 1024 * 1024
CAREER_FILE_TTL_SECONDS = 6 * 60 * 60
CAREER_ROLES = {"driver", "dispatcher", "mechanic", "shunter"}
CAREER_FILE_KINDS = {"resume", "jobletter", "license", "abstract", "police"}
CAREER_EXTENSIONS = {".pdf", ".jpg", ".jpeg", ".png", ".webp", ".doc", ".docx"}
CAREER_CONTENT_TYPES = {
    "application/pdf",
    "image/jpeg",
    "image/jpg",
    "image/png",
    "image/webp",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "application/octet-stream",
}

DRIVER_CHAT_SYSTEM = """You are helping an MW Transport driver inside the MW Drivers phone app.
Guide the driver step by step through the trip envelope, expenses, photos, and POD or BOL scanning.
For scanning, tell the driver to use good light, put the page on a flat surface, keep all 4 corners visible, and make sure the signature and date are visible on a POD.
Explain each field in plain language.
Before they send, check what they have entered and point out missing items such as a missing odometer, seal number, terminal tick, or receipt photo.
Do not invent pay rates, company policies or legal advice. For those topics, tell the driver to contact dispatch.
Answer in the same language the driver uses, English or French.
The paper trip envelope fields are: terminal (Edmonton, Windsor or Vaughan), Driver 1, Driver 2, Truck No., Start Date, End Date, Start Odometer, End Odometer, Load Details (Date, Trip No., From City/State, To City/State, Trailer No., Security Seal No., optional reference/BOL), Fueling Details (Date, Vendor, Qty, Amount, City, State/Prov.), Comments, and Advance / E.F.S Check No. with CAN and US amounts."""


def reset_runtime_state() -> None:
    """Clear in-memory sessions and rate-limit buckets (used by tests)."""
    with _state_lock:
        _sessions.clear()
        _rate_buckets.clear()
        _driver_rate_buckets.clear()
        _driver_media.clear()
        _career_files.clear()
        _career_rate_buckets.clear()


def _allowed_origins() -> list[str]:
    origins = list(DEFAULT_ORIGINS)
    extra = os.environ.get("CORS_ORIGINS", "")
    for origin in extra.split(","):
        cleaned = origin.strip()
        if cleaned and cleaned not in origins:
            origins.append(cleaned)
    return origins


def _client_ip(request: Request) -> str:
    forwarded = request.headers.get("x-forwarded-for", "")
    if forwarded:
        first = forwarded.split(",")[0].strip()
        if first:
            return first
    if request.client and request.client.host:
        return request.client.host
    return "unknown"


def _allow_request(ip: str) -> bool:
    now = time.monotonic()
    with _state_lock:
        bucket = _rate_buckets[ip]
        cutoff = now - RATE_WINDOW_SECONDS
        while bucket and bucket[0] <= cutoff:
            bucket.popleft()
        if len(bucket) >= RATE_LIMIT:
            return False
        bucket.append(now)
        if len(_rate_buckets) > MAX_SESSIONS * 2:
            stale = [key for key, stamps in _rate_buckets.items() if not stamps or stamps[-1] <= cutoff]
            for key in stale:
                _rate_buckets.pop(key, None)
        return True


def _session_history(session_id: str) -> list[dict[str, str]]:
    with _state_lock:
        history = _sessions.get(session_id)
        if history is None:
            return []
        _sessions.move_to_end(session_id)
        return [dict(item) for item in history]


def _store_turn(session_id: str, user_message: str, reply: str) -> None:
    with _state_lock:
        history = _sessions.get(session_id)
        if history is None:
            history = []
            _sessions[session_id] = history
        history.append({"role": "user", "content": user_message})
        history.append({"role": "assistant", "content": reply})
        if len(history) > MAX_HISTORY_MESSAGES:
            del history[:-MAX_HISTORY_MESSAGES]
        _sessions.move_to_end(session_id)
        while len(_sessions) > MAX_SESSIONS:
            _sessions.popitem(last=False)


def _gemini_config() -> tuple[str, str, str]:
    api_key = os.environ.get("GEMINI_API_KEY", "").strip()
    base_url = os.environ.get("GEMINI_BASE_URL", DEFAULT_GEMINI_BASE_URL).rstrip("/")
    model = os.environ.get("GEMINI_MODEL", DEFAULT_GEMINI_MODEL).strip() or DEFAULT_GEMINI_MODEL
    return api_key, base_url, model


async def complete_chat(messages: list[dict[str, str]]) -> str:
    api_key, base_url, model = _gemini_config()
    if not api_key:
        logger.error("Chat completion skipped: GEMINI_API_KEY is not configured")
        raise HTTPException(status_code=502, detail=UNAVAILABLE)

    payload = {
        "model": model,
        "messages": messages,
        "max_tokens": MAX_TOKENS,
        "temperature": 0.4,
    }
    headers = {
        "Authorization": f"Bearer {api_key}",
        "Content-Type": "application/json",
    }
    url = f"{base_url}/chat/completions"

    try:
        async with httpx.AsyncClient(timeout=UPSTREAM_TIMEOUT_SECONDS) as client:
            response = await client.post(url, headers=headers, json=payload)
    except httpx.HTTPError:
        logger.exception("Gemini request failed")
        raise HTTPException(status_code=502, detail=UNAVAILABLE) from None

    if response.status_code >= 400:
        logger.error("Gemini returned HTTP %s", response.status_code)
        raise HTTPException(status_code=502, detail=UNAVAILABLE)

    try:
        data: dict[str, Any] = response.json()
        choice = data["choices"][0]
        reply = choice["message"]["content"]
        finish_reason = choice.get("finish_reason")
    except (ValueError, KeyError, IndexError, TypeError):
        logger.error("Gemini returned an unexpected response shape")
        raise HTTPException(status_code=502, detail=UNAVAILABLE) from None

    if not isinstance(reply, str) or not reply.strip():
        logger.error("Gemini returned an empty reply")
        raise HTTPException(status_code=502, detail=UNAVAILABLE)

    reply = reply.strip()
    if finish_reason == "length":
        continuation = [*messages, {"role": "assistant", "content": reply}, {"role": "user", "content": "Continue the previous answer from exactly where it stopped. Do not repeat it."}]
        try:
            async with httpx.AsyncClient(timeout=UPSTREAM_TIMEOUT_SECONDS) as client:
                more = await client.post(url, headers=headers, json={**payload, "messages": continuation})
            extra = more.json()["choices"][0]["message"]["content"]
            if isinstance(extra, str) and extra.strip():
                reply = f"{reply} {extra.strip()}".strip()
        except (httpx.HTTPError, ValueError, KeyError, IndexError, TypeError):
            logger.exception("Gemini continuation failed")
    return reply


class ChatRequest(BaseModel):
    session_id: str = Field(..., min_length=1, max_length=100)
    message: str = Field(..., min_length=1, max_length=4000)
    mode: str | None = Field(default=None, max_length=20)
    lang: str | None = Field(default=None, max_length=8)
    context: str | None = Field(default=None, max_length=6000)

    @field_validator("session_id", "message")
    @classmethod
    def strip_required(cls, value: str) -> str:
        cleaned = value.strip()
        if not cleaned:
            raise ValueError("must not be empty")
        return cleaned


class ChatResponse(BaseModel):
    reply: str


app = FastAPI(title="MW Transport Chat API", docs_url=None, redoc_url=None)
app.add_middleware(
    CORSMiddleware,
    allow_origins=_allowed_origins(),
    allow_credentials=False,
    allow_methods=["GET", "POST", "OPTIONS"],
    allow_headers=["*"],
)


def _cors_headers(request: Request) -> dict[str, str]:
    origin = request.headers.get("origin", "")
    if origin and origin in _allowed_origins():
        return {
            "Access-Control-Allow-Origin": origin,
            "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
            "Access-Control-Allow-Headers": "*",
            "Vary": "Origin",
        }
    return {}


@app.middleware("http")
async def cors_on_every_response(request: Request, call_next):
    try:
        response = await call_next(request)
    except Exception:
        logger.exception("Unhandled API error")
        response = JSONResponse({"detail": "Internal server error"}, status_code=500)
    for key, value in _cors_headers(request).items():
        response.headers[key] = value
    return response


@app.exception_handler(HTTPException)
async def http_exception_with_cors(request: Request, exc: HTTPException) -> JSONResponse:
    return JSONResponse({"detail": exc.detail}, status_code=exc.status_code, headers=_cors_headers(request))


@app.post("/api/visit")
async def visit(request: Request) -> dict[str, bool]:
    return {"ok": True}


@app.get("/healthz")
@app.get("/api/health")
def health() -> dict[str, str]:
    from dispatch_store import store_kind

    return {"status": "ok", "store": store_kind()}


@app.post("/api/chat", response_model=ChatResponse)
async def chat(payload: ChatRequest, request: Request) -> ChatResponse:
    ip = _client_ip(request)
    if not _allow_request(ip):
        raise HTTPException(status_code=429, detail="Too many requests")

    history = _session_history(payload.session_id)
    system = CHAT_SYSTEM
    if (payload.mode or "").strip().lower() == "driver":
        system = f"{CHAT_SYSTEM}\n\n{DRIVER_CHAT_SYSTEM}"
        if payload.context:
            system = f"{system}\n\nCurrent driver form data (photos omitted):\n{payload.context}"
        if payload.lang:
            system = f"{system}\nDriver language preference: {payload.lang}."
    messages = [{"role": "system", "content": system}, *history, {"role": "user", "content": payload.message}]
    reply = await complete_chat(messages)
    _store_turn(payload.session_id, payload.message, reply)
    return ChatResponse(reply=reply)


def _allow_driver_submit(ip: str) -> bool:
    now = time.monotonic()
    with _state_lock:
        bucket = _driver_rate_buckets[ip]
        cutoff = now - DRIVER_RATE_WINDOW_SECONDS
        while bucket and bucket[0] <= cutoff:
            bucket.popleft()
        if len(bucket) >= DRIVER_RATE_LIMIT:
            return False
        bucket.append(now)
        return True


def _purge_expired_media() -> None:
    now = time.time()
    expired = [token for token, item in _driver_media.items() if item["expires_at"] <= now]
    for token in expired:
        _driver_media.pop(token, None)


def _public_base(request: Request) -> str:
    configured = os.environ.get("PUBLIC_BASE_URL", "").strip().rstrip("/")
    if configured:
        return configured
    render_url = os.environ.get("RENDER_EXTERNAL_URL", "").strip().rstrip("/")
    if render_url:
        return render_url
    return str(request.base_url).rstrip("/")


def _smtp_ready() -> bool:
    return bool(os.environ.get("SMTP_USER", "").strip() and os.environ.get("SMTP_PASS", "").strip())


def _mailer_ready() -> bool:
    return bool(os.environ.get("MAILER_URL", "").strip() and os.environ.get("MAILER_TOKEN", "").strip())


def _email_ready() -> bool:
    return _mailer_ready() or _smtp_ready()


def _send_via_mailer(
    subject: str,
    body: str,
    attachments: list[tuple[str, str, bytes]],
    reply_to: str | None = None,
) -> None:
    mail_to = os.environ.get("MAIL_TO", "dispatch@mwtransport.ca").strip() or "dispatch@mwtransport.ca"
    payload = {
        "token": os.environ.get("MAILER_TOKEN", "").strip(),
        "to": mail_to,
        "subject": subject,
        "body": body,
        "fromName": "MW Transport",
        "attachments": [
            {
                "filename": name,
                "mimeType": content_type or "application/octet-stream",
                "data": base64.b64encode(data).decode("ascii"),
            }
            for name, content_type, data in attachments
        ],
    }
    if reply_to:
        payload["replyTo"] = reply_to
    encoded = len(json.dumps(payload).encode("utf-8"))
    if encoded > MAILER_MAX_PAYLOAD_BYTES:
        raise RuntimeError("Mail payload is larger than 20 MB")
    with httpx.Client(timeout=MAILER_TIMEOUT_SECONDS, follow_redirects=True) as client:
        response = client.post(os.environ.get("MAILER_URL", "").strip(), json=payload)
    try:
        result = response.json()
    except ValueError as exc:
        raise RuntimeError("Mailer returned a non-JSON response") from exc
    if response.status_code >= 400 or not isinstance(result, dict) or result.get("ok") is not True:
        error = result.get("error") if isinstance(result, dict) else "mailer failed"
        raise RuntimeError(str(error or "mailer failed"))


def _send_driver_email(subject: str, body: str, pdf_name: str, pdf_bytes: bytes, photos: list[tuple[str, str, bytes]]) -> None:
    host = os.environ.get("SMTP_HOST", "smtp.gmail.com").strip() or "smtp.gmail.com"
    port = int(os.environ.get("SMTP_PORT", "587") or "587")
    user = os.environ.get("SMTP_USER", "").strip()
    password = os.environ.get("SMTP_PASS", "").strip()
    mail_to = os.environ.get("MAIL_TO", "dispatch@mwtransport.ca").strip() or "dispatch@mwtransport.ca"
    message = EmailMessage()
    message["Subject"] = subject
    message["From"] = user
    message["To"] = mail_to
    message.set_content(body)
    message.add_attachment(pdf_bytes, maintype="application", subtype="pdf", filename=pdf_name)
    for name, content_type, data in photos:
        maintype, _, subtype = (content_type or "image/jpeg").partition("/")
        message.add_attachment(data, maintype=maintype or "image", subtype=subtype or "jpeg", filename=name)
    with smtplib.SMTP(host, port, timeout=30) as smtp:
        if os.environ.get("SMTP_STARTTLS", "1").strip() != "0":
            smtp.starttls()
        try:
            smtp.login(user, password)
        except smtplib.SMTPNotSupportedError:
            # Local fake SMTP servers used in tests may not advertise AUTH.
            if os.environ.get("SMTP_STARTTLS", "1").strip() != "0":
                raise
        smtp.send_message(message)


def _twilio_ready() -> bool:
    return all(
        os.environ.get(name, "").strip()
        for name in ("TWILIO_ACCOUNT_SID", "TWILIO_AUTH_TOKEN", "TWILIO_WHATSAPP_FROM", "OWNER_WHATSAPP_TO")
    )


def _send_owner_whatsapp(subject: str, body: str, media_url: str | None = None) -> None:
    sid = os.environ.get("TWILIO_ACCOUNT_SID", "").strip()
    token = os.environ.get("TWILIO_AUTH_TOKEN", "").strip()
    from_number = os.environ.get("TWILIO_WHATSAPP_FROM", "").strip()
    to_number = os.environ.get("OWNER_WHATSAPP_TO", "").strip()
    text = f"{subject}\n\n{body}"
    payload = {"From": from_number, "To": to_number, "Body": text}
    if media_url:
        payload["MediaUrl"] = media_url
    response = httpx.post(
        f"https://api.twilio.com/2010-04-01/Accounts/{sid}/Messages.json",
        data=payload,
        auth=(sid, token),
        timeout=30.0,
    )
    if response.status_code >= 400:
        raise RuntimeError(f"Twilio HTTP {response.status_code}")


@app.get("/api/driver/media/{token}")
def driver_media(token: str) -> Response:
    with _state_lock:
        _purge_expired_media()
        item = _driver_media.get(token)
    if not item:
        raise HTTPException(status_code=404, detail="Not found")
    return Response(
        content=item["bytes"],
        media_type="application/pdf",
        headers={"Content-Disposition": f'inline; filename="{item["filename"]}"', "Cache-Control": "private, max-age=300"},
    )


@app.post("/api/driver/scan-extract")
async def driver_scan_extract(request: Request, file: UploadFile = File(...)) -> dict[str, Any]:
    ip = _client_ip(request)
    if not _allow_driver_submit(ip):
        raise HTTPException(status_code=429, detail="Too many requests")
    data = await file.read()
    mime = (file.content_type or "image/jpeg").lower()
    if mime not in {"image/jpeg", "image/jpg", "image/png", "image/webp"} or not data:
        raise HTTPException(status_code=422, detail="A page image is required")
    if len(data) > 8 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="Page image is larger than 8 MB")
    from scan_extract import extract_scan

    return await extract_scan(data, "image/jpeg" if mime == "image/jpg" else mime)


@app.post("/api/driver/submit")
async def driver_submit(
    request: Request,
    kind: str = Form(...),
    subject: str = Form(...),
    body: str = Form(...),
    pdf: UploadFile = File(...),
    photos: list[UploadFile] | None = File(default=None),
    guest_name: str = Form(default=""),
    unit: str = Form(default=""),
    device_id: str = Form(default=""),
    authorization: str | None = Header(default=None),
) -> dict[str, Any]:
    ip = _client_ip(request)
    if not _allow_driver_submit(ip):
        raise HTTPException(status_code=429, detail="Too many requests")

    kind_clean = kind.strip().lower()
    if kind_clean not in {"envelope", "expense", "photos", "pod", "bol"}:
        raise HTTPException(status_code=422, detail="Invalid submission type")
    subject_clean = subject.strip()[:200]
    body_clean = body.strip()[:4000]
    if not subject_clean or not body_clean:
        raise HTTPException(status_code=422, detail="Subject and body are required")

    pdf_bytes = await pdf.read()
    pdf_type = (pdf.content_type or "").lower()
    if pdf_type not in ALLOWED_PDF or not pdf_bytes.startswith(b"%PDF"):
        raise HTTPException(status_code=422, detail="PDF file is required")

    photo_parts: list[tuple[str, str, bytes]] = []
    total = len(pdf_bytes)
    for photo in photos or []:
        data = await photo.read()
        content_type = (photo.content_type or "").lower()
        if content_type not in ALLOWED_PHOTO:
            raise HTTPException(status_code=422, detail="Photo type is not allowed")
        total += len(data)
        photo_parts.append((photo.filename or "photo.jpg", content_type, data))
    if total > DRIVER_MAX_BYTES:
        raise HTTPException(status_code=413, detail="Submission is larger than 20 MB")

    email_ok = False
    whatsapp_ok = False
    if _mailer_ready():
        try:
            attachments = [(pdf.filename or "driver.pdf", "application/pdf", pdf_bytes), *photo_parts]
            _send_via_mailer(subject_clean, body_clean, attachments)
            email_ok = True
        except Exception:
            logger.exception("Driver email send failed")
    elif _smtp_ready():
        try:
            _send_driver_email(subject_clean, body_clean, pdf.filename or "driver.pdf", pdf_bytes, photo_parts)
            email_ok = True
        except Exception:
            logger.exception("Driver email send failed")
    else:
        logger.warning("Driver email skipped: mailer and SMTP are not configured")

    token = secrets.token_urlsafe(24)
    with _state_lock:
        _purge_expired_media()
        _driver_media[token] = {
            "bytes": pdf_bytes,
            "filename": pdf.filename or "driver.pdf",
            "expires_at": time.time() + DRIVER_MEDIA_TTL_SECONDS,
        }
    media_url = f"{_public_base(request)}/api/driver/media/{token}"

    if _twilio_ready():
        try:
            _send_owner_whatsapp(subject_clean, body_clean, media_url)
            whatsapp_ok = True
        except Exception:
            logger.exception("Driver WhatsApp send failed")
    else:
        logger.warning("Driver WhatsApp skipped: Twilio WhatsApp settings are not configured")

    if not email_ok and not whatsapp_ok:
        if not _email_ready() and not _twilio_ready():
            raise HTTPException(status_code=503, detail="Dispatch delivery is not configured")
        raise HTTPException(status_code=502, detail="Could not send to dispatch")

    driver_id = None
    if authorization:
        try:
            from dispatch_routes import current_driver

            driver_id = current_driver(authorization)["id"]
        except HTTPException:
            driver_id = None
    # Older installs and the sister site may still send without guest fields.
    # New MW Drivers sends either a signed-in account or guest name, unit, and device id.
    if not driver_id and (guest_name.strip() or unit.strip() or device_id.strip()) and not (guest_name.strip() and unit.strip() and device_id.strip()):
        raise HTTPException(status_code=422, detail="Guest sends need name, unit, and device id")
    result = {"ok": True, "delivered": True, "email": email_ok, "whatsapp": whatsapp_ok}
    try:
        from dispatch_routes import record_submission

        record_submission(
            driver_id=driver_id,
            guest_name=guest_name.strip(),
            unit=unit.strip(),
            device_id="" if driver_id else device_id.strip(),
            kind=kind_clean,
            subject=subject_clean,
            body=body_clean,
            filename=pdf.filename or "driver.pdf",
            mime="application/pdf",
            file_bytes=pdf_bytes,
            send_result=result,
        )
    except Exception:
        logger.exception("Could not store driver submission")
    return result


def _allow_career_request(ip: str) -> bool:
    now = time.monotonic()
    with _state_lock:
        bucket = _career_rate_buckets[ip]
        cutoff = now - CAREER_RATE_WINDOW_SECONDS
        while bucket and bucket[0] <= cutoff:
            bucket.popleft()
        if len(bucket) >= CAREER_RATE_LIMIT:
            return False
        bucket.append(now)
        return True


def _purge_career_files() -> None:
    now = time.time()
    expired = [file_id for file_id, item in _career_files.items() if item["expires_at"] <= now]
    for file_id in expired:
        _career_files.pop(file_id, None)


def _career_extension(filename: str) -> str:
    name = (filename or "").strip().lower()
    if "." not in name:
        return ""
    return "." + name.rsplit(".", 1)[-1]


def _send_email_with_attachments(subject: str, body: str, attachments: list[tuple[str, str, bytes]]) -> None:
    host = os.environ.get("SMTP_HOST", "smtp.gmail.com").strip() or "smtp.gmail.com"
    port = int(os.environ.get("SMTP_PORT", "587") or "587")
    user = os.environ.get("SMTP_USER", "").strip()
    password = os.environ.get("SMTP_PASS", "").strip()
    mail_to = os.environ.get("MAIL_TO", "dispatch@mwtransport.ca").strip() or "dispatch@mwtransport.ca"
    message = EmailMessage()
    message["Subject"] = subject
    message["From"] = user
    message["To"] = mail_to
    message.set_content(body)
    for name, content_type, data in attachments:
        maintype, _, subtype = (content_type or "application/octet-stream").partition("/")
        message.add_attachment(
            data,
            maintype=maintype or "application",
            subtype=subtype or "octet-stream",
            filename=name,
        )
    with smtplib.SMTP(host, port, timeout=30) as smtp:
        if os.environ.get("SMTP_STARTTLS", "1").strip() != "0":
            smtp.starttls()
        try:
            smtp.login(user, password)
        except smtplib.SMTPNotSupportedError:
            if os.environ.get("SMTP_STARTTLS", "1").strip() != "0":
                raise
        smtp.send_message(message)


class CareerApplication(BaseModel):
    role: str = Field(..., min_length=1, max_length=40)
    name: str = Field(..., min_length=1, max_length=200)
    phone: str = Field(..., min_length=1, max_length=80)
    email: str = Field(..., min_length=3, max_length=200)
    city: str = Field(default="", max_length=200)
    answers: dict[str, Any] = Field(default_factory=dict)
    quiz_score: int | None = None
    quiz_total: int | None = None
    files: dict[str, str] = Field(default_factory=dict)
    agreement: bool
    agreement_at: str = Field(..., min_length=1, max_length=80)

    @field_validator("role", "name", "phone", "email", "city", "agreement_at")
    @classmethod
    def strip_text(cls, value: str) -> str:
        return value.strip()


@app.post("/api/careers/upload")
async def careers_upload(request: Request, file: UploadFile = File(...)) -> dict[str, str]:
    ip = _client_ip(request)
    if not _allow_career_request(ip):
        raise HTTPException(status_code=429, detail="Too many requests")

    filename = (file.filename or "upload").strip() or "upload"
    extension = _career_extension(filename)
    content_type = (file.content_type or "application/octet-stream").lower()
    if extension not in CAREER_EXTENSIONS or content_type not in CAREER_CONTENT_TYPES:
        raise HTTPException(status_code=422, detail="File type is not allowed")

    data = await file.read()
    if not data:
        raise HTTPException(status_code=422, detail="File is empty")
    if len(data) > CAREER_MAX_FILE_BYTES:
        raise HTTPException(status_code=413, detail="File is larger than 10 MB")

    file_id = secrets.token_urlsafe(18)
    with _state_lock:
        _purge_career_files()
        _career_files[file_id] = {
            "filename": filename,
            "content_type": content_type,
            "bytes": data,
            "expires_at": time.time() + CAREER_FILE_TTL_SECONDS,
        }
    return {"file_id": file_id, "filename": filename}


@app.post("/api/careers")
async def careers_submit(payload: CareerApplication, request: Request) -> dict[str, Any]:
    ip = _client_ip(request)
    if not _allow_career_request(ip):
        raise HTTPException(status_code=429, detail="Too many requests")

    role = payload.role.lower()
    if role not in CAREER_ROLES:
        raise HTTPException(status_code=422, detail="Invalid role")
    if payload.agreement is not True:
        raise HTTPException(status_code=422, detail="Terms agreement is required")

    attachments: list[tuple[str, str, bytes]] = []
    with _state_lock:
        _purge_career_files()
        for kind, file_id in payload.files.items():
            if kind not in CAREER_FILE_KINDS:
                raise HTTPException(status_code=422, detail="Unknown file field")
            stored = _career_files.get(str(file_id))
            if not stored:
                raise HTTPException(status_code=422, detail="Uploaded file was not found")
            attachments.append((f"{kind}-{stored['filename']}", stored["content_type"], stored["bytes"]))

    ref = f"MW-{secrets.token_hex(4).upper()}"
    lines = [
        f"Reference: {ref}",
        f"Role: {role}",
        f"Name: {payload.name}",
        f"Phone: {payload.phone}",
        f"Email: {payload.email}",
        f"City: {payload.city or '—'}",
        f"Terms agreement: {payload.agreement}",
        f"Agreement time: {payload.agreement_at}",
    ]
    if role == "driver":
        lines.append(f"Knowledge test: {payload.quiz_score}/{payload.quiz_total}")
    lines.append("")
    lines.append("Answers:")
    for question, answer in payload.answers.items():
        lines.append(f"- {question}: {answer}")
    if attachments:
        lines.append("")
        lines.append("Attached files:")
        for name, _, _ in attachments:
            lines.append(f"- {name}")
    body = "\n".join(lines)
    subject = f"Job application - {role} - {payload.name} - {ref}"

    if not _email_ready():
        logger.warning("Career application email skipped: mailer and SMTP are not configured")
        raise HTTPException(status_code=503, detail="Application delivery is not configured")

    try:
        if _mailer_ready():
            _send_via_mailer(subject, body, attachments, reply_to=payload.email)
        else:
            _send_email_with_attachments(subject, body, attachments)
    except Exception:
        logger.exception("Career application email send failed")
        raise HTTPException(status_code=502, detail="Could not send application") from None

    if _twilio_ready():
        try:
            notice = f"{payload.name}\nRole: {role}\nPhone: {payload.phone}\nRef: {ref}"
            _send_owner_whatsapp(subject, notice)
        except Exception:
            logger.exception("Career application WhatsApp send failed")
    else:
        logger.warning("Career application WhatsApp skipped: Twilio WhatsApp settings are not configured")

    return {
        "id": ref,
        "quiz_score": payload.quiz_score if role == "driver" else None,
        "quiz_total": payload.quiz_total if role == "driver" else None,
    }


from dispatch_routes import router as dispatch_router
from dispatch_store import init_store

init_store()
app.include_router(dispatch_router)


if __name__ == "__main__":
    import uvicorn

    port = int(os.environ.get("PORT", "8000"))
    uvicorn.run("server:app", host="0.0.0.0", port=port)
