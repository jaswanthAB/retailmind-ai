import { PageHeader }    from "@/components/layout/PageHeader";
import { KPICards }      from "@/components/dashboard/KPICards";
import { RevenueChart }  from "@/components/dashboard/RevenueChart";
import { CategoryChart } from "@/components/dashboard/CategoryChart";
import { TopProducts }   from "@/components/dashboard/TopProducts";
import { Zap, ArrowRight, Brain, Database, TrendingUp, Shield } from "lucide-react";
import Link from "next/link";

const FEATURES = [
  { icon: Brain,      label: "AI Text-to-SQL",      desc: "Ask questions in plain English",   color: "#7c3aed" },
  { icon: Database,   label: "DuckDB Analytics",     desc: "In-process OLAP at scale",         color: "#6366f1" },
  { icon: TrendingUp, label: "Demand Forecasting",   desc: "Holt-Winters time-series model",   color: "#8b5cf6" },
  { icon: Shield,     label: "Anomaly Detection",    desc: "Isolation Forest ML model",        color: "#a855f7" },
];

export default function DashboardPage() {
  return (
    <div className="relative min-h-screen animate-fade-in" style={{ zIndex: 1 }}>

      {/* ── Hero section ── */}
      <div
        className="relative px-8 pt-12 pb-10 overflow-hidden"
        style={{
          background: "linear-gradient(180deg, rgba(124,58,237,0.08) 0%, transparent 100%)",
          borderBottom: "1px solid rgba(139,92,246,0.08)",
        }}
      >
        {/* Glowing orb behind hero */}
        <div
          className="absolute top-0 right-0 w-96 h-96 pointer-events-none"
          style={{
            background: "radial-gradient(circle, rgba(124,58,237,0.12) 0%, transparent 70%)",
            transform: "translate(20%, -30%)",
          }}
        />
        <div
          className="absolute bottom-0 left-1/3 w-64 h-64 pointer-events-none"
          style={{
            background: "radial-gradient(circle, rgba(168,85,247,0.06) 0%, transparent 70%)",
          }}
        />

        {/* Badge */}
        <div className="flex items-center gap-2 mb-5">
          <span
            className="inline-flex items-center gap-1.5 text-xs font-medium px-3 py-1.5 rounded-full"
            style={{ background: "rgba(124,58,237,0.15)", color: "#a78bfa", border: "1px solid rgba(124,58,237,0.25)" }}
          >
            <span className="w-1.5 h-1.5 rounded-full bg-violet-400 animate-pulse" />
            Live Intelligence Platform
          </span>
        </div>

        {/* Headline */}
        <h1 className="text-4xl font-bold leading-tight mb-3">
          <span className="text-white">Retail & Finance</span>
          <br />
          <span className="gradient-text">Intelligence Co-Pilot</span>
        </h1>
        <p className="text-slate-400 text-base max-w-xl leading-relaxed mb-6">
          Upload your data, ask questions in plain English, and get AI-powered insights,
          demand forecasts, and anomaly alerts in seconds.
        </p>

        {/* CTAs */}
        <div className="flex items-center gap-3">
          <Link href="/ai-chat" className="btn-primary">
            <Zap className="w-4 h-4" />
            Ask AI Co-Pilot
          </Link>
          <Link
            href="/upload"
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-400 hover:text-white transition-colors"
          >
            Upload Data
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {/* Feature pills */}
        <div className="flex flex-wrap gap-3 mt-8">
          {FEATURES.map(({ icon: Icon, label, desc, color }) => (
            <div
              key={label}
              className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl transition-all duration-200 hover:scale-[1.02]"
              style={{
                background: "rgba(15, 10, 40, 0.6)",
                border: "1px solid rgba(139,92,246,0.12)",
                backdropFilter: "blur(10px)",
              }}
            >
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0"
                style={{ background: `${color}20` }}
              >
                <Icon className="w-3.5 h-3.5" style={{ color }} />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-200">{label}</p>
                <p className="text-[10px] text-slate-500">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Main content ── */}
      <div className="px-8 py-6 max-w-screen-2xl mx-auto">

        {/* KPIs */}
        <div className="mb-2">
          <p className="text-[11px] font-semibold text-slate-600 uppercase tracking-widest mb-4">Key Metrics</p>
          <KPICards />
        </div>

        {/* Charts row */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 mt-6">
          <div className="xl:col-span-2">
            <RevenueChart />
          </div>
          <CategoryChart />
        </div>

        {/* Bottom row */}
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 mt-4">
          <TopProducts />

          {/* Quick actions */}
          <div className="card">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-widest mb-1">Quick Actions</p>
            <p className="text-sm font-semibold text-slate-200 mb-4">Jump into your workflow</p>
            <div className="grid grid-cols-2 gap-2">
              {[
                { label: "Upload Sales CSV",  href: "/upload",    color: "#7c3aed" },
                { label: "View Forecasts",    href: "/analytics", color: "#6366f1" },
                { label: "P&L Report",        href: "/finance",   color: "#10b981" },
                { label: "Detect Anomalies",  href: "/anomalies", color: "#f59e0b" },
                { label: "AI Co-Pilot",       href: "/ai-chat",   color: "#a855f7" },
                { label: "Inventory Risk",    href: "/inventory", color: "#ef4444" },
              ].map(({ label, href, color }) => (
                <Link
                  key={href}
                  href={href}
                  className="group flex items-center justify-between rounded-xl px-3.5 py-3 text-xs font-medium transition-all duration-200 hover:scale-[1.02]"
                  style={{
                    background: `${color}10`,
                    border: `1px solid ${color}25`,
                    color: color,
                  }}
                >
                  {label}
                  <ArrowRight className="w-3 h-3 opacity-0 group-hover:opacity-100 transition-opacity -translate-x-1 group-hover:translate-x-0 duration-200" />
                </Link>
              ))}
            </div>
          </div>
        </div>

        {/* Footer tag */}
        <div className="flex items-center justify-center gap-2 mt-8 pb-4">
          <span className="text-[10px] text-slate-700">Built with</span>
          {["Next.js 15", "FastAPI", "DuckDB", "Groq LLaMA", "LangChain", "Polars"].map((t) => (
            <span key={t} className="text-[9px] px-1.5 py-0.5 rounded font-medium text-slate-700" style={{ border: "1px solid rgba(255,255,255,0.05)" }}>
              {t}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
