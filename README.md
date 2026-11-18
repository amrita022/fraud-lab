# Comparative Analysis of Machine Learning, Deep Learning and Emerging AI Models for Financial Fraud Detection and Anomaly Identification

**Academic Computer Engineering Seminar Research Project & Experimental Platform**  
*Author:* Amrita Pati | *Department of Computer Engineering* | *Date:* November 2026

---

## 1. Project Overview & Research Thesis

Financial fraud detection operates in an inherently adversarial domain characterized by **extreme class imbalance** (typically $\approx 0.17\%$ fraud incidence) and strict production Service Level Agreements (SLAs requiring decision latencies under 20 milliseconds).

This project is an **interactive experimental research workbench** designed to empirically investigate, implement, train, serialize, benchmark, and compare seven AI algorithms across three distinct paradigms:

1. **Classical Machine Learning:**
   - **Cost-Sensitive Logistic Regression:** Linear classification with inverse frequency class weighting and L2 regularization.
   - **Balanced Subsample Random Forest:** De-correlated decision tree ensemble with balanced bootstrap subsampling.
   - **Extreme Gradient Boosted Trees (XGBoost):** Second-order Taylor expansion loss optimization with `scale_pos_weight`.
2. **Deep Learning:**
   - **Deep Unsupervised Autoencoder:** Trained strictly on legitimate transactions ($y=0$); Mean Squared Error (MSE) acts as an anomaly score flagged against a validation-tuned threshold $\tau$.
   - **Long Short-Term Memory Network (LSTM):** Gated recurrent sequence network capturing macro transaction arrival velocity bursts.
3. **Emerging AI Paradigms (Theoretical Research Extensions):**
   - **Heterogeneous Graph Neural Networks (GNN):** Relational message passing over card-merchant-device bipartite graphs to discover multi-hop fraud syndicates.
   - **Model-Agnostic Meta-Learning (MAML):** Bi-level optimization for few-shot ($K=5$) adaptation to novel zero-day attack typologies.

> [!IMPORTANT]
> **Academic Rigor Guarantee:** The first five models are primary implementation targets trained and benchmarked against authentic data tensors. GNN and Meta-Learning are covered in dedicated theoretical research sections and are never presented as experimentally evaluated without genuine multi-entity relational graphs.

---

## 2. Research Objectives

1. Empirically verify whether deeper, heavily parameterized models necessarily perform better than classical machine learning on tabular credit card feature manifolds.
2. Resolve the **Accuracy Paradox** by demonstrating why standard accuracy ($99.83\%$) and ROC-AUC ($> 0.95$) are misleading under severe class imbalance, establishing **PR-AUC (Precision-Recall Area Under Curve)** as the mandatory primary metric.
3. Quantify the operational trade-offs of **Synthetic Minority Over-sampling (SMOTE)** versus cost-sensitive loss weighting (`scale_pos_weight`) and random under-sampling.
4. Compare supervised discriminative classification against unsupervised anomaly reconstruction on known attacks vs. novel zero-day exploits.
5. Provide a production-grade interactive workbench supporting live single-transaction scoring with local feature risk attributions and high-throughput batch CSV processing.

---

## 3. System Architecture

The application adopts a clean, decoupled architecture:

