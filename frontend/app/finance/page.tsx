"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Cell,
} from "recharts";
import { PageHeader } from "@/components/layout/PageHeader";
import { getPnL, getMargins, getFinanceSummary } from "@/lib/api";
import { fmt } from "@/lib/utils";
import type { PnLRow, MarginRow } from "@/lib/types";

type Granularity = "weekly" | "monthly" | "quarterly";

export default function FinancePage() {
  const [granularity, setGranularity] = useState<Granularity>("monthly");

  const { data: summary } = useQuery({
    queryKey: ["finance-summary"],
    queryFn:  () => getFinanceSummary().then((r) => r.data),
  });

  const { data: pnl, isLoading: pLoading } = useQuery<{ data: PnLRow[] }>({
    queryKey: ["pnl", granularity],
    queryFn:  () => getPnL(granularity).then((r) => r.data),
  });

  const { data: margins } = useQuery<{ data: MarginRow[] }>({
    queryKey: ["margins"],
    queryFn:  () => getMargins().then((r) => r.data),
  });

  return (
    <div className="p-6 max-w-screen-2xl mx-auto animate-fade-in">
      <PageHeader
        title="Finance"
        subtitle="P&L · Margin analysis · Cohort revenue"
      />

      {/* Summary cards */}
      {summary && (
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-4 mb-4">
          {[
            { label: "Gross Revenue",  value: fmt.compact(summary.total_revenue) },
            { label: "Total COGS",     value: fmt.compact(summary.total_cogs) },
            { label: "Gross Profit",   value: fmt.compact(summary.gross_profit) },
            { label: "Avg Margin",     value: `${summary.avg_margin.toFixed(1)}%` },
          ].map(({ label, value }) => (
            <div key={label} className="card text-center">
              <p className="text-xs text-slate-500 uppercase tracking-wide">{label}</p>
              <p className="text-2xl font-bold text-slate-100 mt-1">{value}</p>
            </div>
          ))}
        </div>
      )}

      {/* P&L Chart */}
      <div className="card mb-4">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h3 className="text-sm font-semibold text-slate-200">Profit & Loss</h3>
            <p className="text-xs text-slate-500 mt-0.5">Revenue vs COGS vs Gross Profit</p>
          </div>
          <div className="flex gap-1 p-1 bg-surface rounded-lg border border-surface-border">
            {(["weekly", "monthly", "quarterly"] as Granularity[]).map((g) => (
              <button
                key={g}
                onClick={() => setGranularity(g)}
                className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
                  granularity === g ? "bg-brand-600 text-white" : "text-slate-400 hover:text-slate-200"
                }`}
              >
                {g.charAt(0).toUpperCase() + g.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {pLoading ? (
          <div className="h-72 bg-surface-border/20 rounded-lg animate-pulse" />
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <BarChart data={pnl?.data ?? []} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e2537" />
              <XAxis dataKey="period" tick={{ fill: "#64748b", fontSize: 10 }} tickLine={false} axisLine={false} />
              <YAxis tickFormatter={(v) => fmt.compact(v)} tick={{ fill: "#64748b", fontSize: 11 }} tickLine={false} axisLine={false} />
              <Tooltip
                formatter={(v: number, name: string) => [fmt.currency(v), name]}
                contentStyle={{ background: "#161b27", border: "1px solid #1e2537", borderRadius: "8px" }}
              />
              <Bar dataKey="gross_revenue" name="Revenue"      fill="#6172f3" radius={[4, 4, 0, 0]} />
              <Bar dataKey="total_cogs"    name="COGS"         fill="#f87171" radius={[4, 4, 0, 0]} />
              <Bar dataKey="gross_profit"  name="Gross Profit" fill="#34d399" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        )}
      </div>

      {/* Margin by category */}
      <div className="card">
        <h3 className="text-sm font-semibold text-slate-200 mb-1">Gross Margin by Category</h3>
        <p className="text-xs text-slate-500 mb-4">Profitability ranking across product lines</p>

        <div className="space-y-3">
          {(margins?.data ?? []).map((m) => (
            <div key={m.category} className="flex items-center gap-4">
              <p className="text-xs text-slate-300 w-32 truncate">{m.category}</p>
              <div className="flex-1 h-2 bg-surface rounded-full overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-brand-600 to-emerald-500 transition-all duration-700"
                  style={{ width: `${Math.min(m.margin_pct, 100)}%` }}
                />
              </div>
              <p className="text-xs font-semibold text-slate-200 w-14 text-right">
                {m.margin_pct.toFixed(1)}%
              </p>
              <p className="text-xs text-slate-500 w-20 text-right">{fmt.compact(m.revenue)}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
