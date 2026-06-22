"""
Data Pipeline Router
====================
Upload CSVs → Polars ETL → DuckDB
"""

from fastapi import APIRouter, UploadFile, File, HTTPException, Query
from services.pipeline import pipeline, DatasetType

router = APIRouter()


@router.post("/upload/{dataset_type}")
async def upload_dataset(
    dataset_type: DatasetType,
    file: UploadFile = File(...),
):
    """Upload a CSV file and run the ETL pipeline."""
    if not file.filename.endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only CSV files are supported")

    content = await file.read()
    if len(content) > 50 * 1024 * 1024:   # 50 MB limit
        raise HTTPException(status_code=413, detail="File too large (max 50 MB)")

    try:
        result = pipeline.ingest_csv(content, dataset_type)
        return {"success": True, "result": result}
    except Exception as e:
        raise HTTPException(status_code=422, detail=str(e))


@router.get("/sample/{dataset_type}")
async def get_sample(
    dataset_type: DatasetType,
    limit: int = Query(default=50, le=500),
):
    return {"data": pipeline.get_sample(dataset_type, limit)}


@router.get("/stats")
async def get_all_stats():
    return {
        t: pipeline.get_stats(t)
        for t in ("sales", "inventory", "transactions")
    }
