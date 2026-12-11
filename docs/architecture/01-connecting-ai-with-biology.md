# Architecture 01 — Connecting AI with Biology (The 4-Layer Bio-AI Stack)

## 1. The Fundamental Principle

General-purpose Large Language Models (LLMs) are powerful **scientific reasoning, planning, and synthesis engines**, but they are **unreliable biological databases and unreliable numerical simulators**. Asking a raw LLM for a protein's exact sequence, a residue's 3D coordinates, a drug's exact $\text{IC}_{50}$, or a PubMed ID routinely leads to confident hallucinations.

Project X solves this—both in **how the platform is built** and in **what Track 3 teaches**—through a strict **4-Layer Bio-AI Architecture**:

```mermaid
flowchart TB
    L4["Layer 4: Agentic Reasoning & Orchestration<br/>(Planner, Specialists, Scientific Critic, Safety Gatekeeper, Human-in-the-Loop)"]
    L3["Layer 3: Specialized Biological AI Models<br/>(Protein LMs / ESM-2, DNA Regulatory Models, QSAR / Molecular GNNs, Generative Models)"]
    L2["Layer 2: Deterministic Bio-Compute & Simulators<br/>(ODE Solvers, RDKit, Biopython, Sequence Aligners, NetworkX, Stats Validators)"]
    L1["Layer 1: Authoritative Biological Databases & APIs<br/>(UniProt, RCSB PDB, AlphaFold DB, NCBI/PubMed, Ensembl, ChEMBL, Open Targets, ClinVar)"]

    L4 --> L3
    L4 --> L2
    L4 --> L1
    L3 --> L2
    L2 --> L1
```

**Core Engineering Rule:**
> *Every biological identifier, sequence, structure, molecular property, statistical p-value, and literature citation surfaced by an agent MUST originate from Layers 1–3 with an auditable provenance pointer.*

---

## 2. Layer 1: Grounded Biological Knowledge & Public APIs

Every connector below uses free, open, authoritative scientific APIs—ideal for an educational platform because learners work with real biological data at zero API licensing cost:

| Biological Domain | Authoritative Source | Key Endpoint / Protocol | Data Retrieved |
| :--- | :--- | :--- | :--- |
| **Proteins & Function** | **UniProtKB** | `https://rest.uniprot.org/uniprotkb/{accession}.json` | Canonical sequence, domains, active sites, disease links, GO terms |
| **Experimental 3D Structure** | **RCSB PDB** | `https://data.rcsb.org/rest/v1/core/entry/{pdb_id}` & `files.rcsb.org` | Experimental coordinates (`.cif`/`.pdb`), resolution, bound ligands |
| **Predicted 3D Structure** | **AlphaFold DB** | `https://alphafold.ebi.ac.uk/api/prediction/{uniprot_id}` | Predicted `.cif`/`.pdb`, per-residue pLDDT, PAE JSON |
| **Literature & Citations** | **NCBI PubMed / EuropePMC** | E-utilities / `https://www.ebi.ac.uk/europepmc/webservices/rest/search` | Verified PMIDs, PMCIDs, DOIs, abstracts, open-access full text |
| **Genes & Variants** | **Ensembl / ClinVar / gnomAD** | `https://rest.ensembl.org/` | Gene/transcript coordinates, VEP variant consequences, population AF |
| **Small Molecules & Bioactivity** | **PubChem / ChEMBL** | `https://www.ebi.ac.uk/chembl/api/data/` & PUG-REST | Canonical SMILES, $\text{IC}_{50}$/$K_i$ assays, approved drug indications |
| **Target–Disease Evidence** | **Open Targets Platform** | GraphQL API (`https://api.platform.opentargets.org/api/v4/graphql`) | Genetic/omics target-disease scores, tractability, known drugs |
| **PPI Networks & Pathways** | **STRING / Reactome** | REST APIs (`string-db.org/api`, `reactome.org/ContentService`) | Interaction confidence scores, pathway hierarchy & enrichment |

### Essential Caching & Rate-Limiting Strategy
Because classroom cohorts may query the same exemplar proteins (e.g., *TP53*, *BRAF*, *EGFR*, *HBB*), Project X implements a **2-tier cache**:
1. **Curated Snapshot Fixtures** (local JSON/CIF bundle for offline/demo reliability and deterministic auto-grading).
2. **Redis / Postgres API Response Cache** (TTL 24h–7d) with polite rate limiting and `User-Agent` / contact email headers per NCBI/EBI policies.

---

## 3. Layer 2: Deterministic Bio-Compute & Simulators

Never let an LLM do biological math or chemistry parsing in token space. Always delegate to deterministic Python/WASM tools:

