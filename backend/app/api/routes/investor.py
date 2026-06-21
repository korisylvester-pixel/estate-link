from fastapi import APIRouter
from app.schemas.schemas import ROIRequest, ROIResult

router = APIRouter()


@router.post("/roi", response_model=ROIResult)
async def calculate_roi(payload: ROIRequest):
    pp = payload.purchase_price_m
    rent = payload.annual_rent_m
    app_rate = payload.annual_appreciation_pct / 100
    years = payload.hold_years

    total_rent = round(rent * years, 2)
    prop_value = round(pp * ((1 + app_rate) ** years), 2)
    total_gain = round(total_rent + prop_value - pp, 2)
    roi_pct    = round((total_gain / pp) * 100, 1)
    yield_pct  = round((rent / pp) * 100, 1)

    breakdown = []
    for y in range(1, years + 1):
        val = round(pp * ((1 + app_rate) ** y), 2)
        breakdown.append({"year": y, "property_value_m": val, "cumulative_rent_m": round(rent * y, 2), "total_return_m": round(val + rent * y - pp, 2)})

    return ROIResult(
        total_rental_income_m=total_rent,
        projected_property_value_m=prop_value,
        total_gain_m=total_gain,
        roi_pct=roi_pct,
        gross_rental_yield_pct=yield_pct,
        yearly_breakdown=breakdown,
    )


@router.get("/hotspots")
async def hotspots():
    return {"hotspots": [
        {"area": "Ibeju-Lekki 🔥", "growth_pct": 42, "reason": "Dangote Refinery corridor", "avg_price_sqm": 120000},
        {"area": "Sangotedo",       "growth_pct": 28, "reason": "Infrastructure development",  "avg_price_sqm": 180000},
        {"area": "Epe Corridor",    "growth_pct": 35, "reason": "New bridge & expansion",       "avg_price_sqm": 90000},
        {"area": "Lekki Phase 2",   "growth_pct": 22, "reason": "Spillover from Phase 1",       "avg_price_sqm": 480000},
        {"area": "Ajah",            "growth_pct": 18, "reason": "Growing middle class demand",   "avg_price_sqm": 180000},
    ]}
