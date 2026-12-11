from __future__ import annotations

from fastapi import APIRouter

from app.agents.tutor import generate_socratic_reply
from app.models import TutorChatRequest, TutorChatResponse

router = APIRouter(prefix="/api/v1/tutor", tags=["tutor"])


@router.post("/chat", response_model=TutorChatResponse)
async def tutor_chat(req: TutorChatRequest):
    return generate_socratic_reply(req)
