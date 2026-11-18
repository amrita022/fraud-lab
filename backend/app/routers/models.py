from fastapi import APIRouter, HTTPException, Query
from pydantic import BaseModel, Field
from typing import Optional, Dict, Any, List
from ..models.emerging import EmergingAIResearchCatalog
from ..services.training_manager import training_manager

router = APIRouter(prefix="/models", tags=["Models"])

class TrainSingleModelPayload(BaseModel):
    hyperparameters: Optional[Dict[str, Any]] = Field(default_factory=dict)
    imbalanceStrategy: str = Field(default="SMOTE")
    scalerType: str = Field(default="RobustScaler")
    scalingTarget: str = Field(default="TIME_AND_AMOUNT_ONLY")
    splitStrategy: str = Field(default="STRATIFIED")
    sampleSize: Optional[int] = Field(default=10000, le=50000)
    randomSeed: int = Field(default=42)

@router.get("/catalog")
def get_models_catalog():
    return [
        {
            "id": "logistic-regression",
            "name": "Logistic Regression",
            "category": "CLASSICAL",
            "status": "IMPLEMENTED",
            "primaryTarget": True,
            "shortDescription": "Cost-sensitive Generalized Linear Model with Sigmoid link, L2 regularization, and inverse class frequency weighting.",
            "workingPrinciple": "Computes the log-odds of the transaction being fraudulent as a linear combination of normalized PCA features. Uses inverse class frequency weighting to penalize minority misclassifications without warping feature geometry.",
            "mathematicalIntuition": "P(y=1|x) = σ(w^T x + b) = 1 / (1 + e^{-(w^T x + b)}). Objective minimizes weighted binary cross-entropy with L2 penalty: J(w) = - 1/N ∑ [ w_1 y log(p) + w_0 (1-y) log(1-p) ] + 1/(2C) ||w||_2^2.",
            "advantages": [
                "Strict sub-millisecond execution (< 0.05ms) fits strict payment gateway authorization SLAs.",
                "Full model interpretability via direct feature weights and odds ratios (exp(w_j)).",
                "Deterministic convex optimization with guaranteed global convergence."
            ],
            "disadvantages": [
                "Cannot model non-linear boundaries or cross-feature synergies without manual interaction expansion.",
                "Sensitive to extreme monetary outliers if unscaled."
            ],
            "defaultHyperparameters": {
                "C": 1.0,
                "class_weight": "balanced",
                "max_iter": 1000
            }
        },
        {
            "id": "random-forest",
            "name": "Random Forest",
            "category": "CLASSICAL",
            "status": "IMPLEMENTED",
            "primaryTarget": True,
            "shortDescription": "Ensemble of de-correlated decision trees with balanced bootstrap subsampling and Gini impurity node splitting.",
            "workingPrinciple": "Builds a forest of unpruned decision trees using bootstrap aggregating (bagging) and random feature sub-selection. Balanced bootstrap subsampling draws legitimate and fraud transactions with equal representation for each tree.",
            "mathematicalIntuition": "f(x) = 1/B ∑_{b=1}^B T_b(x). Node split maximizes Gini gain: Δ Gini = Gini(parent) - (N_L/N) Gini(L) - (N_R/N) Gini(R), where Gini(t) = 1 - ∑ p_k^2.",
            "advantages": [
                "Naturally captures non-linear feature interactions and conditional threshold logic.",
                "Robust against scaling differences in continuous variables.",
                "Provides intrinsic Gini-based feature importance ranking."
            ],
            "disadvantages": [
                "Larger memory footprint (~100-200 MB for deep trees).",
                "Higher inference latency (~1.5-4.0 ms) than linear models."
            ],
            "defaultHyperparameters": {
                "n_estimators": 100,
                "max_depth": 12,
                "class_weight": "balanced_subsample"
            }
        },
        {
            "id": "xgboost",
            "name": "XGBoost",
            "category": "CLASSICAL",
            "status": "IMPLEMENTED",
            "primaryTarget": True,
            "shortDescription": "Gradient boosted decision trees minimizing second-order Taylor expansion loss with scale_pos_weight.",
            "workingPrinciple": "Sequentially constructs shallow trees that fit the negative gradient (pseudo-residuals) of the loss function. Uses scale_pos_weight = N_neg / N_pos to scale positive fraud instance gradients directly.",
            "mathematicalIntuition": "Objective: Obj^(t) ≈ ∑ [ g_i f_t(x_i) + 1/2 h_i f_t(x_i)^2 ] + γ T + 1/2 λ ∑ w_j^2, where g_i = ∂l/∂ŷ and h_i = ∂^2l/∂ŷ^2. Leaf weight w_j* = - G_j / (H_j + λ).",
            "advantages": [
                "State-of-the-art benchmark performance on tabular financial attributes.",
                "Explicit mathematical compensation for severe class imbalance via scale_pos_weight.",
                "Fast histogram-based quantization with sub-millisecond scoring (~0.4 ms)."
            ],
            "disadvantages": [
                "Prone to overfitting if learning rate and tree depth are not strictly regularized.",
                "Requires careful early stopping on validation holdout."
            ],
            "defaultHyperparameters": {
                "n_estimators": 120,
                "max_depth": 5,
                "learning_rate": 0.08,
                "scale_pos_weight": 578.0
            }
        },
        {
            "id": "autoencoder",
            "name": "Autoencoder (Unsupervised Anomaly)",
            "category": "DEEP_LEARNING",
            "status": "IMPLEMENTED",
            "primaryTarget": True,
            "shortDescription": "Reconstruction bottleneck neural network trained exclusively on legitimate transactions to detect zero-day anomalies.",
            "workingPrinciple": "Learns an identity mapping f(x) ≈ x through a constricted bottleneck layer. By training strictly on normal transactions, it learns the low-dimensional manifold of legitimate purchasing behavior. Unseen fraudulent patterns produce high reconstruction error (MSE).",
            "mathematicalIntuition": "Loss: L(x, x̂) = 1/d ∑_{j=1}^d (x_j - x̂_j)^2. Anomaly decision: ŷ = 1 if MSE(x) ≥ τ, where τ is selected strictly on the validation partition to optimize F1 score.",
            "advantages": [
                "Requires zero fraud labels during training; immune to historical label bias.",
                "Capable of flagging novel, uncatalogued zero-day fraud typologies.",
                "Calculates per-feature reconstruction error for fine-grained root cause explanation."
            ],
            "disadvantages": [
                "Lower PR-AUC on known historical fraud patterns compared to supervised tree ensembles.",
                "Requires careful validation threshold selection to avoid false decline spikes."
            ],
            "defaultHyperparameters": {
                "encoding_dim": 12,
                "hidden_dim": 20,
                "epochs": 15,
                "batch_size": 128,
                "learning_rate": 0.005
            }
        },
        {
            "id": "lstm",
            "name": "LSTM Recurrent Network",
            "category": "DEEP_LEARNING",
            "status": "IMPLEMENTED",
            "primaryTarget": True,
            "shortDescription": "Gated recurrent neural network capturing temporal feature patterns across chronologically ordered transaction streams.",
            "workingPrinciple": "Processes time-sorted transaction windows through forget, input, and output gates to maintain long-term memory cells. Captures sudden shifts in velocity, frequency, and amount trajectories.",
            "mathematicalIntuition": "Gates: f_t = σ(W_f [h_{t-1}, x_t] + b_f), i_t = σ(W_i [h_{t-1}, x_t] + b_i), C_t = f_t * C_{t-1} + i_t * tanh(W_c [h_{t-1}, x_t] + b_c), o_t = σ(W_o [h_{t-1}, x_t] + b_o), h_t = o_t * tanh(C_t).",
            "advantages": [
                "Retains multi-step memory across transaction arrival intervals.",
                "Effective at identifying burst-testing bots and rapid account draining."
            ],
            "disadvantages": [
                "Highest training and inference computational overhead (~6-15ms/txn).",
                "European benchmark lacks individual account IDs; sequence operates over macro time-ordered stream."
            ],
            "defaultHyperparameters": {
                "sequence_length": 4,
                "hidden_units": 32,
                "epochs": 12,
                "batch_size": 128,
                "learning_rate": 0.003
            }
        },
        EmergingAIResearchCatalog.get_gnn_specs(),
        EmergingAIResearchCatalog.get_meta_learning_specs(),
    ]

