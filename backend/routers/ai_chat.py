"""
AI Co-Pilot Router
==================
Natural language Q&A over business data.
LangChain + Groq (Llama 3.3-70B) + ChromaDB RAG + Text-to-SQL
"""

from fastapi import APIRouter, HTTPException, Request
from pydantic import BaseModel
from services.rag import rag_service
import time
from collections import defaultdict

router = APIRouter()

# Simple in-memory rate limiter: max 20 AI requests per IP per minute
_rate_store: dict[str, list[float]] = defaultdict(list)
RATE_LIMIT = 20
RATE_WINDOW = 60  # seconds

def _check_rate_limit(ip: str):
    now = time.time()
    window = _rate_store[ip]
    # Drop timestamps outside the window
    _rate_store[ip] = [t for t in window if now - t < RATE_WINDOW]
    if len(_rate_store[ip]) >= RATE_LIMIT:
        raise HTTPException(status_code=429, detail="Too many requests. Slow down.")
    _rate_store[ip].append(now)


class ChatRequest(BaseModel):
    question: str
    conversation_id: str | None = None


class IndexRequest(BaseModel):
    text: str
    source: str
    dataset_type: str


SUGGESTED_QUESTIONS = [
    "What were the top 5 products by revenue last month?",
    "Which region has the highest profit margin?",
    "Show me monthly revenue trends for this year",
    "Are there any unusual transactions I should investigate?",
    "Which product categories are underperforming?",
    "What's our average order value by customer segment?",
    "Which products are at risk of going out of stock?",
    "Compare revenue between Q1 and Q2",
]


@router.post("/chat")
async def chat(request: ChatRequest, req: Request):
    """Ask a natural language question — returns SQL, data, and AI insight."""
    _check_rate_limit(req.client.host if req.client else "unknown")
    if not request.question.strip():
        raise HTTPException(status_code=400, detail="Question cannot be empty")
    if len(request.question) > 500:
        raise HTTPException(status_code=400, detail="Question too long (max 500 chars)")

    try:
        result = await rag_service.answer(request.question)
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"AI service error: {str(e)}")


@router.post("/index")
async def index_document(request: IndexRequest):
    """Add a text summary to the RAG vector store."""
    await rag_service.index_summary(
        text=request.text,
        metadata={"source": request.source, "dataset_type": request.dataset_type},
    )
    return {"success": True, "message": "Document indexed"}


@router.post("/search")
async def semantic_search(query: str, k: int = 5):
    """Semantic search over indexed documents."""
    results = await rag_service.semantic_search(query, k)
    return {"results": results}


@router.get("/suggestions")
async def get_suggestions():
    """Return pre-built question suggestions for the UI."""
    return {"suggestions": SUGGESTED_QUESTIONS}
