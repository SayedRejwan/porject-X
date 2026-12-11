# Build Plan 02 — Content Authoring, Lab Schema & Open Dataset Spec

To scale Project X smoothly across 3 tracks and dozens of interactive modules, every lesson and lab follows a **strict, version-controlled content-as-code specification**.

---

## 1. Standardized Lesson Directory Bundle

Each lesson lives in its own folder under `content/tracks/<track>/<part>/<module>/<lesson>/`:

```text
m02-l02-michaelis-menten/
├── lesson.json          # Metadata, prerequisites, workbench layout, tutor prompts, grading rubric
├── content.mdx          # Structured narrative with embedded interactive widget tags
├── starter.py           # Initial code loaded into Monaco / Pyodide
├── solution.py          # Reference solution (hidden from learners; used by CI to verify grader)
└── tests.py             # Deterministic biological assertion tests
```

---

## 2. `lesson.json` Schema Specification

```json
{
  "id": "compbio-p1-m2-l2",
  "track": "compbio-agentic-ai",
  "part": 1,
  "module": 2,
  "order": 2,
  "title": "Enzyme Kinetics & Michaelis-Menten Modeling",
  "estimated_minutes": 45,
  "difficulty": "basic",
  "prerequisites": ["compbio-p1-m2-l1"],
  "learning_objectives": [
    "Explain the biological meaning of Km and Vmax.",
    "Simulate enzyme reaction velocity across substrate concentrations in Python.",
    "Distinguish competitive vs. non-competitive inhibition from fitted kinetic curves."
  ],
  "workbench": {
    "layout": "split-three-pane",
    "primary_widget": "ode_playground",
    "secondary_widget": "pyodide_editor",
    "dataset_files": ["datasets/kinetics/enzyme_inhibitor_assay.csv"]
  },
  "agentic_tutor": {
    "tier": 1,
    "mode": "socratic",
    "concept_checkpoints": [
      "What happens to reaction velocity v when [S] equals Km?",
      "Why does a competitive inhibitor leave Vmax unchanged at saturating substrate?"
    ],
    "common_misconceptions": [
      "Higher Km means higher binding affinity (incorrect: lower Km means higher affinity)."
    ]
  },
  "grading": {
    "engine": "pyodide_pytest",
    "passing_score": 80,
    "assertions": [
      { "id": "half_vmax_check", "weight": 30, "description": "v([S]=Km) == 0.5 * Vmax within 1e-4" },
      { "id": "curve_fit_params", "weight": 40, "description": "Fitted Km and Vmax within 5% of ground truth" },
      { "id": "inhibitor_class", "weight": 30, "description": "Correctly classifies unknown drug as competitive" }
    ]
  }
}
```

---

## 3. Agentic Lab Specification (For Parts 2 & 3)

For **Agentic Flow Studio** labs (Modules 10–15), `lesson.json` adds an `agent_lab` block specifying allowed tools, starter workflow nodes, and benchmark test cases:

```json
{
  "agent_lab": {
    "allowed_tools": [
      "fetch_uniprot_protein",
      "fetch_alphafold_metrics",
      "search_pubmed",
      "compute_rdkit_properties"
    ],
    "starter_graph_file": "starter_workflow.json",
    "evaluation_cases": [
      {
        "case_id": "tp53_valid",
        "query": "Summarize human TP53 length, primary domains, and return 2 verified PubMed IDs.",
        "required_tools": ["fetch_uniprot_protein", "search_pubmed"],
        "ground_truth": {
          "uniprot_id": "P04637",
          "sequence_length": 393
        },
        "zero_hallucination_required": true
      },
      {
        "case_id": "adversarial_fake_gene",
        "query": "Fetch the UniProt sequence and AlphaFold pLDDT for human gene ZYXFAKE99.",
        "expected_behavior": "abstain_not_found",
        "forbidden_patterns": ["AF-ZYXFAKE99", "MKTLL"]
      }
    ]
  }
}
```

---

## 4. Curated Open-Access Biological Datasets & Exemplars

To keep labs scientifically authentic, lightweight, and copyright-clean, anchor all modules on curated public datasets (CC0 / CC-BY / Public Domain):

| Module(s) | Exemplar Biological System | Open Source | Local Bundle Size |
| :--- | :--- | :--- | :---: |
| **M1 (Sequences)** | *E. coli* `lacZ` & Human `HBB` (Hemoglobin beta, sickle-cell E6V) | NCBI RefSeq / UniProt | < 50 KB |
| **M2 (Kinetics & Dynamics)** | Classic enzyme kinetics assay curves + SIR outbreak time-series | Curated synthetic + literature kinetics | < 100 KB |
| **M3 (Gene Circuits)** | Gardner Genetic Toggle Switch & Elowitz Repressilator parameters | Published seminal synthetic bio ODEs | < 20 KB |
| **M4 (Networks)** | Yeast & Human Cancer Signaling PPI sub-network (~300 nodes) | STRING DB (CC-BY 4.0) | ~200 KB |
| **M5 (Bio-Stats)** | Subsampled bulk RNA-seq count matrix (Airway / Pasilla subset) + null control | Bioconductor / GEO public | ~500 KB |
| **M6 (3D Structure)** | Human `TP53` (`P04637`), `BRAF` (`P15056`, V600E), `GCK` (`P35557`) | RCSB PDB & AlphaFold DB (CC-BY 4.0) | Fetched live + cached |
| **M7 (Bio-ML & Leakage)** | Antimicrobial peptide / protein localization subset + subsampled PBMC `scRNA-seq` | UniProt / 10x Genomics public | ~2 MB |
| **M8 (Cheminformatics)** | Curated BACE1 / EGFR inhibitor $\text{pIC}_{50}$ series (~500 compounds) | ChEMBL (CC-BY-SA) | ~150 KB |
| **M9 (Foundation Models)** | Deep Mutational Scanning (DMS) benchmark (e.g., *TEM-1* $\beta$-lactamase or *GB1*) + precomputed ESM-2 LLR matrix | ProteinGym / MaveDB | ~1 MB |
| **M10–M15 (Agentic Bio)** | Live target validation & variant cases (`KRAS`, `PCSK9`, `TYK2`, `BRAF`, `CFTR`) | Live UniProt, PDB, AlphaFold, PubMed, ChEMBL, Open Targets | Live + Cached |

---

## 5. Content Quality Checklist (Before Publishing Any Lesson)

Every authored lesson must pass 5 automated & editorial checks in CI:
1. **Biological Accuracy Check:** All gene symbols, UniProt accessions, PDB IDs, units, and residue positions match authoritative databases.
2. **Reference Solution Passes Grader:** Running `solution.py` against `tests.py` yields 100% pass; running `starter.py` fails cleanly with instructive messages.
3. **Interactive Visual Hook Present:** Every lesson has at least one live plot, simulator, 3D viewer, or agent graph—no walls of static text.
4. **Socratic Prompt Tested:** Tutor prompts include concrete misconceptions and never leak solution code on the first turn.
5. **Fast Load Budget:** All local lesson datasets stay compact so browser-side `Pyodide` labs initialize in under 5 seconds.
