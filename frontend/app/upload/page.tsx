"use client";

import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, CheckCircle2, AlertCircle, FileSpreadsheet, X } from "lucide-react";
import { toast } from "sonner";
import { PageHeader } from "@/components/layout/PageHeader";
import { uploadCSV } from "@/lib/api";
import { cn } from "@/lib/utils";

type DatasetType = "sales" | "inventory" | "transactions";

const DATASET_INFO: Record<DatasetType, { label: string; columns: string[]; color: string }> = {
  sales: {
    label:   "Sales Data",
    columns: ["date", "product_id", "product_name", "category", "region", "quantity", "unit_price", "revenue", "cost"],
    color:   "text-brand-400 border-brand-600/40 bg-brand-600/5",
  },
  inventory: {
    label:   "Inventory",
    columns: ["product_id", "product_name", "category", "stock_level", "reorder_point", "unit_cost"],
    color:   "text-emerald-400 border-emerald-600/40 bg-emerald-600/5",
  },
  transactions: {
    label:   "Transactions",
    columns: ["txn_id", "date", "customer_id", "amount", "type", "status", "payment_method"],
    color:   "text-amber-400 border-amber-600/40 bg-amber-600/5",
  },
};

interface UploadResult {
  raw_rows:   number;
  clean_rows: number;
  dropped_rows: number;
  columns:    string[];
  ingested_at: string;
}

export default function UploadPage() {
  const [datasetType, setDatasetType] = useState<DatasetType>("sales");
  const [result, setResult]           = useState<UploadResult | null>(null);
  const [error, setError]             = useState<string | null>(null);
  const [loading, setLoading]         = useState(false);

  const onDrop = useCallback(
    async (files: File[]) => {
      const file = files[0];
      if (!file) return;

      setLoading(true);
      setResult(null);
      setError(null);

      try {
        const res = await uploadCSV(file, datasetType);
        setResult(res.data.result);
        toast.success(`${file.name} ingested: ${res.data.result.clean_rows} rows loaded`);
      } catch (e: any) {
        const msg = e.response?.data?.detail ?? e.message ?? "Upload failed";
        setError(msg);
        toast.error(msg);
      } finally {
        setLoading(false);
      }
    },
    [datasetType]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: { "text/csv": [".csv"] },
    multiple: false,
    disabled: loading,
  });

  return (
    <div className="p-6 max-w-3xl mx-auto animate-fade-in">
      <PageHeader
        title="Upload Data"
        subtitle="Drag & drop a CSV and the pipeline handles the rest"
      />

      {/* Dataset type selector */}
      <div className="flex gap-3 mb-6">
        {(Object.keys(DATASET_INFO) as DatasetType[]).map((t) => (
          <button
            key={t}
            onClick={() => { setDatasetType(t); setResult(null); setError(null); }}
            className={cn(
              "flex-1 border rounded-lg px-4 py-3 text-sm font-medium transition-all",
              datasetType === t
                ? DATASET_INFO[t].color
                : "border-surface-border text-slate-400 hover:text-slate-200 hover:border-slate-600"
            )}
          >
            {DATASET_INFO[t].label}
          </button>
        ))}
      </div>

      {/* Expected columns */}
      <div className="card mb-4">
        <p className="text-xs text-slate-500 mb-2">Expected columns for <span className="text-slate-300">{DATASET_INFO[datasetType].label}</span></p>
        <div className="flex flex-wrap gap-1.5">
          {DATASET_INFO[datasetType].columns.map((c) => (
            <code key={c} className="text-[11px] bg-surface border border-surface-border rounded px-2 py-0.5 text-slate-400 font-mono">
              {c}
            </code>
          ))}
        </div>
      </div>

      {/* Drop zone */}
      <div
        {...getRootProps()}
        className={cn(
          "border-2 border-dashed rounded-xl p-12 text-center cursor-pointer transition-all duration-200",
          isDragActive
            ? "border-brand-500 bg-brand-500/5"
            : "border-surface-border hover:border-brand-600/50 hover:bg-surface-hover",
          loading && "opacity-50 cursor-not-allowed"
        )}
      >
        <input {...getInputProps()} />
        <div className="flex flex-col items-center gap-3">
          {loading ? (
            <>
              <div className="w-10 h-10 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
              <p className="text-sm text-slate-400">Running ETL pipeline…</p>
            </>
          ) : (
            <>
              <div className="w-12 h-12 rounded-xl bg-brand-600/10 flex items-center justify-center">
                <Upload className="w-6 h-6 text-brand-400" />
              </div>
              <div>
                <p className="text-sm font-medium text-slate-200">
                  {isDragActive ? "Drop it here" : "Drag & drop your CSV"}
                </p>
                <p className="text-xs text-slate-500 mt-1">or click to browse (max 50 MB)</p>
              </div>
              <div className="flex items-center gap-2 text-[11px] text-slate-600">
                <FileSpreadsheet className="w-3 h-3" />
                Polars ETL · DuckDB · Auto schema detection
              </div>
            </>
          )}
        </div>
      </div>

      {/* Result */}
      {result && (
        <div className="mt-4 card border-emerald-600/20 animate-slide-up">
          <div className="flex items-center gap-2 mb-3">
            <CheckCircle2 className="w-4 h-4 text-emerald-400" />
            <span className="text-sm font-medium text-emerald-400">Pipeline complete</span>
          </div>
          <div className="grid grid-cols-3 gap-4 text-center">
            {[
              { label: "Raw Rows",    value: result.raw_rows },
              { label: "Clean Rows",  value: result.clean_rows },
              { label: "Dropped",     value: result.dropped_rows },
            ].map(({ label, value }) => (
              <div key={label} className="bg-surface rounded-lg p-3">
                <p className="text-xl font-bold text-slate-100">{value.toLocaleString()}</p>
                <p className="text-xs text-slate-500 mt-0.5">{label}</p>
              </div>
            ))}
          </div>
          <p className="text-xs text-slate-500 mt-3">Ingested at {new Date(result.ingested_at).toLocaleString()}</p>
        </div>
      )}

      {error && (
        <div className="mt-4 card border-red-600/20 animate-slide-up">
          <div className="flex items-start gap-2">
            <AlertCircle className="w-4 h-4 text-red-400 mt-0.5 shrink-0" />
            <div>
              <p className="text-sm font-medium text-red-400">Pipeline error</p>
              <p className="text-xs text-slate-400 mt-1">{error}</p>
            </div>
            <button onClick={() => setError(null)} className="ml-auto text-slate-600 hover:text-slate-400">
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
