from __future__ import annotations

import httpx

from app.bio_tools.cache import get_cached, set_cached
from app.models import ToolEnvelope, ToolProvenance

HEADERS = {
    "Accept": "application/json",
    "User-Agent": "ProjectX-BioLearningPlatform/0.1 (educational-research)",
}


async def fetch_alphafold_metrics(accession: str) -> ToolEnvelope:
    acc = accession.strip().upper()
    cache_key = f"alphafold:{acc}"
    cached = get_cached(cache_key)
    if cached:
        return cached

    api_url = f"https://alphafold.ebi.ac.uk/api/prediction/{acc}"
    entry_url = f"https://alphafold.ebi.ac.uk/entry/{acc}"

    try:
        async with httpx.AsyncClient(timeout=12.0, headers=HEADERS) as client:
            resp = await client.get(api_url)
            if resp.status_code == 404:
                return ToolEnvelope(
                    tool_name="fetch_alphafold_metrics",
                    status="not_found",
                    provenance=ToolProvenance(source="AlphaFold DB API", url=entry_url),
                    error_message=f"No AlphaFold DB prediction found for accession '{acc}'.",
                )
            resp.raise_for_status()
            items = resp.json()
            if not items:
                return ToolEnvelope(
                    tool_name="fetch_alphafold_metrics",
                    status="not_found",
                    provenance=ToolProvenance(source="AlphaFold DB API", url=entry_url),
                    error_message=f"Empty AlphaFold DB prediction list for '{acc}'.",
                )
            pred = items[0]
            data = {
                "entry_id": pred.get("entryId", f"AF-{acc}-F1"),
                "uniprot_accession": acc,
                "gene": pred.get("gene", ""),
                "organism": pred.get("organismScientificName", ""),
                "sequence_length": pred.get("uniprotEnd", 0),
                "global_plddt": pred.get("globalMetricValue"),
                "fraction_very_high": pred.get("fractionPlddtVeryHigh"),
                "fraction_confident": pred.get("fractionPlddtConfident"),
                "fraction_low": pred.get("fractionPlddtLow"),
                "fraction_very_low": pred.get("fractionPlddtVeryLow"),
                "pdb_url": pred.get("pdbUrl"),
                "cif_url": pred.get("cifUrl"),
                "pae_image_url": pred.get("paeImageUrl"),
                "latest_version": pred.get("latestVersion"),
            }
            envelope = ToolEnvelope(
                tool_name="fetch_alphafold_metrics",
                status="ok",
                provenance=ToolProvenance(
                    source="AlphaFold Protein Structure Database",
                    url=entry_url,
                    mode="live_api",
                ),
                data=data,
            )
            set_cached(cache_key, envelope)
            return envelope
    except httpx.HTTPError as exc:
        return ToolEnvelope(
            tool_name="fetch_alphafold_metrics",
            status="error",
            provenance=ToolProvenance(source="AlphaFold DB API", url=api_url),
            error_message=f"AlphaFold DB network error: {exc}",
        )
