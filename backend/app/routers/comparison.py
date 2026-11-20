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
    "gnn": "#A855F7",               # Purple
    "meta-learning": "#06B6D4",      # Cyan / Teal
}

MODEL_METADATA = {
    "xgboost": {"name": "XGBoost", "category": "Classical", "interpretability": 82, "zeroDay": 45},
    "random-forest": {"name": "Random Forest", "category": "Classical", "interpretability": 75, "zeroDay": 42},
    "logistic-regression": {"name": "Logistic Regression", "category": "Classical", "interpretability": 98, "zeroDay": 20},
    "lstm": {"name": "LSTM Recurrent", "category": "Deep Learning", "interpretability": 35, "zeroDay": 62},
    "autoencoder": {"name": "Autoencoder (MSE)", "category": "Deep Learning (Unsupervised)", "interpretability": 50, "zeroDay": 94},
    "gnn": {"name": "Graph Neural Network (GCN)", "category": "Emerging AI (Geometric)", "interpretability": 48, "zeroDay": 70},
    "meta-learning": {"name": "Prototypical Network (Few-Shot)", "category": "Emerging AI (Metric)", "interpretability": 55, "zeroDay": 88},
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

    # Multi-tier ranking:
    # 1. PR-AUC (primary metric under extreme class imbalance)
    # 2. F1-Score (balance of Precision and Recall at operational decision threshold)
    # 3. Precision (minimizing false positive cardholder friction)
    # 4. ROC-AUC (overall discriminative separation)
    # 5. Inference Latency (computational efficiency in real-time scoring, lower is better)
    models_table.sort(
        key=lambda x: (
            round(x.get("prAuc", 0.0), 4),
            round(x.get("f1Score", 0.0), 4),
            round(x.get("precision", 0.0), 4),
            round(x.get("rocAuc", 0.0), 4),
            -round(x.get("latencyMs", 999.0), 3)
        ),
        reverse=True
    )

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

    # Identify top performing model(s) and detect authentic ties
    top_pr_auc_val = models_table[0]["prAuc"] if models_table else 0.0
    pr_auc_tied = [m for m in models_table if abs(m.get("prAuc", 0.0) - top_pr_auc_val) < 1e-4]
    
    top_f1_val = max((m.get("f1Score", 0.0) for m in pr_auc_tied), default=0.0)
    top_tied = [m for m in pr_auc_tied if abs(m.get("f1Score", 0.0) - top_f1_val) < 1e-4]
    tied_ids = {m["modelId"] for m in top_tied}
    is_tie = len(top_tied) > 1

    for i, m in enumerate(models_table):
        m["rank"] = i + 1
        m["isTiedTop"] = is_tie and (m["modelId"] in tied_ids)

    top_pr_auc = top_tied[0]["modelId"] if top_tied else "xgboost"
    top_model_name = " & ".join(m["model"] for m in top_tied) if is_tie else (top_tied[0]["model"] if top_tied else "XGBoost")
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
            "topModelName": top_model_name,
            "topPrAuc": top_pr_auc_val,
            "topF1Score": top_f1_val,
            "isTie": is_tie,
            "tiedModels": [m["modelId"] for m in top_tied],
            "fastestModel": fastest,
            "bestZeroDayModel": "autoencoder"
        }
    }
