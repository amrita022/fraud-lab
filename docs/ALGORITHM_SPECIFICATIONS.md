# Algorithm Specifications, Mathematical Foundations & Comparative Evaluation

This document outlines the theoretical foundations, mathematical formulations, optimization techniques, and empirical evaluation guidelines for the algorithms implemented and analyzed in the research project:

**"Comparative Analysis of Machine Learning, Deep Learning and Emerging AI Models for Financial Fraud Detection and Anomaly Identification"**

---

## 1. Classical Machine Learning Models (Primary Implementation Targets)

### A. Cost-Sensitive Logistic Regression

#### 1. Mathematical Formulation & Sigmoid Function
Logistic Regression models the posterior probability of class membership via the logistic (sigmoid) link function:
$$\sigma(z) = \frac{1}{1 + e^{-z}}, \quad z \in (-\infty, \infty) \rightarrow \sigma(z) \in (0, 1)$$

Given an input feature vector $\mathbf{x} \in \mathbb{R}^d$ and parameter weights $\mathbf{w} \in \mathbb{R}^d, b \in \mathbb{R}$:
$$P(y = 1 \mid \mathbf{x}) = \sigma(\mathbf{w}^T \mathbf{x} + b) = \frac{1}{1 + \exp\left(-(\mathbf{w}^T \mathbf{x} + b)\right)}$$

The log-odds (logit) transformation is strictly linear in the features:
$$\log\left(\frac{P(y = 1 \mid \mathbf{x})}{1 - P(y = 1 \mid \mathbf{x})}\right) = \mathbf{w}^T \mathbf{x} + b$$

#### 2. Class Weighting Under Severe Imbalance
In payment fraud datasets, legitimate transactions outnumber fraudulent charges roughly 578:1. Unweighted binary cross-entropy treats all errors equally, causing gradient updates to be dominated by the majority class. 

To compensate without synthesizing artificial data, inverse class-frequency weights $w_k$ are introduced:
$$w_1 = \frac{N}{2 \cdot N_{\text{fraud}}}, \quad w_0 = \frac{N}{2 \cdot N_{\text{legit}}}$$

The regularized cost function with L2 penalty (parameterized by inverse regularization strength $C$) is:
$$J(\mathbf{w}, b) = -\frac{1}{N} \sum_{i=1}^N \left[ w_1 y_i \log(\hat{y}_i) + w_0 (1 - y_i) \log(1 - \hat{y}_i) \right] + \frac{1}{2C} \|\mathbf{w}\|_2^2$$

#### 3. Why Feature Scaling is Mathematically Mandatory
1. **Gradient Magnitude Disparity:** The gradient with respect to feature weight $w_j$ is $\frac{\partial J}{\partial w_j} \propto x_{i,j} (\hat{y}_i - y_i)$. If continuous attributes such as monetary `Amount` range from €0 to €25,000 while PCA features $V_1$–$V_{28}$ are zero-centered with unit variance, the gradient for `Amount` will overpower other attributes, leading to numerical oscillation and failure to converge.
2. **L2 Regularization Penalty Distortions:** The penalty $\|\mathbf{w}\|_2^2 = \sum w_j^2$ penalizes all weights uniformly. Unscaled features force tiny weights on large-magnitude features and large weights on small-magnitude features, corrupting the regularization prior.

---

### B. Balanced Subsample Random Forest

#### 1. Ensemble Architecture & Bootstrap Aggregation
Random Forest is a bagging ensemble of $B$ de-correlated decision trees:
$$f(\mathbf{x}) = \frac{1}{B} \sum_{b=1}^B T_b(\mathbf{x})$$

At each internal node $t$ of tree $T_b$, a random subset of $m \approx \sqrt{d}$ features is evaluated to select the split that maximizes purity.

#### 2. Gini Impurity & Split Purity
For binary classification ($k \in \{0, 1\}$), the Gini impurity of node $t$ is:
$$\text{Gini}(t) = 1 - \sum_{k=0}^1 p(k \mid t)^2 = 2 \cdot p(0 \mid t) \cdot p(1 \mid t)$$

The information gain for splitting node $t$ into children $t_L$ and $t_R$ with sample fractions $p_L = \frac{N_L}{N}$ and $p_R = \frac{N_R}{N}$ is:
$$\Delta \text{Gini}(t) = \text{Gini}(t) - p_L \text{Gini}(t_L) - p_R \text{Gini}(t_R)$$

