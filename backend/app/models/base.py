import time
import numpy as np
from abc import ABC, abstractmethod
from typing import Dict, Any, Tuple, Optional, List
from sklearn.metrics import (
    accuracy_score,
    precision_score,
    recall_score,
    f1_score,
    roc_auc_score,
    precision_recall_curve,
    roc_curve,
    auc,
    confusion_matrix,
    balanced_accuracy_score
)

class BaseFraudModel(ABC):
    def __init__(self, model_id: str, name: str, category: str):
        self.model_id = model_id
        self.name = name
        self.category = category
        self.training_time_sec = 0.0
        self.is_trained = False
        self.tuned_threshold: float = 0.5
        self.hyperparameters: Dict[str, Any] = {}

    @abstractmethod
    def fit(self, X_train: np.ndarray, y_train: np.ndarray, X_val: Optional[np.ndarray] = None, y_val: Optional[np.ndarray] = None) -> 'BaseFraudModel':
        pass

    @abstractmethod
    def predict_proba(self, X: np.ndarray) -> np.ndarray:
        """Returns 1D array of fraud probabilities or continuous anomaly scores for class 1."""
        pass

    def predict(self, X: np.ndarray, threshold: Optional[float] = None) -> np.ndarray:
        t = threshold if threshold is not None else self.tuned_threshold
        probas = self.predict_proba(X)
        return (probas >= t).astype(int)

    def evaluate(self, X_test: np.ndarray, y_test: np.ndarray, threshold: Optional[float] = None) -> Dict[str, Any]:
        """Calculates authentic scientific metrics on holdout test set using actual predictions and scores."""
        t = threshold if threshold is not None else self.tuned_threshold

        start_time = time.perf_counter()
        y_prob = self.predict_proba(X_test)
        inference_duration_sec = time.perf_counter() - start_time
        latency_ms = (inference_duration_sec / max(len(X_test), 1)) * 1000.0

        # Binary predictions at specified threshold
        y_pred = (y_prob >= t).astype(int)

        # Standard Scientific Metrics
        acc = float(accuracy_score(y_test, y_pred))
        prec = float(precision_score(y_test, y_pred, zero_division=0))
        rec = float(recall_score(y_test, y_pred, zero_division=0))
        f1 = float(f1_score(y_test, y_pred, zero_division=0))
        bal_acc = float(balanced_accuracy_score(y_test, y_pred))

        # ROC Curve & AUC - Computed from continuous probabilities / scores, NOT binary labels
        try:
            roc_auc = float(roc_auc_score(y_test, y_prob))
            fpr, tpr, _ = roc_curve(y_test, y_prob)
            step = max(1, len(fpr) // 15)
            roc_points = [{"x": round(float(fpr[i]), 4), "y": round(float(tpr[i]), 4)} for i in range(0, len(fpr), step)]
            if not any(p["x"] == 1.0 for p in roc_points):
                roc_points.append({"x": 1.0, "y": 1.0})
        except Exception:
            roc_auc = 0.5
            roc_points = [{"x": 0.0, "y": 0.0}, {"x": 1.0, "y": 1.0}]

        # PR Curve & PR-AUC (AUPRC - The critical metric under severe class imbalance)
        try:
            p_curve, r_curve, _ = precision_recall_curve(y_test, y_prob)
            pr_auc = float(auc(r_curve, p_curve))
            step = max(1, len(r_curve) // 15)
            pr_points = [{"x": round(float(r_curve[i]), 4), "y": round(float(p_curve[i]), 4)} for i in range(0, len(r_curve), step)]
        except Exception:
            pr_auc = float(np.mean(y_test))
            pr_points = []

        # Confusion Matrix
        tn, fp, fn, tp = confusion_matrix(y_test, y_pred, labels=[0, 1]).ravel()

        # Explanation for accuracy paradox in imbalanced domains
        accuracy_explanation = (
            f"Overall accuracy is {acc * 100:.2f}%, but in financial fraud with ~0.17% fraud prevalence, "
            f"a naive baseline predicting 100% legitimate achieves 99.83% accuracy while capturing 0 frauds. "
            f"PR-AUC ({pr_auc:.4f}) and Recall ({rec * 100:.1f}%) provide the true measure of detection efficacy."
        )

        return {
            "modelId": self.model_id,
            "modelName": self.name,
            "category": self.category,
            "accuracy": round(acc, 4),
            "precision": round(prec, 4),
            "recall": round(rec, 4),
            "f1Score": round(f1, 4),
            "rocAuc": round(roc_auc, 4),
            "prAuc": round(pr_auc, 4),
            "balancedAccuracy": round(bal_acc, 4),
            "decisionThreshold": round(float(t), 4),
            "trainingTimeSec": round(self.training_time_sec, 3),
            "inferenceLatencyMs": round(latency_ms, 3),
            "confusionMatrix": {
                "tp": int(tp),
                "fp": int(fp),
                "tn": int(tn),
                "fn": int(fn)
            },
            "rocCurve": roc_points,
            "prCurve": pr_points,
            "accuracyExplanation": accuracy_explanation,
            "hyperparameters": self.hyperparameters
        }

    def get_feature_importances(self, feature_names: List[str]) -> List[Dict[str, Any]]:
        """Optional hook for feature importance / coefficient analysis."""
        return []

    def save(self, file_path: str) -> None:
        """Serializes model weights / artifacts to disk."""
        pass

    def load(self, file_path: str) -> None:
        """Loads serialized model weights / artifacts from disk."""
        pass
