export type AlgorithmCategory = 'CLASSICAL' | 'DEEP_LEARNING' | 'EMERGING_AI';

export type AlgorithmStatus = 'IMPLEMENTED' | 'RESEARCH_ONLY';

export type ImbalanceStrategy = 'NONE' | 'SMOTE' | 'RANDOM_UNDERSAMPLE';

export interface AlgorithmInfo {
  id: string;
  name: string;
  category: AlgorithmCategory;
  status: AlgorithmStatus;
  primaryTarget: boolean;
  shortDescription: string;
  theoreticalBasis: string;
  mathematicalFormulation: string;
  strengths: string[];
  weaknesses: string[];
  complexity: {
    timeComplexity: string;
    spaceComplexity: string;
    inferenceLatency: string;
  };
  hyperparameters: Array<{
    name: string;
    type: 'number' | 'string' | 'boolean';
    default: any;
    description: string;
  }>;
}

export interface FeatureSummary {
  name: string;
  mean: number;
  std: number;
  min: number;
  max: number;
  skewness: number;
  fraudCorrelation: number;
}

export interface DatasetSummary {
  name: string;
  sourceType?: string;
  filePath?: string | null;
  loadedAt?: string;
  fileSizeMb?: number;
  totalSamples: number;
  legitimateCount: number;
  fraudulentCount: number;
  fraudPercentage: number;
  featureCount: number;
  features: string[];
  classImbalanceRatio: string;
  sampleDistribution?: {
    legitimate: number;
    fraudulent: number;
  };
  featuresSummary?: FeatureSummary[];
  memoryUsageMb?: number;
}

export interface DataQualityReport {
  totalRows: number;
  missingValues: {
    totalMissingCells: number;
    hasMissingValues: boolean;
    columnsWithMissing: Array<{
      column: string;
      missingCount: number;
      missingPercentage: number;
    }>;
  };
  duplicates: {
    totalDuplicateRows: number;
    exactDuplicatesToDrop: number;
    duplicatePercentage: number;
    legitimateDuplicates: number;
    fraudulentDuplicates: number;
    sampleDuplicateIndices: number[];
    recommendation: string;
  };
}

export interface DetailedFeatureStat {
  name: string;
  count: number;
  mean: number;
  std: number;
  min: number;
  p25: number;
  median: number;
  p75: number;
  max: number;
  skewness: number;
  kurtosis: number;
  fraudCorrelation: number;
  isPCA: boolean;
  isTarget: boolean;
}

export interface AmountDistribution {
  overall: {
    mean: number;
    std: number;
    min: number;
    max: number;
    median: number;
    percentiles: Record<string, number>;
  };
  byClass: {
    legitimate: {
      count: number;
      mean: number;
      median: number;
      std: number;
      min: number;
      max: number;
    };
    fraudulent: {
      count: number;
      mean: number;
      median: number;
      std: number;
      min: number;
      max: number;
    };
  };
  linearHistogram: Array<{
    range: string;
    count: number;
    percentage: number;
  }>;
  logScaleHistogram: Array<{
    range: string;
    count: number;
    percentage: number;
  }>;
  researchInsight: string;
}

export interface TransactionRecord {
  id: number;
  Time: number;
  Amount: number;
  Class: number;
  [key: string]: number;
}

export interface PaginatedTransactions {
  records: TransactionRecord[];
  totalRecords: number;
  totalPages: number;
  currentPage: number;
  pageSize: number;
  filters: {
    classFilter: string;
    minAmount?: number | null;
    maxAmount?: number | null;
    search?: string | null;
    sortBy: string;
    sortOrder: string;
  };
}

export interface TransactionDetail {
  id: number;
  timeSeconds: number;
  timeHours: number;
  amount: number;
  class: number;
  isFraud: boolean;
  features: Record<string, number>;
  notableDeviations: Array<{
    feature: string;
    value: number;
    significance: string;
  }>;
  metadata: {
    amountTier: string;
    pcaMagnitude: number;
  };
}

export interface PreprocessingStrategies {
  scalers: Array<{
    id: string;
    name: string;
    recommended: boolean;
    description: string;
  }>;
  scalingTargets: Array<{
    id: string;
    name: string;
    recommended: boolean;
    description: string;
  }>;
  splitStrategies: Array<{
    id: string;
    name: string;
    recommended: boolean;
    description: string;
    advantages: string;
    limitations: string;
  }>;
  resamplingStrategies: Array<{
    id: string;
    name: string;
    description: string;
  }>;
}

export interface PreprocessingConfig {
  scalerType: string;
  scalingTarget: string;
  splitStrategy: string;
  trainRatio: number;
  valRatio: number;
  testRatio: number;
  imbalanceStrategy: string;
  handleDuplicates: string;
  handleMissing: string;
  randomSeed: number;
}

export interface SplitMetrics {
  total: number;
  legit: number;
  fraud: number;
  fraudRate: number;
}

export interface LeakageAuditCheck {
  rule: string;
  passed: boolean;
  detail: string;
}

export interface PreprocessingResult {
  pipelineId: string;
  timestamp: string;
  executionDurationSec: number;
  configuration: PreprocessingConfig;
  dataSanitization: {
    rawShape: number[];
    cleanedShape: number[];
    droppedDuplicates: number;
    handledMissingValues: number;
  };
  splits: {
    beforeResampling: {
      train: SplitMetrics;
      validation: SplitMetrics;
      test: SplitMetrics;
    };
    afterResampling: {
      train: SplitMetrics;
      validation: SplitMetrics;
      test: SplitMetrics;
    };
  };
  resamplingSummary: string;
  leakageAudit: {
    allPassed: boolean;
    checks: LeakageAuditCheck[];
  };
  featureColumns: string[];
  scaledFeaturesCount: number;
}

