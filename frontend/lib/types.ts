// ── KPIs ─────────────────────────────────────────────────────────────────────
export interface KPIs {
  total_revenue:      number;
  total_profit:       number;
  avg_margin_pct:     number;
  units_sold:         number;
  unique_customers:   number;
  active_skus:        number;
  mom_revenue_change: number;
}

// ── Sales ─────────────────────────────────────────────────────────────────────
export interface RevenueTrend {
  period:  string;
  revenue: number;
  profit:  number;
  units:   number;
}

export interface CategoryData {
  category:     string;
  revenue:      number;
  profit:       number;
  units:        number;
  transactions: number;
}

export interface TopProduct {
  product_id:   string;
  product_name: string;
  category:     string;
  revenue:      number;
  profit:       number;
  units_sold:   number;
}

// ── Forecasting ───────────────────────────────────────────────────────────────
export interface ForecastPoint {
  date:    string;
  revenue: number;
  type:    "actual" | "forecast";
}

export interface ForecastResult {
  historical:  ForecastPoint[];
  forecast:    ForecastPoint[];
  confidence:  { lower: number[]; upper: number[] };
}

// ── Anomalies ─────────────────────────────────────────────────────────────────
export interface Anomaly {
  txn_id:      string;
  date:        string;
  customer_id: string;
  amount:      number;
  type:        string;
  severity:    "high" | "medium";
}

// ── Finance ───────────────────────────────────────────────────────────────────
export interface PnLRow {
  period:           string;
  gross_revenue:    number;
  total_cogs:       number;
  gross_profit:     number;
  gross_margin_pct: number;
  paying_customers: number;
  arpu:             number;
}

export interface MarginRow {
  category:    string;
  revenue:     number;
  cogs:        number;
  gross_profit: number;
  margin_pct:  number;
}

// ── AI Chat ───────────────────────────────────────────────────────────────────
export interface ChatMessage {
  id:        string;
  role:      "user" | "assistant";
  content:   string;
  sql?:      string;
  rows?:     Record<string, unknown>[];
  insight?:  string;
  timestamp: Date;
}

export interface ChatResponse {
  question: string;
  sql:      string;
  rows:     Record<string, unknown>[];
  insight:  string;
  error:    string | null;
}

// ── Customer Segments ─────────────────────────────────────────────────────────
export interface SegmentSummary {
  Champions: number;
  Loyal:     number;
  "At Risk": number;
  Lost:      number;
  [key: string]: number;
}

// ── Inventory Risk ────────────────────────────────────────────────────────────
export interface InventoryRiskItem {
  product_id:   string;
  product_name: string;
  category:     string;
  stock_level:  number;
  reorder_point: number;
  unit_cost:    number;
  sold_last_30: number;
}
