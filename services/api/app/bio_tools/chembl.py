from __future__ import annotations

import httpx

from app.bio_tools.cache import get_cached, set_cached
from app.models import ToolEnvelope, ToolProvenance

HEADERS = {
    "Accept": "application/json",
    "User-Agent": "ProjectX-BioLearningPlatform/0.1 (educational-research)",
}


async def fetch_chembl_target_drugs(uniprot_accession: str) -> ToolEnvelope:
    acc = uniprot_accession.strip().upper()
    cache_key = f"chembl:{acc}"
    cached = get_cached(cache_key)
    if cached:
        return cached

    target_url = (
        f"https://www.ebi.ac.uk/chembl/api/data/target.json"
        f"?target_components__accession={acc}&limit=3"
    )

    try:
        async with httpx.AsyncClient(timeout=12.0, headers=HEADERS) as client:
            resp = await client.get(target_url)
            resp.raise_for_status()
            targets = resp.json().get("targets") or []
            if not targets:
                return ToolEnvelope(
                    tool_name="fetch_chembl_target_drugs",
                    status="not_found",
                    provenance=ToolProvenance(
                        source="ChEMBL REST API",
                        url=f"https://www.ebi.ac.uk/chembl/g/#search_results/targets/query={acc}",
                    ),
                    error_message=f"No ChEMBL drug target entry found for UniProt '{acc}'.",
                )

            primary_target = targets[0]
            target_chembl_id = primary_target.get("target_chembl_id")
            pref_name = primary_target.get("pref_name", "")
            target_type = primary_target.get("target_type", "")

            mech_url = (
                f"https://www.ebi.ac.uk/chembl/api/data/mechanism.json"
                f"?target_chembl_id={target_chembl_id}&limit=6"
            )
            mech_resp = await client.get(mech_url)
            mechanisms = []
            if mech_resp.status_code == 200:
                for m in mech_resp.json().get("mechanisms") or []:
                    mechanisms.append(
                        {
                            "molecule_chembl_id": m.get("molecule_chembl_id"),
                            "action_type": m.get("action_type"),
                            "mechanism_of_action": m.get("mechanism_of_action"),
                            "max_phase": m.get("max_phase"),
                        }
                    )

            envelope = ToolEnvelope(
                tool_name="fetch_chembl_target_drugs",
                status="ok",
                provenance=ToolProvenance(
                    source="ChEMBL Database (EMBL-EBI)",
                    url=f"https://www.ebi.ac.uk/chembl/target_report_card/{target_chembl_id}/",
                    mode="live_api",
                ),
                data={
                    "target_chembl_id": target_chembl_id,
                    "pref_name": pref_name,
                    "target_type": target_type,
                    "mechanisms": mechanisms,
                    "druggability_signal": (
                        "Clinically validated drug target (approved/clinical mechanisms in ChEMBL)"
                        if mechanisms
                        else "Target recorded in ChEMBL; no approved mechanism cards listed in top query"
                    ),
                },
            )
            set_cached(cache_key, envelope)
            return envelope
    except httpx.HTTPError as exc:
        return ToolEnvelope(
            tool_name="fetch_chembl_target_drugs",
            status="error",
            provenance=ToolProvenance(source="ChEMBL REST API", url=target_url),
            error_message=f"ChEMBL network error: {exc}",
        )
