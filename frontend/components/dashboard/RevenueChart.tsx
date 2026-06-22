"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, Legend,
} from "recharts";
import { getRevenueTrend } from "@/lib/api";
import { fmt } from "@/lib/utils";
import type { RevenueTrend } from "@/lib/types";

type Granularity = "daily" | "weekly" | "monthly";

const CustomTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="card text-xs shadow-xl">
      <p className="text-slate-400 mb-2">{label}</p>
      {payload.map((p: any) => (
        <div key={p.name} className="flex items-center gap-2 mb-1">
          <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
          <span className="text-slate-400 capitalize">{p.name}:</span>
          <span className="text-slate-200 font-medium">{fmt.currency(p.value)}</span>
        </div>
      ))}
    </div>
  );
};

export function RevenueChart() {
  const [granularity, setGranularity] = useState<Granularity>("daily");

  const { data, isLoading } = useQuery<{ data: RevenueTrend[] }>({
    queryKey:  ["revenue-trend", granularity],
    queryFn:   () => getRevenueTrend(granularity).then((r) => r.data),
  });

  return (
    <div className="card">
      <div className="flex items-center justify-between mb-5">
        <div>
          <h3 className="text-sm font-semibold text-slate-200">Revenue & Profit Trend</h3>
          <p className="text-xs text-slate-500 mt-0.5">Revenue vs profit over time</p>
        </div>
        <div className="flex gap-1 p-1 bg-surface rounded-lg border border-surface-border">
          {(["daily", "weekly", "monthly"] as Granularity[]).map((g) => (
            <button
              key={g}
              onClick={() => setGranularity(g)}
              className={`px-3 py-1 rounded-md text-xs font-medium transition-all ${
                granularity === g
                  ? "bg-brand-600 text-white"
                  : "text-slate-400 hover:text-slate-200"
              }`}
            >
              {g.charAt(0).toUpperCase() + g.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {isLoading ? (
        <div className="h-64 bg-surface-border/20 rounded-lg animate-pulse" />
      ) : (
        <ResponsiveContainer width="100%" height={260}>
          <AreaChart data={data?.data ?? []} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
            <defs>
              <linearGradient id="revGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#6172f3" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#6172f3" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="profGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%"  stopColor="#34d399" stopOpacity={0.3} />
                <stop offset="95%" stopColor="#34d399" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#1e2537" />
            <XAxis dataKey="period" tick={{ fill: "#64748b", fontSize: 11 }} tickLine={false} axisLine={false} />
            <YAxis tickFormatter={(v) => fmt.compact(v)} tick={{ fill: "#64748b", fontSize: 11 }} tickLine={false} axisLine={false} />
            <Tooltip content={<CustomTooltip />} />
            <Legend wrapperStyle={{ fontSize: "12px", color: "#94a3b8" }} />
            <Area type="monotone" dataKey="revenue" stroke="#6172f3" strokeWidth={2} fill="url(#revGrad)" dot={false} />
            <Area type="monotone" dataKey="profit"  stroke="#34d399" strokeWidth={2} fill="url(#profGrad)" dot={false} />
          </AreaChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
