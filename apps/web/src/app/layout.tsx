import type { Metadata } from "next";
import "./globals.css";
import { Navbar } from "@/components/Navbar";

export const metadata: Metadata = {
  title: "Project X — Computational Biology & Agentic AI Learning Platform",
  description:
    "Interactive dry-lab learning platform for Biotechnology, Bioinformatics, and Computational Biology with grounded Agentic AI workflows.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body className="antialiased selection:bg-cyan-500/30 selection:text-cyan-100">
        <Navbar />
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">{children}</main>
        <footer className="mt-16 border-t border-slate-800/80 py-6 text-center text-xs text-slate-500">
          Project X — Interactive Bio-AI Learning Platform (Phase 1 MVP) • Powered by
          live public APIs (UniProt, AlphaFold DB, EuropePMC, ChEMBL)
        </footer>
      </body>
    </html>
  );
}