- **Sequence & Alignment (`Biopython`):** Reverse complement, 6-frame translation, molecular weight, isoelectric point, FASTA/GenBank parsing.
- **Dynamical Systems (`SciPy`):** `solve_ivp` for ODEs (Michaelis–Menten, toggle switches, SIR models), `curve_fit` for experimental kinetics.
- **Cheminformatics (`RDKit`):** SMILES canonicalization/sanitization, MW, cLogP, TPSA, QED, PAINS/Brenk alerts, Morgan fingerprints, Bemis–Murcko scaffolds.
- **Structural Geometry (`Biotite` / `Biopython.PDB`):** Exact Euclidean atom distances, secondary structure, pLDDT extraction, UniProt-to-PDB residue numbering alignment.
- **Statistical & ML Validation (`SciPy`, `statsmodels`, `scikit-learn`):** Benjamini–Hochberg FDR, homology/group-aware splitting checks, PR-AUC/ROC-AUC computation.

---

## 4. Layer 3: Specialized Biological AI Models

Instead of forcing an LLM to predict folding or variant pathogenicity from text, agents invoke specialized biological models as tools:

| Model Family | Biological Task | Platform Execution Strategy (Cost-Smart) |
| :--- | :--- | :--- |
| **Protein Language Models (e.g., ESM-2)** | Sequence embeddings, zero-shot mutation fitness ($\Delta \text{LLR}$) | Precomputed embedding/LLR cache for course benchmark proteins + optional GPU inference API / HuggingFace Inference for custom sequences |
| **Structure Prediction (AlphaFold / ESMFold)** | 3D coordinates + pLDDT/PAE | Instant lookup in AlphaFold DB for known proteins; ESMFold API / hosted GPU queue for novel/mutated sequences |
| **Classical Bio-ML & QSAR** | Activity ($\text{pIC}_{50}$), solubility, cell-type classification | Trained live in browser (`Pyodide` + `scikit-learn`) or lightweight FastAPI worker |
| **Generative Design Evaluators** | Ranking *de novo* proteins/ligands | Precomputed generative candidate packs (RFdiffusion/ProteinMPNN outputs) + live filtering & 3D inspection in `Mol*` |

---

## 5. Layer 4: Standardized Bio-Tool Contract (MCP-Ready Design)

Every biological tool exposed to agents follows a strict **Tool Contract** (compatible with OpenAI/Gemini tool calling and **Model Context Protocol — MCP**):

```json
{
  "tool_name": "fetch_uniprot_protein",
  "version": "1.0.0",
  "description": "Retrieve verified protein metadata, canonical sequence, and functional annotations from UniProtKB by accession.",
  "input_schema": {
    "type": "object",
    "properties": {
      "accession": {
        "type": "string",
        "pattern": "^[OPQ][0-9][A-Z0-9]{3}[0-9]|[A-NR-Z][0-9]([A-Z][A-Z0-9]{2}[0-9]){1,2}$",
        "description": "Valid UniProtKB accession ID (e.g., P04637 for human TP53)."
      }
    },
    "required": ["accession"]
  },
  "output_envelope": {
    "status": "ok | not_found | error",
    "provenance": {
      "source": "UniProtKB REST API",
      "url": "https://rest.uniprot.org/uniprotkb/P04637.json",
      "retrieved_at": "ISO-8601 timestamp",
      "cache_hit": true
    },
    "data": {
      "accession": "P04637",
      "gene_symbol": "TP53",
      "organism": "Homo sapiens",
      "length": 393,
      "sequence_sha256": "...",
      "domains": [],
      "active_sites": []
    }
  }
}
```

### Why the `output_envelope` Matters
1. **Provenance by Construction:** Every tool returns its exact source URL, accession, and timestamp—making citation rendering and auditing automatic.
2. **Graceful Abstention:** When `status == "not_found"`, agents are explicitly instructed to report missing evidence rather than guessing.
3. **Residue Coordinate Safety:** Structural tools always return *both* `uniprot_position` and `pdb_auth_seq_id` to prevent the classic off-by-one residue-offset error.

---

## 6. Anti-Hallucination & Biosecurity Guardrails

### Deterministic Scientific Verification Checks
Before a Bio-Agent finalizes any scientific dossier, a lightweight **Verifier Pipeline** runs automatically:
1. **Accession Existence Check:** Every mentioned `UniProt`, `PDB`, `PMID`, `Ensembl`, or `ChEMBL` ID must exist in the current run's `tool_trace` provenance store.
2. **Chemical Validity Check:** Every `SMILES` string mentioned in output is parsed by `RDKit` (`Chem.MolFromSmiles`); invalid structures are rejected.
3. **Numerical Consistency Check:** Claimed molecular weights, pLDDT averages, or sequence lengths are compared against exact tool outputs.
4. **Claim-Strength Check (LLM Critic):** Flags overclaiming (e.g., describing a computational prediction or *in-vitro* IC50 as proven human clinical efficacy).

### Biosecurity Policy Layer
- All custom agent prompts pass a **Biosecurity Policy Gatekeeper** before execution.
- Educational tasks use well-characterized, safe model organisms, human disease-biology exemplars, and non-hazardous enzymes.
- Workflows requesting actionable synthesis, enhancement, or weaponization of regulated pathogens/toxins are automatically refused with an educational explanation of responsible bio-AI governance.
