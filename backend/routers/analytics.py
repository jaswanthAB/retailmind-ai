"""
Analytics Router
================
DuckDB-powered aggregations + ML forecasting endpoints.
"""

from fastapi import APIRouter, Query
from services.db import get_conn
from services.forecasting import forecasting_service

router = APIRouter()


@router.get("/kpis")
async def get_kpis():
    """Top-level KPIs for the dashboard."""
    conn = get_conn()
    row = conn.execute("""
        SELECT
            COALESCE(SUM(revenue), 0)                         AS total_revenue,
            COALESCE(SUM(profit), 0)                          AS total_profit,
            COALESCE(AVG(profit / NULLIF(revenue, 0)) * 100, 0) AS avg_margin_pct,
            COALESCE(SUM(quantity), 0)                        AS units_sold,
            COALESCE(COUNT(DISTINCT customer_id), 0)          AS unique_customers,
            COALESCE(COUNT(DISTINCT product_id), 0)           AS active_skus
        FROM sales
    """).fetchone()

    prev = conn.execute("""
        SELECT COALESCE(SUM(revenue), 0) AS prev_revenue
        FROM sales
        WHERE date < CURRENT_DATE - INTERVAL '30 days'
          AND date >= CURRENT_DATE - INTERVAL '60 days'
    """).fetchone()

    curr_rev = float(row[0])
    prev_rev = float(prev[0]) if prev and prev[0] else curr_rev
    mom_change = ((curr_rev - prev_rev) / prev_rev * 100) if prev_rev else 0

    return {
        "total_revenue":     round(curr_rev, 2),
        "total_profit":      round(float(row[1]), 2),
        "avg_margin_pct":    round(float(row[2]), 1),
        "units_sold":        int(row[3]),
        "unique_customers":  int(row[4]),
        "active_skus":       int(row[5]),
        "mom_revenue_change": round(mom_change, 1),
    }


@router.get("/revenue-trend")
async def revenue_trend(granularity: str = Query(default="daily", pattern="^(daily|weekly|monthly)$")):
    """Revenue over time at daily / weekly / monthly granularity."""
    conn = get_conn()
    trunc = {"daily": "day", "weekly": "week", "monthly": "month"}[granularity]
    df = conn.execute(f"""
        SELECT
            DATE_TRUNC('{trunc}', date)::DATE AS period,
            SUM(revenue)                       AS revenue,
            SUM(profit)                        AS profit,
            SUM(quantity)                      AS units
        FROM sales
        GROUP BY period
        ORDER BY period
    """).fetchdf()
    return {"data": df.to_dict(orient="records")}


@router.get("/by-category")
async def by_category():
    conn = get_conn()
    df = conn.execute("""
        SELECT
            category,
            SUM(revenue)  AS revenue,
            SUM(profit)   AS profit,
            SUM(quantity) AS units,
            COUNT(*)      AS transactions
        FROM sales
        GROUP BY category
        ORDER BY revenue DESC
    """).fetchdf()
    return {"data": df.to_dict(orient="records")}


@router.get("/by-region")
async def by_region():
    conn = get_conn()
    df = conn.execute("""
        SELECT
            region,
            SUM(revenue)  AS revenue,
            SUM(profit)   AS profit,
            SUM(quantity) AS units
        FROM sales
        GROUP BY region
        ORDER BY revenue DESC
    """).fetchdf()
    return {"data": df.to_dict(orient="records")}


@router.get("/top-products")
async def top_products(limit: int = Query(default=10, le=50)):
    conn = get_conn()
    df = conn.execute(f"""
        SELECT
            product_id,
            product_name,
            category,
            SUM(revenue)  AS revenue,
            SUM(profit)   AS profit,
            SUM(quantity) AS units_sold
        FROM sales
        GROUP BY product_id, product_name, category
        ORDER BY revenue DESC
        LIMIT {limit}
    """).fetchdf()
    return {"data": df.to_dict(orient="records")}


@router.get("/forecast")
async def get_forecast(periods: int = Query(default=30, le=90)):
    return forecasting_service.forecast_revenue(periods)


@router.get("/anomalies")
async def get_anomalies():
    return {"anomalies": forecasting_service.detect_anomalies()}


@router.get("/segments")
async def get_segments():
    return forecasting_service.customer_segments()


@router.get("/inventory-risk")
async def get_inventory_risk():
    return {"at_risk": forecasting_service.inventory_risk()}
