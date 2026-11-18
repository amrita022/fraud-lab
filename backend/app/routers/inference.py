import io
import pandas as pd
from fastapi import APIRouter, HTTPException, UploadFile, File, Form, Query
from pydantic import BaseModel, Field
from typing import Dict, Any, List, Optional
from ..services.inference_service import inference_service

router = APIRouter(prefix="/inference", tags=["Inference"])


class ScoreTransactionPayload(BaseModel):
    modelId: str = Field(default="xgboost")
    features: Dict[str, float]


class BatchJsonPayload(BaseModel):
    modelId: str = Field(default="xgboost")
    threshold: Optional[float] = Field(default=None)
    records: List[Dict[str, Any]]


@router.get("/presets")
def get_inference_presets():
    return inference_service.get_presets()


@router.get("/sample-batch")
def get_sample_test_batch(n: int = Query(default=50, ge=5, le=500)):
    """Returns a ready-to-test sample containing genuine positive fraud vectors and negative legitimate controls."""
    try:
        return inference_service.get_sample_test_batch(n=n)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/score")
def score_transaction(payload: ScoreTransactionPayload):
    try:
        return inference_service.score_transaction(
            model_id=payload.modelId,
            features=payload.features
        )
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@router.post("/batch")
async def batch_predict_csv(
    file: UploadFile = File(...),
    modelId: str = Form("xgboost"),
    threshold: Optional[float] = Form(None)
):
    """
    Accepts an uploaded CSV file containing credit card transactions.
    Scores every record through the specified trained model and returns summary statistics,
    per-transaction risk tiers, and downloadable enriched CSV results.
    """
    if not file.filename.lower().endswith(".csv"):
        raise HTTPException(status_code=400, detail="Only CSV files (.csv) are supported for batch scoring.")

    try:
        content = await file.read()
        df = pd.read_csv(io.BytesIO(content))
        if len(df) == 0:
            raise HTTPException(status_code=400, detail="Uploaded CSV file is empty.")

        return inference_service.batch_predict(
            model_id=modelId,
            df=df,
            threshold=threshold
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Batch scoring failed: {str(e)}")


@router.post("/batch-json")
def batch_predict_json(payload: BatchJsonPayload):
    """Scores an array of transaction feature dictionaries."""
    try:
        if not payload.records:
            raise HTTPException(status_code=400, detail="No transaction records provided.")
        df = pd.DataFrame(payload.records)
        return inference_service.batch_predict(
            model_id=payload.modelId,
            df=df,
            threshold=payload.threshold
        )
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Batch scoring failed: {str(e)}")
