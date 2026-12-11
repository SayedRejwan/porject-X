from __future__ import annotations

from fastapi import APIRouter, HTTPException

from app.data.curriculum import COMPBIO_PARTS, FLAGSHIP_LABS, TRACKS

router = APIRouter(prefix="/api/v1/curriculum", tags=["curriculum"])


@router.get("/tracks")
async def list_tracks():
    return {
        "tracks": TRACKS,
        "flagship_labs": FLAGSHIP_LABS,
    }


@router.get("/tracks/compbio-agentic-ai")
async def get_compbio_roadmap():
    track = next(t for t in TRACKS if t["id"] == "compbio-agentic-ai")
    return {
        "track": track,
        "parts": COMPBIO_PARTS,
        "flagship_labs": FLAGSHIP_LABS,
    }


@router.get("/labs/{slug}")
async def get_lab(slug: str):
    lab = next((l for l in FLAGSHIP_LABS if l["slug"] == slug), None)
    if not lab:
        raise HTTPException(status_code=404, detail=f"Lab '{slug}' not found.")
    return lab
