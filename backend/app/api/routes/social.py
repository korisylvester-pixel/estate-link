from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.database import get_db
from app.core.security import get_current_user

router = APIRouter()


@router.get("/posts")
async def list_posts(db: AsyncSession = Depends(get_db), _=Depends(get_current_user)):
    from app.models.models import SocialPost
    result = await db.execute(select(SocialPost).where(SocialPost.status == "pending").limit(20))
    posts = result.scalars().all()
    if not posts:
        return {"posts": [
            {"id": 1, "platform": "twitter", "author": "@tunde_lagos_real", "content": "Finally relocating to Lagos in December! Need a good 2-bedroom in Lekki. Budget ₦5-7M/yr", "intent_score": 0.88, "status": "pending"},
            {"id": 2, "platform": "facebook", "author": "Emeka O.", "content": "Looking to buy land in Ibeju-Lekki for development near Dangote corridor.", "intent_score": 0.92, "status": "pending"},
            {"id": 3, "platform": "instagram", "author": "@adaeze.moves", "content": "Apartment hunting in VI is stressing me out. Need a 1-bed under ₦4M/yr!", "intent_score": 0.79, "status": "pending"},
        ]}
    return {"posts": [{"id": p.id, "platform": p.platform, "author": p.author, "content": p.content, "intent_score": p.intent_score, "status": p.status} for p in posts]}


@router.patch("/posts/{post_id}")
async def update_post(post_id: int, status: str, _=Depends(get_current_user)):
    return {"id": post_id, "status": status}


@router.get("/stats")
async def social_stats(_=Depends(get_current_user)):
    return {"posts_scanned": 14822, "intent_detected": 38, "added_to_pipeline": 22, "conversion_rate": 57.9, "top_platform": "Twitter", "top_keyword": "apartment Lekki"}
