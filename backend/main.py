"""
RetailMind AI — FastAPI Backend
================================
Forward Deployed Engineer showcase project.
Stack: FastAPI · Polars · DuckDB · LangChain · Groq · ChromaDB
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.middleware.gzip import GZipMiddleware
from contextlib import asynccontextmanager
import logging

from routers import data, analytics, ai_chat, finance
from services.db import init_duckdb

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Startup / shutdown lifecycle."""
    logger.info("🚀 RetailMind AI starting up...")
    await init_duckdb()
    yield
    logger.info("🛑 RetailMind AI shutting down...")


app = FastAPI(
    title="RetailMind AI",
    description="AI-powered Retail & Finance Intelligence Co-Pilot",
    version="1.0.0",
    lifespan=lifespan,
)

# ── Middleware ────────────────────────────────────────────────────────────────
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000", "https://*.vercel.app"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)
app.add_middleware(GZipMiddleware, minimum_size=1000)

# ── Routers ───────────────────────────────────────────────────────────────────
app.include_router(data.router,      prefix="/api/data",      tags=["Data Pipeline"])
app.include_router(analytics.router, prefix="/api/analytics", tags=["Analytics"])
app.include_router(finance.router,   prefix="/api/finance",   tags=["Finance"])
app.include_router(ai_chat.router,   prefix="/api/ai",        tags=["AI Co-Pilot"])


@app.get("/health")
async def health_check():
    return {"status": "healthy", "service": "RetailMind AI", "version": "1.0.0"}