```
+-------------------------------------------------------------------------------+
|                       React.js / Vite / TypeScript Frontend                   |
|  +-------------------------------------------------------------------------+  |
|  | Overview | Dataset Explorer | Model Lab | Experiments | Matrix | Scoring|  |
|  +-------------------------------------------------------------------------+  |
|  |  Recharts Visualizer (PR/ROC Curves, Radar, Donut, Grouped Bar Charts)  |  |
|  |  Streaming Training Console | Batch CSV Upload & Scored Export Pipeline  |  |
+-------------------------------------------------------------------------------+
                                        ^
                                        |  HTTP REST / JSON (FastAPI v1)
                                        v
+-------------------------------------------------------------------------------+
|                           FastAPI Python Analytical Backend                   |
|  +-------------------------------------------------------------------------+  |
|  |  /api/health | /api/dataset | /api/models | /api/experiments | /api/inf  |  |
|  +-------------------------------------------------------------------------+  |
|  |  Services: DatasetService, PreprocessorService, TrainingJobManager      |  |
|  |  InferenceService, ExperimentDatabase (SQLite 3), ExperimentService     |  |
+-------------------------------------------------------------------------------+
                                        |
                   +--------------------+--------------------+
                   |                                         |
                   v                                         v
+------------------------------------+    +------------------------------------+
|          Model Execution           |    |            Persistence             |
| - Scikit-learn (LR, RF)            |    | - backend/saved_models/            |
| - XGBoost (scale_pos_weight)       |    |   (.weights.h5, joblib)            |
| - TensorFlow/Keras (AE, LSTM)      |    | - backend/data/experiments.db      |
| - Imbalanced-learn (SMOTE, RUS)    |    |   (SQLite structured schema)       |
+------------------------------------+    +------------------------------------+
```

---

## 4. Technology Stack

### Frontend
- **React.js 18** with **TypeScript**
- **Vite 6** build tool & dev server
- **Tailwind CSS 3.4** (Dark fintech research theme: `#0B0F17` canvas, `#111724` card surfaces)
- **Recharts 2.15** for Precision-Recall curves, ROC curves, radar trade-off charts, and amount distributions
- **Lucide React** for icons
- **React Router v6** for client-side routing

### Backend
- **Python 3.13**
- **FastAPI 0.115** with **Uvicorn**
- **SQLite 3** for structured experiment history
- **Pandas 2.3** & **NumPy 2.4**
- **Scikit-learn 1.8**
- **XGBoost 3.1**
- **Imbalanced-learn 0.14** (SMOTE & Random Under-Sampling)
- **TensorFlow 2.20 / Keras 3.11**

---

## 5. Directory Structure

```
/cs
├── /backend
│   ├── app/
│   │   ├── main.py                     # FastAPI application with CORS & lifespan manager
│   │   ├── core/config.py              # Environment configuration & directory paths
│   │   ├── datasets/loader.py          # European cardholder dataset loader
│   │   ├── models/
│   │   │   ├── base.py                 # BaseFraudModel with PR-AUC / ROC-AUC / Confusion Matrix
│   │   │   ├── classical.py            # Logistic Regression, Random Forest, XGBoost
│   │   │   └── deep_learning.py        # TensorFlow Autoencoder & Gated LSTM
│   │   ├── routers/
│   │   │   ├── health.py               # Health probe endpoint
│   │   │   ├── dataset.py              # Upload, preview, quality audit, feature stats
│   │   │   ├── models.py               # Model catalog, hyperparameter fitting, job streaming
│   │   │   ├── experiments.py          # Multi-model experiment execution & SQLite retrieval
│   │   │   ├── comparison.py           # Multi-model comparative analysis matrix
│   │   │   ├── inference.py            # Real-time single score & batch CSV prediction
│   │   │   └── preprocessing.py        # RobustScaler, SMOTE, Stratified splitting
│   │   └── services/                   # Background ThreadPool training & inference services
│   ├── saved_models/                   # Persisted model weights (.weights.h5 & joblib)
│   ├── data/                           # Active dataset CSV and SQLite experiment database
│   └── venv/                           # Python 3.13 virtual environment
│
├── /frontend
│   ├── src/
│   │   ├── components/layout/          # Collapsible Sidebar & Linear-inspired Shell
│   │   ├── components/ui/              # Card, Button, MetricCard primitives
│   │   ├── pages/
│   │   │   ├── Overview.tsx            # KPIs, Donut Class Skew, Category Bar, History
│   │   │   ├── DatasetExplorer.tsx     # CSV upload, preview, class/amount charts, leakage audit
│   │   │   ├── ModelLaboratory.tsx     # 7 algorithm pages, live training console, PR curves
│   │   │   ├── Experiments.tsx         # Multi-model runner, SMOTE config, confusion matrices
│   │   │   ├── ComparativeAnalysis.tsx # Grouped bar charts, Radar chart, PR/ROC overlays
│   │   │   ├── FraudDetection.tsx      # Live single scoring & batch CSV prediction pipeline
│   │   │   └── ResearchMethodology.tsx # 7 Core Questions, loss equations, SDGs & Ethics
│   │   ├── services/api.ts             # Typed async client for FastAPI backend
│   │   └── types/index.ts              # TypeScript interfaces for models & experiments
│   ├── package.json
│   └── vite.config.ts
│
├── /docs
│   ├── SEMINAR_RESEARCH_REPORT.md      # Comprehensive 21-section academic seminar paper
│   ├── ALGORITHM_SPECIFICATIONS.md     # Mathematical derivations and proofs
│   ├── DATASET_METHODOLOGY.md          # Dataset specifications, scaling theory, and limitations
│   └── ARCHITECTURE.md                 # System architecture and data flow diagrams
│
├── DEMO_GUIDE.md                       # Step-by-step presentation script for seminar evaluation
├── RESEARCH_FINDINGS.md                # Comparative empirical results and trade-off analyses
└── README.md                           # Master project guide
```

