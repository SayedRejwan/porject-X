"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  Activity,
  ArrowRight,
  Atom,
  CheckCircle2,
  Cpu,
  Database,
  FlaskConical,
  Layers,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  CompBioPart,
  FALLBACK_FLAGSHIP_LABS,
  FALLBACK_PARTS,
  FALLBACK_TRACKS,
  fetchCurriculumRoadmap,
  FlagshipLab,
  TrackSummary,
} from "@/lib/api";

const FOUR_LAYER_STACK = [
  {
    layer: "Layer 4",
    title: "Agentic Reasoning & Orchestration",
    detail: "Planner → Parallel Specialists → Scientific Critic → Biosecurity Gate",
    color: "border-violet-500/40 bg-violet-500/10 text-violet-200",
  },
  {
    layer: "Layer 3",
    title: "Biological AI & Foundation Models",
    detail: "Protein LMs (ESM-2), AlphaFold 3D, QSAR & Generative Triage",
    color: "border-cyan-500/40 bg-cyan-500/10 text-cyan-200",
  },
  {
    layer: "Layer 2",
    title: "Deterministic Bio-Compute & Simulators",
    detail: "ODE Solvers, Michaelis-Menten, Hill Gene Circuits, RDKit & Bio-Stats",
    color: "border-emerald-500/40 bg-emerald-500/10 text-emerald-200",
  },
  {
    layer: "Layer 1",
    title: "Authoritative Biological Databases",
    detail: "Live UniProtKB, AlphaFold DB, RCSB PDB, EuropePMC/PubMed & ChEMBL",
    color: "border-sky-500/40 bg-sky-500/10 text-sky-200",
  },
];

