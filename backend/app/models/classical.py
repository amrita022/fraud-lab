import time
import os
import joblib
import numpy as np
from typing import Dict, Any, List, Optional
from sklearn.linear_model import LogisticRegression
from sklearn.ensemble import RandomForestClassifier
from xgboost import XGBClassifier
from .base import BaseFraudModel

class LogisticRegressionFraudModel(BaseFraudModel):
    """
    Cost-Sensitive Logistic Regression using Scikit-Learn.
    
    Mathematical Formulation:
      P(y = 1 | x) = σ(w^T x + b) = 1 / (1 + exp(-(w^T x + b)))
      
      The log-odds (logit) is a linear combination of features. Class imbalance is compensated
      by scaling the log-loss with inverse class frequency weights:
        w_pos = N / (2 * N_pos), w_neg = N / (2 * N_neg)
      
      Loss:
        J(w, b) = - 1/N ∑ [ w_pos · y_i log(p_i) + w_neg · (1 - y_i) log(1 - p_i) ] + 1/(2C) ||w||_2^2
    """
    def __init__(
        self,
        C: float = 1.0,
        class_weight: Optional[str] = "balanced",
        solver: str = "lbfgs",
        max_iter: int = 1000,
        random_state: int = 42
    ):
        super().__init__(
            model_id="logistic-regression",
            name="Logistic Regression",
            category="CLASSICAL"
        )
        self.hyperparameters = {
            "C": float(C),
            "class_weight": class_weight,
            "solver": solver,
            "max_iter": int(max_iter),
            "random_state": int(random_state)
        }
        self.clf = LogisticRegression(
            C=float(C),
            class_weight=class_weight if class_weight != "none" else None,
            solver=solver,
            max_iter=int(max_iter),
            random_state=int(random_state)
        )
        self.feature_names: List[str] = []

    def fit(
        self,
        X_train: np.ndarray,
        y_train: np.ndarray,
        X_val: Optional[np.ndarray] = None,
        y_val: Optional[np.ndarray] = None
    ) -> 'LogisticRegressionFraudModel':
        start = time.perf_counter()
        self.clf.fit(X_train, y_train)
        self.training_time_sec = time.perf_counter() - start
        self.is_trained = True

        # Validation-guided threshold selection (Rule: Tune threshold strictly on validation data)
        if X_val is not None and y_val is not None and len(y_val) > 0 and np.sum(y_val == 1) > 0:
            val_probs = self.predict_proba(X_val)
            best_t = 0.5
            best_f1 = 0.0
            for t_candidate in np.linspace(0.1, 0.9, 17):
                preds = (val_probs >= t_candidate).astype(int)
                tp = np.sum((preds == 1) & (y_val == 1))
                fp = np.sum((preds == 1) & (y_val == 0))
                fn = np.sum((preds == 0) & (y_val == 1))
                precision = tp / max(tp + fp, 1)
                recall = tp / max(tp + fn, 1)
                f1 = 2 * (precision * recall) / max(precision + recall, 1e-8)
                if f1 > best_f1:
                    best_f1 = f1
                    best_t = float(t_candidate)
            self.tuned_threshold = round(best_t, 3)
        else:
            self.tuned_threshold = 0.5

        return self

    def predict_proba(self, X: np.ndarray) -> np.ndarray:
        return self.clf.predict_proba(X)[:, 1]

    def get_feature_importances(self, feature_names: List[str]) -> List[Dict[str, Any]]:
        if not self.is_trained or not hasattr(self.clf, "coef_"):
            return []
        coefs = self.clf.coef_[0]
        results = []
        for idx, coef in enumerate(coefs):
            feat_name = feature_names[idx] if idx < len(feature_names) else f"Feature_{idx}"
            results.append({
                "feature": feat_name,
                "importance": round(float(abs(coef)), 4),
                "rawCoefficient": round(float(coef), 4),
                "oddsRatio": round(float(np.exp(np.clip(coef, -10, 10))), 4),
                "direction": "Risk Amplifier (Positive)" if coef > 0 else "Risk Reducer (Negative)"
            })
        results.sort(key=lambda x: x["importance"], reverse=True)
        return results

    def save(self, file_path: str) -> None:
        joblib.dump({"clf": self.clf, "tuned_threshold": self.tuned_threshold, "params": self.hyperparameters}, file_path)

    def load(self, file_path: str) -> None:
        data = joblib.load(file_path)
        self.clf = data["clf"]
        self.tuned_threshold = data.get("tuned_threshold", 0.5)
        self.hyperparameters = data.get("params", {})
        self.is_trained = True


