from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, or_
from typing import Optional
import math

from app.core.database import get_db
from app.core.security import get_current_user
from app.schemas.schemas import LeadCreate, LeadUpdate, LeadOut

router = APIRouter()


def calculate_intent_score(lead) -> int:
    score = 0
    if lead.email:              score += 10
    if lead.phone:              score += 10
    if lead.whatsapp:           score += 10
    if lead.budget_max:         score += 20
    if lead.preferred_location: score += 10
    if lead.property_type:      score += 10
    if lead.timeline_days:
        if lead.timeline_days <= 30:   score += 30
        elif lead.timeline_days <= 60: score += 20
        else:                          score += 10
    return min(score, 100)


def derive_status(score: int):
    from app.models.models import LeadStatus
    if score >= 75: return LeadStatus.hot
    if score >= 45: return LeadStatus.warm
    return LeadStatus.cold


@router.get("/stats/summary")
async def lead_stats(
    db: AsyncSession = Depends(get_db),
    _=Depends(get_current_user),
):
    from app.models.models import Lead, LeadStatus
    total = (await db.execute(select(func.count(Lead.id)))).scalar()
    hot   = (await db.execute(select(func.count(Lead.id)).where(Lead.status == LeadStatus.hot))).scalar()
    warm  = (await db.execute(select(func.count(Lead.id)).where(Lead.status == LeadStatus.warm))).scalar()
    cold  = (await db.execute(select(func.count(Lead.id)).where(Lead.status == LeadStatus.cold))).scalar()
    return {"total": total, "hot": hot, "warm": warm, "cold": cold}


@router.get("/", response_model=dict)
async def list_leads(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    status: Optional[str] = None,
    lead_type: Optional[str] = None,
    search: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
    _=Depends(get_current_user),
):
    from app.models.models import Lead, LeadStatus, LeadType

    q = select(Lead)
    if status:
        try:
            q = q.where(Lead.status == LeadStatus(status))
        except ValueError:
            pass
    if lead_type:
        try:
            q = q.where(Lead.lead_type == LeadType(lead_type))
        except ValueError:
            pass
    if search:
        q = q.where(or_(
            Lead.full_name.ilike(f"%{search}%"),
            Lead.email.ilike(f"%{search}%"),
            Lead.preferred_location.ilike(f"%{search}%"),
        ))

    total = (await db.execute(select(func.count()).select_from(q.subquery()))).scalar()
    q = q.order_by(Lead.intent_score.desc()).offset((page - 1) * limit).limit(limit)
    leads = (await db.execute(q)).scalars().all()

    return {
        "items": [LeadOut.model_validate(l) for l in leads],
        "total": total,
        "page": page,
        "pages": math.ceil(total / limit) if total else 1,
    }


@router.post("/", response_model=LeadOut, status_code=201)
async def create_lead(payload: LeadCreate, db: AsyncSession = Depends(get_db)):
    from app.models.models import Lead

    lead = Lead(**payload.model_dump())
    lead.intent_score = calculate_intent_score(lead)
    lead.status = derive_status(lead.intent_score)
    db.add(lead)
    await db.flush()
    await db.refresh(lead)
    return lead


@router.get("/{lead_id}", response_model=LeadOut)
async def get_lead(lead_id: int, db: AsyncSession = Depends(get_db), _=Depends(get_current_user)):
    from app.models.models import Lead
    result = await db.execute(select(Lead).where(Lead.id == lead_id))
    lead = result.scalar_one_or_none()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    return lead


@router.patch("/{lead_id}", response_model=LeadOut)
async def update_lead(lead_id: int, payload: LeadUpdate, db: AsyncSession = Depends(get_db), _=Depends(get_current_user)):
    from app.models.models import Lead
    result = await db.execute(select(Lead).where(Lead.id == lead_id))
    lead = result.scalar_one_or_none()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(lead, field, value)
    lead.intent_score = calculate_intent_score(lead)
    lead.status = derive_status(lead.intent_score)
    await db.flush()
    await db.refresh(lead)
    return lead


@router.delete("/{lead_id}", status_code=204)
async def delete_lead(lead_id: int, db: AsyncSession = Depends(get_db), _=Depends(get_current_user)):
    from app.models.models import Lead
    result = await db.execute(select(Lead).where(Lead.id == lead_id))
    lead = result.scalar_one_or_none()
    if not lead:
        raise HTTPException(status_code=404, detail="Lead not found")
    await db.delete(lead)
