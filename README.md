# Project X — Agentic Bio-AI Learning Platform

> **An interactive learning platform and dry-lab workspace for Biotechnology, Bioinformatics, and Computational Biology with Agentic AI.**

---

## Vision

Modern life sciences are rapidly converging with software engineering, machine learning, and autonomous AI agents. Yet most learning resources remain fragmented: wet-lab biology is taught without computation, bioinformatics is taught as isolated command-line scripts, and AI tutorials ignore biological validity and experimental grounding.

**Project X** unifies these worlds into a single **interactive, simulation-first, agent-assisted learning platform** organized into three progressive tracks:

1. **Track 1 — Biotechnology Foundations:** How biological systems work and how wet-lab technologies (PCR, CRISPR, NGS, omics assays) generate real biological data.
2. **Track 2 — Bioinformatics:** How to store, query, clean, align, and analyze biological data at scale using real databases and reproducible pipelines.
3. **Track 3 — Introduction to Computational Biology with Agentic AI (Flagship Course):** A 3-part journey (**Basic → Intermediate → Advanced**) teaching learners how to mathematically model living systems, apply structural & biological foundation models, and architect **grounded Agentic AI workflows for biological discovery**.

---

## Repository Documentation Map

This repository currently contains the complete **curriculum architecture, technical design, and step-by-step engineering build plan** for Project X.

### 1. Vision & Course Master Plan
| File | Purpose |
| :--- | :--- |
| [docs/01-platform-vision-and-ecosystem.md](docs/01-platform-vision-and-ecosystem.md) | Overall platform vision, how Biotech / Bioinformatics / CompBio connect, target personas, pedagogical principles, and prerequisite skill graph. |
| [docs/02-course-overview-compbio-agentic-ai.md](docs/02-course-overview-compbio-agentic-ai.md) | Master blueprint for Track 3 (*Introduction to Computational Biology with Agentic AI*): structure, module matrix, duration, assessment philosophy, and capstone portfolio. |

### 2. Detailed 3-Part Curriculum (Track 3: Computational Biology + Agentic AI)
| File | Level | Focus |
| :--- | :--- | :--- |
| [docs/curriculum/part-1-basic-quantitative-modeling.md](docs/curriculum/part-1-basic-quantitative-modeling.md) | **Part 1 — Basic** | Quantitative biology, dynamical systems (ODEs), enzyme kinetics, gene circuits, biological networks, statistics, and **Level 1 Socratic AI Tutor** workflows. |
| [docs/curriculum/part-2-intermediate-structure-and-bio-ml.md](docs/curriculum/part-2-intermediate-structure-and-bio-ml.md) | **Part 2 — Intermediate** | 3D structural biology (PDB/AlphaFold), leakage-free Bio-ML, protein & genomic foundation models, cheminformatics, and **Level 2 Tool-Grounded Bio-Agents**. |
| [docs/curriculum/part-3-advanced-generative-and-agentic-bio.md](docs/curriculum/part-3-advanced-generative-and-agentic-bio.md) | **Part 3 — Advanced** | Generative protein/molecule design, multi-agent biological discovery systems, Lab-in-the-Loop, verification critics, biosecurity, and the **Capstone Bio-Research Agent**. |

### 3. Technical Architecture & Connecting AI with Biology
| File | Purpose |
| :--- | :--- |
| [docs/architecture/01-connecting-ai-with-biology.md](docs/architecture/01-connecting-ai-with-biology.md) | The **4-Layer Bio-AI Stack**: how to connect LLMs to real biological databases (NCBI, UniProt, PDB, AlphaFold DB, Ensembl, ChEMBL, RDKit), MCP tool contracts, and anti-hallucination verification. |
| [docs/architecture/02-agentic-learning-flows.md](docs/architecture/02-agentic-learning-flows.md) | Dual agentic flow design: Pedagogical Agents (Socratic Tutor, Debugger, Reviewer) + Learner-Built Bio-Agents, orchestration state machines, and execution trace specs. |
| [docs/architecture/03-platform-system-architecture.md](docs/architecture/03-platform-system-architecture.md) | Full-stack system design: Next.js frontend + Bio-Visualizers (`Mol*`, Plotly, React Flow, Pyodide), FastAPI bio-compute backend, PostgreSQL schema, API contracts, and deployment. |

