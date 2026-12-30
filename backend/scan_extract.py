"""Read a BOL or POD image with Gemini. Blank fields stay blank."""

from __future__ import annotations

import base64
import json
import re
from typing import Any

import httpx
from fastapi import HTTPException

FIELDS = [
    "doc_type",
    "bol_number",
    "po_numbers",
    "seal_number",
    "shipper",
    "consignee",
    "pickup_date",
    "delivery_date",
    "pieces",
    "weight",
    "signature_or_stamp",
    "osd_notes",
]

PROMPT = """Read this freight document image. Return JSON only with keys:
doc_type (BOL, POD, lumper receipt, or other),
bol_number, po_numbers (array of every PO number you can read),
seal_number, shipper, consignee, pickup_date, delivery_date,
pieces, weight, signature_or_stamp (yes, no, or blank),
osd_notes (shortage, damage, or OS&D text only),
confidence (object with the same keys and values high, medium, or low).
Use an empty string or empty array when a value is not clearly readable.
Never guess or invent a value. Do not fill a field from context."""


def empty_result(note: str = "") -> dict[str, Any]:
    fields = {key: ([] if key == "po_numbers" else "") for key in FIELDS}
    return {
        "fields": fields,
        "confidence": {key: "low" for key in FIELDS},
        "low_confidence": FIELDS[:],
        "note": note,
    }


def _clean_text(value: Any) -> str:
    text = re.sub(r"\s+", " ", str(value or "")).strip()
    if text.lower() in {"unknown", "n/a", "na", "none", "null", "unreadable", "not visible"}:
        return ""
    return text[:240]


def normalize_extract(raw: dict[str, Any]) -> dict[str, Any]:
    confidence_in = raw.get("confidence") if isinstance(raw.get("confidence"), dict) else {}
    fields: dict[str, Any] = {}
    confidence: dict[str, str] = {}
    for key in FIELDS:
        level = str(confidence_in.get(key) or "low").strip().lower()
        if level not in {"high", "medium", "low"}:
            level = "low"
        if key == "po_numbers":
            values = raw.get(key) or []
            if isinstance(values, str):
                values = [part.strip() for part in re.split(r"[,;/]", values) if part.strip()]
            cleaned = [_clean_text(item) for item in values if _clean_text(item)]
            fields[key] = cleaned
            if not cleaned:
                level = "low"
        elif key == "doc_type":
            value = _clean_text(raw.get(key)).lower()
            mapping = {
                "bol": "BOL",
                "bill of lading": "BOL",
                "pod": "POD",
                "proof of delivery": "POD",
                "lumper": "lumper receipt",
                "lumper receipt": "lumper receipt",
                "other": "other",
            }
            fields[key] = mapping.get(value, "")
            if not fields[key]:
                level = "low"
        elif key == "signature_or_stamp":
            value = _clean_text(raw.get(key)).lower()
            fields[key] = value if value in {"yes", "no"} else ""
            if not fields[key]:
                level = "low"
        else:
            fields[key] = _clean_text(raw.get(key))
            if not fields[key]:
                level = "low"
        confidence[key] = level
    low = [key for key, level in confidence.items() if level == "low"]
    return {"fields": fields, "confidence": confidence, "low_confidence": low, "note": ""}


async def extract_scan(image_bytes: bytes, mime: str) -> dict[str, Any]:
    from server import _gemini_config

    api_key, base_url, model = _gemini_config()
    if not api_key:
        raise HTTPException(status_code=503, detail="Document reading is not configured")
    encoded = base64.b64encode(image_bytes).decode("ascii")
    payload = {
        "model": model,
        "messages": [
            {
                "role": "user",
                "content": [
                    {"type": "text", "text": PROMPT},
                    {"type": "image_url", "image_url": {"url": f"data:{mime};base64,{encoded}"}},
                ],
            }
        ],
        "max_tokens": 1200,
        "temperature": 0,
    }
    try:
        async with httpx.AsyncClient(timeout=45.0) as client:
            response = await client.post(
                f"{base_url}/chat/completions",
                headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
                json=payload,
            )
        if response.status_code >= 400:
            raise HTTPException(status_code=502, detail="Could not read the document")
        content = response.json()["choices"][0]["message"]["content"]
        start = content.find("{")
        end = content.rfind("}")
        if start < 0 or end < 0:
            return empty_result("The document could not be read. The clean PDF can still be sent.")
        parsed = json.loads(content[start : end + 1])
        if not isinstance(parsed, dict):
            return empty_result("The document could not be read. The clean PDF can still be sent.")
        return normalize_extract(parsed)
    except HTTPException:
        raise
    except Exception as exc:
        raise HTTPException(status_code=502, detail="Could not read the document") from exc
