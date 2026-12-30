"""Driver submit tests use a fake SMTP server and mocked Twilio only."""

from __future__ import annotations

from email import message_from_bytes
from typing import Any

import socket

import pytest
from aiosmtpd.controller import Controller
from fastapi.testclient import TestClient

import server


class FakeSMTPHandler:
    def __init__(self) -> None:
        self.messages: list[bytes] = []

    async def handle_DATA(self, server_, session, envelope) -> str:  # noqa: N802
        self.messages.append(envelope.content)
        return "250 OK"


@pytest.fixture(autouse=True)
def reset_state() -> None:
    server.reset_runtime_state()


@pytest.fixture
def client() -> TestClient:
    return TestClient(server.app)


@pytest.fixture
def smtp_server(monkeypatch: pytest.MonkeyPatch):
    handler = FakeSMTPHandler()
    sock = socket.socket()
    sock.bind(("127.0.0.1", 0))
    port = sock.getsockname()[1]
    sock.close()
    controller = Controller(handler, hostname="127.0.0.1", port=port)
    controller.start()
    monkeypatch.setenv("SMTP_HOST", "127.0.0.1")
    monkeypatch.setenv("SMTP_PORT", str(port))
    monkeypatch.setenv("SMTP_USER", "dispatch-test")
    monkeypatch.setenv("SMTP_PASS", "fake-smtp-pass")
    monkeypatch.setenv("SMTP_STARTTLS", "0")
    monkeypatch.setenv("MAIL_TO", "dispatch@mwtransport.ca")
    yield handler
    controller.stop()


def _pdf_bytes() -> bytes:
    return b"%PDF-1.4\n1 0 obj<<>>endobj\ntrailer<<>>\n%%EOF\n"


def _post(client: TestClient, **extra: Any):
    files = [("pdf", ("trip.pdf", _pdf_bytes(), "application/pdf"))]
    data = {
        "kind": "envelope",
        "subject": "Trip envelope - Unit 904 - Satnam - 2026-03-19-2026-03-20",
        "body": "Truck No.: 904\nDriver 1: Satnam",
        "guest_name": "Satnam",
        "unit": "904",
        "device_id": "test-device",
    }
    data.update(extra.pop("data", {}))
    return client.post("/api/driver/submit", data=data, files=files, **extra)


