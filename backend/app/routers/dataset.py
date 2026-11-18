from fastapi import APIRouter, UploadFile, File, HTTPException, Query
from pydantic import BaseModel, Field
from typing import Optional, List, Dict, Any
from ..services.dataset_service import dataset_service
from ..services.dataset_validator import DatasetValidationError

router = APIRouter(prefix="/dataset", tags=["Dataset"])

class LoadPathPayload(BaseModel):
    filePath: str = Field(..., description="Absolute or relative file path to a local CSV dataset.")

@router.post("/upload")
async def upload_dataset_csv(file: UploadFile = File(...)):
    """Uploads and validates a CSV dataset file conforming to the European Credit Card Fraud schema."""
    if not file.filename.lower().endswith('.csv'):
        raise HTTPException(status_code=400, detail="Only CSV files (.csv) are accepted.")

    try:
        contents = await file.read()
        result = dataset_service.upload_dataset(contents, file.filename)
        return result
    except DatasetValidationError as e:
        raise HTTPException(status_code=422, detail={
            "error": "DatasetValidationError",
            "message": e.message,
            "details": e.details
        })
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to process uploaded file: {str(e)}")

@router.post("/load-path")
def load_dataset_from_local_path(payload: LoadPathPayload):
    """Configures and loads a dataset from a local server filesystem path."""
    try:
        result = dataset_service.load_from_local_path(payload.filePath)
        return result
    except DatasetValidationError as e:
        raise HTTPException(status_code=422, detail={
            "error": "DatasetValidationError",
            "message": e.message,
            "details": e.details
        })
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Failed to load dataset from path: {str(e)}")

@router.get("/summary")
def get_dataset_summary():
    """Returns high-level transaction volume, class breakdown, and dataset metadata."""
    return dataset_service.get_summary()

@router.get("/features")
def get_features_list():
    """Returns list of feature column names."""
    summary = dataset_service.get_summary()
    return {
        "features": summary["features"],
        "keyFeatures": ["V14", "V17", "V12", "V10", "V4", "V11", "Amount", "Time"]
    }

@router.get("/quality")
def get_data_quality_report():
    """Returns detailed missing value analysis and duplicate transaction analysis."""
    return dataset_service.get_data_quality_report()

@router.get("/statistics")
def get_feature_statistics():
    """Returns comprehensive statistical summaries (mean, std, percentiles, skew, kurtosis, correlation)."""
    return dataset_service.get_feature_statistics()

@router.get("/distribution/amount")
def get_amount_distribution():
    """Returns transaction amount distribution, percentiles, and log-scale comparison."""
    return dataset_service.get_amount_distribution()

@router.get("/preview")
def preview_transactions(
    page: int = Query(default=1, ge=1, description="Page number"),
    page_size: int = Query(default=25, ge=5, le=100, description="Items per page"),
    search: Optional[str] = Query(default=None, description="Search term by index or amount"),
    class_filter: str = Query(default="ALL", pattern="^(ALL|LEGITIMATE|FRAUDULENT)$"),
    min_amount: Optional[float] = Query(default=None, ge=0),
    max_amount: Optional[float] = Query(default=None, ge=0),
    sort_by: str = Query(default="Time"),
    sort_order: str = Query(default="asc", pattern="^(asc|desc)$")
):
    """Provides searchable, filtered, and paginated transaction records."""
    return dataset_service.preview_transactions(
        page=page,
        page_size=page_size,
        search=search,
        class_filter=class_filter,
        min_amount=min_amount,
        max_amount=max_amount,
        sort_by=sort_by,
        sort_order=sort_order
    )

@router.get("/record/{record_id}")
def get_single_record(record_id: int):
    """Retrieves full 30-feature inspection for a specific transaction by index/ID."""
    try:
        return dataset_service.get_single_record(record_id)
    except DatasetValidationError as e:
        raise HTTPException(status_code=404, detail=e.message)
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
