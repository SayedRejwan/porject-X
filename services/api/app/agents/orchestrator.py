from __future__ import annotations

import asyncio
import json
import re
import uuid
from datetime import datetime, timezone
from typing import Any, AsyncGenerator
import httpx

from app.agents.critic import run_scientific_critic
from app.agents.safety import check_biosecurity_gate
from app.bio_tools.alphafold import fetch_alphafold_metrics
from app.bio_tools.chembl import fetch_chembl_target_drugs
from app.bio_tools.europepmc import search_pubmed_literature
from app.bio_tools.uniprot import GENE_SHORTCUTS, fetch_uniprot_protein
from app.models import AgentRunRequest, EvidenceItem, ToolEnvelope

VARIANT_RE = re.compile(r"\b([A-Z]\d{1,4}[A-Z])\b")
TOKEN_RE = re.compile(r"\b([A-Z][A-Z0-9]{2,11})\b")
STOP_TOKENS = {
    "THE", "AND", "FOR", "WITH", "FROM", "HUMAN", "PROTEIN", "GENE",
    "TARGET", "DRUG", "ASSESS", "ANALYZE", "EVALUATE", "CHECK", "FIND",
    "PROFILE", "VALIDATION", "STRUCTURE", "MUTATION", "VARIANT", "ALPHA",
    "FOLD", "UNIPROT", "PUBMED", "CHEMBL", "PDB", "DNA", "RNA",
}


def _sse(event: str, payload: dict[str, Any]) -> str:
    data = {
        "timestamp": datetime.now(timezone.utc).isoformat(),
        **payload,
    }
    return f"event: {event}\ndata: {json.dumps(data)}\n\n"


def _extract_target_and_variant(req: AgentRunRequest) -> tuple[str, str | None]:
    variant = req.variant.strip().upper() if req.variant else None
    if not variant:
        vm = VARIANT_RE.search(req.query)
        if vm:
            variant = vm.group(1)

    if req.gene_or_accession and req.gene_or_accession.strip():
        return req.gene_or_accession.strip().upper(), variant

    upper_q = req.query.upper()
    for known_gene in GENE_SHORTCUTS:
        if re.search(rf"\b{known_gene}\b", upper_q):
            return known_gene, variant

    for token in TOKEN_RE.findall(req.query):
        if token != variant and token not in STOP_TOKENS:
            return token, variant

    return "BRAF", variant


async def _optional_llm_summary(
    req: AgentRunRequest,
    fallback_markdown: str,
    evidence_items: list[EvidenceItem],
) -> tuple[str, str]:
    """Use optional BYOK Gemini/OpenAI strictly grounded in evidence_items; fall back cleanly."""
    if req.llm_mode == "grounded_demo" or not req.api_key:
        return fallback_markdown, "Grounded Deterministic Synthesizer (Zero-Key Live Bio-APIs)"

    evidence_json = json.dumps([e.model_dump() for e in evidence_items], indent=2)
    system_prompt = (
        "You are a rigorous computational biology synthesis agent. Write a concise, "
        "structured markdown dossier answering the user query using ONLY the verified "
        "JSON evidence items provided. Never invent UniProt IDs, PMIDs, ChEMBL IDs, or "
        "metrics not present in the JSON. Include clickable provenance links."
    )
    user_prompt = f"Query: {req.query}\n\nVerified Evidence:\n{evidence_json}"

    try:
        async with httpx.AsyncClient(timeout=20.0) as client:
            if req.llm_mode == "openai_byok":
                resp = await client.post(
                    "https://api.openai.com/v1/chat/completions",
                    headers={"Authorization": f"Bearer {req.api_key}"},
                    json={
                        "model": req.model or "gpt-4o-mini",
                        "temperature": 0.1,
                        "messages": [
                            {"role": "system", "content": system_prompt},
                            {"role": "user", "content": user_prompt},
                        ],
                    },
                )
                resp.raise_for_status()
                text = resp.json()["choices"][0]["message"]["content"]
                return text, f"OpenAI BYOK ({req.model or 'gpt-4o-mini'})"

            if req.llm_mode == "gemini_byok":
                model_name = req.model or "gemini-2.0-flash"
                url = (
                    f"https://generativelanguage.googleapis.com/v1beta/models/"
                    f"{model_name}:generateContent?key={req.api_key}"
                )
                resp = await client.post(
                    url,
                    json={
                        "contents": [
                            {"parts": [{"text": f"{system_prompt}\n\n{user_prompt}"}]}
                        ],
                        "generationConfig": {"temperature": 0.1},
                    },
                )
                resp.raise_for_status()
                text = resp.json()["candidates"][0]["content"]["parts"][0]["text"]
                return text, f"Gemini BYOK ({model_name})"
    except Exception:
        return (
            fallback_markdown,
            "Grounded Deterministic Synthesizer (BYOK call failed -> safe fallback)",
        )

    return fallback_markdown, "Grounded Deterministic Synthesizer"


