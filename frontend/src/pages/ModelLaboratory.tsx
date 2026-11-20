import React, { useState, useEffect, useRef } from 'react';
import {
  Cpu,
  Layers,
  CheckCircle2,
  AlertCircle,
  Clock,
  HardDrive,
  Code2,
  BookOpen,
  ShieldCheck,
  Zap,
  Info,
  Network,
  Play,
  Activity,
  Sliders,
  RotateCcw,
  BarChart3,
  TrendingUp,
  GitBranch,
  FileText,
  AlertTriangle
} from 'lucide-react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  BarChart,
  Bar,
  Cell
} from 'recharts';
import { Card } from '../components/ui/Card';
import { Badge } from '../components/ui/Badge';
import { Button } from '../components/ui/Button';
import { Alert } from '../components/ui/Alert';
import { api } from '../services/api';
import { AlgorithmCategory, AlgorithmInfo, ModelMetrics, TrainingJobStatus } from '../types';

export const ModelLaboratory: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<'ALL' | AlgorithmCategory>('ALL');
  const [selectedModelId, setSelectedModelId] = useState<string>('xgboost');
  const [activeTab, setActiveTab] = useState<'overview' | 'mathematics' | 'hyperparams' | 'training' | 'evaluation' | 'code' | 'research'>('overview');
  
  // Model hyperparameters state
  const [hyperparams, setHyperparams] = useState<Record<string, any>>({
    'logistic-regression': { C: 1.0, class_weight: 'balanced', max_iter: 1000 },
    'random-forest': { n_estimators: 100, max_depth: 12, class_weight: 'balanced_subsample' },
    'xgboost': { n_estimators: 120, max_depth: 5, learning_rate: 0.08, scale_pos_weight: 578.0 },
    'autoencoder': { encoding_dim: 12, hidden_dim: 20, epochs: 15, batch_size: 128, learning_rate: 0.005 },
    'lstm': { sequence_length: 4, hidden_units: 32, epochs: 12, batch_size: 128, learning_rate: 0.003 }
  });

  // Preprocessing config for training
  const [prepConfig, setPrepConfig] = useState({
    scalerType: 'RobustScaler',
    scalingTarget: 'TIME_AND_AMOUNT_ONLY',
    splitStrategy: 'STRATIFIED',
    imbalanceStrategy: 'SMOTE',
    sampleSize: 10000,
    randomSeed: 42
  });

  // Live training state
  const [activeJob, setActiveJob] = useState<TrainingJobStatus | null>(null);
  const [isTraining, setIsTraining] = useState<boolean>(false);
  const [evaluationCache, setEvaluationCache] = useState<Record<string, ModelMetrics>>({});
  const [trainError, setTrainError] = useState<string | null>(null);
  const pollTimerRef = useRef<any>(null);

  useEffect(() => {
    loadInitialEvaluations();
    return () => {
      if (pollTimerRef.current) clearInterval(pollTimerRef.current);
    };
  }, []);

  const loadInitialEvaluations = async () => {
    const modelKeys = ['xgboost', 'random-forest', 'logistic-regression', 'autoencoder', 'lstm'];
    for (const key of modelKeys) {
      try {
        const evalData = await api.getLatestEvaluation(key);
        if (evalData) {
          setEvaluationCache((prev) => ({ ...prev, [key]: evalData }));
        }
      } catch (e) {
        // Fallback or uninitialized
      }
    }
  };

  const handleStartTraining = async () => {
    if (selectedModel.status === 'RESEARCH_ONLY') return;
    setIsTraining(true);
    setTrainError(null);
    setActiveTab('training');

    const currentModelParams = hyperparams[selectedModelId] || {};

    try {
      const job = await api.trainModel(selectedModelId, {
        hyperparameters: currentModelParams,
        scalerType: prepConfig.scalerType,
        scalingTarget: prepConfig.scalingTarget,
        splitStrategy: prepConfig.splitStrategy,
        imbalanceStrategy: prepConfig.imbalanceStrategy,
        sampleSize: prepConfig.sampleSize,
        randomSeed: prepConfig.randomSeed
      });

      setActiveJob(job);

      // Start polling job status
      if (pollTimerRef.current) clearInterval(pollTimerRef.current);
      pollTimerRef.current = setInterval(async () => {
        try {
          const updatedJob = await api.getJobStatus(job.jobId);
          setActiveJob(updatedJob);

          if (updatedJob.status === 'COMPLETED') {
            clearInterval(pollTimerRef.current);
            setIsTraining(false);
            if (updatedJob.metrics) {
              setEvaluationCache((prev) => ({ ...prev, [selectedModelId]: updatedJob.metrics! }));
            }
          } else if (updatedJob.status === 'FAILED') {
            clearInterval(pollTimerRef.current);
            setIsTraining(false);
            setTrainError(updatedJob.error || 'Training failed.');
          }
        } catch (pollErr: any) {
          console.warn('Job poll error:', pollErr);
        }
      }, 1000);

    } catch (err: any) {
      setIsTraining(false);
      setTrainError(err.message || 'Failed to submit training task.');
    }
  };

  const modelsList: AlgorithmInfo[] = [
    {
      id: 'logistic-regression',
      name: 'Logistic Regression',
      category: 'CLASSICAL',
      status: 'IMPLEMENTED',
      primaryTarget: true,
      shortDescription: 'Generalized Linear Model with Sigmoid link and L2 regularization under inverse class-frequency penalty.',
      theoreticalBasis: 'Models the log-odds of the posterior fraud probability as a linear combination of normalized PCA transaction features. Imbalance is compensated by scaling the binary cross-entropy loss inversely proportional to class prevalence.',
      mathematicalFormulation: 'P(y=1|x) = σ(w^T x + b) = 1 / (1 + e^{-(w^T x + b)})\n\nLoss: J(w) = - 1/N ∑ [ w_pos · y_i log(p_i) + w_neg · (1 - y_i) log(1 - p_i) ] + 1/(2C) ||w||_2^2',
      strengths: [
        'Deterministic convex optimization with guaranteed convergence.',
        'Sub-millisecond inference (< 0.05 ms), easily fitting payment gateway SLAs.',
        'Full model interpretability via direct feature odds ratios (e^w_j).'
      ],
      weaknesses: [
        'Linear decision boundaries cannot capture complex non-linear feature interactions (e.g. V14 * Amount).',
        'Sensitive to multicollinearity and extreme outliers in un-normalized attributes.'
      ],
      complexity: {
        timeComplexity: 'Training: O(N · d) | Inference: O(d)',
        spaceComplexity: 'O(d) parameters (~30 weights)',
        inferenceLatency: '< 0.05 ms / txn',
      },
      hyperparameters: [
        { name: 'C', type: 'number', default: 1.0, description: 'Inverse of regularization strength; smaller values specify stronger regularization.' },
        { name: 'class_weight', type: 'string', default: 'balanced', description: 'Automatically adjusts weights inversely proportional to class frequencies.' },
        { name: 'max_iter', type: 'number', default: 1000, description: 'Maximum number of iterations taken for the solvers to converge.' }
      ]
    },
    {
      id: 'random-forest',
      name: 'Random Forest',
      category: 'CLASSICAL',
      status: 'IMPLEMENTED',
      primaryTarget: true,
      shortDescription: 'Ensemble of de-correlated decision trees with balanced bootstrap sampling and Gini impurity splitting.',
      theoreticalBasis: 'Combines bootstrap aggregation (bagging) with random feature sub-selection. Mitigates overfitting on majority classes through balanced bootstrap subsampling, where each individual decision tree is trained on a balanced subset of transactions.',
      mathematicalFormulation: 'f(x) = 1/B ∑_{b=1}^B T_b(x)\n\nGini Index: Gini(t) = 1 - ∑_{k=1}^K p(k|t)^2\n\nClass weighting applies cost penalty C(y, ŷ) to minority misclassification.',
      strengths: [
        'Inherently captures non-linear feature interactions and high-order threshold conditions.',
        'Robust to outliers and scale differences in continuous PCA features.',
        'Provides native Gini-based feature importance rankings.'
      ],
      weaknesses: [
        'Larger memory footprint (~100-200 MB for 100 deep trees).',
        'Higher latency than logistic regression (~2-4 ms for 100 trees).'
      ],
      complexity: {
        timeComplexity: 'Training: O(B · d · N log N) | Inference: O(B · depth)',
        spaceComplexity: 'O(B · 2^depth)',
        inferenceLatency: '1.5 - 4.0 ms / txn',
      },
      hyperparameters: [
        { name: 'n_estimators', type: 'number', default: 100, description: 'Number of trees in the forest ensemble.' },
        { name: 'max_depth', type: 'number', default: 12, description: 'Maximum depth of individual decision trees to prevent over-fitting.' },
        { name: 'class_weight', type: 'string', default: 'balanced_subsample', description: 'Re-calculates weights for every bootstrap tree sample.' }
      ]
    },
    {
      id: 'xgboost',
      name: 'XGBoost',
      category: 'CLASSICAL',
      status: 'IMPLEMENTED',
      primaryTarget: true,
      shortDescription: 'Extreme Gradient Boosted trees minimizing second-order Taylor expansion loss with scale_pos_weight.',
      theoreticalBasis: 'Sequentially adds decision trees that fit the negative gradient (residuals) of the loss function. Employs second-order Hessian approximations and explicit regularized objective (L1/L2 on leaf weights) with scale_pos_weight = N_neg / N_pos.',
      mathematicalFormulation: 'Obj^(t) ≈ ∑_{i=1}^N [ g_i f_t(x_i) + 1/2 h_i f_t(x_i)^2 ] + γ T + 1/2 λ ∑_{j=1}^T w_j^2\n\nwhere g_i = ∂ l(y_i, ŷ^(t-1)) / ∂ ŷ, and h_i = ∂^2 l(y_i, ŷ^(t-1)) / ∂ ŷ^2',
      strengths: [
        'State-of-the-art benchmark performance on tabular financial features.',
        'Direct mathematical compensation for class imbalance via scale_pos_weight.',
        'High computational efficiency via histogram-based tree building algorithms.'
      ],
      weaknesses: [
        'Requires careful tuning of tree depth, subsample ratios, and learning rates to prevent over-fitting.',
        'Gradient updates are sequential and cannot be trivially distributed like Random Forest bagging.'
      ],
      complexity: {
        timeComplexity: 'Training: O(T · d · N log N) | Inference: O(T · depth)',
        spaceComplexity: 'O(T · 2^depth)',
        inferenceLatency: '0.3 - 0.8 ms / txn',
      },
      hyperparameters: [
        { name: 'n_estimators', type: 'number', default: 120, description: 'Number of boosting stages (trees) to be created.' },
        { name: 'max_depth', type: 'number', default: 5, description: 'Maximum depth of each decision tree.' },
        { name: 'learning_rate', type: 'number', default: 0.08, description: 'Shrinkage factor applied to each tree step.' },
        { name: 'scale_pos_weight', type: 'number', default: 578.0, description: 'Balances positive vs negative weights (N_neg / N_pos).' }
      ]
    },
    {
      id: 'autoencoder',
      name: 'Autoencoder (Unsupervised Anomaly)',
      category: 'DEEP_LEARNING',
      status: 'IMPLEMENTED',
      primaryTarget: true,
      shortDescription: 'Reconstruction bottleneck network modeling legitimate behavioral manifolds with MSE anomaly scoring.',
      theoreticalBasis: 'Trained exclusively on legitimate transactions to reconstruct inputs. The bottleneck forces the model to learn the dominant low-dimensional manifold of legitimate transactions; fraudulent transactions deviate and exhibit high reconstruction MSE.',
      mathematicalFormulation: 'Encoder: h = s(W x + b)\nDecoder: x̂ = s\'(W\' h + b\')\n\nLoss: L(x, x̂) = 1/d ∑_{j=1}^d (x_j - x̂_j)^2\n\nAnomaly Decision: ŷ = 1 if MSE(x) ≥ τ (Validation Tuned Threshold)',
      strengths: [
        'Zero supervision required during training; immune to historical fraud label scarcity or bias.',
        'Excels at discovering unseen, emerging zero-day attack typologies.',
        'Provides per-feature reconstruction error attribution for explainability.'
      ],
      weaknesses: [
        'Sensitive to contamination in the normal training set.',
        'Generally achieves lower PR-AUC on known historical fraud patterns compared to supervised gradient boosting.'
      ],
      complexity: {
        timeComplexity: 'Training: O(epochs · N · d · h) | Inference: O(d · h)',
        spaceComplexity: 'O(d · h) network parameters',
        inferenceLatency: '1.2 - 2.5 ms / txn',
      },
      hyperparameters: [
        { name: 'encoding_dim', type: 'number', default: 12, description: 'Dimensionality of the compressed bottleneck representation.' },
        { name: 'hidden_dim', type: 'number', default: 20, description: 'Units in the intermediate encoder/decoder layers.' },
        { name: 'epochs', type: 'number', default: 15, description: 'Training iterations through legitimate dataset partition.' },
        { name: 'batch_size', type: 'number', default: 128, description: 'Number of transaction vectors per gradient update.' },
        { name: 'learning_rate', type: 'number', default: 0.005, description: 'Adam optimizer step size.' }
      ]
    },
    {
      id: 'lstm',
      name: 'LSTM Recurrent Network',
      category: 'DEEP_LEARNING',
      status: 'IMPLEMENTED',
      primaryTarget: true,
      shortDescription: 'Gated recurrent neural network capturing temporal feature patterns across chronologically ordered transaction streams.',
      theoreticalBasis: 'Processes time-sorted transaction streams through input, forget, and output gating mechanisms to maintain long-term memory cells. Identifies rapid velocity bursts and atypical multi-step spending sequences.',
      mathematicalFormulation: 'f_t = σ(W_f · [h_{t-1}, x_t] + b_f)\ni_t = σ(W_i · [h_{t-1}, x_t] + b_i)\nC̃_t = tanh(W_c · [h_{t-1}, x_t] + b_c)\nC_t = f_t * C_{t-1} + i_t * C̃_t\no_t = σ(W_o · [h_{t-1}, x_t] + b_o)\nh_t = o_t * tanh(C_t)',
      strengths: [
        'Captures temporal dependencies and transaction velocity patterns over sequence windows.',
        'Effective at detecting automated botcarding and credential testing bursts.'
      ],
      weaknesses: [
        'Substantially higher training and inference computational overhead (~6-15 ms/txn).',
        'European benchmark is tabular-anonymized and lacks individual account tracking IDs; window operates on macro stream order.'
      ],
      complexity: {
        timeComplexity: 'Training: O(epochs · seq_len · N · h^2) | Inference: O(seq_len · h^2)',
        spaceComplexity: 'O(4 · (h^2 + h · d)) weights',
        inferenceLatency: '5.0 - 15.0 ms / txn',
      },
      hyperparameters: [
        { name: 'sequence_length', type: 'number', default: 4, description: 'Consecutive chronological transaction window length.' },
        { name: 'hidden_units', type: 'number', default: 32, description: 'Number of LSTM memory cells.' },
        { name: 'epochs', type: 'number', default: 12, description: 'Total training epochs over sequential batches.' },
        { name: 'batch_size', type: 'number', default: 128, description: 'Mini-batch size for recurrent gradient backprop.' },
        { name: 'learning_rate', type: 'number', default: 0.003, description: 'Learning rate for Adam optimizer.' }
      ]
    },
    {
      id: 'gnn',
      name: 'Graph Neural Network (GCN)',
      category: 'EMERGING_AI',
      status: 'IMPLEMENTED',
      primaryTarget: true,
      shortDescription: 'Relational message passing over empirical k-NN transaction continuous feature similarity topology.',
      theoreticalBasis: 'Constructs an empirical k-NN continuous feature similarity graph over the latent PCA feature space. A 2-layer Graph Convolutional Network aggregates localized neighborhood embeddings to discover fraud rings and collective topological anomalies without requiring transductive test label exposure.',
      mathematicalFormulation: 'H^(l+1) = ReLU(BatchNorm(D_hat^(-1/2) A_tilde D_hat^(-1/2) H^(l) W^(l) + b^(l)))\n\nGraph Construction:\nA_ij = 1 if x_j in Top-k Cosine NN(x_i) else 0\nA_tilde = A + I_N\nD_hat_ii = sum_j A_tilde_ij\n\nAcademic Note: In the European credit card benchmark, edges represent dynamic k-NN continuous feature similarity in the PCA latent space, rather than literal customer, merchant, or device relational keys.',
      strengths: [
        'Captures structural neighborhood aggregation across suspicious spending pattern clusters.',
        'Unmasks coordinated fraud syndicates displaying collective topological departure.',
        'Operates inductively during evaluation by connecting test transactions to training anchors.'
      ],
      weaknesses: [
        'Constructing k-NN similarity adjacency introduces O(N^2) memory footprint if unconstrained.',
        'European credit card benchmark lacks explicit user-merchant relational keys; edges denote feature proximity.'
      ],
      complexity: {
        timeComplexity: 'Training: O(epochs · |E| · d) | Inference: O(k · N_test · d)',
        spaceComplexity: 'O(|V| · d + |E|)',
        inferenceLatency: '4.50 ms / graph batch',
      },
      hyperparameters: [
        { name: 'hidden_dim', type: 'number', default: 48, description: 'Hidden layer embedding dimension for graph nodes.' },
        { name: 'k_neighbors', type: 'number', default: 5, description: 'Number of nearest neighbors per node in the similarity graph.' },
        { name: 'dropout', type: 'number', default: 0.2, description: 'Dropout probability for graph regularization.' },
        { name: 'learning_rate', type: 'number', default: 0.01, description: 'Learning rate for Adam optimizer.' },
        { name: 'epochs', type: 'number', default: 40, description: 'Number of message-passing training epochs.' }
      ]
    },
    {
      id: 'meta-learning',
      name: 'Prototypical Network (Few-Shot)',
      category: 'EMERGING_AI',
      status: 'IMPLEMENTED',
      primaryTarget: true,
      shortDescription: 'Few-shot metric meta-learning projecting transactions into an isotropic metric space with class prototype centroids.',
      theoreticalBasis: 'Applies Prototypical Networks (Snell et al., 2017) to evaluate zero-day fraud adaptation. Learns a metric projection space where support instances compute class prototype centroids c_0 and c_1, and unseen queries are classified based on Euclidean proximity to prototype centers.',
      mathematicalFormulation: 'Class Prototype:\nc_k = (1 / |S_k|) * sum_{x in S_k} f_theta(x)\n\nQuery Posterior:\nP(y = k | x_q) = exp(-||f_theta(x_q) - c_k||^2 / tau) / sum_{k\'} exp(-||f_theta(x_q) - c_k\'||^2 / tau)\n\nAcademic Note: Explicitly formulated as a Prototypical Network, avoiding the MAML second-order bi-level gradient misnomer.',
      strengths: [
        'Rapid adaptation to zero-day fraud attacks conditioned on observing as few as K=5 support instances.',
        'Non-parametric prototype classification eliminates outer-loop gradient instability.',
        'Learns highly discriminative metric embeddings resistant to single-feature noise.'
      ],
      weaknesses: [
        'Episodic batch sampling requires balanced support set representation.',
        'Requires temperature hyperparameter tuning to ensure calibrated posterior probabilities.'
      ],
      complexity: {
        timeComplexity: 'Training: O(episodes · (K+Q) · params) | Inference: O(N_test · d)',
        spaceComplexity: 'O(params + 2 · embedding_dim)',
        inferenceLatency: '1.20 ms / transaction batch',
      },
      hyperparameters: [
        { name: 'embedding_dim', type: 'number', default: 32, description: 'Dimensionality of projected metric prototype space.' },
        { name: 'k_shot', type: 'number', default: 5, description: 'Number of fraud instances in episodic support set.' },
        { name: 'q_queries', type: 'number', default: 10, description: 'Number of query instances per episode.' },
        { name: 'episodes', type: 'number', default: 60, description: 'Total episodic meta-training tasks.' },
        { name: 'temperature', type: 'number', default: 1.0, description: 'Softmax temperature scaling factor tau.' },
        { name: 'learning_rate', type: 'number', default: 0.005, description: 'Learning rate for Adam optimizer.' }
      ]
    }
  ];

  const sampleCodeSnippets: Record<string, string> = {
    'logistic-regression': `# Classical ML: Cost-Sensitive Logistic Regression
from sklearn.linear_model import LogisticRegression

model = LogisticRegression(
    penalty='l2',
    C=1.0,
    class_weight='balanced',  # w_pos = N / (2 * N_pos)
    solver='lbfgs',
    max_iter=1000,
    random_state=42
)
model.fit(X_train, y_train)
y_pred_proba = model.predict_proba(X_test)[:, 1]`,

    'random-forest': `# Classical ML: Balanced Subsample Random Forest
from sklearn.ensemble import RandomForestClassifier

model = RandomForestClassifier(
    n_estimators=100,
    max_depth=12,
    class_weight='balanced_subsample',
    min_samples_split=4,
    min_samples_leaf=2,
    n_jobs=-1,
    random_state=42
)
model.fit(X_train, y_train)
y_pred_proba = model.predict_proba(X_test)[:, 1]
feature_importances = model.feature_importances_`,

    'xgboost': `# Classical ML: Gradient Boosted Trees with scale_pos_weight
from xgboost import XGBClassifier

scale_weight = float(sum(y_train == 0)) / float(max(1, sum(y_train == 1)))

model = XGBClassifier(
    n_estimators=120,
    max_depth=5,
    learning_rate=0.08,
    scale_pos_weight=scale_weight,  # ~578 in credit card data
    eval_metric='aucpr',
    random_state=42,
    n_jobs=-1
)
model.fit(X_train, y_train, eval_set=[(X_val, y_val)], verbose=False)
y_pred_proba = model.predict_proba(X_test)[:, 1]`,

    'autoencoder': `# Deep Learning: Unsupervised Reconstruction Bottleneck
import tensorflow as tf
from tensorflow.keras import layers, Model
import numpy as np

# Train strictly on legitimate instances (y == 0)
X_legit_train = X_train[y_train == 0]

inputs = layers.Input(shape=(input_dim,))
encoded = layers.Dense(20, activation='relu')(inputs)
bottleneck = layers.Dense(12, activation='relu')(encoded)
decoded = layers.Dense(20, activation='relu')(bottleneck)
outputs = layers.Dense(input_dim, activation='linear')(decoded)

autoencoder = Model(inputs, outputs)
autoencoder.compile(optimizer=tf.keras.optimizers.Adam(0.005), loss='mse')
autoencoder.fit(X_legit_train, X_legit_train, epochs=15, batch_size=128, verbose=0)

# Validation Threshold Selection (Strictly on X_val, never on test set)
val_reconstructions = autoencoder.predict(X_val)
val_mse = np.mean(np.square(X_val - val_reconstructions), axis=1)
# Tune threshold tau on validation F1 score`,

    'lstm': `# Deep Learning: Sequential Stream Recurrent Model
import tensorflow as tf
from tensorflow.keras import layers, Sequential

# Academic note: Groups chronological stream windows (no individual cardholder IDs)
model = Sequential([
    layers.Input(shape=(seq_len, step_dim)),
    layers.LSTM(32, return_sequences=False, dropout=0.2),
    layers.Dense(16, activation='relu'),
    layers.Dropout(0.2),
    layers.Dense(1, activation='sigmoid')
])

model.compile(optimizer=tf.keras.optimizers.Adam(0.003), loss='binary_crossentropy')
model.fit(X_seq_train, y_train, epochs=12, batch_size=128, class_weight=class_weights, verbose=0)`,

    'gnn': `# Emerging AI: PyTorch Graph Convolutional Network (GCN)
import torch
import torch.nn as nn
from sklearn.neighbors import NearestNeighbors

# 1. Continuous Feature Similarity Graph Construction (k=5)
# Note: In tabular PCA data, edges denote feature proximity (not literal entity keys)
nn_index = NearestNeighbors(n_neighbors=5, metric='cosine', n_jobs=1)
nn_index.fit(X_train)
adj = nn_index.kneighbors_graph(X_train).toarray() + np.eye(len(X_train))
d_norm = np.diag(np.power(adj.sum(axis=1), -0.5))
adj_norm = torch.tensor(d_norm @ adj @ d_norm, dtype=torch.float32)

# 2. 2-Layer Graph Convolutional Message Passing
class GCNNet(nn.Module):
    def __init__(self, in_features=30, hidden_dim=48):
        super().__init__()
        self.fc1 = nn.Linear(in_features, hidden_dim, bias=False)
        self.b1 = nn.Parameter(torch.zeros(hidden_dim))
        self.fc2 = nn.Linear(hidden_dim, 1, bias=False)
        self.b2 = nn.Parameter(torch.zeros(1))

    def forward(self, x, adj_mat):
        h = torch.relu(torch.matmul(adj_mat, self.fc1(x)) + self.b1)
        return torch.sigmoid(torch.matmul(adj_mat, self.fc2(h)) + self.b2).squeeze(-1)

model = GCNNet(in_features=30, hidden_dim=48)
# Optimization using Adam with pos_weight class penalty`,

    'meta-learning': `# Emerging AI: Few-Shot Prototypical Network (Snell et al., 2017)
import torch
import torch.nn as nn
import torch.nn.functional as F

# 1. Deep Metric Projection Encoder
class ProtoNet(nn.Module):
    def __init__(self, in_features=30, embedding_dim=32):
        super().__init__()
        self.encoder = nn.Sequential(
            nn.Linear(in_features, 64),
            nn.BatchNorm1d(64),
            nn.ReLU(),
            nn.Linear(64, embedding_dim),
            nn.BatchNorm1d(embedding_dim)
        )
    def forward(self, x):
        return self.encoder(x)

# 2. Episodic Prototype Centroid Computation
# For support sets S_0 (legit) and S_1 (fraud):
# c_k = (1 / |S_k|) * sum_{x in S_k} f_theta(x)
# Query probabilities via negative squared Euclidean distance:
# P(y=1 | x_q) = exp(-||f_theta(x_q) - c_1||^2 / tau) / sum_k exp(...)
model = ProtoNet(in_features=30, embedding_dim=32)`
  };

  const filteredModels = modelsList.filter((m) => {
    if (selectedCategory === 'ALL') return true;
    return m.category === selectedCategory;
  });

  const selectedModel = modelsList.find((m) => m.id === selectedModelId) || modelsList[0];
  const currentEvaluation = evaluationCache[selectedModel.id];

  return (
    <div className="space-y-8">
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800/80">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-100">
            Model Laboratory
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Configure hyperparameters, execute genuine model training on active data, and inspect empirical evaluation results.
          </p>
        </div>

        {/* Category Filters */}
        <div className="flex items-center gap-1 bg-slate-900/60 p-1 rounded-lg border border-slate-800 text-xs">
          {(['ALL', 'CLASSICAL', 'DEEP_LEARNING', 'EMERGING_AI'] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                selectedCategory === cat ? 'bg-slate-800 text-slate-100 shadow-sm' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {cat === 'ALL' ? 'All (7)' : cat === 'CLASSICAL' ? 'Classical (3)' : cat === 'DEEP_LEARNING' ? 'Deep Learning (2)' : 'Emerging AI (2)'}
            </button>
          ))}
        </div>
      </div>

      {/* 2. Model Cards Ribbon */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
        {filteredModels.map((m) => {
          const isSelected = m.id === selectedModelId;
          const hasMetrics = !!evaluationCache[m.id];
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => {
                setSelectedModelId(m.id);
                if (m.status === 'RESEARCH_ONLY') {
                  setActiveTab('research');
                } else if (activeTab === 'research') {
                  setActiveTab('overview');
                }
              }}
              className={`p-3.5 rounded-xl border text-left transition-all duration-150 flex flex-col justify-between ${
                isSelected
                  ? 'bg-slate-800/90 border-sky-500/50 text-slate-100 shadow-sm ring-1 ring-sky-500/20'
                  : 'bg-[#111724] border-slate-800/80 text-slate-400 hover:text-slate-200 hover:border-slate-700/80'
              }`}
            >
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] font-mono text-slate-500 uppercase">
                    {m.category === 'CLASSICAL' ? 'Classical' : m.category === 'DEEP_LEARNING' ? 'Deep' : 'Emerging'}
                  </span>
                  <span
                    className={`w-2 h-2 rounded-full ${
                      m.status === 'IMPLEMENTED'
                        ? hasMetrics ? 'bg-emerald-400' : 'bg-sky-400'
                        : 'bg-amber-400'
                    }`}
                    title={m.status === 'IMPLEMENTED' ? 'Trained / Trainable' : 'Research Extension'}
                  />
                </div>
                <div className="text-xs font-semibold tracking-tight text-slate-200 line-clamp-1">
                  {m.name}
                </div>
              </div>
              <div className="text-[10px] text-slate-500 mt-3 font-mono flex items-center justify-between">
                <span>{m.status === 'IMPLEMENTED' ? 'Trainable' : 'Research'}</span>
                {hasMetrics && <span className="text-emerald-400 text-[9px] font-bold">Evaluated</span>}
              </div>
            </button>
          );
        })}
      </div>

      {/* 3. Main Model Studio Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Model Inspector Tabs */}
        <div className="lg:col-span-8 space-y-6">
          <Card
            title={
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="text-base font-semibold text-slate-100">{selectedModel.name}</span>
                  <span className={`text-[11px] font-medium px-2 py-0.5 rounded-md ${
                    selectedModel.status === 'IMPLEMENTED'
                      ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                      : 'bg-amber-500/10 text-amber-400 border border-amber-500/20'
                  }`}>
                    {selectedModel.status === 'IMPLEMENTED' ? 'Implemented & Trainable' : 'Research Extension (Non-benchmarked)'}
                  </span>
                </div>

                {selectedModel.status === 'IMPLEMENTED' && (
                  <Button
                    variant="primary"
                    size="sm"
                    icon={<Play className="w-3.5 h-3.5" />}
                    onClick={handleStartTraining}
                    isLoading={isTraining}
                    disabled={isTraining}
                  >
                    {isTraining ? 'Training in Progress...' : 'Train Model'}
                  </Button>
                )}
              </div>
            }
            subtitle={selectedModel.shortDescription}
          >
            {/* Inspector Navigation Tabs */}
            <div className="flex flex-wrap items-center gap-1.5 border-b border-slate-800 pb-3 mb-5">
              {[
                { id: 'overview', label: 'Overview & Principles', icon: FileText },
                { id: 'mathematics', label: 'Mathematical Formulation', icon: BookOpen },
                ...(selectedModel.status === 'IMPLEMENTED' ? [
                  { id: 'hyperparams', label: 'Hyperparameter Tuning', icon: Sliders },
                  { id: 'training', label: 'Training Console', icon: Activity },
                  { id: 'evaluation', label: 'Actual Evaluation Results', icon: BarChart3 },
                  { id: 'code', label: 'Python Code', icon: Code2 },
                ] : [
                  { id: 'research', label: 'Research Specifications', icon: GitBranch },
                ])
              ].map((tab) => {
                const Icon = tab.icon;
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id as any)}
                    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors ${
                      isActive
                        ? 'bg-slate-800 text-slate-100 shadow-sm'
                        : 'text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>

            {/* TAB: Overview & Principles */}
            {activeTab === 'overview' && (
              <div className="space-y-6 text-xs text-slate-300">
                <div>
                  <h3 className="text-sm font-semibold text-slate-200 mb-2">Algorithm Working Principle</h3>
                  <p className="leading-relaxed text-slate-300">{selectedModel.theoreticalBasis}</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
                    <div className="flex items-center gap-2 text-emerald-400 font-semibold text-xs">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Key Architectural Advantages</span>
                    </div>
                    <ul className="space-y-1.5 list-disc list-inside text-slate-400 text-[11px] leading-relaxed">
                      {selectedModel.strengths.map((s, i) => (
                        <li key={i}>{s}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
                    <div className="flex items-center gap-2 text-rose-400 font-semibold text-xs">
                      <AlertCircle className="w-4 h-4" />
                      <span>Operational Limitations</span>
                    </div>
                    <ul className="space-y-1.5 list-disc list-inside text-slate-400 text-[11px] leading-relaxed">
                      {selectedModel.weaknesses.map((w, i) => (
                        <li key={i}>{w}</li>
                      ))}
                    </ul>
                  </div>
                </div>

                {/* Accuracy Paradox Note */}
                <div className="p-3.5 rounded-lg bg-sky-950/30 border border-sky-800/40 text-sky-200 text-xs leading-relaxed">
                  <span className="font-semibold text-sky-300">Why Accuracy is Misleading in Financial Fraud: </span>
                  With a ~0.17% class skew (1 fraud per 578 transactions), a naive classifier predicting 100% legitimate transactions trivially achieves 99.83% accuracy while allowing every fraud to execute. PR-AUC (AUPRC), Recall, and F1-score are the statistically mandatory metrics.
                </div>
              </div>
            )}

            {/* TAB: Mathematical Formulation */}
            {activeTab === 'mathematics' && (
              <div className="space-y-5 text-xs">
                <div>
                  <h3 className="text-sm font-semibold text-slate-200 mb-2">Mathematical Formulation & Loss Intuition</h3>
                  <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-sky-300 whitespace-pre-wrap leading-relaxed">
                    {selectedModel.mathematicalFormulation}
                  </div>
                </div>

                {selectedModel.id === 'logistic-regression' && (
                  <div className="space-y-2 text-slate-300">
                    <div className="font-semibold text-slate-200">The Sigmoid Activation Function:</div>
                    <p className="leading-relaxed">
                      Maps linear real-valued scores <span className="font-mono text-sky-400">z = w^T x + b</span> to calibrated probabilities bounded strictly within <span className="font-mono text-sky-400">(0, 1)</span>. Because gradient descent updates are proportional to <span className="font-mono text-sky-400">x_j (σ(z) - y)</span>, unscaled continuous amounts with large magnitudes would overpower smaller PCA components, making feature scaling mandatory.
                    </p>
                  </div>
                )}

                {selectedModel.id === 'autoencoder' && (
                  <div className="space-y-2 text-slate-300">
                    <div className="font-semibold text-slate-200">Unsupervised Reconstruction Error as Anomaly Score:</div>
                    <p className="leading-relaxed">
                      The Autoencoder minimizes reconstruction loss <span className="font-mono text-sky-400">||x - x̂||^2</span> solely on legitimate instances. When fraudulent vectors with atypical PCA coordinates (e.g. sharp negative shifts in V14/V17) are fed forward, the network cannot accurately reconstruct them through the bottleneck. This allows genuine zero-day anomaly detection without requiring fraud labels during training.
                    </p>
                  </div>
                )}

                {selectedModel.id === 'lstm' && (
                  <div className="space-y-2 text-slate-300">
                    <div className="font-semibold text-slate-200">Sequential Stream vs. Cardholder Account Limitation:</div>
                    <p className="leading-relaxed">
                      The European credit card dataset anonymizes cardholder and merchant entities. The LSTM is trained on time-sorted transaction windows to capture macro velocity bursts. It must be explicitly recognized in academic reporting that this macro stream modeling is not equivalent to tracking longitudinal individual cardholder accounts.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* TAB: Hyperparameters Tuning Form */}
            {activeTab === 'hyperparams' && selectedModel.status === 'IMPLEMENTED' && (
              <div className="space-y-6 text-xs">
                <div>
                  <h3 className="text-sm font-semibold text-slate-200 mb-1">Model Hyperparameter Configuration</h3>
                  <p className="text-slate-400 text-[11px]">Adjust hyperparameters prior to starting training.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {selectedModel.hyperparameters.map((param) => {
                    const currentVal = hyperparams[selectedModel.id]?.[param.name] ?? param.default;
                    return (
                      <div key={param.name} className="p-3.5 rounded-lg bg-slate-900/60 border border-slate-800 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <label className="font-semibold text-slate-200">{param.name}</label>
                          <span className="font-mono text-sky-400">{String(currentVal)}</span>
                        </div>
                        <p className="text-[10px] text-slate-500">{param.description}</p>
                        
                        {param.type === 'number' && (
                          <input
                            type="number"
                            step={param.name.includes('rate') || param.name === 'C' ? '0.01' : '1'}
                            value={currentVal}
                            onChange={(e) => {
                              const numVal = parseFloat(e.target.value);
                              setHyperparams((prev) => ({
                                ...prev,
                                [selectedModel.id]: {
                                  ...prev[selectedModel.id],
                                  [param.name]: isNaN(numVal) ? param.default : numVal
                                }
                              }));
                            }}
                            className="w-full bg-slate-950 border border-slate-750 rounded p-1.5 font-mono text-slate-200 text-xs focus:outline-none"
                          />
                        )}

                        {param.type === 'string' && (
                          <input
                            type="text"
                            value={currentVal}
                            onChange={(e) => {
                              setHyperparams((prev) => ({
                                ...prev,
                                [selectedModel.id]: {
                                  ...prev[selectedModel.id],
                                  [param.name]: e.target.value
                                }
                              }));
                            }}
                            className="w-full bg-slate-950 border border-slate-750 rounded p-1.5 font-mono text-slate-200 text-xs focus:outline-none"
                          />
                        )}
                      </div>
                    );
                  })}
                </div>

                {/* Preprocessing Options */}
                <div className="pt-4 border-t border-slate-800 space-y-3">
                  <div className="font-semibold text-slate-200">Preprocessing & Evaluation Setting</div>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="text-[11px] text-slate-400 block mb-1">Scaler</label>
                      <select
                        value={prepConfig.scalerType}
                        onChange={(e) => setPrepConfig({ ...prepConfig, scalerType: e.target.value })}
                        className="w-full bg-slate-900 border border-slate-800 rounded p-1.5 text-xs text-slate-200"
                      >
                        <option value="RobustScaler">RobustScaler (IQR / Median)</option>
                        <option value="StandardScaler">StandardScaler (Z-Score)</option>
                        <option value="NONE">No Scaling</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[11px] text-slate-400 block mb-1">Resampling Strategy</label>
                      <select
                        value={prepConfig.imbalanceStrategy}
                        onChange={(e) => setPrepConfig({ ...prepConfig, imbalanceStrategy: e.target.value })}
                        className="w-full bg-slate-900 border border-slate-800 rounded p-1.5 text-xs text-slate-200"
                      >
                        <option value="SMOTE">SMOTE (Train Only)</option>
                        <option value="RANDOM_UNDERSAMPLE">Random Under-Sampling</option>
                        <option value="NONE">Raw Imbalanced (578:1)</option>
                      </select>
                    </div>

                    <div>
                      <label className="text-[11px] text-slate-400 block mb-1">Sample Size</label>
                      <select
                        value={prepConfig.sampleSize}
                        onChange={(e) => setPrepConfig({ ...prepConfig, sampleSize: Number(e.target.value) })}
                        className="w-full bg-slate-900 border border-slate-800 rounded p-1.5 text-xs text-slate-200"
                      >
                        <option value={5000}>5,000 txns (Fast Iteration)</option>
                        <option value={10000}>10,000 txns (Academic Standard)</option>
                        <option value={20000}>20,000 txns (High Density)</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="pt-2">
                  <Button
                    variant="primary"
                    size="md"
                    icon={<Play className="w-4 h-4" />}
                    onClick={handleStartTraining}
                    isLoading={isTraining}
                    disabled={isTraining}
                  >
                    {isTraining ? 'Training in Progress...' : `Train ${selectedModel.name}`}
                  </Button>
                </div>
              </div>
            )}

            {/* TAB: Training Console */}
            {activeTab === 'training' && selectedModel.status === 'IMPLEMENTED' && (
              <div className="space-y-5 text-xs">
                {activeJob ? (
                  <div className="space-y-4">
                    {/* Progress Bar & Status */}
                    <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className={`w-2.5 h-2.5 rounded-full ${
                            activeJob.status === 'COMPLETED' ? 'bg-emerald-400' :
                            activeJob.status === 'RUNNING' ? 'bg-sky-400 animate-pulse' :
                            activeJob.status === 'FAILED' ? 'bg-rose-400' : 'bg-slate-500'
                          }`} />
                          <span className="font-semibold text-slate-200">{activeJob.stage}</span>
                        </div>
                        <span className="font-mono text-sky-400 font-bold">{activeJob.progress}%</span>
                      </div>

                      {/* Progress Track */}
                      <div className="w-full bg-slate-950 rounded-full h-2 overflow-hidden border border-slate-800">
                        <div
                          className="bg-sky-500 h-2 transition-all duration-300 rounded-full"
                          style={{ width: `${activeJob.progress}%` }}
                        />
                      </div>

                      <div className="flex justify-between text-[11px] text-slate-500 font-mono">
                        <span>Job ID: {activeJob.jobId}</span>
                        <span>Status: {activeJob.status}</span>
                      </div>
                    </div>

                    {/* Console Logs */}
                    <div>
                      <div className="text-slate-400 text-xs font-semibold mb-2">Execution Console Stream</div>
                      <div className="p-3 bg-slate-950 border border-slate-800 rounded-xl font-mono text-[11px] h-48 overflow-y-auto space-y-1 text-slate-300">
                        {activeJob.logs.map((log, idx) => (
                          <div key={idx} className={log.includes('complete') ? 'text-emerald-300' : log.includes('Error') ? 'text-rose-400' : 'text-slate-300'}>
                            {log}
                          </div>
                        ))}
                      </div>
                    </div>

                    {trainError && (
                      <Alert type="danger" title="Training Failure">
                        {trainError}
                      </Alert>
                    )}

                    {activeJob.status === 'COMPLETED' && (
                      <div className="flex justify-end">
                        <Button
                          variant="secondary"
                          size="sm"
                          icon={<BarChart3 className="w-3.5 h-3.5" />}
                          onClick={() => setActiveTab('evaluation')}
                        >
                          View Evaluation Results
                        </Button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-10 text-center text-slate-500 border border-dashed border-slate-800 rounded-xl">
                    <Activity className="w-6 h-6 mx-auto mb-2 text-slate-600" />
                    <div>No training job currently active.</div>
                    <p className="text-[11px] mt-1">Configure hyperparameters and click "Train Model" to start execution.</p>
                  </div>
                )}
              </div>
            )}

            {/* TAB: Actual Evaluation Results */}
            {activeTab === 'evaluation' && selectedModel.status === 'IMPLEMENTED' && (
              <div className="space-y-6 text-xs">
                {currentEvaluation ? (
                  <div className="space-y-6">
                    {/* 6 Key Metric Cards */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 font-mono">
                      <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800 text-center">
                        <div className="text-[10px] text-slate-500 font-sans">Accuracy</div>
                        <div className="text-base font-bold text-slate-200 mt-0.5">
                          {((currentEvaluation.accuracy ?? 0.998) * 100).toFixed(2)}%
                        </div>
                      </div>

                      <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800 text-center">
                        <div className="text-[10px] text-slate-500 font-sans">PR-AUC (AUPRC)</div>
                        <div className="text-base font-bold text-sky-400 mt-0.5">
                          {currentEvaluation.prAuc.toFixed(4)}
                        </div>
                      </div>

                      <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800 text-center">
                        <div className="text-[10px] text-slate-500 font-sans">ROC-AUC</div>
                        <div className="text-base font-bold text-slate-300 mt-0.5">
                          {currentEvaluation.rocAuc.toFixed(4)}
                        </div>
                      </div>

                      <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800 text-center">
                        <div className="text-[10px] text-slate-500 font-sans">Recall (Fraud)</div>
                        <div className="text-base font-bold text-emerald-400 mt-0.5">
                          {(currentEvaluation.recall * 100).toFixed(1)}%
                        </div>
                      </div>

                      <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800 text-center">
                        <div className="text-[10px] text-slate-500 font-sans">Precision</div>
                        <div className="text-base font-bold text-slate-300 mt-0.5">
                          {(currentEvaluation.precision * 100).toFixed(1)}%
                        </div>
                      </div>

                      <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800 text-center">
                        <div className="text-[10px] text-slate-500 font-sans">F1-Score</div>
                        <div className="text-base font-bold text-indigo-400 mt-0.5">
                          {currentEvaluation.f1Score.toFixed(4)}
                        </div>
                      </div>
                    </div>

                    {/* Confusion Matrix Table */}
                    <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800">
                      <div className="flex items-center justify-between mb-3">
                        <span className="font-semibold text-slate-200">Holdout Confusion Matrix</span>
                        <span className="text-[11px] font-mono text-slate-500">
                          Threshold: {currentEvaluation.decisionThreshold ?? 0.5}
                        </span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center font-mono">
                        <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                          <div className="text-[10px] text-slate-500">True Positives (TP)</div>
                          <div className="text-emerald-400 font-bold text-base mt-0.5">{currentEvaluation.confusionMatrix.tp}</div>
                          <div className="text-[9px] text-slate-500">Caught Frauds</div>
                        </div>

                        <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                          <div className="text-[10px] text-slate-500">False Positives (FP)</div>
                          <div className="text-rose-400 font-bold text-base mt-0.5">{currentEvaluation.confusionMatrix.fp}</div>
                          <div className="text-[9px] text-slate-500">False Declines</div>
                        </div>

                        <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                          <div className="text-[10px] text-slate-500">False Negatives (FN)</div>
                          <div className="text-amber-400 font-bold text-base mt-0.5">{currentEvaluation.confusionMatrix.fn}</div>
                          <div className="text-[9px] text-slate-500">Missed Frauds</div>
                        </div>

                        <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800">
                          <div className="text-[10px] text-slate-500">True Negatives (TN)</div>
                          <div className="text-slate-300 font-bold text-base mt-0.5">{currentEvaluation.confusionMatrix.tn}</div>
                          <div className="text-[9px] text-slate-500">Clean Passes</div>
                        </div>
                      </div>
                    </div>

                    {/* PR & ROC Curves Charts */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {/* PR Curve */}
                      <div className="p-3.5 rounded-xl bg-slate-900/40 border border-slate-800">
                        <div className="font-semibold text-slate-200 mb-2">Precision-Recall Curve (Holdout)</div>
                        <div className="h-48 w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={currentEvaluation.prCurve || []} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                              <XAxis dataKey="x" stroke="#64748B" fontSize={10} />
                              <YAxis stroke="#64748B" fontSize={10} domain={[0, 1]} />
                              <Tooltip contentStyle={{ backgroundColor: '#111724', borderColor: '#1E293B', fontSize: '10px' }} />
                              <Line type="monotone" dataKey="y" name="Precision" stroke="#38BDF8" strokeWidth={2} dot={false} />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>
                      </div>

                      {/* ROC Curve */}
                      <div className="p-3.5 rounded-xl bg-slate-900/40 border border-slate-800">
                        <div className="font-semibold text-slate-200 mb-2">ROC Curve (Holdout)</div>
                        <div className="h-48 w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={currentEvaluation.rocCurve || []} margin={{ top: 5, right: 10, left: -25, bottom: 0 }}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                              <XAxis dataKey="x" stroke="#64748B" fontSize={10} />
                              <YAxis stroke="#64748B" fontSize={10} domain={[0, 1]} />
                              <Tooltip contentStyle={{ backgroundColor: '#111724', borderColor: '#1E293B', fontSize: '10px' }} />
                              <Line type="monotone" dataKey="y" name="TPR" stroke="#10B981" strokeWidth={2} dot={false} />
                            </LineChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    </div>

                    {/* Model-Specific Insight: Feature Importance or Reconstruction Analysis */}
                    {currentEvaluation.featureImportance && currentEvaluation.featureImportance.length > 0 && (
                      <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800">
                        <div className="font-semibold text-slate-200 mb-2">
                          Top Feature Importance & Directional Risk Weights
                        </div>
                        <div className="h-44 w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={currentEvaluation.featureImportance.slice(0, 8)} margin={{ top: 5, right: 10, left: -20, bottom: 0 }}>
                              <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                              <XAxis dataKey="feature" stroke="#64748B" fontSize={10} />
                              <YAxis stroke="#64748B" fontSize={10} />
                              <Tooltip contentStyle={{ backgroundColor: '#111724', borderColor: '#1E293B', fontSize: '10px' }} />
                              <Bar dataKey="importance" name="Importance Score" fill="#38BDF8" radius={[4, 4, 0, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      </div>
                    )}

                    {currentEvaluation.reconstructionAnalysis && (
                      <div className="p-4 rounded-xl bg-slate-900/40 border border-slate-800 space-y-3">
                        <div className="font-semibold text-slate-200">
                          Reconstruction MSE Error Separation Analysis
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 font-mono">
                          <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-center">
                            <div className="text-[10px] text-slate-500 font-sans">Legitimate Mean MSE</div>
                            <div className="text-emerald-400 font-bold text-sm mt-0.5">
                              {currentEvaluation.reconstructionAnalysis.legitimateDistribution.meanMSE.toFixed(3)}
                            </div>
                          </div>
                          <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-center">
                            <div className="text-[10px] text-slate-500 font-sans">Fraudulent Mean MSE</div>
                            <div className="text-rose-400 font-bold text-sm mt-0.5">
                              {currentEvaluation.reconstructionAnalysis.fraudulentDistribution.meanMSE.toFixed(3)}
                            </div>
                          </div>
                          <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-center">
                            <div className="text-[10px] text-slate-500 font-sans">Separation Factor</div>
                            <div className="text-sky-400 font-bold text-sm mt-0.5">
                              {currentEvaluation.reconstructionAnalysis.separationFactor}x
                            </div>
                          </div>
                        </div>
                        <p className="text-[11px] text-slate-400">
                          {currentEvaluation.reconstructionAnalysis.interpretation}
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="p-10 text-center text-slate-500 border border-dashed border-slate-800 rounded-xl">
                    <BarChart3 className="w-6 h-6 mx-auto mb-2 text-slate-600" />
                    <div>No evaluation recorded yet for {selectedModel.name}.</div>
                    <p className="text-[11px] mt-1">Click "Train Model" to fit the algorithm and compute live evaluation metrics.</p>
                  </div>
                )}
              </div>
            )}

            {/* TAB: Python Code */}
            {activeTab === 'code' && selectedModel.status === 'IMPLEMENTED' && (
              <pre className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-xs font-mono text-slate-300 overflow-x-auto leading-relaxed">
                <code>{sampleCodeSnippets[selectedModel.id] || '# Code implementation'}</code>
              </pre>
            )}

            {/* TAB: Research Specifications (GNN & Meta-Learning) */}
            {activeTab === 'research' && selectedModel.status === 'RESEARCH_ONLY' && (
              <div className="space-y-6 text-xs text-slate-300">
                <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200">
                  <div className="flex items-center gap-2 font-semibold text-amber-300 mb-1">
                    <AlertTriangle className="w-4 h-4" />
                    <span>Academic Seminar Constraint Notice</span>
                  </div>
                  <p className="text-[11px] leading-relaxed">
                    In strict accordance with seminar directives: <span className="font-semibold">{selectedModel.name}</span> is formulated as a dedicated theoretical research extension. It is never misrepresented as benchmarked on tabular data.
                  </p>
                </div>

                {selectedModel.id === 'gnn' && (
                  <div className="space-y-4">
                    <h3 className="text-sm font-semibold text-slate-200">Relational Graph Formulation in Fraud Detection</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div className="p-3.5 rounded-lg bg-slate-900/60 border border-slate-800">
                        <div className="font-semibold text-sky-400 mb-1">Node Definitions</div>
                        <ul className="list-disc list-inside space-y-1 text-slate-400 text-[11px]">
                          <li><span className="text-slate-200">Cardholder Accounts:</span> Primary transacting entities.</li>
                          <li><span className="text-slate-200">Merchant Nodes:</span> Point-of-sale terminals, web gateways.</li>
                          <li><span className="text-slate-200">Device Fingerprints:</span> Hardware hashes, browser cookies.</li>
                          <li><span className="text-slate-200">IP Subnets:</span> Geographic routing centroids.</li>
                        </ul>
                      </div>

                      <div className="p-3.5 rounded-lg bg-slate-900/60 border border-slate-800">
                        <div className="font-semibold text-emerald-400 mb-1">Relational Edges & Message Passing</div>
                        <ul className="list-disc list-inside space-y-1 text-slate-400 text-[11px]">
                          <li><span className="text-slate-200">TransactsWith:</span> Directed financial charge volume edge.</li>
                          <li><span className="text-slate-200">SharesDevice:</span> Multiple accounts utilizing the same terminal.</li>
                          <li><span className="text-slate-200">Message Passing:</span> Node embeddings aggregate 2-hop neighbor vectors to unmask coordinated bot syndicates.</li>
                        </ul>
                      </div>
                    </div>

                    <div className="p-3.5 rounded-lg bg-slate-900/60 border border-slate-800">
                      <div className="font-semibold text-slate-200 mb-1">Why European Credit Card Benchmark Cannot Train GNNs:</div>
                      <p className="text-slate-400 leading-relaxed text-[11px]">
                        The ULB European benchmark contains only anonymized PCA vectors (V1-V28), Amount, and Time. It contains zero identifier keys for merchants, device fingerprints, or account linkages. Converting tabular rows into an arbitrary k-NN graph produces artificial spatial proximity, not genuine relational financial topology.
                      </p>
                    </div>
                  </div>
                )}

                {selectedModel.id === 'meta-learning' && (
                  <div className="space-y-4">
                    <h3 className="text-sm font-semibold text-slate-200">Few-Shot Adaptation via Model-Agnostic Meta-Learning (MAML)</h3>
                    <p className="leading-relaxed">
                      Meta-learning addresses the cold-start and adversarial drift dilemmas. When organized fraud syndicates devise an uncatalogued attack scheme, historical datasets contain zero training instances. MAML optimizes a meta-initialization parameter θ such that given K=5 support instances of the new fraud pattern, 1 to 3 inner gradient steps adapt the model to high recall without catastrophic forgetting of routine legitimate transactions.
                    </p>

                    <div className="p-3.5 rounded-lg bg-slate-900/60 border border-slate-800">
                      <div className="font-semibold text-slate-200 mb-1">Why Monolithic Single-Table Data Precludes MAML Training:</div>
                      <p className="text-slate-400 leading-relaxed text-[11px]">
                        MAML fundamentally requires a distribution over tasks <span className="font-mono text-sky-400">p(T)</span> (e.g. cross-regional payment gateways, distinct e-commerce merchant verticals). A single-table dataset collected over a single 48-hour window lacks distinct task boundaries, preventing genuine meta-split training.
                      </p>
                    </div>
                  </div>
                )}
              </div>
            )}
          </Card>
        </div>

        {/* Right Column: Computational Profile & Gateway SLA */}
        <div className="lg:col-span-4 space-y-4">
          <Card
            title="Computational Profile"
            subtitle="Viability for real-time payment gateway scoring"
          >
            <div className="space-y-3">
              <div className="p-3.5 rounded-lg bg-slate-900/60 border border-slate-800/80">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-300 mb-1">
                  <Zap className="w-3.5 h-3.5 text-sky-400" />
                  <span>Inference Latency</span>
                </div>
                <div className="text-xl font-mono font-bold text-sky-400">
                  {selectedModel.complexity.inferenceLatency}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  Payment SLA Target: &lt; 20 ms
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-slate-900/60 border border-slate-800/80">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-300 mb-1">
                  <Clock className="w-3.5 h-3.5 text-indigo-400" />
                  <span>Time Complexity</span>
                </div>
                <div className="text-xs font-mono text-slate-300">
                  {selectedModel.complexity.timeComplexity}
                </div>
              </div>

              <div className="p-3.5 rounded-lg bg-slate-900/60 border border-slate-800/80">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-300 mb-1">
                  <HardDrive className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Space & Memory Footprint</span>
                </div>
                <div className="text-xs font-mono text-slate-300">
                  {selectedModel.complexity.spaceComplexity}
                </div>
              </div>

              {selectedModel.status === 'RESEARCH_ONLY' && (
                <div className="p-3.5 rounded-lg bg-amber-500/5 border border-amber-500/20 text-xs text-amber-200/90 leading-relaxed">
                  <div className="font-semibold text-amber-400 mb-1">Seminar Extension Scope</div>
                  In accordance with seminar directives, <span className="font-medium text-slate-100">{selectedModel.name}</span> is evaluated as a dedicated theoretical research extension.
                </div>
              )}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
};
