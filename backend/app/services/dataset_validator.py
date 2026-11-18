import pandas as pd
import numpy as np
from typing import Dict, Any, List, Tuple

class DatasetValidationError(Exception):
    def __init__(self, message: str, details: Dict[str, Any] = None):
        super().__init__(message)
        self.message = message
        self.details = details or {}

class DatasetValidator:
    REQUIRED_COLUMNS = ['Time'] + [f'V{i}' for i in range(1, 29)] + ['Amount', 'Class']

    @classmethod
    def validate_dataframe(cls, df: pd.DataFrame) -> Dict[str, Any]:
        """Validates that a pandas DataFrame conforms strictly to the European Credit Card Fraud dataset schema."""
        errors: List[str] = []
        warnings: List[str] = []

        # 1. Check Row Count
        if len(df) == 0:
            raise DatasetValidationError("Dataset is empty. At least one row of transactions is required.")

        # 2. Check Column Existence
        existing_cols = list(df.columns)
        missing_cols = [col for col in cls.REQUIRED_COLUMNS if col not in existing_cols]
        if missing_cols:
            raise DatasetValidationError(
                f"Missing required columns ({len(missing_cols)}): {', '.join(missing_cols[:5])}"
                + (f" and {len(missing_cols) - 5} more." if len(missing_cols) > 5 else "."),
                details={"missingColumns": missing_cols, "expectedColumns": cls.REQUIRED_COLUMNS}
            )

        # 3. Check for Numeric Types
        non_numeric_cols = []
        for col in cls.REQUIRED_COLUMNS:
            if not pd.api.types.is_numeric_dtype(df[col]):
                non_numeric_cols.append(col)

        if non_numeric_cols:
            raise DatasetValidationError(
                f"Non-numeric columns detected: {', '.join(non_numeric_cols)}. All features must be numeric (float or int).",
                details={"nonNumericColumns": non_numeric_cols}
            )

        # 4. Check Target Column 'Class'
        unique_classes = sorted(df['Class'].dropna().unique().tolist())
        valid_classes = [0, 1]
        if not set(unique_classes).issubset(set(valid_classes)):
            raise DatasetValidationError(
                f"Invalid values in 'Class' target column: {unique_classes}. Expected binary labels [0, 1].",
                details={"uniqueClasses": unique_classes}
            )

        if 1 not in unique_classes:
            warnings.append("No positive (fraudulent) instances found in target column 'Class'.")
        if 0 not in unique_classes:
            warnings.append("No negative (legitimate) instances found in target column 'Class'.")

        # 5. Check Missing Values
        null_counts = df[cls.REQUIRED_COLUMNS].isnull().sum().to_dict()
        total_nulls = sum(null_counts.values())
        if total_nulls > 0:
            warnings.append(f"Dataset contains {total_nulls} missing values across features.")

        # 6. Check Duplicate Transactions
        duplicate_count = int(df.duplicated(subset=cls.REQUIRED_COLUMNS).sum())
        if duplicate_count > 0:
            warnings.append(f"Dataset contains {duplicate_count} exact duplicate rows.")

        return {
            "isValid": len(errors) == 0,
            "totalRows": len(df),
            "totalColumns": len(df.columns),
            "requiredColumnsMatched": len(cls.REQUIRED_COLUMNS),
            "missingColumns": missing_cols,
            "nullCounts": {k: int(v) for k, v in null_counts.items() if v > 0},
            "totalMissingValues": total_nulls,
            "duplicateRows": duplicate_count,
            "warnings": warnings,
            "classDistribution": {
                "legitimate": int((df['Class'] == 0).sum()),
                "fraudulent": int((df['Class'] == 1).sum()),
                "fraudRate": float(round((df['Class'] == 1).mean() * 100, 4))
            }
        }
