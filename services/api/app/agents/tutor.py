from __future__ import annotations

from app.models import TutorChatRequest, TutorChatResponse


def generate_socratic_reply(req: TutorChatRequest) -> TutorChatResponse:
    """Context-aware Socratic Bio-Tutor that reads live workspace telemetry."""
    msg = req.message.lower()
    ws = req.workspace_state or {}
    lesson = req.lesson_id.lower()

    # Lesson 1: Enzyme Kinetics & Synthetic Toggle Switch ODEs
    if "ode" in lesson or "enzyme" in lesson or "toggle" in lesson:
        mode = ws.get("mode", "michaelis_menten")
        if mode == "toggle_switch" or "toggle" in msg or "hill" in msg or "bistab" in msg:
            n = float(ws.get("hill_n", 2.0))
            if n <= 1.2:
                return TutorChatResponse(
                    agent_role="Simulation & Circuit Debugger",
                    hint_level=req.hint_level,
                    reply=(
                        f"Look at your current Hill coefficient ($n = {n:.1f}$). In a mutual-repression "
                        "genetic toggle switch, non-cooperative binding ($n \\le 1$) produces straight/weakly "
                        "curved nullclines that can only intersect at a single monostable state—so the cell "
                        "cannot store binary memory!"
                    ),
                    guiding_questions=[
                        "What happens to the steepness of the repression curve when you raise Hill cooperativity n above 2?",
                        "Biologically, what molecular mechanism creates cooperativity (e.g., repressor dimers/tetramers)?",
                    ],
                    concept_tags=["Hill Cooperativity", "Bistability", "Nullclines"],
                )
            return TutorChatResponse(
                agent_role="Socratic Bio-Tutor",
                hint_level=req.hint_level,
                reply=(
                    f"Great setup—with Hill cooperativity $n = {n:.1f}$, the two mutually repressing genes "
                    "form sigmoidal response curves that can intersect at three points (two stable memory states "
                    "and one unstable saddle)."
                ),
                guiding_questions=[
                    "Try shifting the initial protein concentrations ([U]₀ vs [V]₀): which steady state wins?",
                    "What happens if one promoter strength α₁ is made much stronger than α₂?",
                ],
                concept_tags=["Genetic Toggle Switch", "Synthetic Biology", "Attractor States"],
            )

        km = float(ws.get("km", 2.0))
        vmax = float(ws.get("vmax", 10.0))
        inh_type = ws.get("inhibition_type", "none")
        if "km" in msg or "affinity" in msg:
            return TutorChatResponse(
                agent_role="Socratic Bio-Tutor",
                hint_level=req.hint_level,
                reply=(
                    f"Your current enzyme has $K_m = {km:.1f}$ mM and $V_{{\\max}} = {vmax:.1f}$. "
                    "Watch out for the classic biochemistry trap: a *smaller* $K_m$ means the enzyme reaches "
                    "half-maximal velocity at a *lower* substrate concentration—so lower $K_m$ corresponds "
                    "to higher apparent substrate affinity!"
                ),
                guiding_questions=[
                    "At what substrate concentration [S] does your curve cross exactly 50% of Vmax?",
                    "If you double Km while holding [S] low, does reaction velocity rise or fall?",
                ],
                concept_tags=["Michaelis-Menten", "Substrate Affinity", "Enzyme Kinetics"],
            )
        if inh_type == "competitive" or "compet" in msg:
            return TutorChatResponse(
                agent_role="Socratic Bio-Tutor",
                hint_level=req.hint_level,
                reply=(
                    "You're inspecting **competitive inhibition**: the inhibitor competes for the *same* "
                    "active site as the substrate. Notice that at very high $[S]$, substrate molecules "
                    "outnumber the inhibitor and still drive the enzyme toward the original $V_{\\max}$."
                ),
                guiding_questions=[
                    "Compare the red inhibited curve against the baseline at high [S]: did Vmax change, or only apparent Km?",
                    "Contrast this with a non-competitive inhibitor that binds an allosteric site—can flooding with substrate rescue Vmax there?",
                ],
                concept_tags=["Competitive Inhibition", "Apparent Km", "Pharmacology"],
            )
        return TutorChatResponse(
            agent_role="Socratic Bio-Tutor",
            hint_level=req.hint_level,
            reply=(
                f"Right now your simulation shows $V_{{\\max}} = {vmax:.1f}$, $K_m = {km:.1f}$, "
                f"inhibition mode: `{inh_type}`. In computational biology, we always connect curve "
                "shapes back to molecular collisions at the active site."
            ),
            guiding_questions=[
                "Why does the reaction rate flatten into a plateau at high substrate concentration [S]?",
                "How would you tell a competitive drug from a non-competitive drug purely from lab rate measurements?",
            ],
            concept_tags=["Enzyme Saturation", "ODE Kinetics", "Quantitative Biology"],
        )

    # Lesson 2: 3D Structure & Mutation Inspector
    if "structure" in lesson or "mutation" in lesson:
        gene = ws.get("gene_symbol", "BRAF")
        plddt = ws.get("global_plddt")
        mutation = ws.get("mutation", "V600E")
        return TutorChatResponse(
            agent_role="Structure Explainer Agent",
            hint_level=req.hint_level,
            reply=(
                f"You're inspecting **{gene}**"
                + (f" (Global AlphaFold pLDDT: **{plddt}**)" if plddt else "")
                + f" with focus on variant **{mutation}**. Remember: AlphaFold pLDDT is a per-residue "
                "local confidence score (0–100). Regions below 50 are often genuinely intrinsically "
                "disordered loops rather than modeling mistakes!"
            ),
            guiding_questions=[
                f"Look at the color of residue {mutation} in the 3D viewer: is it inside a high-confidence blue domain (>90) or an orange flexible loop?",
                "Does this mutation sit near a catalytic/active site or buried hydrophobic core where a charge change destabilizes folding?",
            ],
            concept_tags=["AlphaFold pLDDT", "3D Biophysics", "Missense Impact"],
        )

    # Lesson 3: Agentic Flow Studio
    return TutorChatResponse(
        agent_role="Bio-Agent Systems Coach",
        hint_level=req.hint_level,
        reply=(
            "In our 4-Layer Bio-AI Stack, the LLM coordinates reasoning—while **Layer 1 biological "
            "databases** (UniProt, AlphaFold DB, EuropePMC, ChEMBL) provide ground truth and the "
            "**Scientific Critic** deterministically audits every accession and PMID before output."
        ),
        guiding_questions=[
            "Try running the Adversarial Fake-Gene preset (`ZYXFAKE99`): how does the Critic verify abstention instead of hallucination?",
            "Why should specialist agents pass typed EvidenceItem JSON instead of raw paragraphs?",
        ],
        concept_tags=["Tool Grounding", "Anti-Hallucination", "Multi-Agent DAG"],
    )
