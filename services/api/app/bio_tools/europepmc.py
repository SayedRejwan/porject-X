from __future__ import annotations

import httpx

from app.bio_tools.cache import get_cached, set_cached
from app.models import ToolEnvelope, ToolProvenance

HEADERS = {
    "Accept": "application/json",
    "User-Agent": "ProjectX-BioLearningPlatform/0.1 (educational-research)",
}


async def search_pubmed_literature(query: str, max_results: int = 4) -> ToolEnvelope:
    cleaned = query.strip()
    limit = max(1, min(max_results, 8))
    cache_key = f"epmc:{cleaned.lower()}:{limit}"
    cached = get_cached(cache_key)
    if cached:
        return cached

    api_url = "https://www.ebi.ac.uk/europepmc/webservices/rest/search"
    params = {
        "query": f"({cleaned}) AND SRC:MED",
        "format": "json",
        "resultType": "lite",
        "pageSize": str(limit),
    }

    try:
        async with httpx.AsyncClient(timeout=15.0, headers=HEADERS) as client:
            resp = await client.get(api_url, params=params)
            resp.raise_for_status()
            payload = resp.json()
            hit_count = int(payload.get("hitCount") or 0)
            raw_results = (payload.get("resultList") or {}).get("result") or []
            papers = []
            for item in raw_results:
                pmid = item.get("pmid")
                if not pmid:
                    continue
                papers.append(
                    {
                        "pmid": str(pmid),
                        "doi": item.get("doi"),
                        "title": item.get("title", "Untitled article"),
                        "authors": item.get("authorString", ""),
                        "journal": item.get("journalTitle", "Unknown journal"),
                        "pub_year": item.get("pubYear"),
                        "cited_by_count": item.get("citedByCount", 0),
                        "pubmed_url": f"https://pubmed.ncbi.nlm.nih.gov/{pmid}/",
                    }
                )

            if not papers:
                return ToolEnvelope(
                    tool_name="search_pubmed_literature",
                    status="not_found",
                    provenance=ToolProvenance(
                        source="EuropePMC / PubMed REST API",
                        url=f"https://europepmc.org/search?query={cleaned}",
                    ),
                    data={"hit_count": hit_count, "papers": []},
                    error_message=f"No PubMed articles found for query '{cleaned}'.",
                )

            envelope = ToolEnvelope(
                tool_name="search_pubmed_literature",
                status="ok",
                provenance=ToolProvenance(
                    source="EuropePMC / PubMed REST API",
                    url=f"https://europepmc.org/search?query={cleaned}",
                    mode="live_api",
                ),
                data={"hit_count": hit_count, "papers": papers},
            )
            set_cached(cache_key, envelope)
            return envelope
    except httpx.HTTPError as exc:
        return ToolEnvelope(
            tool_name="search_pubmed_literature",
            status="error",
            provenance=ToolProvenance(source="EuropePMC / PubMed REST API", url=api_url),
            error_message=f"EuropePMC network error: {exc}",
        )
