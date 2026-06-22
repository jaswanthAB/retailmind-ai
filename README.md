<div align="center">

<img src="https://img.shields.io/badge/RetailMind_AI-Intelligence_Co--Pilot-7c3aed?style=for-the-badge&logo=sparkles&logoColor=white" alt="RetailMind AI" />

<br/>
<br/>

<img src="https://img.shields.io/badge/Next.js_15-black?style=flat-square&logo=next.js" />
<img src="https://img.shields.io/badge/FastAPI-009688?style=flat-square&logo=fastapi&logoColor=white" />
<img src="https://img.shields.io/badge/DuckDB-FFC107?style=flat-square&logo=duckdb&logoColor=black" />
<img src="https://img.shields.io/badge/Groq_LLaMA_3.3--70B-F55036?style=flat-square&logo=meta&logoColor=white" />
<img src="https://img.shields.io/badge/Polars-CD792C?style=flat-square&logo=polars&logoColor=white" />
<img src="https://img.shields.io/badge/LangChain-1C3C3C?style=flat-square&logo=langchain&logoColor=white" />
<img src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white" />
<img src="https://img.shields.io/badge/License-MIT-green?style=flat-square" />

<br/>
<br/>

# RetailMind AI

### AI-powered Retail & Finance Intelligence Platform

*Upload your data. Ask questions in plain English. Get instant insights, forecasts, and anomaly alerts.*

</div>

---
## Demo

https://github.com/user-attachments/assets/d07a2cee-5ded-49f4-a048-2bf2313718a2


## What is this?

RetailMind AI is a full-stack intelligence platform built for retail and finance teams. It combines a high-performance data engineering pipeline with a conversational AI layer — so non-technical users can query their own data just by typing a question.

Built as a **Forward Deployed Engineer portfolio project** to showcase the full spectrum of FDE skills: data engineering, AI/ML integration, full-stack development, and rapid prototyping.

---

## Features

<table>
<tr>
<td width="50%">

**AI Co-Pilot**
Natural language to SQL to insight. Ask anything about your data and get a human-readable answer backed by actual query results.

</td>
<td width="50%">

**Demand Forecasting**
30-day revenue forecasts using Holt-Winters exponential smoothing with 85-115% confidence bands.

</td>
</tr>
<tr>
<td width="50%">

**Anomaly Detection**
Isolation Forest ML model automatically flags suspicious transactions without any labelled training data.

</td>
<td width="50%">

**Customer Segmentation**
RFM analysis (Recency, Frequency, Monetary) segments customers into Champions, Loyal, At Risk, and Lost.

</td>
</tr>
<tr>
<td width="50%">

**P&L Dashboard**
Weekly, monthly, and quarterly profit and loss breakdowns with gross margin by category.

</td>
<td width="50%">

**Inventory Risk**
Real-time alerts for products approaching or below reorder point with sell-through rate tracking.

</td>
</tr>
</table>

---

## Architecture

```
┌──────────────────────────────────────────────────────────────┐
│                    Next.js 15 Frontend                        │
│         App Router · TypeScript · Tailwind CSS                │
│         TanStack Query · Recharts · Glass morphism UI         │
└─────────────────────────┬────────────────────────────────────┘
                          │ REST / JSON
┌─────────────────────────▼────────────────────────────────────┐
│                    FastAPI Backend                            │
│                                                              │
│  ┌─────────────┐   ┌──────────────┐   ┌──────────────────┐  │
│  │ Data Router │   │  Analytics   │   │    AI Router     │  │
│  │  /api/data  │   │   Router     │   │    /api/ai       │  │
│  └──────┬──────┘   └──────┬───────┘   └────────┬─────────┘  │
│         │                 │                     │            │
│  ┌──────▼──────┐   ┌──────▼───────┐   ┌────────▼─────────┐  │
│  │   Polars    │   │    DuckDB    │   │    LangChain     │  │
│  │  ETL + Clean│   │ OLAP Engine  │   │  Text-to-SQL     │  │
│  └─────────────┘   └──────────────┘   │  ChromaDB RAG    │  │
│                                       └────────┬─────────┘  │
│  ┌────────────────────────┐           ┌────────▼─────────┐  │
│  │     scikit-learn       │           │   Groq Cloud     │  │
│  │  Isolation Forest      │           │  LLaMA 3.3-70B   │  │
│  │  Holt-Winters          │           │  (free tier)     │  │
│  └────────────────────────┘           └──────────────────┘  │
└──────────────────────────────────────────────────────────────┘
```

---

## Tech Stack

