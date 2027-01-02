# Dispatch ingest API

This API lets a later load-booking bot create or update loads and list drivers. It is for `mwtransport.ca`.

Set `DISPATCH_API_KEY` on the API service. Do not put the key in the website or in this repository. Send it on every request as the `X-API-Key` header.

Requests are rejected when the key is missing or wrong. Failed keys are rate-limited.

## List drivers

`GET /api/dispatch/drivers`

```bash
curl -sS "$API_BASE/api/dispatch/drivers" \
  -H "X-API-Key: $DISPATCH_API_KEY"
```

The response is `{ "drivers": [ { "id", "name", "email", "phone", "truck", "status", "created_at" } ] }`.

Only an approved driver email can be assigned a load.

## Create or update a load

`POST /api/dispatch/loads`

```bash
curl -sS -X POST "$API_BASE/api/dispatch/loads" \
  -H "Content-Type: application/json" \
  -H "X-API-Key: $DISPATCH_API_KEY" \
  -d '{
    "id": "optional-stable-id",
    "broker": "TEST Broker",
    "load_no": "TEST-100",
    "po_numbers": ["PO-1", "PO-2"],
    "bol": "BOL-9",
    "driver_email": "driver@example.com",
    "truck": "904",
    "trailer": "5301",
    "equipment": "Dry van",
    "commodity": "General freight",
    "weight": "42000",
    "miles": "2100",
    "rate": "hidden from the driver app",
    "stops": [
      {
        "type": "pickup",
        "company": "Edmonton yard",
        "address": "2624 Mill Woods Road East NW",
        "city": "Edmonton",
        "region": "AB",
        "appointment": "2026-12-31 08:00",
        "contact": "Dispatch",
        "phone": "2693251241",
        "references": "PU-1",
        "instructions": "Check in at the office"
      },
      {
        "type": "delivery",
        "company": "Vaughan terminal",
        "address": "11339 Albion Vaughan Rd",
        "city": "Vaughan",
        "region": "ON",
        "appointment": "2027-01-02 14:00"
      }
    ],
    "filename": "rate-confirmation.pdf",
    "mime": "application/pdf",
    "file_base64": ""
  }'
```

If `id` matches an existing load, the payload and driver assignment are updated. The response is `{ "id": "..." }`.

`driver_email` is optional. When it is present, it must belong to an approved driver account. The driver app shows the load without the `rate` field.

## Fuel plans

`POST /api/dispatch/fuel-plans` stores a fuel plan from the Fuel Guide assistant. Use the same `X-API-Key` header as load ingest.

The plan is matched to a trip by `trip_id`, then `load_ref`, then the active trip for `unit`. If nothing matches, it is stored for that unit or driver.

```bash
curl -sS -X POST "$API_BASE/api/dispatch/fuel-plans" \
  -H "Content-Type: application/json" \
  -H "X-API-Key: $DISPATCH_API_KEY" \
  -d '{
    "load_ref": "TEST-100",
    "unit": "902",
    "driver_email": "driver@example.com",
    "title": "TEST fuel plan",
    "valid_date": "2026-12-30",
    "route_summary": "Edmonton to Toronto",
    "advice": "Fill in Canada before the border.",
    "stops": [
      {
        "order": 1,
        "name": "TEST Fuel Stop",
        "city": "Swift Current",
        "state_prov": "SK",
        "highway_exit": "Hwy 1",
        "lat": 50.288,
        "lon": -107.794,
        "price": 1.42,
        "currency": "CAD",
        "unit": "L",
        "card": "BVD",
        "miles_from_start": 380,
        "note": "TEST stop"
      }
    ],
    "message_text": "TEST fuel plan for unit 902"
  }'
```

`GET /api/dispatch/fuel-plans?unit=902&load_ref=TEST-100` lists plans. `DELETE /api/dispatch/fuel-plans/{id}` removes one. Both need the API key.

The owner dispatch page is `/dispatch`. It accepts `DISPATCH_ADMIN_PIN_SHA256` with `DISPATCH_ADMIN_PIN_SALT`, and falls back to `DISPATCH_ADMIN_PIN` when the hash is not set. The PIN is not this API key.
