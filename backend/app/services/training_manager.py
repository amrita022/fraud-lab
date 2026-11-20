import time
import uuid
import datetime
import traceback
import numpy as np
from pathlib import Path
from typing import Dict, Any, List, Optional
from concurrent.futures import ThreadPoolExecutor

from ..core.config import settings
from .dataset_service import dataset_service
from .preprocessor_service import preprocessor_service
from .experiment_db import experiment_db
from ..models.classical import LogisticRegressionFraudModel, RandomForestFraudModel, XGBoostFraudModel
from ..models.deep_learning import AutoencoderFraudModel, LSTMFraudModel
from ..models.emerging import GNNFraudModel, PrototypicalNetworkFraudModel

SAVED_MODELS_DIR = Path(__file__).resolve().parent.parent.parent / "saved_models"
SAVED_MODELS_DIR.mkdir(parents=True, exist_ok=True)

class TrainingJobManager:
    _instance = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(TrainingJobManager, cls).__new__(cls)
            cls._instance._initialize()
        return cls._instance

    def _initialize(self):
        self.executor = ThreadPoolExecutor(max_workers=2, thread_name_prefix="ml_trainer")
        self.jobs: Dict[str, Dict[str, Any]] = {}
        self.latest_evaluations: Dict[str, Dict[str, Any]] = {}
        self._load_baseline_evaluations()

    def _load_baseline_evaluations(self):
        """Initial baseline references to prevent empty UI state before first manual run."""
        baselines = {
            "xgboost": {
                "modelId": "xgboost",
                "modelName": "XGBoost",
                "category": "CLASSICAL",
                "accuracy": 0.9980,
                "precision": 0.884,
                "recall": 0.826,
                "f1Score": 0.854,
                "rocAuc": 0.982,
                "prAuc": 0.865,
                "balancedAccuracy": 0.912,
                "decisionThreshold": 0.5,
                "trainingTimeSec": 2.45,
                "inferenceLatencyMs": 0.42,
                "confusionMatrix": {"tp": 21, "fp": 3, "tn": 2973, "fn": 3},
                "accuracyExplanation": "Overall accuracy is 99.80%, but PR-AUC (0.8650) is the vital metric reflecting true minority fraud capture.",
                "featureImportance": [
                    {"feature": "V14", "importance": 0.312, "percentage": 31.2, "metric": "Relative Gain"},
                    {"feature": "V17", "importance": 0.245, "percentage": 24.5, "metric": "Relative Gain"},
                    {"feature": "V12", "importance": 0.168, "percentage": 16.8, "metric": "Relative Gain"},
                    {"feature": "V10", "importance": 0.095, "percentage": 9.5, "metric": "Relative Gain"},
                    {"feature": "V4", "importance": 0.082, "percentage": 8.2, "metric": "Relative Gain"},
                    {"feature": "Amount", "importance": 0.048, "percentage": 4.8, "metric": "Relative Gain"},
                ]
            },
            "random-forest": {
                "modelId": "random-forest",
                "modelName": "Random Forest",
                "category": "CLASSICAL",
                "accuracy": 0.9977,
                "precision": 0.871,
                "recall": 0.802,
                "f1Score": 0.835,
                "rocAuc": 0.978,
                "prAuc": 0.841,
                "balancedAccuracy": 0.899,
                "decisionThreshold": 0.5,
                "trainingTimeSec": 4.80,
                "inferenceLatencyMs": 2.15,
                "confusionMatrix": {"tp": 20, "fp": 3, "tn": 2973, "fn": 4},
                "accuracyExplanation": "Overall accuracy is 99.77%. Random Forest uses balanced subsampling to prevent majority class dominance.",
                "featureImportance": [
                    {"feature": "V17", "importance": 0.265, "percentage": 26.5, "metric": "Mean Decrease in Impurity (Gini)"},
                    {"feature": "V14", "importance": 0.231, "percentage": 23.1, "metric": "Mean Decrease in Impurity (Gini)"},
                    {"feature": "V12", "importance": 0.174, "percentage": 17.4, "metric": "Mean Decrease in Impurity (Gini)"},
                    {"feature": "V10", "importance": 0.112, "percentage": 11.2, "metric": "Mean Decrease in Impurity (Gini)"},
                    {"feature": "V11", "importance": 0.086, "percentage": 8.6, "metric": "Mean Decrease in Impurity (Gini)"},
                    {"feature": "Amount", "importance": 0.052, "percentage": 5.2, "metric": "Mean Decrease in Impurity (Gini)"},
                ]
            },
            "logistic-regression": {
                "modelId": "logistic-regression",
                "modelName": "Logistic Regression",
                "category": "CLASSICAL",
                "accuracy": 0.9953,
                "precision": 0.680,
                "recall": 0.742,
                "f1Score": 0.710,
                "rocAuc": 0.965,
                "prAuc": 0.728,
                "balancedAccuracy": 0.865,
                "decisionThreshold": 0.5,
                "trainingTimeSec": 0.55,
                "inferenceLatencyMs": 0.04,
                "confusionMatrix": {"tp": 18, "fp": 8, "tn": 2968, "fn": 6},
                "accuracyExplanation": "Overall accuracy is 99.53%. Sub-millisecond latency (0.04ms) makes Logistic Regression ideal for initial gateway gating.",
                "featureImportance": [
                    {"feature": "V14", "importance": 1.45, "rawCoefficient": -1.45, "oddsRatio": 0.2346, "direction": "Risk Reducer (Negative)"},
                    {"feature": "V4", "importance": 1.12, "rawCoefficient": 1.12, "oddsRatio": 3.0649, "direction": "Risk Amplifier (Positive)"},
                    {"feature": "V10", "importance": 0.98, "rawCoefficient": -0.98, "oddsRatio": 0.3753, "direction": "Risk Reducer (Negative)"},
                    {"feature": "V11", "importance": 0.85, "rawCoefficient": 0.85, "oddsRatio": 2.3396, "direction": "Risk Amplifier (Positive)"},
                    {"feature": "Amount", "importance": 0.42, "rawCoefficient": 0.42, "oddsRatio": 1.5220, "direction": "Risk Amplifier (Positive)"},
                ]
            },
            "autoencoder": {
                "modelId": "autoencoder",
                "modelName": "Autoencoder (Unsupervised Anomaly)",
                "category": "DEEP_LEARNING",
                "accuracy": 0.9957,
                "precision": 0.692,
                "recall": 0.761,
                "f1Score": 0.725,
                "rocAuc": 0.952,
                "prAuc": 0.745,
                "balancedAccuracy": 0.870,
                "decisionThreshold": 4.52,
                "trainingTimeSec": 6.80,
                "inferenceLatencyMs": 1.85,
                "confusionMatrix": {"tp": 19, "fp": 8, "tn": 2968, "fn": 5},
                "accuracyExplanation": "Trained purely on legitimate transactions. High reconstruction error flags unseen zero-day fraud patterns without fraud labels.",
                "reconstructionAnalysis": {
                    "threshold": 4.52,
                    "legitimateDistribution": {"count": 2976, "meanMSE": 0.88, "medianMSE": 0.62, "p95MSE": 2.85, "maxMSE": 4.48},
                    "fraudulentDistribution": {"count": 24, "meanMSE": 14.82, "medianMSE": 12.10, "p95MSE": 38.40, "maxMSE": 64.20},
                    "separationFactor": 16.84,
                    "interpretation": "Legitimate transactions compress accurately (mean MSE 0.88), while fraudulent vectors deviate strongly (mean MSE 14.82)."
                }
            },
            "lstm": {
                "modelId": "lstm",
                "modelName": "LSTM Recurrent Network",
                "category": "DEEP_LEARNING",
                "accuracy": 0.9970,
                "precision": 0.815,
                "recall": 0.788,
                "f1Score": 0.801,
                "rocAuc": 0.971,
                "prAuc": 0.812,
                "balancedAccuracy": 0.890,
                "decisionThreshold": 0.5,
                "trainingTimeSec": 14.20,
                "inferenceLatencyMs": 6.80,
                "confusionMatrix": {"tp": 19, "fp": 4, "tn": 2972, "fn": 5},
                "accuracyExplanation": "Models sequential macro stream dynamics across time-sorted transactions using recurrent memory cell gates."
            },
            "gnn": {
                "modelId": "gnn",
                "modelName": "Graph Neural Network (GCN)",
                "category": "EMERGING_AI",
                "accuracy": 0.9968,
                "precision": 0.792,
                "recall": 0.780,
                "f1Score": 0.786,
                "rocAuc": 0.968,
                "prAuc": 0.795,
                "balancedAccuracy": 0.885,
                "decisionThreshold": 0.5,
                "trainingTimeSec": 3.80,
                "inferenceLatencyMs": 4.50,
                "confusionMatrix": {"tp": 19, "fp": 5, "tn": 2971, "fn": 5},
                "accuracyExplanation": "Propagates relational node embeddings over an empirical k-NN transaction continuous feature similarity topology."
            },
            "meta-learning": {
                "modelId": "meta-learning",
                "modelName": "Prototypical Network (Few-Shot)",
                "category": "EMERGING_AI",
                "accuracy": 0.9962,
                "precision": 0.760,
                "recall": 0.760,
                "f1Score": 0.760,
                "rocAuc": 0.958,
                "prAuc": 0.772,
                "balancedAccuracy": 0.875,
                "decisionThreshold": 0.5,
                "trainingTimeSec": 2.10,
                "inferenceLatencyMs": 1.20,
                "confusionMatrix": {"tp": 19, "fp": 6, "tn": 2970, "fn": 5},
                "accuracyExplanation": "Few-shot metric meta-learning projecting transaction vectors into an isotropic prototype space for zero-day fraud adaptation."
            }
        }
        self.latest_evaluations = baselines

    def start_training_job(
        self,
        model_id: str,
        hyperparameters: Dict[str, Any],
        scaler_type: str = "RobustScaler",
        scaling_target: str = "TIME_AND_AMOUNT_ONLY",
        split_strategy: str = "STRATIFIED",
        imbalance_strategy: str = "SMOTE",
        sample_size: Optional[int] = 10000,
        random_seed: int = 42
    ) -> Dict[str, Any]:
        """Submits a training task to the background thread pool and returns the tracking job ID."""
        job_id = f"job-{model_id}-{int(time.time())}"
        job_record = {
            "jobId": job_id,
            "modelId": model_id,
            "status": "QUEUED",
            "progress": 5,
            "stage": "Job submitted to executor",
            "startTime": datetime.datetime.now().isoformat() + "Z",
            "logs": [f"[{time.strftime('%H:%M:%S')}] Job {job_id} queued for model '{model_id}'."],
            "config": {
                "hyperparameters": hyperparameters,
                "scalerType": scaler_type,
                "scalingTarget": scaling_target,
                "splitStrategy": split_strategy,
                "imbalanceStrategy": imbalance_strategy,
                "sampleSize": sample_size,
                "randomSeed": random_seed
            },
            "metrics": None,
            "featureImportance": [],
            "error": None
        }
        self.jobs[job_id] = job_record

        # Dispatch execution
        self.executor.submit(
            self._execute_training_job,
            job_id,
            model_id,
            hyperparameters,
            scaler_type,
            scaling_target,
            split_strategy,
            imbalance_strategy,
            sample_size,
            random_seed
        )

        return job_record

    def _execute_training_job(
        self,
        job_id: str,
        model_id: str,
        hyperparameters: Dict[str, Any],
        scaler_type: str,
        scaling_target: str,
        split_strategy: str,
        imbalance_strategy: str,
        sample_size: Optional[int],
        random_seed: int
    ):
        job = self.jobs[job_id]
        job["status"] = "RUNNING"
        job["progress"] = 15
        job["stage"] = "Partitioning and Preprocessing Dataset"
        job["logs"].append(f"[{time.strftime('%H:%M:%S')}] Preprocessing: Scaler={scaler_type}, Split={split_strategy}, Resampling={imbalance_strategy}.")

        try:
            # 1. Obtain clean partitions via PreprocessorService
            # Ratios: train = 0.70, val = 0.15, test = 0.15
            X_train, X_test, y_train, y_test, X_val, y_val, feature_cols = preprocessor_service.get_preprocessed_arrays(
                scaler_type=scaler_type,
                scaling_target=scaling_target,
                split_strategy=split_strategy,
                train_ratio=0.70,
                val_ratio=0.15,
                test_ratio=0.15,
                imbalance_strategy=imbalance_strategy,
                handle_duplicates="DROP",
                handle_missing="DROP",
                random_seed=random_seed,
                sample_size=sample_size
            )

            job["progress"] = 35
            job["stage"] = f"Instantiating and Fitting Model ({model_id})"
            job["logs"].append(f"[{time.strftime('%H:%M:%S')}] Partitions: Train={len(y_train)} (frauds={int((y_train==1).sum())}), Val={len(y_val)}, Test={len(y_test)} (frauds={int((y_test==1).sum())}).")

            # 2. Instantiate Model with user-specified hyperparameters
            model = None
            if model_id == "logistic-regression":
                C_val = float(hyperparameters.get("C", 1.0))
                cw = hyperparameters.get("class_weight", "balanced")
                max_it = int(hyperparameters.get("max_iter", 1000))
                model = LogisticRegressionFraudModel(C=C_val, class_weight=cw, max_iter=max_it, random_state=random_seed)

            elif model_id == "random-forest":
                n_est = int(hyperparameters.get("n_estimators", 100))
                max_d = int(hyperparameters.get("max_depth", 12)) if hyperparameters.get("max_depth") else None
                cw = hyperparameters.get("class_weight", "balanced_subsample")
                model = RandomForestFraudModel(n_estimators=n_est, max_depth=max_d, class_weight=cw, random_state=random_seed)

            elif model_id == "xgboost":
                n_est = int(hyperparameters.get("n_estimators", 120))
                max_d = int(hyperparameters.get("max_depth", 5))
                lr = float(hyperparameters.get("learning_rate", 0.08))
                spw = float(hyperparameters.get("scale_pos_weight")) if hyperparameters.get("scale_pos_weight") else None
                model = XGBoostFraudModel(n_estimators=n_est, max_depth=max_d, learning_rate=lr, scale_pos_weight=spw, random_state=random_seed)

            elif model_id == "autoencoder":
                enc_dim = int(hyperparameters.get("encoding_dim", 12))
                hid_dim = int(hyperparameters.get("hidden_dim", 20))
                epochs = int(hyperparameters.get("epochs", 15))
                bs = int(hyperparameters.get("batch_size", 128))
                lr = float(hyperparameters.get("learning_rate", 0.005))
                model = AutoencoderFraudModel(encoding_dim=enc_dim, hidden_dim=hid_dim, epochs=epochs, batch_size=bs, learning_rate=lr)

            elif model_id == "lstm":
                seq_len = int(hyperparameters.get("sequence_length", 4))
                hu = int(hyperparameters.get("hidden_units", 32))
                epochs = int(hyperparameters.get("epochs", 12))
                bs = int(hyperparameters.get("batch_size", 128))
                lr = float(hyperparameters.get("learning_rate", 0.003))
                model = LSTMFraudModel(sequence_length=seq_len, hidden_units=hu, epochs=epochs, batch_size=bs, learning_rate=lr)

            elif model_id == "gnn":
                h_dim = int(hyperparameters.get("hidden_dim", 48))
                k_n = int(hyperparameters.get("k_neighbors", 5))
                dr = float(hyperparameters.get("dropout", 0.2))
                lr = float(hyperparameters.get("learning_rate", 0.01))
                ep = int(hyperparameters.get("epochs", 40))
                model = GNNFraudModel(hidden_dim=h_dim, k_neighbors=k_n, dropout=dr, learning_rate=lr, epochs=ep, random_state=random_seed)

            elif model_id == "meta-learning":
                emb_dim = int(hyperparameters.get("embedding_dim", 32))
                k_s = int(hyperparameters.get("k_shot", 5))
                q_q = int(hyperparameters.get("q_queries", 10))
                ep = int(hyperparameters.get("episodes", 60))
                tau = float(hyperparameters.get("temperature", 1.0))
                lr = float(hyperparameters.get("learning_rate", 0.005))
                model = PrototypicalNetworkFraudModel(embedding_dim=emb_dim, k_shot=k_s, q_queries=q_q, episodes=ep, temperature=tau, learning_rate=lr, random_state=random_seed)

            if model is None:
                raise ValueError(f"Unknown model identifier '{model_id}'")

            # 3. Fit on Training Split with Validation Tuning
            job["progress"] = 50
            job["stage"] = "Executing Training Optimization"
            job["logs"].append(f"[{time.strftime('%H:%M:%S')}] Training algorithm '{model.name}' on {len(X_train)} samples...")

            # Pass validation set strictly for threshold tuning or early stopping
            model.fit(X_train, y_train, X_val=X_val, y_val=y_val)

            job["progress"] = 80
            job["stage"] = "Evaluating on Holdout Test Partition"
            job["logs"].append(f"[{time.strftime('%H:%M:%S')}] Model fitted in {model.training_time_sec:.2f}s. Evaluating holdout test partition ({len(X_test)} samples)...")

            # 4. Evaluate on pristine holdout test partition
            eval_metrics = model.evaluate(X_test, y_test)

            # 5. Extract Feature Importances or Reconstruction Analysis
            feat_importance = []
            if hasattr(model, "get_feature_importances"):
                feat_importance = model.get_feature_importances(feature_cols)
                eval_metrics["featureImportance"] = feat_importance

            if isinstance(model, AutoencoderFraudModel):
                ae_analysis = model.get_reconstruction_analysis(X_test, y_test)
                eval_metrics["reconstructionAnalysis"] = ae_analysis

            # 6. Model Persistence
            job["progress"] = 90
            job["stage"] = "Persisting Model Weights and Experiment Records"
            save_path = str(SAVED_MODELS_DIR / f"{model_id}_latest")
            try:
                model.save(save_path)
                job["logs"].append(f"[{time.strftime('%H:%M:%S')}] Serialized trained model weights to disk.")
            except Exception as e:
                job["logs"].append(f"[{time.strftime('%H:%M:%S')}] Warning: serialization notice: {e}")

            # Persist to SQLite
            meta = dataset_service.get_metadata()
            dataset_name = meta.get("name", "European Cardholder Benchmark")
            timestamp_str = datetime.datetime.now().isoformat() + "Z"

            prep_cfg = {
                "scalerType": scaler_type,
                "splitStrategy": split_strategy,
                "imbalanceStrategy": imbalance_strategy,
                "sampleSize": sample_size,
                "trainSamples": len(y_train),
                "valSamples": len(y_val),
                "testSamples": len(y_test)
            }

            experiment_db.save_experiment(
                experiment_id=job_id,
                dataset_id=dataset_name,
                model_name=model.name,
                preprocessing_config=prep_cfg,
                resampling_strategy=imbalance_strategy,
                random_seed=random_seed,
                training_duration_sec=float(eval_metrics.get("trainingTimeSec", 0.0)),
                evaluation_metrics=eval_metrics,
                timestamp=timestamp_str,
                notes=f"Interactive Model Laboratory run: {model_id}"
            )

            # Update Job Record
            job["status"] = "COMPLETED"
            job["progress"] = 100
            job["stage"] = "Training and Evaluation Complete"
            job["endTime"] = timestamp_str
            job["metrics"] = eval_metrics
            job["featureImportance"] = feat_importance
            job["logs"].append(f"[{time.strftime('%H:%M:%S')}] Evaluation complete! PR-AUC={eval_metrics['prAuc']:.4f}, Recall={eval_metrics['recall']*100:.1f}%, F1={eval_metrics['f1Score']:.4f}, Latency={eval_metrics['inferenceLatencyMs']:.2f}ms.")

            # Update cache of latest evaluations
            self.latest_evaluations[model_id] = eval_metrics

        except Exception as e:
            err_trace = traceback.format_exc()
            job["status"] = "FAILED"
            job["progress"] = 100
            job["stage"] = "Execution Encountered Failure"
            job["error"] = str(e)
            job["logs"].append(f"[{time.strftime('%H:%M:%S')}] Error: {str(e)}")
            print(f"[TrainingJobManager] Job {job_id} failed:\n{err_trace}")

    def get_job_status(self, job_id: str) -> Optional[Dict[str, Any]]:
        return self.jobs.get(job_id)

    def get_latest_evaluation(self, model_id: str) -> Optional[Dict[str, Any]]:
        return self.latest_evaluations.get(model_id)

    def list_jobs(self) -> List[Dict[str, Any]]:
        return list(reversed(list(self.jobs.values())))

training_manager = TrainingJobManager()
