import axios from "axios";

const BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000";

export const api = axios.create({
  baseURL: BASE,
  headers: { "Content-Type": "application/json" },
});

// ── Data Pipeline ─────────────────────────────────────────────────────────────
export const uploadCSV = (file: File, datasetType: string) => {
  const form = new FormData();
  form.append("file", file);
  return api.post(`/api/data/upload/${datasetType}`, form, {
    headers: { "Content-Type": "multipart/form-data" },
  });
};
export const getDataStats     = ()      => api.get("/api/data/stats");
export const getDataSample    = (type: string, limit = 50) =>
  api.get(`/api/data/sample/${type}?limit=${limit}`);

// ── Analytics ─────────────────────────────────────────────────────────────────
export const getKPIs          = ()      => api.get("/api/analytics/kpis");
export const getRevenueTrend  = (g = "daily") => api.get(`/api/analytics/revenue-trend?granularity=${g}`);
export const getByCategory    = ()      => api.get("/api/analytics/by-category");
export const getByRegion      = ()      => api.get("/api/analytics/by-region");
export const getTopProducts   = (n = 10) => api.get(`/api/analytics/top-products?limit=${n}`);
export const getForecast      = (p = 30) => api.get(`/api/analytics/forecast?periods=${p}`);
export const getAnomalies     = ()      => api.get("/api/analytics/anomalies");
export const getSegments      = ()      => api.get("/api/analytics/segments");
export const getInventoryRisk = ()      => api.get("/api/analytics/inventory-risk");

// ── Finance ───────────────────────────────────────────────────────────────────
export const getPnL           = (g = "monthly") => api.get(`/api/finance/pnl?granularity=${g}`);
export const getMargins       = ()      => api.get("/api/finance/margins");
export const getCohort        = ()      => api.get("/api/finance/cohort");
export const getFinanceSummary = ()     => api.get("/api/finance/summary");
export const getPaymentMethods = ()     => api.get("/api/finance/payment-methods");

// ── AI Co-Pilot ───────────────────────────────────────────────────────────────
export const chatWithAI       = (question: string) =>
  api.post("/api/ai/chat", { question });
export const getAISuggestions = () => api.get("/api/ai/suggestions");
