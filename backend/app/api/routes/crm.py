from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.database import get_db
from app.core.security import get_current_user
from app.schemas.schemas import CRMDealCreate, CRMDealOut

router = APIRouter()


@router.get("/pipeline")
async def get_pipeline(db: AsyncSession = Depends(get_db), _=Depends(get_current_user)):
    from app.models.models import CRMDeal, CRMStage
    pipeline = {}
    for stage in CRMStage:
        result = await db.execute(select(CRMDeal).where(CRMDeal.stage == stage))
        deals = result.scalars().all()
        pipeline[stage.value] = [CRMDealOut.model_validate(d) for d in deals]
    return pipeline


@router.post("/deals", response_model=CRMDealOut, status_code=201)
async def create_deal(payload: CRMDealCreate, db: AsyncSession = Depends(get_db), _=Depends(get_current_user)):
    from app.models.models import CRMDeal
    deal = CRMDeal(**payload.model_dump())
    db.add(deal)
    await db.flush()
    await db.refresh(deal)
    return deal


@router.patch("/deals/{deal_id}/stage")
async def update_stage(deal_id: int, stage: str, db: AsyncSession = Depends(get_db), _=Depends(get_current_user)):
    from app.models.models import CRMDeal, CRMStage
    result = await db.execute(select(CRMDeal).where(CRMDeal.id == deal_id))
    deal = result.scalar_one_or_none()
    if not deal:
        raise HTTPException(404, "Deal not found")
    deal.stage = CRMStage(stage)
    return {"id": deal_id, "stage": stage}
