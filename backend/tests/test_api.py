from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health_does_not_expose_secret():
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "ok"
    assert "api_key" not in response.text.lower()


def test_review_rejects_blank_code():
    response = client.post(
        "/api/review",
        json={"code": "   ", "language": "python"},
    )
    assert response.status_code == 422


def test_review_rejects_oversized_code():
    response = client.post(
        "/api/review",
        json={"code": "x" * 20001, "language": "python"},
    )
    assert response.status_code == 422


def test_review_without_provider_key_returns_clear_error(monkeypatch):
    monkeypatch.delenv("GEMINI_API_KEY", raising=False)
    response = client.post(
        "/api/review",
        json={"code": "print('hello')", "language": "python"},
    )
    assert response.status_code == 503
    assert "not configured" in response.json()["detail"].lower()
