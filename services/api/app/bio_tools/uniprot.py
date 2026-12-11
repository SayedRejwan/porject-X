from __future__ import annotations

import re
from typing import Any
import httpx

from app.bio_tools.cache import (
    UNIPROT_SNAPSHOTS,
    build_snapshot_envelope,
    get_cached,
    set_cached,
)
from app.models import ToolEnvelope, ToolProvenance

ACCESSION_RE = re.compile(
    r"^[OPQ][0-9][A-Z0-9]{3}[0-9]$|^[A-NR-Z][0-9]([A-Z][A-Z0-9]{2}[0-9]){1,2}$"
)

GENE_SHORTCUTS: dict[str, str] = {
    "BRAF": "P15056",
    "TP53": "P04637",
    "HBB": "P68871",
    "EGFR": "P00533",
    "KRAS": "P01116",
    "PCSK9": "Q8NBP7",
    "TYK2": "P29597",
    "CFTR": "P13569",
}

HEADERS = {
    "Accept": "application/json",
    "User-Agent": "ProjectX-BioLearningPlatform/0.1 (educational-research)",
}


def _parse_uniprot_entry(entry: dict[str, Any]) -> dict[str, Any]:
    accession = entry.get("primaryAccession", "")
    genes = entry.get("genes") or []
    gene_symbol = ""
    if genes and isinstance(genes[0], dict):
        gene_symbol = (genes[0].get("geneName") or {}).get("value", "")

    protein_desc = entry.get("proteinDescription") or {}
    rec_name = (protein_desc.get("recommendedName") or {}).get("fullName") or {}
    protein_name = rec_name.get("value") or "Unknown protein"

    organism = (entry.get("organism") or {}).get("scientificName", "Unknown organism")
    seq_info = entry.get("sequence") or {}
    length = seq_info.get("length", 0)
    mass_da = seq_info.get("molWeight", 0)
    sequence_preview = (seq_info.get("value") or "")[:120]

    function_text = ""
    for comment in entry.get("comments") or []:
        if comment.get("commentType") == "FUNCTION":
            texts = comment.get("texts") or []
            if texts:
                function_text = texts[0].get("value", "")
                break

    domains: list[dict[str, Any]] = []
    active_sites: list[dict[str, Any]] = []
    for feat in entry.get("features") or []:
        ftype = feat.get("type")
        loc = feat.get("location") or {}
        start = (loc.get("start") or {}).get("value")
        end = (loc.get("end") or {}).get("value")
        desc = feat.get("description") or ftype
        if ftype in ("Domain", "Region") and start and end and len(domains) < 8:
            domains.append({"name": desc, "start": int(start), "end": int(end)})
        elif ftype in ("Active site", "Binding site") and start and len(active_sites) < 8:
            active_sites.append({"position": int(start), "description": desc})

    return {
        "accession": accession,
        "gene_symbol": gene_symbol or accession,
        "protein_name": protein_name,
        "organism": organism,
        "length": length,
        "mass_da": mass_da,
        "sequence_preview": sequence_preview,
        "function": function_text or "No curated function summary available in UniProtKB.",
        "domains": domains,
        "active_sites": active_sites,
    }


async def resolve_gene_to_uniprot(query: str) -> str | None:
    cleaned = query.strip().upper()
    if ACCESSION_RE.match(cleaned):
        return cleaned
    if cleaned in GENE_SHORTCUTS:
        return GENE_SHORTCUTS[cleaned]

    url = "https://rest.uniprot.org/uniprotkb/search"
    params = {
        "query": f"gene_exact:{cleaned} AND organism_id:9606 AND reviewed:true",
        "format": "json",
        "size": "1",
    }
    try:
        async with httpx.AsyncClient(timeout=10.0, headers=HEADERS) as client:
            resp = await client.get(url, params=params)
            if resp.status_code == 200:
                results = resp.json().get("results") or []
                if results:
                    return results[0].get("primaryAccession")
    except httpx.HTTPError:
        return None
    return None


async def fetch_uniprot_protein(query: str) -> ToolEnvelope:
    cleaned = query.strip().upper()
    if not cleaned:
        return ToolEnvelope(
            tool_name="fetch_uniprot_protein",
            status="error",
            provenance=ToolProvenance(
                source="UniProtKB REST API",
                url="https://rest.uniprot.org/uniprotkb/",
            ),
            error_message="Query cannot be empty.",
        )

    cache_key = f"uniprot:{cleaned}"
    cached = get_cached(cache_key)
    if cached:
        return cached

    accession = await resolve_gene_to_uniprot(cleaned)
    if not accession:
        return ToolEnvelope(
            tool_name="fetch_uniprot_protein",
            status="not_found",
            provenance=ToolProvenance(
                source="UniProtKB REST API",
                url=f"https://rest.uniprot.org/uniprotkb/search?query=gene_exact:{cleaned}",
            ),
            error_message=(
                f"No reviewed human UniProtKB entry found for '{query}'. "
                "Refusing to fabricate an accession or sequence."
            ),
        )

    url = f"https://rest.uniprot.org/uniprotkb/{accession}.json"
    try:
        async with httpx.AsyncClient(timeout=12.0, headers=HEADERS) as client:
            resp = await client.get(url)
            if resp.status_code == 404:
                return ToolEnvelope(
                    tool_name="fetch_uniprot_protein",
                    status="not_found",
                    provenance=ToolProvenance(source="UniProtKB REST API", url=url),
                    error_message=f"UniProt accession '{accession}' does not exist.",
                )
            resp.raise_for_status()
            parsed = _parse_uniprot_entry(resp.json())
            envelope = ToolEnvelope(
                tool_name="fetch_uniprot_protein",
                status="ok",
                provenance=ToolProvenance(
                    source="UniProtKB REST API",
                    url=f"https://www.uniprot.org/uniprotkb/{accession}/entry",
                    mode="live_api",
                ),
                data=parsed,
            )
            set_cached(cache_key, envelope)
            set_cached(f"uniprot:{accession}", envelope)
            return envelope
    except httpx.HTTPError as exc:
        if accession in UNIPROT_SNAPSHOTS:
            return build_snapshot_envelope(
                tool_name="fetch_uniprot_protein",
                source="UniProtKB Curated Snapshot (offline fallback)",
                url=f"https://www.uniprot.org/uniprotkb/{accession}/entry",
                data=UNIPROT_SNAPSHOTS[accession],
            )
        return ToolEnvelope(
            tool_name="fetch_uniprot_protein",
            status="error",
            provenance=ToolProvenance(source="UniProtKB REST API", url=url),
            error_message=f"UniProt network error: {exc}",
        )
