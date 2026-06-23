from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from datetime import datetime, timedelta, timezone

from app.core.database import get_db
from app.core.security import get_current_user

router = APIRouter()


@router.get("/dashboard")
async def dashboard_stats(db: AsyncSession = Depends(get_db), _=Depends(get_current_user)):
    from app.models.models import Lead, Property, LeadStatus

    now = datetime.now(timezone.utc)
    start_of_month = now.replace(day=1, hour=0, minute=0, second=0, microsecond=0)

    total_leads = (await db.execute(select(func.count(Lead.id)))).scalar()
    hot_leads   = (await db.execute(select(func.count(Lead.id)).where(Lead.status == LeadStatus.hot))).scalar()
    total_props = (await db.execute(select(func.count(Property.id)))).scalar()

    weekly = []
    for i in range(6, -1, -1):
        day = now - timedelta(days=i)
        day_start = day.replace(hour=0, minute=0, second=0, microsecond=0)
        day_end = day_start + timedelta(days=1)
        count = (await db.execute(
            select(func.count(Lead.id)).where(Lead.created_at >= day_start, Lead.created_at < day_end)
        )).scalar()
        weekly.append({"date": day_start.strftime("%a"), "count": count})

    return {
        "total_leads": total_leads,
        "hot_leads": hot_leads,
        "total_properties": total_props,
        "revenue_mtd": 84_000_000,
        "leads_change_pct": 18,
        "hot_leads_new_today": 9,
        "properties_new_this_week": 12,
        "revenue_change_pct": 23,
        "weekly_leads": weekly,
        "lead_types": {"buyer": 45, "renter": 28, "investor": 18, "commercial": 9},
        "location_demand": {"Lekki": 340, "Victoria Island": 210, "Ikoyi": 180, "Ibeju-Lekki": 160, "Ajah": 120, "Ikeja GRA": 95},
    }


@router.get("/conversion")
async def conversion_stats(_=Depends(get_current_user)):
    return {
        "conversion_rate": 14.2,
        "cost_per_lead": 4200,
        "avg_deal_size": 142_000_000,
        "monthly_volume": [820, 940, 880, 1050, 1180, 1284],
        "months": ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
    }

# @router.get("/dashboard")
# async def dashboard_stats():
#     return {"debug": "analytics route works"}