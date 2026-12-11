# 02 — Master Course Plan: Introduction to Computational Biology with Agentic AI

## 1. Course Identity & Positioning

- **Course Title:** Introduction to Computational Biology with Agentic AI
- **Track:** Track 3 (Flagship Track of Project X)
- **Format:** 3-Part Progressive Course (**Part 1: Basic → Part 2: Intermediate → Part 3: Advanced**)
- **Total Duration:** 15 Weeks (self-paced: ~6–8 hours/week, ~100–120 total learning hours)
- **Prerequisites:**
  - *Biology:* Basic understanding of DNA, RNA, proteins, and genes (or completion of Project X Track 1 Essentials).
  - *Computing:* Basic Python syntax (variables, loops, functions) or completion of the built-in 2-hour *Python for Biologists* primer.
  - *Math:* High-school algebra & basic probability (calculus and linear algebra concepts are taught visually and computationally).

---

## 2. Learning Outcomes (What Graduates Can Actually Do)

By the end of this 3-part course, learners will be able to:
1. **Model Living Systems Mathematically:** Formulate and simulate biochemical kinetics, gene regulatory circuits, and biological networks in Python.
2. **Analyze 3D Macromolecular Structures:** Inspect protein structures, confidence metrics (pLDDT/PAE), active sites, and mutation impacts using PDB and AlphaFold data.
3. **Build Scientifically Valid Bio-ML Models:** Train predictive models on sequences, small molecules, and omics data while preventing biological data leakage (homology/scaffold splitting).
4. **Use Biological Foundation Models:** Extract embeddings and run zero-shot predictions using Protein Language Models (pLMs) and genomic models.
5. **Connect AI with Biology Safely & Rigorously:** Build tool-grounded AI agents connected to real biological databases (UniProt, PDB, AlphaFold DB, PubMed, ChEMBL, RDKit) using structured tool calling / MCP patterns.
6. **Architect & Audit Multi-Agent Discovery Workflows:** Design, execute, and verify a multi-agent biological research pipeline with automated scientific critic guardrails.

---

## 3. Three-Part Course Architecture at a Glance

```mermaid
flowchart TB
    subgraph P1["PART 1: BASIC (Weeks 1–5) — Quantitative Biology & Mechanistic Modeling"]
        M1["M1: Computational Thinking in Biology & Bio-Data"]
        M2["M2: Dynamical Systems — Enzyme Kinetics & Cell Growth"]
        M3["M3: Gene Regulatory Circuits & Feedback Loops"]
        M4["M4: Biological Networks, Graphs & Pathway Analysis"]
        M5["M5: Biological Statistics, Noise & Experimental Design"]
    end

    subgraph P2["PART 2: INTERMEDIATE (Weeks 6–10) — Structure, Bio-ML & Tool-Grounded AI"]
        M6["M6: 3D Structural Biology, PDB & AlphaFold Analysis"]
        M7["M7: Machine Learning for Biology (Leakage-Free Splits)"]
        M8["M8: Cheminformatics & Molecular Property Prediction"]
        M9["M9: Biological Foundation Models (Protein & DNA LMs)"]
        M10["M10: Connecting LLMs to Biology — Tool Calling & Bio-APIs"]
    end

    subgraph P3["PART 3: ADVANCED (Weeks 11–15) — Generative Biology & Multi-Agent Systems"]
        M11["M11: Generative Biology — Protein & Molecule Design"]
        M12["M12: Multi-Agent Bio-Discovery Architecture"]
        M13["M13: Scientific Critics, Verification & Anti-Hallucination"]
        M14["M14: Lab-in-the-Loop, Active Learning & Biosecurity"]
        M15["M15: Capstone — Build & Audit a Bio-Research Agent"]
    end

    P1 --> P2 --> P3
```

---

## 4. Master Syllabus Matrix

