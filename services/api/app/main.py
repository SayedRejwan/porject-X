from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routers import agents, bio_tools, curriculum, tutor

app = FastAPI(
    title="Project X — Agentic Bio-AI Learning Platform API",
    version="0.1.0",
    description=(
        "FastAPI backend providing curriculum metadata, grounded biological API "
        "tools (UniProt, AlphaFold DB, EuropePMC, ChEMBL), a multi-agent SSE "
        "discovery orchestrator, and a context-aware Socratic Bio-Tutor."
    ),
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000",
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(curriculum.router)
app.include_router(bio_tools.router)
app.include_router(agents.router)
app.include_router(tutor.router)


@app.get("/health")
async def health_check():
    return {
        "status": "ok",
        "service": "project-x-api",
        "phase": "phase-1-mvp",
    }
