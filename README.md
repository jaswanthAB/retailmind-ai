# 🧠 RetailMind AI — Retail & Finance Intelligence Co-Pilot

> **A production-grade AI analytics platform for retail & finance teams.**
> Upload your sales/inventory/transaction CSVs, ask questions in plain English, and get instant AI-powered insights, forecasts, and anomaly alerts.

![RetailMind AI](https://img.shields.io/badge/Stack-Next.js%2015%20%7C%20FastAPI%20%7C%20DuckDB%20%7C%20Groq-6172f3?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)
![Python](https://img.shields.io/badge/Python-3.12-blue?style=for-the-badge&logo=python)
![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue?style=for-the-badge&logo=typescript)

---

## ✨ Features

| Feature | Description | Tech |
|---|---|---|
| **AI Co-Pilot** | Natural language → SQL → insight via LLM | Groq Llama 3.3-70B · LangChain · Text-to-SQL |
| **RAG Pipeline** | Semantic search over business data | ChromaDB · HuggingFace Embeddings |
| **Data Pipeline** | CSV ingestion with auto schema detection & cleaning | Polars · DuckDB |
| **Demand Forecasting** | 30-day revenue forecast with confidence bands | Holt-Winters · statsmodels |
| **Anomaly Detection** | Flags suspicious transactions automatically | Isolation Forest · scikit-learn |
| **Customer Segmentation** | RFM-based Champions / Loyal / At Risk / Lost | DuckDB SQL · ML scoring |
| **P&L Dashboard** | Gross profit, COGS, margin by category & period | DuckDB OLAP aggregations |
| **Inventory Risk** | Reorder alerts for products below safety stock | DuckDB JOIN analytics |
| **Real-time Charts** | Interactive area, bar, pie, and forecast charts | Recharts |

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────┐
│                     FRONTEND (Next.js 15)                │
│  App Router · TypeScript · Tailwind · shadcn/ui          │
│  React Query · Recharts · Zustand · Framer Motion        │
└───────────────────────┬─────────────────────────────────┘
                        │ REST API
┌───────────────────────▼─────────────────────────────────┐
│                    BACKEND (FastAPI)                     │
│                                                          │
│   ┌──────────────┐  ┌──────────────┐  ┌──────────────┐ │
│   │ Data Router  │  │  Analytics   │  │  AI Router   │ │
│   │  /api/data   │  │   Router     │  │  /api/ai     │ │
│   └──────┬───────┘  └──────┬───────┘  └──────┬───────┘ │
│          │                  │                  │         │
│   ┌──────▼───────┐  ┌──────▼───────┐  ┌──────▼───────┐ │
│   │   Polars     │  │   DuckDB     │  │  LangChain   │ │
│   │  ETL Pipeline│  │ OLAP Engine  │  │  RAG + Agent │ │
│   └──────────────┘  └──────────────┘  └──────┬───────┘ │
│                                               │         │
│   ┌──────────────────────┐  ┌────────────────▼───────┐ │
│   │   scikit-learn       │  │  Groq API              │ │
│   │  Isolation Forest    │  │  Llama 3.3-70B         │ │
│   │  Holt-Winters        │  │  (free tier)           │ │
│   └──────────────────────┘  └────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
```

---

## 🛠️ Tech Stack

### Frontend
| Layer | Technology | Why |
|---|---|---|
| Framework | **Next.js 15** (App Router) | Server components, streaming, Turbopack |
| Language | **TypeScript 5.7** | End-to-end type safety |
| Styling | **Tailwind CSS + shadcn/ui** | #1 UI stack in 2025-26 |
| Charts | **Recharts** | Composable, responsive data viz |
| Data fetching | **TanStack React Query v5** | Cache, loading, error states |
| Animation | **Framer Motion** | Polished micro-interactions |
| State | **Zustand** | Lightweight global state |

### Backend
| Layer | Technology | Why |
|---|---|---|
| API | **FastAPI** | Async, typed, auto OpenAPI docs |
| Data processing | **Polars** | 10-50× faster than Pandas |
| Analytics DB | **DuckDB** | In-process OLAP — SQL over DataFrames |
| LLM | **Groq + Llama 3.3-70B** | Fastest inference, free tier |
| RAG | **LangChain + ChromaDB** | Industry-standard RAG pipeline |
| Embeddings | **HuggingFace sentence-transformers** | Free, local, no API cost |
| Forecasting | **statsmodels (Holt-Winters)** | Production-grade time-series |
| Anomaly detection | **scikit-learn Isolation Forest** | Unsupervised, no labels needed |

### Infrastructure (all free)
| Service | Use |
|---|---|
| **Vercel** | Frontend hosting (free tier) |
| **Railway** | Backend hosting (free tier) |
| **Groq** | LLM inference (free tier) |

---

## 🚀 Quick Start

### Prerequisites
- Python 3.12+
- Node.js 20+
- [Groq API key](https://console.groq.com) (free)

### 1. Clone
```bash
git clone https://github.com/YOUR_USERNAME/retailmind-ai.git
cd retailmind-ai
```

### 2. Backend
```bash
cd backend
python -m venv .venv && source .venv/bin/activate   # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env
# Add your GROQ_API_KEY to .env
uvicorn main:app --reload --port 8000
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

### 4. (Optional) Docker
```bash
cp backend/.env.example .env
# Add GROQ_API_KEY to .env
docker-compose up --build
```

---

## 📊 Sample Data

The `/backend/sample_data/` folder contains CSV files you can upload immediately:
- `sales_sample.csv` — 500 rows of retail sales
- `inventory_sample.csv` — 100 SKUs with stock levels
- `transactions_sample.csv` — 200 financial transactions (includes injected anomalies)

Upload via the **Upload Data** page or via API:
```bash
curl -X POST http://localhost:8000/api/data/upload/sales \
  -F "file=@sample_data/sales_sample.csv"
```

---

## 🤖 AI Co-Pilot Examples

Ask the AI in natural language:

> *"What were our top 5 products by revenue last month?"*
> → Generates SQL → Queries DuckDB → Returns data + insight

> *"Why did revenue drop in March?"*
> → Investigates trends → Compares periods → Explains root cause

> *"Which customer segment should we focus our marketing on?"*
> → RFM analysis → Segment breakdown → Actionable recommendation

> *"Are there any suspicious transactions I should investigate?"*
> → Isolation Forest results → Ranked by severity → Context provided

---

## 📁 Project Structure

```
retailmind-ai/
├── backend/
│   ├── main.py                  # FastAPI app + lifespan
│   ├── routers/
│   │   ├── data.py              # CSV upload + ETL endpoints
│   │   ├── analytics.py         # KPIs, trends, forecasting
│   │   ├── finance.py           # P&L, margins, cohort
│   │   └── ai_chat.py           # LLM chat + RAG endpoints
│   ├── services/
│   │   ├── db.py                # DuckDB init + connection
│   │   ├── pipeline.py          # Polars ETL pipeline
│   │   ├── rag.py               # LangChain + Groq + ChromaDB
│   │   └── forecasting.py       # ML forecasting + anomaly detection
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── app/
│   │   ├── page.tsx             # Dashboard
│   │   ├── upload/page.tsx      # CSV upload UI
│   │   ├── analytics/page.tsx   # Forecasting + segments
│   │   ├── finance/page.tsx     # P&L + margins
│   │   ├── anomalies/page.tsx   # Anomaly detection
│   │   ├── inventory/page.tsx   # Inventory risk
│   │   └── ai-chat/page.tsx     # AI Co-Pilot chat
│   ├── components/
│   │   ├── layout/              # Sidebar, PageHeader
│   │   └── dashboard/           # KPICards, Charts, TopProducts
│   ├── lib/
│   │   ├── api.ts               # Axios API client
│   │   ├── types.ts             # TypeScript types
│   │   └── utils.ts             # cn(), fmt helpers
│   └── Dockerfile
├── docker-compose.yml
└── README.md
```

---

## 🔑 FDE Skills Demonstrated

This project was built to showcase **Forward Deployed Engineer** skills:

- ✅ **Full-stack engineering** — Next.js 15 + FastAPI end-to-end
- ✅ **Data engineering** — Polars ETL pipeline + DuckDB OLAP
- ✅ **AI/ML integration** — LLM (Groq), RAG (ChromaDB), ML (scikit-learn)
- ✅ **Rapid prototyping** — Production-quality app built in one session
- ✅ **Customer-facing UI** — Polished dark-mode dashboard
- ✅ **Systems design** — Scalable architecture with clean separation
- ✅ **API design** — RESTful FastAPI with typed Pydantic models
- ✅ **Containerisation** — Docker + docker-compose for one-command deploy
- ✅ **Text-to-SQL** — Natural language → DuckDB SQL via LangChain
- ✅ **Time-series forecasting** — Holt-Winters + confidence intervals
- ✅ **Anomaly detection** — Isolation Forest on transaction streams

---

## 📄 License

MIT — free to use, fork, and build on.

---

<p align="center">Built with ❤️ as a Forward Deployed Engineer portfolio project</p>
