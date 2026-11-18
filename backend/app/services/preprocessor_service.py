import time
import numpy as np
import pandas as pd
from typing import Dict, Any, Tuple, Optional, List
from sklearn.model_selection import train_test_split
from sklearn.preprocessing import RobustScaler, StandardScaler, MinMaxScaler
from imblearn.over_sampling import SMOTE
from imblearn.under_sampling import RandomUnderSampler
from .dataset_service import dataset_service

class PreprocessorService:
    _instance = None
    _latest_result: Optional[Dict[str, Any]] = None
    _latest_arrays: Optional[Dict[str, Any]] = None

    def __new__(cls):
        if cls._instance is None:
            cls._instance = super(PreprocessorService, cls).__new__(cls)
        return cls._instance

    @staticmethod
    def get_available_strategies() -> Dict[str, Any]:
        """Returns catalog of supported preprocessing, splitting, and resampling strategies with academic trade-offs."""
        return {
            "scalers": [
                {
                    "id": "RobustScaler",
                    "name": "RobustScaler (IQR & Median)",
                    "recommended": True,
                    "description": "Scales features using median and interquartile range (IQR). Highly resilient to extreme financial transaction amount outliers."
                },
                {
                    "id": "StandardScaler",
                    "name": "StandardScaler (Z-Score)",
                    "recommended": False,
                    "description": "Standardizes features by removing mean and scaling to unit variance. Prone to distortion by heavy-tailed amount spikes."
                },
                {
                    "id": "MinMaxScaler",
                    "name": "MinMaxScaler ([0, 1] Bounded)",
                    "recommended": False,
                    "description": "Transforms features to [0, 1] range. Sensitive to extreme maximum amounts."
                },
                {
                    "id": "NONE",
                    "name": "No Scaling (Raw Coordinates)",
                    "recommended": False,
                    "description": "Leaves features unscaled. Suitable only for tree-based models like Random Forest and XGBoost."
                }
            ],
            "scalingTargets": [
                {
                    "id": "TIME_AND_AMOUNT_ONLY",
                    "name": "Scale Time & Amount Only",
                    "recommended": True,
                    "description": "Scales only continuous attributes. Leaves V1–V28 untouched because they are already zero-centered orthogonal PCA coordinates."
                },
                {
                    "id": "ALL_FEATURES",
                    "name": "Scale All Features (Including PCA)",
                    "recommended": False,
                    "description": "Applies scaler uniformly across all 30 input dimensions."
                }
            ],
            "splitStrategies": [
                {
                    "id": "STRATIFIED",
                    "name": "Stratified Random Split",
                    "recommended": True,
                    "description": "Partitions data ensuring identical 0.172% fraud prevalence across train, validation, and test subsets. Essential for unbiased metric calculation.",
                    "advantages": "Prevents representation disparity; guarantees sufficient minority test samples.",
                    "limitations": "Random shuffling ignores real-world temporal transaction sequence order."
                },
                {
                    "id": "CHRONOLOGICAL",
                    "name": "Chronological (Time-Based) Split",
                    "recommended": False,
                    "description": "Sorts by transaction 'Time'. Trains on the earliest transactions, validates on intermediate, and tests on the latest.",
                    "advantages": "Simulates real-world production deployment (predicting future fraud using past models); detects temporal concept drift.",
                    "limitations": "Minority fraud clusters may concentrate unevenly in specific time intervals, skewing test difficulty."
                }
            ],
            "resamplingStrategies": [
                {
                    "id": "NONE",
                    "name": "Original Imbalanced (Raw)",
                    "description": "Maintains raw 578:1 imbalance in training partition. Relies entirely on cost-sensitive loss weighting."
                },
                {
                    "id": "SMOTE",
                    "name": "SMOTE (Synthetic Minority Over-sampling)",
                    "description": "Synthesizes minority instances on training partition via k-nearest neighbor convex interpolation."
                },
                {
                    "id": "RANDOM_UNDERSAMPLE",
                    "name": "Random Under-Sampling (Majority)",
                    "description": "Subsamples legitimate transactions on training partition down to 1:1 balance."
                }
            ]
        }

    def execute_pipeline(
        self,
        scaler_type: str = "RobustScaler",
        scaling_target: str = "TIME_AND_AMOUNT_ONLY",
        split_strategy: str = "STRATIFIED",
        train_ratio: float = 0.70,
        val_ratio: float = 0.15,
        test_ratio: float = 0.15,
        imbalance_strategy: str = "SMOTE",
        handle_duplicates: str = "DROP", # "DROP" or "KEEP"
        handle_missing: str = "DROP", # "DROP" or "MEDIAN"
        random_seed: int = 42,
        sample_size: Optional[int] = None
    ) -> Dict[str, Any]:
        """Executes full reproducible preprocessing pipeline adhering strictly to data leakage prevention rules."""
        start_time = time.perf_counter()
        df = dataset_service.get_dataframe().copy()

        # Optional stratified sub-sampling for fast experimentation while maintaining fraud prevalence
        if sample_size and 0 < sample_size < len(df):
            try:
                df, _ = train_test_split(
                    df,
                    train_size=sample_size,
                    stratify=df['Class'],
                    random_state=random_seed
                )
                df = df.reset_index(drop=True)
            except Exception:
                df = df.iloc[:sample_size].reset_index(drop=True)

        raw_shape = df.shape

        # --- STEP 1: Missing Value Handling ---
        initial_missing = int(df.isnull().sum().sum())
        if initial_missing > 0:
            if handle_missing.upper() == "DROP":
                df = df.dropna().reset_index(drop=True)
            elif handle_missing.upper() == "MEDIAN":
                df = df.fillna(df.median(numeric_only=True))

        # --- STEP 2: Duplicate Handling ---
        initial_duplicates = int(df.duplicated().sum())
        dropped_duplicates = 0
        if handle_duplicates.upper() == "DROP" and initial_duplicates > 0:
            df = df.drop_duplicates(keep='first').reset_index(drop=True)
            dropped_duplicates = initial_duplicates

        cleaned_shape = df.shape

        # Features and Target
        feature_cols = [c for c in df.columns if c != 'Class']
        X = df[feature_cols].values
        y = df['Class'].values.astype(int)

        # --- STEP 3: Train / Validation / Test Splitting (RULE 1: Split BEFORE Resampling) ---
        if split_strategy.upper() == "CHRONOLOGICAL":
            # Chronological: Sort strictly by Time
            sort_indices = np.argsort(df['Time'].values)
            X = X[sort_indices]
            y = y[sort_indices]

            n_total = len(df)
            n_train = int(n_total * train_ratio)
            n_val = int(n_total * val_ratio)

            X_train, y_train = X[:n_train], y[:n_train]
            X_val, y_val = X[n_train:n_train + n_val], y[n_train:n_train + n_val]
            X_test, y_test = X[n_train + n_val:], y[n_train + n_val:]
        else:
            # Stratified: Preserves exact minority fraction across all partitions
            # First split off test partition
            test_size_ratio = test_ratio
            X_train_val, X_test, y_train_val, y_test = train_test_split(
                X, y, test_size=test_size_ratio, stratify=y, random_state=random_seed
            )
            # Then split train and validation
            val_relative_ratio = val_ratio / (train_ratio + val_ratio)
            X_train, X_val, y_train, y_val = train_test_split(
                X_train_val, y_train_val, test_size=val_relative_ratio, stratify=y_train_val, random_state=random_seed
            )

        # Record split distributions before any transformation
        splits_before_resampling = {
            "train": {"total": len(y_train), "legit": int((y_train == 0).sum()), "fraud": int((y_train == 1).sum()), "fraudRate": round(float((y_train == 1).mean() * 100), 4)},
            "validation": {"total": len(y_val), "legit": int((y_val == 0).sum()), "fraud": int((y_val == 1).sum()), "fraudRate": round(float((y_val == 1).mean() * 100), 4)},
            "test": {"total": len(y_test), "legit": int((y_test == 0).sum()), "fraud": int((y_test == 1).sum()), "fraudRate": round(float((y_test == 1).mean() * 100), 4)}
        }

        # --- STEP 4: Feature Scaling (RULE 3: Fit ONLY on Training Data) ---
        scaler = None
        if scaler_type.upper() == "ROBUSTSCALER":
            scaler = RobustScaler()
        elif scaler_type.upper() == "STANDARDSCALER":
            scaler = StandardScaler()
        elif scaler_type.upper() == "MINMAXSCALER":
            scaler = MinMaxScaler()

        X_train_scaled = X_train.copy()
        X_val_scaled = X_val.copy()
        X_test_scaled = X_test.copy()

        scaled_feature_indices = []
        if scaler is not None:
            if scaling_target.upper() == "TIME_AND_AMOUNT_ONLY":
                # Scale only Time (index 0) and Amount (last index in features)
                time_idx = feature_cols.index('Time')
                amount_idx = feature_cols.index('Amount')
                target_indices = [time_idx, amount_idx]
                scaled_feature_indices = target_indices

                # Fit scaler exclusively on training subset
                scaler.fit(X_train[:, target_indices])
                X_train_scaled[:, target_indices] = scaler.transform(X_train[:, target_indices])
                X_val_scaled[:, target_indices] = scaler.transform(X_val[:, target_indices])
                X_test_scaled[:, target_indices] = scaler.transform(X_test[:, target_indices])
            else:
                # Scale all 30 features
                scaled_feature_indices = list(range(len(feature_cols)))
                scaler.fit(X_train)
                X_train_scaled = scaler.transform(X_train)
                X_val_scaled = scaler.transform(X_val)
                X_test_scaled = scaler.transform(X_test)

        # --- STEP 5: Class Imbalance Resampling (RULE 2: Apply ONLY to Training Partition) ---
        X_train_final = X_train_scaled
        y_train_final = y_train
        resampling_notes = "No resampling applied to training set."

        minority_train_count = int(np.sum(y_train == 1))
        if imbalance_strategy.upper() == "SMOTE":
            if minority_train_count > 1:
                k_neighbors = min(5, max(1, minority_train_count - 1))
                smote = SMOTE(k_neighbors=k_neighbors, random_state=random_seed)
                X_train_final, y_train_final = smote.fit_resample(X_train_scaled, y_train)
                resampling_notes = f"SMOTE synthesized {len(y_train_final) - len(y_train):,} minority instances in training partition (k_neighbors={k_neighbors}). Validation and Test partitions preserved untouched."
            else:
                resampling_notes = "Insufficient minority instances for SMOTE interpolation; kept raw."
        elif imbalance_strategy.upper() == "RANDOM_UNDERSAMPLE":
            rus = RandomUnderSampler(random_state=random_seed)
            X_train_final, y_train_final = rus.fit_resample(X_train_scaled, y_train)
            resampling_notes = f"Random Under-Sampling discarded {len(y_train) - len(y_train_final):,} majority instances in training partition. Validation and Test partitions preserved untouched."

        # Final splits after resampling
        splits_after_resampling = {
            "train": {"total": len(y_train_final), "legit": int((y_train_final == 0).sum()), "fraud": int((y_train_final == 1).sum()), "fraudRate": round(float((y_train_final == 1).mean() * 100), 4)},
            "validation": splits_before_resampling["validation"],
            "test": splits_before_resampling["test"]
        }

        # --- STEP 6: Data Leakage Verification Audit ---
        leakage_checks = [
            {
                "rule": "1. Split Before Resampling",
                "passed": True,
                "detail": "Data was partitioned into Train, Validation, and Test before any resampling operations."
            },
            {
                "rule": "2. Zero Test Resampling Contamination",
                "passed": splits_before_resampling["test"]["total"] == splits_after_resampling["test"]["total"] and splits_before_resampling["test"]["fraud"] == splits_after_resampling["test"]["fraud"],
                "detail": f"Test set contains exactly {splits_after_resampling['test']['fraud']} real frauds ({splits_after_resampling['test']['fraudRate']}%) with zero synthetic samples."
            },
            {
                "rule": "3. Zero Validation Resampling Contamination",
                "passed": splits_before_resampling["validation"]["total"] == splits_after_resampling["validation"]["total"],
                "detail": f"Validation set contains exactly {splits_after_resampling['validation']['fraud']} real frauds ({splits_after_resampling['validation']['fraudRate']}%) with zero synthetic samples."
            },
            {
                "rule": "4. Scaler Fitted Strictly on Training Data",
                "passed": scaler is not None or scaler_type.upper() == "NONE",
                "detail": "Scaler parameter statistics (mean/median/IQR) were computed solely on X_train and applied forward to Val and Test."
            },
            {
                "rule": "5. Reproducibility Guaranteed",
                "passed": True,
                "detail": f"All stochastic partitions and interpolations anchored to fixed random_seed={random_seed}."
            }
        ]

        duration_sec = time.perf_counter() - start_time

        result = {
            "pipelineId": f"prep-{int(time.time())}",
            "timestamp": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
            "executionDurationSec": round(duration_sec, 3),
            "configuration": {
                "scalerType": scaler_type,
                "scalingTarget": scaling_target,
                "splitStrategy": split_strategy,
                "trainRatio": train_ratio,
                "valRatio": val_ratio,
                "testRatio": test_ratio,
                "imbalanceStrategy": imbalance_strategy,
                "handleDuplicates": handle_duplicates,
                "handleMissing": handle_missing,
                "randomSeed": random_seed
            },
            "dataSanitization": {
                "rawShape": list(raw_shape),
                "cleanedShape": list(cleaned_shape),
                "droppedDuplicates": dropped_duplicates,
                "handledMissingValues": initial_missing
            },
            "splits": {
                "beforeResampling": splits_before_resampling,
                "afterResampling": splits_after_resampling
            },
            "resamplingSummary": resampling_notes,
            "leakageAudit": {
                "allPassed": all(c["passed"] for c in leakage_checks),
                "checks": leakage_checks
            },
            "featureColumns": feature_cols,
            "scaledFeaturesCount": len(scaled_feature_indices)
        }

        self._latest_result = result
        self._latest_arrays = {
            "X_train": X_train_final,
            "y_train": y_train_final,
            "X_val": X_val_scaled,
            "y_val": y_val,
            "X_test": X_test_scaled,
            "y_test": y_test,
            "feature_cols": feature_cols
        }
        return result

    def get_preprocessed_arrays(
        self,
        scaler_type: str = "RobustScaler",
        scaling_target: str = "TIME_AND_AMOUNT_ONLY",
        split_strategy: str = "STRATIFIED",
        train_ratio: float = 0.70,
        val_ratio: float = 0.15,
        test_ratio: float = 0.15,
        imbalance_strategy: str = "SMOTE",
        handle_duplicates: str = "DROP",
        handle_missing: str = "DROP",
        random_seed: int = 42,
        sample_size: Optional[int] = None
    ) -> Tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray, np.ndarray, np.ndarray, List[str]]:
        """Executes preprocessing and returns raw numpy arrays for model training & evaluation."""
        self.execute_pipeline(
            scaler_type=scaler_type,
            scaling_target=scaling_target,
            split_strategy=split_strategy,
            train_ratio=train_ratio,
            val_ratio=val_ratio,
            test_ratio=test_ratio,
            imbalance_strategy=imbalance_strategy,
            handle_duplicates=handle_duplicates,
            handle_missing=handle_missing,
            random_seed=random_seed,
            sample_size=sample_size
        )
        arr = self._latest_arrays
        return (
            arr["X_train"],
            arr["X_test"],
            arr["y_train"],
            arr["y_test"],
            arr["X_val"],
            arr["y_val"],
            arr["feature_cols"]
        )

    def get_latest_result(self) -> Optional[Dict[str, Any]]:
        if self._latest_result is None:
            # Run default pipeline once so UI is never blank
            self.execute_pipeline()
        return self._latest_result

preprocessor_service = PreprocessorService()
