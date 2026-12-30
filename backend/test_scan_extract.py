from scan_extract import empty_result, normalize_extract


def test_normalize_keeps_readable_fields_and_blanks_guesses() -> None:
    result = normalize_extract(
        {
            "doc_type": "bill of lading",
            "bol_number": "BOL-TEST-17",
            "po_numbers": ["PO-100", "unknown", "PO-200"],
            "seal_number": "SEAL-9",
            "shipper": "TEST Shipper Edmonton",
            "consignee": "",
            "pickup_date": "2026-12-30",
            "delivery_date": "n/a",
            "pieces": "18",
            "weight": "42000 lb",
            "signature_or_stamp": "yes",
            "osd_notes": "2 cartons short",
            "confidence": {
                "bol_number": "high",
                "consignee": "low",
                "delivery_date": "low",
            },
        }
    )
    assert result["fields"]["doc_type"] == "BOL"
    assert result["fields"]["bol_number"] == "BOL-TEST-17"
    assert result["fields"]["po_numbers"] == ["PO-100", "PO-200"]
    assert result["fields"]["consignee"] == ""
    assert result["fields"]["delivery_date"] == ""
    assert "consignee" in result["low_confidence"]
    assert "delivery_date" in result["low_confidence"]


def test_empty_result_invents_nothing() -> None:
    result = empty_result("offline")
    assert result["fields"]["bol_number"] == ""
    assert result["fields"]["po_numbers"] == []
    assert result["note"] == "offline"