### 4. Engineering Build Plan & Content Authoring
| File | Purpose |
| :--- | :--- |
| [docs/build-plan/01-implementation-roadmap.md](docs/build-plan/01-implementation-roadmap.md) | Concrete Phase 0–4 software build roadmap, target application folder layout, sprint milestones, MVP deliverables, and testing strategy. |
| [docs/build-plan/02-content-authoring-and-lab-spec.md](docs/build-plan/02-content-authoring-and-lab-spec.md) | Standardized MDX/JSON lesson format, interactive lab & auto-grader schemas, open biological dataset catalog, and content production workflow. |

### 5. Deep-Dive Study Guides
| Guide | Topics Covered |
| :--- | :--- |
| [docs/guides/complexity-mastery/README.md](docs/guides/complexity-mastery/README.md) | **Complexity Mastery (7 Chapters, A–Z):** Big-O ($O$), Big-Omega ($\Omega$), Big-Theta ($\Theta$), Time & Space Complexity, Combinatorial/NP-Hardness in Biology, Sequence Entropy, Bio-ML Sample Complexity ($p \gg n$), Dynamical/Network Complexity, and Hardware/I/O/Agentic AI Complexity. |

---

## Core Design Principles

1. **Biology First, Grounded in Evidence:** AI models never replace biological truth. Every workflow verifies claims against authoritative databases, physical laws, or statistical thresholds.
2. **Learn by Simulation & Construction:** Every lesson includes an interactive simulator, notebook, 3D viewer, or live agentic pipeline—never passive slides alone.
3. **Progressive Agentic Literacy:**
   - *Part 1 (Basic):* Learn **with** a Socratic AI Tutor.
   - *Part 2 (Intermediate):* Connect AI **to** biological tools & databases.
   - *Part 3 (Advanced):* Architect **multi-agent** biological discovery and verification pipelines.
4. **Accessible & Browser-First:** Core simulations and Python labs run directly in the browser via WebAssembly (`Pyodide`), lowering hardware barriers while seamlessly scaling to backend APIs for heavy tasks.

---

## Quickstart — Run the Phase 1 Interactive MVP Locally

### 1. Start the FastAPI Bio-Tools & Agent Backend (`localhost:8000`)
```powershell
cd "services/api"
uv sync --extra dev
uv run uvicorn app.main:app --reload --port 8000
```

### 2. Start the Next.js Interactive Workbench (`localhost:3000`)
```powershell
cd "apps/web"
npm install
npm run dev
```

Or run both together on Windows PowerShell:
```powershell
.\scripts\dev.ps1
```

### Live MVP Routes
- `/` — **Course Hub, 4-Layer Bio-AI Stack & 15-Module Track 3 Roadmap**
- `/learn/enzyme-kinetics-ode` — **Part 1 (Basic):** Michaelis–Menten Drug Inhibition & Genetic Toggle Switch ODE Playground + Socratic Bio-Tutor
- `/learn/structure-mutation-inspector` — **Part 2 (Intermediate):** Live UniProt + AlphaFold DB 3D Protein & Missense Mutation Inspector (`3Dmol.js` pLDDT viewer)
- `/studio` — **Part 3 (Advanced):** Live Multi-Agent Bio-Discovery Flow Studio (`React Flow` DAG + SSE streaming + UniProt/AlphaFold/EuropePMC/ChEMBL + Scientific Critic)

---

## Status

- [x] Phase 0: Complete Curriculum Plan, Agentic AI Architecture & Platform Engineering Blueprint
- [x] Phase 1: MVP Platform Scaffold (Next.js + FastAPI + 3 Live Track 3 Vertical-Slice Interactive Labs + Grounded Bio-APIs)
- [ ] Phase 2: In-Browser Python Sandbox (Pyodide) + Auto-Graded Part 1 Labs
- [ ] Phase 3: Visual Custom Node Editor + Full Parts 2–3 Curriculum & Benchmarks
- [ ] Phase 4: User Accounts, Portfolios & Tracks 1–2 Expansion
