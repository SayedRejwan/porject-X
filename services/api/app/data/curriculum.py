from __future__ import annotations

from typing import Any

TRACKS: list[dict[str, Any]] = [
    {
        "id": "biotech",
        "title": "Track 1: Biotechnology Foundations",
        "subtitle": "Wet-Lab Intuition & How Biological Data Is Born",
        "level": "Foundations",
        "duration_weeks": 4,
        "status": "planned",
        "accent": "emerald",
        "description": (
            "Build clear mechanistic intuition for molecular biology, PCR/CRISPR, "
            "next-generation sequencing, and structural assays so you understand "
            "what biological data represents and where experimental noise originates."
        ),
        "highlights": [
            "Central Dogma & Molecular Machinery",
            "PCR, Cloning & CRISPR-Cas9 Design",
            "Illumina/Nanopore Sequencing & Omics Noise",
            "Cryo-EM, X-Ray & Assay Readouts",
        ],
    },
    {
        "id": "bioinformatics",
        "title": "Track 2: Bioinformatics",
        "subtitle": "Biological Databases, Formats & Reproducible Pipelines",
        "level": "Core Data & Pipelines",
        "duration_weeks": 6,
        "status": "planned",
        "accent": "sky",
        "description": (
            "Master FASTA/FASTQ/VCF/PDB formats, public biological databases "
            "(NCBI, UniProt, Ensembl), sequence alignment, RNA-seq differential "
            "expression, and reproducible computational workflows."
        ),
        "highlights": [
            "Python/Linux Toolkit & Biological File Formats",
            "Pairwise Alignment, BLAST & Multiple Sequence Alignment",
            "RNA-seq Quantification & Variant Calling",
            "Reproducible Workflow Orchestration",
        ],
    },
    {
        "id": "compbio-agentic-ai",
        "title": "Track 3: Computational Biology with Agentic AI",
        "subtitle": "Modeling Living Systems, Bio-ML & Multi-Agent Discovery",
        "level": "Basic -> Intermediate -> Advanced",
        "duration_weeks": 15,
        "status": "flagship_mvp",
        "accent": "violet",
        "description": (
            "Flagship 3-part progression moving from mechanistic ODE modeling "
            "and 3D structural biophysics to biological foundation models and "
            "grounded multi-agent AI discovery workflows."
        ),
        "highlights": [
            "Part 1 (Basic): ODE Kinetics, Gene Circuits, Networks & Bio-Stats",
            "Part 2 (Intermediate): 3D Structures (AlphaFold), Bio-ML & Tool-Grounded AI",
            "Part 3 (Advanced): Generative Biology, Multi-Agent Flows & Scientific Critics",
        ],
    },
]

