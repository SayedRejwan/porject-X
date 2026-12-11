# 01 — Platform Vision & Three-Track Learning Ecosystem

## 1. Problem Statement & Opportunity

Students and researchers entering modern computational life sciences face a structural gap:
- **Biology & Biotech learners** understand cells, enzymes, and assays, but struggle to move from wet-lab intuition to mathematical modeling, Python, machine learning, and AI systems.
- **Computer Science & AI learners** know Python and deep learning, but treat DNA/proteins like generic strings—missing experimental noise, evolutionary homology leakage, structural biophysics, and biological ground truth.
- **Existing EdTech platforms** separate these disciplines into passive video playlists with multiple-choice quizzes, offering neither live bio-visualizers nor modern agentic AI workflows.

**Project X** bridges this gap by combining **interactive biological simulations**, **real public bioinformatics databases**, and **agentic AI workflows** into one cohesive learning environment.

---

## 2. The Three-Track Learning Ecosystem

Project X is structured around three complementary pillars. Learners can enter based on their background and follow a guided skill graph across all three tracks.

```mermaid
flowchart LR
    T1["Track 1: Biotechnology<br/>(Wet-Lab Intuition & Data Generation)"]
    T2["Track 2: Bioinformatics<br/>(Databases, Pipelines & Omics Analysis)"]
    T3["Track 3: Computational Biology + Agentic AI<br/>(Modeling, Bio-ML, Generative & Agentic Discovery)"]

    T1 --> T2
    T2 --> T3
    T1 -. "Biological Grounding & Wet-Lab Loop" .-> T3
```

### Track 1: Biotechnology Foundations (The "Why & How Data Is Born" Layer)
- **Core Objective:** Build clear mechanistic intuition for molecular biology and wet-lab technologies so learners know *what* biological data represents and *where* noise/artifacts originate.
- **Key Domains:**
  1. Central Dogma & Molecular Machinery (DNA, RNA, transcription, translation, post-translational modifications).
  2. Core Wet-Lab Techniques (PCR/qPCR, cloning, gel electrophoresis, ELISA, flow cytometry).
  3. Genome Editing & Synthetic Biology (CRISPR-Cas9/Cas12, base/prime editing, promoters, genetic circuits).
  4. High-Throughput Data Generation (Illumina & Nanopore sequencing, RNA-seq, single-cell RNA-seq, Cryo-EM/X-ray crystallography, mass spectrometry).
- **Signature Interactive Labs:** Virtual PCR primer/thermal-cycler simulator, CRISPR guide-RNA off-target explorer, sequencing read-quality artifact inspector.

### Track 2: Bioinformatics (The "Data, Databases & Pipelines" Layer)
- **Core Objective:** Equip learners with practical fluency in biological file formats, public databases, sequence/omics analysis, and reproducible computational pipelines.
- **Key Domains:**
  1. Computational Toolkit for Bio (Linux/CLI essentials, Git, Python/Biopython, Conda/uv, notebooks).
  2. Biological File Formats & Databases (`FASTA`, `FASTQ`, `SAM/BAM`, `VCF`, `GFF/GTF`, `PDB/mmCIF`; NCBI, UniProt, Ensembl, PDB, GEO).
  3. Sequence Analysis & Phylogenetics (Pairwise alignment, Needleman–Wunsch / Smith–Waterman, BLAST/MMseqs2, Multiple Sequence Alignment, conserved motifs, evolutionary trees).
  4. Omics & Variant Analysis (QC & trimming, alignment, differential expression in RNA-seq, variant calling & annotation, functional enrichment).
  5. Reproducible Workflows (Snakemake/Nextflow concepts, containerization, provenance logging).
- **Signature Interactive Labs:** Live sequence alignment scorer, FASTQ quality-filtering workbench, differential expression volcano-plot explorer.

