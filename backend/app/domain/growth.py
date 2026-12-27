"""Growth calculator math. Only math here: no database, web or FastAPI code."""

from dataclasses import dataclass
from decimal import Decimal


def monthly_rate(annual_rate: Decimal) -> Decimal:
    """Turn a yearly return into the matching monthly return.

    Args:
        annual_rate: The yearly return as a decimal, so 7% is 0.07.

    Returns:
        The monthly return as a decimal, not rounded. Growing by this rate for
        12 months gives the same result as growing by annual_rate for one year.

    Raises:
        decimal.InvalidOperation: If annual_rate is below -1, which means losing
            more than 100% in a year.
    """
    # Dividing by 12 would be too high: 7% / 12 every month grows 7.23% a year.
    return (1 + annual_rate) ** (Decimal(1) / Decimal(12)) - 1


def balance_after(
    initial: Decimal, monthly: Decimal, rate: Decimal, months: int
) -> Decimal:
    """Work out how much money there is after some months.

    Args:
        initial: The starting amount, in dollars.
        monthly: The amount added at the end of each month, in dollars.
        rate: The monthly return as a decimal, from monthly_rate.
        months: How many months the money grows.

    Returns:
        The balance in dollars, not rounded.

    Raises:
        decimal.InvalidOperation: If rate is exactly -1 and months is 0.
    """
    # The formula below divides by the rate, so a 0% return needs its own case.
    if rate == 0:
        return initial + monthly * months

    # This is the formula in docs/architecture.md, section 7.1. growth is how much
    # $1 turns into after all the months.
    growth = (1 + rate) ** months
    starting_money = initial * growth
    contributions = monthly * (growth - 1) / rate
    return starting_money + contributions


def final_balance(
    initial: Decimal, monthly: Decimal, annual_rate: Decimal, years: int
) -> Decimal:
    """Work out how much money there is at the end.

    Args:
        initial: The starting amount, in dollars.
        monthly: The amount added at the end of each month, in dollars.
        annual_rate: The yearly return as a decimal, so 7% is 0.07.
        years: How many years the money grows.

    Returns:
        The final balance in dollars, not rounded.

    Raises:
        decimal.InvalidOperation: If annual_rate is too low. A loss of more than
            100% a year (below -1) never works, and exactly -1 fails if years is 0.
    """
    rate = monthly_rate(annual_rate)
    return balance_after(initial, monthly, rate, years * 12)


def real_balance(balance: Decimal, inflation: Decimal, years: int) -> Decimal:
    """Work out what a future balance would buy at today's prices.

    Args:
        balance: The future balance, in dollars.
        inflation: The yearly rise in prices as a decimal, so 2% is 0.02.
        years: How many years in the future the balance is.

    Returns:
        The balance in today's dollars, not rounded.
    """
    return balance / (1 + inflation) ** years


@dataclass(frozen=True)
class YearPoint:
    """One point on the growth chart: where the money stands after some years.

    Attributes:
        year: How many years have passed. 0 is the start.
        added: The monthly contributions so far, in dollars. It doesn't include
            the starting amount.
        contributed: The money put in so far, in dollars. This is the starting
            amount plus added.
        balance: What the money has grown to, in dollars, not rounded.
    """

    year: int
    added: Decimal
    contributed: Decimal
    balance: Decimal

    @property
    def gains(self) -> Decimal:
        """Work out how much of the balance is growth.

        Returns:
            The balance minus the money put in, in dollars. It's negative
            if money was lost.
        """
        return self.balance - self.contributed


def yearly_balances(
    initial: Decimal, monthly: Decimal, annual_rate: Decimal, years: int
) -> list[YearPoint]:
    """Work out the balance at the end of every year, for the growth chart.

    Args:
        initial: The starting amount, in dollars.
        monthly: The amount added at the end of each month, in dollars.
        annual_rate: The yearly return as a decimal, so 7% is 0.07.
        years: How many years the money grows.

    Returns:
        One YearPoint per year, in order. It starts at year 0, so 10 years gives
        11 points.

    Raises:
        decimal.InvalidOperation: If annual_rate is -1 or below, which means
            losing 100% or more in a year.
    """
    # Worked out once, because it's the slowest step and it's the same every year.
    rate = monthly_rate(annual_rate)

    points = []
    for year in range(years + 1):
        added = monthly * year * 12
        contributed = initial + added
        balance = balance_after(initial, monthly, rate, year * 12)
        points.append(YearPoint(year, added, contributed, balance))
    return points
