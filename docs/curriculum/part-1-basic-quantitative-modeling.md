# Part 1 (Basic): Quantitative Biology & Mechanistic Modeling

**Weeks 1–5 | Level: Beginner to Foundational | Agentic Tier: Level 1 (Socratic Bio-Tutor & Simulation Coach)**

---

## Part 1 Overview

Part 1 builds the core intellectual bridge between **descriptive biology** and **computational biology**. Instead of jumping prematurely into black-box deep learning, learners first discover *why* cells, enzymes, genes, and populations can be represented mathematically—and how to simulate them in Python.

**Prerequisites:** Basic molecular biology (DNA → RNA → Protein) + basic Python variables/loops (or the built-in 2-hour *Python for Biologists* primer).

**Core Tools Used:** Browser Python (`Pyodide`), `NumPy`, `SciPy`, `Pandas`, `NetworkX`, `Biopython`, interactive ODE/graph playgrounds, and the **Level-1 Socratic Bio-Tutor**.

---

## Module 1 (Week 1): Computational Thinking in Biology & Biological Data

### Learning Objectives
- Distinguish between **Biotechnology** (wet-lab manipulation), **Bioinformatics** (data processing & querying), and **Computational Biology** (modeling, prediction, and design).
- Represent biological sequences (DNA, RNA, proteins) computationally and compute biologically meaningful properties.
- Translate a qualitative biological hypothesis into a quantitative testable question.

### Lesson Breakdown
1. **1.1 What Is a Biological Model?** — Reductionism vs. emergence; why all models are approximations yet indispensable in modern biology.
2. **1.2 The Central Dogma as an Information Pipeline** — Representing sequences, reading frames (ORFs), start/stop codons, GC content, and translation tables in Python.
3. **1.3 Real Biological Formats in Practice** — Parsing `FASTA` and tabular assay metadata cleanly using Python and `Biopython`.
4. **1.4 Working with the Socratic Bio-Tutor** — How to ask structured scientific questions, provide biological context to an AI assistant, and verify code outputs against biological sanity checks.

### Interactive Lab 1: *ORF Finder & Codon Bias Explorer*
- **Scenario:** Learners receive real bacterial and human gene sequences (`FASTA`).
- **Task:** Write Python functions to transcribe, translate across all 6 reading frames, identify the longest open reading frame (ORF), and compare codon usage bias between *E. coli* and *Homo sapiens*.
- **Agentic Flow:** The **Socratic Bio-Tutor** watches the learner's code. If they forget reverse-complement frames (frames -1, -2, -3), the tutor hints by asking *"Does RNA polymerase only read one strand of double-stranded DNA?"* rather than giving the solution code.
- **Verification Check:** Automated biological assertions test edge cases (ambiguous nucleotides `N`, multiple start codons, missing stop codons).

---

## Module 2 (Week 2): Dynamical Systems — Enzyme Kinetics & Population Biology

### Learning Objectives
- Understand Ordinary Differential Equations (ODEs) intuitively as *"rates of change = production − consumption."*
- Model and simulate Michaelis–Menten enzyme kinetics and competitive/non-competitive inhibition.
- Simulate microbial growth (exponential vs. logistic) and predator–prey / epidemic dynamics (Lotka–Volterra, SIR).

### Lesson Breakdown
1. **2.1 Thinking in Rates of Change (Visual Calculus for Biologists)** — Discrete time-stepping (Euler method) vs. numerical ODE solvers (`scipy.integrate.solve_ivp`).
2. **2.2 Enzyme Kinetics (Michaelis–Menten)** — Deriving intuition for $V_{\max}$ and $K_m$:
   $$v = \frac{V_{\max}[S]}{K_m + [S]}$$
   How enzyme affinity and saturation control cellular metabolism.
3. **2.3 Drug Inhibition Kinetics** — How competitive inhibitors shift apparent $K_m$ while non-competitive inhibitors lower $V_{\max}$—the foundation of quantitative pharmacology.
4. **2.4 Population & Ecosystem Dynamics** — Carrying capacity in bacterial bioreactors (logistic growth), phage–bacteria oscillations (Lotka–Volterra), and infectious disease spread (SIR model).

### Interactive Lab 2: *Interactive ODE Parameter Playground*
- **UI Component:** Live Plotly curve workbench with sliders for $[E]_0$, $K_m$, $V_{\max}$, and inhibitor concentration $[I]$.
- **Challenge ("Predict Before You Slide"):** Before unlocking a slider, the platform asks the learner to predict whether doubling $K_m$ increases or decreases reaction velocity at low substrate concentration.
- **Coding Task:** Fit Michaelis–Menten parameters $(V_{\max}, K_m)$ to noisy experimental absorbance data using `scipy.optimize.curve_fit` and classify an unknown drug as a competitive or non-competitive inhibitor.
- **Agentic Flow:** The **Simulation Coach Agent** inspects the fitted residuals and asks the learner to justify their inhibition classification biologically.

---

## Module 3 (Week 3): Gene Regulatory Circuits & Feedback Loops

### Learning Objectives
- Model transcription and translation as coupled differential equations.
- Understand cooperativity and sigmoidal switching via **Hill functions**.
- Simulate canonical synthetic biology motifs: negative autoregulation, the **genetic toggle switch** (bistability/memory), and the **repressilator** (biological clock).

