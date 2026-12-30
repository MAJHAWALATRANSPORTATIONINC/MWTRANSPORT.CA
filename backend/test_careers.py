"""Career application tests use a fake SMTP server and mocked Twilio only."""

from __future__ import annotations

import socket
from email import message_from_bytes
from typing import Any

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


def _application(**overrides: Any) -> dict[str, Any]:
    payload = {
        "role": "driver",
        "name": "Satnam Singh",
        "phone": "269-555-0100",
        "email": "satnam@example.com",
        "city": "Vaughan, ON",
        "answers": {"1. How many years of commercial tractor-trailer experience do you have?": "5+ years"},
        "quiz_score": 8,
        "quiz_total": 10,
        "files": {},
        "agreement": True,
        "agreement_at": "2026-12-30T04:10:00.000Z",
    }
    payload.update(overrides)
    return payload


def test_missing_smtp_returns_503(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.delenv("SMTP_USER", raising=False)
    monkeypatch.delenv("SMTP_PASS", raising=False)
    monkeypatch.delenv("MAILER_URL", raising=False)
    monkeypatch.delenv("MAILER_TOKEN", raising=False)
    response = client.post("/api/careers", json=_application())
    assert response.status_code == 503
    assert "SMTP_PASS" not in response.text


def test_upload_and_application_email_with_fake_smtp(client: TestClient, smtp_server: FakeSMTPHandler, monkeypatch: pytest.MonkeyPatch) -> None:
    for name in ("TWILIO_ACCOUNT_SID", "TWILIO_AUTH_TOKEN", "TWILIO_WHATSAPP_FROM", "OWNER_WHATSAPP_TO"):
        monkeypatch.delenv(name, raising=False)

    upload = client.post(
        "/api/careers/upload",
        files=[("file", ("resume.pdf", b"%PDF-1.4 resume", "application/pdf"))],
    )
    assert upload.status_code == 200
    file_id = upload.json()["file_id"]
    assert upload.json()["filename"] == "resume.pdf"

    response = client.post("/api/careers", json=_application(files={"resume": file_id}))
    assert response.status_code == 200
    body = response.json()
    assert body["id"].startswith("MW-")
    assert body["quiz_score"] == 8
    assert body["quiz_total"] == 10

    assert len(smtp_server.messages) == 1
    parsed = message_from_bytes(smtp_server.messages[0])
    assert parsed["To"] == "dispatch@mwtransport.ca"
    text = smtp_server.messages[0].decode("utf-8", errors="replace")
    assert "Satnam Singh" in text
    assert "Terms agreement: True" in text
    assert "2026-12-30T04:10:00.000Z" in text
    assert "resume-resume.pdf" in text


def test_whatsapp_notice_is_text_only(client: TestClient, smtp_server: FakeSMTPHandler, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("TWILIO_ACCOUNT_SID", "ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx")
    monkeypatch.setenv("TWILIO_AUTH_TOKEN", "twilio-secret-token")
    monkeypatch.setenv("TWILIO_WHATSAPP_FROM", "whatsapp:+15550001111")
    monkeypatch.setenv("OWNER_WHATSAPP_TO", "whatsapp:+15550002222")
    calls: list[dict[str, Any]] = []

    class DummyResponse:
        status_code = 201

    def fake_post(url: str, data: dict[str, str] | None = None, auth: tuple[str, str] | None = None, timeout: float | None = None):
        calls.append({"url": url, "data": data or {}})
        return DummyResponse()

    monkeypatch.setattr(server.httpx, "post", fake_post)
    response = client.post("/api/careers", json=_application())
    assert response.status_code == 200
    assert len(calls) == 1
    assert "Satnam Singh" in calls[0]["data"]["Body"]
    assert "driver" in calls[0]["data"]["Body"]
    assert "269-555-0100" in calls[0]["data"]["Body"]
    assert response.json()["id"] in calls[0]["data"]["Body"]
    assert "MediaUrl" not in calls[0]["data"]
    assert "twilio-secret-token" not in response.text


def test_rejects_bad_upload_and_missing_agreement(client: TestClient, smtp_server: FakeSMTPHandler) -> None:
    bad = client.post(
        "/api/careers/upload",
        files=[("file", ("notes.txt", b"hello", "text/plain"))],
    )
    assert bad.status_code == 422

    missing = client.post("/api/careers", json=_application(agreement=False))
    assert missing.status_code == 422


def test_career_mailer_includes_reply_to(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("MAILER_URL", "https://mailer.example/exec")
    monkeypatch.setenv("MAILER_TOKEN", "mailer-secret-token")
    monkeypatch.delenv("SMTP_USER", raising=False)
    monkeypatch.delenv("SMTP_PASS", raising=False)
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
            captured["json"] = json or {}
            return DummyResponse()

    monkeypatch.setattr(server.httpx, "Client", DummyClient)
    response = client.post("/api/careers", json=_application(), headers={"Origin": "https://majhawalatransport.com"})
    assert response.status_code == 200
    assert captured["json"]["replyTo"] == "satnam@example.com"
    assert captured["json"]["to"] == "dispatch@mwtransport.ca"
    assert response.headers.get("access-control-allow-origin") == "https://majhawalatransport.com"


def test_career_rate_limit(client: TestClient, smtp_server: FakeSMTPHandler) -> None:
    headers = {"X-Forwarded-For": "203.0.113.77"}
    for _ in range(8):
        assert client.post("/api/careers", json=_application(), headers=headers).status_code == 200
    blocked = client.post("/api/careers", json=_application(), headers=headers)
    assert blocked.status_code == 429
