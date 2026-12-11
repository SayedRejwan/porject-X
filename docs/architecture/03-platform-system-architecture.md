# Architecture 03 — Whole Platform System Architecture

## 1. High-Level System Overview

Project X is designed as a modular, web-first full-stack application separating **interactive browser-side biological computing**, **Python-powered bio-APIs & agent orchestration**, and **structured curriculum/progress storage**.

```mermaid
flowchart TB
    subgraph Client["Frontend Web App (Next.js + TypeScript + Tailwind)"]
        CourseUI["Course Hub & Skill Graph"]
        Workbench["Split-Screen Bio-Workbench"]
        Pyodide["Pyodide (WASM Python + NumPy/SciPy)"]
        Viz["Bio-Visualizers (Mol* 3D, Plotly, React Flow)"]
        TutorUI["Socratic Bio-Tutor Panel (SSE Stream)"]
    end

    subgraph Backend["Backend API & Agent Engine (FastAPI — Python)"]
        AuthAPI["Auth, Progress & Grading Service"]
        BioGateway["Bio-Tool Gateway & MCP Registry<br/>(UniProt, PDB, AlphaFold, PubMed, ChEMBL, RDKit)"]
        AgentEngine["Agent Orchestrator (State Machine / LangGraph)<br/>+ Pedagogical Router + Scientific Critic"]
        LLM["LLM Adapter (Gemini / OpenAI / Ollama / Demo)"]
    end

    subgraph Data["Persistence & Caching"]
        PG["PostgreSQL (Users, Lessons, Submissions, Agent Flows, Traces)"]
        Cache["Redis / Local Cache (Bio-API Responses & Precomputed Embeddings)"]
        Storage["Object Storage / Static Assets (Datasets, Sample PDB/CIF, MDX Content)"]
    end

    Client <-->|"REST + SSE Streaming"| Backend
    AgentEngine --> LLM
    AgentEngine --> BioGateway
    BioGateway <--> Cache
    Backend <--> PG
    Backend <--> Storage
```

---

## 2. Technology Stack & Rationale

| Layer | Technology Choice | Why It Fits Project X |
| :--- | :--- | :--- |
| **Frontend Framework** | **Next.js (App Router, React 19, TypeScript)** | Fast routing, SSR for curriculum pages, clean client islands for heavy interactive bio-workbenches. |
| **Styling & UI** | **Tailwind CSS + shadcn/ui** | Rapid, clean scientific dashboard aesthetic with dark/light modes and accessible split panes. |
| **In-Browser Python** | **Pyodide (WebAssembly)** | Runs `NumPy`, `SciPy`, `Pandas`, `NetworkX`, `scikit-learn`, and `Biopython` locally in the browser—zero server sandbox security risk and zero compute cost for Part 1 & early Part 2 labs. |
| **3D Structure Viewer** | **`Mol*` (Molstar) / `3Dmol.js`** | Industry-standard interactive protein/ligand 3D rendering supporting PDB/mmCIF, pLDDT coloring, active-site highlighting, and distance measurements. |
| **Charts & Plots** | **Plotly.js** | Ideal for interactive ODE trajectories, volcano plots, UMAP embeddings, and mutational heatmaps. |
| **Visual Flow Studio** | **React Flow (`@xyflow/react`)** | Enables drag-and-drop node graphs for wiring multi-agent biological pipelines with live step highlighting. |
| **Code Editor** | **Monaco Editor** | Familiar VS Code-grade Python/JSON editing with syntax highlighting and inline error markers. |
| **Backend API** | **FastAPI (Python 3.11+)** | Native Python ecosystem for `RDKit`, `Biopython`, `Biotite`, scientific ML libraries, and async bio-API calls (`httpx`). |
| **Agent Orchestration** | **LangGraph (or lightweight typed Python StateGraph)** | Deterministic state transitions, parallel fan-out, conditional Critic retry loops, and native SSE trace streaming. |
| **Database** | **PostgreSQL (+ SQLAlchemy / Prisma)** | Relational integrity for courses, modules, lessons, learner progress, and JSONB columns for flexible agent workflows & execution traces. |
| **Caching** | **Redis (optional in dev; SQLite/in-memory fallback)** | Prevents hitting NCBI/UniProt/EBI rate limits and accelerates repeated classroom lookups. |

---

## 3. Core Database Schema (PostgreSQL)

