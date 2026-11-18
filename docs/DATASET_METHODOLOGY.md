# Dataset Methodology & Preprocessing Pipeline Specification

## 1. Dataset Origin & Source Context
The primary benchmark employed in this research bench is the **European Cardholder Credit Card Fraud Detection Dataset**, originally compiled by the Machine Learning Group at Université Libre de Bruxelles (ULB) in collaboration with Worldline.

- **Primary Source:** [Kaggle ULB Credit Card Fraud Dataset](https://www.kaggle.com/datasets/mlg-ulb/creditcardfraud)
- **Collection Window:** September 2013 over two consecutive days (48 hours)
- **Total Transactions:** 284,807 transactions recorded across European cardholders
- **Total Fraudulent Transactions:** 492 confirmed unauthorized credit card charges
- **Prevalence Rate:** $P(Y=1) \approx 0.172\%$ (approximately 1 fraudulent charge per 578 legitimate purchases)

---

## 2. Dataset Structure & Feature Semantics

| Feature | Data Type | Physical Meaning & Confidentiality |
| :--- | :--- | :--- |
| **`Time`** | Continuous float | Elapsed seconds between the transaction and the initial transaction recorded in the dataset ($0 \le \text{Time} \le 172,800$). Spans exactly 48 hours. |
| **`V1` – `V28`** | Continuous float | Numerical projections resulting from Principal Component Analysis (PCA). To protect proprietary customer identifying information (PII) and banking confidentiality, the original features (e.g., merchant ID, cardholder address, card sequence, terminal category code) were orthogonalized. |
| **`Amount`** | Continuous float | Monetary transaction volume in Euros. Heavily right-skewed with a median of ~€22.00, 75th percentile of €77.165, and extreme upper tail exceeding €25,000. |
| **`Class`** | Binary integer | Ground truth label: `0` denotes Legitimate (majority class), `1` denotes Confirmed Fraud (minority class). |

---

## 3. The Extreme Class Imbalance Problem

### The Accuracy Paradox
In standard binary classification with balanced distributions (50/50), accuracy is a valid performance metric. However, in financial fraud with a 99.828% legitimate prevalence:
$$\text{Accuracy}_{\text{trivial}} = \frac{TN + TP}{Total} = \frac{284,315 + 0}{284,807} = 99.828\%$$
A naive baseline that blindly labels every transaction as legitimate achieves near-perfect accuracy while missing **100% of financial fraud**.

### Why PR-AUC Dominates ROC-AUC in Fraud Detection
- **ROC-AUC (Receiver Operating Characteristic):** Plots True Positive Rate (TPR) versus False Positive Rate (FPR):
  $$\text{FPR} = \frac{FP}{FP + TN}$$
  Because $TN = 284,315$ is enormous, even if a model generates thousands of false alarms ($FP = 2,800$), the FPR remains deceptively small ($< 0.01$). Consequently, ROC-AUC is artificially inflated ($> 0.95$) and masks catastrophic precision collapse.
- **PR-AUC (Precision-Recall AUC / AUPRC):** Plots Precision versus Recall directly over the positive class:
  $$\text{Precision} = \frac{TP}{TP + FP}, \quad \text{Recall} = \frac{TP}{TP + FN}$$
  PR-AUC evaluates performance strictly on positive minority retrieval, making it the statistically required metric for payment fraud evaluation.

---

## 4. Preprocessing Methodology & Feature Transformations

### Feature Scaling
1. **`V1` through `V28`:** These features are already centered orthogonal principal components with zero mean ($\mu \approx 0$). They do not require z-score re-centering.
2. **`Amount` and `Time`:** Unlike the PCA features, `Amount` and `Time` are un-normalized and possess vastly different scales:
   - `Amount` has extreme positive skew and heavy outliers. Standard $z$-score scaling ($\frac{x - \mu}{\sigma}$) is distorted by multi-thousand-dollar transactions.
   - **Recommended Scaler: `RobustScaler`**:
     $$x_{\text{scaled}} = \frac{x - Q_{50}}{Q_{75} - Q_{25}}$$
     By subtracting the median ($Q_{50}$) and scaling by the Interquartile Range ($\text{IQR} = Q_{75} - Q_{25}$), `RobustScaler` scales the bulk of payments without being corrupted by extreme outliers.

### Duplicate Transaction Analysis
Exact row matching identifies ~1,081 duplicate transactions in the full 284k dataset. These typically arise from payment gateway transmission retries, logging duplicates, or rapid automated card-probing attempts.
- Dropping exact duplicates prevents identical vectors from appearing across both training and test partitions.

---

## 5. Strict Data Leakage Prevention Rules

To preserve scientific reproducibility and prevent optimistic performance overestimation, the experimental pipeline strictly enforces the following six rules:

1. **Split Dataset Before Any Resampling:**  
   The raw dataset is partitioned into Train, Validation, and Test sets prior to invoking any over-sampling (SMOTE) or under-sampling routines.
2. **Never Apply SMOTE to Validation or Test Sets:**  
   SMOTE generates synthetic linear interpolations between minority points. Evaluating a model on synthetic data produces invalid, inflated metrics. The Validation and Test sets must strictly reflect genuine real-world payment distributions.
3. **Fit Scalers Strictly on Training Data:**  
   Parameters (median, IQR, mean, std) are computed **exclusively** on $X_{\text{train}}$:
   $$\text{scaler.fit}(X_{\text{train}})$$
   The fitted transformation is then applied forward to validation and test partitions:
   $$X_{\text{val}}^{\text{scaled}} = \text{scaler.transform}(X_{\text{val}}), \quad X_{\text{test}}^{\text{scaled}} = \text{scaler.transform}(X_{\text{test}})$$
4. **Preserve Original Test Class Distribution:**  
   The test partition retains the exact empirical 0.172% fraud prevalence.
5. **Stratified vs. Chronological Splitting Trade-Offs:**
   - **Stratified Split:** Guarantees equal minority prevalence across all folds. Protects against zero-fraud test folds in small evaluation samples.
   - **Chronological Split:** Partitions by transaction `Time` (earliest transactions in train, intermediate in validation, latest in test). Accurately replicates temporal model deployment, exposing vulnerability to concept drift over time.
6. **Deterministic Seed Anchoring:**  
   All stochastic operations (k-NN neighbor selection in SMOTE, random subsampling, shuffling) are bound to fixed seeds (e.g. `random_seed=42`).

---

## 6. Important Research Limitations of the Anonymized Dataset

A critical academic limitation of the European Cardholder dataset must be clearly stated:

> **CRITICAL RESEARCH LIMITATION:**  
> Due to privacy anonymization, this dataset **does not provide**:
> 1. Cardholder Account IDs or Personal Identifiers.
> 2. Merchant Identifiers or Merchant Category Codes (MCC).
> 3. Device Fingerprints, Browser Headers, or Hardware IDs.
> 4. IP Addresses, Geo-location Coordinates, or Network ASNs.
> 5. Longitudinal per-card transaction sequences (transactions cannot be definitively linked to the same individual cardholder over time).

### Implications for Emerging AI Paradigms:
- **Graph Neural Networks (GNN):** True relational GNNs require heterogeneous bipartite graphs connecting `(Cardholder) ──[TransactsWith]──► (Merchant)` and `(Cardholder) ──[SharesDevice]──► (DeviceFingerprint)`. Because this dataset consists strictly of independent flat feature vectors without entity relational keys, **genuine GNN modeling cannot be trained directly on this raw dataset**.
- In this platform, Graph Neural Networks (GNN) and Meta-Learning (MAML) are investigated as **dedicated theoretical research extensions and architectural studies**, adhering strictly to seminar integrity.