export interface ConfusionMatrix {
  tp: number;
  fp: number;
  tn: number;
  fn: number;
}

export interface CurvePoint {
  x: number;
  y: number;
}

export interface ModelMetrics {
  modelId: string;
  modelName: string;
  category?: string;
  accuracy?: number;
  precision: number;
  recall: number;
  f1Score: number;
  rocAuc: number;
  prAuc: number;
  balancedAccuracy: number;
  decisionThreshold?: number;
  trainingTimeSec: number;
  inferenceLatencyMs: number;
  confusionMatrix: ConfusionMatrix;
  rocCurve?: CurvePoint[];
  prCurve?: CurvePoint[];
  accuracyExplanation?: string;
  featureImportance?: Array<{
    feature: string;
    importance: number;
    percentage?: number;
    rawCoefficient?: number;
    oddsRatio?: number;
    direction?: string;
    metric?: string;
  }>;
  reconstructionAnalysis?: {
    threshold: number;
    legitimateDistribution: {
      count: number;
      meanMSE: number;
      medianMSE: number;
      p95MSE: number;
      maxMSE: number;
    };
    fraudulentDistribution: {
      count: number;
      meanMSE: number;
      medianMSE: number;
      p95MSE: number;
      maxMSE: number;
    };
    separationFactor: number;
    interpretation: string;
  };
  hyperparameters?: Record<string, any>;
}

export interface TrainingJobStatus {
  jobId: string;
  modelId: string;
  status: 'QUEUED' | 'RUNNING' | 'COMPLETED' | 'FAILED';
  progress: number;
  stage: string;
  startTime?: string;
  endTime?: string;
  logs: string[];
  config?: {
    hyperparameters: Record<string, any>;
    scalerType: string;
    scalingTarget: string;
    splitStrategy: string;
    imbalanceStrategy: string;
    sampleSize?: number;
    randomSeed: number;
  };
  metrics?: ModelMetrics;
  featureImportance?: Array<{
    feature: string;
    importance: number;
    percentage?: number;
    rawCoefficient?: number;
    oddsRatio?: number;
    direction?: string;
    metric?: string;
  }>;
  error?: string | null;
}

export interface ExperimentRun {
  id: string;
  timestamp: string;
  datasetName: string;
  testSize: number;
  imbalanceStrategy: ImbalanceStrategy;
  scalerType?: string;
  splitStrategy?: string;
  totalSamples: number;
  modelsEvaluated: string[];
  results: Record<string, ModelMetrics>;
  preprocessingSummary?: string;
  leakageAudit?: {
    allPassed: boolean;
    checks: LeakageAuditCheck[];
  };
  notes?: string;
}

export interface ComparisonModelRow {
  modelId: string;
  model: string;
  category: string;
  prAuc: number;
  rocAuc: number;
  f1Score: number;
  precision: number;
  recall: number;
  latencyMs: number;
  trainTimeSec: number;
  interpretability: number;
  zeroDay: number;
  color: string;
  confusionMatrix?: ConfusionMatrix;
  rank?: number;
  isTiedTop?: boolean;
}

export interface ComparisonMatrixResponse {
  runs: Array<{
    id: string;
    timestamp: string;
    datasetName: string;
    imbalanceStrategy: string;
    totalSamples: number;
    modelsCount: number;
  }>;
  selectedRun: {
    id: string;
    timestamp: string;
    datasetName: string;
    imbalanceStrategy: string;
    totalSamples: number;
    scalerType: string;
    splitStrategy: string;
  };
  modelsTable: ComparisonModelRow[];
  prCurveData: Array<Record<string, number>>;
  rocCurveData: Array<Record<string, number>>;
  radarData: Array<{ attribute: string; [key: string]: any }>;
  benchmarkSummary: {
    topPrAucModel: string;
    topModelName?: string;
    topPrAuc?: number;
    topF1Score?: number;
    isTie?: boolean;
    tiedModels?: string[];
    fastestModel: string;
    bestZeroDayModel: string;
  };
}

export interface SingleTransactionInput {
  Time: number;
  Amount: number;
  V1: number;
  V2: number;
  V3: number;
  V4: number;
  V7: number;
  V10: number;
  V11: number;
  V12: number;
  V14: number;
  V17: number;
  [key: string]: number;
}

export interface FeatureAttribution {
  feature: string;
  value: number;
  riskWeight: number;
  impactDescription: string;
}

export interface FraudInferenceResult {
  modelId: string;
  modelName: string;
  fraudProbability: number;
  isFraud: boolean;
  riskTier: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  anomalyScore?: number;
  reconstructionError?: number;
  anomalyThreshold?: number;
  decisionExplanation: string;
  topAttributions: FeatureAttribution[];
}

export interface BatchPredictionItem {
  index: number;
  time: number;
  amount: number;
  fraudProbability: number;
  isFraud: boolean;
  riskTier: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  actualClass?: number | null;
  topRiskFeature?: string;
}

export interface BatchPredictionSummary {
  totalTransactions: number;
  flaggedCount: number;
  legitimateCount: number;
  flaggedPercentage: number;
  meanFraudProbability: number;
  modelUsed: string;
  modelName: string;
  decisionThreshold: number;
  executionTimeMs: number;
  riskTierBreakdown: {
    low: number;
    medium: number;
    high: number;
    critical: number;
  };
}

export interface BatchPredictionResponse {
  summary: BatchPredictionSummary;
  results: BatchPredictionItem[];
  csvExportContent?: string;
}

export interface SampleTestBatchResponse {
  rowCount: number;
  csvContent: string;
  records: Array<Record<string, any>>;
}
