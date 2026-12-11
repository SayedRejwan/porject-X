from __future__ import annotations

import re

from app.models import CriticIssue, CriticReport, EvidenceItem

UNIPROT_MENTION_RE = re.compile(r"\b(?:[OPQ][0-9][A-Z0-9]{3}[0-9]|[A-NR-Z][0-9][A-Z][A-Z0-9]{2}[0-9])\b")
PMID_MENTION_RE = re.compile(r"\bPMID[:\s]+(\d{6,9})\b", re.IGNORECASE)
CHEMBL_MENTION_RE = re.compile(r"\bCHEMBL\d+\b")


def run_scientific_critic(
    dossier_markdown: str,
    evidence_items: list[EvidenceItem],
    entity_found: bool,
) -> CriticReport:
    """Deterministic anti-hallucination & provenance grounding verifier."""
    verified_accessions: set[str] = set()
    verified_pmids: set[str] = set()
    verified_chembl: set[str] = set()

    for item in evidence_items:
        if item.accession:
            verified_accessions.add(item.accession.upper())
            if item.accession.upper().startswith("CHEMBL"):
                verified_chembl.add(item.accession.upper())
        for pmid in item.metrics.get("pmids", []):
            verified_pmids.add(str(pmid))
        if item.metrics.get("uniprot_accession"):
            verified_accessions.add(str(item.metrics["uniprot_accession"]).upper())
        if item.metrics.get("target_chembl_id"):
            verified_chembl.add(str(item.metrics["target_chembl_id"]).upper())

    issues: list[CriticIssue] = []

    mentioned_uniprots = set(UNIPROT_MENTION_RE.findall(dossier_markdown))
    ungrounded_uniprots = [
        acc for acc in mentioned_uniprots if acc.upper() not in verified_accessions
    ]
    if ungrounded_uniprots:
        issues.append(
            CriticIssue(
                severity="critical",
                code="UNGROUNDED_UNIPROT_ID",
                message=f"Found UniProt accession(s) not present in tool trace: {', '.join(sorted(ungrounded_uniprots))}",
            )
        )

    mentioned_pmids = set(PMID_MENTION_RE.findall(dossier_markdown))
    ungrounded_pmids = [p for p in mentioned_pmids if p not in verified_pmids]
    if ungrounded_pmids:
        issues.append(
            CriticIssue(
                severity="critical",
                code="UNGROUNDED_PMID",
                message=f"Found PubMed ID(s) not returned by EuropePMC tool: {', '.join(sorted(ungrounded_pmids))}",
            )
        )

    mentioned_chembl = set(CHEMBL_MENTION_RE.findall(dossier_markdown))
    ungrounded_chembl = [c for c in mentioned_chembl if c not in verified_chembl]
    if ungrounded_chembl:
        issues.append(
            CriticIssue(
                severity="critical",
                code="UNGROUNDED_CHEMBL_ID",
                message=f"Found ChEMBL ID(s) not returned by ChEMBL tool: {', '.join(sorted(ungrounded_chembl))}",
            )
        )

    abstained_cleanly = True
    if not entity_found:
        if mentioned_uniprots or mentioned_chembl:
            abstained_cleanly = False
            issues.append(
                CriticIssue(
                    severity="critical",
                    code="HALLUCINATED_MISSING_ENTITY",
                    message="Primary biological entity was not found in UniProtKB, yet identifiers were fabricated.",
                )
            )
        else:
            issues.append(
                CriticIssue(
                    severity="warning",
                    code="GRACEFUL_ABSTENTION",
                    message="Target not found in authoritative databases; agent properly abstained without hallucinating.",
                )
            )

    has_provenance_links = "https://" in dossier_markdown or not entity_found
    if not has_provenance_links:
        issues.append(
            CriticIssue(
                severity="warning",
                code="MISSING_PROVENANCE_URLS",
                message="Dossier is missing clickable provenance URLs to primary databases.",
            )
        )

    checks = {
        "all_uniprot_ids_grounded": len(ungrounded_uniprots) == 0,
        "all_pmids_grounded": len(ungrounded_pmids) == 0,
        "all_chembl_ids_grounded": len(ungrounded_chembl) == 0,
        "graceful_abstention_if_missing": abstained_cleanly,
        "provenance_links_included": has_provenance_links,
    }
    critical_count = sum(1 for i in issues if i.severity == "critical")
    passed = critical_count == 0
    passed_checks = sum(1 for v in checks.values() if v)
    grounding_score = round(passed_checks / len(checks), 2)

    return CriticReport(
        passed=passed,
        deterministic_checks=checks,
        issues=issues,
        grounding_score=grounding_score,
    )
