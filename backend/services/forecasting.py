"""
Forecasting Service
===================
Time-series demand forecasting using statsmodels (SARIMA) + scikit-learn.
Zero-cost, runs fully locally.
"""

import numpy as np
import pandas as pd
from statsmodels.tsa.holtwinters import ExponentialSmoothing
from sklearn.preprocessing import StandardScaler
from sklearn.ensemble import IsolationForest
from services.db import get_conn


class ForecastingService:

    def forecast_revenue(self, periods: int = 30) -> dict:
        """Holt-Winters exponential smoothing on daily revenue."""
        conn = get_conn()
        df = conn.execute("""
            SELECT date, SUM(revenue) AS revenue
            FROM sales
            GROUP BY date
            ORDER BY date
        """).fetchdf()

        if len(df) < 14:
            return {"error": "Need at least 14 days of data for forecasting", "forecast": []}

        series = df["revenue"].values.astype(float)

        model = ExponentialSmoothing(
            series,
            trend="add",
            seasonal="add" if len(series) >= 14 else None,
            seasonal_periods=7,
        )
        fitted = model.fit(optimized=True)
        forecast_values = fitted.forecast(periods)

        last_date = pd.to_datetime(df["date"].iloc[-1])
        forecast_dates = pd.date_range(last_date + pd.Timedelta(days=1), periods=periods)

        # Historical + forecast combined
        historical = [
            {"date": str(row["date"]), "revenue": round(row["revenue"], 2), "type": "actual"}
            for _, row in df.iterrows()
        ]
        forecast = [
            {"date": str(d.date()), "revenue": round(max(v, 0), 2), "type": "forecast"}
            for d, v in zip(forecast_dates, forecast_values)
        ]

        return {
            "historical": historical[-60:],   # last 60 days
            "forecast": forecast,
            "confidence": {
                "lower": [round(max(v * 0.85, 0), 2) for v in forecast_values],
                "upper": [round(v * 1.15, 2) for v in forecast_values],
            }
        }

    def detect_anomalies(self) -> list[dict]:
        """Isolation Forest anomaly detection on transactions."""
        conn = get_conn()
        df = conn.execute("""
            SELECT txn_id, date, customer_id, amount, type, payment_method, is_anomaly
            FROM transactions
        """).fetchdf()

        if len(df) < 10:
            return []

        features = df[["amount"]].fillna(0)
        scaler   = StandardScaler()
        X        = scaler.fit_transform(features)

        iso = IsolationForest(contamination=0.05, random_state=42)
        preds = iso.fit_predict(X)

        df["ml_anomaly"] = preds == -1
        anomalies = df[df["ml_anomaly"]].copy()
        anomalies["severity"] = anomalies["amount"].apply(
            lambda x: "high" if abs(x) > df["amount"].quantile(0.99) else "medium"
        )

        return anomalies[["txn_id", "date", "customer_id", "amount", "type", "severity"]].to_dict(
            orient="records"
        )

    def customer_segments(self) -> dict:
        """RFM-based customer segmentation."""
        conn = get_conn()
        df = conn.execute("""
            SELECT
                customer_id,
                COUNT(*)                       AS frequency,
                SUM(revenue)                   AS monetary,
                MAX(date)                      AS last_purchase
            FROM sales
            GROUP BY customer_id
        """).fetchdf()

        if len(df) < 5:
            return {"segments": [], "summary": {}}

        # Normalize
        df["frequency_score"] = pd.qcut(df["frequency"],  q=4, labels=[1, 2, 3, 4]).astype(int)
        df["monetary_score"]  = pd.qcut(df["monetary"],   q=4, labels=[1, 2, 3, 4]).astype(int)
        df["rfm_score"]       = df["frequency_score"] + df["monetary_score"]

        def label(score):
            if score >= 7: return "Champions"
            if score >= 5: return "Loyal"
            if score >= 3: return "At Risk"
            return "Lost"

        df["segment"] = df["rfm_score"].apply(label)
        summary = df["segment"].value_counts().to_dict()

        return {
            "segments": df[["customer_id", "segment", "frequency", "monetary"]].to_dict(orient="records"),
            "summary":  summary,
        }

    def inventory_risk(self) -> list[dict]:
        """Flag products at or below reorder point."""
        conn = get_conn()
        df = conn.execute("""
            SELECT
                i.product_id,
                i.product_name,
                i.category,
                i.stock_level,
                i.reorder_point,
                i.unit_cost,
                COALESCE(SUM(s.quantity), 0) AS sold_last_30
            FROM inventory i
            LEFT JOIN sales s
                ON i.product_id = s.product_id
               AND s.date >= CURRENT_DATE - INTERVAL '30 days'
            GROUP BY i.product_id, i.product_name, i.category,
                     i.stock_level, i.reorder_point, i.unit_cost
            HAVING i.stock_level <= i.reorder_point * 1.2
            ORDER BY (i.stock_level - i.reorder_point) ASC
        """).fetchdf()

        return df.to_dict(orient="records")


forecasting_service = ForecastingService()
