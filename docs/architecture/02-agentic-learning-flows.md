# Architecture 02 — Agentic Learning Flows & Multi-Agent Bio-Workflows

Project X features **two distinct but interconnected agentic systems**:
1. **Pedagogical Agentic Flows** — Agents that help the learner *learn* (built into every lesson from Part 1 to Part 3).
2. **Scientific Bio-Agent Flows** — Agents that learners *configure, build, run, and audit* to solve biological problems (Parts 2 & 3).

---

## 1. Pedagogical Agentic Flows (The Learning Side)

Instead of a generic chatbot bolted onto the side of a webpage, Project X's tutoring system is **context-aware** and **role-specialized**. It receives structured live telemetry from the learner's workspace (`lesson_id`, `current_code`, `last_error`, `simulation_parameters`, `auto_grader_failures`, `selected_pdb_residue`).

```mermaid
flowchart LR
    WS["Learner Workspace State<br/>(Code, Plots, Sliders, 3D View, Grader Output)"]
    Router["Pedagogical Router"]
    A1["Socratic Bio-Tutor<br/>(Conceptual Hints, Never Dumps Answers)"]
    A2["Code & Math Debugger<br/>(Diagnoses Python/ODE/RDKit Bugs)"]
    A3["Scientific Reviewer<br/>(Audits Methodology, Splits & Conclusions)"]

    WS --> Router
    Router -->|Conceptual question / stuck| A1
    Router -->|Runtime error / wrong trajectory| A2
    Router -->|Lab submission / report review| A3
    A1 --> UI["Sidecar Chat + Inline Highlights"]
    A2 --> UI
    A3 --> UI
```

### Pedagogical Agent Modes
| Agent Role | Active In | System Behavior | Guardrail |
| :--- | :--- | :--- | :--- |
| **Socratic Bio-Tutor** | Parts 1–3 | Asks 1–2 guiding biological questions; connects math/code errors back to biological meaning. | Strictly forbidden from giving complete solution code until the learner passes 2 hint tiers or explicitly unlocks walkthrough mode. |
| **Simulation & Code Debugger** | Parts 1–3 | Reads Python tracebacks, ODE stiffness warnings, invalid SMILES, or matrix shape mismatches; points to the exact failing line and biological cause. | Never silently edits learner code without explaining *why*. |
| **Bio-ML & Stats Reviewer** | Parts 1–2 | Inspects notebook outputs for p-hacking, missing FDR correction, or homology/scaffold data leakage. | Outputs structured rubric feedback (`Pass / Needs Revision`) tied to specific cells. |
| **Capstone Trace Auditor** | Part 3 | Grades learner-built Bio-Agents by replaying their JSON execution traces against hidden ground-truth benchmarks. | Deterministic identifier checks + structured rubric scoring. |

---

## 2. Scientific Bio-Agent Flows (What Learners Build in Parts 2 & 3)

In Parts 2 and 3, learners move inside the **Agentic Flow Studio**—a visual node-graph + Python orchestration environment where they construct grounded biological discovery pipelines.

### Canonical Part 3 Multi-Agent Discovery Graph

```mermaid
flowchart TD
    Q["User / Research Query<br/>e.g. 'Assess BRAF V600E structural & therapeutic profile'"]
    Gate["0. Biosecurity & Scope Gatekeeper"]
    Plan["1. Planner Agent<br/>(Decomposes query into typed sub-tasks)"]

    subgraph Parallel["2. Parallel Specialist Bio-Agents (Tool-Grounded)"]
        Lit["Literature Agent<br/>(PubMed / EuropePMC)"]
        Struct["Sequence & Structure Agent<br/>(UniProt + PDB + AlphaFold DB)"]
        Chem["Target & Chem Agent<br/>(Open Targets + ChEMBL + RDKit)"]
    end

    State["3. Shared Typed Evidence Store<br/>(Verified Accessions, Metrics, Provenance URLs)"]
    Synth["4. Scientific Synthesizer Agent<br/>(Drafts structured dossier strictly from Evidence Store)"]
    Critic["5. Scientific Critic & Deterministic Verifier<br/>(Checks IDs, units, residue offsets, overclaiming)"]
    Human["6. Scientist-in-the-Loop Output<br/>(Interactive Dossier + 3D Mol* + Auditable Trace)"]

    Q --> Gate --> Plan
    Plan --> Lit
    Plan --> Struct
    Plan --> Chem
    Lit --> State
    Struct --> State
    Chem --> State
    State --> Synth --> Critic
    Critic -->|"Critical issue found (max 2 retries)"| Plan
    Critic -->|"All checks passed"| Human
```

---

## 3. Typed Shared State Schema (Passing Biology Cleanly Between Agents)

A key engineering lesson in Project X is that multi-agent biological pipelines should **never pass unstructured walls of text** as their primary memory. Instead, all agents read/write a typed **BioWorkflowState**:

```json
{
  "run_id": "run_2026_0042",
  "query": "Evaluate structural and druggability profile of human BRAF V600E.",
  "entities": {
    "gene_symbol": "BRAF",
    "uniprot_id": "P15056",
    "variant_hgvs": "p.Val600Glu",
    "organism_taxid": 9606
  },
  "evidence_items": [
    {
      "evidence_id": "ev_001",
      "agent": "structure_agent",
      "tool": "fetch_alphafold_metrics",
      "accession": "AF-P15056-F1",
      "claim": "Residue V600 resides in the kinase activation loop with pLDDT 84.2.",
      "metrics": { "residue": 600, "plddt": 84.2, "domain": "Protein kinase" },
      "provenance_url": "https://alphafold.ebi.ac.uk/entry/P15056",
      "verified": true
    }
  ],
  "critic_report": {
    "passed": true,
    "deterministic_checks": {
      "all_accessions_grounded": true,
      "smiles_valid": true,
      "residue_numbering_aligned": true
    },
    "warnings": [],
    "revision_count": 0
  },
  "final_dossier_markdown": "...",
  "trace_events": []
}
```

---

## 4. Execution Trace Streaming (Transparent Learning UX)

Every time a learner runs an agentic workflow, the backend streams real-time **Server-Sent Events (SSE)** to the frontend so learners watch the agent think, call biological tools, and self-correct live:

- `node_started` — Highlights active agent node in the React Flow canvas.
- `tool_called` — Shows exact tool name + validated JSON arguments (e.g., `fetch_uniprot_protein(accession="P15056")`).
- `tool_result` — Displays compact summary + expandable raw JSON + clickable external database link.
- `critic_finding` — Highlights any hallucination or unit mismatch caught by the Critic Agent in amber/red before showing the retry loop.
- `workflow_completed` — Renders the final scientific dossier alongside interactive `Mol*` 3D views and downloadable JSON trace logs.

---

## 5. Dual Execution Mode (Zero-Friction Onboarding + Real LLM Power)

To ensure learners and instructors can test the platform immediately—even before configuring paid API keys—the Agent Orchestrator supports **three pluggable provider modes**:
1. **Cloud LLM Mode (BYOK / Platform Key):** Gemini API, OpenAI API, or Anthropic API via a unified provider adapter.
2. **Local LLM Mode:** Local `Ollama` / OpenAI-compatible endpoint for privacy-focused universities or offline labs.
3. **Deterministic Demo / Replay Mode:** Pre-recorded, realistic multi-agent reasoning traces paired with **live public bio-API tool execution** so visitors can explore the entire Agentic Flow Studio at zero token cost.