class RandomForestFraudModel(BaseFraudModel):
    """
    Ensemble Decision Forest using RandomForestClassifier.
    
    Mathematical Formulation:
      f(x) = 1/B ∑_{b=1}^B T_b(x)
      
      Combines bootstrap aggregation with random feature sub-selection. Uses Gini impurity:
        Gini(t) = 1 - ∑_{k=0}^1 p(k|t)^2
      
      Balanced Subsample assigns tree-specific weights inversely proportional to class frequencies:
        w_b(c) = N_b / (2 * N_{b,c})
    """
    def __init__(
        self,
        n_estimators: int = 100,
        max_depth: Optional[int] = 12,
        class_weight: str = "balanced_subsample",
        min_samples_split: int = 4,
        min_samples_leaf: int = 2,
        random_state: int = 42
    ):
        super().__init__(
            model_id="random-forest",
            name="Random Forest",
            category="CLASSICAL"
        )
        self.hyperparameters = {
            "n_estimators": int(n_estimators),
            "max_depth": int(max_depth) if max_depth is not None else None,
            "class_weight": class_weight,
            "min_samples_split": int(min_samples_split),
            "min_samples_leaf": int(min_samples_leaf),
            "random_state": int(random_state)
        }
        self.clf = RandomForestClassifier(
            n_estimators=int(n_estimators),
            max_depth=int(max_depth) if max_depth is not None else None,
            class_weight=class_weight if class_weight != "none" else None,
            min_samples_split=int(min_samples_split),
            min_samples_leaf=int(min_samples_leaf),
            n_jobs=-1,
            random_state=int(random_state)
        )

    def fit(
        self,
        X_train: np.ndarray,
        y_train: np.ndarray,
        X_val: Optional[np.ndarray] = None,
        y_val: Optional[np.ndarray] = None
    ) -> 'RandomForestFraudModel':
        start = time.perf_counter()
        self.clf.fit(X_train, y_train)
        self.training_time_sec = time.perf_counter() - start
        self.is_trained = True

        # Validation-guided threshold selection
        if X_val is not None and y_val is not None and len(y_val) > 0 and np.sum(y_val == 1) > 0:
            val_probs = self.predict_proba(X_val)
            best_t = 0.5
            best_f1 = 0.0
            for t_candidate in np.linspace(0.1, 0.9, 17):
                preds = (val_probs >= t_candidate).astype(int)
                tp = np.sum((preds == 1) & (y_val == 1))
                fp = np.sum((preds == 1) & (y_val == 0))
                fn = np.sum((preds == 0) & (y_val == 1))
                precision = tp / max(tp + fp, 1)
                recall = tp / max(tp + fn, 1)
                f1 = 2 * (precision * recall) / max(precision + recall, 1e-8)
                if f1 > best_f1:
                    best_f1 = f1
                    best_t = float(t_candidate)
            self.tuned_threshold = round(best_t, 3)
        else:
            self.tuned_threshold = 0.5

        return self

    def predict_proba(self, X: np.ndarray) -> np.ndarray:
        return self.clf.predict_proba(X)[:, 1]

    def get_feature_importances(self, feature_names: List[str]) -> List[Dict[str, Any]]:
        if not self.is_trained or not hasattr(self.clf, "feature_importances_"):
            return []
        importances = self.clf.feature_importances_
        results = []
        for idx, imp in enumerate(importances):
            feat_name = feature_names[idx] if idx < len(feature_names) else f"Feature_{idx}"
            results.append({
                "feature": feat_name,
                "importance": round(float(imp), 4),
                "percentage": round(float(imp * 100), 2),
                "metric": "Mean Decrease in Impurity (Gini)"
            })
        results.sort(key=lambda x: x["importance"], reverse=True)
        return results

    def save(self, file_path: str) -> None:
        joblib.dump({"clf": self.clf, "tuned_threshold": self.tuned_threshold, "params": self.hyperparameters}, file_path)

    def load(self, file_path: str) -> None:
        data = joblib.load(file_path)
        self.clf = data["clf"]
        self.tuned_threshold = data.get("tuned_threshold", 0.5)
        self.hyperparameters = data.get("params", {})
        self.is_trained = True


