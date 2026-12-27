from decimal import Decimal

from app.domain.growth import monthly_rate


def test_zero_return_gives_zero_rate():
    assert monthly_rate(Decimal("0")) == 0


def test_twelve_months_give_the_yearly_return():
    rate = monthly_rate(Decimal("0.07"))
    assert round((1 + rate) ** 12, 6) == Decimal("1.07")
