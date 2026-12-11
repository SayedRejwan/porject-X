export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export interface TrackSummary {
  id: string;
  title: string;
  subtitle: string;
  level: string;
  duration_weeks: number;
  status: string;
  accent: string;
  description: string;
  highlights: string[];
}

export interface ModuleItem {
  module_number: number;
  title: string;
  topics: string[];
  lab_title: string;
  status: "live_mvp" | "planned";
  interactive_route: string | null;
}

export interface CompBioPart {
  part_number: number;
  slug: string;
  level: string;
  weeks: string;
  title: string;
  agentic_tier: string;
  summary: string;
  modules: ModuleItem[];
}

export interface FlagshipLab {
  slug: string;
  part: number;
  level: string;
  module_label: string;
  title: string;
  route: string;
  description: string;
  skills: string[];
}

export interface ToolProvenance {
  source: string;
  url: string;
  retrieved_at: string;
  cache_hit: boolean;
  mode: string;
}

export interface ToolEnvelope {
  tool_name: string;
  status: "ok" | "not_found" | "error";
  provenance: ToolProvenance;
  data: Record<string, unknown>;
  error_message?: string | null;
}

export interface TutorResponse {
  agent_role: string;
  hint_level: number;
  reply: string;
  guiding_questions: string[];
  concept_tags: string[];
}

export async function checkApiHealth(): Promise<boolean> {
  try {
    const res = await fetch(`${API_BASE_URL}/health`, { cache: "no-store" });
    return res.ok;
  } catch {
    return false;
  }
}

export async function fetchCurriculumRoadmap(): Promise<{
  tracks: TrackSummary[];
  parts: CompBioPart[];
  flagship_labs: FlagshipLab[];
} | null> {
  try {
    const [tracksRes, roadmapRes] = await Promise.all([
      fetch(`${API_BASE_URL}/api/v1/curriculum/tracks`, { cache: "no-store" }),
      fetch(`${API_BASE_URL}/api/v1/curriculum/tracks/compbio-agentic-ai`, {
        cache: "no-store",
      }),
    ]);
    if (!tracksRes.ok || !roadmapRes.ok) return null;
    const tracksData = await tracksRes.json();
    const roadmapData = await roadmapRes.json();
    return {
      tracks: tracksData.tracks,
      parts: roadmapData.parts,
      flagship_labs: roadmapData.flagship_labs,
    };
  } catch {
    return null;
  }
}

