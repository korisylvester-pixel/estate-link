from fastapi import APIRouter, Depends
from app.core.security import get_current_user

router = APIRouter()


@router.get("/calls")
async def list_calls(_=Depends(get_current_user)):
    return {"calls": [
        {"id": 1, "lead_name": "Adewale Okonkwo", "status": "completed", "outcome": "qualified", "duration_seconds": 202},
        {"id": 2, "lead_name": "Taiwo Johnson",   "status": "completed", "outcome": "warm",      "duration_seconds": 131},
        {"id": 3, "lead_name": "Unknown",          "status": "no_answer","outcome": None,         "duration_seconds": 0},
        {"id": 4, "lead_name": "Emeka Anyanwu",   "status": "completed", "outcome": "forwarded", "duration_seconds": 304},
    ]}


@router.get("/stats")
async def voice_stats(_=Depends(get_current_user)):
    return {"calls_made": 147, "qualified": 89, "forwarded": 58, "no_answer": 23, "failed": 5}
