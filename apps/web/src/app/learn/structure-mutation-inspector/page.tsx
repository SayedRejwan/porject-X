import { ProteinViewer3D } from "@/components/labs/ProteinViewer3D";

export default function StructureMutationInspectorPage() {
  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-semibold text-cyan-300">
          Part 2 (Intermediate) • Module 6 • 3D Structural Biology &amp; AlphaFold
        </div>
        <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
          3D Protein Structure &amp; Missense Mutation Inspector
        </h1>
        <p className="max-w-3xl text-sm text-slate-400">
          Query live UniProtKB &amp; AlphaFold DB records, inspect per-residue
          pLDDT confidence in 3D, map clinical mutations onto domain architecture,
          and verify every fact against clickable database provenance.
        </p>
      </div>

      <ProteinViewer3D />
    </div>
  );
}
