# Part 2 (Intermediate): 3D Structural Biology, Bio-ML & Tool-Grounded AI

**Weeks 6–10 | Level: Intermediate | Agentic Tier: Level 2 (Tool-Augmented & Database-Grounded Bio-Agents)**

---

## Part 2 Overview

Part 2 transitions learners from mechanistic equations to **data-driven biological modeling, 3D structural biophysics, and modern biological AI**. Crucially, Module 10 introduces the foundational shift for connecting AI with biology: moving from hallucination-prone chat prompts to **deterministic, tool-grounded AI agents** connected directly to live biological databases.

**Core Tools Used:** `Mol*` / `3Dmol.js` (3D viewers), `scikit-learn`, `RDKit`, `Biopython`, `PyTorch`/HuggingFace inference APIs (or precomputed ESM-2 embeddings for zero-GPU browser access), and live REST/MCP connectors to **UniProt, RCSB PDB, AlphaFold DB, PubMed, and ChEMBL**.

---

## Module 6 (Week 6): 3D Structural Biology, PDB & AlphaFold Analysis

### Learning Objectives
- Connect primary amino acid sequence to 3D protein folding, domains, motifs, and catalytic/binding sites.
- Navigate and parse `PDB` and `mmCIF` structure files programmatically.
- Critically interpret AI-predicted structures (AlphaFold DB) using **pLDDT** (local confidence) and **PAE** (Predicted Aligned Error / inter-domain confidence).

### Lesson Breakdown
1. **6.1 Sequence to Structure to Function** — Peptide bonds, Ramachandran plots, $\alpha$-helices, $\beta$-sheets, intrinsically disordered regions (IDRs), and active-site geometry.
2. **6.2 Experimental vs. Predicted Structures** — X-ray crystallography, Cryo-EM, NMR resolution vs. AlphaFold predictions; when to trust each.
3. **6.3 Reading Confidence Metrics Like a Structural Biologist** — Why low pLDDT (< 50) often indicates true intrinsic disorder rather than model failure; reading PAE matrices to distinguish rigid domains from flexible linkers.
4. **6.4 Mapping Mutations onto 3D Space** — Computing residue-to-ligand and residue-to-active-site Euclidean distances; distinguishing buried core-destabilizing mutations from benign surface substitutions.

### Interactive Lab 6: *3D Protein Structure & Missense Mutation Inspector*
- **UI Component:** Embedded **`Mol*` 3D Molecular Viewer** side-by-side with Python scripting.
- **Scenario:** Investigate a real human enzyme (e.g., *TP53* DNA-binding domain or *GCK* / *BRAF* kinase) with 3 patient missense variants (1 pathogenic catalytic-site hit, 1 buried core destabilizer, 1 benign surface variant).
- **Task:** Fetch the UniProt record + AlphaFold/PDB coordinates, highlight the mutated residues in `Mol*`, compute distances to the bound ligand/DNA, inspect pLDDT scores, and classify the structural impact.
- **Agentic Flow:** The **Structure Explainer Agent** receives the selected residue coordinates and domain boundaries and guides the learner through interpreting hydrogen bonds, steric clashes, and domain confidence.

---

## Module 7 (Week 7): Machine Learning for Biology (Without Fooling Yourself)

### Learning Objectives
- Build supervised and unsupervised ML pipelines on biological datasets (sequences, single-cell expression, variant features).
- Understand why **random train/test splits cause catastrophic data leakage in biology** due to evolutionary homology and replicate correlation.
- Implement **homology-clustered splits**, **patient/donor splits**, and **scaffold splits** properly.

### Lesson Breakdown
1. **7.1 Biological Featurization** — Turning sequences into numerical vectors (amino acid composition, k-mer frequencies, physicochemical scales, PSSM conservation).
2. **7.2 Unsupervised Biology (PCA, UMAP & Clustering)** — Discovering hidden cell types in single-cell RNA-seq (`scRNA-seq`) and spotting batch effects.
3. **7.3 The #1 Cardinal Sin of Bio-ML: Homology Leakage** — Why a model scoring 0.98 AUROC on a random split can drop to 0.55 on genuinely novel proteins (sequences sharing >30% identity memorize family labels).
4. **7.4 Honest Evaluation in Biology** — Handling extreme class imbalance (e.g., rare pathogenic variants or active drug hits): PR-AUC vs. ROC-AUC, calibration, and domain shift.

