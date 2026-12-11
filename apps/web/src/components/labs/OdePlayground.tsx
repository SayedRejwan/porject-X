"use client";

import { useMemo, useState } from "react";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Activity,
  CheckCircle2,
  FlaskConical,
  HelpCircle,
  RotateCcw,
  Sliders,
} from "lucide-react";
import { SocraticTutorPanel } from "@/components/SocraticTutorPanel";

type SimTab = "michaelis_menten" | "toggle_switch";
type InhibitionType = "none" | "competitive" | "non_competitive";

function simulateToggleSwitch(
  alpha1: number,
  alpha2: number,
  hillN: number,
  u0: number,
  v0: number
) {
  const dt = 0.05;
  const steps = 200;
  let u = u0;
  let v = v0;
  const series: Array<{ t: number; u: number; v: number }> = [];

  for (let i = 0; i <= steps; i++) {
    const t = Number((i * dt).toFixed(2));
    if (i % 2 === 0) {
      series.push({
        t,
        u: Number(u.toFixed(3)),
        v: Number(v.toFixed(3)),
      });
    }
    const du = (uu: number, vv: number) =>
      alpha1 / (1 + Math.pow(Math.max(0, vv), hillN)) - uu;
    const dv = (uu: number, vv: number) =>
      alpha2 / (1 + Math.pow(Math.max(0, uu), hillN)) - vv;

    // 4th-order Runge-Kutta (RK4) step
    const k1u = du(u, v);
    const k1v = dv(u, v);
    const k2u = du(u + 0.5 * dt * k1u, v + 0.5 * dt * k1v);
    const k2v = dv(u + 0.5 * dt * k1u, v + 0.5 * dt * k1v);
    const k3u = du(u + 0.5 * dt * k2u, v + 0.5 * dt * k2v);
    const k3v = dv(u + 0.5 * dt * k2u, v + 0.5 * dt * k2v);
    const k4u = du(u + dt * k3u, v + dt * k3v);
    const k4v = dv(u + dt * k3u, v + dt * k3v);

    u = Math.max(0, u + (dt / 6) * (k1u + 2 * k2u + 2 * k3u + k4u));
    v = Math.max(0, v + (dt / 6) * (k1v + 2 * k2v + 2 * k3v + k4v));
  }
  return series;
}

