"""Tests for the MW Transport Gemini chat API."""

from __future__ import annotations

from typing import Any
from unittest.mock import patch

import pytest
from fastapi.testclient import TestClient

import server


class DummyResponse:
    def __init__(self, status_code: int = 200, payload: dict[str, Any] | None = None) -> None:
        self.status_code = status_code
        self._payload = payload or {
            "choices": [{"message": {"content": "Dispatch is available 24/7."}}]
        }

    def json(self) -> dict[str, Any]:
        return self._payload


class DummyAsyncClient:
    calls: list[dict[str, Any]] = []
    response: DummyResponse = DummyResponse()
    error: Exception | None = None

    def __init__(self, *args: Any, **kwargs: Any) -> None:
        self.timeout = kwargs.get("timeout")

    async def __aenter__(self) -> "DummyAsyncClient":
        return self

    async def __aexit__(self, *args: Any) -> bool:
        return False

    async def post(self, url: str, headers: dict[str, str] | None = None, json: dict[str, Any] | None = None) -> DummyResponse:
        DummyAsyncClient.calls.append(
            {
                "url": url,
                "headers": headers or {},
                "json": json or {},
                "timeout": self.timeout,
            }
        )
        if DummyAsyncClient.error is not None:
            raise DummyAsyncClient.error
        return DummyAsyncClient.response


@pytest.fixture(autouse=True)
def reset_state(monkeypatch: pytest.MonkeyPatch) -> None:
    server.reset_runtime_state()
    DummyAsyncClient.calls = []
    DummyAsyncClient.response = DummyResponse()
    DummyAsyncClient.error = None
    monkeypatch.setenv("GEMINI_API_KEY", "test-key-not-a-secret")
    monkeypatch.delenv("GEMINI_BASE_URL", raising=False)
    monkeypatch.delenv("GEMINI_MODEL", raising=False)
    yield
    server.reset_runtime_state()


@pytest.fixture
def client() -> TestClient:
    return TestClient(server.app)


@pytest.fixture
def mock_gemini():
    with patch("server.httpx.AsyncClient", DummyAsyncClient):
        yield DummyAsyncClient


def test_healthz(client: TestClient) -> None:
    response = client.get("/healthz")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_api_health(client: TestClient) -> None:
    response = client.get("/api/health")
    assert response.status_code == 200
    assert response.json() == {"status": "ok"}


def test_chat_returns_reply(client: TestClient, mock_gemini: type[DummyAsyncClient]) -> None:
    response = client.post("/api/chat", json={"session_id": "s-1", "message": "What is your USDOT?"})
    assert response.status_code == 200
    assert response.json() == {"reply": "Dispatch is available 24/7."}

    assert len(mock_gemini.calls) == 1
    call = mock_gemini.calls[0]
    assert call["url"] == "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions"
    assert call["headers"]["Authorization"] == "Bearer test-key-not-a-secret"
    assert call["json"]["model"] == "gemini-3.5-flash-lite"
    assert call["json"]["max_tokens"] == 2048
    assert call["timeout"] == 45.0
    messages = call["json"]["messages"]
    assert messages[0]["role"] == "system"
    assert "MW Assistant" in messages[0]["content"]
    assert "powered by Grok" not in messages[0]["content"]
    system = messages[0]["content"]
    assert "Interac e-Transfer" in system
    assert "Net 30" in system
    assert "3% Credit Card Fee" in system
    assert "accounts@mwtransport.ca" in system
    assert "Acc@mwtransport.ca" in system
    assert "routing number" in system.lower() or "routing" in system.lower()
    assert messages[-1] == {"role": "user", "content": "What is your USDOT?"}


def test_custom_gemini_env(client: TestClient, mock_gemini: type[DummyAsyncClient], monkeypatch: pytest.MonkeyPatch) -> None:
    monkeypatch.setenv("GEMINI_BASE_URL", "https://example.test/v1beta/openai/")
    monkeypatch.setenv("GEMINI_MODEL", "gemini-custom")
    response = client.post("/api/chat", json={"session_id": "s-env", "message": "Hello"})
    assert response.status_code == 200
    call = mock_gemini.calls[0]
    assert call["url"] == "https://example.test/v1beta/openai/chat/completions"
    assert call["json"]["model"] == "gemini-custom"


