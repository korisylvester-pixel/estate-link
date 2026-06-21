from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func
from typing import Optional
import math

from app.core.database import get_db
from app.core.security import get_current_user
from app.schemas.schemas import PropertyCreate, PropertyOut

router = APIRouter()


@router.get("/", response_model=dict)
async def list_properties(
    page: int = Query(1, ge=1),
    limit: int = Query(20, ge=1, le=100),
    area: Optional[str] = None,
    property_type: Optional[str] = None,
    listing_type: Optional[str] = None,
    min_price: Optional[float] = None,
    max_price: Optional[float] = None,
    db: AsyncSession = Depends(get_db),
):
    from app.models.models import Property, PropertyType, PropertyListing

    q = select(Property).where(Property.is_active == True)
    if area:          q = q.where(Property.area.ilike(f"%{area}%"))
    if property_type:
        try: q = q.where(Property.property_type == PropertyType(property_type))
        except ValueError: pass
    if listing_type:
        try: q = q.where(Property.listing_type == PropertyListing(listing_type))
        except ValueError: pass
    if min_price:     q = q.where(Property.price >= min_price)
    if max_price:     q = q.where(Property.price <= max_price)

    total = (await db.execute(select(func.count()).select_from(q.subquery()))).scalar()
    q = q.order_by(Property.is_featured.desc(), Property.created_at.desc()).offset((page - 1) * limit).limit(limit)
    props = (await db.execute(q)).scalars().all()

    return {
        "items": [PropertyOut.model_validate(p) for p in props],
        "total": total,
        "page": page,
        "pages": math.ceil(total / limit) if total else 1,
    }


@router.post("/", response_model=PropertyOut, status_code=201)
async def create_property(payload: PropertyCreate, db: AsyncSession = Depends(get_db), _=Depends(get_current_user)):
    from app.models.models import Property
    prop = Property(**payload.model_dump())
    db.add(prop)
    await db.flush()
    await db.refresh(prop)
    return prop


@router.get("/{property_id}", response_model=PropertyOut)
async def get_property(property_id: int, db: AsyncSession = Depends(get_db)):
    from app.models.models import Property
    result = await db.execute(select(Property).where(Property.id == property_id))
    prop = result.scalar_one_or_none()
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found")
    prop.views += 1
    return prop


@router.delete("/{property_id}", status_code=204)
async def delete_property(property_id: int, db: AsyncSession = Depends(get_db), _=Depends(get_current_user)):
    from app.models.models import Property
    result = await db.execute(select(Property).where(Property.id == property_id))
    prop = result.scalar_one_or_none()
    if not prop:
        raise HTTPException(status_code=404, detail="Property not found")
    prop.is_active = False
