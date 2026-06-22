"""
DuckDB initialisation — single in-process OLAP database for all analytics.
"""

import duckdb
import os
from pathlib import Path

DB_PATH = os.getenv("DUCKDB_PATH", "./retailmind.duckdb")
_conn: duckdb.DuckDBPyConnection | None = None


async def init_duckdb() -> None:
    global _conn
    _conn = duckdb.connect(DB_PATH)
    _conn.execute("""
        CREATE TABLE IF NOT EXISTS sales (
            id            VARCHAR,
            date          DATE,
            product_id    VARCHAR,
            product_name  VARCHAR,
            category      VARCHAR,
            region        VARCHAR,
            quantity      INTEGER,
            unit_price    DOUBLE,
            revenue       DOUBLE,
            cost          DOUBLE,
            profit        DOUBLE,
            customer_id   VARCHAR
        );

        CREATE TABLE IF NOT EXISTS inventory (
            product_id      VARCHAR,
            product_name    VARCHAR,
            category        VARCHAR,
            stock_level     INTEGER,
            reorder_point   INTEGER,
            unit_cost       DOUBLE,
            last_updated    TIMESTAMP
        );

        CREATE TABLE IF NOT EXISTS transactions (
            txn_id          VARCHAR,
            date            DATE,
            customer_id     VARCHAR,
            amount          DOUBLE,
            type            VARCHAR,
            status          VARCHAR,
            payment_method  VARCHAR,
            is_anomaly      BOOLEAN DEFAULT FALSE
        );
    """)


def get_conn() -> duckdb.DuckDBPyConnection:
    if _conn is None:
        raise RuntimeError("DuckDB not initialised — call init_duckdb() first")
    return _conn