class XGBoostFraudModel(BaseFraudModel):
    """
    Extreme Gradient Boosting using XGBClassifier.
    
    Mathematical Formulation:
      Obj^(t) ≈ ∑_{i=1}^N [ g_i f_t(x_i) + 1/2 h_i f_t(x_i)^2 ] + γ T + 1/2 λ ∑_{j=1}^T w_j^2
      
      where:
        g_i = ∂ l(y_i, ŷ^(t-1)) / ∂ ŷ  (first-order gradient)
        h_i = ∂^2 l(y_i, ŷ^(t-1)) / ∂ ŷ^2 (second-order Hessian)
      
      scale_pos_weight = N_neg / N_pos scales the gradient contribution of positive fraud samples.
    """
    def __init__(
        self,
        n_estimators: int = 120,
        max_depth: int = 5,
        learning_rate: float = 0.08,
        scale_pos_weight: Optional[float] = None,
        subsample: float = 0.85,
        colsample_bytree: float = 0.85,
        random_state: int = 42
    ):
        super().__init__(
            model_id="xgboost",
            name="XGBoost",
            category="CLASSICAL"
        )
        self.hyperparameters = {
            "n_estimators": int(n_estimators),
            "max_depth": int(max_depth),
            "learning_rate": float(learning_rate),
            "scale_pos_weight": float(scale_pos_weight) if scale_pos_weight is not None else None,
            "subsample": float(subsample),
            "colsample_bytree": float(colsample_bytree),
            "random_state": int(random_state)
        }
        self.clf: Optional[XGBClassifier] = None

    def fit(
        self,
        X_train: np.ndarray,
        y_train: np.ndarray,
        X_val: Optional[np.ndarray] = None,
        y_val: Optional[np.ndarray] = None
    ) -> 'XGBoostFraudModel':
        start = time.perf_counter()

        # Compute or use configured scale_pos_weight
        neg_count = float(np.sum(y_train == 0))
        pos_count = float(max(1, np.sum(y_train == 1)))
        spw = self.hyperparameters["scale_pos_weight"]
        if spw is None or spw <= 0:
            spw = neg_count / pos_count
        self.hyperparameters["computed_scale_pos_weight"] = round(float(spw), 2)

        self.clf = XGBClassifier(
            n_estimators=self.hyperparameters["n_estimators"],
            max_depth=self.hyperparameters["max_depth"],
            learning_rate=self.hyperparameters["learning_rate"],
            scale_pos_weight=spw,
            subsample=self.hyperparameters["subsample"],
            colsample_bytree=self.hyperparameters["colsample_bytree"],
            eval_metric="aucpr",
            random_state=self.hyperparameters["random_state"],
            n_jobs=-1
        )

        eval_set = [(X_val, y_val)] if (X_val is not None and y_val is not None and np.sum(y_val == 1) > 0 and np.sum(y_val == 0) > 0) else None
        if eval_set:
            self.clf.fit(X_train, y_train, eval_set=eval_set, verbose=False)
        else:
            self.clf.fit(X_train, y_train, verbose=False)

        self.training_time_sec = time.perf_counter() - start
        self.is_trained = True

        # Validation-guided threshold selection
        if X_val is not None and y_val is not None and len(y_val) > 0 and np.sum(y_val == 1) > 0:
            val_probs = self.predict_proba(X_val)
            best_t = 0.5
            best_f1 = 0.0
            for t_candidate in np.linspace(0.1, 0.9, 17):
                preds = (val_probs >= t_candidate).astype(int)
                tp = np.sum((preds == 1) & (y_val == 1))
                fp = np.sum((preds == 1) & (y_val == 0))
                fn = np.sum((preds == 0) & (y_val == 1))
                precision = tp / max(tp + fp, 1)
                recall = tp / max(tp + fn, 1)
                f1 = 2 * (precision * recall) / max(precision + recall, 1e-8)
                if f1 > best_f1:
                    best_f1 = f1
                    best_t = float(t_candidate)
            self.tuned_threshold = round(best_t, 3)
        else:
            self.tuned_threshold = 0.5

        return self

    def predict_proba(self, X: np.ndarray) -> np.ndarray:
        if self.clf is None:
            raise RuntimeError("XGBoost model is not fitted.")
        return self.clf.predict_proba(X)[:, 1]

    def get_feature_importances(self, feature_names: List[str]) -> List[Dict[str, Any]]:
        if self.clf is None or not hasattr(self.clf, "feature_importances_"):
            return []
        importances = self.clf.feature_importances_
        results = []
        for idx, imp in enumerate(importances):
            feat_name = feature_names[idx] if idx < len(feature_names) else f"Feature_{idx}"
            results.append({
                "feature": feat_name,
                "importance": round(float(imp), 4),
                "percentage": round(float(imp * 100), 2),
                "metric": "Relative Gain (Gradient Split Improvement)"
            })
        results.sort(key=lambda x: x["importance"], reverse=True)
        return results

    def save(self, file_path: str) -> None:
        joblib.dump({"clf": self.clf, "tuned_threshold": self.tuned_threshold, "params": self.hyperparameters}, file_path)

    def load(self, file_path: str) -> None:
        data = joblib.load(file_path)
        self.clf = data["clf"]
        self.tuned_threshold = data.get("tuned_threshold", 0.5)
        self.hyperparameters = data.get("params", {})
        self.is_trained = True
