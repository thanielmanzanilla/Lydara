"""
Tests for the /health endpoint in app.main.
"""

# TestClient sends requests to the app in memory, without starting a real server.
from fastapi.testclient import TestClient

# app is the FastAPI application object we're testing.
from app.main import app

# Create one client connected to our app. Every test in this file can reuse it.
client = TestClient(app)

"""
Check that GET /health answers 200 with {"status": "ok"}.

/api/v1/health is how a server says "I'm alive". Later, AWS will call it to
decide whether the app is running.
"""


def test_health_returns_ok():
    # Send a GET request to /api/v1/health, like a browser would, and keep the response.
    response = client.get("/api/v1/health")

    # 200 is the HTTP status code for success.
    assert response.status_code == 200

    # response.json() turns the JSON body into a Python dict, so we can compare it.
    assert response.json() == {"status": "ok"}
