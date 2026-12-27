"""Tests for the growth calculator math in app.domain.growth.

Money is in dollars, and returns are decimals, so 7% is 0.07. The expected
amounts are rounded to cents, because the functions don't round.
"""

from decimal import Decimal

from app.domain.growth import final_balance, monthly_rate, real_balance, yearly_balances


def test_zero_return_gives_zero_rate():
    """Check that a 0% yearly return gives a 0% monthly return."""
    assert monthly_rate(Decimal(0)) == 0


def test_twelve_months_give_the_yearly_return():
    """Check that growing by the monthly rate 12 times gives the yearly return, 7%."""
    rate = monthly_rate(Decimal("0.07"))
    # 1/12 can't be stored exactly, so the result is off by a tiny amount.
    assert round((1 + rate) ** 12, 6) == Decimal("1.07")


def test_starting_amount_only():
    """Check the final balance when no money is added each month.

    $10,000 at 7% a year for 10 years. This example comes from FR-1 in
    docs/architecture.md.
    """
    balance = final_balance(Decimal(10000), Decimal(0), Decimal("0.07"), 10)
    assert round(balance, 2) == Decimal("19671.51")


def test_contributions_with_zero_return():
    """Check the final balance when the money doesn't grow.

    $100 a month at 0% for 10 years is just the money put in: 120 x $100. This
    example comes from FR-1 in docs/architecture.md.
    """
    balance = final_balance(Decimal(0), Decimal(100), Decimal(0), 10)
    assert round(balance, 2) == Decimal("12000.00")


def test_starting_amount_and_contributions():
    """Check the final balance with both a starting amount and monthly money.

    $10,000 plus $100 a month, at 7% a year for 10 years.
    """
    balance = final_balance(Decimal(10000), Decimal(100), Decimal("0.07"), 10)
    assert round(balance, 2) == Decimal("36776.69")


def test_yearly_balances_start_with_the_initial_amount():
    """Check the first point on the chart, and how many points there are.

    At year 0 nothing has been added or grown yet, so the money put in and the
    balance are both the starting amount.
    """
    points = yearly_balances(Decimal(10000), Decimal(100), Decimal("0.07"), 10)
    # Year 0 counts too, so 10 years gives 11 points.
    assert len(points) == 11
    assert points[0].added == 0
    assert points[0].contributed == Decimal(10000)
    assert points[0].balance == Decimal(10000)


def test_yearly_balances_end_with_the_final_balance():
    """Check the last point on the chart.

    Its balance should be the same amount that final_balance gives for the same
    inputs.
    """
    points = yearly_balances(Decimal(10000), Decimal(100), Decimal("0.07"), 10)
    # 100 a month for 120 months. contributed also has the 10,000 from the start.
    assert points[-1].added == Decimal(12000)
    assert points[-1].contributed == Decimal(22000)
    assert round(points[-1].balance, 2) == Decimal("36776.69")


def test_gains_are_the_balance_minus_contributions():
    points = yearly_balances(Decimal(10000), Decimal(100), Decimal("0.07"), 10)
    assert points[0].gains == 0
    assert round(points[-1].gains, 2) == Decimal("14776.69")


def test_real_balance_undoes_inflation():
    # Prices rise 10% twice: 1.10 * 1.10 = 1.21.
    assert real_balance(Decimal(121), Decimal("0.10"), 2) == Decimal(100)


def test_real_balance_with_no_inflation_stays_the_same():
    assert real_balance(Decimal(500), Decimal(0), 10) == Decimal(500)
