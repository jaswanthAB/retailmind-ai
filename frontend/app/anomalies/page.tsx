"use client";

import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, ShieldCheck } from "lucide-react";
import { PageHeader } from "@/components/layout/PageHeader";
import { getAnomalies } from "@/lib/api";
import { fmt, cn } from "@/lib/utils";
import type { Anomaly } from "@/lib/types";

export default function AnomaliesPage() {
  const { data, isLoading } = useQuery<{ anomalies: Anomaly[] }>({
    queryKey: ["anomalies"],
    queryFn:  () => getAnomalies().then((r) => r.data),
  });

  const anomalies = data?.anomalies ?? [];

  return (
    <div className="p-6 max-w-screen-xl mx-auto animate-fade-in">
      <PageHeader
        title="Anomaly Detection"
        subtitle="Isolation Forest ML model · Flags transactions > 3σ from mean"
        action={
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            ML model running
          </div>
        }
      />

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <div key={i} className="card animate-pulse h-16" />
          ))}
        </div>
      ) : anomalies.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-4 h-64">
          <ShieldCheck className="w-12 h-12 text-emerald-400" />
          <div className="text-center">
            <p className="text-slate-200 font-medium">No anomalies detected</p>
            <p className="text-sm text-slate-500 mt-1">Upload transaction data to run anomaly detection</p>
          </div>
        </div>
      ) : (
        <>
          <div className="flex items-center gap-3 mb-4 p-3 bg-amber-500/5 border border-amber-500/20 rounded-lg">
            <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            <p className="text-sm text-amber-300">
              <span className="font-semibold">{anomalies.length} anomalous transactions</span> detected by Isolation Forest
            </p>
          </div>

          <div className="card overflow-hidden p-0">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-surface-border bg-surface">
                  {["Transaction ID", "Date", "Customer", "Amount", "Type", "Severity"].map((h) => (
                    <th key={h} className="px-4 py-3 text-left text-xs text-slate-400 font-medium">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {anomalies.map((a) => (
                  <tr key={a.txn_id} className="border-b border-surface-border/50 hover:bg-surface-hover transition-colors">
                    <td className="px-4 py-3 font-mono text-xs text-slate-400">{a.txn_id}</td>
                    <td className="px-4 py-3 text-slate-300">{a.date}</td>
                    <td className="px-4 py-3 text-slate-300">{a.customer_id}</td>
                    <td className="px-4 py-3 font-semibold text-slate-100">{fmt.currency(a.amount)}</td>
                    <td className="px-4 py-3 text-slate-400">{a.type}</td>
                    <td className="px-4 py-3">
                      <span className={cn(
                        "badge",
                        a.severity === "high"
                          ? "bg-red-500/10 text-red-400 border border-red-500/20"
                          : "bg-amber-500/10 text-amber-400 border border-amber-500/20"
                      )}>
                        {a.severity === "high" ? "🔴" : "🟡"} {a.severity}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
