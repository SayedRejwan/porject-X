# Build Plan 01 — Step-by-Step Engineering Implementation Roadmap

This guide translates the Project X curriculum and architecture into a concrete, phased software build plan so you can go from this planning repository to a live, working interactive Bio-AI learning platform without over-engineering early.

---

## 1. Target Monorepo Structure (When We Start Coding)

As we move from Phase 0 (Planning) into Phase 1 (Code), the repository will evolve cleanly into this layout:

```text
platform x/
├── README.md
├── docs/                           # Complete curriculum, architecture & build plans (Done!)
├── content/                        # Authored lessons, datasets, and starter agent templates
│   ├── tracks/
│   │   ├── biotech/
│   │   ├── bioinformatics/
│   │   └── compbio-agentic-ai/
│   │       ├── part-1-basic/       # Modules 1–5 MDX + lab.json + grader specs
│   │       ├── part-2-intermediate/# Modules 6–10 MDX + lab.json + grader specs
│   │       └── part-3-advanced/    # Modules 11–15 MDX + agent workflow templates
│   └── datasets/                   # Curated small FASTA, CSV, PDB/CIF, ChEMBL fixtures
├── apps/
│   └── web/                        # Next.js (App Router) + TypeScript + Tailwind
│       ├── src/app/                # Pages: /, /tracks, /learn/[slug], /studio, /portfolio
│       ├── src/components/
│       │   ├── workbench/          # Split-pane layout, Monaco editor, Pyodide runner
│       │   ├── bio-viz/            # MolStarViewer, OdePlayground, NetworkGraph, Heatmap
│       │   ├── agent-studio/       # React Flow canvas, Tool Inspector, Trace Timeline
│       │   └── tutor/              # Socratic Bio-Tutor side panel
│       └── src/lib/                # API client, SSE parser, Pyodide Web Worker bridge
├── services/
│   └── api/                        # FastAPI (Python 3.11+) Bio-Compute & Agent Service
│       ├── app/
│       │   ├── main.py             # FastAPI app entry, CORS, health checks
│       │   ├── routers/            # curriculum.py, bio_tools.py, agents.py, tutor.py, grading.py
│       │   ├── bio_tools/          # Grounded connectors: uniprot.py, pdb_af.py, pubmed.py, chembl_rdkit.py
│       │   ├── agents/             # state.py, planner.py, specialists.py, critic.py, safety.py, tutor.py
│       │   ├── grading/            # Deterministic biological assertion engine
│       │   └── db/                 # SQLAlchemy models, migrations, cache
│       └── tests/                  # Pytest unit, bio-tool mock & agent benchmark tests
└── docker-compose.yml              # Local dev orchestration (web + api + postgres)
```

---

## 2. Phased Implementation Plan

### Phase 0 — Architecture & Curriculum Blueprint (Completed)
- [x] Initialize GitHub repository (`https://github.com/SayedRejwan/porject-X`).
- [x] Define 3-track ecosystem (Biotech, Bioinformatics, Computational Biology).
- [x] Author full 15-module syllabus for *Introduction to Computational Biology with Agentic AI* (Basic → Intermediate → Advanced).
- [x] Specify 4-Layer Bio-AI Architecture, Agentic Flows, Database Schema, and Lab Specs.

---

### Phase 1 — Interactive Core MVP (Weeks 1–3 of Engineering)
**Goal:** Ship a working, visually impressive web platform with 3 flagship interactive lessons—one from each part of Track 3—plus real public bio-API integration.

1. **Scaffold Monorepo:**
   - Initialize `apps/web` (Next.js + TypeScript + Tailwind + shadcn/ui).
   - Initialize `services/api` (FastAPI + `uv` / `pyproject.toml` + `httpx` + `pydantic`).
   - Add local `docker-compose.yml` (or SQLite dev mode for instant zero-Docker startup).
2. **Build Platform Navigation & Course Hub:**
   - Landing page + 3-Track Explorer (Biotech, Bioinformatics, CompBio).
   - Track 3 Visual Roadmap showing Part 1 (Basic), Part 2 (Intermediate), and Part 3 (Advanced) modules.
3. **Build 3 Vertical-Slice Flagship Interactive Labs:**
   - **Basic Showcase (Module 2):** *Interactive Michaelis–Menten & Genetic Toggle Switch ODE Playground* (real-time sliders + Plotly graphs + "Predict Before You Slide" check).
   - **Intermediate Showcase (Module 6):** *3D Protein & Mutation Inspector* (live UniProt + AlphaFold DB fetch + embedded `Mol*` viewer highlighting active sites & pLDDT).
   - **Advanced Showcase (Module 12):** *Live Multi-Agent Target Validation Flow* (React Flow node graph streaming real calls to UniProt, AlphaFold DB, and PubMed with provenance links and a Demo/BYOK LLM toggle).
