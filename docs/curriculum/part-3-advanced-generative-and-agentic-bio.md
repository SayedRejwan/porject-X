# Part 3 (Advanced): Generative Biology & Multi-Agent Discovery Flows

**Weeks 11–15 | Level: Advanced | Agentic Tier: Level 3 (Multi-Agent Orchestration, Verification Critics & Bio-Research Agents)**

---

## Part 3 Overview

Part 3 teaches learners how to operate at the frontier of **AI × Biology**: designing biological molecules with generative models, orchestrating **multi-agent scientific workflows**, building **verification critics** that eliminate compounding hallucinations, integrating computational predictions with wet-lab experiments (*Lab-in-the-Loop*), and enforcing biosecurity & scientific reproducibility.

**Core Tools Used:** Project X **Agentic Flow Studio** (visual node graph + Python orchestration engine), structured multi-agent state machines (LangGraph / MCP-style tool registry), `Mol*`, `RDKit`, bio-API connectors, and automated evaluation harnesses.

---

## Module 11 (Week 11): Generative Biology — Designing Proteins & Molecules

### Learning Objectives
- Understand the complete modern **generative protein design pipeline**: *Backbone Generation (Diffusion / Flow Matching) → Inverse Folding (Sequence Design) → Forward Structure Validation (Self-Consistency Filtering)*.
- Understand *de novo* small-molecule generation and multi-parameter optimization (potency + selectivity + ADMET + synthetic accessibility).
- Build a computational **triage & filtering funnel** to rank generated biological candidates rigorously.

### Lesson Breakdown
1. **11.1 From Prediction to Generation** — How generative modeling inverts the folding problem: specifying a desired 3D binding motif or function and generating novel sequences that fold into it.
2. **11.2 Protein Design Pipelines in Practice** — Intuition and workflow architecture behind backbone diffusion (RFdiffusion concepts), inverse folding (ProteinMPNN concepts), and *in-silico* self-consistency validation (`scRMSD`, `pLDDT`, `ipTM` / `pAE` interface scores).
3. **11.3 Generative Small-Molecule Design & Multi-Objective Filtering** — Why optimizing potency alone yields unmakeable, toxic compounds; combining QED, SA Score (Synthetic Accessibility), PAINS filters, and docking/scoring intuition.
4. **11.4 Virtual Cells & Perturbation Modeling (Frontier Overview)** — Predicting transcriptional responses to genetic knockouts (CRISPR) or drug treatments across cell states.

### Interactive Lab 11: *The In-Silico Candidate Triage Funnel*
- **Scenario:** A generative model produced 50 *de novo* binder sequences (or 50 generated small-molecule analogs) with precomputed folding/scoring metrics (`pLDDT`, `scRMSD`, `ipTM`, solubility, `SA_score`, `PAINS`).
- **Task:** Implement a multi-stage filtering and Pareto-ranking pipeline in Python, visually inspect the top 3 surviving 3D structures in `Mol*`, and justify why higher-scoring decoy candidates were rejected.
- **Agentic Flow:** A **Design-Filter Agent** automates candidate scoring, flags failure modes (e.g., high pLDDT monomer with terrible interface `ipTM`), and generates a ranked wet-lab ordering shortlist.

---

## Module 12 (Week 12): Multi-Agent Bio-Discovery Architecture

### Learning Objectives
- Know *when* a single tool-using agent is sufficient versus *when* a multi-agent architecture improves accuracy, modularity, and auditability.
- Implement core scientific multi-agent patterns: **Planner–Worker**, **Parallel Specialist Fan-Out**, **Iterative Refinement Loop**, and **Human-in-the-Loop Checkpoints**.
- Manage shared typed **Biological State Objects** (accessions, sequences, structures, evidence tables, provenance logs) cleanly between agents.