```sql
-- 1. Users & Profiles
CREATE TABLE users (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email           TEXT UNIQUE NOT NULL,
    display_name    TEXT NOT NULL,
    background_role TEXT CHECK (background_role IN ('biology', 'cs_ai', 'bioinformatics', 'educator')),
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Curriculum Hierarchy (Tracks -> Parts -> Modules -> Lessons)
CREATE TABLE tracks (
    id          TEXT PRIMARY KEY, -- 'biotech', 'bioinformatics', 'compbio-agentic-ai'
    title       TEXT NOT NULL,
    description TEXT NOT NULL,
    sort_order  INT NOT NULL
);

CREATE TABLE lessons (
    id               TEXT PRIMARY KEY, -- e.g. 'compbio-p1-m2-l2'
    track_id         TEXT REFERENCES tracks(id),
    part_number      INT NOT NULL,     -- 1 (Basic), 2 (Intermediate), 3 (Advanced)
    module_number    INT NOT NULL,     -- 1..15
    slug             TEXT UNIQUE NOT NULL,
    title            TEXT NOT NULL,
    lab_type         TEXT NOT NULL,    -- 'ode_sim' | 'python_notebook' | 'mol3d' | 'agent_studio'
    content_path     TEXT NOT NULL,    -- path to MDX/JSON lesson bundle
    prerequisites    JSONB DEFAULT '[]'::jsonb
);

-- 3. Learner Progress & Lab Submissions
CREATE TABLE lesson_progress (
    user_id         UUID REFERENCES users(id),
    lesson_id       TEXT REFERENCES lessons(id),
    status          TEXT CHECK (status IN ('not_started', 'in_progress', 'completed')),
    best_score      NUMERIC(5,2),
    last_code       TEXT,
    completed_at    TIMESTAMPTZ,
    PRIMARY KEY (user_id, lesson_id)
);

CREATE TABLE lab_submissions (
    id               UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id          UUID REFERENCES users(id),
    lesson_id        TEXT REFERENCES lessons(id),
    submission_type  TEXT NOT NULL, -- 'code' | 'simulation' | 'agent_workflow' | 'capstone'
    payload          JSONB NOT NULL,
    grader_result    JSONB NOT NULL, -- { passed, score, assertion_details[] }
    created_at       TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Agentic Flow Studio Workflows & Auditable Runs
CREATE TABLE agent_workflows (
    id          UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    owner_id    UUID REFERENCES users(id),
    title       TEXT NOT NULL,
    description TEXT,
    graph_json  JSONB NOT NULL, -- React Flow nodes, edges, tool bindings, prompts
    is_template BOOLEAN DEFAULT FALSE,
    updated_at  TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE agent_runs (
    id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    workflow_id     UUID REFERENCES agent_workflows(id),
    user_id         UUID REFERENCES users(id),
    input_query     TEXT NOT NULL,
    status          TEXT CHECK (status IN ('running', 'completed', 'failed', 'blocked_safety')),
    evidence_store  JSONB DEFAULT '[]'::jsonb,
    critic_report   JSONB,
    trace_events    JSONB DEFAULT '[]'::jsonb,
    final_output    TEXT,
    created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Bio-API Cache (Polite Rate Limiting & Fast Replay)
CREATE TABLE bio_api_cache (
    cache_key   TEXT PRIMARY KEY, -- e.g. 'uniprot:P04637'
    source      TEXT NOT NULL,
    payload     JSONB NOT NULL,
    fetched_at  TIMESTAMPTZ DEFAULT NOW(),
    expires_at  TIMESTAMPTZ NOT NULL
);
```

---

## 4. Core REST & Streaming API Contract

| Endpoint | Method | Purpose |
| :--- | :---: | :--- |
| `/api/v1/curriculum/tracks` | `GET` | List all 3 tracks, parts, modules, and learner completion percentages. |
| `/api/v1/curriculum/lessons/{slug}` | `GET` | Fetch structured lesson content, interactive lab config, and starter code. |
| `/api/v1/labs/{lesson_id}/grade` | `POST` | Submit code/simulation/workflow output for deterministic biological auto-grading. |
| `/api/v1/tutor/chat` | `POST` (SSE) | Stream context-aware Socratic Bio-Tutor response given current workspace telemetry. |
| `/api/v1/bio-tools/catalog` | `GET` | List available grounded Bio-Tools (schemas, descriptions, rate-limit status). |
| `/api/v1/bio-tools/execute` | `POST` | Execute a single deterministic Bio-Tool (UniProt, PDB, AlphaFold, PubMed, ChEMBL, RDKit) with provenance envelope. |
| `/api/v1/agents/workflows` | `GET` / `POST` | Load starter templates or save learner-built multi-agent workflow graphs. |
| `/api/v1/agents/runs` | `POST` (SSE) | Execute a multi-agent workflow and stream `node_started`, `tool_called`, `tool_result`, `critic_finding`, and `workflow_completed` events. |
| `/api/v1/agents/runs/{run_id}/audit` | `POST` | Run automated benchmark/hallucination evaluation against a completed run trace. |

---

## 5. Security, Sandboxing & Scalability Considerations

1. **Client-Side Code Isolation:** Part 1 & Part 2 Python labs run inside WebAssembly (`Pyodide`) in a dedicated Web Worker—no arbitrary server code execution risk, and infinite loops can be cleanly terminated by restarting the worker.
2. **Backend Bio-Compute Safety:** Server-side bio-tools (`RDKit`, `Biopython`, public API calls) expose **strictly typed, parameterized functions**—never arbitrary shell execution.
3. **API Key Safety:** Users supplying their own LLM API key (BYOK) can either store it only in browser session memory (passed per request over HTTPS) or encrypted at rest if opted in; keys are never logged in `trace_events`.
4. **Deployment Path:**
   - *Local / Solo Dev:* `docker-compose` (Next.js + FastAPI + PostgreSQL).
   - *Production MVP:* Vercel / Cloudflare (Frontend) + Fly.io / Railway / Cloud Run (FastAPI Bio-Backend) + Managed PostgreSQL (Supabase/Neon) + Upstash Redis.