#### 3. Balanced Subsampling Strategy
Standard bootstrap sampling draws $N$ samples with replacement from the entire dataset, reproducing the 578:1 imbalance in every single tree. `RandomForestClassifier(class_weight='balanced_subsample')` recalculates weights for every bootstrap tree sample $b$:
$$w_b(k) = \frac{N_b}{2 \cdot N_{b,k}}$$
ensuring decision trees place high misclassification penalties on false negatives during recursive partitioning.

#### 4. Feature Importance (Mean Decrease in Impurity - MDI)
Feature importance for attribute $j$ is calculated as the weighted sum of Gini decreases across all trees:
$$\text{Imp}(j) = \frac{1}{B} \sum_{b=1}^B \sum_{t \in T_b, v(t)=j} \frac{N_t}{N} \Delta \text{Gini}(t)$$

---

### C. Extreme Gradient Boosting (XGBoost)

#### 1. Second-Order Taylor Expansion Objective
XGBoost builds additive tree models sequentially: $\hat{y}_i^{(t)} = \hat{y}_i^{(t-1)} + f_t(\mathbf{x}_i)$. The objective at step $t$ is:
$$\text{Obj}^{(t)} = \sum_{i=1}^N l\left(y_i, \hat{y}_i^{(t-1)} + f_t(\mathbf{x}_i)\right) + \Omega(f_t)$$

where $\Omega(f_t) = \gamma T + \frac{1}{2} \lambda \sum_{j=1}^T w_j^2$ regularizes tree complexity (number of terminal leaves $T$ and leaf weights $w_j$).

Using a second-order Taylor expansion around the previous prediction $\hat{y}_i^{(t-1)}$:
$$\text{Obj}^{(t)} \approx \sum_{i=1}^N \left[ l(y_i, \hat{y}_i^{(t-1)}) + g_i f_t(\mathbf{x}_i) + \frac{1}{2} h_i f_t^2(\mathbf{x}_i) \right] + \gamma T + \frac{1}{2} \lambda \sum_{j=1}^T w_j^2$$

where the first-order gradient $g_i$ and second-order Hessian $h_i$ for log-loss are:
$$g_i = \hat{y}_i^{(t-1)} - y_i, \quad h_i = \hat{y}_i^{(t-1)} (1 - \hat{y}_i^{(t-1)})$$

#### 2. scale_pos_weight Formulation
In imbalanced binary classification, XGBoost weights positive gradients by `scale_pos_weight` ($s$):
$$\tilde{g}_i = \begin{cases} s \cdot (\hat{y}_i - 1) & \text{if } y_i = 1 \\ \hat{y}_i & \text{if } y_i = 0 \end{cases}, \quad \tilde{h}_i = \begin{cases} s \cdot \hat{y}_i (1 - \hat{y}_i) & \text{if } y_i = 1 \\ \hat{y}_i (1 - \hat{y}_i) & \text{if } y_i = 0 \end{cases}$$

Optimal weight for leaf $j$ with instance set $I_j$ is:
$$w_j^* = -\frac{\sum_{i \in I_j} \tilde{g}_i}{\sum_{i \in I_j} \tilde{h}_i + \lambda}$$

The resulting split criterion is:
$$\mathcal{L}_{\text{split}} = \frac{1}{2} \left[ \frac{G_L^2}{H_L + \lambda} + \frac{G_R^2}{H_R + \lambda} - \frac{(G_L + G_R)^2}{H_L + H_R + \lambda} \right] - \gamma$$

---

## 2. Deep Learning Models (Primary Implementation Targets)

### D. Sequential Stream Long Short-Term Memory (LSTM)

#### 1. Recurrent Cell State & Gating Equations
The LSTM architecture resolves vanishing and exploding gradients in sequence learning by introducing an explicit memory cell state $\mathbf{C}_t$ regulated by three multiplicative gates:

