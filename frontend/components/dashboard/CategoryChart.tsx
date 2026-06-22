"use client";

import { useQuery } from "@tanstack/react-query";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { getByCategory } from "@/lib/api";
import { fmt, CHART_COLORS } from "@/lib/utils";
import type { CategoryData } from "@/lib/types";

export function CategoryChart() {
  const { data, isLoading } = useQuery<{ data: CategoryData[] }>({
    queryKey: ["by-category"],
    queryFn:  () => getByCategory().then((r) => r.data),
  });

  return (
    <div className="card">
      <h3 className="text-sm font-semibold text-slate-200 mb-1">Revenue by Category</h3>
      <p className="text-xs text-slate-500 mb-5">Share of total revenue per product category</p>

      {isLoading ? (
        <div className="h-52 bg-surface-border/20 rounded-lg animate-pulse" />
      ) : (
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie
              data={data?.data ?? []}
              dataKey="revenue"
              nameKey="category"
              cx="50%"
              cy="50%"
              innerRadius={55}
              outerRadius={85}
              paddingAngle={3}
            >
              {(data?.data ?? []).map((_, i) => (
                <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip
              formatter={(v: number) => [fmt.currency(v), "Revenue"]}
              contentStyle={{ background: "#161b27", border: "1px solid #1e2537", borderRadius: "8px" }}
              labelStyle={{ color: "#94a3b8" }}
            />
            <Legend wrapperStyle={{ fontSize: "11px", color: "#64748b" }} />
          </PieChart>
        </ResponsiveContainer>
      )}
    </div>
  );
}
