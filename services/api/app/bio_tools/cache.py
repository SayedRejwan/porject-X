from __future__ import annotations

import time
from typing import Any

from app.models import ToolEnvelope, ToolProvenance

_CACHE: dict[str, tuple[float, ToolEnvelope]] = {}
DEFAULT_TTL_SECONDS = 3600


def get_cached(key: str) -> ToolEnvelope | None:
    entry = _CACHE.get(key)
    if not entry:
        return None
    expires_at, envelope = entry
    if time.time() > expires_at:
        _CACHE.pop(key, None)
        return None
    cloned = envelope.model_copy(deep=True)
    cloned.provenance.cache_hit = True
    if cloned.provenance.mode == "live_api":
        cloned.provenance.mode = "cached_api"
    return cloned


def set_cached(key: str, envelope: ToolEnvelope, ttl: int = DEFAULT_TTL_SECONDS) -> None:
    _CACHE[key] = (time.time() + ttl, envelope.model_copy(deep=True))


# Curated fallback snapshots for exemplar human proteins (used only if live API is unreachable)
UNIPROT_SNAPSHOTS: dict[str, dict[str, Any]] = {
    "P15056": {
        "accession": "P15056",
        "gene_symbol": "BRAF",
        "protein_name": "Serine/threonine-protein kinase B-raf",
        "organism": "Homo sapiens",
        "length": 766,
        "mass_da": 84437,
        "function": (
            "Protein kinase involved in the transduction of mitogenic signals from "
            "the cell membrane to the nucleus via the RAS-RAF-MEK-ERK MAPK pathway."
        ),
        "domains": [
            {"name": "RBD (Ras-binding)", "start": 155, "end": 227},
            {"name": "Phorbol-ester/DAG-type zinc finger", "start": 234, "end": 280},
            {"name": "Protein kinase", "start": 457, "end": 717},
        ],
        "active_sites": [{"position": 576, "description": "Proton acceptor (catalytic Asp576)"}],
        "notable_variants": [
            {"label": "V600E", "position": 600, "note": "Constitutive activation loop mutation in melanoma/thyroid/colorectal cancers"}
        ],
    },
    "P04637": {
        "accession": "P04637",
        "gene_symbol": "TP53",
        "protein_name": "Cellular tumor antigen p53",
        "organism": "Homo sapiens",
        "length": 393,
        "mass_da": 43653,
        "function": (
            "Acts as a tumor suppressor in many tumor types; induces growth arrest "
            "or apoptosis depending on the physiological circumstances and cell type."
        ),
        "domains": [
            {"name": "Transactivation (TAD)", "start": 1, "end": 61},
            {"name": "DNA-binding domain", "start": 102, "end": 292},
            {"name": "Tetramerization", "start": 325, "end": 356},
        ],
        "active_sites": [{"position": 176, "description": "Zinc-coordinating Cys176 (structural stability)"}],
        "notable_variants": [
            {"label": "R175H", "position": 175, "note": "Classic structural hotspot mutation disrupting zinc-binding loop"}
        ],
    },
    "P68871": {
        "accession": "P68871",
        "gene_symbol": "HBB",
        "protein_name": "Hemoglobin subunit beta",
        "organism": "Homo sapiens",
        "length": 147,
        "mass_da": 15998,
        "function": "Involved in oxygen transport from the lung to the various peripheral tissues.",
        "domains": [{"name": "Globin", "start": 3, "end": 147}],
        "active_sites": [{"position": 93, "description": "Proximal histidine (heme iron coordination)"}],
        "notable_variants": [
            {"label": "E7V (classic E6V)", "position": 7, "note": "Sickle-cell hemoglobin (HbS) hydrophobic patch causing polymerization"}
        ],
    },
    "P00533": {
        "accession": "P00533",
        "gene_symbol": "EGFR",
        "protein_name": "Epidermal growth factor receptor",
        "organism": "Homo sapiens",
        "length": 1210,
        "mass_da": 134277,
        "function": (
            "Receptor tyrosine kinase binding ligands of the EGF family and activating "
            "multiple signaling cascades controlling cell proliferation and survival."
        ),
        "domains": [
            {"name": "Extracellular ligand-binding", "start": 25, "end": 645},
            {"name": "Protein kinase", "start": 712, "end": 979},
        ],
        "active_sites": [{"position": 837, "description": "Proton acceptor (catalytic Asp837)"}],
        "notable_variants": [
            {"label": "L858R", "position": 858, "note": "Activating kinase-domain mutation in non-small-cell lung cancer (NSCLC)"}
        ],
    },
}


def build_snapshot_envelope(
    tool_name: str, source: str, url: str, data: dict[str, Any]
) -> ToolEnvelope:
    return ToolEnvelope(
        tool_name=tool_name,
        status="ok",
        provenance=ToolProvenance(
            source=source,
            url=url,
            cache_hit=False,
            mode="curated_snapshot",
        ),
        data=data,
    )
