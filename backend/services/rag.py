"""
RAG Service
===========
LangChain + ChromaDB + Groq (Llama 3.3-70B)
Provides two capabilities:
  1. Natural-language → DuckDB SQL (Text-to-SQL agent)
  2. Document Q&A over ingested business data summaries
"""

import os
from langchain_groq import ChatGroq
from langchain_community.vectorstores import Chroma
from langchain_community.embeddings import HuggingFaceEmbeddings
from langchain_core.prompts import ChatPromptTemplate
from langchain_core.output_parsers import StrOutputParser
from langchain_core.runnables import RunnablePassthrough
from services.db import get_conn

GROQ_API_KEY      = os.getenv("GROQ_API_KEY", "")
CHROMA_PERSIST_DIR = os.getenv("CHROMA_PERSIST_DIR", "./chroma_db")

# ── DuckDB schema context ─────────────────────────────────────────────────────
DB_SCHEMA = """
Tables available in DuckDB:

sales(id, date DATE, product_id, product_name, category, region,
      quantity INTEGER, unit_price DOUBLE, revenue DOUBLE, cost DOUBLE,
      profit DOUBLE, customer_id)

inventory(product_id, product_name, category, stock_level INTEGER,
          reorder_point INTEGER, unit_cost DOUBLE, last_updated TIMESTAMP)

transactions(txn_id, date DATE, customer_id, amount DOUBLE, type,
             status, payment_method, is_anomaly BOOLEAN)
"""

TEXT_TO_SQL_PROMPT = ChatPromptTemplate.from_messages([
    ("system", """You are an expert DuckDB SQL analyst for a retail & finance platform.
Given the database schema below, write a single valid DuckDB SQL query that answers the user's question.
Return ONLY the SQL query — no explanation, no markdown, no extra text.

CRITICAL RULES:
- The table name is exactly "sales" (never "sale", never "Sales")
- The table name is exactly "inventory" (never "Inventory")
- The table name is exactly "transactions" (never "transaction")
- Always use lowercase table names

{schema}
"""),
    ("human", "{question}"),
])

INSIGHT_PROMPT = ChatPromptTemplate.from_messages([
    ("system", """You are RetailMind AI, a senior data analyst and finance advisor.
You have access to the following query result from the database:

{query_result}

Provide a concise, insightful analysis (3-5 bullet points) in plain English.
Focus on business impact, trends, and actionable recommendations.
Use $ for currency values and % for percentages.
"""),
    ("human", "{question}"),
])


class RAGService:
    def __init__(self):
        self.llm = ChatGroq(
            api_key=GROQ_API_KEY,
            model="llama-3.3-70b-versatile",
            temperature=0.1,
            max_tokens=2048,
        )
        self.embeddings = HuggingFaceEmbeddings(
            model_name="sentence-transformers/all-MiniLM-L6-v2"
        )
        self.vectorstore = Chroma(
            persist_directory=CHROMA_PERSIST_DIR,
            embedding_function=self.embeddings,
            collection_name="retailmind",
        )

    async def answer(self, question: str) -> dict:
        """
        Full pipeline:
          1. LLM generates SQL
          2. DuckDB executes SQL
          3. LLM interprets results
        """
        # Step 1 — Text-to-SQL
        sql_chain = TEXT_TO_SQL_PROMPT | self.llm | StrOutputParser()
        sql = await sql_chain.ainvoke({"schema": DB_SCHEMA, "question": question})
        sql = sql.strip().strip("```sql").strip("```").strip()

        # Auto-correct common LLM table name mistakes
        import re
        sql = re.sub(r'\bsale\b', 'sales', sql, flags=re.IGNORECASE)
        sql = re.sub(r'\btransaction\b', 'transactions', sql, flags=re.IGNORECASE)
        sql = re.sub(r'\bSales\b', 'sales', sql)
        sql = re.sub(r'\bInventory\b', 'inventory', sql)

        # Step 2 — Execute against DuckDB (SELECT only — block destructive SQL)
        _forbidden = {"drop", "delete", "insert", "update", "alter", "truncate", "create", "replace"}
        if any(kw in sql.lower().split() for kw in _forbidden):
            query_result = "Blocked: only SELECT queries are permitted."
            rows = []
            error = "Destructive SQL blocked"
        else:
            try:
                conn = get_conn()
                result_df = conn.execute(sql).fetchdf()
                query_result = result_df.to_string(index=False, max_rows=50)
                rows = result_df.to_dict(orient="records")
                error = None
            except Exception as e:
                query_result = f"Query error: {str(e)}"
                rows = []
                error = str(e)

        # Step 3 — Insight generation
        insight_chain = INSIGHT_PROMPT | self.llm | StrOutputParser()
        insight = await insight_chain.ainvoke({
            "query_result": query_result,
            "question": question,
        })

        return {
            "question": question,
            "sql":      sql,
            "rows":     rows[:100],
            "insight":  insight,
            "error":    error,
        }

    async def index_summary(self, text: str, metadata: dict) -> None:
        """Add a data summary to the vector store for semantic search."""
        self.vectorstore.add_texts([text], metadatas=[metadata])

    async def semantic_search(self, query: str, k: int = 5) -> list[dict]:
        docs = self.vectorstore.similarity_search(query, k=k)
        return [{"content": d.page_content, "metadata": d.metadata} for d in docs]


rag_service = RAGService()
