"""Growth calculator math. Only math here: no database, web or FastAPI code."""

from decimal import Decimal


def monthly_rate(annual_rate: Decimal) -> Decimal:
    """Return the monthly rate that grows to annual_rate over 12 months."""
    return (1 + annual_rate) ** (Decimal(1) / Decimal(12)) - 1
