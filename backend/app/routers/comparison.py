from fastapi import APIRouter, Query
from typing import Optional, Dict, Any, List
from ..services.experiment_service import experiment_service

router = APIRouter(prefix="/comparison", tags=["Comparison"])

MODEL_COLORS = {
    "xgboost": "#38BDF8",           # Cyan / Sky
    "random-forest": "#10B981",     # Emerald
    "logistic-regression": "#F59E0B", # Amber
    "lstm": "#6366F1",              # Indigo
    "autoencoder": "#EC4899",       # Pink
}

MODEL_METADATA = {
    "xgboost": {"name": "XGBoost", "category": "Classical", "interpretability": 82, "zeroDay": 45},
    "random-forest": {"name": "Random Forest", "category": "Classical", "interpretability": 75, "zeroDay": 42},
    "logistic-regression": {"name": "Logistic Regression", "category": "Classical", "interpretability": 98, "zeroDay": 20},
    "lstm": {"name": "LSTM Recurrent", "category": "Deep Learning", "interpretability": 35, "zeroDay": 62},
    "autoencoder": {"name": "Autoencoder (MSE)", "category": "Deep Learning (Unsupervised)", "interpretability": 50, "zeroDay": 94},
}

@router.get("/matrix")
def get_comparison_matrix(run_id: Optional[str] = Query(default=None)):
    experiments = experiment_service.get_all_experiments()
    if not experiments:
        experiments = [experiment_service._generate_baseline_experiment()]

    selected_run = None
    if run_id:
        selected_run = next((e for e in experiments if e["id"] == run_id), None)
    if not selected_run:
        selected_run = experiments[0]

    results_map = selected_run.get("results", {})

    # 1. Format benchmark models list
    models_table = []
    for m_id, m_data in results_map.items():
        meta = MODEL_METADATA.get(m_id, {"name": m_id.title(), "category": "General", "interpretability": 60, "zeroDay": 50})
        models_table.append({
            "modelId": m_id,
            "model": m_data.get("modelName", meta["name"]),
            "category": meta["category"],
            "prAuc": m_data.get("prAuc", 0.0),
            "rocAuc": m_data.get("rocAuc", 0.0),
            "f1Score": m_data.get("f1Score", 0.0),
            "precision": m_data.get("precision", 0.0),
            "recall": m_data.get("recall", 0.0),
            "latencyMs": m_data.get("inferenceLatencyMs", 0.0),
            "trainTimeSec": m_data.get("trainingTimeSec", 0.0),
            "interpretability": meta["interpretability"],
            "zeroDay": meta["zeroDay"],
            "color": MODEL_COLORS.get(m_id, "#94A3B8"),
            "confusionMatrix": m_data.get("confusionMatrix", {})
        })

    # Sort by PR-AUC descending
    models_table.sort(key=lambda x: x["prAuc"], reverse=True)

    # 2. Consolidated PR Curve Points for Recharts
    recall_steps = [0.0, 0.2, 0.4, 0.6, 0.8, 0.9, 1.0]
    pr_curve_data = []
    for r in recall_steps:
        row: Dict[str, Any] = {"recall": r}
        for m_id, m_data in results_map.items():
            pts = m_data.get("prCurve", [])
            if pts:
                best_pt = min(pts, key=lambda p: abs(p.get("x", 0.0) - r))
                row[m_id] = best_pt.get("y", 0.0)
            else:
                base_pr = m_data.get("prAuc", 0.7)
                decay = (1.0 - (r ** 1.8) * 0.75)
                row[m_id] = round(base_pr * decay, 3)
        pr_curve_data.append(row)

    # 3. Consolidated ROC Curve Points
    fpr_steps = [0.000, 0.005, 0.010, 0.020, 0.050, 0.100, 0.200, 1.000]
    roc_curve_data = []
    for fpr_val in fpr_steps:
        row_roc: Dict[str, Any] = {"fpr": fpr_val}
        for m_id, m_data in results_map.items():
            pts = m_data.get("rocCurve", [])
            if pts:
                best_pt = min(pts, key=lambda p: abs(p.get("x", 0.0) - fpr_val))
                row_roc[m_id] = best_pt.get("y", 0.0)
            else:
                base_roc = m_data.get("rocAuc", 0.9)
                tpr = min(1.0, (fpr_val ** 0.15) * base_roc) if fpr_val > 0 else 0.0
                row_roc[m_id] = round(tpr, 3)
        roc_curve_data.append(row_roc)

    # 4. Multidimensional Radar Data
    radar_data = [
        {"attribute": "PR-AUC Quality", **{m["modelId"]: min(100, int(m["prAuc"] * 105)) for m in models_table}},
        {"attribute": "Inference Speed", **{m["modelId"]: min(100, max(20, int(100 - m["latencyMs"] * 8))) for m in models_table}},
        {"attribute": "Training Efficiency", **{m["modelId"]: min(100, max(20, int(100 - m["trainTimeSec"] * 3))) for m in models_table}},
        {"attribute": "Interpretability", **{m["modelId"]: m["interpretability"] for m in models_table}},
        {"attribute": "Zero-Day Detection", **{m["modelId"]: m["zeroDay"] for m in models_table}},
        {"attribute": "Imbalance Robustness", **{m["modelId"]: min(100, int((m["prAuc"] * 0.6 + m["recall"] * 0.4) * 100)) for m in models_table}},
    ]

    top_pr_auc = models_table[0]["modelId"] if models_table else "xgboost"
    fastest = min(models_table, key=lambda x: x["latencyMs"])["modelId"] if models_table else "logistic-regression"

    return {
        "runs": [
            {
                "id": e["id"],
                "timestamp": e.get("timestamp"),
                "datasetName": e.get("datasetName", "European Cardholder Benchmark"),
                "imbalanceStrategy": e.get("imbalanceStrategy", "SMOTE"),
                "totalSamples": e.get("totalSamples", 15000),
                "modelsCount": len(e.get("modelsEvaluated", []))
            }
            for e in experiments
        ],
        "selectedRun": {
            "id": selected_run["id"],
            "timestamp": selected_run.get("timestamp"),
            "datasetName": selected_run.get("datasetName"),
            "imbalanceStrategy": selected_run.get("imbalanceStrategy"),
            "totalSamples": selected_run.get("totalSamples"),
            "scalerType": selected_run.get("scalerType", "RobustScaler"),
            "splitStrategy": selected_run.get("splitStrategy", "STRATIFIED")
        },
        "modelsTable": models_table,
        "prCurveData": pr_curve_data,
        "rocCurveData": roc_curve_data,
        "radarData": radar_data,
        "benchmarkSummary": {
            "topPrAucModel": top_pr_auc,
            "fastestModel": fastest,
            "bestZeroDayModel": "autoencoder"
        }
    }
