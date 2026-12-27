"""
Tests for the /api/v1/health endpoint in app.main.
"""

# TestClient sends requests to the app in memory, without starting a real server.
from fastapi.testclient import TestClient

# app is the FastAPI application object we're testing.
from app.main import app

# Create one client connected to our app. Every test in this file can reuse it.
client = TestClient(app)

"""
Check that GET /api/v1/health answers 200 when the database works, and 503 when
it's down. The tests replace check_database with a fake, so they don't need a
real database.

/api/v1/health is how a server says "I'm alive". Later, AWS will call it to
decide whether the app is running.
"""


def test_health_is_ok_when_database_works(monkeypatch):
    monkeypatch.setattr("app.main.check_database", lambda url: "ok")

    response = client.get("/api/v1/health")

    assert response.status_code == 200
    assert response.json() == {"status": "ok", "database": "ok"}


def test_health_fails_when_database_is_down(monkeypatch):
    monkeypatch.setattr("app.main.check_database", lambda url: "unreachable")

    response = client.get("/api/v1/health")

    assert response.status_code == 503
    assert response.json() == {"status": "error", "database": "unreachable"}
