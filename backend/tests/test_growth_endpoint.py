"""Tests for the growth calculator endpoint."""

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)

URL = "/api/v1/tools/growth-projection"
NORMAL = {
    "initial_amount": "10000.00",
    "monthly_contribution": "100.00",
    "years": 10,
    "annual_return": "0.07",
}


def test_returns_one_row_per_year():
    response = client.post(URL, json=NORMAL)

    assert response.status_code == 200
    years = response.json()["years"]
    assert len(years) == 11
    assert years[-1] == {
        "year": 10,
        "added": "12000.00",
        "contributions": "22000.00",
        "balance": "36776.69",
        "gains": "14776.69",
        "real_balance": "36776.69",
    }


def test_adjusts_for_inflation():
    """Check that real_balance is lower than the balance when prices rise.

    With 2% inflation, year 0 stays the same because no time has passed.
    """
    response = client.post(URL, json=NORMAL | {"inflation": "0.02"})

    assert response.status_code == 200
    years = response.json()["years"]
    assert years[0]["real_balance"] == "10000.00"
    assert years[-1]["real_balance"] == "30169.69"


def test_rejects_too_many_years():
    response = client.post(URL, json=NORMAL | {"years": 201})
    assert response.status_code == 422


def test_accepts_every_input_at_its_maximum():
    """Check that the largest allowed inputs don't crash the calculation."""
    largest = {
        "initial_amount": "1000000000000",
        "monthly_contribution": "1000000000000",
        "years": 200,
        "annual_return": "10",
        "inflation": "10",
    }
    response = client.post(URL, json=largest)
    assert response.status_code == 200
