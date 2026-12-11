import { OdePlayground } from "@/components/labs/OdePlayground";

export default async function EnzymeKineticsPage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const params = await searchParams;
  const initialTab =
    params.tab === "toggle" ? "toggle_switch" : "michaelis_menten";

  return (
    <div className="space-y-6">
      <div className="space-y-1.5">
        <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-semibold text-emerald-300">
          Part 1 (Basic) • Modules 2 &amp; 3 • Quantitative Biology &amp; ODE Modeling
        </div>
        <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
          Interactive Enzyme Kinetics &amp; Synthetic Gene Circuit Playground
        </h1>
        <p className="max-w-3xl text-sm text-slate-400">
          Manipulate biological rate constants in real time, verify conceptual
          predictions, and work with the context-aware Socratic Bio-Tutor.
        </p>
      </div>

      <OdePlayground initialTab={initialTab} />
    </div>
  );
}