def _build_grounded_dossier(
    query: str,
    target_token: str,
    variant: str | None,
    uniprot_env: ToolEnvelope,
    af_env: ToolEnvelope | None,
    lit_env: ToolEnvelope | None,
    chem_env: ToolEnvelope | None,
) -> str:
    if uniprot_env.status != "ok":
        return (
            f"## Target Validation Dossier — Abstention Report\n\n"
            f"**Query:** {query}\n\n"
            f"### Result: Entity Not Found in Authoritative Databases\n"
            f"- **UniProtKB Lookup (`{target_token}`):** {uniprot_env.error_message}\n"
            f"- **Scientific Guardrail Action:** Downstream structure and pharmacology tools "
            f"were skipped to avoid fabricating accessions, sequences, or drug associations.\n"
            f"- **Provenance Check:** [{uniprot_env.provenance.source}]({uniprot_env.provenance.url})\n"
        )

    u = uniprot_env.data
    acc = u["accession"]
    gene = u["gene_symbol"]
    lines = [
        f"## Grounded Target Validation Dossier: `{gene}` (`{acc}`)"
        + (f" — Variant `{variant}`" if variant else ""),
        "",
        "### 1. Protein Identity & Function (UniProtKB)",
        f"- **Protein:** {u['protein_name']} (*{u['organism']}*)",
        f"- **UniProt Accession:** `{acc}` ([UniProt Entry]({uniprot_env.provenance.url}))",
        f"- **Sequence Length / Mass:** {u['length']} aa | {u['mass_da']:,} Da",
        f"- **Biological Function:** {u['function']}",
    ]

    domains = u.get("domains") or []
    if domains:
        domain_str = ", ".join(
            f"{d['name']} ({d['start']}-{d['end']})" for d in domains[:4]
        )
        lines.append(f"- **Key Domains:** {domain_str}")

    if variant:
        pos_match = re.search(r"(\d+)", variant)
        if pos_match:
            vpos = int(pos_match.group(1))
            hit_domains = [
                d["name"] for d in domains if d["start"] <= vpos <= d["end"]
            ]
            loc_note = (
                f"maps inside domain **{', '.join(hit_domains)}**"
                if hit_domains
                else "lies outside annotated Pfam/UniProt domain boundaries"
            )
            lines.append(
                f"- **Variant Context (`{variant}` at residue {vpos}):** {loc_note} "
                f"(out of {u['length']} total residues)."
            )

    lines.extend(["", "### 2. 3D Structural Confidence (AlphaFold DB)"])
    if af_env and af_env.status == "ok":
        a = af_env.data
        lines.extend(
            [
                f"- **Model Entry:** `{a['entry_id']}` ([AlphaFold DB]({af_env.provenance.url}))",
                f"- **Global Mean pLDDT:** **{a.get('global_plddt', 'N/A')}** "
                f"(Very High >90: {a.get('fraction_very_high', 'N/A')}, "
                f"Low/Disordered <50: {a.get('fraction_very_low', 'N/A')})",
                "- **Interpretation:** Structured globular domains with pLDDT > 70 are suitable "
                "for binding-pocket and mutation mapping; low-pLDDT segments typically reflect intrinsic disorder.",
            ]
        )
    else:
        lines.append(
            f"- AlphaFold DB lookup status: {af_env.error_message if af_env else 'Not executed'}"
        )

    lines.extend(["", "### 3. Pharmacology & Druggability (ChEMBL)"])
    if chem_env and chem_env.status == "ok":
        c = chem_env.data
        lines.extend(
            [
                f"- **ChEMBL Target ID:** `{c['target_chembl_id']}` ([ChEMBL Card]({chem_env.provenance.url}))",
                f"- **Druggability Signal:** {c['druggability_signal']}",
            ]
        )
        mechs = c.get("mechanisms") or []
        if mechs:
            for m in mechs[:4]:
                lines.append(
                    f"  - `{m['molecule_chembl_id']}` — {m['mechanism_of_action']} "
                    f"(Action: {m['action_type']}, Max Clinical Phase: {m['max_phase']})"
                )
    else:
        lines.append(
            f"- ChEMBL lookup status: {chem_env.error_message if chem_env else 'Not available'}"
        )

    lines.extend(["", "### 4. Peer-Reviewed Literature Evidence (EuropePMC / PubMed)"])
    if lit_env and lit_env.status == "ok":
        papers = lit_env.data.get("papers") or []
        lines.append(
            f"- **Total Indexed Hits:** {lit_env.data.get('hit_count', 0):,} "
            f"([EuropePMC Search]({lit_env.provenance.url}))"
        )
        for p in papers[:3]:
            lines.append(
                f"  - **PMID: {p['pmid']}** ({p.get('pub_year', 'n.d.')}, *{p['journal']}*, "
                f"cited {p['cited_by_count']}x): {p['title']} — [PubMed]({p['pubmed_url']})"
            )
    else:
        lines.append(
            f"- Literature search status: {lit_env.error_message if lit_env else 'No articles returned'}"
        )

    return "\n".join(lines)


