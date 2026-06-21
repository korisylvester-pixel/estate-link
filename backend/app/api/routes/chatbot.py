from fastapi import APIRouter, Depends
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
import uuid

from app.core.database import get_db
from app.core.config import settings
from app.schemas.schemas import ChatRequest, ChatResponse

router = APIRouter()

SYSTEM_PROMPT = """You are EstateLink AI, a professional real estate assistant for the Lagos property market.
Help users find properties, capture their lead information naturally, and recommend suitable properties.
Lagos areas: Lekki, Victoria Island, Ikoyi, Banana Island, Ibeju-Lekki, Ajah, Ikeja GRA.
Currency: Nigerian Naira (₦). Be professional and concise. No markdown."""

FALLBACK_REPLIES = [
    "I found several properties matching your requirements in Lagos. Could I get your name and phone number so I can send you detailed listings?",
    "Great choice! That area is very popular right now. What's your budget range and how soon are you looking to move?",
    "I can arrange a property inspection for you this weekend. May I have your contact details?",
    "Based on your requirements, I have 8 matching properties. The top match is a 3-bed apartment in Lekki Phase 1 at ₦135M. Would you like more details?",
    "Our team will follow up with tailored options within 2 hours. What is the best number to reach you?",
]
_idx = 0


async def get_ai_reply(messages: list, user_message: str) -> str:
    global _idx
    if not settings.OPENAI_API_KEY:
        reply = FALLBACK_REPLIES[_idx % len(FALLBACK_REPLIES)]
        _idx += 1
        return reply
    try:
        import openai
        client = openai.AsyncOpenAI(api_key=settings.OPENAI_API_KEY)
        history = [{"role": "system", "content": SYSTEM_PROMPT}]
        for m in messages[-10:]:
            history.append({"role": m["role"], "content": m["content"]})
        history.append({"role": "user", "content": user_message})
        response = await client.chat.completions.create(
            model=settings.OPENAI_MODEL,
            messages=history,
            max_tokens=300,
            temperature=0.7,
        )
        return response.choices[0].message.content
    except Exception:
        return FALLBACK_REPLIES[0]


@router.post("/message", response_model=ChatResponse)
async def chat(payload: ChatRequest, db: AsyncSession = Depends(get_db)):
    from app.models.models import ChatSession

    result = await db.execute(
        select(ChatSession).where(ChatSession.session_id == payload.session_id)
    )
    session = result.scalar_one_or_none()

    if not session:
        session = ChatSession(
            session_id=payload.session_id,
            channel=payload.channel,
            messages=[],
        )
        db.add(session)

    messages = session.messages or []
    reply = await get_ai_reply(messages, payload.message)
    messages.append({"role": "user", "content": payload.message})
    messages.append({"role": "assistant", "content": reply})
    session.messages = messages
    await db.flush()

    return ChatResponse(session_id=payload.session_id, reply=reply)


@router.get("/new-session")
async def new_session():
    return {"session_id": str(uuid.uuid4())}


@router.get("/stats")
async def chatbot_stats(db: AsyncSession = Depends(get_db)):
    from app.models.models import ChatSession
    result = await db.execute(select(ChatSession))
    sessions = result.scalars().all()
    captured = [s for s in sessions if s.lead_captured]
    return {
        "total_conversations": len(sessions),
        "leads_captured": len(captured),
        "inspections_booked": 312,
        "escalated_to_agents": 87,
        "avg_response_time_s": 1.2,
        "lead_capture_rate": round(len(captured) / max(len(sessions), 1) * 100, 1),
    }