### Track 3: Introduction to Computational Biology with Agentic AI (Flagship Track)
- **Core Objective:** Move from *analyzing* biological data to **modeling, simulating, predicting, and autonomously investigating living systems** using mathematical models, structural biophysics, machine learning, foundation models, and **Agentic AI**.
- **Structure:** 3 progressive parts (**Basic → Intermediate → Advanced**), detailed in [02-course-overview-compbio-agentic-ai.md](02-course-overview-compbio-agentic-ai.md) and `docs/curriculum/`.

---

## 3. Target Learner Personas & Adaptive Entry Paths

| Persona | Background | Pain Point | Recommended Entry Path |
| :--- | :--- | :--- | :--- |
| **A. Biotech / Life Science Student** | Strong wet-lab & molecular biology; minimal coding/math | Intimidated by Python, equations, ML, and AI APIs | Track 1 (fast-track) → Track 2 (Python + DBs) → Track 3 (Part 1 → 3) |
| **B. CS / AI / Data Science Learner** | Strong Python & ML; minimal biology | Doesn't understand biological constraints, assays, or homology leakage | Track 1 (essentials) → Track 2 (formats/DBs) → Track 3 (Part 1 → 3) |
| **C. Bioinformatician Upgrading to AI** | Knows pipelines & scripting; wants ML & Bio-Agents | Wants rigorous Bio-ML, foundation models, and agentic systems | Track 3 directly (diagnostic quiz → Part 1/2/3) |
| **D. Educator / Lab PI** | Teaching a university course or onboarding dry-lab trainees | Needs interactive sandboxes & auto-graded exercises | Curated Track 3 classroom modules + Capstone rubric |

---

## 4. Pedagogical Framework: The 5-Stage Learning Loop

Every lesson inside Project X follows a consistent **5-Stage Active Learning Loop** instead of passive lecturing:

```mermaid
flowchart TD
    S1["1. Biological Phenomenon<br/>(Real-world problem & intuition)"]
    S2["2. Interactive Exploration<br/>(Sliders, 3D structures, live plots)"]
    S3["3. Build & Code Lab<br/>(Python/Pyodide or Agent Flow Studio)"]
    S4["4. Agentic Socratic Review<br/>(AI Tutor diagnoses reasoning & edge cases)"]
    S5["5. Scientific Verification & Artifact<br/>(Auto-graded biological assertions → Portfolio)"]

    S1 --> S2 --> S3 --> S4 --> S5
```

1. **Hook with Real Biology:** Start with a tangible case (e.g., *Why does a single mutation in sickle-cell hemoglobin change protein behavior?* or *How do bacteria switch genes on/off like binary memory?*).
2. **Visual Manipulation Before Equations:** Let learners move sliders, rotate 3D binding sites, or inspect live traces *before* showing formal math or code.
3. **Hands-On Construction:** Learners write real Python snippets, tune models, query real APIs, or wire up multi-step agent graphs.
4. **Socratic Agentic Coaching:** The platform's AI Tutor reads the learner's current code, plot outputs, and errors—nudging them with conceptual questions rather than dumping answers.
5. **Scientific Verification:** Automated grading checks *biological validity* (e.g., conservation of mass, biologically plausible $K_m$/$V_{max}$, proper homology-aware ML split, verified UniProt/PDB IDs, zero hallucinated citations).

---

## 5. Key Differentiators of Project X

- **Zero-Setup Browser Dry-Lab:** Simulations, `Mol*` 3D molecular views, plots, and Python (`Pyodide`) execute cleanly in the browser.
- **Real Public Biology APIs, Not Toy Fake Data:** Learners work with live records from UniProt, RCSB PDB, AlphaFold DB, NCBI/PubMed, Ensembl, and ChEMBL.
- **Dual Agentic Architecture:** Learners both *learn with* pedagogical AI agents and *build* scientific Bio-Agents with verifiable tool traces.
- **Anti-Hallucination Scientific Culture:** Teaches the #1 skill in modern AI-for-Science—how to verify, audit, and ground AI reasoning against biological evidence.