export default function HomePage() {
  const [tracks, setTracks] = useState<TrackSummary[]>(FALLBACK_TRACKS);
  const [parts, setParts] = useState<CompBioPart[]>(FALLBACK_PARTS);
  const [labs, setLabs] = useState<FlagshipLab[]>(FALLBACK_FLAGSHIP_LABS);

  useEffect(() => {
    fetchCurriculumRoadmap().then((data) => {
      if (data) {
        setTracks(data.tracks);
        setParts(data.parts);
        setLabs(data.flagship_labs);
      }
    });
  }, []);

  return (
    <div className="space-y-14">
      {/* Hero Section */}
      <section className="relative overflow-hidden rounded-3xl border border-slate-800 bg-gradient-to-br from-[#0e172b] via-[#0b1222] to-[#080d18] p-6 sm:p-10 shadow-2xl">
        <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-cyan-500/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-violet-500/10 blur-3xl" />

        <div className="relative grid gap-8 lg:grid-cols-12 lg:items-center">
          <div className="space-y-5 lg:col-span-7">
            <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/30 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300">
              <Sparkles className="h-3.5 w-3.5" />
              Interactive Dry-Lab • Biotech → Bioinformatics → Computational Biology
            </div>

            <h1 className="text-3xl font-extrabold tracking-tight text-white sm:text-5xl leading-[1.12]">
              Learn{" "}
              <span className="bg-gradient-to-r from-cyan-300 via-violet-300 to-emerald-300 bg-clip-text text-transparent">
                Computational Biology
              </span>{" "}
              with Grounded Agentic AI
            </h1>

            <p className="max-w-2xl text-sm leading-relaxed text-slate-300 sm:text-base">
              Move beyond passive videos. Simulate living ODE circuits, inspect
              real 3D AlphaFold protein mutations, and orchestrate multi-agent
              biological discovery workflows grounded in live UniProt, PDB,
              PubMed, and ChEMBL databases—with zero hallucinated accessions.
            </p>

            <div className="flex flex-wrap gap-3 pt-1">
              <Link
                href="/learn/enzyme-kinetics-ode"
                className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-violet-600 px-5 py-3 text-sm font-semibold text-white shadow-lg shadow-cyan-500/20 transition hover:brightness-110"
              >
                <Activity className="h-4 w-4" />
                Start Part 1 ODE Lab
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/studio"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/90 px-5 py-3 text-sm font-semibold text-slate-200 transition hover:border-violet-500/60 hover:text-white"
              >
                <Cpu className="h-4 w-4 text-violet-400" />
                Open Agentic Flow Studio
              </Link>
            </div>
          </div>

          {/* 4-Layer Bio-AI Stack Card */}
          <div className="lg:col-span-5">
            <div className="rounded-2xl border border-slate-800 bg-slate-950/70 p-4 space-y-2.5">
              <div className="flex items-center justify-between pb-1">
                <span className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-300">
                  <Layers className="h-4 w-4 text-cyan-400" />
                  The 4-Layer Bio-AI Stack
                </span>
                <span className="text-[11px] text-slate-400">
                  How AI Connects to Biology
                </span>
              </div>
              {FOUR_LAYER_STACK.map((item) => (
                <div
                  key={item.layer}
                  className={`rounded-xl border px-3.5 py-2.5 ${item.color}`}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold uppercase tracking-wider opacity-80">
                      {item.layer}
                    </span>
                    <span className="text-xs font-semibold text-white">
                      {item.title}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] opacity-85">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* 3 Flagship Interactive MVP Labs */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-white">
              Live Phase 1 Interactive Dry-Labs
            </h2>
            <p className="text-sm text-slate-400">
              One hands-on vertical slice from each tier of Track 3 (Basic →
              Intermediate → Advanced).
            </p>
          </div>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {labs.map((lab) => {
            const Icon =
              lab.part === 1 ? Activity : lab.part === 2 ? Atom : Cpu;
            const badgeStyle =
              lab.part === 1
                ? "border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                : lab.part === 2
                ? "border-cyan-500/40 bg-cyan-500/15 text-cyan-300"
                : "border-violet-500/40 bg-violet-500/15 text-violet-300";

            return (
              <Link
                key={lab.slug}
                href={lab.route}
                className="group flex flex-col justify-between rounded-2xl border border-slate-800 bg-[#0c1323] p-5 transition hover:-translate-y-0.5 hover:border-cyan-500/50 hover:shadow-xl hover:shadow-cyan-950/40"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${badgeStyle}`}
                    >
                      {lab.module_label}
                    </span>
                    <Icon className="h-5 w-5 text-slate-400 transition group-hover:text-cyan-300" />
                  </div>
                  <h3 className="text-base font-bold text-white group-hover:text-cyan-200">
                    {lab.title}
                  </h3>
                  <p className="text-xs leading-relaxed text-slate-400">
                    {lab.description}
                  </p>
                </div>

                <div className="mt-5 space-y-3">
                  <div className="flex flex-wrap gap-1.5">
                    {lab.skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-md border border-slate-800 bg-slate-900/90 px-2 py-0.5 text-[10px] font-medium text-slate-300"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                  <div className="flex items-center gap-1.5 text-xs font-semibold text-cyan-300">
                    Launch Interactive Workbench
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 3-Track Ecosystem Overview */}
      <section className="space-y-4">
        <div>
          <h2 className="text-xl font-bold text-white">
            The 3-Track Learning Ecosystem
          </h2>
          <p className="text-sm text-slate-400">
            How Biotechnology, Bioinformatics, and Computational Biology fit
            together as one unified journey.
          </p>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {tracks.map((track) => {
            const Icon =
              track.id === "biotech"
                ? FlaskConical
                : track.id === "bioinformatics"
                ? Database
                : Cpu;
            const isFlagship = track.status === "flagship_mvp";
            return (
              <div
                key={track.id}
                className={`rounded-2xl border p-5 ${
                  isFlagship
                    ? "border-violet-500/50 bg-gradient-to-b from-violet-950/30 to-[#0c1323]"
                    : "border-slate-800 bg-[#0c1323]/80"
                }`}
              >
                <div className="flex items-center justify-between">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-slate-900 border border-slate-800 text-cyan-300">
                    <Icon className="h-4 w-4" />
                  </div>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider ${
                      isFlagship
                        ? "bg-violet-500/20 text-violet-200 border border-violet-500/40"
                        : "bg-slate-800 text-slate-400"
                    }`}
                  >
                    {isFlagship ? "Flagship • Live MVP" : `${track.duration_weeks} Weeks • Planned`}
                  </span>
                </div>
                <h3 className="mt-3 text-base font-bold text-white">
                  {track.title}
                </h3>
                <p className="text-xs font-medium text-cyan-300/90">
                  {track.subtitle}
                </p>
                <p className="mt-2 text-xs leading-relaxed text-slate-400">
                  {track.description}
                </p>
                <ul className="mt-4 space-y-1.5 border-t border-slate-800/80 pt-3">
                  {track.highlights.map((h) => (
                    <li
                      key={h}
                      className="flex items-start gap-2 text-xs text-slate-300"
                    >
                      <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-400" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}
        </div>
      </section>

      {/* Track 3 Full 15-Module Roadmap */}
      <section className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-2">
          <div>
            <h2 className="text-xl font-bold text-white">
              Track 3 Roadmap: Introduction to Computational Biology with Agentic AI
            </h2>
            <p className="text-sm text-slate-400">
              15-week, 3-part curriculum progressing from mechanistic ODE models
              to multi-agent biological discovery.
            </p>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs text-emerald-300">
            <ShieldCheck className="h-3.5 w-3.5" />
            Grounded Evidence & Anti-Hallucination First
          </span>
        </div>

        <div className="space-y-6">
          {parts.map((part) => (
            <div
              key={part.slug}
              className="rounded-2xl border border-slate-800 bg-[#0c1323] p-5 sm:p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="rounded-md bg-cyan-500/15 px-2 py-0.5 text-xs font-bold text-cyan-300">
                      Part {part.part_number} — {part.level}
                    </span>
                    <span className="text-xs text-slate-400">{part.weeks}</span>
                  </div>
                  <h3 className="mt-1.5 text-lg font-bold text-white">
                    {part.title}
                  </h3>
                  <p className="text-xs text-slate-400 mt-0.5">{part.summary}</p>
                </div>
                <div className="rounded-xl border border-violet-500/30 bg-violet-500/10 px-3 py-2 text-xs text-violet-200">
                  <span className="block text-[10px] uppercase tracking-wider text-violet-400 font-semibold">
                    Agentic AI Progression
                  </span>
                  {part.agentic_tier}
                </div>
              </div>

              <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-5">
                {part.modules.map((mod) => {
                  const isLive = mod.status === "live_mvp" && mod.interactive_route;
                  const cardContent = (
                    <div
                      className={`flex h-full flex-col justify-between rounded-xl border p-3.5 transition ${
                        isLive
                          ? "border-cyan-500/40 bg-cyan-950/20 hover:border-cyan-400 hover:bg-cyan-950/35"
                          : "border-slate-800/90 bg-slate-900/40"
                      }`}
                    >
                      <div>
                        <div className="flex items-center justify-between">
                          <span className="text-[11px] font-bold text-slate-400">
                            Module {mod.module_number}
                          </span>
                          {isLive ? (
                            <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[9px] font-bold uppercase text-emerald-300">
                              Live Lab
                            </span>
                          ) : (
                            <span className="text-[9px] uppercase text-slate-500">
                              Phase 2-3
                            </span>
                          )}
                        </div>
                        <h4 className="mt-1.5 text-xs font-semibold text-white leading-snug">
                          {mod.title}
                        </h4>
                        <div className="mt-2 flex flex-wrap gap-1">
                          {mod.topics.map((t) => (
                            <span
                              key={t}
                              className="rounded bg-slate-950/70 px-1.5 py-0.5 text-[10px] text-slate-400"
                            >
                              {t}
                            </span>
                          ))}
                        </div>
                      </div>
                      <div className="mt-3 border-t border-slate-800/70 pt-2 text-[11px] text-cyan-300/90">
                        {isLive ? `Open: ${mod.lab_title} →` : `Lab: ${mod.lab_title}`}
                      </div>
                    </div>
                  );

                  return isLive && mod.interactive_route ? (
                    <Link key={mod.module_number} href={mod.interactive_route}>
                      {cardContent}
                    </Link>
                  ) : (
                    <div key={mod.module_number}>{cardContent}</div>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