export function OdePlayground({ initialTab = "michaelis_menten" }: { initialTab?: SimTab }) {
  const [tab, setTab] = useState<SimTab>(initialTab);

  // Michaelis-Menten parameters
  const [vmax, setVmax] = useState(12.0);
  const [km, setKm] = useState(2.5);
  const [inhType, setInhType] = useState<InhibitionType>("competitive");
  const [inhibitorConc, setInhibitorConc] = useState(3.0);
  const [ki, setKi] = useState(2.0);

  // Predict-Before-You-Slide quiz state
  const [predictionChoice, setPredictionChoice] = useState<string | null>(null);

  // Genetic Toggle Switch parameters
  const [alpha1, setAlpha1] = useState(4.0);
  const [alpha2, setAlpha2] = useState(4.0);
  const [hillN, setHillN] = useState(2.5);
  const [u0, setU0] = useState(2.6);
  const [v0, setV0] = useState(0.6);

  const mmMetrics = useMemo(() => {
    const alpha = 1 + inhibitorConc / ki;
    const apparentKm = inhType === "competitive" ? km * alpha : km;
    const apparentVmax = inhType === "non_competitive" ? vmax / alpha : vmax;

    const points = [];
    for (let s = 0; s <= 25; s += 0.5) {
      const baseline = (vmax * s) / (km + s);
      const inhibited =
        inhType === "none"
          ? baseline
          : (apparentVmax * s) / (apparentKm + s);
      points.push({
        substrate: Number(s.toFixed(1)),
        baseline: Number(baseline.toFixed(3)),
        inhibited: Number(inhibited.toFixed(3)),
      });
    }
    return {
      apparentKm: Number(apparentKm.toFixed(2)),
      apparentVmax: Number(apparentVmax.toFixed(2)),
      points,
    };
  }, [vmax, km, inhType, inhibitorConc, ki]);

  const toggleSeries = useMemo(
    () => simulateToggleSwitch(alpha1, alpha2, hillN, u0, v0),
    [alpha1, alpha2, hillN, u0, v0]
  );

  const finalToggle = toggleSeries[toggleSeries.length - 1];
  const isBistableRegime = hillN > 1.5;

  const workspaceState =
    tab === "michaelis_menten"
      ? {
          mode: "michaelis_menten",
          vmax,
          km,
          inhibition_type: inhType,
          inhibitor_conc: inhibitorConc,
          ki,
          apparent_km: mmMetrics.apparentKm,
          apparent_vmax: mmMetrics.apparentVmax,
        }
      : {
          mode: "toggle_switch",
          alpha1,
          alpha2,
          hill_n: hillN,
          u0,
          v0,
          final_u: finalToggle.u,
          final_v: finalToggle.v,
        };

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Main Interactive Workbench */}
      <div className="space-y-5 lg:col-span-8">
        {/* Mode Switcher */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-800 bg-[#0c1323] p-4">
          <div className="flex gap-2">
            <button
              onClick={() => setTab("michaelis_menten")}
              className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                tab === "michaelis_menten"
                  ? "bg-emerald-500/20 text-emerald-200 ring-1 ring-emerald-500/50"
                  : "bg-slate-900 text-slate-400 hover:text-white"
              }`}
            >
              <FlaskConical className="h-3.5 w-3.5" />
              Module 2: Michaelis-Menten Kinetics
            </button>
            <button
              onClick={() => setTab("toggle_switch")}
              className={`flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-semibold transition ${
                tab === "toggle_switch"
                  ? "bg-cyan-500/20 text-cyan-200 ring-1 ring-cyan-500/50"
                  : "bg-slate-900 text-slate-400 hover:text-white"
              }`}
            >
              <Activity className="h-3.5 w-3.5" />
              Module 3: Genetic Toggle Switch
            </button>
          </div>
          <button
            onClick={() => {
              if (tab === "michaelis_menten") {
                setVmax(12.0);
                setKm(2.5);
                setInhType("competitive");
                setInhibitorConc(3.0);
                setKi(2.0);
              } else {
                setAlpha1(4.0);
                setAlpha2(4.0);
                setHillN(2.5);
                setU0(2.6);
                setV0(0.6);
              }
            }}
            className="flex items-center gap-1.5 rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1.5 text-xs text-slate-300 hover:text-white"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset
          </button>
        </div>

        {tab === "michaelis_menten" ? (
          <>
            {/* Predict Before You Slide Card */}
            <div className="rounded-2xl border border-violet-500/30 bg-violet-950/20 p-4">
              <div className="flex items-center gap-2 text-xs font-semibold text-violet-200">
                <HelpCircle className="h-4 w-4 text-violet-400" />
                Predict Before You Slide (Concept Checkpoint)
              </div>
              <p className="mt-1 text-xs text-slate-300">
                If a drug acts as a <strong>competitive inhibitor</strong> (competing for the same enzyme active site as substrate), what happens to apparent{" "}
                <code className="text-cyan-300">Km</code> and{" "}
                <code className="text-cyan-300">Vmax</code>?
              </p>
              <div className="mt-3 grid gap-2 sm:grid-cols-3">
                {[
                  { id: "a", label: "Apparent Km increases, Vmax stays constant" },
                  { id: "b", label: "Vmax drops, Km stays constant" },
                  { id: "c", label: "Both Km and Vmax drop by half" },
                ].map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => setPredictionChoice(opt.id)}
                    className={`rounded-xl border p-2.5 text-left text-xs transition ${
                      predictionChoice === opt.id
                        ? opt.id === "a"
                          ? "border-emerald-400 bg-emerald-500/20 text-emerald-100"
                          : "border-rose-400 bg-rose-500/20 text-rose-100"
                        : "border-slate-800 bg-slate-900/70 text-slate-300 hover:border-slate-700"
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
              {predictionChoice && (
                <div className="mt-2.5 flex items-start gap-2 text-xs">
                  <CheckCircle2
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      predictionChoice === "a" ? "text-emerald-400" : "text-amber-400"
                    }`}
                  />
                  <span className="text-slate-200">
                    {predictionChoice === "a"
                      ? "Correct! At saturating [S], substrate outcompetes the inhibitor so Vmax is still reached, while higher [S] is needed to hit half-Vmax (higher apparent Km)."
                      : "Not quite—try switching between Competitive and Non-Competitive below and watch the high-[S] plateau!"}
                  </span>
                </div>
              )}
            </div>

            {/* Chart Card */}
            <div className="rounded-2xl border border-slate-800 bg-[#0c1323] p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-white">
                    Reaction Velocity v([S]) = Vmax · [S] / (Km + [S])
                  </h2>
                  <p className="text-xs text-slate-400">
                    Comparing uninhibited enzyme (cyan) vs. drug-inhibited curve (rose)
                  </p>
                </div>
                <div className="flex gap-2 text-xs">
                  <span className="rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 text-slate-300">
                    Km(app): <strong className="text-rose-300">{mmMetrics.apparentKm} mM</strong>
                  </span>
                  <span className="rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 text-slate-300">
                    Vmax(app): <strong className="text-cyan-300">{mmMetrics.apparentVmax}</strong>
                  </span>
                </div>
              </div>

              <div className="h-[320px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={mmMetrics.points}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis
                      dataKey="substrate"
                      stroke="#94a3b8"
                      fontSize={11}
                      label={{ value: "Substrate [S] (mM)", position: "insideBottom", offset: -4, fill: "#94a3b8", fontSize: 11 }}
                    />
                    <YAxis
                      stroke="#94a3b8"
                      fontSize={11}
                      domain={[0, 22]}
                      label={{ value: "Velocity v", angle: -90, position: "insideLeft", fill: "#94a3b8", fontSize: 11 }}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0f172a",
                        borderColor: "#334155",
                        borderRadius: "10px",
                        fontSize: "12px",
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: "12px" }} />
                    <ReferenceLine
                      y={vmax / 2}
                      stroke="#475569"
                      strokeDasharray="4 4"
                      label={{ value: "0.5 Vmax", fill: "#94a3b8", fontSize: 10, position: "right" }}
                    />
                    <Line
                      type="monotone"
                      dataKey="baseline"
                      name="Uninhibited Enzyme"
                      stroke="#22d3ee"
                      strokeWidth={2.5}
                      dot={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="inhibited"
                      name={`With Inhibitor (${inhType.replace("_", "-")})`}
                      stroke="#fb7185"
                      strokeWidth={2.5}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Sliders */}
            <div className="rounded-2xl border border-slate-800 bg-[#0c1323] p-5 space-y-4">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-slate-300">
                  <Sliders className="h-4 w-4 text-emerald-400" />
                  Kinetic & Pharmacology Parameters
                </span>
                <div className="flex gap-1.5">
                  {(["none", "competitive", "non_competitive"] as InhibitionType[]).map(
                    (mode) => (
                      <button
                        key={mode}
                        onClick={() => setInhType(mode)}
                        className={`rounded-lg px-2.5 py-1 text-[11px] font-medium capitalize transition ${
                          inhType === mode
                            ? "bg-rose-500/20 text-rose-200 ring-1 ring-rose-500/50"
                            : "bg-slate-900 text-slate-400 hover:text-white"
                        }`}
                      >
                        {mode.replace("_", " ")}
                      </button>
                    )
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-300">
                    <span>Maximum Rate (Vmax)</span>
                    <strong className="text-cyan-300">{vmax.toFixed(1)}</strong>
                  </div>
                  <input
                    type="range"
                    min={4}
                    max={20}
                    step={0.5}
                    value={vmax}
                    onChange={(e) => setVmax(Number(e.target.value))}
                    className="w-full accent-cyan-400"
                  />
                </label>

                <label className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-300">
                    <span>Michaelis Constant (Km)</span>
                    <strong className="text-cyan-300">{km.toFixed(1)} mM</strong>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={10}
                    step={0.5}
                    value={km}
                    onChange={(e) => setKm(Number(e.target.value))}
                    className="w-full accent-cyan-400"
                  />
                </label>

                <label className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-300">
                    <span>Drug Inhibitor [I]</span>
                    <strong className="text-rose-300">{inhibitorConc.toFixed(1)} mM</strong>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={10}
                    step={0.5}
                    value={inhibitorConc}
                    onChange={(e) => setInhibitorConc(Number(e.target.value))}
                    className="w-full accent-rose-400"
                  />
                </label>

                <label className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-300">
                    <span>Inhibitor Affinity (Ki — lower = tighter)</span>
                    <strong className="text-rose-300">{ki.toFixed(1)} mM</strong>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={6}
                    step={0.5}
                    value={ki}
                    onChange={(e) => setKi(Number(e.target.value))}
                    className="w-full accent-rose-400"
                  />
                </label>
              </div>
            </div>
          </>
        ) : (
          <>
            {/* Genetic Toggle Switch Chart */}
            <div className="rounded-2xl border border-slate-800 bg-[#0c1323] p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h2 className="text-sm font-bold text-white">
                    Synthetic Genetic Toggle Switch (Gardner Mutual-Repression ODE)
                  </h2>
                  <p className="text-xs text-slate-400">
                    du/dt = α₁ / (1 + vⁿ) − u &nbsp;|&nbsp; dv/dt = α₂ / (1 + uⁿ) − v
                  </p>
                </div>
                <span
                  className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold ${
                    isBistableRegime
                      ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                      : "border-amber-500/40 bg-amber-500/15 text-amber-300"
                  }`}
                >
                  {isBistableRegime
                    ? `Bistable Memory Capable (n = ${hillN.toFixed(1)})`
                    : `Monostable Collapse! Raise Hill n > 1.5`}
                </span>
              </div>

              <div className="h-[320px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={toggleSeries}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="t" stroke="#94a3b8" fontSize={11} />
                    <YAxis stroke="#94a3b8" fontSize={11} />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#0f172a",
                        borderColor: "#334155",
                        borderRadius: "10px",
                        fontSize: "12px",
                      }}
                    />
                    <Legend wrapperStyle={{ fontSize: "12px" }} />
                    <Line
                      type="monotone"
                      dataKey="u"
                      name="Repressor Protein U (Gene A)"
                      stroke="#34d399"
                      strokeWidth={2.5}
                      dot={false}
                    />
                    <Line
                      type="monotone"
                      dataKey="v"
                      name="Repressor Protein V (Gene B)"
                      stroke="#a78bfa"
                      strokeWidth={2.5}
                      dot={false}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Toggle Switch Sliders */}
            <div className="rounded-2xl border border-slate-800 bg-[#0c1323] p-5 space-y-4">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold uppercase tracking-wider text-slate-300">
                  &quot;Break the Cell&quot; Circuit Controls
                </span>
                <span className="text-slate-400">
                  Steady State: U* = <strong className="text-emerald-300">{finalToggle.u}</strong>, V* ={" "}
                  <strong className="text-violet-300">{finalToggle.v}</strong>
                </span>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-300">
                    <span>Hill Cooperativity (n)</span>
                    <strong className="text-cyan-300">{hillN.toFixed(1)}</strong>
                  </div>
                  <input
                    type="range"
                    min={0.5}
                    max={4.0}
                    step={0.1}
                    value={hillN}
                    onChange={(e) => setHillN(Number(e.target.value))}
                    className="w-full accent-cyan-400"
                  />
                </label>

                <label className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-300">
                    <span>Promoter Strength α₁ / α₂</span>
                    <strong className="text-emerald-300">
                      {alpha1.toFixed(1)} / {alpha2.toFixed(1)}
                    </strong>
                  </div>
                  <input
                    type="range"
                    min={1.0}
                    max={8.0}
                    step={0.5}
                    value={alpha1}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      setAlpha1(val);
                      setAlpha2(val);
                    }}
                    className="w-full accent-emerald-400"
                  />
                </label>

                <label className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-300">
                    <span>Initial Protein U₀</span>
                    <strong className="text-emerald-300">{u0.toFixed(1)}</strong>
                  </div>
                  <input
                    type="range"
                    min={0.1}
                    max={5.0}
                    step={0.1}
                    value={u0}
                    onChange={(e) => setU0(Number(e.target.value))}
                    className="w-full accent-emerald-400"
                  />
                </label>

                <label className="space-y-1.5 text-xs">
                  <div className="flex justify-between text-slate-300">
                    <span>Initial Protein V₀</span>
                    <strong className="text-violet-300">{v0.toFixed(1)}</strong>
                  </div>
                  <input
                    type="range"
                    min={0.1}
                    max={5.0}
                    step={0.1}
                    value={v0}
                    onChange={(e) => setV0(Number(e.target.value))}
                    className="w-full accent-violet-400"
                  />
                </label>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Socratic Tutor Sidecar */}
      <div className="lg:col-span-4">
        <SocraticTutorPanel
          lessonId="enzyme-kinetics-ode"
          workspaceState={workspaceState}
          title="Level 1: Socratic Simulation Coach"
          quickPrompts={
            tab === "michaelis_menten"
              ? [
                  "Does higher Km mean tighter binding affinity?",
                  "How does competitive inhibition affect Vmax?",
                  "Explain what my current curve shows",
                ]
              : [
                  "Why does bistable memory fail when Hill n = 1?",
                  "How do initial values U0 and V0 pick the winner?",
                ]
          }
        />
      </div>
    </div>
  );
}
