"""Tests for the limits on the growth calculator's input."""

from decimal import Decimal

import pytest
from pydantic import ValidationError

from app.modules.tools.schemas import GrowthRequest

NORMAL = {
    "initial_amount": "10000.00",
    "monthly_contribution": "100.00",
    "years": 10,
    "annual_return": "0.07",
}


def test_accepts_normal_inputs():
    request = GrowthRequest(**NORMAL)
    assert request.initial_amount == Decimal(10000)
    assert request.annual_return == Decimal("0.07")


# Each row swaps one normal value for a bad one.
@pytest.mark.parametrize(
    ("field", "value"),
    [
        ("initial_amount", "-1"),
        ("initial_amount", "1000000000001"),
        ("monthly_contribution", "1000000000001"),
        ("years", 0),
        ("years", 201),
        ("annual_return", "-1"),
        ("annual_return", "10.01"),
        ("inflation", "10.01"),
    ],
)
def test_rejects_inputs_outside_the_limits(field, value):
    with pytest.raises(ValidationError):
        GrowthRequest(**(NORMAL | {field: value}))
