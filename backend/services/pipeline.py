"""
Data Engineering Pipeline
=========================
Polars ETL → DuckDB
Handles CSV ingestion, schema detection, cleaning, and loading.
"""

import polars as pl
import duckdb
import io
import uuid
from datetime import datetime
from typing import Literal
from services.db import get_conn


DatasetType = Literal["sales", "inventory", "transactions"]


class DataPipeline:
    """Polars-based ETL pipeline that lands data into DuckDB."""

    # ── Schema maps ───────────────────────────────────────────────────────────
    SALES_SCHEMA = {
        "date":         pl.Date,
        "quantity":     pl.Int32,
        "unit_price":   pl.Float64,
        "revenue":      pl.Float64,
        "cost":         pl.Float64,
        "profit":       pl.Float64,
    }

    INVENTORY_SCHEMA = {
        "stock_level":   pl.Int32,
        "reorder_point": pl.Int32,
        "unit_cost":     pl.Float64,
    }

    TRANSACTIONS_SCHEMA = {
        "date":   pl.Date,
        "amount": pl.Float64,
    }

    def ingest_csv(self, content: bytes, dataset_type: DatasetType) -> dict:
        """Parse, clean, validate, and load a CSV into DuckDB."""

        # ── 1. Parse with Polars ──────────────────────────────────────────────
        df = pl.read_csv(io.BytesIO(content), infer_schema_length=1000, try_parse_dates=True)
        raw_rows = len(df)

        # ── 2. Normalise column names ─────────────────────────────────────────
        df = df.rename({c: c.strip().lower().replace(" ", "_") for c in df.columns})

        # ── 3. Drop fully-null rows ───────────────────────────────────────────
        df = df.filter(~pl.all_horizontal(pl.all().is_null()))

        # ── 4. Type casting ───────────────────────────────────────────────────
        schema = getattr(self, f"{dataset_type.upper()}_SCHEMA")
        for col, dtype in schema.items():
            if col in df.columns:
                df = df.with_columns(pl.col(col).cast(dtype, strict=False))

        # ── 5. Derive computed columns for sales ─────────────────────────────
        if dataset_type == "sales":
            df = self._enrich_sales(df)
            # Drop helper columns not in DB schema
            for col in ["month"]:
                if col in df.columns:
                    df = df.drop(col)

        # ── 6. Anomaly flag for transactions ─────────────────────────────────
        if dataset_type == "transactions":
            df = self._flag_anomalies(df)

        # ── 7. Land into DuckDB ───────────────────────────────────────────────
        conn = get_conn()
        conn.execute(f"DELETE FROM {dataset_type}")   # replace strategy
        pdf = df.to_pandas()
        conn.register("__staging__", pdf)
        # Sanitize column names — allow only alphanumeric + underscore
        import re as _re
        safe_cols = [c for c in pdf.columns.tolist() if _re.match(r'^[a-zA-Z_][a-zA-Z0-9_]*$', c)]
        cols = ", ".join(safe_cols)
        conn.execute(f"INSERT INTO {dataset_type} ({cols}) SELECT {cols} FROM __staging__")
        conn.unregister("__staging__")

        clean_rows = len(df)
        return {
            "dataset_type": dataset_type,
            "raw_rows":     raw_rows,
            "clean_rows":   clean_rows,
            "dropped_rows": raw_rows - clean_rows,
            "columns":      df.columns,
            "ingested_at":  datetime.utcnow().isoformat(),
        }

    # ── Helpers ───────────────────────────────────────────────────────────────
    def _enrich_sales(self, df: pl.DataFrame) -> pl.DataFrame:
        """Derive profit margin and month columns if missing."""
        if "profit" not in df.columns and "revenue" in df.columns and "cost" in df.columns:
            df = df.with_columns(
                (pl.col("revenue") - pl.col("cost")).alias("profit")
            )
        if "date" in df.columns:
            df = df.with_columns(
                pl.col("date").dt.strftime("%Y-%m").alias("month")
            )
        if "id" not in df.columns:
            df = df.with_columns(
                pl.Series("id", [str(uuid.uuid4()) for _ in range(len(df))])
            )
        if "customer_id" not in df.columns:
            df = df.with_columns(
                pl.lit(None).cast(pl.Utf8).alias("customer_id")
            )
        return df

    def _flag_anomalies(self, df: pl.DataFrame) -> pl.DataFrame:
        """Flag transactions > 3σ from the mean as anomalies."""
        if "amount" in df.columns:
            mean = df["amount"].mean()
            std  = df["amount"].std()
            df   = df.with_columns(
                (pl.col("amount").abs() > mean + 3 * std).alias("is_anomaly")
            )
        return df

    def get_sample(self, dataset_type: DatasetType, limit: int = 100) -> list[dict]:
        conn = get_conn()
        return conn.execute(
            f"SELECT * FROM {dataset_type} LIMIT {limit}"
        ).fetchdf().to_dict(orient="records")

    def get_stats(self, dataset_type: DatasetType) -> dict:
        conn = get_conn()
        count = conn.execute(f"SELECT COUNT(*) FROM {dataset_type}").fetchone()[0]
        return {"table": dataset_type, "row_count": count}


pipeline = DataPipeline()
