"use client";

import { useQuery } from "@tanstack/react-query";
import {
  ComposedChart, Line, Bar, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, ReferenceLine, Area,
} from "recharts";
import { PageHeader } from "@/components/layout/PageHeader";
import { getForecast, getSegments, getInventoryRisk } from "@/lib/api";
import { fmt } from "@/lib/utils";
import type { ForecastResult, InventoryRiskItem } from "@/lib/types";

export default function AnalyticsPage() {
  const { data: forecast, isLoading: fLoading } = useQuery<ForecastResult>({
    queryKey: ["forecast"],
    queryFn:  () => getForecast(30).then((r) => r.data),
  });

  const { data: segments } = useQuery<{ summary: Record<string, number> }>({
    queryKey: ["segments"],
    queryFn:  () => getSegments().then((r) => r.data),
  });

  const { data: riskData } = useQuery<{ at_risk: InventoryRiskItem[] }>({
    queryKey: ["inventory-risk"],
    queryFn:  () => getInventoryRisk().then((r) => r.data),
  });

  const allPoints = [
    ...(forecast?.historical?.slice(-30) ?? []),
    ...(forecast?.forecast ?? []),
  ];

  const SEGMENT_COLORS: Record<string, string> = {
    Champions: "bg-brand-500",
    Loyal:     "bg-emerald-500",
    "At Risk": "bg-amber-500",
    Lost:      "bg-red-500",
  };

  return (
    <div className="p-6 max-w-screen-2xl mx-auto animate-fade-in">
      <PageHeader
        title="Analytics"
        subtitle="Demand forecasting · Customer segmentation · Inventory risk"
      />

      {/* Forecast chart */}
      <div className="card mb-4">
        <div className="mb-4">
          <h3 className="text-sm font-semibold text-slate-200">30-Day Revenue Forecast</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Holt-Winters exponential smoothing with 85–115% confidence band
          </p>
        </div>

        {fLoading ? (
          <div className="h-72 bg-surface-border/20 rounded-lg animate-pulse" />
        ) : (
          <ResponsiveContainer width="100%" height={280}>
            <ComposedChart data={allPoints} margin={{ top: 4, right: 4, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="forecastGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#6172f3" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#6172f3" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e2537" />
              <XAxis dataKey="date" tick={{ fill: "#64748b", fontSize: 10 }} tickLine={false} axisLine={false} interval="preserveStartEnd" />
              <YAxis tickFormatter={(v) => fmt.compact(v)} tick={{ fill: "#64748b", fontSize: 11 }} tickLine={false} axisLine={false} />
              <Tooltip
                formatter={(v: number, name: string) => [fmt.currency(v), name === "revenue" ? "Revenue" : name]}
                contentStyle={{ background: "#161b27", border: "1px solid #1e2537", borderRadius: "8px" }}
                labelStyle={{ color: "#94a3b8" }}
              />
              <ReferenceLine
                x={forecast?.historical?.slice(-1)[0]?.date}
                stroke="#4a4ee8"
                strokeDasharray="4 4"
                label={{ value: "Today", fill: "#6172f3", fontSize: 10 }}
              />
              <Area
                type="monotone"
                dataKey="revenue"
                stroke="#6172f3"
                strokeWidth={2}
                fill="url(#forecastGrad)"
                dot={(props: any) => {
                  if (props.payload?.type === "forecast") {
                    return <circle key={props.key} cx={props.cx} cy={props.cy} r={2} fill="#6172f3" fillOpacity={0.6} />;
                  }
                  return <g key={props.key} />;
                }}
              />
            </ComposedChart>
          </ResponsiveContainer>
        )}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
        {/* Customer Segments */}
        <div className="card">
          <h3 className="text-sm font-semibold text-slate-200 mb-1">Customer Segments</h3>
          <p className="text-xs text-slate-500 mb-4">RFM analysis: Recency · Frequency · Monetary</p>
          {segments?.summary ? (
            <div className="space-y-3">
              {Object.entries(segments.summary).map(([seg, count]) => {
                const total = Object.values(segments.summary).reduce((a, b) => a + b, 0);
                const pct   = ((count / total) * 100).toFixed(1);
                return (
                  <div key={seg}>
                    <div className="flex justify-between text-xs mb-1">
                      <span className="text-slate-300 font-medium">{seg}</span>
                      <span className="text-slate-400">{count} customers ({pct}%)</span>
                    </div>
                    <div className="h-2 bg-surface rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-700 ${SEGMENT_COLORS[seg] ?? "bg-slate-500"}`}
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="h-40 bg-surface-border/20 rounded-lg animate-pulse" />
          )}
        </div>

        {/* Inventory Risk */}
        <div className="card">
          <h3 className="text-sm font-semibold text-slate-200 mb-1">Inventory Risk</h3>
          <p className="text-xs text-slate-500 mb-4">Products near or below reorder point</p>
          {riskData?.at_risk ? (
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {riskData.at_risk.length === 0 ? (
                <p className="text-sm text-slate-500 text-center py-8">No inventory risk detected</p>
              ) : (
                riskData.at_risk.map((item) => {
                  const pct = Math.round((item.stock_level / Math.max(item.reorder_point, 1)) * 100);
                  const critical = pct <= 50;
                  return (
                    <div key={item.product_id} className="flex items-center gap-3 p-2.5 bg-surface rounded-lg">
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-medium text-slate-200 truncate">{item.product_name}</p>
                        <p className="text-[10px] text-slate-500">{item.category} · {item.sold_last_30} sold/30d</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className={`text-xs font-bold ${critical ? "text-red-400" : "text-amber-400"}`}>
                          {item.stock_level} left
                        </p>
                        <p className="text-[10px] text-slate-500">min {item.reorder_point}</p>
                      </div>
                      <span className={critical ? "badge-red" : "badge-amber"}>
                        {critical ? "Critical" : "Low"}
                      </span>
                    </div>
                  );
                })
              )}
            </div>
          ) : (
            <div className="h-40 bg-surface-border/20 rounded-lg animate-pulse" />
          )}
        </div>
      </div>
    </div>
  );
}
