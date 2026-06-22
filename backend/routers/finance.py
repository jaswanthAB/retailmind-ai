"""
Finance Router
==============
P&L, margin analysis, burn rate, revenue forecasting.
"""

from fastapi import APIRouter, Query
from services.db import get_conn

router = APIRouter()


@router.get("/pnl")
async def profit_and_loss(granularity: str = Query(default="monthly", pattern="^(weekly|monthly|quarterly)$")):
    """Full P&L breakdown."""
    conn = get_conn()
    trunc = {"weekly": "week", "monthly": "month", "quarterly": "quarter"}[granularity]
    df = conn.execute(f"""
        SELECT
            CAST(DATE_TRUNC('{trunc}', date) AS VARCHAR) AS period,
            SUM(revenue)                       AS gross_revenue,
            SUM(cost)                          AS total_cogs,
            SUM(profit)                        AS gross_profit,
            AVG(profit / NULLIF(revenue, 0)) * 100 AS gross_margin_pct,
            COUNT(DISTINCT customer_id)        AS paying_customers,
            SUM(revenue) / NULLIF(COUNT(DISTINCT customer_id), 0) AS arpu
        FROM sales
        GROUP BY period
        ORDER BY period
    """).fetchdf()
    return {"data": df.to_dict(orient="records")}


@router.get("/margins")
async def margin_by_category():
    """Gross margin % by product category."""
    conn = get_conn()
    df = conn.execute("""
        SELECT
            category,
            SUM(revenue)                           AS revenue,
            SUM(cost)                              AS cogs,
            SUM(profit)                            AS gross_profit,
            AVG(profit / NULLIF(revenue, 0)) * 100 AS margin_pct
        FROM sales
        GROUP BY category
        ORDER BY margin_pct DESC
    """).fetchdf()
    return {"data": df.to_dict(orient="records")}


@router.get("/cohort")
async def cohort_revenue():
    """Monthly revenue cohort (first purchase month → subsequent revenue)."""
    conn = get_conn()
    df = conn.execute("""
        WITH first_purchase AS (
            SELECT customer_id, DATE_TRUNC('month', MIN(date))::DATE AS cohort_month
            FROM sales GROUP BY customer_id
        )
        SELECT
            fp.cohort_month,
            DATE_TRUNC('month', s.date)::DATE AS purchase_month,
            COUNT(DISTINCT s.customer_id)     AS customers,
            SUM(s.revenue)                    AS revenue
        FROM sales s
        JOIN first_purchase fp ON s.customer_id = fp.customer_id
        GROUP BY fp.cohort_month, purchase_month
        ORDER BY fp.cohort_month, purchase_month
    """).fetchdf()
    return {"data": df.to_dict(orient="records")}


@router.get("/payment-methods")
async def payment_method_split():
    conn = get_conn()
    df = conn.execute("""
        SELECT
            payment_method,
            COUNT(*)        AS transactions,
            SUM(amount)     AS total_amount,
            AVG(amount)     AS avg_amount
        FROM transactions
        GROUP BY payment_method
        ORDER BY total_amount DESC
    """).fetchdf()
    return {"data": df.to_dict(orient="records")}


@router.get("/summary")
async def finance_summary():
    """Executive finance summary card."""
    conn = get_conn()
    row = conn.execute("""
        SELECT
            SUM(revenue)                               AS total_revenue,
            SUM(cost)                                  AS total_cogs,
            SUM(profit)                                AS gross_profit,
            AVG(profit / NULLIF(revenue, 0)) * 100     AS avg_margin,
            MAX(revenue)                               AS best_day_revenue,
            MIN(date)                                  AS from_date,
            MAX(date)                                  AS to_date
        FROM sales
    """).fetchone()
    return {
        "total_revenue":    round(float(row[0] or 0), 2),
        "total_cogs":       round(float(row[1] or 0), 2),
        "gross_profit":     round(float(row[2] or 0), 2),
        "avg_margin":       round(float(row[3] or 0), 1),
        "best_day_revenue": round(float(row[4] or 0), 2),
        "from_date":        str(row[5]),
        "to_date":          str(row[6]),
    }
