"use client";

import { useQuery } from "@tanstack/react-query";
import { getTopProducts } from "@/lib/api";
import { fmt } from "@/lib/utils";
import type { TopProduct } from "@/lib/types";

export function TopProducts() {
  const { data, isLoading } = useQuery<{ data: TopProduct[] }>({
    queryKey: ["top-products"],
    queryFn:  () => getTopProducts(8).then((r) => r.data),
  });

  const max = Math.max(...(data?.data ?? []).map((p) => p.revenue), 1);

  return (
    <div className="card">
      <h3 className="text-sm font-semibold text-slate-200 mb-1">Top Products</h3>
      <p className="text-xs text-slate-500 mb-4">By revenue contribution</p>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="flex justify-between mb-1">
                <div className="h-3 w-32 bg-surface-border rounded" />
                <div className="h-3 w-16 bg-surface-border rounded" />
              </div>
              <div className="h-1.5 bg-surface-border rounded-full" />
            </div>
          ))}
        </div>
      ) : (
        <div className="space-y-3">
          {(data?.data ?? []).map((p, i) => (
            <div key={`${p.product_id}-${i}`}>
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-bold text-slate-600 w-4">#{i + 1}</span>
                  <span className="text-xs text-slate-300 truncate max-w-[160px]">{p.product_name}</span>
                  <span className="badge-brand text-[10px]">{p.category}</span>
                </div>
                <span className="text-xs font-semibold text-slate-200">{fmt.compact(p.revenue)}</span>
              </div>
              <div className="h-1.5 bg-surface rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-brand-600 to-brand-400 rounded-full transition-all duration-700"
                  style={{ width: `${(p.revenue / max) * 100}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