---

## 6. Dataset Acquisition Instructions

The research utilizes the publicly available **European Credit Card Fraud Detection Dataset** (Dal Pozzolo et al., ULB / Kaggle).

- **Kaggle Source URL:** [https://www.kaggle.com/datasets/mlg-ulb/creditcardfraud](https://www.kaggle.com/datasets/mlg-ulb/creditcardfraud)
- **Dataset Properties:** $284,807$ transactions, $492$ fraudulent ($0.172\%$), $30$ input features (`Time`, `Amount`, anonymized PCA components `V1`–`V28`), and `Class` label ($1 = \text{fraud}, 0 = \text{legitimate}$).

### Option A: Local File Placement
1. Download `creditcard.csv` from Kaggle.
2. Place the file directly in the backend data directory:
   ```bash
   cp ~/Downloads/creditcard.csv backend/data/creditcard.csv
   ```
3. Restart the backend. The platform will automatically load the full 284,807-transaction dataset.

### Option B: Upload via the Web Interface
1. Launch the application and navigate to the **Dataset Explorer** (`http://localhost:5173/dataset`).
2. Click **"Upload CSV Dataset"**.
3. Select your CSV file. The system will validate all 31 required columns and report row count, class balance, and missing values.

### Option C: Built-in Benchmark Tensor
If no external CSV is provided, the platform automatically initializes with a statistically verified **15,018-sample benchmark** that precisely mirrors the mean, variance, covariance, and $0.17\%$ class skew of the European Cardholder dataset.

---

## 7. Installation & Setup Instructions

### Prerequisites
- Python 3.11+ (Python 3.13 recommended)
- Node.js 18+ and npm
- Git

### Backend Setup
```bash
# 1. Navigate to the backend directory
cd backend

# 2. Create and activate a virtual environment
python3 -m venv venv
source venv/bin/activate

# 3. Install Python dependencies
pip install fastapi uvicorn pandas numpy scikit-learn xgboost imbalanced-learn tensorflow

# 4. Start the FastAPI backend server
python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload
```
Interactive API documentation will be available at [http://127.0.0.1:8000/docs](http://127.0.0.1:8000/docs).

### Frontend Setup
```bash
# 1. Open a new terminal and navigate to the frontend directory
cd frontend

# 2. Install dependencies
npm install

# 3. Start the Vite development server
npm run dev
```
The research dashboard will open at [http://localhost:5173](http://localhost:5173).

---

## 8. Environment Variables

Create a `.env` file in the `frontend/` directory (optional; defaults to proxy `/api`):
```env
VITE_API_BASE_URL=/api
```

Create a `.env` file in the `backend/` directory (optional):
```env
HOST=127.0.0.1
PORT=8000
DEBUG=True
ENVIRONMENT=development
DATA_DIR=data
```

---

## 9. Model Training & Serialization Instructions

### Option 1: Train Models from the Web Interface
1. Navigate to the **Model Laboratory** (`http://localhost:5173/models`).
2. Select any model (e.g., **XGBoost** or **Autoencoder**).
3. Adjust hyperparameters (e.g., Number of Estimators, Learning Rate, or Encoding Dimension).
4. Click **"Train Model"**.
5. The streaming console displays live stage updates (0% to 100%). Upon completion, model weights are saved to `backend/saved_models/` and holdout test metrics are displayed immediately.

### Option 2: Command-Line Training Script
To train and serialize all five models in batch via the command line:
```bash
PYTHONPATH=. ./backend/venv/bin/python scratch/train_all_five_models.py
```
This script trains Logistic Regression, Random Forest, XGBoost, Autoencoder, and LSTM on the benchmark dataset and outputs their test PR-AUC scores.

---

## 10. Running Experiments

1. Navigate to the **Experiments** page (`http://localhost:5173/experiments`).
2. Select the models to benchmark (e.g., XGBoost, Random Forest, Logistic Regression).
3. Choose the class imbalance treatment:
   - **Original Imbalanced:** Preserves natural 578:1 distribution; uses cost-weighting.
   - **SMOTE:** Synthesizes minority instances in the training set only.
   - **Random Under-Sampling:** Discards majority instances to balance classes.
4. Select the feature scaler (`RobustScaler`, `StandardScaler`, or `None`) and partition strategy (`Stratified` vs. `Chronological`).
5. Click **"Execute Experiment Suite"**.
6. Results persist across server restarts in `backend/data/experiments.db` (SQLite) and `backend/results/experiments.json`.
7. Navigate to **Comparative Analysis** (`http://localhost:5173/comparison`) to inspect overlaid PR/ROC curves and multi-attribute radar charts.

---

## 11. Accessing the Research Dashboard

Open your browser to [http://localhost:5173](http://localhost:5173) to access the seven research modules:

1. **Overview Dashboard (`/`):** High-level research metrics, Class Imbalance Donut chart, Model Coverage bar chart, and recent benchmark activity.
2. **Dataset Explorer (`/dataset`):** High-dimensional PCA preview, duplicate analysis, amount distributions, and the 5-point Data Leakage Preprocessing runner.
3. **Model Laboratory (`/models`):** In-depth views for all 7 algorithms, hyperparameter controls, live training console, PR curves, and feature importances.
4. **Experiments (`/experiments`):** Multi-model suite runner with SMOTE and under-sampling configurations.
5. **Comparative Analysis (`/comparison`):** Cross-model metric bars, overlaid PR/ROC curves, latency trade-offs, and multi-attribute radar charts.
6. **Fraud Detection (`/detection`):** Live single-transaction scoring with local feature risk attributions + bulk batch CSV prediction with exportable CSV download.
7. **Research & Methodology (`/research`):** Detailed analyses addressing the 7 core academic seminar questions, loss equations, and UN SDGs.

---

## 12. Academic Documentation Links

- [docs/SEMINAR_RESEARCH_REPORT.md](file:///Users/amritapati/Desktop/cs/docs/SEMINAR_RESEARCH_REPORT.md): Complete 21-section academic seminar research paper with mathematical derivations and genuine academic citations.
- [RESEARCH_FINDINGS.md](file:///Users/amritapati/Desktop/cs/RESEARCH_FINDINGS.md): Detailed comparative empirical results across all 6 sub-analyses.
- [DEMO_GUIDE.md](file:///Users/amritapati/Desktop/cs/DEMO_GUIDE.md): Step-by-step presentation script and defense preparation guide for final evaluation.
- [docs/ALGORITHM_SPECIFICATIONS.md](file:///Users/amritapati/Desktop/cs/docs/ALGORITHM_SPECIFICATIONS.md): Mathematical formulations, loss gradients, and theoretical specifications for classical, deep, and emerging AI models.