def test_session_history_retention(client: TestClient, mock_gemini: type[DummyAsyncClient]) -> None:
    first = client.post("/api/chat", json={"session_id": "hist-1", "message": "Hello"})
    assert first.status_code == 200

    mock_gemini.response = DummyResponse(payload={"choices": [{"message": {"content": "We run dry van and reefer."}}]})
    second = client.post("/api/chat", json={"session_id": "hist-1", "message": "What equipment do you run?"})
    assert second.status_code == 200
    assert second.json()["reply"] == "We run dry van and reefer."

    follow_up = mock_gemini.calls[1]["json"]["messages"]
    assert follow_up[1] == {"role": "user", "content": "Hello"}
    assert follow_up[2] == {"role": "assistant", "content": "Dispatch is available 24/7."}
    assert follow_up[3] == {"role": "user", "content": "What equipment do you run?"}

    history = server._session_history("hist-1")
    assert history[-2:] == [
        {"role": "user", "content": "What equipment do you run?"},
        {"role": "assistant", "content": "We run dry van and reefer."},
    ]


def test_session_history_keeps_last_twenty_messages(client: TestClient, mock_gemini: type[DummyAsyncClient]) -> None:
    for index in range(12):
        mock_gemini.response = DummyResponse(payload={"choices": [{"message": {"content": f"reply-{index}"}}]})
        response = client.post("/api/chat", json={"session_id": "cap-1", "message": f"msg-{index}"})
        assert response.status_code == 200

    history = server._session_history("cap-1")
    assert len(history) == 20
    assert history[0] == {"role": "user", "content": "msg-2"}
    assert history[-1] == {"role": "assistant", "content": "reply-11"}


def test_rate_limiting(client: TestClient, mock_gemini: type[DummyAsyncClient]) -> None:
    headers = {"X-Forwarded-For": "203.0.113.10, 10.0.0.1"}
    for index in range(20):
        response = client.post(
            "/api/chat",
            json={"session_id": f"rl-{index}", "message": "Hi"},
            headers=headers,
        )
        assert response.status_code == 200

    blocked = client.post(
        "/api/chat",
        json={"session_id": "rl-blocked", "message": "Hi"},
        headers=headers,
    )
    assert blocked.status_code == 429

    other_ip = client.post(
        "/api/chat",
        json={"session_id": "rl-other", "message": "Hi"},
        headers={"X-Forwarded-For": "198.51.100.20"},
    )
    assert other_ip.status_code == 200
    assert len(mock_gemini.calls) == 21


def test_missing_api_key(client: TestClient, monkeypatch: pytest.MonkeyPatch, mock_gemini: type[DummyAsyncClient]) -> None:
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    response = client.post("/api/chat", json={"session_id": "s-missing", "message": "Hello"})
    assert response.status_code == 502
    assert response.json() == {"detail": "Assistant unavailable right now"}
    assert mock_gemini.calls == []
    body = response.text
    assert "GEMINI_API_KEY" not in body
    assert "test-key" not in body


def test_upstream_failure(client: TestClient, mock_gemini: type[DummyAsyncClient]) -> None:
    mock_gemini.response = DummyResponse(status_code=500, payload={"error": "nope"})
    response = client.post("/api/chat", json={"session_id": "s-up", "message": "Hello"})
    assert response.status_code == 502
    assert response.json() == {"detail": "Assistant unavailable right now"}


def test_system_prompt_keeps_bank_numbers_private() -> None:
    prompt = server.CHAT_SYSTEM.lower()
    assert "never share raw bank account" in prompt
    assert "interac e-transfer" in prompt
    assert "ach and wire" in prompt
    assert "net 15" in prompt
    assert "net 60" in prompt
    assert "3% credit card fee" in prompt
    # Public identifiers only — no transit/account/routing digit strings.
    assert "transit number:" not in prompt
    assert "account number:" not in prompt
    assert "routing number:" not in prompt


def test_visit_endpoint_and_cors_on_error(client: TestClient, monkeypatch: pytest.MonkeyPatch) -> None:
    visit = client.post("/api/visit", json={"path": "/", "lang": "en"}, headers={"Origin": "https://mwtransport.ca"})
    assert visit.status_code == 200
    assert visit.json() == {"ok": True}
    assert visit.headers.get("access-control-allow-origin") == "https://mwtransport.ca"

    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    failed = client.post(
        "/api/chat",
        json={"session_id": "cors-1", "message": "Hello"},
        headers={"Origin": "https://mwtransport.ca"},
    )
    assert failed.status_code == 502
    assert failed.headers.get("access-control-allow-origin") == "https://mwtransport.ca"


def test_chat_validation(client: TestClient) -> None:
    too_long_session = client.post("/api/chat", json={"session_id": "x" * 101, "message": "Hello"})
    assert too_long_session.status_code == 422

    empty_message = client.post("/api/chat", json={"session_id": "s-1", "message": "   "})
    assert empty_message.status_code == 422
