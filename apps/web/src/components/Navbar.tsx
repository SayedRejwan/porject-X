"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import {
  Activity,
  Atom,
  BookOpen,
  Cpu,
  Dna,
  GitBranch,
} from "lucide-react";
import { checkApiHealth } from "@/lib/api";

const NAV_ITEMS = [
  { href: "/", label: "Course Hub", icon: BookOpen },
  { href: "/learn/enzyme-kinetics-ode", label: "Part 1: ODE Lab", icon: Activity },
  { href: "/learn/structure-mutation-inspector", label: "Part 2: 3D Structure", icon: Atom },
  { href: "/studio", label: "Part 3: Agent Studio", icon: Cpu },
];

export function Navbar() {
  const pathname = usePathname();
  const [apiOnline, setApiOnline] = useState<boolean | null>(null);

  useEffect(() => {
    let mounted = true;
    checkApiHealth().then((ok) => {
      if (mounted) setApiOnline(ok);
    });
    return () => {
      mounted = false;
    };
  }, []);

  return (
    <header className="sticky top-0 z-50 border-b border-slate-800/80 bg-[#070b14]/90 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2.5 group">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-violet-500 via-cyan-500 to-emerald-400 p-[1px] shadow-lg shadow-cyan-500/20">
            <div className="flex h-full w-full items-center justify-center rounded-[11px] bg-[#0b1222]">
              <Dna className="h-5 w-5 text-cyan-300 transition-transform group-hover:rotate-12" />
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-bold tracking-wide text-white">
                PROJECT X
              </span>
              <span className="rounded-full border border-violet-500/40 bg-violet-500/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-violet-300">
                Phase 1 MVP
              </span>
            </div>
            <p className="text-[11px] text-slate-400">
              Computational Biology × Agentic AI
            </p>
          </div>
        </Link>

        <nav className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const active =
              item.href === "/"
                ? pathname === "/"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-medium transition-colors ${
                  active
                    ? "bg-cyan-500/15 text-cyan-300 ring-1 ring-cyan-500/40"
                    : "text-slate-300 hover:bg-slate-800/70 hover:text-white"
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-3">
          <div
            className="flex items-center gap-1.5 rounded-full border border-slate-800 bg-slate-900/90 px-2.5 py-1 text-[11px]"
            title="FastAPI Bio-Tools Backend Status (localhost:8000)"
          >
            <span
              className={`h-2 w-2 rounded-full ${
                apiOnline === null
                  ? "bg-slate-500 animate-pulse"
                  : apiOnline
                  ? "bg-emerald-400 shadow-[0_0_8px_#34d399]"
                  : "bg-amber-400"
              }`}
            />
            <span className="text-slate-300">
              {apiOnline === null
                ? "Checking API"
                : apiOnline
                ? "Bio-API Live"
                : "API Offline"}
            </span>
          </div>
          <a
            href="https://github.com/SayedRejwan/porject-X"
            target="_blank"
            rel="noreferrer"
            className="hidden items-center gap-1 rounded-lg border border-slate-800 bg-slate-900/70 px-2.5 py-1.5 text-xs text-slate-300 hover:border-slate-700 hover:text-white sm:flex"
          >
            <GitBranch className="h-3.5 w-3.5" />
            GitHub
          </a>
        </div>
      </div>

      {/* Mobile Nav */}
      <div className="flex gap-1 overflow-x-auto border-t border-slate-800/70 px-3 py-2 md:hidden">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex shrink-0 items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium ${
                active
                  ? "bg-cyan-500/15 text-cyan-300 ring-1 ring-cyan-500/40"
                  : "text-slate-300 bg-slate-900/60"
              }`}
            >
              <Icon className="h-3.5 w-3.5" />
              {item.label}
            </Link>
          );
        })}
      </div>
    </header>
  );
}
