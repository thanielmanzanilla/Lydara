from decimal import Decimal

from app.domain.growth import final_balance, monthly_rate, yearly_balances


def test_zero_return_gives_zero_rate():
    assert monthly_rate(Decimal(0)) == 0


def test_twelve_months_give_the_yearly_return():
    rate = monthly_rate(Decimal("0.07"))
    # 1/12 can't be stored exactly, so the result is off by a tiny amount.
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


def test_yearly_balances_start_with_the_initial_amount():
    points = yearly_balances(Decimal(10000), Decimal(100), Decimal("0.07"), 10)
    # Year 0 counts too, so 10 years gives 11 points.
    assert len(points) == 11
    assert points[0].contributed == Decimal(10000)
    assert points[0].balance == Decimal(10000)


def test_yearly_balances_end_with_the_final_balance():
    points = yearly_balances(Decimal(10000), Decimal(100), Decimal("0.07"), 10)
    # 10,000 at the start, plus 100 a month for 120 months.
    assert points[-1].contributed == Decimal(22000)
    assert round(points[-1].balance, 2) == Decimal("36776.69")
