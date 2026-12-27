from decimal import Decimal

from app.domain.growth import final_balance, monthly_rate


def test_zero_return_gives_zero_rate():
    assert monthly_rate(Decimal(0)) == 0


def test_twelve_months_give_the_yearly_return():
    rate = monthly_rate(Decimal("0.07"))
    assert round((1 + rate) ** 12, 6) == Decimal("1.07")


def test_starting_amount_only():
    balance = final_balance(Decimal(10000), Decimal(0), Decimal("0.07"), 10)
    assert round(balance, 2) == Decimal("19671.51")


def test_contributions_with_zero_return():
    balance = final_balance(Decimal(0), Decimal(100), Decimal(0), 10)
    assert round(balance, 2) == Decimal("12000.00")


def test_starting_amount_and_contributions():
    balance = final_balance(Decimal(10000), Decimal(100), Decimal("0.07"), 10)
    assert round(balance, 2) == Decimal("36776.69")
