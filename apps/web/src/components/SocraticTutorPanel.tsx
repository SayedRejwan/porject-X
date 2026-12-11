"use client";

import { useState } from "react";
import { Bot, Send, Sparkles, HelpCircle } from "lucide-react";
import { askSocraticTutor, TutorResponse } from "@/lib/api";

interface SocraticTutorPanelProps {
  lessonId: string;
  workspaceState: Record<string, unknown>;
  quickPrompts: string[];
  title?: string;
}

interface ChatEntry {
  role: "user" | "assistant";
  content: string;
  agentRole?: string;
  questions?: string[];
  tags?: string[];
}

export function SocraticTutorPanel({
  lessonId,
  workspaceState,
  quickPrompts,
  title = "Socratic Bio-Tutor",
}: SocraticTutorPanelProps) {
  const [messages, setMessages] = useState<ChatEntry[]>([
    {
      role: "assistant",
      agentRole: "Socratic Bio-Tutor • Context-Aware",
      content:
        "I can see your live lab parameters. Ask a biological question—I'll guide your intuition step by step instead of dumping answers.",
      questions: quickPrompts.slice(0, 1),
      tags: ["Live Telemetry Connected"],
    },
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);

  async function sendMessage(text: string) {
    const trimmed = text.trim();
    if (!trimmed || loading) return;

    setMessages((prev) => [...prev, { role: "user", content: trimmed }]);
    setInput("");
    setLoading(true);

    const res: TutorResponse = await askSocraticTutor({
      lesson_id: lessonId,
      message: trimmed,
      hint_level: 1,
      workspace_state: workspaceState,
    });

    setMessages((prev) => [
      ...prev,
      {
        role: "assistant",
        agentRole: res.agent_role,
        content: res.reply,
        questions: res.guiding_questions,
        tags: res.concept_tags,
      },
    ]);
    setLoading(false);
  }

  return (
    <div className="flex h-full flex-col rounded-2xl border border-slate-800 bg-[#0c1323] overflow-hidden">
      <div className="flex items-center justify-between border-b border-slate-800 bg-slate-900/60 px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-violet-500/20 text-violet-300">
            <Bot className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-xs font-semibold text-white">{title}</h3>
            <p className="text-[11px] text-slate-400">
              Reads live sliders, mutations & traces
            </p>
          </div>
        </div>
        <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-medium text-emerald-300">
          Socratic Mode
        </span>
      </div>

      {/* Quick Prompts */}
      <div className="flex flex-wrap gap-1.5 border-b border-slate-800/70 bg-slate-950/40 px-3 py-2">
        {quickPrompts.map((q) => (
          <button
            key={q}
            onClick={() => sendMessage(q)}
            disabled={loading}
            className="flex items-center gap-1 rounded-full border border-slate-800 bg-slate-900/80 px-2.5 py-1 text-[11px] text-slate-300 transition hover:border-violet-500/50 hover:text-violet-200 disabled:opacity-50"
          >
            <Sparkles className="h-3 w-3 text-violet-400" />
            <span className="truncate max-w-[210px]">{q}</span>
          </button>
        ))}
      </div>

      {/* Messages */}
      <div className="flex-1 space-y-3 overflow-y-auto p-4 max-h-[430px]">
        {messages.map((m, idx) => (
          <div
            key={idx}
            className={`rounded-xl p-3 text-xs leading-relaxed ${
              m.role === "user"
                ? "ml-6 bg-cyan-500/15 border border-cyan-500/30 text-cyan-100"
                : "mr-2 bg-slate-900/90 border border-slate-800 text-slate-200"
            }`}
          >
            {m.agentRole && (
              <div className="mb-1 text-[10px] font-semibold uppercase tracking-wider text-violet-300">
                {m.agentRole}
              </div>
            )}
            <p className="whitespace-pre-wrap">{m.content}</p>
            {m.questions && m.questions.length > 0 && (
              <div className="mt-2.5 space-y-1.5 border-t border-slate-800 pt-2">
                {m.questions.map((gq, qIdx) => (
                  <button
                    key={qIdx}
                    onClick={() => sendMessage(gq)}
                    className="flex w-full items-start gap-1.5 rounded-lg bg-slate-950/70 p-2 text-left text-[11px] text-cyan-200 hover:bg-slate-800/80"
                  >
                    <HelpCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cyan-400" />
                    <span>{gq}</span>
                  </button>
                ))}
              </div>
            )}
            {m.tags && m.tags.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1">
                {m.tags.map((tag) => (
                  <span
                    key={tag}
                    className="rounded bg-slate-800 px-1.5 py-0.5 text-[10px] text-slate-400"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
        {loading && (
          <div className="text-xs text-slate-400 animate-pulse">
            Analyzing your workspace state...
          </div>
        )}
      </div>

      {/* Input */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage(input);
        }}
        className="flex items-center gap-2 border-t border-slate-800 bg-slate-950/60 p-3"
      >
        <input
          type="text"
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder="Ask about your curve, mutation, or agent..."
          className="flex-1 rounded-lg border border-slate-800 bg-slate-900 px-3 py-2 text-xs text-white placeholder-slate-500 focus:border-violet-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="flex h-8 w-8 items-center justify-center rounded-lg bg-violet-600 text-white transition hover:bg-violet-500 disabled:opacity-40"
          aria-label="Send message"
        >
          <Send className="h-3.5 w-3.5" />
        </button>
      </form>
    </div>
  );
}