4. **Milestone Acceptance Test:** A user can open the app, run an interactive ODE simulation, inspect a real 3D human protein with pLDDT coloring, and execute a live grounded Bio-Agent trace end-to-end.

---

### Phase 2 — Browser Python Dry-Lab & Socratic Bio-Tutor (Weeks 4–6)
**Goal:** Turn the MVP into a true hands-on coding & tutoring workspace.

1. **In-Browser Python Engine (`Pyodide` Web Worker):**
   - Integrate Monaco Editor + Pyodide runner preloading `numpy`, `scipy`, `pandas`, `networkx`, and `scikit-learn`.
   - Support plotting (`matplotlib` PNG / Plotly JSON) directly inside the workbench output pane.
2. **Deterministic Auto-Grader:**
   - Implement biological assertion runner (checks ODE steady states, sequence outputs, FDR thresholds, and homology-free ML splits).
3. **Context-Aware Socratic Bio-Tutor:**
   - Stream workspace state (`lesson_id`, `code`, `stderr`, `grader_results`) to `/api/v1/tutor/chat`.
   - Enforce tiered Socratic prompting (Hint 1: Biological intuition → Hint 2: Structural clue → Hint 3: Guided snippet).
4. **Content Expansion:** Author all **Part 1 (Modules 1–5)** complete lessons, starter code, datasets, and auto-graded labs.

---

### Phase 3 — Bio-Tool Gateway, Agentic Flow Studio & Verification Engine (Weeks 7–10)
**Goal:** Deliver the signature **AI × Biology** engineering workbench for Parts 2 & 3.

1. **Complete Grounded Bio-Tool Registry (`services/api/app/bio_tools/`):**
   - `fetch_uniprot_protein`, `fetch_pdb_structure`, `fetch_alphafold_metrics`, `search_pubmed`, `search_chembl_target`, `compute_rdkit_properties`, `score_plm_mutations` (cached ESM-2 / API adapter).
   - Uniform provenance envelope + response caching + graceful error handling.
2. **Interactive Agentic Flow Studio (`/studio`):**
   - Visual React Flow editor where learners drag Bio-Tool nodes, Specialist Agent nodes, and Critic nodes, connect edges, edit system prompts, and inspect live streaming traces.
   - Export workflow graph as clean, runnable Python code.
3. **Hybrid Scientific Critic & Benchmark Harness:**
   - Implement deterministic checks (accession grounding, SMILES validity, residue numbering check) + LLM Critic loop.
   - Build Module 13 *Hallucination Sabotage Lab* and Module 15 *Capstone Benchmark Suite*.
4. **Content Expansion:** Complete **Part 2 (Modules 6–10)** and **Part 3 (Modules 11–15)** full lessons and labs.

---

### Phase 4 — Authentication, Portfolios & Tracks 1–2 Expansion (Weeks 11–14)
**Goal:** Launch public-ready multi-track platform.

1. **User Accounts & Progress Persistence:** PostgreSQL auth, adaptive onboarding quiz (Biology vs. CS/AI entry path), mastery badges, and prerequisite unlocking.
2. **Shareable Bio-Computation Portfolio (`/portfolio/[username]`):** Publicly showcase completed simulations, 3D annotated structures, and verified Capstone Agent Dossiers (with full tool traces).
3. **Expand Track 1 (Biotechnology) & Track 2 (Bioinformatics):** Reuse the exact same workbench, Pyodide engine, and Socratic Tutor infrastructure to roll out Track 1 & Track 2 modules rapidly.
4. **Production Hardening:** Rate limiting, observability (OpenTelemetry/structured logs), CI/CD test suite, and cloud deployment.

---

## 3. Quality & Testing Strategy

- **Unit & Contract Tests (`pytest`):** Verify every Bio-Tool wrapper against recorded API fixtures (VCR/mocked responses) so tests run fast and deterministically in CI.
- **Biological Sanity Tests:** Assert known biological truths (e.g., *TP53* UniProt `P04637` has length 393; aspirin SMILES `CC(=O)OC1=CC=CC=C1C(=O)O` has MW ~180.16 Da; Michaelis–Menten velocity at $[S] = K_m$ equals $0.5 V_{\max}$).
- **Agent Hallucination Regression Suite:** Run golden queries + fake-entity queries (e.g., non-existent gene `FAKEGENE999`) to guarantee ≥95% grounding fidelity and 100% refusal to fabricate IDs.
- **Frontend E2E Tests (`Playwright`):** Verify split-screen workbench rendering, slider reactivity, `Mol*` canvas initialization, and SSE trace streaming.
