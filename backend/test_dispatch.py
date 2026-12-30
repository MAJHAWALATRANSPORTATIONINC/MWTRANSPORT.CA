import os

os.environ["DISPATCH_DB_PATH"] = "/tmp/mw-dispatch-test.sqlite"
os.environ["JWT_SECRET"] = "test-jwt-secret"
os.environ["DISPATCH_ADMIN_PIN"] = "246810"
os.environ["DISPATCH_API_KEY"] = "test-api-key"

from fastapi.testclient import TestClient

import dispatch_store as store
import server

store.init_store()
client = TestClient(server.app)


def setup_function() -> None:
    if os.path.exists(os.environ["DISPATCH_DB_PATH"]):
        os.remove(os.environ["DISPATCH_DB_PATH"])
    store._sqlite = None
    store.init_store()


def test_register_approve_login_and_guest_claim() -> None:
    created = client.post(
        "/api/driver/register",
        json={"name": "TEST Driver", "email": "test-driver@example.com", "phone": "2695550100", "truck": "904", "password": "password1", "device_id": "device-1"},
    )
    assert created.status_code == 200
    pending = client.post("/api/driver/login", json={"email": "test-driver@example.com", "password": "password1"})
    assert pending.status_code == 403

    drivers = client.get("/api/dispatch/drivers", headers={"X-Dispatch-Pin": "246810"})
    assert drivers.status_code == 200
    driver_id = drivers.json()["drivers"][0]["id"]
    assert client.post(f"/api/dispatch/drivers/{driver_id}/approve", headers={"X-Dispatch-Pin": "246810"}).status_code == 200

    login = client.post("/api/driver/login", json={"email": "test-driver@example.com", "password": "password1", "device_id": "device-1"})
    assert login.status_code == 200
    token = login.json()["token"]
    me = client.get("/api/driver/me", headers={"Authorization": f"Bearer {token}"})
    assert me.json()["email"] == "test-driver@example.com"


def test_ingest_requires_api_key_and_hides_rate_from_driver() -> None:
    denied = client.post("/api/dispatch/loads", json={"load_no": "L1"})
    assert denied.status_code == 401
    created = client.post(
        "/api/driver/register",
        json={"name": "TEST Driver", "email": "trip@example.com", "phone": "2695550100", "truck": "904", "password": "password1"},
    )
    assert created.status_code == 200
    driver_id = client.get("/api/dispatch/drivers", headers={"X-Dispatch-Pin": "246810"}).json()["drivers"][0]["id"]
    client.post(f"/api/dispatch/drivers/{driver_id}/approve", headers={"X-Dispatch-Pin": "246810"})
    token = client.post("/api/driver/login", json={"email": "trip@example.com", "password": "password1"}).json()["token"]
    ingested = client.post(
        "/api/dispatch/loads",
        headers={"X-API-Key": "test-api-key"},
        json={
            "broker": "TEST Broker",
            "load_no": "TEST-100",
            "po_numbers": ["PO-1", "PO-2"],
            "rate": "9999",
            "driver_email": "trip@example.com",
            "stops": [
                {"type": "pickup", "company": "Edmonton yard", "city": "Edmonton", "region": "AB", "address": "Edmonton AB"},
                {"type": "delivery", "company": "Vaughan", "city": "Vaughan", "region": "ON", "address": "Vaughan ON"},
            ],
        },
    )
    assert ingested.status_code == 200
    trips = client.get("/api/driver/trips", headers={"Authorization": f"Bearer {token}"})
    assert trips.status_code == 200
    trip = trips.json()["trips"][0]
    assert "rate" not in trip["load"]
    assert trip["load"]["po_numbers"] == ["PO-1", "PO-2"]
    status = client.post(
        f"/api/driver/trips/{trip['id']}/status",
        headers={"Authorization": f"Bearer {token}"},
        json={"stop_index": 0, "status": "arrived"},
    )
    assert status.status_code == 200
