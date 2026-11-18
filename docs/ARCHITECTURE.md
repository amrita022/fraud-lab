# System Architecture: Financial Fraud Detection & Anomaly Bench

## 1. Overview
The platform is an interactive experimental research bench for evaluating Artificial Intelligence algorithms in financial transaction security under extreme class imbalance (99.828% legitimate vs 0.172% fraud).

## 2. Component Taxonomy
The 7 investigated algorithms are structured into three paradigms:

### Classical Machine Learning (Discriminative Tabular Baselines)
1. **Logistic Regression**: Convex optimization baseline with L2 penalty and balanced inverse class frequencies.
2. **Random Forest**: De-correlated tree ensemble with balanced bootstrap subsampling.
3. **XGBoost**: Extreme Gradient Boosting with scale_pos_weight optimization.

### Deep Learning (Neural Representations & Unsupervised Manifolds)
4. **LSTM (Long Short-Term Memory)**: Recurrent neural network capturing temporal sequence dynamics and velocity fraud bursts.
5. **Autoencoder (Unsupervised Anomaly)**: Symmetric bottleneck network trained strictly on legitimate transaction manifolds. Reconstruction Mean Squared Error (MSE) serves as an anomaly scoring metric.

### Emerging AI Paradigms (Theoretical Research Scopes)
6. **Graph Neural Networks (Heterogeneous GNN)**: Relational message-passing over cardholder-merchant-device bipartite graphs to discover organized fraud syndicates.
7. **Meta-Learning (MAML)**: Few-shot task-adaptation to novel, emerging fraud attack schemes using $K=5$ support instances.

> **Academic Rigor Guarantee:** Emerging AI architectures (GNN, Meta-Learning) are categorized as dedicated theoretical research extensions and are never presented as experimentally benchmarked without genuine relational graph topologies.

---

## 3. Data Flow Architecture

```
[European Cardholder Benchmark (V1-V28 PCA, Time, Amount)]
                         │
                         ▼
        [Stratified Train / Test Partition (80/20)]
           │                              │
           ▼ (Train Only)                 ▼ (Holdout Test Only)
[Imbalance Treatment]             [Never Synthesized / Raw]
- Raw Imbalanced (Baseline)               │
- SMOTE Resampling (k-NN)                 │
- Random Under-Sampling                   │
           │                              │
           ▼                              ▼
 [Model Laboratory Training] ────► [Multi-Metric Evaluation]
 - Classical (LR, RF, XGB)         - PR-AUC (AUPRC)
 - Deep (LSTM, Autoencoder)        - ROC-AUC
                                   - Confusion Matrix (TP, FP, FN, TN)
                                   - Inference Latency (ms)
                                   - Training Wall-Clock Time (s)
                                          │
                                          ▼
                             [Interactive Research UI]
                             - Precision-Recall Curves
                             - Trade-off Radar Charts
                             - Single-Txn Inference Simulator
```