def test_missing_delivery_config_returns_503(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    for name in ("SMTP_USER", "SMTP_PASS", "MAILER_URL", "MAILER_TOKEN", "TWILIO_ACCOUNT_SID", "TWILIO_AUTH_TOKEN", "TWILIO_WHATSAPP_FROM", "OWNER_WHATSAPP_TO"):
        monkeypatch.delenv(name, raising=False)
    response = _post(client)
    assert response.status_code == 503
    assert "SMTP_PASS" not in response.text
    assert "fake-smtp-pass" not in response.text


def test_email_sends_pdf_to_fake_smtp(client: TestClient, smtp_server: FakeSMTPHandler, monkeypatch: pytest.MonkeyPatch) -> None:
    for name in ("TWILIO_ACCOUNT_SID", "TWILIO_AUTH_TOKEN", "TWILIO_WHATSAPP_FROM", "OWNER_WHATSAPP_TO"):
        monkeypatch.delenv(name, raising=False)
    response = _post(client)
    assert response.status_code == 200
    assert response.json()["email"] is True
    assert response.json()["whatsapp"] is False
    assert len(smtp_server.messages) == 1
    parsed = message_from_bytes(smtp_server.messages[0])
    assert parsed["To"] == "dispatch@mwtransport.ca"
    assert "Trip envelope" in parsed["Subject"]
    assert any(part.get_filename() == "trip.pdf" for part in parsed.walk())


def test_whatsapp_uses_media_url_and_mocked_twilio(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.delenv("SMTP_USER", raising=False)
    monkeypatch.delenv("SMTP_PASS", raising=False)
    monkeypatch.setenv("TWILIO_ACCOUNT_SID", "ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx")
    monkeypatch.setenv("TWILIO_AUTH_TOKEN", "twilio-secret-token")
    monkeypatch.setenv("TWILIO_WHATSAPP_FROM", "whatsapp:+15550001111")
    monkeypatch.setenv("OWNER_WHATSAPP_TO", "whatsapp:+15550002222")
    monkeypatch.setenv("PUBLIC_BASE_URL", "https://mwtransport-api.onrender.com")

    calls: list[dict[str, Any]] = []

    class DummyResponse:
        status_code = 201

    def fake_post(url: str, data: dict[str, str] | None = None, auth: tuple[str, str] | None = None, timeout: float | None = None):
        calls.append({"url": url, "data": data or {}, "auth": auth, "timeout": timeout})
        return DummyResponse()

    monkeypatch.setattr(server.httpx, "post", fake_post)
    response = _post(client)
    assert response.status_code == 200
    assert response.json()["whatsapp"] is True
    assert response.json()["email"] is False
    assert len(calls) == 1
    assert calls[0]["data"]["To"] == "whatsapp:+15550002222"
    assert "Trip envelope" in calls[0]["data"]["Body"]
    media_url = calls[0]["data"]["MediaUrl"]
    assert media_url.startswith("https://mwtransport-api.onrender.com/api/driver/media/")
    token = media_url.rsplit("/", 1)[-1]
    media = client.get(f"/api/driver/media/{token}")
    assert media.status_code == 200
    assert media.content.startswith(b"%PDF")
    assert client.get("/api/driver/media/not-a-real-token").status_code == 404
    assert "twilio-secret-token" not in response.text


def test_rejects_non_pdf_and_oversize(client: TestClient, smtp_server: FakeSMTPHandler) -> None:
    bad = client.post(
        "/api/driver/submit",
        data={"kind": "envelope", "subject": "Trip", "body": "Body", "guest_name": "Satnam", "unit": "904", "device_id": "test-device"},
        files=[("pdf", ("note.txt", b"hello", "text/plain"))],
    )
    assert bad.status_code == 422

    huge = b"%PDF" + b"a" * (20 * 1024 * 1024)
    oversize = client.post(
        "/api/driver/submit",
        data={"kind": "expense", "subject": "Expense", "body": "Body", "guest_name": "Satnam", "unit": "904", "device_id": "test-device"},
        files=[("pdf", ("big.pdf", huge, "application/pdf"))],
    )
    assert oversize.status_code == 413


def test_driver_submit_rate_limit(client: TestClient, smtp_server: FakeSMTPHandler) -> None:
    headers = {"X-Forwarded-For": "203.0.113.55"}
    for _ in range(8):
        assert _post(client, headers=headers).status_code == 200
    blocked = _post(client, headers=headers)
    assert blocked.status_code == 429


def test_mailer_is_used_when_configured(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("MAILER_URL", "https://mailer.example/exec")
    monkeypatch.setenv("MAILER_TOKEN", "mailer-secret-token")
    monkeypatch.delenv("SMTP_USER", raising=False)
    monkeypatch.delenv("SMTP_PASS", raising=False)
    for name in ("TWILIO_ACCOUNT_SID", "TWILIO_AUTH_TOKEN", "TWILIO_WHATSAPP_FROM", "OWNER_WHATSAPP_TO"):
        monkeypatch.delenv(name, raising=False)
    captured: dict[str, Any] = {}

    class DummyResponse:
        status_code = 200

        def json(self) -> dict[str, Any]:
            return {"ok": True}

    class DummyClient:
        def __init__(self, timeout: float | None = None, follow_redirects: bool = False) -> None:
            captured["timeout"] = timeout
            captured["follow_redirects"] = follow_redirects

        def __enter__(self):
            return self

        def __exit__(self, *args: object) -> None:
            return None

        def post(self, url: str, json: dict[str, Any] | None = None):
            captured["url"] = url
            captured["json"] = json or {}
            return DummyResponse()

    monkeypatch.setattr(server.httpx, "Client", DummyClient)
    response = _post(client, headers={"Origin": "https://mwtransport.ca"})
    assert response.status_code == 200
    assert response.json()["email"] is True
    assert response.headers.get("access-control-allow-origin") == "https://mwtransport.ca"
    assert captured["url"] == "https://mailer.example/exec"
    assert captured["follow_redirects"] is True
    assert captured["timeout"] == 45.0
    assert captured["json"]["to"] == "dispatch@mwtransport.ca"
    assert captured["json"]["token"] == "mailer-secret-token"
    assert captured["json"]["attachments"][0]["filename"] == "trip.pdf"
    assert "mailer-secret-token" not in response.text


def test_driver_submit_error_includes_cors(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    for name in ("SMTP_USER", "SMTP_PASS", "MAILER_URL", "MAILER_TOKEN", "TWILIO_ACCOUNT_SID", "TWILIO_AUTH_TOKEN", "TWILIO_WHATSAPP_FROM", "OWNER_WHATSAPP_TO"):
        monkeypatch.delenv(name, raising=False)
    response = _post(client, headers={"Origin": "https://mwtransport.ca"})
    assert response.status_code == 503
    assert response.headers.get("access-control-allow-origin") == "https://mwtransport.ca"


def test_pod_scan_kind_is_accepted(client: TestClient, smtp_server: FakeSMTPHandler, monkeypatch: pytest.MonkeyPatch) -> None:
    for name in ("TWILIO_ACCOUNT_SID", "TWILIO_AUTH_TOKEN", "TWILIO_WHATSAPP_FROM", "OWNER_WHATSAPP_TO", "MAILER_URL", "MAILER_TOKEN"):
        monkeypatch.delenv(name, raising=False)
    response = _post(client, data={"kind": "pod", "subject": "POD - Trip 123 - Truck 904 - 2026-12-30", "body": "TEST - ignore"})
    assert response.status_code == 200
    assert response.json()["ok"] is True
    assert "POD - Trip 123" in smtp_server.messages[0].decode("utf-8", errors="replace")


def test_driver_chat_prompt_includes_guardrails(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("GEMINI_API_KEY", "test-key-not-a-secret")
    captured: dict[str, Any] = {}

    async def fake_complete(messages: list[dict[str, str]]) -> str:
        captured["system"] = messages[0]["content"]
        return "Fill in the end odometer before sending."

    monkeypatch.setattr(server, "complete_chat", fake_complete)
    response = client.post(
        "/api/chat",
        json={
            "session_id": "driver-1",
            "message": "What is missing?",
            "mode": "driver",
            "lang": "en",
            "context": '{"envelope":{"endOdometer":""}}',
        },
    )
    assert response.status_code == 200
    system = captured["system"]
    assert "missing odometer" in system
    assert "all 4 corners visible" in system
    assert "contact dispatch" in system
    assert "Do not invent pay rates" in system