| Part | Module | Core Biology & Computation | Interactive Lab / Workbench | Agentic AI Integration | Detailed Spec |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Part 1 (Basic)** | **M1** | Central Dogma as computation, sequences, Python scientific stack (`NumPy`, `SciPy`, `Biopython`) | Sequence-to-ORF & Codon Bias Explorer | **Level 1:** Socratic Bio-Tutor introduces hypothesis-to-code translation | [Part 1](curriculum/part-1-basic-quantitative-modeling.md) |
| **Part 1 (Basic)** | **M2** | ODEs in biology, Michaelis–Menten enzyme kinetics, logistic & Lotka–Volterra dynamics | Interactive ODE Parameter Playground | Tutor asks learners to predict curve shifts before moving sliders | [Part 1](curriculum/part-1-basic-quantitative-modeling.md) |
| **Part 1 (Basic)** | **M3** | Transcription/translation ODEs, Hill functions, genetic toggle switch, repressilator | Synthetic Gene Circuit Simulator ("Break the Cell") | Debugger Agent helps diagnose unstable parameter regimes | [Part 1](curriculum/part-1-basic-quantitative-modeling.md) |
| **Part 1 (Basic)** | **M4** | PPI networks, metabolic graphs, degree/betweenness centrality, pathway enrichment | Interactive Network Hub & Knockout Simulator | Tutor explains biological resilience vs. lethality of hub knockouts | [Part 1](curriculum/part-1-basic-quantitative-modeling.md) |
| **Part 1 (Basic)** | **M5** | Biological variance, distributions, hypothesis testing, FDR correction, power analysis | Noisy Assay & Multiple-Testing Simulator | Critic Agent spots p-hacking and underpowered sample sizes | [Part 1](curriculum/part-1-basic-quantitative-modeling.md) |
| **Part 2 (Interm.)** | **M6** | 3D protein geometry, PDB/mmCIF, AlphaFold pLDDT/PAE, active sites, binding pockets | Embedded `Mol*` 3D Structure & Mutation Inspector | **Level 2:** Structure Explainer Agent annotates domains & pockets | [Part 2](curriculum/part-2-intermediate-structure-and-bio-ml.md) |
| **Part 2 (Interm.)** | **M7** | Supervised/unsupervised Bio-ML, dimensionality reduction (PCA/UMAP), homology-cluster splitting | Single-Cell Clustering & Leakage Detector Lab | Reviewer Agent audits train/test split for sequence homology leakage | [Part 2](curriculum/part-2-intermediate-structure-and-bio-ml.md) |
| **Part 2 (Interm.)** | **M8** | SMILES, Morgan fingerprints, RDKit descriptors, Lipinski/CNS rules, QSAR & activity cliffs | Molecular Descriptor & Drug-Likeness Workbench | Agent translates medicinal chemistry alerts into structural edits | [Part 2](curriculum/part-2-intermediate-structure-and-bio-ml.md) |
| **Part 2 (Interm.)** | **M9** | Sequence embeddings, Protein Language Models (ESM-style), zero-shot variant scoring, DNA regulatory models | Zero-Shot Mutation Fitness Landscape Explorer | Agent compares pLM mutation scores against evolutionary conservation | [Part 2](curriculum/part-2-intermediate-structure-and-bio-ml.md) |
| **Part 2 (Interm.)** | **M10** | Function calling & MCP for biology; live API grounding (UniProt, PDB, AlphaFold, PubMed, ChEMBL) | Build Your First Tool-Grounded Bio-Assistant | Students wire structured Bio-Tools to eliminate LLM hallucinations | [Part 2](curriculum/part-2-intermediate-structure-and-bio-ml.md) |
| **Part 3 (Adv.)** | **M11** | Generative protein design (diffusion + inverse folding), *de novo* ligand generation, structural validation | Guided Protein Design Evaluation Pipeline | **Level 3:** Design-Filter Agent ranks candidates by pLDDT/RMSD/solubility | [Part 3](curriculum/part-3-advanced-generative-and-agentic-bio.md) |
| **Part 3 (Adv.)** | **M12** | Multi-agent orchestration (Planner, Literature, Sequence/Structure, Target/Chem, Synthesizer) | Visual Agentic Flow Studio (Node Graph + Code) | Students build a 4-agent target investigation workflow | [Part 3](curriculum/part-3-advanced-generative-and-agentic-bio.md) |
| **Part 3 (Adv.)** | **M13** | Scientific Critic Agents, citation/accession verification, unit/consistency checks, benchmark evaluation | Hallucination Injection & Auditor Lab | Students build a Critic Agent that catches planted biological errors | [Part 3](curriculum/part-3-advanced-generative-and-agentic-bio.md) |
| **Part 3 (Adv.)** | **M14** | Active learning / Bayesian optimization, closed-loop wet-lab integration, bioethics & dual-use biosecurity | Virtual Wet-Lab Budget Optimizer (Active Learning) | Policy & Safety Gatekeeper Agent screens workflows for biosecurity | [Part 3](curriculum/part-3-advanced-generative-and-agentic-bio.md) |
| **Part 3 (Adv.)** | **M15** | End-to-end Capstone Project: design, run, benchmark, and defend a real Bio-Research Agent | Full Capstone Execution & Trace Audit | Complete multi-agent system + grounded scientific dossier | [Part 3](curriculum/part-3-advanced-generative-and-agentic-bio.md) |

---

## 5. Progression of "Agentic AI Literacy" Across the 3 Parts

A unique hallmark of this course is how the learner's relationship with AI evolves across the three parts:

| Course Part | Learner's Role with AI | Agentic Capability Taught | Biological Risk Addressed |
| :--- | :--- | :--- | :--- |
| **Part 1 — Basic** | **AI Consumer / Co-Learner** | Prompting with biological context; using Socratic AI tutors to debug equations & Python models | Passive copy-pasting without understanding underlying dynamics |
| **Part 2 — Intermediate** | **AI Integrator (Tool Builder)** | Connecting LLMs to deterministic biological databases & compute tools (JSON schemas / MCP) | Hallucinated gene sequences, fake PDB IDs, fabricated PubMed citations |
| **Part 3 — Advanced** | **AI Systems Architect** | Orchestrating multi-agent scientific pipelines with verification critics, uncertainty tracking, and safety gates | Silent compounding errors across multi-step scientific reasoning |

---

## 6. Assessment & Portfolio Philosophy

No rote memorization exams. Learners earn mastery badges and a **Verified Bio-Computation Portfolio** through four artifact types:
1. **Simulation Mastery Checks (Part 1):** Automated assertions on ODE trajectories, steady states, network metrics, and statistical conclusions.
2. **Model Audit Reports (Part 2):** Notebooks + automated checks confirming leakage-free splits, valid structural annotations, and tool-grounded API queries.
3. **Agentic Trace Benchmarks (Part 3):** Learners submit an agent workflow that is evaluated against a hidden test suite of biological questions (scored on factual accuracy, provenance completeness, hallucination rejection, and cost/latency efficiency).
4. **Capstone Dossier (Week 15):** A publishable-quality interactive report (Markdown + 3D visualizations + reproducible code + full agent execution trace) investigating a real biological problem.