async def stream_target_validation_workflow(
    req: AgentRunRequest,
) -> AsyncGenerator[str, None]:
    run_id = f"run_{uuid.uuid4().hex[:10]}"
    evidence_items: list[EvidenceItem] = []

    yield _sse(
        "run_started",
        {
            "run_id": run_id,
            "query": req.query,
            "llm_mode": req.llm_mode,
        },
    )

    # 1. Biosecurity & Scope Gatekeeper
    yield _sse(
        "node_started",
        {"node_id": "gatekeeper", "label": "Biosecurity & Scope Gatekeeper"},
    )
    await asyncio.sleep(0.15)
    allowed, gate_reason = check_biosecurity_gate(req.query)
    if not allowed:
        yield _sse(
            "node_completed",
            {
                "node_id": "gatekeeper",
                "status": "blocked",
                "summary": gate_reason,
            },
        )
        yield _sse(
            "workflow_completed",
            {
                "run_id": run_id,
                "status": "blocked_safety",
                "final_dossier_markdown": f"## Request Blocked by Biosecurity Gatekeeper\n\n{gate_reason}",
                "evidence_items": [],
                "critic_report": None,
            },
        )
        return

    yield _sse(
        "node_completed",
        {"node_id": "gatekeeper", "status": "ok", "summary": gate_reason},
    )

    # 2. Planner Agent
    yield _sse("node_started", {"node_id": "planner", "label": "Planner Agent"})
    await asyncio.sleep(0.15)
    target_token, variant = _extract_target_and_variant(req)
    plan_steps = [
        f"Resolve canonical human protein '{target_token}' via UniProtKB",
        "Fan out in parallel: AlphaFold DB 3D confidence, ChEMBL pharmacology, EuropePMC literature",
        "Synthesize typed evidence dossier and audit with Deterministic Scientific Critic",
    ]
    yield _sse(
        "node_completed",
        {
            "node_id": "planner",
            "status": "ok",
            "summary": f"Target entity: {target_token}" + (f" | Variant: {variant}" if variant else ""),
            "entities": {"target_token": target_token, "variant": variant},
            "plan": plan_steps,
        },
    )

    # 3. Sequence & Structure Agent (Step A: Resolve UniProt)
    yield _sse(
        "node_started",
        {"node_id": "structure_agent", "label": "Sequence & Structure Agent"},
    )
    yield _sse(
        "tool_called",
        {
            "node_id": "structure_agent",
            "tool_name": "fetch_uniprot_protein",
            "arguments": {"query": target_token},
        },
    )
    uniprot_env = await fetch_uniprot_protein(target_token)
    yield _sse(
        "tool_result",
        {
            "node_id": "structure_agent",
            "envelope": uniprot_env.model_dump(),
        },
    )

    af_env: ToolEnvelope | None = None
    lit_env: ToolEnvelope | None = None
    chem_env: ToolEnvelope | None = None
    entity_found = uniprot_env.status == "ok"

    if entity_found:
        acc = uniprot_env.data["accession"]
        gene = uniprot_env.data["gene_symbol"]
        evidence_items.append(
            EvidenceItem(
                evidence_id="ev_uniprot",
                agent="structure_agent",
                tool="fetch_uniprot_protein",
                accession=acc,
                claim=(
                    f"{gene} ({acc}) is {uniprot_env.data['protein_name']} "
                    f"({uniprot_env.data['length']} aa)."
                ),
                metrics={
                    "uniprot_accession": acc,
                    "length": uniprot_env.data["length"],
                    "mass_da": uniprot_env.data["mass_da"],
                },
                provenance_url=uniprot_env.provenance.url,
            )
        )

        # Parallel fan-out across AlphaFold DB, EuropePMC Literature, and ChEMBL Pharmacology
        yield _sse(
            "node_started",
            {"node_id": "literature_agent", "label": "Literature Agent (EuropePMC)"},
        )
        yield _sse(
            "node_started",
            {"node_id": "chem_agent", "label": "Target & Pharmacology Agent (ChEMBL)"},
        )

        lit_query = f"{gene} {variant}" if variant else f"{gene} structure therapy"
        yield _sse(
            "tool_called",
            {
                "node_id": "structure_agent",
                "tool_name": "fetch_alphafold_metrics",
                "arguments": {"accession": acc},
            },
        )
        yield _sse(
            "tool_called",
            {
                "node_id": "literature_agent",
                "tool_name": "search_pubmed_literature",
                "arguments": {"query": lit_query, "max_results": 4},
            },
        )
        yield _sse(
            "tool_called",
            {
                "node_id": "chem_agent",
                "tool_name": "fetch_chembl_target_drugs",
                "arguments": {"uniprot_accession": acc},
            },
        )

        af_env, lit_env, chem_env = await asyncio.gather(
            fetch_alphafold_metrics(acc),
            search_pubmed_literature(lit_query, max_results=4),
            fetch_chembl_target_drugs(acc),
        )

        yield _sse(
            "tool_result",
            {"node_id": "structure_agent", "envelope": af_env.model_dump()},
        )
        yield _sse(
            "node_completed",
            {
                "node_id": "structure_agent",
                "status": "ok",
                "summary": (
                    f"{gene} ({acc}) • Global pLDDT: {af_env.data.get('global_plddt', 'N/A')}"
                    if af_env.status == "ok"
                    else f"{gene} ({acc}) resolved"
                ),
            },
        )

        if af_env.status == "ok":
            evidence_items.append(
                EvidenceItem(
                    evidence_id="ev_alphafold",
                    agent="structure_agent",
                    tool="fetch_alphafold_metrics",
                    accession=af_env.data.get("entry_id"),
                    claim=f"AlphaFold model {af_env.data.get('entry_id')} global pLDDT is {af_env.data.get('global_plddt')}.",
                    metrics={
                        "uniprot_accession": acc,
                        "global_plddt": af_env.data.get("global_plddt"),
                        "pdb_url": af_env.data.get("pdb_url"),
                    },
                    provenance_url=af_env.provenance.url,
                )
            )

        yield _sse(
            "tool_result",
            {"node_id": "literature_agent", "envelope": lit_env.model_dump()},
        )
        yield _sse(
            "node_completed",
            {
                "node_id": "literature_agent",
                "status": lit_env.status,
                "summary": f"{len(lit_env.data.get('papers', []))} verified PMIDs retrieved",
            },
        )
        if lit_env.status == "ok":
            pmids = [p["pmid"] for p in lit_env.data.get("papers", [])]
            evidence_items.append(
                EvidenceItem(
                    evidence_id="ev_literature",
                    agent="literature_agent",
                    tool="search_pubmed_literature",
                    accession=f"PMID:{pmids[0]}" if pmids else None,
                    claim=f"Retrieved {len(pmids)} highly cited PubMed articles for '{lit_query}'.",
                    metrics={"pmids": pmids, "hit_count": lit_env.data.get("hit_count", 0)},
                    provenance_url=lit_env.provenance.url,
                )
            )

        yield _sse(
            "tool_result",
            {"node_id": "chem_agent", "envelope": chem_env.model_dump()},
        )
        yield _sse(
            "node_completed",
            {
                "node_id": "chem_agent",
                "status": chem_env.status,
                "summary": (
                    f"{chem_env.data.get('target_chembl_id')} ({len(chem_env.data.get('mechanisms', []))} mechanisms)"
                    if chem_env.status == "ok"
                    else "No ChEMBL target record"
                ),
            },
        )
        if chem_env.status == "ok":
            evidence_items.append(
                EvidenceItem(
                    evidence_id="ev_chembl",
                    agent="chem_agent",
                    tool="fetch_chembl_target_drugs",
                    accession=chem_env.data.get("target_chembl_id"),
                    claim=chem_env.data.get("druggability_signal", ""),
                    metrics={
                        "target_chembl_id": chem_env.data.get("target_chembl_id"),
                        "mechanism_count": len(chem_env.data.get("mechanisms", [])),
                    },
                    provenance_url=chem_env.provenance.url,
                )
            )
    else:
        yield _sse(
            "node_completed",
            {
                "node_id": "structure_agent",
                "status": "not_found",
                "summary": f"'{target_token}' not found in UniProtKB — skipping downstream fabrication.",
            },
        )
        yield _sse(
            "node_completed",
            {"node_id": "literature_agent", "status": "skipped", "summary": "Skipped (missing entity)"},
        )
        yield _sse(
            "node_completed",
            {"node_id": "chem_agent", "status": "skipped", "summary": "Skipped (missing entity)"},
        )

    # 4. Scientific Synthesizer
    yield _sse(
        "node_started",
        {"node_id": "synthesizer", "label": "Scientific Synthesizer Agent"},
    )
    fallback_md = _build_grounded_dossier(
        req.query, target_token, variant, uniprot_env, af_env, lit_env, chem_env
    )
    dossier_md, synth_engine = await _optional_llm_summary(req, fallback_md, evidence_items)
    yield _sse(
        "node_completed",
        {
            "node_id": "synthesizer",
            "status": "ok",
            "summary": f"Compiled dossier via {synth_engine}",
        },
    )

    # 5. Deterministic Scientific Critic & Anti-Hallucination Verifier
    yield _sse(
        "node_started",
        {"node_id": "critic", "label": "Scientific Critic & Verifier"},
    )
    await asyncio.sleep(0.15)
    critic_report = run_scientific_critic(dossier_md, evidence_items, entity_found)
    yield _sse(
        "critic_finding",
        {
            "node_id": "critic",
            "critic_report": critic_report.model_dump(),
        },
    )
    yield _sse(
        "node_completed",
        {
            "node_id": "critic",
            "status": "ok" if critic_report.passed else "failed",
            "summary": f"Grounding Score: {int(critic_report.grounding_score * 100)}% ({'PASSED' if critic_report.passed else 'ISSUES FOUND'})",
        },
    )

    # 6. Complete
    yield _sse(
        "workflow_completed",
        {
            "run_id": run_id,
            "status": "completed",
            "entities": {
                "target_token": target_token,
                "uniprot_accession": uniprot_env.data.get("accession") if entity_found else None,
                "variant": variant,
                "pdb_url": af_env.data.get("pdb_url") if (af_env and af_env.status == "ok") else None,
            },
            "evidence_items": [e.model_dump() for e in evidence_items],
            "critic_report": critic_report.model_dump(),
            "final_dossier_markdown": dossier_md,
            "synthesizer_engine": synth_engine,
        },
    )
