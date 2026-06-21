from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from app.core.database import get_db
from app.core.security import get_current_user
from app.core.config import settings
from app.schemas.schemas import AdGenerateRequest, AdGenerateResult

router = APIRouter()


async def generate_copy(title: str, audience: str, tone: str, platforms: list) -> dict:
    if not settings.OPENAI_API_KEY:
        return {
            "headline": f"Exclusive: {title}",
            "body_copy": f"Premium Lagos property now available. Perfect for {audience.lower()}. Limited availability.",
            "cta": "Schedule a Viewing Today",
        }
    try:
        import openai, json
        client = openai.AsyncOpenAI(api_key=settings.OPENAI_API_KEY)
        resp = await client.chat.completions.create(
            model=settings.OPENAI_MODEL,
            messages=[{"role": "user", "content": f"Write a real estate ad for: {title}. Audience: {audience}. Tone: {tone}. Return JSON with headline, body_copy, cta."}],
            max_tokens=200,
            response_format={"type": "json_object"},
        )
        return json.loads(resp.choices[0].message.content)
    except Exception:
        return {"headline": "Your Dream Property Awaits", "body_copy": "Premium Lagos real estate.", "cta": "Book a Viewing"}


@router.post("/generate", response_model=AdGenerateResult)
async def generate_ad(payload: AdGenerateRequest, db: AsyncSession = Depends(get_db), _=Depends(get_current_user)):
    from app.models.models import Property, AdCampaign
    result = await db.execute(select(Property).where(Property.id == payload.property_id))
    prop = result.scalar_one_or_none()
    title = prop.title if prop else f"Property #{payload.property_id}"

    copy = await generate_copy(title, payload.target_audience, payload.tone, payload.platforms)

    campaign = AdCampaign(
        property_id=payload.property_id,
        headline=copy.get("headline", ""),
        body_copy=copy.get("body_copy", ""),
        platforms=payload.platforms,
        target_audience=payload.target_audience,
        tone=payload.tone,
        status="draft",
    )
    db.add(campaign)
    await db.flush()

    return AdGenerateResult(
        headline=copy.get("headline", ""),
        body_copy=copy.get("body_copy", ""),
        cta=copy.get("cta", "Book a Viewing"),
        platforms=payload.platforms,
        target_audience=payload.target_audience,
    )


@router.get("/campaigns")
async def list_campaigns(db: AsyncSession = Depends(get_db), _=Depends(get_current_user)):
    from app.models.models import AdCampaign
    result = await db.execute(select(AdCampaign).limit(20))
    campaigns = result.scalars().all()
    return {"campaigns": [{"id": c.id, "headline": c.headline, "platforms": c.platforms, "status": c.status} for c in campaigns]}
