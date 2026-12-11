"use client";

import { useEffect, useRef, useState } from "react";
import {
  Atom,
  ExternalLink,
  Focus,
  Loader2,
  RotateCw,
  Search,
  ShieldCheck,
} from "lucide-react";
import { API_BASE_URL, ToolEnvelope } from "@/lib/api";
import { SocraticTutorPanel } from "@/components/SocraticTutorPanel";

declare global {
  interface Window {
    $3Dmol?: {
      createViewer: (
        el: HTMLElement,
        config: Record<string, unknown>
      ) => ThreeDMolViewer;
    };
  }
}

interface ThreeDMolViewer {
  clear: () => void;
  addModel: (data: string, format: string) => void;
  setStyle: (sel: Record<string, unknown>, style: Record<string, unknown>) => void;
  addStyle: (sel: Record<string, unknown>, style: Record<string, unknown>) => void;
  addLabel: (text: string, opts: Record<string, unknown>, sel: Record<string, unknown>) => void;
  zoomTo: (sel?: Record<string, unknown>, duration?: number) => void;
  spin: (dir: string | boolean) => void;
  render: () => void;
  resize: () => void;
}

interface ExemplarPreset {
  gene: string;
  accession: string;
  mutationLabel: string;
  residuePos: number;
  clinicalNote: string;
}

const EXEMPLARS: ExemplarPreset[] = [
  {
    gene: "BRAF",
    accession: "P15056",
    mutationLabel: "V600E",
    residuePos: 600,
    clinicalNote: "Kinase activation-loop hotspot causing constitutive MAPK signaling in melanoma.",
  },
  {
    gene: "TP53",
    accession: "P04637",
    mutationLabel: "R175H",
    residuePos: 175,
    clinicalNote: "DNA-binding domain hotspot destabilizing local zinc-coordination geometry.",
  },
  {
    gene: "HBB",
    accession: "P68871",
    mutationLabel: "E7V (classic E6V)",
    residuePos: 7,
    clinicalNote: "Sickle-cell mutation introducing a surface hydrophobic valine patch on beta-globin.",
  },
  {
    gene: "EGFR",
    accession: "P00533",
    mutationLabel: "L858R",
    residuePos: 858,
    clinicalNote: "Activating kinase-domain mutation sensitized to targeted EGFR tyrosine kinase inhibitors.",
  },
];

interface ProteinBundleResponse {
  status: string;
  uniprot: ToolEnvelope;
  alphafold: ToolEnvelope | null;
}