### Interactive Lab 7: *The Leakage Detective Lab*
- **Scenario:** Learners inherit a "99% accurate" antimicrobial peptide (AMP) or protein localization classifier built by a fictional junior data scientist.
- **Task:** Run sequence similarity clustering (e.g., 30%–40% identity grouping), expose massive train/test homology overlap, rebuild the pipeline with group-aware cross-validation (`GroupKFold`), and compare realistic PR-AUC against the inflated score.
- **Agentic Flow:** A **Bio-ML Reviewer Agent** automatically inspects the learner's split indices and flags any sequence pairs across train/test exceeding the identity threshold.

---

## Module 8 (Week 8): Cheminformatics & Molecular Property Prediction

### Learning Objectives
- Represent small-molecule drugs computationally using `SMILES`, molecular graphs, and **Morgan (ECFP) circular fingerprints**.
- Compute key physicochemical & drug-likeness descriptors with `RDKit` (MW, cLogP, TPSA, HBD/HBA, Lipinski's Rule of 5, QED, PAINS structural alerts).
- Train a Quantitative Structure–Activity Relationship (**QSAR**) model using **Bemis–Murcko scaffold splits** and identify **activity cliffs**.

### Lesson Breakdown
1. **8.1 Chemistry as Data (`SMILES` & Graphs)** — Canonical SMILES, chirality, protonation states at physiological pH 7.4, and why invalid SMILES break naive AI models.
2. **8.2 Fingerprints & Tanimoto Similarity** — How chemical similarity searching works and how to detect structural alerts (PAINS / Brenk filters).
3. **8.3 QSAR Modeling & Scaffold Splits** — Predicting bioactivity ($\text{pIC}_{50}$) or solubility from curated ChEMBL assay datasets without leaking chemical series.
4. **8.4 Activity Cliffs & Interpretability** — Why a single methyl group ("magic methyl") can shift potency 100-fold, and visualizing atom-level attribution maps.

### Interactive Lab 8: *Drug-Likeness & QSAR Workbench*
- **Dataset:** Curated ChEMBL target dataset (e.g., EGFR or BACE1 inhibitors with $\text{pIC}_{50}$ values).
- **Task:** Clean SMILES with `RDKit`, filter PAINS compounds, compute descriptors, split by Bemis–Murcko scaffold, train a Random Forest / Gradient Boosting QSAR model, and screen 20 virtual candidate molecules to nominate top 3 hits.
- **Agentic Flow:** The **MedChem Assistant Agent** explains flagged structural alerts and suggests concrete functional-group modifications to lower lipophilicity (cLogP) or improve TPSA.

---

## Module 9 (Week 9): Biological Foundation Models (Protein & DNA Language Models)

### Learning Objectives
- Understand how Transformer architectures learn evolutionary constraints from millions of unlabeled sequences (*self-supervised masked language modeling*).
- Extract protein embeddings from a **Protein Language Model (pLM)** (e.g., ESM-2) for downstream property prediction.
- Run **zero-shot variant effect prediction** using log-likelihood ratios and understand genomic/regulatory AI models (splicing, chromatin accessibility, gene expression).

### Lesson Breakdown
1. **9.1 Evolution as Pre-Training Data** — Why predicting masked amino acids across UniRef forces a neural network to implicitly learn 3D contacts, active sites, and evolutionary fitness.
2. **9.2 Working with Protein Embeddings** — Extracting per-residue vs. mean-pooled sequence embeddings; visualizing protein families in embedding space.
3. **9.3 Zero-Shot Mutation Scoring** — Computing mutant vs. wild-type log-likelihood ratios:
   $$\Delta \text{LLR} = \log P(x_i^{\text{mut}} \mid x_{-i}) - \log P(x_i^{\text{wt}} \mid x_{-i})$$
   Comparing zero-shot scores against experimental Deep Mutational Scanning (DMS) benchmarks (ProteinGym).
4. **9.4 DNA & Multimodal Biological Models** — Overview of long-context DNA regulatory models (predicting RNA-seq, DNase, ChIP-seq, and splicing disruption from non-coding variants) and structure-aware models.

### Interactive Lab 9: *Zero-Shot Mutation Fitness Landscape Explorer*
- **Task:** Given a wild-type protein sequence and precomputed/API-backed ESM-2 log-likelihood matrix (every position × 20 amino acids), generate a full **mutational heatmap**, correlate predictions against real Deep Mutational Scanning experimental fitness values (Spearman $\rho$), and overlay top deleterious positions onto the 3D structure in `Mol*`.
- **Agentic Flow:** The **Evolutionary Analyst Agent** synthesizes why positions with strongly negative $\Delta \text{LLR}$ align with buried hydrophobic cores or catalytic triads.

---

## Module 10 (Week 10): Connecting LLMs to Biology — Tool Calling, APIs & MCP

### Learning Objectives
- Diagnose *why* standalone general-purpose LLMs fail on biology (outdated literature, hallucinated sequences, fabricated PDB/UniProt IDs, arithmetic errors on molecular weights).
- Design strict **JSON Tool Schemas / Model Context Protocol (MCP)** wrappers around authoritative biological APIs.
- Build a **single-agent Tool-Grounded Bio-Assistant** that answers biological questions exclusively from verified tool outputs with explicit provenance.

### Lesson Breakdown
1. **10.1 Anatomy of Biological Hallucinations** — Live comparison: asking a raw LLM for a protein sequence, molecular weight, and PubMed citation vs. ground truth.
2. **10.2 The Grounded Bio-Tool Contract** — Input validation (accession regexes, canonical SMILES), deterministic execution, structured JSON outputs, and error recovery.
3. **10.3 Connecting to Real Public Bio-APIs** — Building clean Python tool functions for:
   - **UniProt REST API** (protein metadata, function, sequence, domains)
   - **RCSB PDB / AlphaFold DB API** (experimental & predicted 3D structures)
   - **NCBI E-utilities / PubMed / EuropePMC** (verified literature abstracts & PMIDs)
   - **ChEMBL / PubChem + RDKit** (compound properties, bioactivity, deterministic MW/cLogP)
4. **10.4 Building the ReAct Loop (Reason → Call Tool → Observe → Cite)** — Ensuring every factual statement in the final output links back to a specific tool call ID and database accession.

### Interactive Lab 10: *Build Your First Tool-Grounded Bio-Assistant*
- **Task:** Learners wrap 4 biological tools (`fetch_uniprot`, `fetch_alphafold_metrics`, `search_pubmed`, `compute_rdkit_props`) with strict Pydantic/JSON schemas and connect them to an LLM agent inside the platform's **Agent Sandbox**.
- **Challenge:** Test the agent on 5 tricky biological queries (including a fake gene name and an invalid SMILES). The agent must gracefully report "not found" or "invalid input" instead of fabricating an answer.
- **Auto-Grader Check:** Parses the execution trace to verify tool invocation order, exact match of returned accessions/PMIDs, and 0% hallucinated identifiers.

---

## Part 2 Capstone Milestone (End of Week 10)

**Mini-Project: *Integrated Target & Mutation Dossier***
- Learners combine **Module 6 (3D Structure)**, **Module 9 (pLM Zero-Shot Scoring)**, and **Module 10 (Tool-Grounded Bio-Agent)** to automatically assemble a verified report for an assigned disease-associated gene and variant—complete with UniProt metadata, AlphaFold pLDDT analysis, mutational heatmap, and verified PubMed citations.
- **Unlocks:** Part 3 (Advanced — Generative Biology & Multi-Agent Discovery Systems).
