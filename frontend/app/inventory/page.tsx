"use client";

import { useQuery } from "@tanstack/react-query";
import { Package, AlertTriangle } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { getInventoryRisk, getDataSample } from "@/lib/api";
import { fmt } from "@/lib/utils";

export default function InventoryPage() {
  const { data: riskData, isLoading } = useQuery({
    queryKey: ["inventory-risk"],
    queryFn:  () => getInventoryRisk().then((r) => r.data),
  });

  const { data: allInventory } = useQuery({
    queryKey: ["inventory-sample"],
    queryFn:  () => getDataSample("inventory", 100).then((r) => r.data),
  });

  return (
    <div className="p-6 max-w-screen-xl mx-auto animate-fade-in">
      <PageHeader
        title="Inventory"
        subtitle="Stock levels · Reorder alerts · Sell-through rate"
        action={
          <div className="flex items-center gap-2">
            <span className="badge-red">{riskData?.at_risk?.length ?? 0} at risk</span>
          </div>
        }
      />

      {riskData?.at_risk?.length > 0 && (
        <div className="p-3 bg-red-500/5 border border-red-500/20 rounded-lg mb-4 flex items-center gap-2">
          <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
          <p className="text-sm text-red-300">
            <strong>{riskData.at_risk.length}</strong> products need immediate reordering
          </p>
        </div>
      )}

      {/* Risk items */}
      {(riskData?.at_risk ?? []).length > 0 && (
        <div className="card mb-4">
          <h3 className="text-sm font-semibold text-slate-200 mb-3">⚠️ Reorder Required</h3>
          <div className="space-y-2">
            {riskData.at_risk.map((item: any) => {
              const pct = Math.min(Math.round((item.stock_level / Math.max(item.reorder_point, 1)) * 100), 100);
              return (
                <div key={item.product_id} className="flex items-center gap-4 p-3 bg-surface rounded-lg">
                  <Package className="w-4 h-4 text-slate-500 shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-medium text-slate-200 truncate">{item.product_name}</p>
                    <div className="flex items-center gap-2 mt-1">
                      <div className="flex-1 h-1.5 bg-surface-border rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${pct <= 50 ? "bg-red-500" : "bg-amber-500"}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                      <span className="text-[10px] text-slate-500 whitespace-nowrap">{pct}% of reorder</span>
                    </div>
                  </div>
                  <div className="text-right shrink-0 space-y-0.5">
                    <p className="text-xs font-bold text-red-400">{item.stock_level} units</p>
                    <p className="text-[10px] text-slate-500">min: {item.reorder_point}</p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className="text-xs text-slate-300">{fmt.compact(item.unit_cost * item.reorder_point)}</p>
                    <p className="text-[10px] text-slate-500">reorder cost</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Full inventory table */}
      <div className="card overflow-hidden p-0">
        <div className="px-5 py-4 border-b border-surface-border">
          <h3 className="text-sm font-semibold text-slate-200">All Inventory</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="bg-surface border-b border-surface-border">
                {["Product", "Category", "Stock", "Reorder Point", "Status", "Unit Cost"].map((h) => (
                  <th key={h} className="px-4 py-3 text-left text-xs text-slate-400 font-medium whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {(allInventory?.data ?? []).map((item: any, i: number) => {
                const status = item.stock_level <= item.reorder_point
                  ? { label: "Critical", cls: "badge-red" }
                  : item.stock_level <= item.reorder_point * 1.5
                  ? { label: "Low",      cls: "badge-amber" }
                  : { label: "OK",       cls: "badge-green" };
                return (
                  <tr key={i} className="border-b border-surface-border/50 hover:bg-surface-hover transition-colors">
                    <td className="px-4 py-3 text-slate-200 font-medium">{item.product_name}</td>
                    <td className="px-4 py-3 text-slate-400">{item.category}</td>
                    <td className="px-4 py-3 font-semibold text-slate-100">{item.stock_level?.toLocaleString()}</td>
                    <td className="px-4 py-3 text-slate-400">{item.reorder_point}</td>
                    <td className="px-4 py-3"><span className={status.cls}>{status.label}</span></td>
                    <td className="px-4 py-3 text-slate-300">{fmt.currency(item.unit_cost)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {(allInventory?.data ?? []).length === 0 && (
            <p className="text-center text-slate-500 text-sm py-10">Upload inventory data to see results</p>
          )}
        </div>
      </div>
    </div>
  );
}
