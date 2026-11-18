import React, { useState } from 'react';
import {
  ShieldAlert,
  ShieldCheck,
  Zap,
  Sliders,
  RotateCcw,
  Upload,
  FileText,
  Download,
  Search,
  Filter,
  AlertTriangle,
  Layers,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Info,
  CheckCircle2,
  Clock,
  ArrowUpDown
} from 'lucide-react';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { api } from '../services/api';
import {
  FraudInferenceResult,
  SingleTransactionInput,
  BatchPredictionResponse,
  BatchPredictionItem
} from '../types';

export const FraudDetection: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'single' | 'batch'>('single');
  const [selectedModel, setSelectedModel] = useState<string>('xgboost');

  // Single transaction simulation state
  const [transactionData, setTransactionData] = useState<SingleTransactionInput>({
    Time: 406.0,
    Amount: 145.20,
    V1: -2.31,
    V2: 1.95,
    V3: -1.60,
    V4: 3.99,
    V7: -2.53,
    V10: -2.77,
    V11: 3.20,
    V12: -2.89,
    V14: -4.28,
    V17: -2.83,
  });

  const [inferenceResult, setInferenceResult] = useState<FraudInferenceResult | null>(null);
  const [isScoring, setIsScoring] = useState<boolean>(false);

  // Batch prediction state
  const [batchFile, setBatchFile] = useState<File | null>(null);
  const [batchThreshold, setBatchThreshold] = useState<number>(0.5);
  const [isBatchRunning, setIsBatchRunning] = useState<boolean>(false);
  const [batchResponse, setBatchResponse] = useState<BatchPredictionResponse | null>(null);
  const [batchError, setBatchError] = useState<string | null>(null);
  const [batchTierFilter, setBatchTierFilter] = useState<string>('ALL');
  const [batchSearch, setBatchSearch] = useState<string>('');
  const [batchPage, setBatchPage] = useState<number>(1);
  const [batchPageSize] = useState<number>(15);

  const presets = [
    {
      id: 'legit-routine',
      name: 'Routine Grocery Transaction',
      description: 'Standard domestic card swipe ($28.50) with normal PCA parameters.',
      expected: 'Legitimate (Low Risk)',
      data: {
        Time: 820.0,
        Amount: 28.50,
        V1: -0.25,
        V2: 0.12,
        V3: 0.85,
        V4: -0.42,
        V7: 0.18,
        V10: 0.05,
        V11: -0.15,
        V12: 0.22,
        V14: 0.15,
        V17: 0.08,
      },
    },
    {
      id: 'fraud-severe',
      name: 'Compromised Card Syndicate',
      description: 'Severe negative V14/V17 anomaly with elevated V4 indicating rapid unauthorized transfer.',
      expected: 'Fraudulent (Critical Risk)',
      data: {
        Time: 406.0,
        Amount: 382.40,
        V1: -3.04,
        V2: 2.50,
        V3: -3.37,
        V4: 4.25,
        V7: -2.53,
        V10: -4.78,
        V11: 3.80,
        V12: -4.50,
        V14: -6.40,
        V17: -5.10,
      },
    },
    {
      id: 'high-value-benign',
      name: 'High-Value Electronics Purchase',
      description: 'Large monetary amount ($1,850.00) but standard benign PCA feature manifold.',
      expected: 'Legitimate (High Amount)',
      data: {
        Time: 1240.0,
        Amount: 1850.00,
        V1: 0.10,
        V2: -0.15,
        V3: 0.40,
        V4: 0.20,
        V7: 0.25,
        V10: 0.10,
        V11: 0.05,
        V12: 0.15,
        V14: 0.02,
        V17: -0.10,
      },
    },
    {
      id: 'subtle-drift',
      name: 'Micro-Probing Authorization Test',
      description: 'Small amount ($2.10) with borderline anomalous PCA drift matching card-testing bot patterns.',
      expected: 'Borderline Suspicious',
      data: {
        Time: 2300.0,
        Amount: 2.10,
        V1: -1.15,
        V2: 1.05,
        V3: -1.20,
        V4: 2.10,
        V7: -1.45,
        V10: -1.95,
        V11: 1.85,
        V12: -1.80,
        V14: -2.55,
        V17: -1.90,
      },
    },
  ];

  const handleApplyPreset = (preset: (typeof presets)[0]) => {
    setTransactionData(preset.data);
    setInferenceResult(null);
  };

  const handleRunInference = async () => {
    setIsScoring(true);
    try {
      const res = await api.scoreTransaction({
        modelId: selectedModel,
        features: transactionData,
      });
      setInferenceResult(res);
    } catch (err: any) {
      console.error('Inference error:', err);
    } finally {
      setIsScoring(false);
    }
  };

  const updateFeature = (key: string, val: number) => {
    setTransactionData((prev) => ({ ...prev, [key]: val }));
  };

  // Batch Handlers
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      setBatchFile(e.target.files[0]);
      setBatchError(null);
    }
  };

  const handleLoadSampleBatch = async () => {
    setIsBatchRunning(true);
    setBatchError(null);
    try {
      const sample = await api.getSampleTestBatch(50);
      const res = await api.batchPredictJson(sample.records, selectedModel, batchThreshold);
      setBatchResponse(res);
      setBatchPage(1);
    } catch (err: any) {
      setBatchError(err.message || 'Failed to load and score test sample');
    } finally {
      setIsBatchRunning(false);
    }
  };

  const handleRunBatchPrediction = async () => {
    if (!batchFile) {
      setBatchError('Please select a CSV file or load the sample batch.');
      return;
    }
    setIsBatchRunning(true);
    setBatchError(null);
    try {
      const res = await api.batchPredictCsv(batchFile, selectedModel, batchThreshold);
      setBatchResponse(res);
      setBatchPage(1);
    } catch (err: any) {
      setBatchError(err.message || 'Batch prediction failed');
    } finally {
      setIsBatchRunning(false);
    }
  };

  const handleExportCsv = () => {
    if (!batchResponse || !batchResponse.csvExportContent) return;
    const blob = new Blob([batchResponse.csvExportContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `scored_transactions_${selectedModel}_${Date.now()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Filter batch records
  const filteredBatchResults = (batchResponse?.results || []).filter((item: BatchPredictionItem) => {
    if (batchTierFilter !== 'ALL' && item.riskTier !== batchTierFilter) {
      return false;
    }
    if (batchSearch) {
      const q = batchSearch.toLowerCase();
      const matchIndex = String(item.index).includes(q);
      const matchFeature = (item.topRiskFeature || '').toLowerCase().includes(q);
      const matchAmount = String(item.amount).includes(q);
      return matchIndex || matchFeature || matchAmount;
    }
    return true;
  });

  const totalBatchPages = Math.ceil(filteredBatchResults.length / batchPageSize);
  const paginatedBatchItems = filteredBatchResults.slice(
    (batchPage - 1) * batchPageSize,
    batchPage * batchPageSize
  );

  return (
    <div className="space-y-8">
      {/* 1. Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800/80">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-100 flex items-center gap-2">
            <span>Fraud Detection & Scoring Engine</span>
            <span className="text-[10px] font-mono font-medium px-2 py-0.5 rounded-full bg-sky-500/10 text-sky-400 border border-sky-500/20">
              Live Inference
            </span>
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Evaluate individual transaction vectors or stream batch CSV workloads across trained classical and deep learning models.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="flex items-center rounded-lg bg-slate-900 border border-slate-800 p-0.5 text-xs">
            <button
              type="button"
              onClick={() => setActiveTab('single')}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                activeTab === 'single'
                  ? 'bg-slate-800 text-sky-400 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Single Transaction
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('batch')}
              className={`px-3 py-1.5 rounded-md font-medium transition-colors ${
                activeTab === 'batch'
                  ? 'bg-slate-800 text-sky-400 shadow-sm'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Batch CSV Processing
            </button>
          </div>

          <select
            value={selectedModel}
            onChange={(e) => setSelectedModel(e.target.value)}
            className="bg-slate-900 border border-slate-700/80 text-sky-400 text-xs rounded-lg px-3 py-2 font-medium focus:outline-none"
          >
            <option value="xgboost">XGBoost (Optimal PR-AUC)</option>
            <option value="random-forest">Random Forest (Balanced Subsample)</option>
            <option value="logistic-regression">Logistic Regression (Sub-ms Latency)</option>
            <option value="autoencoder">Autoencoder (Unsupervised Anomaly)</option>
            <option value="lstm">LSTM (Sequential Velocity)</option>
          </select>
        </div>
      </div>

      {/* Strict Regulatory & Ethical Disclaimer */}
      <div className="p-3.5 rounded-xl border border-amber-500/30 bg-amber-500/5 flex items-start gap-3">
        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
        <div className="text-xs text-amber-200/90 leading-relaxed">
          <span className="font-semibold text-amber-300">Operational & Academic Governance Advisory:</span> Model outputs represent calibrated statistical probability scores conditioned on observed high-dimensional PCA components. In accordance with financial compliance standards (e.g. ECOA, GDPR Art. 22), automated probability metrics must <span className="underline decoration-amber-400 font-medium">never be labeled as guaranteed fraud likelihood</span> and require second-line human review.
        </div>
      </div>

      {/* TAB 1: SINGLE TRANSACTION SIMULATOR */}
      {activeTab === 'single' && (
        <div className="space-y-6">
          {/* Preset Scenarios */}
          <div>
            <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
              Empirical Preset Scenarios
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {presets.map((preset) => (
                <button
                  key={preset.id}
                  type="button"
                  onClick={() => handleApplyPreset(preset)}
                  className="p-3.5 rounded-xl border border-slate-800/80 bg-[#111724] hover:bg-[#141C2C] hover:border-slate-700/80 text-left transition-all group"
                >
                  <div className="text-xs font-semibold text-slate-200 group-hover:text-sky-300 transition-colors">
                    {preset.name}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-1 line-clamp-2">
                    {preset.description}
                  </div>
                  <div className="mt-2 text-[10px] font-mono text-sky-400 flex items-center justify-between">
                    <span>{preset.expected}</span>
                    <span className="text-slate-500 group-hover:text-slate-300">&rarr;</span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          {/* Testing Workspace */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left Column: Input Vector Controls */}
            <div className="lg:col-span-6 space-y-6">
              <Card
                title={
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Sliders className="w-4 h-4 text-sky-400" />
                      <span>Transaction Coordinates</span>
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      icon={<RotateCcw className="w-3 h-3" />}
                      onClick={() => handleApplyPreset(presets[0])}
                      className="text-xs"
                    >
                      Reset Defaults
                    </Button>
                  </div>
                }
                subtitle="Calibrate monetary scale and orthogonal PCA dimensions"
              >
                <div className="space-y-4 text-xs">
                  {/* Monetary Amount */}
                  <div className="p-3.5 rounded-lg bg-slate-900/60 border border-slate-800">
                    <div className="flex justify-between items-center mb-1">
                      <label className="font-medium text-slate-200">Amount ($ USD)</label>
                      <span className="font-mono text-emerald-400 font-bold text-sm">
                        ${transactionData.Amount.toFixed(2)}
                      </span>
                    </div>
                    <input
                      type="number"
                      min="0.5"
                      max="10000"
                      step="5"
                      value={transactionData.Amount}
                      onChange={(e) => updateFeature('Amount', parseFloat(e.target.value) || 0)}
                      className="w-full bg-slate-950 border border-slate-700/80 rounded p-1.5 font-mono text-slate-200 focus:outline-none focus:border-sky-500"
                    />
                  </div>

                  {/* Sliders */}
                  <div className="space-y-3">
                    {[
                      { name: 'V14', label: 'V14 (Primary Inverse Fraud Separator)', min: -8, max: 4 },
                      { name: 'V17', label: 'V17 (Secondary Inverse Fraud Indicator)', min: -8, max: 4 },
                      { name: 'V12', label: 'V12 (Latent Dimensional Anomaly)', min: -6, max: 4 },
                      { name: 'V4', label: 'V4 (Positive Risk Shift Component)', min: -4, max: 8 },
                      { name: 'V10', label: 'V10 (Orthogonal PCA Score)', min: -6, max: 4 },
                      { name: 'V11', label: 'V11 (Orthogonal PCA Score)', min: -4, max: 6 },
                    ].map((feat) => (
                      <div key={feat.name} className="space-y-1">
                        <div className="flex justify-between text-xs">
                          <span className="text-slate-300 font-medium">{feat.label}</span>
                          <span className="font-mono text-sky-400 font-semibold">
                            {(transactionData[feat.name] || 0).toFixed(2)}
                          </span>
                        </div>
                        <input
                          type="range"
                          min={feat.min}
                          max={feat.max}
                          step="0.05"
                          value={transactionData[feat.name] || 0}
                          onChange={(e) => updateFeature(feat.name, parseFloat(e.target.value))}
                          className="w-full accent-sky-500 bg-slate-800"
                        />
                      </div>
                    ))}
                  </div>

                  <div className="pt-2">
                    <Button
                      variant="primary"
                      size="md"
                      icon={<Zap className="w-3.5 h-3.5" />}
                      onClick={handleRunInference}
                      isLoading={isScoring}
                      className="w-full justify-center"
                    >
                      Execute Real-Time Scoring
                    </Button>
                  </div>
                </div>
              </Card>
            </div>

            {/* Right Column: Scoring Outcome */}
            <div className="lg:col-span-6 space-y-6">
              {inferenceResult ? (
                <div className="space-y-6">
                  <div
                    className={`p-6 rounded-xl border transition-all ${
                      inferenceResult.isFraud
                        ? 'bg-rose-500/5 border-rose-500/30'
                        : 'bg-emerald-500/5 border-emerald-500/30'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <span className="text-xs font-medium uppercase tracking-wider text-slate-400">
                          Evaluated by {inferenceResult.modelName}
                        </span>
                        <h3 className="text-xl font-bold tracking-tight mt-1 flex items-center gap-2">
                          {inferenceResult.isFraud ? (
                            <>
                              <ShieldAlert className="w-5 h-5 text-rose-400" />
                              <span className="text-rose-400">Fraud Flag Triggered</span>
                            </>
                          ) : (
                            <>
                              <ShieldCheck className="w-5 h-5 text-emerald-400" />
                              <span className="text-emerald-400">Legitimate Transaction</span>
                            </>
                          )}
                        </h3>
                      </div>

                      <span
                        className={`text-[11px] font-mono px-2 py-0.5 rounded border font-semibold ${
                          inferenceResult.riskTier === 'CRITICAL'
                            ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                            : inferenceResult.riskTier === 'HIGH'
                            ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                            : inferenceResult.riskTier === 'MEDIUM'
                            ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30'
                            : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                        }`}
                      >
                        {inferenceResult.riskTier} RISK
                      </span>
                    </div>

                    <div className="mt-4 grid grid-cols-2 gap-3">
                      <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800">
                        <div className="text-xs text-slate-400">Fraud Probability</div>
                        <div className="text-2xl font-mono font-bold text-sky-400 mt-1">
                          {(inferenceResult.fraudProbability * 100).toFixed(1)}%
                        </div>
                      </div>

                      {inferenceResult.reconstructionError !== undefined ? (
                        <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800">
                          <div className="text-xs text-slate-400">Reconstruction Error MSE</div>
                          <div className="text-2xl font-mono font-bold text-pink-400 mt-1">
                            {inferenceResult.reconstructionError.toFixed(2)}
                          </div>
                        </div>
                      ) : (
                        <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800">
                          <div className="text-xs text-slate-400">Decision Threshold</div>
                          <div className="text-2xl font-mono font-bold text-slate-300 mt-1">
                            {inferenceResult.anomalyThreshold !== undefined
                              ? inferenceResult.anomalyThreshold.toFixed(2)
                              : '0.50'}
                          </div>
                        </div>
                      )}
                    </div>

                    <p className="text-xs text-slate-300 mt-4 leading-relaxed bg-slate-900/40 p-3 rounded-lg border border-slate-800 font-sans">
                      {inferenceResult.decisionExplanation}
                    </p>
                  </div>

                  {/* Feature Risk Attribution */}
                  <Card
                    title="Explainability & Feature Risk Attribution"
                    subtitle="Local feature contributions driving the classification decision"
                  >
                    <div className="space-y-2.5 text-xs">
                      {inferenceResult.topAttributions.map((attr) => (
                        <div
                          key={attr.feature}
                          className="p-3 rounded-lg bg-slate-900/40 border border-slate-800 flex items-center justify-between"
                        >
                          <div>
                            <div className="font-medium text-slate-200 flex items-center gap-2">
                              <span>{attr.feature}</span>
                              <span className="font-mono text-slate-400 text-[11px]">
                                = {attr.value.toFixed(2)}
                              </span>
                            </div>
                            <div className="text-[11px] text-slate-500 mt-0.5">
                              {attr.impactDescription}
                            </div>
                          </div>

                          <span
                            className={`font-mono font-semibold ${
                              attr.riskWeight > 0 ? 'text-rose-400' : 'text-emerald-400'
                            }`}
                          >
                            {attr.riskWeight > 0
                              ? `+${(attr.riskWeight * 100).toFixed(0)}% Risk`
                              : `${(attr.riskWeight * 100).toFixed(0)}% Legit`}
                          </span>
                        </div>
                      ))}
                    </div>
                  </Card>
                </div>
              ) : (
                <div className="p-16 text-center border border-dashed border-slate-800 rounded-xl bg-slate-900/20">
                  <ShieldAlert className="w-8 h-8 text-slate-600 mx-auto mb-2" />
                  <div className="text-xs font-medium text-slate-300">Ready for Live Scoring</div>
                  <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
                    Select a preset or adjust the sliders on the left, then click "Execute Real-Time Scoring".
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: BATCH CSV PROCESSING */}
      {activeTab === 'batch' && (
        <div className="space-y-6">
          {/* Upload & Controls Card */}
          <Card
            title="Batch Transaction Scoring Pipeline"
            subtitle="Upload arbitrary financial transaction CSV files to run parallel predictions and generate exportable audit reports"
          >
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              {/* File upload zone */}
              <div className="md:col-span-7">
                <label className="flex flex-col items-center justify-center p-6 border-2 border-dashed border-slate-700/80 hover:border-sky-500/80 rounded-xl bg-slate-900/40 cursor-pointer transition-colors group">
                  <Upload className="w-8 h-8 text-slate-500 group-hover:text-sky-400 transition-colors mb-2" />
                  <span className="text-xs font-medium text-slate-300 group-hover:text-sky-300">
                    {batchFile ? batchFile.name : 'Choose a CSV file or drag and drop'}
                  </span>
                  <span className="text-[11px] text-slate-500 mt-1">
                    Accepts credit card transactions with Time, V1..V28, and Amount columns
                  </span>
                  <input
                    type="file"
                    accept=".csv"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Threshold and Actions */}
              <div className="md:col-span-5 space-y-4 text-xs">
                <div className="p-3.5 rounded-lg bg-slate-900/60 border border-slate-800">
                  <div className="flex justify-between items-center mb-1">
                    <span className="font-medium text-slate-300">Decision Threshold (τ)</span>
                    <span className="font-mono text-sky-400 font-bold">
                      {batchThreshold.toFixed(2)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min="0.05"
                    max="0.95"
                    step="0.05"
                    value={batchThreshold}
                    onChange={(e) => setBatchThreshold(parseFloat(e.target.value))}
                    className="w-full accent-sky-500 bg-slate-800"
                  />
                  <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                    <span>High Recall (0.05)</span>
                    <span>Balanced (0.50)</span>
                    <span>High Precision (0.95)</span>
                  </div>
                </div>

                <div className="flex items-center gap-2.5">
                  <Button
                    variant="primary"
                    size="md"
                    icon={<Zap className="w-3.5 h-3.5" />}
                    onClick={handleRunBatchPrediction}
                    isLoading={isBatchRunning}
                    disabled={!batchFile}
                    className="flex-1 justify-center"
                  >
                    Score Uploaded CSV
                  </Button>

                  <Button
                    variant="secondary"
                    size="md"
                    icon={<Sparkles className="w-3.5 h-3.5" />}
                    onClick={handleLoadSampleBatch}
                    isLoading={isBatchRunning}
                    className="shrink-0"
                    title="Loads 50 test transactions from the benchmark dataset"
                  >
                    Load Test Sample
                  </Button>
                </div>
              </div>
            </div>

            {batchError && (
              <div className="mt-4 p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-xs text-rose-300 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{batchError}</span>
              </div>
            )}
          </Card>

          {/* Batch Prediction Results */}
          {batchResponse && (
            <div className="space-y-6">
              {/* Summary KPIs */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                <div className="p-4 rounded-xl border border-slate-800 bg-[#111724]">
                  <div className="text-xs text-slate-400">Total Scored</div>
                  <div className="text-2xl font-bold font-mono text-slate-100 mt-1">
                    {batchResponse.summary.totalTransactions.toLocaleString()}
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1 flex items-center gap-1">
                    <Clock className="w-3 h-3" />
                    <span>in {batchResponse.summary.executionTimeMs} ms</span>
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-rose-500/30 bg-rose-500/5">
                  <div className="text-xs text-rose-400 font-medium">Flagged Frauds</div>
                  <div className="text-2xl font-bold font-mono text-rose-300 mt-1">
                    {batchResponse.summary.flaggedCount.toLocaleString()}
                  </div>
                  <div className="text-[11px] text-rose-400/80 mt-1">
                    {batchResponse.summary.flaggedPercentage}% of batch
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-emerald-500/30 bg-emerald-500/5">
                  <div className="text-xs text-emerald-400 font-medium">Clean Transactions</div>
                  <div className="text-2xl font-bold font-mono text-emerald-300 mt-1">
                    {batchResponse.summary.legitimateCount.toLocaleString()}
                  </div>
                  <div className="text-[11px] text-emerald-400/80 mt-1">
                    {(100 - batchResponse.summary.flaggedPercentage).toFixed(2)}% cleared
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-slate-800 bg-[#111724]">
                  <div className="text-xs text-slate-400">Mean Fraud Risk</div>
                  <div className="text-2xl font-bold font-mono text-sky-400 mt-1">
                    {(batchResponse.summary.meanFraudProbability * 100).toFixed(2)}%
                  </div>
                  <div className="text-[11px] text-slate-500 mt-1">
                    Threshold: {batchResponse.summary.decisionThreshold.toFixed(2)}
                  </div>
                </div>

                <div className="p-4 rounded-xl border border-slate-800 bg-[#111724] flex flex-col justify-between">
                  <div>
                    <div className="text-xs text-slate-400">Model Evaluator</div>
                    <div className="text-sm font-semibold text-slate-200 mt-1 truncate">
                      {batchResponse.summary.modelName}
                    </div>
                  </div>
                  <Button
                    variant="secondary"
                    size="sm"
                    icon={<Download className="w-3.5 h-3.5" />}
                    onClick={handleExportCsv}
                    className="mt-2 w-full justify-center text-xs"
                  >
                    Export Scored CSV
                  </Button>
                </div>
              </div>

              {/* Risk Tier Distribution Breakdown */}
              <div className="p-4 rounded-xl border border-slate-800 bg-[#111724]">
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
                  Risk Tier Distribution Breakdown
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20">
                    <div className="text-[11px] font-semibold text-rose-400">CRITICAL RISK (&ge;75%)</div>
                    <div className="text-xl font-bold font-mono text-rose-300 mt-1">
                      {batchResponse.summary.riskTierBreakdown.critical}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-amber-500/10 border border-amber-500/20">
                    <div className="text-[11px] font-semibold text-amber-400">HIGH RISK (45%–75%)</div>
                    <div className="text-xl font-bold font-mono text-amber-300 mt-1">
                      {batchResponse.summary.riskTierBreakdown.high}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20">
                    <div className="text-[11px] font-semibold text-yellow-400">MEDIUM RISK (20%–45%)</div>
                    <div className="text-xl font-bold font-mono text-yellow-300 mt-1">
                      {batchResponse.summary.riskTierBreakdown.medium}
                    </div>
                  </div>
                  <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/20">
                    <div className="text-[11px] font-semibold text-emerald-400">LOW RISK (&lt;20%)</div>
                    <div className="text-xl font-bold font-mono text-emerald-300 mt-1">
                      {batchResponse.summary.riskTierBreakdown.low}
                    </div>
                  </div>
                </div>
              </div>

              {/* Paginated Transactions Table */}
              <div className="rounded-xl border border-slate-800 bg-[#111724] overflow-hidden">
                <div className="p-4 border-b border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <FileText className="w-4 h-4 text-sky-400" />
                    <h3 className="text-xs font-semibold text-slate-100">
                      Scored Transaction Records ({filteredBatchResults.length} records)
                    </h3>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Search */}
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        placeholder="Search index, factor..."
                        value={batchSearch}
                        onChange={(e) => {
                          setBatchSearch(e.target.value);
                          setBatchPage(1);
                        }}
                        className="bg-slate-900 border border-slate-800 text-xs text-slate-200 rounded-lg pl-8 pr-3 py-1.5 focus:outline-none focus:border-slate-700 w-44"
                      />
                    </div>

                    {/* Tier Filter */}
                    <select
                      value={batchTierFilter}
                      onChange={(e) => {
                        setBatchTierFilter(e.target.value);
                        setBatchPage(1);
                      }}
                      className="bg-slate-900 border border-slate-800 text-xs text-slate-300 rounded-lg px-2.5 py-1.5 focus:outline-none"
                    >
                      <option value="ALL">All Tiers</option>
                      <option value="CRITICAL">Critical Only</option>
                      <option value="HIGH">High Only</option>
                      <option value="MEDIUM">Medium Only</option>
                      <option value="LOW">Low Only</option>
                    </select>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-slate-800 text-slate-400 font-medium bg-slate-900/30">
                        <th className="px-4 py-3">Txn #</th>
                        <th className="px-4 py-3">Time</th>
                        <th className="px-4 py-3">Amount</th>
                        <th className="px-4 py-3">Fraud Probability</th>
                        <th className="px-4 py-3">Risk Tier</th>
                        <th className="px-4 py-3">Flagged</th>
                        {batchResponse.results[0]?.actualClass !== null && (
                          <th className="px-4 py-3">Ground Truth</th>
                        )}
                        <th className="px-4 py-3">Top Risk Indicator</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60 font-mono">
                      {paginatedBatchItems.map((item) => (
                        <tr
                          key={item.index}
                          className={`hover:bg-slate-800/30 transition-colors ${
                            item.isFraud ? 'bg-rose-500/5' : ''
                          }`}
                        >
                          <td className="px-4 py-3 text-slate-300">#{item.index}</td>
                          <td className="px-4 py-3 text-slate-400">{item.time}s</td>
                          <td className="px-4 py-3 text-slate-200 font-bold font-sans">
                            ${item.amount.toFixed(2)}
                          </td>
                          <td className="px-4 py-3 font-bold text-sky-400">
                            {(item.fraudProbability * 100).toFixed(2)}%
                          </td>
                          <td className="px-4 py-3">
                            <span
                              className={`px-2 py-0.5 rounded text-[10px] font-semibold border ${
                                item.riskTier === 'CRITICAL'
                                  ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                                  : item.riskTier === 'HIGH'
                                  ? 'bg-amber-500/10 text-amber-400 border-amber-500/30'
                                  : item.riskTier === 'MEDIUM'
                                  ? 'bg-yellow-500/10 text-yellow-400 border-yellow-500/30'
                                  : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                              }`}
                            >
                              {item.riskTier}
                            </span>
                          </td>
                          <td className="px-4 py-3 font-sans">
                            {item.isFraud ? (
                              <span className="text-rose-400 font-semibold flex items-center gap-1">
                                <ShieldAlert className="w-3.5 h-3.5" />
                                Fraud
                              </span>
                            ) : (
                              <span className="text-emerald-400 flex items-center gap-1">
                                <ShieldCheck className="w-3.5 h-3.5" />
                                Clean
                              </span>
                            )}
                          </td>
                          {item.actualClass !== null && (
                            <td className="px-4 py-3 font-sans">
                              {item.actualClass === 1 ? (
                                <span className="text-rose-400 font-bold bg-rose-500/10 px-1.5 py-0.5 rounded text-[10px]">
                                  Actual Fraud
                                </span>
                              ) : (
                                <span className="text-slate-400 text-[10px]">Actual Legit</span>
                              )}
                            </td>
                          )}
                          <td className="px-4 py-3 text-slate-300 font-sans text-[11px]">
                            {item.topRiskFeature}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {/* Pagination Controls */}
                {totalBatchPages > 1 && (
                  <div className="p-3.5 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                    <span>
                      Page {batchPage} of {totalBatchPages} ({filteredBatchResults.length} records)
                    </span>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="secondary"
                        size="sm"
                        icon={<ChevronLeft className="w-3 h-3" />}
                        onClick={() => setBatchPage((p) => Math.max(1, p - 1))}
                        disabled={batchPage === 1}
                      >
                        Prev
                      </Button>
                      <Button
                        variant="secondary"
                        size="sm"
                        icon={<ChevronRight className="w-3 h-3" />}
                        onClick={() => setBatchPage((p) => Math.min(totalBatchPages, p + 1))}
                        disabled={batchPage === totalBatchPages}
                      >
                        Next
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
