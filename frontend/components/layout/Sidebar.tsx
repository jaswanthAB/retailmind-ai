"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutDashboard, Upload, BarChart3, DollarSign,
  MessageSquareText, Package, AlertTriangle, Sparkles, Zap,
} from "lucide-react";
import { cn } from "@/lib/utils";

const NAV = [
  { label: "Dashboard",   href: "/",          icon: LayoutDashboard },
  { label: "Upload Data", href: "/upload",     icon: Upload },
  { label: "Analytics",   href: "/analytics",  icon: BarChart3 },
  { label: "Finance",     href: "/finance",    icon: DollarSign },
  { label: "Inventory",   href: "/inventory",  icon: Package },
  { label: "Anomalies",   href: "/anomalies",  icon: AlertTriangle },
  { label: "AI Co-Pilot", href: "/ai-chat",    icon: MessageSquareText, badge: "NEW" },
];

export function Sidebar() {
  const path = usePathname();

  return (
    <aside
      className="w-60 shrink-0 flex flex-col relative z-10"
      style={{
        background: "rgba(6, 4, 20, 0.95)",
        borderRight: "1px solid rgba(139, 92, 246, 0.1)",
        backdropFilter: "blur(20px)",
      }}
    >
      {/* Logo */}
      <div className="px-5 py-6" style={{ borderBottom: "1px solid rgba(139,92,246,0.1)" }}>
        <div className="flex items-center gap-3">
          <div
            className="w-9 h-9 rounded-xl flex items-center justify-center animate-pulse-glow"
            style={{ background: "linear-gradient(135deg, #7c3aed, #6d28d9)" }}
          >
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="text-sm font-bold text-white tracking-tight">RetailMind</p>
            <p className="text-[10px] font-medium" style={{ color: "#a78bfa" }}>AI Co-Pilot</p>
          </div>
        </div>

        {/* Live indicator */}
        <div className="flex items-center gap-1.5 mt-4 px-2 py-1.5 rounded-lg" style={{ background: "rgba(124,58,237,0.08)", border: "1px solid rgba(124,58,237,0.15)" }}>
          <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          <span className="text-[10px] text-slate-400">Backend connected</span>
          <span className="ml-auto text-[10px]" style={{ color: "#a78bfa" }}>8000</span>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 space-y-1">
        <p className="text-[10px] font-semibold text-slate-600 uppercase tracking-widest px-3 mb-3">Navigation</p>
        {NAV.map(({ label, href, icon: Icon, badge }) => {
          const active = path === href;
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all duration-200",
                active ? "nav-active" : "text-slate-500 hover:text-slate-200"
              )}
              style={!active ? { hover: {} } : {}}
            >
              <Icon className={cn("w-4 h-4 shrink-0", active ? "text-violet-400" : "text-slate-600")} />
              <span>{label}</span>
              {badge && (
                <span className="ml-auto text-[9px] font-bold px-1.5 py-0.5 rounded-full" style={{ background: "rgba(124,58,237,0.2)", color: "#a78bfa", border: "1px solid rgba(124,58,237,0.3)" }}>
                  {badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Tech stack pills */}
      <div className="px-4 py-4" style={{ borderTop: "1px solid rgba(139,92,246,0.1)" }}>
        <p className="text-[9px] font-semibold text-slate-600 uppercase tracking-widest mb-2">Powered by</p>
        <div className="flex flex-wrap gap-1">
          {["Groq", "DuckDB", "Polars", "LangChain"].map((t) => (
            <span key={t} className="text-[9px] px-1.5 py-0.5 rounded font-medium" style={{ background: "rgba(124,58,237,0.1)", color: "#7c6bc9", border: "1px solid rgba(124,58,237,0.15)" }}>
              {t}
            </span>
          ))}
        </div>

      </div>
    </aside>
  );
}