COMPBIO_PARTS: list[dict[str, Any]] = [
    {
        "part_number": 1,
        "slug": "part-1-basic",
        "level": "Basic",
        "weeks": "Weeks 1-5",
        "title": "Quantitative Biology & Mechanistic Modeling",
        "agentic_tier": "Level 1: Socratic Bio-Tutor & Simulation Coach",
        "summary": (
            "Translate qualitative biology into mathematical equations, dynamical "
            "systems, biological networks, and rigorous statistics."
        ),
        "modules": [
            {
                "module_number": 1,
                "title": "Computational Thinking in Biology & Bio-Data",
                "topics": ["Central Dogma as computation", "ORFs & codon bias", "Biopython & FASTA"],
                "lab_title": "ORF Finder & Codon Bias Explorer",
                "status": "planned",
                "interactive_route": None,
            },
            {
                "module_number": 2,
                "title": "Dynamical Systems — Enzyme Kinetics & Cell Growth",
                "topics": ["Michaelis-Menten ODEs", "Competitive vs non-competitive inhibition", "Toggle switch bistability"],
                "lab_title": "Interactive ODE & Gene Circuit Playground",
                "status": "live_mvp",
                "interactive_route": "/learn/enzyme-kinetics-ode",
            },
            {
                "module_number": 3,
                "title": "Gene Regulatory Circuits & Feedback Loops",
                "topics": ["Hill functions", "Genetic toggle switch", "Repressilator biological clock"],
                "lab_title": "Break the Cell — Synthetic Gene Circuit Simulator",
                "status": "live_mvp",
                "interactive_route": "/learn/enzyme-kinetics-ode?tab=toggle",
            },
            {
                "module_number": 4,
                "title": "Biological Networks, Graphs & Pathway Analysis",
                "topics": ["PPI networks (STRING)", "Scale-free hubs & centrality", "Pathway enrichment"],
                "lab_title": "In-Silico Knockout & Hub Discovery Lab",
                "status": "planned",
                "interactive_route": None,
            },
            {
                "module_number": 5,
                "title": "Biological Statistics, Noise & Experimental Design",
                "topics": ["Biological vs technical noise", "Power & effect sizes", "Benjamini-Hochberg FDR"],
                "lab_title": "The P-Hacking & Multiple-Testing Trap Simulator",
                "status": "planned",
                "interactive_route": None,
            },
        ],
    },
    {
        "part_number": 2,
        "slug": "part-2-intermediate",
        "level": "Intermediate",
        "weeks": "Weeks 6-10",
        "title": "3D Structural Biology, Bio-ML & Tool-Grounded AI",
        "agentic_tier": "Level 2: Tool-Augmented & Database-Grounded Bio-Agents",
        "summary": (
            "Analyze real 3D macromolecular structures, train leakage-free biological "
            "ML models, explore protein language models, and ground LLMs in live bio-APIs."
        ),
        "modules": [
            {
                "module_number": 6,
                "title": "3D Structural Biology, PDB & AlphaFold Analysis",
                "topics": ["PDB/mmCIF geometry", "pLDDT & PAE confidence", "Active-site mutation mapping"],
                "lab_title": "3D Protein & Missense Mutation Inspector",
                "status": "live_mvp",
                "interactive_route": "/learn/structure-mutation-inspector",
            },
            {
                "module_number": 7,
                "title": "Machine Learning for Biology (Leakage-Free Splits)",
                "topics": ["Sequence homology leakage", "Single-cell PCA/UMAP", "GroupKFold & PR-AUC"],
                "lab_title": "The Leakage Detective Lab",
                "status": "planned",
                "interactive_route": None,
            },
            {
                "module_number": 8,
                "title": "Cheminformatics & Molecular Property Prediction",
                "topics": ["SMILES & Morgan fingerprints", "RDKit Lipinski/PAINS alerts", "QSAR scaffold splits"],
                "lab_title": "Drug-Likeness & QSAR Workbench",
                "status": "planned",
                "interactive_route": None,
            },
            {
                "module_number": 9,
                "title": "Biological Foundation Models (Protein & DNA LMs)",
                "topics": ["ESM-2 sequence embeddings", "Zero-shot delta-LLR fitness", "Genomic regulatory AI"],
                "lab_title": "Zero-Shot Mutation Fitness Landscape Explorer",
                "status": "planned",
                "interactive_route": None,
            },
            {
                "module_number": 10,
                "title": "Connecting LLMs to Biology — Tool Calling & Bio-APIs",
                "topics": ["Bio hallucination taxonomy", "MCP tool contracts", "UniProt/PDB/PubMed/ChEMBL grounding"],
                "lab_title": "Build Your First Tool-Grounded Bio-Assistant",
                "status": "live_mvp",
                "interactive_route": "/studio",
            },
        ],
    },
    {
        "part_number": 3,
        "slug": "part-3-advanced",
        "level": "Advanced",
        "weeks": "Weeks 11-15",
        "title": "Generative Biology & Multi-Agent Discovery Flows",
        "agentic_tier": "Level 3: Multi-Agent Orchestration, Critics & Bio-Research Agents",
        "summary": (
            "Design proteins and small molecules with generative pipelines, orchestrate "
            "multi-agent research teams, enforce anti-hallucination critics, and close the wet-lab loop."
        ),
        "modules": [
            {
                "module_number": 11,
                "title": "Generative Biology — Designing Proteins & Molecules",
                "topics": ["Backbone diffusion & inverse folding", "scRMSD/ipTM triage", "Multi-objective ADMET filtering"],
                "lab_title": "In-Silico Candidate Triage Funnel",
                "status": "planned",
                "interactive_route": None,
            },
            {
                "module_number": 12,
                "title": "Multi-Agent Bio-Discovery Architecture",
                "topics": ["Planner -> Parallel Specialists", "Typed BioWorkflowState", "Provenance passing"],
                "lab_title": "Live Multi-Agent Target Validation Studio",
                "status": "live_mvp",
                "interactive_route": "/studio",
            },
            {
                "module_number": 13,
                "title": "Scientific Critics, Verification & Anti-Hallucination",
                "topics": ["Accession grounding audits", "Residue offset & unit checks", "Critic retry loops"],
                "lab_title": "Hallucination Sabotage & Auditor Challenge",
                "status": "live_mvp",
                "interactive_route": "/studio?preset=adversarial",
            },
            {
                "module_number": 14,
                "title": "Lab-in-the-Loop, Active Learning & Biosecurity",
                "topics": ["DBTL cycles", "Bayesian optimization (UCB/EI)", "Dual-use biosecurity guardrails"],
                "lab_title": "Virtual Wet-Lab Budget Optimizer",
                "status": "planned",
                "interactive_route": None,
            },
            {
                "module_number": 15,
                "title": "Capstone — Build, Benchmark & Defend a Bio-Research Agent",
                "topics": ["End-to-end target/variant/enzyme dossier", "Automated trace audit", "Portfolio defense"],
                "lab_title": "Capstone Multi-Agent Research Dossier",
                "status": "planned",
                "interactive_route": None,
            },
        ],
    },
]

