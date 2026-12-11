import { AgentFlowStudio } from "@/components/labs/AgentFlowStudio";

export default async function StudioPage({
  searchParams,
}: {
  searchParams: Promise<{ preset?: string }>;
}) {
  const params = await searchParams;

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <div className="inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-3 py-1 text-xs font-semibold text-violet-300">
          Part 3 (Advanced) • Modules 10, 12 &amp; 13 • Multi-Agent Discovery &amp; Critics
        </div>
        <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
          Agentic Bio-Discovery Flow Studio
        </h1>
        <p className="max-w-3xl text-sm text-slate-400">
          Watch a grounded multi-agent scientific team fan out across live
          UniProtKB, AlphaFold DB, EuropePMC, and ChEMBL APIs, then audit every
          accession and PMID with a deterministic Scientific Critic.
        </p>
      </div>

      <AgentFlowStudio initialPresetId={params.preset} />
    </div>
  );
}