$$\begin{aligned}
\mathbf{f}_t &= \sigma\left(\mathbf{W}_f [\mathbf{h}_{t-1}, \mathbf{x}_t] + \mathbf{b}_f\right) && \text{(Forget Gate: decides what past velocity to drop)} \\
\mathbf{i}_t &= \sigma\left(\mathbf{W}_i [\mathbf{h}_{t-1}, \mathbf{x}_t] + \mathbf{b}_i\right) && \text{(Input Gate: decides what new features to write)} \\
\tilde{\mathbf{C}}_t &= \tanh\left(\mathbf{W}_c [\mathbf{h}_{t-1}, \mathbf{x}_t] + \mathbf{b}_c\right) && \text{(Candidate Cell State: generates proposed update)} \\
\mathbf{C}_t &= \mathbf{f}_t \odot \mathbf{C}_{t-1} + \mathbf{i}_t \odot \tilde{\mathbf{C}}_t && \text{(Cell State Update: linear state highway)} \\
\mathbf{o}_t &= \sigma\left(\mathbf{W}_o [\mathbf{h}_{t-1}, \mathbf{x}_t] + \mathbf{b}_o\right) && \text{(Output Gate: filters memory to emission)} \\
\mathbf{h}_t &= \mathbf{o}_t \odot \tanh(\mathbf{C}_t) && \text{(Hidden State Vector)}
\end{aligned}$$

#### 2. Academic Clarification on European Credit Card Sequence Modeling
> [!IMPORTANT]
> The public European credit card dataset anonymizes all identifiers (there are no account numbers, cardholder IDs, or terminal keys). The time-sorted sequential setup partitions consecutive transactions according to their physical `Time` coordinate. While this allows the network to model system-wide velocity spikes, burst clusters, and payment gateway traffic density, **it must never be misrepresented as tracking genuine longitudinal cardholder purchasing histories**.

---

### E. Unsupervised Bottleneck Autoencoder

#### 1. Working Principle & Label-Free Training
The Autoencoder consists of an Encoder network $g_\phi: \mathbb{R}^d \rightarrow \mathbb{R}^k$ and a Decoder network $f_\theta: \mathbb{R}^k \rightarrow \mathbb{R}^d$ passing through a constricted bottleneck ($k \ll d$):
$$\mathbf{z} = \text{ReLU}(\mathbf{W}_e \mathbf{x} + \mathbf{b}_e), \quad \hat{\mathbf{x}} = \mathbf{W}_d \mathbf{z} + \mathbf{b}_d$$

The objective minimizes feature reconstruction error exclusively on **legitimate transactions** ($y_i = 0$):
$$\mathcal{L}_{\text{MSE}}(\mathbf{x}, \hat{\mathbf{x}}) = \frac{1}{d} \sum_{j=1}^d \left(x_j - \hat{x}_j\right)^2$$

Because the model is trained exclusively on normal purchasing behavior, it constructs an optimal projection onto the manifold of legitimate transactions. When an anomalous fraudulent transaction $\mathbf{x}_{\text{fraud}}$ is presented (exhibiting sharp deviations in PCA coordinates like $V_{14}, V_{17}$), the compressed bottleneck cannot reconstruct the atypical coordinate combinations. Consequently:
$$\text{MSE}(\mathbf{x}_{\text{fraud}}) \gg \text{MSE}(\mathbf{x}_{\text{legit}})$$

#### 2. Validation Threshold Selection ($\tau$)
Zero test data tuning is permitted. The decision threshold $\tau$ is chosen strictly on the holdout **validation partition** ($X_{\text{val}}, y_{\text{val}}$) to maximize the F1-score or set at the 99th percentile of normal validation errors:
$$\hat{y} = \begin{cases} 1 & \text{if } \text{MSE}(\mathbf{x}) \ge \tau \\ 0 & \text{if } \text{MSE}(\mathbf{x}) < \tau \end{cases}$$

---

## 3. Dedicated Emerging AI Research Extensions

### F. Heterogeneous Graph Neural Networks (GNN)

#### 1. Relational Graph Formulation
Financial transaction processing is inherently relational. A genuine fraud graph is modeled as a heterogeneous bipartite graph $\mathcal{G} = (\mathcal{V}, \mathcal{E}, \mathcal{T}_v, \mathcal{T}_e)$:
- **Node Types ($\mathcal{T}_v$):**
  - Cardholder Accounts ($u \in \mathcal{V}_c$)
  - Merchant Terminals ($v \in \mathcal{V}_m$)
  - Device Fingerprints ($d \in \mathcal{V}_d$)
  - IP Subnets ($p \in \mathcal{V}_p$)
