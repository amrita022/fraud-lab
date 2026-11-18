from fastapi import APIRouter, HTTPException
from pydantic import BaseModel, Field
from typing import List, Optional
from ..services.experiment_service import experiment_service

router = APIRouter(prefix="/experiments", tags=["Experiments"])

class RunExperimentPayload(BaseModel):
    modelIds: List[str] = Field(default=["xgboost", "random-forest", "logistic-regression"])
    imbalanceStrategy: str = Field(default="SMOTE")
    scalerType: str = Field(default="RobustScaler")
    scalingTarget: str = Field(default="TIME_AND_AMOUNT_ONLY")
    splitStrategy: str = Field(default="STRATIFIED")
    testSize: float = Field(default=0.2, ge=0.05, le=0.5)
    sampleSize: Optional[int] = Field(default=10000, le=50000)
    randomSeed: int = Field(default=42)

@router.get("")
def list_experiments():
    return experiment_service.get_all_experiments()

@router.post("/run")
def execute_experiment(payload: RunExperimentPayload):
    try:
        result = experiment_service.run_experiment(
            model_ids=payload.modelIds,
            imbalance_strategy=payload.imbalanceStrategy,
            scaler_type=payload.scalerType,
            scaling_target=payload.scalingTarget,
            split_strategy=payload.splitStrategy,
            test_size=payload.testSize,
            sample_size=payload.sampleSize,
            random_seed=payload.randomSeed
        )
        return result
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
