from __future__ import annotations

import asyncio
from fastapi import APIRouter

from app.bio_tools.alphafold import fetch_alphafold_metrics
from app.bio_tools.registry import TOOL_CATALOG, execute_bio_tool
from app.bio_tools.uniprot import fetch_uniprot_protein
from app.models import ToolExecuteRequest

router = APIRouter(prefix="/api/v1/bio-tools", tags=["bio-tools"])


@router.get("/catalog")
async def get_tool_catalog():
    return {"tools": TOOL_CATALOG}


@router.post("/execute")
async def run_tool(req: ToolExecuteRequest):
    return await execute_bio_tool(req.tool_name, req.arguments)


@router.get("/protein-bundle/{query}")
async def get_protein_structure_bundle(query: str):
    """Fetch combined UniProt metadata + AlphaFold 3D structure info for the 3D Inspector lab."""
    uniprot_env = await fetch_uniprot_protein(query)
    if uniprot_env.status != "ok":
        return {
            "status": uniprot_env.status,
            "uniprot": uniprot_env.model_dump(),
            "alphafold": None,
        }

    accession = uniprot_env.data["accession"]
    alphafold_env = await fetch_alphafold_metrics(accession)
    return {
        "status": "ok",
        "uniprot": uniprot_env.model_dump(),
        "alphafold": alphafold_env.model_dump(),
    }


@router.get("/uniprot/{query}")
async def get_uniprot(query: str):
    return await fetch_uniprot_protein(query)


@router.get("/alphafold/{accession}")
async def get_alphafold(accession: str):
    return await fetch_alphafold_metrics(accession)
