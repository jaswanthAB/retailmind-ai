"use client";

import { useState, useRef, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { Send, Sparkles, Bot, User, Code2, Table, Loader2, Zap } from "lucide-react";
import ReactMarkdown from "react-markdown";
import { chatWithAI, getAISuggestions } from "@/lib/api";
import { cn } from "@/lib/utils";
import type { ChatMessage, ChatResponse } from "@/lib/types";

/** Animates word-by-word so markdown never breaks mid-token */
function TypewriterText({ text, speed = 30 }: { text: string; speed?: number }) {
  const words = text.split(" ");
  const [count, setCount] = useState(0);

  useEffect(() => {
    setCount(0);
    let i = 0;
    const timer = setInterval(() => {
      i++;
      setCount(i);
      if (i >= words.length) clearInterval(timer);
    }, speed);
    return () => clearInterval(timer);
  }, [text]);

  return (
    <ReactMarkdown className="ai-prose">
      {words.slice(0, count).join(" ")}
    </ReactMarkdown>
  );
}

function genId() { return Math.random().toString(36).slice(2); }

export default function AIChatPage() {
  const [messages, setMessages]     = useState<ChatMessage[]>([]);
  const [input, setInput]           = useState("");
  const [loading, setLoading]       = useState(false);
  const [latestAIId, setLatestAIId] = useState<string | null>(null);
  const bottomRef                   = useRef<HTMLDivElement>(null);

  const { data: suggestionsData } = useQuery<{ suggestions: string[] }>({
    queryKey: ["ai-suggestions"],
    queryFn:  () => getAISuggestions().then((r) => r.data),
  });

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const send = async (question?: string) => {
    const q = (question ?? input).trim();
    if (!q || loading) return;
    setInput("");
    const userMsg: ChatMessage = { id: genId(), role: "user", content: q, timestamp: new Date() };
    setMessages((m) => [...m, userMsg]);
    setLoading(true);
    try {
      const res: ChatResponse = await chatWithAI(q).then((r) => r.data);
      const aiId = genId();
      setLatestAIId(aiId);
      setMessages((m) => [...m, {
        id: aiId, role: "assistant",
        content: res.insight, sql: res.sql, rows: res.rows, timestamp: new Date(),
      }]);
    } catch {
      setMessages((m) => [...m, {
        id: genId(), role: "assistant",
        content: "Error connecting to the AI service. Make sure the backend is running.",
        timestamp: new Date(),
      }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-screen relative" style={{ zIndex: 1 }}>

      {/* Header */}
      <div
        className="px-8 pt-8 pb-6 relative"
        style={{ background: "linear-gradient(180deg, rgba(124,58,237,0.07) 0%, transparent 100%)", borderBottom: "1px solid rgba(139,92,246,0.08)" }}
      >
        <div
          className="absolute top-0 right-0 w-64 h-64 pointer-events-none"
          style={{ background: "radial-gradient(circle, rgba(124,58,237,0.1) 0%, transparent 70%)", transform: "translate(20%,-40%)" }}
        />
        <div className="flex items-center gap-2 mb-3">
          <span className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full" style={{ background: "rgba(124,58,237,0.15)", color: "#a78bfa", border: "1px solid rgba(124,58,237,0.25)" }}>
            <Zap className="w-3 h-3" /> Groq Llama 3.3-70B
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1 rounded-full" style={{ background: "rgba(99,102,241,0.1)", color: "#818cf8", border: "1px solid rgba(99,102,241,0.2)" }}>
            Text-to-SQL · RAG
          </span>
        </div>
        <h1 className="text-2xl font-bold text-white">AI Co-Pilot</h1>
        <p className="text-sm text-slate-400 mt-1">Ask anything about your retail & finance data in plain English</p>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto px-8 py-6 space-y-7">
        {messages.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full gap-6 animate-fade-in">
            <div
              className="w-20 h-20 rounded-2xl flex items-center justify-center animate-float"
              style={{ background: "linear-gradient(135deg, rgba(124,58,237,0.3), rgba(109,40,217,0.1))", border: "1px solid rgba(139,92,246,0.3)", boxShadow: "0 0 40px rgba(124,58,237,0.15)" }}
            >
              <Sparkles className="w-9 h-9 text-violet-400" />
            </div>
            <div className="text-center">
              <h2 className="text-xl font-bold text-white mb-1">What would you like to know?</h2>
              <p className="text-sm text-slate-500">Powered by Llama 3.3-70B · DuckDB SQL · ChromaDB RAG</p>
            </div>
            <div className="grid grid-cols-2 gap-2.5 max-w-2xl w-full">
              {(suggestionsData?.suggestions ?? []).slice(0, 6).map((s) => (
                <button
                  key={s}
                  onClick={() => send(s)}
                  className="text-left text-xs text-slate-400 rounded-xl px-4 py-3 transition-all duration-200 hover:text-slate-200 hover:scale-[1.02]"
                  style={{ background: "rgba(15,10,40,0.6)", border: "1px solid rgba(139,92,246,0.12)", backdropFilter: "blur(10px)" }}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg) => (
          <div key={msg.id} className={cn("flex gap-3 animate-slide-up", msg.role === "user" && "flex-row-reverse")}>
            <div
              className="w-8 h-8 rounded-xl flex items-center justify-center shrink-0"
              style={msg.role === "user"
                ? { background: "linear-gradient(135deg, #7c3aed, #6d28d9)" }
                : { background: "rgba(15,10,40,0.8)", border: "1px solid rgba(139,92,246,0.2)" }
              }
            >
              {msg.role === "user"
                ? <User className="w-4 h-4 text-white" />
                : <Bot className="w-4 h-4 text-violet-400" />
              }
            </div>

            <div className={cn("max-w-[75%] space-y-2", msg.role === "user" && "items-end flex flex-col")}>
              <div
                className="rounded-2xl px-5 py-4 text-sm"
                style={msg.role === "user"
                  ? { background: "linear-gradient(135deg, #7c3aed, #6d28d9)", color: "white", boxShadow: "0 4px 20px rgba(124,58,237,0.3)" }
                  : { background: "rgba(15,10,40,0.7)", border: "1px solid rgba(139,92,246,0.12)", color: "#cbd5e1", backdropFilter: "blur(10px)" }
                }
              >
                {msg.role === "assistant" && msg.id === latestAIId
                  ? <TypewriterText text={msg.content} />
                  : <ReactMarkdown className="ai-prose">{msg.content}</ReactMarkdown>
                }
              </div>

              {msg.sql && (
                <details className="w-full">
                  <summary className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer hover:text-slate-400 transition-colors">
                    <Code2 className="w-3 h-3" /> View generated SQL
                  </summary>
                  <pre className="sql-block mt-2">{msg.sql}</pre>
                </details>
              )}

              {msg.rows && msg.rows.length > 0 && (
                <details className="w-full">
                  <summary className="flex items-center gap-1.5 text-xs text-slate-600 cursor-pointer hover:text-slate-400 transition-colors">
                    <Table className="w-3 h-3" /> View data ({msg.rows.length} rows)
                  </summary>
                  <div className="mt-2 overflow-x-auto rounded-xl" style={{ border: "1px solid rgba(139,92,246,0.12)" }}>
                    <table className="w-full text-xs">
                      <thead>
                        <tr style={{ borderBottom: "1px solid rgba(139,92,246,0.12)", background: "rgba(0,0,0,0.3)" }}>
                          {Object.keys(msg.rows[0]).map((k) => (
                            <th key={k} className="px-3 py-2 text-left text-slate-500 font-medium whitespace-nowrap">{k}</th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {msg.rows.slice(0, 20).map((row, i) => (
                          <tr key={i} style={{ borderBottom: "1px solid rgba(139,92,246,0.05)" }}>
                            {Object.values(row).map((v, j) => (
                              <td key={j} className="px-3 py-2 text-slate-400 whitespace-nowrap">{String(v ?? "—")}</td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </details>
              )}
            </div>
          </div>
        ))}

        {loading && (
          <div className="flex gap-3 animate-fade-in">
            <div className="w-8 h-8 rounded-xl flex items-center justify-center" style={{ background: "rgba(15,10,40,0.8)", border: "1px solid rgba(139,92,246,0.2)" }}>
              <Bot className="w-4 h-4 text-violet-400" />
            </div>
            <div className="rounded-2xl px-4 py-3 flex items-center gap-2" style={{ background: "rgba(15,10,40,0.7)", border: "1px solid rgba(139,92,246,0.12)" }}>
              <Loader2 className="w-4 h-4 text-violet-400 animate-spin" />
              <span className="text-sm text-slate-400">Analysing your data…</span>
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="px-8 py-5" style={{ borderTop: "1px solid rgba(139,92,246,0.08)", background: "rgba(6,4,20,0.8)", backdropFilter: "blur(20px)" }}>
        <form onSubmit={(e) => { e.preventDefault(); send(); }} className="flex gap-3">
          <input
            className="input flex-1"
            placeholder="Ask anything… e.g. 'Which category has the highest margin?'"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
          />
          <button type="submit" className="btn-primary" disabled={loading || !input.trim()}>
            <Send className="w-4 h-4" />
            Send
          </button>
        </form>
        <p className="text-[10px] text-slate-700 mt-2 text-center">
          LLM → Text-to-SQL → DuckDB → AI Insight · Groq Llama 3.3-70B · Zero cost
        </p>
      </div>
    </div>
  );
}