export function ProteinViewer3D() {
  const [queryInput, setQueryInput] = useState("BRAF");
  const [selectedResidue, setSelectedResidue] = useState<number>(600);
  const [mutationLabel, setMutationLabel] = useState("V600E");
  const [colorMode, setColorMode] = useState<"plddt" | "spectrum">("plddt");
  const [spinning, setSpinning] = useState(false);

  const [loading, setLoading] = useState(false);
  const [viewerReady, setViewerReady] = useState(false);
  const [pdbLoading, setPdbLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [bundle, setBundle] = useState<ProteinBundleResponse | null>(null);

  const containerRef = useRef<HTMLDivElement | null>(null);
  const viewerRef = useRef<ThreeDMolViewer | null>(null);
  const pdbTextRef = useRef<string | null>(null);

  // Load 3Dmol.js script dynamically on client
  useEffect(() => {
    if (window.$3Dmol) {
      setViewerReady(true);
      return;
    }
    const existing = document.getElementById("threedmol-script");
    if (existing) {
      existing.addEventListener("load", () => setViewerReady(true));
      return;
    }
    const script = document.createElement("script");
    script.id = "threedmol-script";
    script.src = "https://3Dmol.org/build/3Dmol-min.js";
    script.async = true;
    script.onload = () => setViewerReady(true);
    script.onerror = () =>
      setErrorMsg("Could not load 3Dmol.js viewer library from CDN.");
    document.head.appendChild(script);
  }, []);

  function applyViewerStyle(
    viewer: ThreeDMolViewer,
    mode: "plddt" | "spectrum",
    resi: number,
    label: string
  ) {
    if (mode === "plddt") {
      // AlphaFold standard pLDDT coloring stored in B-factor column
      viewer.setStyle(
        {},
        {
          cartoon: {
            colorfunc: (atom: { b: number }) => {
              if (atom.b >= 90) return "#0053d6";
              if (atom.b >= 70) return "#65cbf3";
              if (atom.b >= 50) return "#ffdb13";
              return "#ff7d45";
            },
          },
        }
      );
    } else {
      viewer.setStyle({}, { cartoon: { color: "spectrum" } });
    }

    if (resi > 0) {
      viewer.addStyle(
        { resi },
        {
          sphere: { color: "#f43f5e", radius: 1.4, opacity: 0.9 },
          stick: { color: "#f43f5e", radius: 0.35 },
        }
      );
      viewer.addLabel(
        `${label} (Res ${resi})`,
        {
          backgroundColor: "#be123c",
          fontColor: "#ffffff",
          fontSize: 12,
          borderRadius: 6,
          inFront: true,
        },
        { resi }
      );
    }
    viewer.render();
  }

  async function renderPdbFromUrl(pdbUrl: string, resi: number, label: string) {
    if (!containerRef.current || !window.$3Dmol) return;
    setPdbLoading(true);
    try {
      const resp = await fetch(pdbUrl);
      if (!resp.ok) throw new Error(`Failed to fetch AlphaFold PDB (${resp.status})`);
      const pdbText = await resp.text();
      pdbTextRef.current = pdbText;

      if (!viewerRef.current) {
        viewerRef.current = window.$3Dmol.createViewer(containerRef.current, {
          backgroundColor: "#060a14",
        });
      }
      const v = viewerRef.current;
      v.clear();
      v.addModel(pdbText, "pdb");
      applyViewerStyle(v, colorMode, resi, label);
      v.zoomTo();
      v.render();
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : "Could not load 3D structure."
      );
    } finally {
      setPdbLoading(false);
    }
  }

  async function loadProtein(query: string, resi = selectedResidue, label = mutationLabel) {
    setLoading(true);
    setErrorMsg(null);
    try {
      const res = await fetch(
        `${API_BASE_URL}/api/v1/bio-tools/protein-bundle/${encodeURIComponent(query)}`
      );
      if (!res.ok) throw new Error(`Backend API returned HTTP ${res.status}`);
      const data: ProteinBundleResponse = await res.json();
      setBundle(data);

      if (data.status !== "ok") {
        setErrorMsg(data.uniprot.error_message || "Protein not found in UniProtKB.");
        return;
      }

      const pdbUrl = data.alphafold?.data?.pdb_url as string | undefined;
      if (pdbUrl && viewerReady) {
        await renderPdbFromUrl(pdbUrl, resi, label);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? `${err.message}. Ensure FastAPI backend is running on ${API_BASE_URL}.`
          : "Network error reaching Bio-Tools backend."
      );
    } finally {
      setLoading(false);
    }
  }

  // Initial load once 3Dmol is ready
  useEffect(() => {
    if (viewerReady) {
      loadProtein("BRAF", 600, "V600E");
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [viewerReady]);

  // Re-style viewer when colorMode or selectedResidue changes
  useEffect(() => {
    if (viewerRef.current && pdbTextRef.current) {
      const v = viewerRef.current;
      v.clear();
      v.addModel(pdbTextRef.current, "pdb");
      applyViewerStyle(v, colorMode, selectedResidue, mutationLabel);
    }
  }, [colorMode, selectedResidue, mutationLabel]);

  const uniprotData = bundle?.uniprot?.data as Record<string, unknown> | undefined;
  const afData = bundle?.alphafold?.data as Record<string, unknown> | undefined;
  const domains =
    (uniprotData?.domains as Array<{ name: string; start: number; end: number }>) ||
    [];
  const seqLength = Number(uniprotData?.length || 1);

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      <div className="space-y-5 lg:col-span-8">
        {/* Exemplars & Search Bar */}
        <div className="rounded-2xl border border-slate-800 bg-[#0c1323] p-4 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold text-slate-400">
              Clinical Exemplars:
            </span>
            {EXEMPLARS.map((ex) => (
              <button
                key={ex.accession}
                onClick={() => {
                  setQueryInput(ex.gene);
                  setSelectedResidue(ex.residuePos);
                  setMutationLabel(ex.mutationLabel);
                  loadProtein(ex.gene, ex.residuePos, ex.mutationLabel);
                }}
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition ${
                  uniprotData?.accession === ex.accession
                    ? "border-cyan-400 bg-cyan-500/20 text-cyan-200"
                    : "border-slate-800 bg-slate-900 text-slate-300 hover:border-slate-700"
                }`}
              >
                {ex.gene} <span className="text-rose-300">{ex.mutationLabel}</span>
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              loadProtein(queryInput, selectedResidue, mutationLabel);
            }}
            className="grid gap-2 sm:grid-cols-12"
          >
            <div className="relative sm:col-span-6">
              <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-500" />
              <input
                type="text"
                value={queryInput}
                onChange={(e) => setQueryInput(e.target.value)}
                placeholder="Gene symbol (e.g., KRAS) or UniProt ID (P01116)"
                className="w-full rounded-xl border border-slate-800 bg-slate-900 pl-9 pr-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none"
              />
            </div>
            <input
              type="number"
              min={1}
              value={selectedResidue}
              onChange={(e) => {
                const pos = Number(e.target.value);
                setSelectedResidue(pos);
                setMutationLabel(`Res ${pos}`);
              }}
              placeholder="Residue #"
              className="rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-white focus:border-cyan-500 focus:outline-none sm:col-span-3"
            />
            <button
              type="submit"
              disabled={loading}
              className="flex items-center justify-center gap-1.5 rounded-xl bg-cyan-600 px-4 py-2 text-xs font-semibold text-white transition hover:bg-cyan-500 disabled:opacity-50 sm:col-span-3"
            >
              {loading ? (
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
              ) : (
                <Atom className="h-3.5 w-3.5" />
              )}
              Fetch Live 3D
            </button>
          </form>
        </div>

        {/* 3D Molecular Canvas */}
        <div className="relative overflow-hidden rounded-2xl border border-slate-800 bg-[#060a14]">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 bg-slate-950/90 px-4 py-2.5 text-xs">
            <div className="flex items-center gap-2">
              <span className="font-bold text-white">
                {String(uniprotData?.gene_symbol || "Loading...")}
              </span>
              {Boolean(uniprotData?.accession) && (
                <span className="rounded bg-slate-800 px-1.5 py-0.5 font-mono text-[11px] text-cyan-300">
                  {String(uniprotData?.accession)}
                </span>
              )}
              {Boolean(afData?.global_plddt) && (
                <span className="rounded-full bg-blue-500/20 px-2 py-0.5 text-[11px] font-semibold text-blue-300">
                  Mean pLDDT: {String(afData?.global_plddt)}
                </span>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                onClick={() =>
                  setColorMode(colorMode === "plddt" ? "spectrum" : "plddt")
                }
                className="rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 text-[11px] text-slate-300 hover:text-white"
              >
                Color: {colorMode === "plddt" ? "AlphaFold pLDDT" : "N→C Spectrum"}
              </button>
              <button
                onClick={() => viewerRef.current?.zoomTo({ resi: selectedResidue }, 500)}
                className="flex items-center gap-1 rounded-lg border border-rose-500/40 bg-rose-500/15 px-2.5 py-1 text-[11px] text-rose-200 hover:bg-rose-500/25"
              >
                <Focus className="h-3 w-3" />
                Zoom to {mutationLabel}
              </button>
              <button
                onClick={() => viewerRef.current?.zoomTo(undefined, 400)}
                className="rounded-lg border border-slate-800 bg-slate-900 px-2.5 py-1 text-[11px] text-slate-300 hover:text-white"
              >
                Reset View
              </button>
              <button
                onClick={() => {
                  const next = !spinning;
                  setSpinning(next);
                  viewerRef.current?.spin(next ? "y" : false);
                }}
                className={`flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] ${
                  spinning
                    ? "border-cyan-500/50 bg-cyan-500/20 text-cyan-200"
                    : "border-slate-800 bg-slate-900 text-slate-300"
                }`}
              >
                <RotateCw className="h-3 w-3" />
                Spin
              </button>
            </div>
          </div>

          <div
            ref={containerRef}
            className="relative h-[400px] w-full"
          />

          {(loading || pdbLoading) && (
            <div className="absolute inset-0 top-11 flex flex-col items-center justify-center bg-slate-950/75 backdrop-blur-xs">
              <Loader2 className="h-7 w-7 animate-spin text-cyan-400" />
              <p className="mt-2 text-xs text-slate-300">
                Fetching live UniProt metadata &amp; AlphaFold 3D coordinates...
              </p>
            </div>
          )}

          {errorMsg && (
            <div className="border-t border-rose-500/40 bg-rose-950/50 px-4 py-2.5 text-xs text-rose-200">
              {errorMsg}
            </div>
          )}

          {/* AlphaFold pLDDT Legend */}
          <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-800 bg-slate-950/90 px-4 py-2 text-[11px] text-slate-400">
            <div className="flex flex-wrap items-center gap-3">
              <span className="font-semibold text-slate-300">pLDDT Confidence:</span>
              <span className="flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-[#0053d6]" /> Very High (&gt;90)
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-[#65cbf3]" /> Confident (70–90)
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-[#ffdb13]" /> Low (50–70)
              </span>
              <span className="flex items-center gap-1">
                <span className="h-2.5 w-2.5 rounded-full bg-[#ff7d45]" /> Very Low / Disordered (&lt;50)
              </span>
            </div>
            <span className="text-rose-300 font-medium">● Highlighted Residue: {mutationLabel}</span>
          </div>
        </div>

        {/* Grounded Provenance & Domain Architecture Card */}
        {uniprotData && (
          <div className="rounded-2xl border border-slate-800 bg-[#0c1323] p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-bold text-white">
                  {String(uniprotData.protein_name)}
                </h3>
                <p className="text-xs text-slate-400">
                  {String(uniprotData.organism)} • {String(uniprotData.length)} aa •{" "}
                  {Number(uniprotData.mass_da || 0).toLocaleString()} Da
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                {bundle?.uniprot?.provenance?.url && (
                  <a
                    href={bundle.uniprot.provenance.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-2.5 py-1 text-[11px] font-medium text-emerald-300 hover:bg-emerald-500/20"
                  >
                    <ShieldCheck className="h-3.5 w-3.5" />
                    UniProt Provenance
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
                {bundle?.alphafold?.provenance?.url && (
                  <a
                    href={bundle.alphafold.provenance.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1 rounded-lg border border-cyan-500/40 bg-cyan-500/10 px-2.5 py-1 text-[11px] font-medium text-cyan-300 hover:bg-cyan-500/20"
                  >
                    AlphaFold DB
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>
            </div>

            <p className="text-xs leading-relaxed text-slate-300">
              {String(uniprotData.function || "")}
            </p>

            {/* Linear Domain Bar with Mutation Marker */}
            {domains.length > 0 && (
              <div className="space-y-2 pt-1">
                <div className="flex justify-between text-[11px] text-slate-400">
                  <span>Annotated Domains (1 → {seqLength} aa)</span>
                  <span className="text-rose-300">
                    Marker: Residue {selectedResidue}
                  </span>
                </div>
                <div className="relative h-7 w-full rounded-lg bg-slate-900 border border-slate-800 overflow-hidden">
                  {domains.map((d, idx) => {
                    const left = (d.start / seqLength) * 100;
                    const width = Math.max(4, ((d.end - d.start) / seqLength) * 100);
                    return (
                      <div
                        key={idx}
                        title={`${d.name} (${d.start}–${d.end})`}
                        style={{ left: `${left}%`, width: `${width}%` }}
                        className="absolute top-1 bottom-1 rounded bg-cyan-500/30 border border-cyan-400/50 px-1.5 text-[10px] text-cyan-100 truncate flex items-center"
                      >
                        {d.name}
                      </div>
                    );
                  })}
                  {selectedResidue > 0 && selectedResidue <= seqLength && (
                    <div
                      style={{ left: `${(selectedResidue / seqLength) * 100}%` }}
                      className="absolute top-0 bottom-0 w-0.5 bg-rose-400 shadow-[0_0_8px_#fb7185]"
                    />
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Structure Explainer Agent */}
      <div className="lg:col-span-4">
        <SocraticTutorPanel
          lessonId="structure-mutation-inspector"
          workspaceState={{
            gene_symbol: uniprotData?.gene_symbol || queryInput,
            accession: uniprotData?.accession,
            global_plddt: afData?.global_plddt,
            mutation: mutationLabel,
            residue: selectedResidue,
          }}
          title="Level 2: Structure Explainer Agent"
          quickPrompts={[
            "How should I interpret low pLDDT (<50) regions?",
            "Why is this missense mutation structurally impactful?",
            "How does UniProt numbering relate to PDB numbering?",
          ]}
        />
      </div>
    </div>
  );
}