export async function askSocraticTutor(payload: {
  lesson_id: string;
  message: string;
  hint_level: number;
  workspace_state: Record<string, unknown>;
}): Promise<TutorResponse> {
  try {
    const res = await fetch(`${API_BASE_URL}/api/v1/tutor/chat`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return await res.json();
  } catch {
    return {
      agent_role: "Socratic Bio-Tutor (Offline Mode)",
      hint_level: payload.hint_level,
      reply:
        "The FastAPI backend on localhost:8000 is not reachable right now. Start `services/api` with `uv run uvicorn app.main:app --reload` to enable live Socratic tutoring and real biological API lookups.",
      guiding_questions: [
        "While offline, try adjusting the interactive sliders and observing how curve shape changes!",
      ],
      concept_tags: ["Local Backend Needed"],
    };
  }
}

// Static fallback so the Course Hub renders richly even before starting the API server
export const FALLBACK_TRACKS: TrackSummary[] = [
  {
    id: "biotech",
    title: "Track 1: Biotechnology Foundations",
    subtitle: "Wet-Lab Intuition & How Biological Data Is Born",
    level: "Foundations",
    duration_weeks: 4,
    status: "planned",
    accent: "emerald",
    description:
      "Build clear mechanistic intuition for molecular biology, PCR/CRISPR, next-generation sequencing, and structural assays so you understand what biological data represents.",
    highlights: [
      "Central Dogma & Molecular Machinery",
      "PCR, Cloning & CRISPR-Cas9 Design",
      "Illumina/Nanopore Sequencing & Omics Noise",
      "Cryo-EM, X-Ray & Assay Readouts",
    ],
  },
  {
    id: "bioinformatics",
    title: "Track 2: Bioinformatics",
    subtitle: "Biological Databases, Formats & Reproducible Pipelines",
    level: "Core Data & Pipelines",
    duration_weeks: 6,
    status: "planned",
    accent: "sky",
    description:
      "Master FASTA/FASTQ/VCF/PDB formats, public biological databases (NCBI, UniProt, Ensembl), sequence alignment, RNA-seq, and reproducible pipelines.",
    highlights: [
      "Python/Linux Toolkit & Biological File Formats",
      "Pairwise Alignment, BLAST & MSA",
      "RNA-seq Quantification & Variant Calling",
      "Reproducible Workflow Orchestration",
    ],
  },
  {
    id: "compbio-agentic-ai",
    title: "Track 3: Computational Biology with Agentic AI",
    subtitle: "Modeling Living Systems, Bio-ML & Multi-Agent Discovery",
    level: "Basic -> Intermediate -> Advanced",
    duration_weeks: 15,
    status: "flagship_mvp",
    accent: "violet",
    description:
      "Flagship 3-part progression moving from mechanistic ODE modeling and 3D structural biophysics to biological foundation models and grounded multi-agent discovery workflows.",
    highlights: [
      "Part 1 (Basic): ODE Kinetics, Gene Circuits, Networks & Bio-Stats",
      "Part 2 (Intermediate): 3D Structures (AlphaFold), Bio-ML & Tool-Grounded AI",
      "Part 3 (Advanced): Generative Biology, Multi-Agent Flows & Scientific Critics",
    ],
  },
];

export const FALLBACK_FLAGSHIP_LABS: FlagshipLab[] = [
  {
    slug: "enzyme-kinetics-ode",
    part: 1,
    level: "Basic",
    module_label: "Part 1 • Modules 2 & 3",
    title: "Enzyme Kinetics & Synthetic Gene Circuit ODE Playground",
    route: "/learn/enzyme-kinetics-ode",
    description:
      "Explore Michaelis-Menten drug inhibition kinetics and bistable genetic toggle-switch ODEs with live parameter sliders, Predict-Before-You-Slide checks, and a Socratic Bio-Tutor.",
    skills: ["ODE Modeling", "Michaelis-Menten", "Hill Cooperativity", "Socratic AI"],
  },
  {
    slug: "structure-mutation-inspector",
    part: 2,
    level: "Intermediate",
    module_label: "Part 2 • Module 6",
    title: "3D Protein Structure & Missense Mutation Inspector",
    route: "/learn/structure-mutation-inspector",
    description:
      "Fetch live human proteins from UniProt and AlphaFold DB, inspect interactive 3D structures colored by pLDDT confidence, zoom to disease mutations (BRAF V600E, TP53 R175H, HBB E7V), and verify provenance.",
    skills: ["3Dmol.js", "UniProt API", "AlphaFold pLDDT", "Variant Mapping"],
  },
  {
    slug: "agentic-target-flow",
    part: 3,
    level: "Advanced",
    module_label: "Part 3 • Modules 10, 12 & 13",
    title: "Agentic Bio-Discovery Flow Studio",
    route: "/studio",
    description:
      "Run a live 6-stage multi-agent biological research pipeline hitting real UniProt, AlphaFold DB, EuropePMC, and ChEMBL APIs—with live node animation, streaming tool traces, and a Scientific Critic.",
    skills: ["Multi-Agent DAG", "Tool Grounding", "SSE Traces", "Scientific Critic"],
  },
];

export const FALLBACK_PARTS: CompBioPart[] = [
  {
    part_number: 1,
    slug: "part-1-basic",
    level: "Basic",
    weeks: "Weeks 1-5",
    title: "Quantitative Biology & Mechanistic Modeling",
    agentic_tier: "Level 1: Socratic Bio-Tutor & Simulation Coach",
    summary:
      "Translate qualitative biology into mathematical equations, dynamical systems, biological networks, and rigorous statistics.",
    modules: [
      { module_number: 1, title: "Computational Thinking in Biology & Bio-Data", topics: ["Central Dogma", "ORFs & Codon Bias", "Biopython"], lab_title: "ORF Finder & Codon Bias Explorer", status: "planned", interactive_route: null },
      { module_number: 2, title: "Dynamical Systems — Enzyme Kinetics & Cell Growth", topics: ["Michaelis-Menten ODEs", "Drug Inhibition", "Curve Fitting"], lab_title: "Interactive ODE Playground", status: "live_mvp", interactive_route: "/learn/enzyme-kinetics-ode" },
      { module_number: 3, title: "Gene Regulatory Circuits & Feedback Loops", topics: ["Hill Functions", "Genetic Toggle Switch", "Repressilator"], lab_title: "Synthetic Gene Circuit Simulator", status: "live_mvp", interactive_route: "/learn/enzyme-kinetics-ode?tab=toggle" },
      { module_number: 4, title: "Biological Networks, Graphs & Pathway Analysis", topics: ["PPI Networks", "Hub Lethality", "Pathway Enrichment"], lab_title: "In-Silico Knockout Lab", status: "planned", interactive_route: null },
      { module_number: 5, title: "Biological Statistics, Noise & Experimental Design", topics: ["Omics Noise", "Statistical Power", "Benjamini-Hochberg FDR"], lab_title: "Multiple-Testing Trap Simulator", status: "planned", interactive_route: null },
    ],
  },
  {
    part_number: 2,
    slug: "part-2-intermediate",
    level: "Intermediate",
    weeks: "Weeks 6-10",
    title: "3D Structural Biology, Bio-ML & Tool-Grounded AI",
    agentic_tier: "Level 2: Tool-Augmented & Database-Grounded Bio-Agents",
    summary:
      "Analyze real 3D macromolecular structures, train leakage-free Bio-ML models, explore protein language models, and ground LLMs in live bio-APIs.",
    modules: [
      { module_number: 6, title: "3D Structural Biology, PDB & AlphaFold Analysis", topics: ["PDB/mmCIF", "pLDDT & PAE", "Mutation Mapping"], lab_title: "3D Protein & Mutation Inspector", status: "live_mvp", interactive_route: "/learn/structure-mutation-inspector" },
      { module_number: 7, title: "Machine Learning for Biology (Leakage-Free Splits)", topics: ["Homology Leakage", "scRNA-seq UMAP", "GroupKFold"], lab_title: "The Leakage Detective Lab", status: "planned", interactive_route: null },
      { module_number: 8, title: "Cheminformatics & Molecular Property Prediction", topics: ["SMILES & Fingerprints", "RDKit / PAINS", "QSAR Scaffold Splits"], lab_title: "Drug-Likeness & QSAR Workbench", status: "planned", interactive_route: null },
      { module_number: 9, title: "Biological Foundation Models (Protein & DNA LMs)", topics: ["ESM-2 Embeddings", "Zero-Shot delta-LLR", "DNA Regulatory AI"], lab_title: "Mutation Fitness Landscape Explorer", status: "planned", interactive_route: null },
      { module_number: 10, title: "Connecting LLMs to Biology — Tool Calling & Bio-APIs", topics: ["Hallucination Taxonomy", "MCP Contracts", "Live Bio-APIs"], lab_title: "Tool-Grounded Bio-Assistant", status: "live_mvp", interactive_route: "/studio" },
    ],
  },
  {
    part_number: 3,
    slug: "part-3-advanced",
    level: "Advanced",
    weeks: "Weeks 11-15",
    title: "Generative Biology & Multi-Agent Discovery Flows",
    agentic_tier: "Level 3: Multi-Agent Orchestration, Critics & Bio-Research Agents",
    summary:
      "Design proteins and molecules with generative pipelines, orchestrate multi-agent research teams, enforce scientific critics, and close the wet-lab loop.",
    modules: [
      { module_number: 11, title: "Generative Biology — Designing Proteins & Molecules", topics: ["Diffusion & Inverse Folding", "scRMSD / ipTM", "ADMET Triage"], lab_title: "In-Silico Candidate Triage Funnel", status: "planned", interactive_route: null },
      { module_number: 12, title: "Multi-Agent Bio-Discovery Architecture", topics: ["Planner -> Specialists", "Typed BioWorkflowState", "Provenance"], lab_title: "Multi-Agent Target Validation Studio", status: "live_mvp", interactive_route: "/studio" },
      { module_number: 13, title: "Scientific Critics, Verification & Anti-Hallucination", topics: ["Accession Audits", "Unit & Offset Checks", "Critic Loops"], lab_title: "Hallucination Sabotage Challenge", status: "live_mvp", interactive_route: "/studio?preset=adversarial_fake" },
      { module_number: 14, title: "Lab-in-the-Loop, Active Learning & Biosecurity", topics: ["DBTL Cycles", "Bayesian Optimization", "Biosecurity"], lab_title: "Virtual Wet-Lab Budget Optimizer", status: "planned", interactive_route: null },
      { module_number: 15, title: "Capstone — Build, Benchmark & Defend a Bio-Research Agent", topics: ["Target/Variant Dossier", "Trace Benchmarking", "Portfolio"], lab_title: "Capstone Bio-Research Agent", status: "planned", interactive_route: null },
    ],
  },
];
