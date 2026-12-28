"""MW Transport Gemini chat API for Render."""

from __future__ import annotations

import logging
import os
import time
from collections import OrderedDict, defaultdict, deque
from threading import Lock
from typing import Any

import httpx
from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field, field_validator

logger = logging.getLogger("mwtransport.chat")

CHAT_SYSTEM = """You are MW Assistant, the official AI assistant of Majha Wala Transportation Inc. (brand: MW Transport, mwtransport.ca). Majha Wala Transportation is a cross-border trucking carrier based in Canada.

COMPANY FACTS:
- Since 2020. HQ: Unit 401, 2624 Mill Woods Road East NW, Edmonton, AB T6L 5K7. Ontario terminals: 1139 Albion Vaughan Rd, Vaughan, ON L0J 1C0 and 12151 Airport Rd, Caledon, ON L7C 2X3. Also operates in Winnipeg, MB.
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
    "http://localhost:3000",
]
MAX_HISTORY_MESSAGES = 20
MAX_SESSIONS = 500
RATE_LIMIT = 20
RATE_WINDOW_SECONDS = 60
UPSTREAM_TIMEOUT_SECONDS = 30.0
MAX_TOKENS = 600
UNAVAILABLE = "Assistant unavailable right now"
DEFAULT_GEMINI_BASE_URL = "https://generativelanguage.googleapis.com/v1beta/openai"
DEFAULT_GEMINI_MODEL = "gemini-3.5-flash-lite"

_sessions: OrderedDict[str, list[dict[str, str]]] = OrderedDict()
_rate_buckets: dict[str, deque[float]] = defaultdict(deque)
_state_lock = Lock()


def reset_runtime_state() -> None:
    """Clear in-memory sessions and rate-limit buckets (used by tests)."""
    with _state_lock:
        _sessions.clear()
        _rate_buckets.clear()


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
        reply = data["choices"][0]["message"]["content"]
    except (ValueError, KeyError, IndexError, TypeError):
        logger.error("Gemini returned an unexpected response shape")
        raise HTTPException(status_code=502, detail=UNAVAILABLE) from None

    if not isinstance(reply, str) or not reply.strip():
        logger.error("Gemini returned an empty reply")
        raise HTTPException(status_code=502, detail=UNAVAILABLE)

    return reply.strip()


class ChatRequest(BaseModel):
    session_id: str = Field(..., min_length=1, max_length=100)
    message: str = Field(..., min_length=1, max_length=4000)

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


@app.get("/healthz")
@app.get("/api/health")
def health() -> dict[str, str]:
    return {"status": "ok"}


@app.post("/api/chat", response_model=ChatResponse)
async def chat(payload: ChatRequest, request: Request) -> ChatResponse:
    ip = _client_ip(request)
    if not _allow_request(ip):
        raise HTTPException(status_code=429, detail="Too many requests")

    history = _session_history(payload.session_id)
    messages = [{"role": "system", "content": CHAT_SYSTEM}, *history, {"role": "user", "content": payload.message}]
    reply = await complete_chat(messages)
    _store_turn(payload.session_id, payload.message, reply)
    return ChatResponse(reply=reply)


if __name__ == "__main__":
    import uvicorn

    port = int(os.environ.get("PORT", "8000"))
    uvicorn.run("server:app", host="0.0.0.0", port=port)
