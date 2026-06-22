import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export const cn = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

export const fmt = {
  currency: (v: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(v),
  number: (v: number) =>
    new Intl.NumberFormat("en-US").format(v),
  pct: (v: number) =>
    `${v >= 0 ? "+" : ""}${v.toFixed(1)}%`,
  compact: (v: number) => {
    if (v >= 1_000_000) return `$${(v / 1_000_000).toFixed(1)}M`;
    if (v >= 1_000)     return `$${(v / 1_000).toFixed(1)}K`;
    return `$${v.toFixed(0)}`;
  },
};

export const CHART_COLORS = [
  "#6172f3", "#38bdf8", "#34d399", "#fb923c",
  "#f472b6", "#a78bfa", "#fbbf24", "#f87171",
];

export const SEVERITY_COLORS = {
  high:   "text-red-400 bg-red-400/10",
  medium: "text-amber-400 bg-amber-400/10",
  low:    "text-green-400 bg-green-400/10",
};
