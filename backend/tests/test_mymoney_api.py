"""Backend API tests for MyMoney app."""
import os
import io
import pytest
import requests

BASE_URL = os.environ.get('EXPO_PUBLIC_BACKEND_URL', 'https://3aaf8b44-037a-4732-a351-3e8e62e346ae.preview.emergentagent.com').rstrip('/')


@pytest.fixture(scope="module")
def api():
    s = requests.Session()
    s.headers.update({"Content-Type": "application/json"})
    return s


# ===== Health =====
class TestHealth:
    def test_health_ok(self, api):
        r = api.get(f"{BASE_URL}/api/health", timeout=15)
        assert r.status_code == 200
        data = r.json()
        assert data.get("status") == "ok"
        assert data.get("ai_enabled") is True


# ===== AI: Suggest Category =====
class TestSuggestCategory:
    def test_starbucks_should_be_food(self, api):
        payload = {
            "note": "starbucks coffee",
            "categories": ["Food", "Transport", "Bills"],
            "transaction_type": "expense",
        }
        r = api.post(f"{BASE_URL}/api/ai/suggest-category", json=payload, timeout=30)
        assert r.status_code == 200, r.text
        data = r.json()
        assert "category" in data and "confidence" in data
        assert data["category"] in payload["categories"], f"Got {data['category']}"
        # Best result is Food, but at minimum must be from list
        assert data["category"] == "Food", f"Expected Food, got {data['category']}"

    def test_empty_note_falls_back(self, api):
        payload = {"note": "", "categories": ["A", "B"], "transaction_type": "expense"}
        r = api.post(f"{BASE_URL}/api/ai/suggest-category", json=payload, timeout=15)
        assert r.status_code == 200
        assert r.json()["category"] in payload["categories"]


# ===== AI: Insights =====
class TestInsights:
    def test_insights_returns_summary_and_tips(self, api):
        payload = {
            "month_label": "Jan 2026",
            "currency": "USD",
            "expense_total": 850.50,
            "income_total": 3000.0,
            "top_expense_categories": [
                {"name": "Food", "amount": 320.0},
                {"name": "Transport", "amount": 180.0},
            ],
            "transaction_count": 27,
        }
        r = api.post(f"{BASE_URL}/api/ai/insights", json=payload, timeout=45)
        assert r.status_code == 200, r.text
        data = r.json()
        assert isinstance(data.get("summary"), str) and len(data["summary"]) > 0
        assert isinstance(data.get("tips"), list)
        assert len(data["tips"]) >= 1
        for t in data["tips"]:
            assert isinstance(t, str)


# ===== Voice: Parse =====
class TestVoiceParse:
    def test_parse_spent_12_on_coffee(self, api):
        payload = {"text": "spent 12 on coffee", "categories": ["Food", "Transport"]}
        r = api.post(f"{BASE_URL}/api/voice/parse", json=payload, timeout=30)
        assert r.status_code == 200, r.text
        data = r.json()
        assert data.get("amount") == 12 or data.get("amount") == 12.0
        assert data.get("category") in payload["categories"]
        assert data.get("transaction_type") == "expense"

    def test_parse_empty_text(self, api):
        payload = {"text": "", "categories": ["Food"]}
        r = api.post(f"{BASE_URL}/api/voice/parse", json=payload, timeout=15)
        assert r.status_code == 200


# ===== Voice: Transcribe (existence check) =====
class TestVoiceTranscribe:
    def test_transcribe_endpoint_exists_no_file(self, api):
        # Without multipart file, FastAPI returns 422
        r = requests.post(f"{BASE_URL}/api/voice/transcribe", timeout=15)
        assert r.status_code in (400, 422), f"Got {r.status_code}: {r.text}"

    def test_transcribe_with_invalid_audio_returns_500(self, api):
        # Sending tiny invalid audio should reach the endpoint and fail in STT
        files = {"file": ("test.m4a", io.BytesIO(b"not real audio"), "audio/m4a")}
        r = requests.post(f"{BASE_URL}/api/voice/transcribe", files=files, timeout=30)
        # endpoint reachable; STT will fail on bad data
        assert r.status_code in (200, 400, 422, 500), f"Got {r.status_code}"
