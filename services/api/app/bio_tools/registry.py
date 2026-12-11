from __future__ import annotations

from typing import Any

from app.bio_tools.alphafold import fetch_alphafold_metrics
from app.bio_tools.chembl import fetch_chembl_target_drugs
from app.bio_tools.europepmc import search_pubmed_literature
from app.bio_tools.uniprot import fetch_uniprot_protein
from app.models import ToolEnvelope, ToolProvenance

TOOL_CATALOG: list[dict[str, Any]] = [
    {
        "tool_name": "fetch_uniprot_protein",
        "layer": "Layer 1 — Authoritative Protein Knowledge",
        "source": "UniProtKB REST API",
        "description": "Retrieve canonical human protein metadata, sequence length, functional summary, domains, and active sites by gene symbol or UniProt accession.",
        "parameters": {"query": "Gene symbol (e.g., BRAF, TP53) or UniProt accession (e.g., P15056)"},
    },
    {
        "tool_name": "fetch_alphafold_metrics",
        "layer": "Layer 1 & 3 — Predicted 3D Structure",
        "source": "AlphaFold Protein Structure Database",
        "description": "Fetch AlphaFold 3D PDB/mmCIF coordinate URLs and per-protein pLDDT structural confidence breakdown.",
        "parameters": {"accession": "Valid UniProtKB accession (e.g., P15056)"},
    },
    {
        "tool_name": "search_pubmed_literature",
        "layer": "Layer 1 — Peer-Reviewed Literature",
        "source": "EuropePMC / PubMed API",
        "description": "Search peer-reviewed biomedical literature sorted by citations and return verified PMIDs, DOIs, and abstract snippets.",
        "parameters": {"query": "Biological search query", "max_results": "Integer 1..8"},
    },
    {
        "tool_name": "fetch_chembl_target_drugs",
        "layer": "Layer 1 — Pharmacology & Druggability",
        "source": "ChEMBL REST API",
        "description": "Look up ChEMBL target IDs and known drug mechanisms of action for a UniProt protein accession.",
        "parameters": {"uniprot_accession": "Valid UniProtKB accession (e.g., P15056)"},
    },
]


async def execute_bio_tool(tool_name: str, arguments: dict[str, Any]) -> ToolEnvelope:
    if tool_name == "fetch_uniprot_protein":
        return await fetch_uniprot_protein(str(arguments.get("query", "")))
    if tool_name == "fetch_alphafold_metrics":
        return await fetch_alphafold_metrics(str(arguments.get("accession", "")))
    if tool_name == "search_pubmed_literature":
        return await search_pubmed_literature(
            str(arguments.get("query", "")),
            int(arguments.get("max_results", 4)),
        )
    if tool_name == "fetch_chembl_target_drugs":
        return await fetch_chembl_target_drugs(str(arguments.get("uniprot_accession", "")))

    return ToolEnvelope(
        tool_name=tool_name,
        status="error",
        provenance=ToolProvenance(source="Project X Bio-Tool Registry", url="internal://registry"),
        error_message=f"Unknown bio-tool '{tool_name}'.",
    )
