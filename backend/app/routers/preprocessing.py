from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import Optional, Dict, Any
from ..services.preprocessor_service import preprocessor_service

router = APIRouter(prefix="/preprocessing", tags=["Preprocessing"])

class RunPreprocessingPayload(BaseModel):
    scalerType: str = Field(default="RobustScaler", description="Scaler: RobustScaler, StandardScaler, MinMaxScaler, or NONE")
    scalingTarget: str = Field(default="TIME_AND_AMOUNT_ONLY", description="TIME_AND_AMOUNT_ONLY or ALL_FEATURES")
    splitStrategy: str = Field(default="STRATIFIED", description="STRATIFIED or CHRONOLOGICAL")
    trainRatio: float = Field(default=0.70, ge=0.4, le=0.85)
    valRatio: float = Field(default=0.15, ge=0.05, le=0.3)
    testRatio: float = Field(default=0.15, ge=0.05, le=0.3)
    imbalanceStrategy: str = Field(default="SMOTE", description="NONE, SMOTE, or RANDOM_UNDERSAMPLE")
    handleDuplicates: str = Field(default="DROP", description="DROP or KEEP")
    handleMissing: str = Field(default="DROP", description="DROP or MEDIAN")
    randomSeed: int = Field(default=42)

@router.get("/strategies")
def get_available_strategies():
    """Returns catalog of supported preprocessing scalers, splitting types, and resampling algorithms."""
    return preprocessor_service.get_available_strategies()

@router.post("/run")
def execute_preprocessing(payload: RunPreprocessingPayload):
    """Executes full preprocessing pipeline with data leakage prevention audit."""
    # Ensure ratios sum to approx 1.0
    total_ratio = payload.trainRatio + payload.valRatio + payload.testRatio
    if abs(total_ratio - 1.0) > 0.02:
        raise HTTPException(
            status_code=400,
            detail=f"Split ratios must sum to 1.0 (currently sums to {total_ratio:.2f})."
        )

    try:
        result = preprocessor_service.execute_pipeline(
            scaler_type=payload.scalerType,
            scaling_target=payload.scalingTarget,
            split_strategy=payload.splitStrategy,
            train_ratio=payload.trainRatio,
            val_ratio=payload.valRatio,
            test_ratio=payload.testRatio,
            imbalance_strategy=payload.imbalanceStrategy,
            handle_duplicates=payload.handleDuplicates,
            handle_missing=payload.handleMissing,
            random_seed=payload.randomSeed
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Preprocessing execution error: {str(e)}")

@router.get("/latest")
def get_latest_preprocessing_run():
    """Retrieves the configuration, splits, and audit result of the latest preprocessing execution."""
    return preprocessor_service.get_latest_result()
