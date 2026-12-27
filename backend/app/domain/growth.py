"""Growth calculator math. Only math here: no database, web or FastAPI code."""

from dataclasses import dataclass
from decimal import Decimal


def monthly_rate(annual_rate: Decimal) -> Decimal:
    """Return the monthly rate that grows to annual_rate over 12 months."""
    return (1 + annual_rate) ** (Decimal(1) / Decimal(12)) - 1


def final_balance(
    initial: Decimal, monthly: Decimal, annual_rate: Decimal, years: int
) -> Decimal:
    """Return the balance after contributing at the end of every month."""
    rate = monthly_rate(annual_rate)
    months = years * 12

    if rate == 0:
        return initial + monthly * months

    growth = (1 + rate) ** months
    starting_money = initial * growth
    contributions = monthly * (growth - 1) / rate
    return starting_money + contributions


@dataclass(frozen=True)
class YearPoint:
    """One point on the growth chart."""

    year: int
    contributed: Decimal
    balance: Decimal


def yearly_balances(
    initial: Decimal, monthly: Decimal, annual_rate: Decimal, years: int
) -> list[YearPoint]:
    """Return one point per year, starting at year 0."""
    points = []
    for year in range(years + 1):
        contributed = initial + monthly * year * 12
        balance = final_balance(initial, monthly, annual_rate, year)
        points.append(YearPoint(year, contributed, balance))
    return points
