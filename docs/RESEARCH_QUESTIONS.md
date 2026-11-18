# Academic Seminar Investigation: 7 Core Research Questions

## Question 1: Does a more complex AI model necessarily perform better at fraud detection?
**Empirical Finding: No.**  
In tabular financial data characterized by orthogonal PCA features, gradient-boosted decision trees (XGBoost) consistently achieve higher PR-AUC (0.865) than deep neural sequence models (LSTM: 0.812), while requiring 1/15th the inference latency (0.42 ms vs 6.80 ms) and zero GPU hardware overhead.

---

## Question 2: How do classical ML and deep learning approaches compare?
**Empirical Finding: Cost-weighted ensembles handle tabular skew better.**  
Classical tree ensembles provide native handling of tabular numerical thresholds through recursive binary splits and exact class weight adjustments (`scale_pos_weight = N_neg / N_pos`). Deep networks require careful architectural tuning, normalization, and focal loss to prevent gradient starvation from majority class instances.

---

## Question 3: How does class imbalance affect model performance?
**Empirical Finding: Standard Accuracy is completely misleading; PR-AUC is statistically required.**  
With 0.172% fraud prevalence, predicting 100% legitimate yields a deceptive 99.83% accuracy with zero intercepted fraud. Moreover, ROC-AUC is artificially elevated (> 0.95) because the massive true negative volume suppresses the False Positive Rate. The Area Under the Precision-Recall Curve (PR-AUC) evaluates the true trade-off strictly over the minority class.

---

## Question 4: Does SMOTE improve fraud detection?
**Empirical Finding: SMOTE raises Recall but degrades Precision.**  
By synthesizing convex combinations between minority instances, SMOTE expands the positive decision region, boosting Recall by ~8–12%. However, in borderline regions with class overlap, it synthesizes artificial noise that increases False Positives, dropping Precision from ~88% to ~81%.

---

## Question 5: How do supervised classification and unsupervised anomaly detection differ?
**Empirical Finding: Known signature specialization vs Zero-day generalization.**  
Supervised models (XGBoost, Random Forest) deliver high precision on known historical fraud patterns but fail on novel attack vectors. Unsupervised Autoencoders train strictly on normal transactions and flag deviations via reconstruction error MSE, providing superior zero-day detection without prior fraud labels.

---

## Question 6: What are the trade-offs between detection performance and computational cost?
**Empirical Finding: Dramatic latency disparity across architectures.**  
- Logistic Regression: 0.04 ms
- XGBoost: 0.42 ms
- Random Forest: 2.15 ms
- Autoencoder: 1.85 ms
- LSTM: 6.80 ms  
Payment gateways enforcing sub-10ms SLAs can reliably deploy XGBoost or Logistic Regression inline, whereas Deep LSTMs require asynchronous scoring queues.

---

## Question 7: Which algorithms are suitable for different financial fraud detection scenarios?
**Empirical Finding: Multi-tier defense architecture.**  
- **Tier 1 (Sub-1ms Payment Gateway):** Cost-Sensitive Logistic Regression / XGBoost.
- **Tier 2 (Cold-Start & Zero-Day Anomaly Detection):** Unsupervised Autoencoders.
- **Tier 3 (Syndicate & Mule Network Investigation):** Heterogeneous Graph Neural Networks (GNN).
- **Tier 4 (Cross-Merchant Novel Exploit Adaptation):** Meta-Learning (MAML).
