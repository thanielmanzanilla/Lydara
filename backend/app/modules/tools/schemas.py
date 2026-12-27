"""The data the calculator tools accept."""

from decimal import Decimal

from pydantic import BaseModel, Field


class GrowthRequest(BaseModel):
    """What the growth calculator accepts.

    Attributes:
        initial_amount: The starting amount, in dollars.
        monthly_contribution: The amount added each month, in dollars.
        years: How many years the money grows.
        annual_return: The yearly return as a decimal, so 7% is 0.07.
    """

    initial_amount: Decimal = Field(ge=0, le=10_000_000)
    monthly_contribution: Decimal = Field(ge=0, le=1_000_000)
    years: int = Field(ge=1, le=60)
    annual_return: Decimal = Field(ge=Decimal("-0.20"), le=Decimal("0.30"))


class GrowthYear(BaseModel):
    """One year of the projection. All amounts are in dollars.

    Attributes:
        year: The year number, starting at 0.
        contributions: The money put in so far.
        balance: What it's all worth.
        gains: How much of the balance is growth.
    """

    year: int
    contributions: Decimal
    balance: Decimal
    gains: Decimal


class GrowthResponse(BaseModel):
    """What the growth calculator sends back.

    Attributes:
        years: One row per year, starting at year 0.
    """

    years: list[GrowthYear]
