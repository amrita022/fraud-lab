import {
  DatasetSummary,
  DataQualityReport,
  DetailedFeatureStat,
  AmountDistribution,
  PaginatedTransactions,
  TransactionDetail,
  PreprocessingStrategies,
  PreprocessingConfig,
  PreprocessingResult,
  ExperimentRun,
  FraudInferenceResult,
  ImbalanceStrategy,
  SingleTransactionInput,
  ModelMetrics,
  TrainingJobStatus
} from '../types';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

export interface HealthCheckResponse {
  status: string;
  version: string;
  algorithmsLoaded: number;
  environment: string;
}

export const api = {
  async getHealth(): Promise<HealthCheckResponse> {
    const res = await fetch(`${API_BASE}/health`);
    if (!res.ok) throw new Error(`Health check failed: ${res.statusText}`);
    return res.json();
  },

  async getDatasetSummary(): Promise<DatasetSummary> {
    const res = await fetch(`${API_BASE}/dataset/summary`);
    if (!res.ok) throw new Error(`Failed to load dataset summary: ${res.statusText}`);
    return res.json();
  },

  async uploadDatasetCsv(file: File): Promise<{ success: boolean; message: string; validation: any; summary: DatasetSummary }> {
    const formData = new FormData();
    formData.append('file', file);
    const res = await fetch(`${API_BASE}/dataset/upload`, {
      method: 'POST',
      body: formData,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: res.statusText }));
      const msg = typeof err.detail === 'object' ? err.detail.message || JSON.stringify(err.detail) : err.detail;
      throw new Error(msg || 'Upload failed');
    }
    return res.json();
  },

  async loadDatasetFromPath(filePath: string): Promise<{ success: boolean; message: string; validation: any; summary: DatasetSummary }> {
    const res = await fetch(`${API_BASE}/dataset/load-path`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ filePath }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: res.statusText }));
      const msg = typeof err.detail === 'object' ? err.detail.message || JSON.stringify(err.detail) : err.detail;
      throw new Error(msg || 'Load from path failed');
    }
    return res.json();
  },

  async getDataQualityReport(): Promise<DataQualityReport> {
    const res = await fetch(`${API_BASE}/dataset/quality`);
    if (!res.ok) throw new Error(`Failed to load data quality report: ${res.statusText}`);
    return res.json();
  },

  async getFeatureStatistics(): Promise<DetailedFeatureStat[]> {
    const res = await fetch(`${API_BASE}/dataset/statistics`);
    if (!res.ok) throw new Error(`Failed to load feature statistics: ${res.statusText}`);
    return res.json();
  },

  async getAmountDistribution(): Promise<AmountDistribution> {
    const res = await fetch(`${API_BASE}/dataset/distribution/amount`);
    if (!res.ok) throw new Error(`Failed to load amount distribution: ${res.statusText}`);
    return res.json();
  },

  async previewTransactions(params: {
    page?: number;
    pageSize?: number;
    search?: string;
    classFilter?: string;
    minAmount?: number;
    maxAmount?: number;
    sortBy?: string;
    sortOrder?: 'asc' | 'desc';
  }): Promise<PaginatedTransactions> {
    const query = new URLSearchParams();
    if (params.page) query.set('page', String(params.page));
    if (params.pageSize) query.set('page_size', String(params.pageSize));
    if (params.search) query.set('search', params.search);
    if (params.classFilter) query.set('class_filter', params.classFilter);
    if (params.minAmount !== undefined && params.minAmount !== null) query.set('min_amount', String(params.minAmount));
    if (params.maxAmount !== undefined && params.maxAmount !== null) query.set('max_amount', String(params.maxAmount));
    if (params.sortBy) query.set('sort_by', params.sortBy);
    if (params.sortOrder) query.set('sort_order', params.sortOrder);

    const res = await fetch(`${API_BASE}/dataset/preview?${query.toString()}`);
    if (!res.ok) throw new Error(`Failed to load transactions preview: ${res.statusText}`);
    return res.json();
  },

  async getSingleRecord(recordId: number): Promise<TransactionDetail> {
    const res = await fetch(`${API_BASE}/dataset/record/${recordId}`);
    if (!res.ok) throw new Error(`Failed to load record #${recordId}: ${res.statusText}`);
    return res.json();
  },

  async getPreprocessingStrategies(): Promise<PreprocessingStrategies> {
    const res = await fetch(`${API_BASE}/preprocessing/strategies`);
    if (!res.ok) throw new Error(`Failed to load preprocessing strategies: ${res.statusText}`);
    return res.json();
  },

  async runPreprocessing(config: PreprocessingConfig): Promise<PreprocessingResult> {
    const res = await fetch(`${API_BASE}/preprocessing/run`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(config),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: res.statusText }));
      throw new Error(err.detail || 'Preprocessing execution failed');
    }
    return res.json();
  },

  async getLatestPreprocessing(): Promise<PreprocessingResult> {
    const res = await fetch(`${API_BASE}/preprocessing/latest`);
    if (!res.ok) throw new Error(`Failed to load latest preprocessing: ${res.statusText}`);
    return res.json();
  },

  async getDatasetFeatures(): Promise<{ features: string[]; keyFeatures: string[] }> {
    const res = await fetch(`${API_BASE}/dataset/features`);
    if (!res.ok) throw new Error(`Failed to load features: ${res.statusText}`);
    return res.json();
  },

  async getModelsCatalog(): Promise<any[]> {
    const res = await fetch(`${API_BASE}/models/catalog`);
    if (!res.ok) throw new Error(`Failed to load model catalog: ${res.statusText}`);
    return res.json();
  },

  async getExperiments(): Promise<ExperimentRun[]> {
    const res = await fetch(`${API_BASE}/experiments`);
    if (!res.ok) throw new Error(`Failed to fetch experiments: ${res.statusText}`);
    return res.json();
  },

  async runExperiment(params: {
    modelIds: string[];
    imbalanceStrategy: ImbalanceStrategy;
    scalerType?: string;
    scalingTarget?: string;
    splitStrategy?: string;
    testSize: number;
    sampleSize?: number;
    randomSeed?: number;
  }): Promise<ExperimentRun> {
    const res = await fetch(`${API_BASE}/experiments/run`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: res.statusText }));
      throw new Error(err.detail || `Experiment failed with status ${res.status}`);
    }
    return res.json();
  },

  async getComparativeAnalysis(runId?: string): Promise<any> {
    const url = runId ? `${API_BASE}/comparison/matrix?run_id=${encodeURIComponent(runId)}` : `${API_BASE}/comparison/matrix`;
    const res = await fetch(url);
    if (!res.ok) throw new Error(`Failed to fetch comparison matrix: ${res.statusText}`);
    return res.json();
  },

  async trainModel(modelId: string, params: {
    hyperparameters?: Record<string, any>;
    imbalanceStrategy?: string;
    scalerType?: string;
    scalingTarget?: string;
    splitStrategy?: string;
    sampleSize?: number;
    randomSeed?: number;
  } = {}): Promise<TrainingJobStatus> {
    const res = await fetch(`${API_BASE}/models/${modelId}/train`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(params),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: res.statusText }));
      throw new Error(err.detail || `Model training failed with status ${res.status}`);
    }
    return res.json();
  },

  async getJobStatus(jobId: string): Promise<TrainingJobStatus> {
    const res = await fetch(`${API_BASE}/models/jobs/${jobId}`);
    if (!res.ok) throw new Error(`Failed to load job status for ${jobId}: ${res.statusText}`);
    return res.json();
  },

  async getLatestEvaluation(modelId: string): Promise<ModelMetrics> {
    const res = await fetch(`${API_BASE}/models/${modelId}/latest-evaluation`);
    if (!res.ok) throw new Error(`Failed to load latest evaluation for ${modelId}: ${res.statusText}`);
    return res.json();
  },

  async listTrainingJobs(): Promise<TrainingJobStatus[]> {
    const res = await fetch(`${API_BASE}/models/jobs`);
    if (!res.ok) throw new Error(`Failed to load training jobs: ${res.statusText}`);
    return res.json();
  },

  async scoreTransaction(payload: {
    modelId: string;
    features: SingleTransactionInput;
  }): Promise<FraudInferenceResult> {
    const res = await fetch(`${API_BASE}/inference/score`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: res.statusText }));
      throw new Error(err.detail || `Inference failed with status ${res.status}`);
    }
    return res.json();
  },

  async getPresetTransactions(): Promise<Array<{ id: string; name: string; description: string; expected: string; data: SingleTransactionInput }>> {
    const res = await fetch(`${API_BASE}/inference/presets`);
    if (!res.ok) throw new Error(`Failed to fetch presets: ${res.statusText}`);
    return res.json();
  },

  async getSampleTestBatch(n: number = 50): Promise<{ rowCount: number; csvContent: string; records: any[] }> {
    const res = await fetch(`${API_BASE}/inference/sample-batch?n=${n}`);
    if (!res.ok) throw new Error(`Failed to load sample test batch: ${res.statusText}`);
    return res.json();
  },

  async batchPredictCsv(file: File, modelId: string = 'xgboost', threshold?: number): Promise<any> {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('modelId', modelId);
    if (threshold !== undefined && threshold !== null) {
      formData.append('threshold', String(threshold));
    }
    const res = await fetch(`${API_BASE}/inference/batch`, {
      method: 'POST',
      body: formData,
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: res.statusText }));
      throw new Error(err.detail || 'Batch CSV scoring failed');
    }
    return res.json();
  },

  async batchPredictJson(records: any[], modelId: string = 'xgboost', threshold?: number): Promise<any> {
    const res = await fetch(`${API_BASE}/inference/batch-json`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ records, modelId, threshold }),
    });
    if (!res.ok) {
      const err = await res.json().catch(() => ({ detail: res.statusText }));
      throw new Error(err.detail || 'Batch scoring failed');
    }
    return res.json();
  }
};