### Backend
| | Technology | Purpose |
|---|---|---|
| API | **FastAPI** | Async REST API with auto-generated OpenAPI docs |
| Data processing | **Polars** | Lightning-fast ETL — 10-50x faster than Pandas |
| Analytics DB | **DuckDB** | In-process OLAP engine for SQL over DataFrames |
| LLM | **Groq + LLaMA 3.3-70B** | Fastest open-source inference, free tier |
| Orchestration | **LangChain** | Text-to-SQL chain + RAG pipeline |
| Vector store | **ChromaDB** | Semantic search over business summaries |
| Embeddings | **HuggingFace sentence-transformers** | Local embeddings, zero API cost |
| Forecasting | **statsmodels** | Holt-Winters exponential smoothing |
| Anomaly detection | **scikit-learn** | Isolation Forest, unsupervised |

### Frontend
| | Technology | Purpose |
|---|---|---|
| Framework | **Next.js 15** (App Router) | React Server Components + Turbopack |
| Language | **TypeScript** | End-to-end type safety |
| Styling | **Tailwind CSS** | Utility-first with glass morphism design |
| Charts | **Recharts** | Composable, responsive data visualisation |
| Data fetching | **TanStack React Query v5** | Caching, background refetch, loading states |

---

## Getting Started

### Prerequisites
- Python 3.12+
- Node.js 20+
- [Groq API key](https://console.groq.com) — free

### 1. Clone the repo
```bash
git clone https://github.com/jaswanthAB/retailmind-ai.git
cd retailmind-ai
```

### 2. Start the backend
```bash
cd backend
pip install -r requirements.txt
cp .env.example .env
# Open .env and add your GROQ_API_KEY
export GROQ_API_KEY=your_key_here
uvicorn main:app --reload --port 8000
```

### 3. Start the frontend
```bash
cd frontend
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## Try it out

Upload the sample CSVs from the `outputs/` folder via the Upload Data page, then try these AI questions:

- *"What is the total revenue?"*
- *"Which product has the highest profit margin?"*
- *"Are there any suspicious transactions?"*
- *"Which region generates the most revenue?"*
- *"Show me sales by category"*

---

## Project Structure

```
retailmind-ai/
├── backend/
│   ├── main.py                  # FastAPI app entry point
│   ├── routers/
│   │   ├── data.py              # CSV upload + ETL endpoints
│   │   ├── analytics.py         # KPIs, forecasting, segmentation
│   │   ├── finance.py           # P&L, margins, cohort revenue
│   │   └── ai_chat.py           # AI chat + RAG endpoints
│   ├── services/
│   │   ├── db.py                # DuckDB initialisation
│   │   ├── pipeline.py          # Polars ETL pipeline
│   │   ├── rag.py               # LangChain + Groq + ChromaDB
│   │   └── forecasting.py       # Holt-Winters + Isolation Forest
│   └── requirements.txt
└── frontend/
    ├── app/
    │   ├── page.tsx             # Dashboard + hero
    │   ├── upload/              # CSV upload with drag & drop
    │   ├── analytics/           # Forecasting + customer segments
    │   ├── finance/             # P&L + margin analysis
    │   ├── anomalies/           # Anomaly detection results
    │   ├── inventory/           # Inventory risk tracker
    │   └── ai-chat/             # AI Co-Pilot interface
    ├── components/
    └── lib/                     # API client, types, utils
```

---

## FDE Skills Demonstrated

This project is purpose-built to demonstrate the core skills of a **Forward Deployed Engineer**:

- **Data Engineering** — Polars ETL pipeline with schema validation, type casting, deduplication, and DuckDB OLAP loading
- **AI/ML Integration** — LLM orchestration (LangChain), RAG pipeline (ChromaDB), time-series forecasting (Holt-Winters), anomaly detection (Isolation Forest)
- **Full-Stack Development** — Next.js 15 App Router frontend with FastAPI backend, fully typed end-to-end
- **Text-to-SQL** — Natural language question to DuckDB SQL query via Groq LLaMA 3.3-70B
- **API Design** — RESTful FastAPI with Pydantic models, rate limiting, input validation, and CORS
- **Security** — No hardcoded secrets, SQL injection prevention, destructive query blocking, file validation
- **Rapid Prototyping** — Production-quality application built end-to-end at speed
- **Customer-facing UI** — Polished glass morphism dark UI with animations, typewriter AI responses, and live charts

---

## License

MIT — free to use, fork, and build on.

---

<div align="center">
  <sub>Built by <a href="https://github.com/jaswanthAB">Jaswanth Aalla Balaji</a></sub>
</div>