### Lesson Breakdown
1. **12.1 Anatomy of a Multi-Agent Bio-System** — Separating concerns across specialized roles to avoid context bloat and prompt interference:
   - **Orchestrator / Planner Agent:** Decomposes a biological question into an executable DAG of tool-backed sub-tasks.
   - **Literature & Evidence Agent:** Queries PubMed/EuropePMC/OpenAlex and extracts claim-level evidence with PMIDs/DOIs.
   - **Sequence & Structure Agent:** Queries UniProt/PDB/AlphaFold DB, runs sequence/domain checks, and inspects 3D features.
   - **Target & Cheminformatics Agent:** Queries Open Targets / ChEMBL / PubChem and computes RDKit/tractability profiles.
   - **Synthesis Agent:** Compiles a structured scientific dossier strictly from verified state artifacts.
2. **12.2 Typed State & Provenance Passing** — Why agents should pass structured JSON schemas (with `source_tool`, `accession`, `timestamp`, `confidence`) rather than messy free-text paragraphs.
3. **12.3 Parallel Fan-Out & Graceful Degradation** — Handling API rate limits, missing PDB experimental structures (falling back cleanly to AlphaFold DB), and contradictory literature findings.
4. **12.4 Visual + Code Orchestration** — Authoring workflows visually in the **Agentic Flow Studio** and exporting them as clean Python orchestration scripts.

### Interactive Lab 12: *Build a 4-Agent Target Validation Pipeline*
- **Scenario:** Given a human disease target (e.g., *KRAS*, *PCSK9*, or *TYK2*), automatically produce a structured Target Validation Brief.
- **Task:** Wire together `Planner → [Literature Agent || Structure Agent || Chem/Target Agent] → Synthesizer` in the **Agentic Flow Studio**.
- **Output:** Live streaming execution trace showing parallel tool calls, merged JSON evidence graph, and rendered report with clickable accessions and 3D structure preview.

---

## Module 13 (Week 13): Scientific Critics, Verification & Anti-Hallucination

### Learning Objectives
- Design **deterministic validators** and **LLM-as-Scientific-Critic Agents** that catch subtle biological, mathematical, and citation errors.
- Implement **Claim-to-Evidence Grounding Audits** (every scientific claim must link to a retrieved tool output or primary paper).
- Build automated benchmark harnesses to measure Bio-Agent reliability quantitatively.

### Lesson Breakdown
1. **13.1 Failure Modes of Bio-AI Agents** — Taxonomy of scientific agent failures:
   - *Identifier Fabrication* (invented UniProt/PDB/PMID IDs)
   - *Sequence/Coordinate Drift* (off-by-one residue numbering between UniProt and PDB!)
   - *Overclaiming* (turning an *in-vitro* mouse finding into a human clinical claim)
   - *Unit & Scale Confusion* (nM vs. $\mu$M, $\text{IC}_{50}$ vs. $\text{pIC}_{50}$, 0-based vs. 1-based genomic coordinates)
2. **13.2 Deterministic Guardrails Before LLM Judges** — Regex/API existence checks, exact sequence checksum verification, coordinate-system alignment checks, and mathematical recalculation.
3. **13.3 The Critic–Revision Loop** — Routing draft scientific outputs through a **Critic Agent** that outputs structured pass/fail issues (`severity: critical | warning`, `fix_instruction`) and triggers targeted tool re-queries.
4. **13.4 Benchmarking Bio-Agents** — Designing gold-standard test cases (positive controls, negative/unanswerable controls, adversarial edge cases) and measuring precision, recall, citation fidelity, and cost per query.

### Interactive Lab 13: *The Hallucination Sabotage & Auditor Challenge*
- **Scenario:** We inject 6 realistic, subtle errors into a generated biological research report (1 fake PMID, 1 swapped nM/$\mu$M potency unit, 1 PDB/UniProt residue offset mismatch, 1 overstated clinical claim, 1 invalid SMILES, 1 pLDDT misinterpretation).
- **Task:** Build a hybrid **Deterministic + LLM Scientific Critic Agent** that detects all 6 planted bugs with zero false alarms on verified claims and produces an automated correction patch.

---

## Module 14 (Week 14): Lab-in-the-Loop, Active Learning & Biosecurity