- **Edge Relations ($\mathcal{T}_e$):**
  - $\text{TransactsWith}(u, v)$ with edge features $\mathbf{e}_{uv} = [\text{Amount}, \text{Time}]$
  - $\text{UsesDevice}(u, d)$
  - $\text{OriginatesFromIP}(u, p)$

#### 2. Relational Message Passing (RGCN / GraphSAGE)
For a node $v$ under relation $r \in \mathcal{R}$, messages from neighbors $\mathcal{N}_r(v)$ are aggregated:
$$\mathbf{h}_v^{(l+1)} = \sigma\left( \mathbf{W}_0^{(l)} \mathbf{h}_v^{(l)} + \sum_{r \in \mathcal{R}} \sum_{u \in \mathcal{N}_r(v)} \frac{1}{c_{v,r}} \mathbf{W}_r^{(l)} \mathbf{h}_u^{(l)} \right)$$

This allows multi-hop graph embeddings to reveal coordinated mule rings and shared device syndicates even when each transaction viewed in isolation appears benign.

#### 3. Why the European Dataset Cannot Train GNNs
The Kaggle European benchmark provides only isolated tabular rows without entity identifiers (merchant ID, device fingerprint, IP). Constructing a $k$-NN spatial graph over PCA features is an artificial spatial approximation that misrepresents geometric tabular distance as financial relational topology. Therefore, GNN is treated strictly as an advanced theoretical seminar research extension.

---

### G. Model-Agnostic Meta-Learning (MAML)

#### 1. Few-Shot Adaptation to Zero-Day Fraud Schemes
When organized adversaries innovate novel fraud typologies (e.g., micro-probing automated bots), historical training distributions contain zero prior examples. MAML learns a meta-initialization parameter $\boldsymbol{\theta}$ across a distribution of merchant/regional fraud tasks $p(\mathcal{T})$ that can adapt to a new fraud task $\mathcal{T}_i$ using only $K=5$ support instances:

1. **Inner Loop (Task Adaptation):**
   $$\boldsymbol{\theta}_i' = \boldsymbol{\theta} - \alpha \nabla_{\boldsymbol{\theta}} \mathcal{L}_{\mathcal{T}_i}^{\text{support}}\left(f_{\boldsymbol{\theta}}\right)$$
2. **Outer Loop (Meta-Optimization):**
   $$\boldsymbol{\theta} \leftarrow \boldsymbol{\theta} - \beta \nabla_{\boldsymbol{\theta}} \sum_{\mathcal{T}_i \sim p(\mathcal{T})} \mathcal{L}_{\mathcal{T}_i}^{\text{query}}\left(f_{\boldsymbol{\theta}_i'}\right)$$

#### 2. Dataset Limitations for Meta-Learning
MAML requires episodic task sampling from an explicit task distribution $p(\mathcal{T})$ (e.g. cross-merchant partitions or international payment channels). Monolithic single-table datasets collected over a single 48-hour window lack distinct task environments, preventing authentic meta-learning evaluation.

---

## 4. Evaluation Metric Rigor & The Accuracy Paradox

### The Accuracy Paradox
In standard balanced benchmarks ($50\%$ legitimate, $50\%$ fraud), accuracy is an informative metric. In financial fraud with $99.828\%$ legitimate instances:
$$\text{Accuracy}_{\text{trivial}} = \frac{TN + 0}{N} = \frac{284,315}{284,807} = 99.828\%$$

A trivial baseline predicting $100\%$ legitimate transactions scores $99.83\%$ accuracy while failing to intercept a single fraudulent dollar.

### Why PR-AUC (AUPRC) Dominates ROC-AUC
- **ROC-AUC Fallacy:** Plots $\text{TPR}$ vs. $\text{FPR} = \frac{FP}{FP + TN}$. Because $TN = 284,315$ is immense, even 2,800 false declines yield an $\text{FPR} < 0.01$. Consequently, ROC-AUC remains artificially inflated ($> 0.95$) despite thousands of irritated cardholders.
- **PR-AUC (AUPRC):** Evaluates $\text{Precision} = \frac{TP}{TP + FP}$ directly against $\text{Recall} = \frac{TP}{TP + FN}$ over the positive minority class. Random guessing yields $\text{PR-AUC} = 0.0017$, providing an uncorrupted measure of true fraud discrimination.
