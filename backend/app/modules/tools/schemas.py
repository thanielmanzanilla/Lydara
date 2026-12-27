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
        inflation: The yearly rise in prices as a decimal, so 2% is 0.02. It's
            optional, and 0 means prices don't change.
    """

    # These limits must match the ones in
    # frontend/src/features/calculator/inputs.ts.
    initial_amount: Decimal = Field(ge=0, le=1_000_000_000_000)
    monthly_contribution: Decimal = Field(ge=0, le=1_000_000_000_000)
    years: int = Field(ge=1, le=200)
    # These two are decimals, so 10 means 1,000%.
    annual_return: Decimal = Field(ge=Decimal("-0.99"), le=10)
    inflation: Decimal = Field(default=Decimal(0), ge=0, le=10)


class GrowthYear(BaseModel):
    """One year of the projection. All amounts are in dollars.

    Attributes:
        year: The year number, starting at 0.
        added: The monthly contributions so far, without the starting amount.
        contributions: The money put in so far: the starting amount plus added.
        balance: What it's all worth.
        gains: How much of the balance is growth.
        real_balance: What the balance would buy at today's prices.
    """

    year: int
    added: Decimal
    contributions: Decimal
    balance: Decimal
    gains: Decimal
    real_balance: Decimal


class GrowthResponse(BaseModel):
    """What the growth calculator sends back.

    Attributes:
        years: One row per year, starting at year 0.
    """

    years: list[GrowthYear]