FLAGSHIP_LABS: list[dict[str, Any]] = [
    {
        "slug": "enzyme-kinetics-ode",
        "part": 1,
        "level": "Basic",
        "module_label": "Part 1 • Modules 2 & 3",
        "title": "Enzyme Kinetics & Synthetic Gene Circuit ODE Playground",
        "route": "/learn/enzyme-kinetics-ode",
        "description": (
            "Explore Michaelis-Menten drug inhibition kinetics and bistable genetic "
            "toggle-switch ODEs with live parameter sliders, Predict-Before-You-Slide "
            "checks, and a Socratic Bio-Tutor."
        ),
        "skills": ["ODE Modeling", "Michaelis-Menten", "Hill Cooperativity", "Socratic AI"],
    },
    {
        "slug": "structure-mutation-inspector",
        "part": 2,
        "level": "Intermediate",
        "module_label": "Part 2 • Module 6",
        "title": "3D Protein Structure & Missense Mutation Inspector",
        "route": "/learn/structure-mutation-inspector",
        "description": (
            "Fetch live human proteins from UniProt and AlphaFold DB, inspect interactive "
            "3D structures colored by pLDDT confidence, zoom to disease mutations (BRAF V600E, "
            "TP53 R175H, HBB E6V), and verify structural provenance."
        ),
        "skills": ["3Dmol.js", "UniProt API", "AlphaFold pLDDT", "Variant Mapping"],
    },
    {
        "slug": "agentic-target-flow",
        "part": 3,
        "level": "Advanced",
        "module_label": "Part 3 • Modules 10, 12 & 13",
        "title": "Agentic Bio-Discovery Flow Studio",
        "route": "/studio",
        "description": (
            "Run a live 6-stage multi-agent biological research pipeline hitting real "
            "UniProt, AlphaFold DB, EuropePMC, and ChEMBL APIs—complete with live node "
            "graph animation, streaming tool traces, and a Scientific Critic verifier."
        ),
        "skills": ["Multi-Agent DAG", "Tool Grounding", "SSE Traces", "Scientific Critic"],
    },
]