### Learning Objectives
- Understand how computational biology closes the loop with wet-lab automation via **Design–Build–Test–Learn (DBTL)** cycles.
- Apply **Active Learning / Bayesian Optimization** intuition (exploration vs. exploitation) to pick the most informative next wet-lab experiments under a tight budget.
- Apply responsible **AI Bioethics, Dual-Use Biosecurity, and Data Governance** standards.

### Lesson Breakdown
1. **14.1 Closing the Loop (DBTL & Autonomous Labs)** — Bridging dry-lab predictions to wet-lab protocols, assay readouts, negative results logging, and iterative model retraining.
2. **14.2 Active Learning Under Experimental Budgets** — Why picking only the top predicted variants wastes experiments; using prediction uncertainty (e.g., Gaussian Processes / Ensembles + Upper Confidence Bound / Expected Improvement) to explore sequence/chemical space efficiently.
3. **14.3 Biosecurity & Dual-Use Guardrails for Bio-Agents** — Responsible science: screening against dangerous pathogens/toxins, avoiding actionable synthesis instructions for regulated agents, data privacy in human genomics, and transparent provenance.
4. **14.4 Keeping the Scientist in the Loop** — Designing approval gates, uncertainty displays, and explainable decision points so agents augment—never obscure—human scientific judgment.

### Interactive Lab 14: *Virtual Wet-Lab Budget Optimizer*
- **Scenario:** Learners have a fixed budget of **5 rounds × 10 wet-lab assays (50 total measurements)** to optimize an enzyme's activity over a hidden 1,000-variant fitness landscape.
- **Task:** Compare three selection strategies in Python: (1) Random sampling, (2) Pure greedy exploitation, and (3) Uncertainty-aware Active Learning (UCB/EI). Visualize which strategy discovers the highest-activity variant fastest.
- **Agentic Flow:** Learners also configure a **Policy & Safety Gatekeeper Node** in their agent workflow that blocks unsafe or out-of-scope biological requests with clear scientific explanations.

---

## Module 15 (Week 15): Capstone — Build, Benchmark & Defend a Bio-Research Agent

### Capstone Overview
Learners architect, implement, benchmark, and present an end-to-end **Multi-Agent Computational Biology System** tackling one of four real-world research tracks (or a custom approved track):

1. **Track A — Variant-to-Function Investigator:** Given a human gene + missense/non-coding variant, integrate UniProt, Ensembl/ClinVar/gnomAD, AlphaFold 3D inspection, pLM scoring, and PubMed literature to produce an evidence-graded pathogenicity brief.
2. **Track B — Drug Target Validation Copilot:** Given a disease + candidate gene target, orchestrate literature, pathway/network centrality, 3D druggability/pockets, existing ChEMBL ligands, and safety/toxicity checks into a Target Dossier.
3. **Track C — Enzyme Engineering & Redesign Assistant:** Given an enzyme + engineering goal (thermostability or substrate shift), analyze conservation, active-site geometry, mutational fitness landscape, and propose a prioritized experimental library for Round 1 of DBTL.
4. **Track D — Literature-to-Model Hypothesis Builder:** Given a biological pathway/phenomenon, retrieve key kinetic parameters from literature, generate an executable Python ODE simulation, and verify qualitative behavior against published claims.

### Capstone Deliverables & Evaluation Rubric (100 Points)
| Criterion | Weight | What Is Verified |
| :--- | :---: | :--- |
| **1. Scientific & Biological Soundness** | 25% | Accurate biological reasoning, proper units/coordinates, realistic interpretation of confidence metrics. |
| **2. Grounded Tool Integration** | 25% | Clean typed schemas connecting at least 3 authoritative bio-APIs/compute tools with graceful error handling. |
| **3. Multi-Agent Orchestration & Trace Clarity** | 20% | Modular roles (Planner, Specialists, Critic, Synthesizer), typed state, clean inspectable execution logs. |
| **4. Anti-Hallucination & Verification Suite** | 20% | Passes automated benchmark (including unanswerable & adversarial queries) with ≥95% identifier/citation fidelity. |
| **5. Portfolio Presentation & Reproducibility** | 10% | Reproducible code/workflow export, interactive 3D/plot visuals, and concise executive scientific brief. |