### Lesson Breakdown
1. **3.1 Modeling Gene Expression** — Production rate ($\alpha$) and dilution/degradation rate ($\beta$): reaching steady state $[P]^* = \alpha / \beta$.
2. **3.2 Hill Functions & Transcriptional Switches** — Activators vs. repressors, Hill coefficient $n$, and how cooperativity sharpens biological decision-making.
3. **3.3 Feedback Motifs** — Why negative feedback speeds up response time and reduces noise; why positive feedback creates cellular memory (cell fate commitment).
4. **3.4 Oscillators & Cellular Clocks** — Understanding the classic Elowitz–Leibler 3-gene repressilator and phase-plane stability.

### Interactive Lab 3: *"Break the Cell" — Synthetic Gene Circuit Simulator*
- **Scenario:** Learners are given a broken genetic toggle switch that fails to hold memory and a repressilator whose oscillations die out.
- **Task:** Modify the Hill coefficient $n$, promoter strengths, and protein degradation rates in Python + interactive simulator until the toggle switch exhibits true bistability (two distinct stable steady states) and the repressilator sustains clean oscillations.
- **Agentic Flow:** **Debugger Agent** detects parameter regimes (e.g., $n = 1$ cannot produce bistability in a simple toggle switch) and guides the learner through phase-plane nullclines.

---

## Module 4 (Week 4): Biological Networks, Graphs & Pathway Analysis

### Learning Objectives
- Represent protein–protein interactions (PPIs), gene regulatory networks, and metabolic pathways as mathematical graphs.
- Compute topological metrics (degree distribution, clustering coefficient, betweenness centrality, shortest paths).
- Connect network topology to biological robustness, lethality, and drug target selection.

### Lesson Breakdown
1. **4.1 Life as a Network** — Directed vs. undirected biological graphs; weighted edges (interaction confidence scores like STRING).
2. **4.2 Scale-Free Networks & Hubs** — Why biological networks tolerate random mutations well yet collapse when high-centrality "hub" proteins are knocked out (centrality–lethality hypothesis).
3. **4.3 Network Motifs & Functional Modules** — Feed-forward loops (FFLs), community detection, and protein complexes.
4. **4.4 Pathway Enrichment Intuition** — Mapping a list of altered genes to biological pathways (Gene Ontology / Reactome concepts) to move from gene lists to biological stories.

### Interactive Lab 4: *In-Silico Knockout & Hub Discovery Lab*
- **Dataset:** Curated yeast & human sub-network from public PPI data (STRING / BioGRID subset).
- **Task:** Load the network in `NetworkX`, plot the degree distribution, compute degree & betweenness centrality, simulate sequential random vs. targeted hub node knockouts, and measure giant-component fragmentation.
- **Agentic Flow:** The **Bio-Tutor Agent** challenges the learner: *"If a hub protein is essential for cancer cell survival, why might targeting it also cause severe toxicity in healthy cells?"*—introducing therapeutic index thinking.

---

## Module 5 (Week 5): Biological Statistics, Noise & Experimental Design

### Learning Objectives
- Understand why biological replicates, technical replicates, and batch effects make biological statistics uniquely challenging.
- Apply hypothesis testing, confidence intervals, and effect sizes properly.
- Prevent false discoveries in high-dimensional omics data using **Multiple Testing Correction** (Bonferroni vs. Benjamini–Hochberg FDR).

### Lesson Breakdown
1. **5.1 Sources of Biological & Technical Noise** — Intrinsic stochasticity in gene expression vs. experimental measurement noise.
2. **5.2 Distributions in Biology** — Normal, log-normal (fluorescence/expression), Poisson/Negative Binomial (sequencing counts).
3. **5.3 Statistical Power, P-Values & Effect Sizes** — Why $p < 0.05$ with a tiny fold-change is biologically meaningless; reading volcano plots properly.
4. **5.4 The Multiple Testing Trap** — Testing 20,000 genes at $\alpha = 0.05$ produces ~1,000 false positives by chance alone; how Benjamini–Hochberg FDR saves genomics.

### Interactive Lab 5: *The P-Hacking & Multiple-Testing Trap Simulator*
- **Task:** Learners run differential expression tests on a real + synthetic RNA-seq count matrix (including a hidden "null" dataset with zero true biological signal). They observe how naive p-values create convincing-looking fake hits, then implement Benjamini–Hochberg FDR correction and volcano-plot filtering to recover only true regulated genes.
- **Agentic Flow:** A **Statistical Critic Agent** reviews the learner's summary report and flags common errors (e.g., confusing statistical significance with biological effect size, ignoring sample size).

---

## Part 1 Capstone Milestone (End of Week 5)

**Mini-Project: *Modeling an Infectious Disease Outbreak & Drug Intervention***
- Learners combine **Module 2 (ODEs)**, **Module 4 (Contact/Interaction Graph)**, and **Module 5 (Noisy Observation Fitting)** to simulate a pathogen outbreak, fit transmission parameters from noisy synthetic surveillance data, and evaluate two intervention strategies.
- **Deliverable:** Executed notebook + parameter sensitivity plots + a 300-word scientific interpretation audited by the Socratic Bio-Tutor.
- **Unlocks:** Part 2 (Intermediate — Structural Biology, Bio-ML & Foundation Models).
