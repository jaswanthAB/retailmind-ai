"use client";

import { useQuery } from "@tanstack/react-query";
import { TrendingUp, TrendingDown, DollarSign, ShoppingCart, Users, Package } from "lucide-react";
import { getKPIs } from "@/lib/api";
import { fmt, cn } from "@/lib/utils";
import type { KPIs } from "@/lib/types";

interface KPICardProps {
  label:   string;
  value:   string;
  change?: number;
  icon:    React.ElementType;
  gradient: string;
  glow:    string;
}

function KPICard({ label, value, change, icon: Icon, gradient, glow }: KPICardProps) {
  const up = (change ?? 0) >= 0;
  return (
    <div
      className="relative rounded-2xl p-5 overflow-hidden transition-all duration-300 hover:scale-[1.02] animate-slide-up cursor-default"
      style={{
        background: "rgba(15, 10, 40, 0.7)",
        border: "1px solid rgba(139, 92, 246, 0.12)",
        backdropFilter: "blur(12px)",
      }}
      onMouseEnter={e => {
        (e.currentTarget as HTMLDivElement).style.borderColor = `${glow}50`;
        (e.currentTarget as HTMLDivElement).style.boxShadow = `0 0 30px ${glow}15`;
      }}
      onMouseLeave={e => {
        (e.currentTarget as HTMLDivElement).style.borderColor = "rgba(139, 92, 246, 0.12)";
        (e.currentTarget as HTMLDivElement).style.boxShadow = "none";
      }}
    >
      {/* Background gradient blob */}
      <div
        className="absolute top-0 right-0 w-24 h-24 rounded-full pointer-events-none"
        style={{ background: `radial-gradient(circle, ${glow}18 0%, transparent 70%)`, transform: "translate(30%, -30%)" }}
      />

      <div className="flex items-start justify-between relative z-10">
        <div>
          <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-widest mb-2">{label}</p>
          <p className="text-2xl font-bold text-white mb-1.5">{value}</p>
          {change !== undefined && (
            <div className={cn("flex items-center gap-1 text-xs font-medium", up ? "text-emerald-400" : "text-red-400")}>
              {up ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
              {fmt.pct(change)} vs prev period
            </div>
          )}
        </div>
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
          style={{ background: gradient }}
        >
          <Icon className="w-5 h-5 text-white" />
        </div>
      </div>
    </div>
  );
}

function KPISkeleton() {
  return (
    <div className="rounded-2xl p-5 animate-pulse" style={{ background: "rgba(15,10,40,0.5)", border: "1px solid rgba(139,92,246,0.08)" }}>
      <div className="flex items-start justify-between">
        <div className="space-y-2">
          <div className="h-2.5 w-20 rounded-full bg-white/5" />
          <div className="h-7 w-28 rounded-lg bg-white/5" />
          <div className="h-2.5 w-24 rounded-full bg-white/5" />
        </div>
        <div className="w-10 h-10 rounded-xl bg-white/5" />
      </div>
    </div>
  );
}

export function KPICards() {
  const { data, isLoading } = useQuery<KPIs>({
    queryKey: ["kpis"],
    queryFn:  () => getKPIs().then((r) => r.data),
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-2 xl:grid-cols-3 gap-4">
        {Array.from({ length: 6 }).map((_, i) => <KPISkeleton key={i} />)}
      </div>
    );
  }

  if (!data) return null;

  const cards: KPICardProps[] = [
    { label: "Total Revenue",   value: fmt.compact(data.total_revenue),    change: data.mom_revenue_change, icon: DollarSign,   gradient: "linear-gradient(135deg, #7c3aed, #6d28d9)", glow: "#7c3aed" },
    { label: "Gross Profit",    value: fmt.compact(data.total_profit),                                       icon: TrendingUp,   gradient: "linear-gradient(135deg, #059669, #047857)", glow: "#10b981" },
    { label: "Avg Margin",      value: `${data.avg_margin_pct.toFixed(1)}%`,                                 icon: TrendingUp,   gradient: "linear-gradient(135deg, #0284c7, #0369a1)", glow: "#38bdf8" },
    { label: "Units Sold",      value: fmt.number(data.units_sold),                                          icon: ShoppingCart, gradient: "linear-gradient(135deg, #7c3aed, #a855f7)", glow: "#a855f7" },
    { label: "Customers",       value: fmt.number(data.unique_customers),                                    icon: Users,        gradient: "linear-gradient(135deg, #db2777, #be185d)", glow: "#f472b6" },
    { label: "Active SKUs",     value: fmt.number(data.active_skus),                                         icon: Package,      gradient: "linear-gradient(135deg, #d97706, #b45309)", glow: "#fbbf24" },
  ];

  return (
    <div className="grid grid-cols-2 xl:grid-cols-3 gap-4">
      {cards.map((c) => <KPICard key={c.label} {...c} />)}
    </div>
  );
}