@router.get("/{model_id}/info")
def get_model_info(model_id: str):
    catalog = get_models_catalog()
    model = next((m for m in catalog if m["id"] == model_id), None)
    if not model:
        raise HTTPException(status_code=404, detail=f"Model '{model_id}' not found in catalog.")
    return model

@router.post("/{model_id}/train")
def train_model(model_id: str, payload: TrainSingleModelPayload):
    if model_id in ["gnn", "meta-learning"]:
        raise HTTPException(
            status_code=400,
            detail=f"{model_id.upper()} is categorized as an Emerging AI research extension. Tabular anonymized benchmarks lack entity relational graphs (merchant IDs, cardholder nodes, IP topology) required for authentic empirical evaluation."
        )
    try:
        job = training_manager.start_training_job(
            model_id=model_id,
            hyperparameters=payload.hyperparameters or {},
            scaler_type=payload.scalerType,
            scaling_target=payload.scalingTarget,
            split_strategy=payload.splitStrategy,
            imbalance_strategy=payload.imbalanceStrategy,
            sample_size=payload.sampleSize,
            random_seed=payload.randomSeed
        )
        return job
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@router.get("/jobs/{job_id}")
def get_job_status(job_id: str):
    job = training_manager.get_job_status(job_id)
    if not job:
        raise HTTPException(status_code=404, detail=f"Job '{job_id}' not found.")
    return job

@router.get("/jobs")
def list_training_jobs():
    return training_manager.list_jobs()

@router.get("/{model_id}/latest-evaluation")
def get_latest_evaluation(model_id: str):
    eval_res = training_manager.get_latest_evaluation(model_id)
    if not eval_res:
        raise HTTPException(status_code=404, detail=f"No evaluation results recorded for model '{model_id}'.")
    return eval_res
