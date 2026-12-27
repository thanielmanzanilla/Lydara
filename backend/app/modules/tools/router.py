"""The web addresses for the calculator tools."""

from decimal import localcontext

from fastapi import APIRouter

from app.domain.growth import real_balance, yearly_balances
from app.modules.tools.schemas import GrowthRequest, GrowthResponse, GrowthYear

router = APIRouter(prefix="/api/v1/tools")


@router.post("/growth-projection")
def project_growth(request: GrowthRequest) -> GrowthResponse:
    """Work out how an investment could grow each year.

    Args:
        request: The calculator's inputs, already checked against the limits.

    Returns:
        One row per year, rounded to the cent.
    """
    # The largest allowed inputs give results over 220 digits long, and rounding
    # fails if Decimal keeps fewer digits than that.
    with localcontext(prec=300):
        points = yearly_balances(
            request.initial_amount,
            request.monthly_contribution,
            request.annual_return,
            request.years,
        )

        rows = [
            GrowthYear(
                year=point.year,
                added=round(point.added, 2),
                contributions=round(point.contributed, 2),
                balance=round(point.balance, 2),
                gains=round(point.gains, 2),
                real_balance=round(
                    real_balance(point.balance, request.inflation, point.year), 2
                ),
            )
            for point in points
        ]

    return GrowthResponse(years=rows)
