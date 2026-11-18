import React, { useState, useEffect } from 'react';
import {
  Database,
  Scale,
  RefreshCw,
  Upload,
  FolderOpen,
  Search,
  Filter,
  CheckCircle2,
  AlertTriangle,
  FileCheck,
  ChevronLeft,
  ChevronRight,
  Eye,
  X,
  Sliders,
  Sparkles,
  BarChart3,
  Layers,
  ShieldAlert,
  ArrowUpDown,
  Lock
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';
import { Card } from '../components/ui/Card';
import { MetricCard } from '../components/ui/MetricCard';
import { Button } from '../components/ui/Button';
import { api } from '../services/api';
import {
  DatasetSummary,
  DataQualityReport,
  DetailedFeatureStat,
  AmountDistribution,
  PaginatedTransactions,
  TransactionDetail,
  PreprocessingResult,
  PreprocessingStrategies,
  PreprocessingConfig
} from '../types';

export const DatasetExplorer: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'overview' | 'quality' | 'statistics' | 'inspector' | 'preprocessing'>('overview');
  const [loading, setLoading] = useState<boolean>(true);
  const [dataset, setDataset] = useState<DatasetSummary | null>(null);
  const [qualityReport, setQualityReport] = useState<DataQualityReport | null>(null);
  const [statistics, setStatistics] = useState<DetailedFeatureStat[]>([]);
  const [amountDist, setAmountDist] = useState<AmountDistribution | null>(null);
  const [transactions, setTransactions] = useState<PaginatedTransactions | null>(null);
  const [inspectedRecord, setInspectedRecord] = useState<TransactionDetail | null>(null);
  const [inspectLoading, setInspectLoading] = useState<boolean>(false);

  // Filters for preview
  const [page, setPage] = useState<number>(1);
  const [pageSize, setPageSize] = useState<number>(25);
  const [search, setSearch] = useState<string>('');
  const [classFilter, setClassFilter] = useState<string>('ALL');
  const [sortBy, setSortBy] = useState<string>('Time');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [statSearch, setStatSearch] = useState<string>('');

  // Upload & Path Modals
  const [showUploadModal, setShowUploadModal] = useState<boolean>(false);
  const [localPathInput, setLocalPathInput] = useState<string>('');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState<boolean>(false);

  // Preprocessing State
  const [strategies, setStrategies] = useState<PreprocessingStrategies | null>(null);
  const [prepResult, setPrepResult] = useState<PreprocessingResult | null>(null);
  const [prepLoading, setPrepLoading] = useState<boolean>(false);
  const [prepConfig, setPrepConfig] = useState<PreprocessingConfig>({
    scalerType: 'RobustScaler',
    scalingTarget: 'TIME_AND_AMOUNT_ONLY',
    splitStrategy: 'STRATIFIED',
    trainRatio: 0.70,
    valRatio: 0.15,
    testRatio: 0.15,
    imbalanceStrategy: 'SMOTE',
    handleDuplicates: 'DROP',
    handleMissing: 'DROP',
    randomSeed: 42
  });

  useEffect(() => {
    loadAllDatasetData();
  }, []);

  useEffect(() => {
    loadTransactions();
  }, [page, pageSize, classFilter, sortBy, sortOrder]);

  const loadAllDatasetData = async () => {
    setLoading(true);
    try {
      const [sumRes, qualRes, statRes, amtRes, stratRes, latestPrepRes] = await Promise.allSettled([
        api.getDatasetSummary(),
        api.getDataQualityReport(),
        api.getFeatureStatistics(),
        api.getAmountDistribution(),
        api.getPreprocessingStrategies(),
        api.getLatestPreprocessing()
      ]);

      if (sumRes.status === 'fulfilled') setDataset(sumRes.value);
      if (qualRes.status === 'fulfilled') setQualityReport(qualRes.value);
      if (statRes.status === 'fulfilled') setStatistics(statRes.value);
      if (amtRes.status === 'fulfilled') setAmountDist(amtRes.value);
      if (stratRes.status === 'fulfilled') setStrategies(stratRes.value);
      if (latestPrepRes.status === 'fulfilled') setPrepResult(latestPrepRes.value);
    } catch (err) {
      console.warn('Error loading dataset data:', err);
    } finally {
      setLoading(false);
    }
  };

  const loadTransactions = async () => {
    try {
      const res = await api.previewTransactions({
        page,
        pageSize,
        search: search.trim() || undefined,
        classFilter,
        sortBy,
        sortOrder
      });
      setTransactions(res);
    } catch (err) {
      console.warn('Failed to load transactions:', err);
    }
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPage(1);
    loadTransactions();
  };

  const handleInspectRecord = async (recordId: number) => {
    setInspectLoading(true);
    try {
      const record = await api.getSingleRecord(recordId);
      setInspectedRecord(record);
    } catch (err: any) {
      alert(`Could not load record: ${err.message}`);
    } finally {
      setInspectLoading(false);
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadError(null);
    setUploadSuccess(null);

    try {
      const res = await api.uploadDatasetCsv(file);
      setUploadSuccess(res.message);
      await loadAllDatasetData();
      await loadTransactions();
      setTimeout(() => {
        setShowUploadModal(false);
        setUploadSuccess(null);
      }, 1500);
    } catch (err: any) {
      setUploadError(err.message || 'File upload failed');
    } finally {
      setIsUploading(false);
    }
  };

  const handleLoadFromPath = async () => {
    if (!localPathInput.trim()) return;

    setIsUploading(true);
    setUploadError(null);
    setUploadSuccess(null);

    try {
      const res = await api.loadDatasetFromPath(localPathInput.trim());
      setUploadSuccess(res.message);
      await loadAllDatasetData();
      await loadTransactions();
      setTimeout(() => {
        setShowUploadModal(false);
        setUploadSuccess(null);
      }, 1500);
    } catch (err: any) {
      setUploadError(err.message || 'Failed to load from specified path');
    } finally {
      setIsUploading(false);
    }
  };

  const handleRunPreprocessing = async () => {
    setPrepLoading(true);
    try {
      const res = await api.runPreprocessing(prepConfig);
      setPrepResult(res);
    } catch (err: any) {
      alert(`Preprocessing execution error: ${err.message}`);
    } finally {
      setPrepLoading(false);
    }
  };

  const pieData = dataset
    ? [
        { name: 'Legitimate (Class 0)', value: dataset.legitimateCount, color: '#10B981' },
        { name: 'Fraudulent (Class 1)', value: dataset.fraudulentCount, color: '#F43F5E' },
      ]
    : [];

  const filteredStats = statistics.filter((s) =>
    s.name.toLowerCase().includes(statSearch.toLowerCase())
  );

  return (
    <div className="space-y-8">
      {/* 1. Header with Dataset Metadata & Upload Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800/80">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold tracking-tight text-slate-100">
              Dataset Explorer & Pipeline
            </h1>
            <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-sky-400 border border-slate-700/60">
              {dataset?.name || 'European Credit Card'}
            </span>
          </div>
          <p className="text-xs text-slate-400 mt-0.5">
            Statistical summaries, data quality, interactive transaction preview, and reproducible preprocessing.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <Button
            variant="secondary"
            size="sm"
            icon={<RefreshCw className="w-3.5 h-3.5" />}
            onClick={loadAllDatasetData}
            isLoading={loading}
          >
            Refresh
          </Button>
          <Button
            variant="primary"
            size="sm"
            icon={<Upload className="w-3.5 h-3.5" />}
            onClick={() => setShowUploadModal(true)}
          >
            Upload / Load CSV
          </Button>
        </div>
      </div>

      {/* 2. Top Summary Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          label="Total Transactions"
          value={dataset?.totalSamples ? dataset.totalSamples.toLocaleString() : null}
          subtitle={dataset?.fileSizeMb ? `${dataset.fileSizeMb} MB on disk` : '48-hour card observation pool'}
          icon={<Database className="w-4 h-4" />}
          loading={loading}
        />
        <MetricCard
          label="Legitimate Transactions"
          value={dataset?.legitimateCount ? dataset.legitimateCount.toLocaleString() : null}
          subtitle="99.83% majority baseline"
          variant="legit"
          loading={loading}
        />
        <MetricCard
          label="Fraudulent Transactions"
          value={dataset?.fraudulentCount ? dataset.fraudulentCount.toLocaleString() : null}
          subtitle={dataset ? `${dataset.fraudPercentage}% minority prevalence` : 'Minority label'}
          variant="fraud"
          loading={loading}
        />
        <MetricCard
          label="Imbalance Ratio"
          value={dataset?.classImbalanceRatio || null}
          subtitle="Extreme class skew"
          variant="accent"
          icon={<Scale className="w-4 h-4" />}
          loading={loading}
        />
      </div>

      {/* 3. Navigation Tabs */}
      <div className="flex items-center gap-1.5 border-b border-slate-800 pb-2 overflow-x-auto">
        {(['overview', 'quality', 'statistics', 'inspector', 'preprocessing'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors shrink-0 ${
              activeTab === tab
                ? 'bg-slate-800 text-slate-100 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {tab === 'overview'
              ? 'Distribution & Amounts'
              : tab === 'quality'
              ? 'Quality & Duplicates'
              : tab === 'statistics'
              ? 'Feature Statistics'
              : tab === 'inspector'
              ? 'Transaction Inspector'
              : 'Preprocessing & Leakage Audit'}
          </button>
        ))}
      </div>

      {/* TAB 1: Overview & Amount Distribution */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Class Imbalance Pie */}
            <div className="lg:col-span-4">
              <Card
                title="Class Imbalance Distribution"
                subtitle="The Accuracy Paradox: 99.8% trivial accuracy"
                className="h-full flex flex-col justify-between"
              >
                <div className="h-52 w-full flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={75}
                        paddingAngle={3}
                        dataKey="value"
                      >
                        <Cell fill="#10B981" />
                        <Cell fill="#F43F5E" />
                      </Pie>
                      <Tooltip
                        contentStyle={{ backgroundColor: '#111724', borderColor: '#1E293B', borderRadius: '8px', fontSize: '12px' }}
                        formatter={(val: number) => [val.toLocaleString(), 'Transactions']}
                      />
                      <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '8px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="mt-4 p-3.5 rounded-lg bg-slate-900/50 border border-slate-800 text-xs text-slate-400 leading-relaxed">
                  Predicting all transactions as legitimate yields <span className="font-mono text-emerald-400 font-semibold">99.83% accuracy</span> while catching zero frauds. Consequently, <span className="font-mono text-sky-400 font-semibold">PR-AUC</span> is the primary metric.
                </div>
              </Card>
            </div>

            {/* Amount Distribution & Log Scale Comparison */}
            <div className="lg:col-span-8">
              <Card
                title="Transaction Amount Distribution (Linear vs Log-Scale)"
                subtitle="Heavy-tailed monetary distribution necessitates RobustScaler"
              >
                <div className="h-60 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={amountDist?.linearHistogram || []}
                      margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#1E293B" />
                      <XAxis dataKey="range" stroke="#64748B" fontSize={11} />
                      <YAxis stroke="#64748B" fontSize={11} unit="%" />
                      <Tooltip
                        contentStyle={{ backgroundColor: '#111724', borderColor: '#1E293B', borderRadius: '8px', fontSize: '12px' }}
                        formatter={(val: number) => [`${val}%`, 'Frequency']}
                      />
                      <Bar dataKey="percentage" name="Frequency %" fill="#38BDF8" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>

                {amountDist && (
                  <div className="mt-4 pt-3 border-t border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs font-mono">
                    <div className="p-2.5 rounded bg-slate-900/60 border border-slate-800">
                      <div className="text-[10px] text-slate-500 font-sans">Median Amount</div>
                      <div className="text-slate-100 font-bold mt-0.5">${amountDist.overall.median}</div>
                    </div>
                    <div className="p-2.5 rounded bg-slate-900/60 border border-slate-800">
                      <div className="text-[10px] text-slate-500 font-sans">75th Percentile</div>
                      <div className="text-slate-100 font-bold mt-0.5">${amountDist.overall.percentiles.p75}</div>
                    </div>
                    <div className="p-2.5 rounded bg-slate-900/60 border border-slate-800">
                      <div className="text-[10px] text-slate-500 font-sans">99th Percentile</div>
                      <div className="text-amber-400 font-bold mt-0.5">${amountDist.overall.percentiles.p99}</div>
                    </div>
                    <div className="p-2.5 rounded bg-slate-900/60 border border-slate-800">
                      <div className="text-[10px] text-slate-500 font-sans">Max Outlier</div>
                      <div className="text-rose-400 font-bold mt-0.5">${amountDist.overall.max}</div>
                    </div>
                  </div>
                )}

                <p className="text-[11px] text-slate-400 mt-3 leading-relaxed">
                  {amountDist?.researchInsight}
                </p>
              </Card>
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: Quality & Duplicates */}
      {activeTab === 'quality' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Missing Value Analysis */}
            <Card
              title="Missing Value Analysis"
              subtitle="Column-wise integrity audit across all 30 features"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 rounded-xl bg-slate-900/60 border border-slate-800">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    <div>
                      <div className="text-xs font-semibold text-slate-200">
                        Zero Missing Values Detected
                      </div>
                      <div className="text-[11px] text-slate-500 mt-0.5">
                        Dataset is fully populated with 0 null cells across all 284,807 transactions.
                      </div>
                    </div>
                  </div>
                  <span className="text-xs font-mono text-emerald-400 font-bold">0 NULLs</span>
                </div>

                <p className="text-xs text-slate-400 leading-relaxed">
                  The PCA feature transformation pipeline performed by the original authors (ULB ML Group) pre-imputed all numerical records, ensuring complete mathematical continuity without synthetic imputation bias.
                </p>
              </div>
            </Card>

            {/* Duplicate Transaction Analysis */}
            <Card
              title="Duplicate Transaction Analysis"
              subtitle="Exact row duplication detection across all feature coordinates"
            >
              {qualityReport ? (
                <div className="space-y-4 text-xs">
                  <div className="grid grid-cols-2 gap-3 font-mono">
                    <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800">
                      <div className="text-[10px] text-slate-500 font-sans">Exact Duplicate Rows</div>
                      <div className="text-lg font-bold text-amber-400 mt-0.5">
                        {qualityReport.duplicates.exactDuplicatesToDrop.toLocaleString()}
                      </div>
                      <div className="text-[10px] text-slate-500 font-sans mt-0.5">
                        {qualityReport.duplicates.duplicatePercentage}% of total volume
                      </div>
                    </div>

                    <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800">
                      <div className="text-[10px] text-slate-500 font-sans">Class Breakdown</div>
                      <div className="text-slate-300 font-semibold mt-0.5">
                        {qualityReport.duplicates.legitimateDuplicates.toLocaleString()} Legit / {qualityReport.duplicates.fraudulentDuplicates} Fraud
                      </div>
                      <div className="text-[10px] text-slate-500 font-sans mt-0.5">
                        Affected duplicates
                      </div>
                    </div>
                  </div>

                  <p className="text-slate-400 leading-relaxed">
                    {qualityReport.duplicates.recommendation}
                  </p>

                  <div className="p-3 rounded-lg bg-slate-950 border border-slate-800 text-[11px] font-mono text-slate-400">
                    Sample duplicate row indices: [{qualityReport.duplicates.sampleDuplicateIndices.slice(0, 6).join(', ')}...]
                  </div>
                </div>
              ) : (
                <div className="text-xs text-slate-500 py-6 text-center">Loading quality audit...</div>
              )}
            </Card>
          </div>
        </div>
      )}

      {/* TAB 3: Feature Statistics Table */}
      {activeTab === 'statistics' && (
        <Card
          title={
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <span>Comprehensive Feature Statistical Summaries</span>
                <span className="text-xs text-slate-500 ml-2 font-mono">({statistics.length} features)</span>
              </div>
              <div className="flex items-center gap-2">
                <Search className="w-3.5 h-3.5 text-slate-500" />
                <input
                  type="text"
                  placeholder="Filter feature (e.g. V14, Amount)..."
                  value={statSearch}
                  onChange={(e) => setStatSearch(e.target.value)}
                  className="bg-slate-900 border border-slate-800 rounded px-2.5 py-1 text-xs text-slate-200 focus:outline-none w-48"
                />
              </div>
            </div>
          }
          subtitle="Parametric, non-parametric percentiles, skewness, kurtosis, and target Pearson correlation"
        >
          <div className="overflow-x-auto max-h-[500px] overflow-y-auto">
            <table className="w-full text-left text-xs">
              <thead className="sticky top-0 bg-[#111724] z-10 border-b border-slate-800">
                <tr className="text-slate-400 font-medium">
                  <th className="pb-3">Feature</th>
                  <th className="pb-3">Mean</th>
                  <th className="pb-3">Std</th>
                  <th className="pb-3">Min</th>
                  <th className="pb-3">25%</th>
                  <th className="pb-3">Median</th>
                  <th className="pb-3">75%</th>
                  <th className="pb-3">Max</th>
                  <th className="pb-3">Skew</th>
                  <th className="pb-3">Corr (r)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60 font-mono">
                {filteredStats.map((row) => (
                  <tr key={row.name} className="hover:bg-slate-800/30 transition-colors">
                    <td className="py-2.5 font-sans font-medium text-slate-200">
                      {row.name}
                    </td>
                    <td className="py-2.5 text-slate-300">{row.mean.toFixed(3)}</td>
                    <td className="py-2.5 text-slate-400">{row.std.toFixed(3)}</td>
                    <td className="py-2.5 text-slate-400">{row.min.toFixed(2)}</td>
                    <td className="py-2.5 text-slate-400">{row.p25.toFixed(2)}</td>
                    <td className="py-2.5 text-slate-200 font-semibold">{row.median.toFixed(2)}</td>
                    <td className="py-2.5 text-slate-400">{row.p75.toFixed(2)}</td>
                    <td className="py-2.5 text-slate-400">{row.max.toFixed(2)}</td>
                    <td className="py-2.5 text-slate-400">{row.skewness.toFixed(2)}</td>
                    <td className={`py-2.5 font-bold ${row.fraudCorrelation < -0.1 ? 'text-rose-400' : row.fraudCorrelation > 0.1 ? 'text-sky-400' : 'text-slate-500'}`}>
                      {row.fraudCorrelation > 0 ? `+${row.fraudCorrelation.toFixed(3)}` : row.fraudCorrelation.toFixed(3)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}

      {/* TAB 4: Searchable & Paginated Transaction Inspector */}
      {activeTab === 'inspector' && (
        <div className="space-y-4">
          <Card
            title={
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <span>Transaction Record Explorer</span>
                <span className="text-xs text-slate-500 font-mono">
                  {transactions?.totalRecords.toLocaleString()} matching records
                </span>
              </div>
            }
            subtitle="Search by index/amount, filter by class, sort, and inspect individual vectors"
          >
            {/* Filter Bar */}
            <form onSubmit={handleSearchSubmit} className="flex flex-wrap items-center gap-2.5 pb-4 mb-4 border-b border-slate-800">
              <div className="flex items-center gap-2 bg-slate-900 border border-slate-800 rounded-lg px-2.5 py-1.5 text-xs flex-1 min-w-[200px]">
                <Search className="w-3.5 h-3.5 text-slate-500 shrink-0" />
                <input
                  type="text"
                  placeholder="Search by ID or amount ($)..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="bg-transparent text-slate-200 focus:outline-none w-full"
                />
              </div>

              <select
                value={classFilter}
                onChange={(e) => { setClassFilter(e.target.value); setPage(1); }}
                className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-300 focus:outline-none"
              >
                <option value="ALL">All Classes (Legit & Fraud)</option>
                <option value="FRAUDULENT">Fraudulent Only (Class 1)</option>
                <option value="LEGITIMATE">Legitimate Only (Class 0)</option>
              </select>

              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="bg-slate-900 border border-slate-800 rounded-lg px-3 py-1.5 text-xs text-slate-300 focus:outline-none"
              >
                <option value="Time">Sort: Time</option>
                <option value="Amount">Sort: Amount</option>
                <option value="V14">Sort: V14</option>
                <option value="V17">Sort: V17</option>
                <option value="V4">Sort: V4</option>
              </select>

              <button
                type="button"
                onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
                className="p-1.5 rounded-lg border border-slate-800 bg-slate-900 text-slate-400 hover:text-slate-200"
                title={`Sort: ${sortOrder.toUpperCase()}`}
              >
                <ArrowUpDown className="w-4 h-4" />
              </button>

              <Button variant="secondary" size="sm" type="submit">
                Apply Search
              </Button>
            </form>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-medium">
                    <th className="pb-3">ID</th>
                    <th className="pb-3">Time (s)</th>
                    <th className="pb-3">Amount ($)</th>
                    <th className="pb-3">V14</th>
                    <th className="pb-3">V17</th>
                    <th className="pb-3">V12</th>
                    <th className="pb-3">V4</th>
                    <th className="pb-3">Class</th>
                    <th className="pb-3 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  {transactions?.records.map((r) => (
                    <tr key={r.id} className="hover:bg-slate-800/30 transition-colors">
                      <td className="py-2.5 text-slate-500 font-medium">#{r.id}</td>
                      <td className="py-2.5 text-slate-400">{r.Time.toFixed(0)}s</td>
                      <td className="py-2.5 text-slate-100 font-semibold">${r.Amount.toFixed(2)}</td>
                      <td className={`py-2.5 ${r.V14 < -2 ? 'text-rose-400 font-bold' : 'text-slate-400'}`}>
                        {r.V14.toFixed(2)}
                      </td>
                      <td className={`py-2.5 ${r.V17 < -2 ? 'text-rose-400 font-bold' : 'text-slate-400'}`}>
                        {r.V17.toFixed(2)}
                      </td>
                      <td className="py-2.5 text-slate-400">{r.V12.toFixed(2)}</td>
                      <td className={`py-2.5 ${r.V4 > 2 ? 'text-amber-400' : 'text-slate-400'}`}>
                        {r.V4.toFixed(2)}
                      </td>
                      <td className="py-2.5 font-sans">
                        <span className={`px-2 py-0.5 rounded text-[10px] font-medium border ${
                          r.Class === 1
                            ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                            : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                        }`}>
                          {r.Class === 1 ? 'Fraud (1)' : 'Legit (0)'}
                        </span>
                      </td>
                      <td className="py-2.5 text-right font-sans">
                        <button
                          type="button"
                          onClick={() => handleInspectRecord(r.id)}
                          className="text-sky-400 hover:text-sky-300 text-xs font-medium inline-flex items-center gap-1"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Inspect</span>
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination Controls */}
            {transactions && (
              <div className="mt-4 pt-3 border-t border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                <div className="text-slate-500">
                  Showing page {transactions.currentPage} of {transactions.totalPages} ({transactions.totalRecords.toLocaleString()} total rows)
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={pageSize}
                    onChange={(e) => { setPageSize(Number(e.target.value)); setPage(1); }}
                    className="bg-slate-900 border border-slate-800 rounded px-2 py-1 text-slate-300 text-xs"
                  >
                    <option value={10}>10 / page</option>
                    <option value={25}>25 / page</option>
                    <option value={50}>50 / page</option>
                    <option value={100}>100 / page</option>
                  </select>

                  <button
                    type="button"
                    disabled={page <= 1}
                    onClick={() => setPage(page - 1)}
                    className="p-1.5 rounded border border-slate-800 bg-slate-900 disabled:opacity-40 text-slate-300 hover:bg-slate-800"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    disabled={page >= transactions.totalPages}
                    onClick={() => setPage(page + 1)}
                    className="p-1.5 rounded border border-slate-800 bg-slate-900 disabled:opacity-40 text-slate-300 hover:bg-slate-800"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}
          </Card>
        </div>
      )}

      {/* TAB 5: Preprocessing Pipeline & Data Leakage Audit */}
      {activeTab === 'preprocessing' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Left: Preprocessing Configuration */}
            <div className="lg:col-span-5 space-y-4">
              <Card
                title="Preprocessing Pipeline Configuration"
                subtitle="Configure scaling, splitting, duplicate handling, and resampling"
              >
                <div className="space-y-4 text-xs">
                  {/* Feature Scaler */}
                  <div>
                    <label className="font-medium text-slate-200 block mb-1.5">Feature Scaler</label>
                    <select
                      value={prepConfig.scalerType}
                      onChange={(e) => setPrepConfig({ ...prepConfig, scalerType: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-slate-200"
                    >
                      <option value="RobustScaler">RobustScaler (IQR & Median - Recommended)</option>
                      <option value="StandardScaler">StandardScaler (Z-Score)</option>
                      <option value="MinMaxScaler">MinMaxScaler ([0, 1])</option>
                      <option value="NONE">No Scaling (Raw Coordinates)</option>
                    </select>
                  </div>

                  {/* Scaling Target */}
                  <div>
                    <label className="font-medium text-slate-200 block mb-1.5">Scaling Target</label>
                    <select
                      value={prepConfig.scalingTarget}
                      onChange={(e) => setPrepConfig({ ...prepConfig, scalingTarget: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-slate-200"
                    >
                      <option value="TIME_AND_AMOUNT_ONLY">Time & Amount Only (Preserves PCA coordinates)</option>
                      <option value="ALL_FEATURES">Scale All 30 Features</option>
                    </select>
                  </div>

                  {/* Splitting Strategy */}
                  <div>
                    <label className="font-medium text-slate-200 block mb-1.5">Dataset Splitting Strategy</label>
                    <select
                      value={prepConfig.splitStrategy}
                      onChange={(e) => setPrepConfig({ ...prepConfig, splitStrategy: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-slate-200"
                    >
                      <option value="STRATIFIED">Stratified Random Split (Equal 0.17% fraud ratio in all sets)</option>
                      <option value="CHRONOLOGICAL">Chronological Time Split (Past to Future deployment simulation)</option>
                    </select>
                  </div>

                  {/* Imbalance Strategy */}
                  <div>
                    <label className="font-medium text-slate-200 block mb-1.5">Class Imbalance Resampling (Train Only)</label>
                    <select
                      value={prepConfig.imbalanceStrategy}
                      onChange={(e) => setPrepConfig({ ...prepConfig, imbalanceStrategy: e.target.value })}
                      className="w-full bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-slate-200"
                    >
                      <option value="SMOTE">SMOTE (Synthesizes minority instances)</option>
                      <option value="RANDOM_UNDERSAMPLE">Random Under-Sampling (Subsamples majority)</option>
                      <option value="NONE">Original Imbalanced (Raw 578:1 ratio)</option>
                    </select>
                  </div>

                  {/* Duplicate Handling */}
                  <div>
                    <label className="font-medium text-slate-200 block mb-1.5">Duplicate Rows Handling</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setPrepConfig({ ...prepConfig, handleDuplicates: 'DROP' })}
                        className={`p-2 rounded border text-center transition-all ${
                          prepConfig.handleDuplicates === 'DROP'
                            ? 'bg-slate-800 border-sky-500/40 text-slate-100 font-medium'
                            : 'bg-slate-900/50 border-slate-800 text-slate-400'
                        }`}
                      >
                        Drop Duplicates
                      </button>
                      <button
                        type="button"
                        onClick={() => setPrepConfig({ ...prepConfig, handleDuplicates: 'KEEP' })}
                        className={`p-2 rounded border text-center transition-all ${
                          prepConfig.handleDuplicates === 'KEEP'
                            ? 'bg-slate-800 border-sky-500/40 text-slate-100 font-medium'
                            : 'bg-slate-900/50 border-slate-800 text-slate-400'
                        }`}
                      >
                        Keep Duplicates
                      </button>
                    </div>
                  </div>

                  {/* Execute Button */}
                  <Button
                    variant="primary"
                    size="md"
                    className="w-full mt-2"
                    onClick={handleRunPreprocessing}
                    isLoading={prepLoading}
                  >
                    Execute Preprocessing Pipeline
                  </Button>
                </div>
              </Card>
            </div>

            {/* Right: Data Leakage Verification & Pipeline Report */}
            <div className="lg:col-span-7 space-y-4">
              {prepResult ? (
                <Card
                  title={
                    <div className="flex items-center justify-between">
                      <span className="font-semibold text-slate-100">Leakage Audit & Partition Report</span>
                      <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                        {prepResult.leakageAudit.allPassed ? 'Leakage Free' : 'Audit Notice'}
                      </span>
                    </div>
                  }
                  subtitle={`Pipeline ID: ${prepResult.pipelineId} (${prepResult.executionDurationSec}s)`}
                >
                  <div className="space-y-4 text-xs">
                    {/* Partition Breakdown Table */}
                    <div className="overflow-x-auto">
                      <table className="w-full text-left text-xs font-mono">
                        <thead>
                          <tr className="border-b border-slate-800 text-slate-400 font-sans font-medium">
                            <th className="pb-2">Split Partition</th>
                            <th className="pb-2">Total Rows</th>
                            <th className="pb-2">Legitimate</th>
                            <th className="pb-2">Fraudulent</th>
                            <th className="pb-2">Fraud Rate</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-800/60">
                          <tr>
                            <td className="py-2 font-sans font-medium text-slate-200">Train (Resampled)</td>
                            <td className="py-2 text-sky-400 font-bold">{prepResult.splits.afterResampling.train.total.toLocaleString()}</td>
                            <td className="py-2 text-emerald-400">{prepResult.splits.afterResampling.train.legit.toLocaleString()}</td>
                            <td className="py-2 text-rose-400 font-bold">{prepResult.splits.afterResampling.train.fraud.toLocaleString()}</td>
                            <td className="py-2 text-slate-300">{prepResult.splits.afterResampling.train.fraudRate}%</td>
                          </tr>
                          <tr>
                            <td className="py-2 font-sans font-medium text-slate-200">Validation (Holdout)</td>
                            <td className="py-2 text-slate-300">{prepResult.splits.afterResampling.validation.total.toLocaleString()}</td>
                            <td className="py-2 text-emerald-400">{prepResult.splits.afterResampling.validation.legit.toLocaleString()}</td>
                            <td className="py-2 text-rose-400">{prepResult.splits.afterResampling.validation.fraud}</td>
                            <td className="py-2 text-slate-300">{prepResult.splits.afterResampling.validation.fraudRate}%</td>
                          </tr>
                          <tr>
                            <td className="py-2 font-sans font-medium text-slate-200">Test (Strict Genuine)</td>
                            <td className="py-2 text-slate-300">{prepResult.splits.afterResampling.test.total.toLocaleString()}</td>
                            <td className="py-2 text-emerald-400">{prepResult.splits.afterResampling.test.legit.toLocaleString()}</td>
                            <td className="py-2 text-rose-400">{prepResult.splits.afterResampling.test.fraud}</td>
                            <td className="py-2 text-slate-300">{prepResult.splits.afterResampling.test.fraudRate}%</td>
                          </tr>
                        </tbody>
                      </table>
                    </div>

                    {/* Resampling Summary Notice */}
                    <div className="p-3 rounded-lg bg-slate-900/60 border border-slate-800 text-[11px] text-slate-300">
                      <span className="font-semibold text-sky-400">Resampling Application: </span>
                      {prepResult.resamplingSummary}
                    </div>

                    {/* Leakage Audit Checklist */}
                    <div>
                      <div className="text-xs font-semibold text-slate-300 mb-2">
                        Data Leakage Prevention Checklist
                      </div>
                      <div className="space-y-1.5">
                        {prepResult.leakageAudit.checks.map((chk, i) => (
                          <div key={i} className="p-2.5 rounded-lg bg-slate-900/40 border border-slate-800/80 flex items-start gap-2.5">
                            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                            <div>
                              <div className="font-medium text-slate-200">{chk.rule}</div>
                              <div className="text-[11px] text-slate-500 mt-0.5">{chk.detail}</div>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                </Card>
              ) : (
                <div className="p-12 text-center border border-dashed border-slate-800 rounded-xl bg-slate-900/20">
                  <Sliders className="w-6 h-6 text-slate-600 mx-auto mb-2" />
                  <div className="text-xs font-medium text-slate-300">No Preprocessing Run Active</div>
                  <p className="text-xs text-slate-500 mt-1">Configure parameters on the left and click "Execute Preprocessing Pipeline".</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Record Inspector */}
      {inspectedRecord && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111724] border border-slate-800 rounded-2xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
            <div className="p-5 border-b border-slate-800 flex items-center justify-between">
              <div>
                <h3 className="text-sm font-semibold text-slate-100 flex items-center gap-2">
                  <span>Transaction #{inspectedRecord.id}</span>
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                    inspectedRecord.isFraud
                      ? 'bg-rose-500/10 text-rose-400 border-rose-500/30'
                      : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                  }`}>
                    {inspectedRecord.isFraud ? 'FRAUDULENT' : 'LEGITIMATE'}
                  </span>
                </h3>
                <p className="text-xs text-slate-500 mt-0.5">
                  Elapsed Time: {inspectedRecord.timeSeconds}s (~{inspectedRecord.timeHours} hrs) • Amount: ${inspectedRecord.amount.toFixed(2)}
                </p>
              </div>

              <button
                type="button"
                onClick={() => setInspectedRecord(null)}
                className="text-slate-400 hover:text-slate-200 p-1.5 rounded-lg hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-5 space-y-4 overflow-y-auto flex-1 text-xs">
              {inspectedRecord.notableDeviations.length > 0 && (
                <div className="p-3.5 rounded-xl bg-rose-500/5 border border-rose-500/20 text-rose-300 space-y-1">
                  <div className="font-semibold flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4 text-rose-400" />
                    <span>Notable PCA Coordinate Deviations</span>
                  </div>
                  {inspectedRecord.notableDeviations.map((dev) => (
                    <div key={dev.feature} className="text-[11px] text-slate-300 font-mono">
                      • {dev.feature} = {dev.value} ({dev.significance})
                    </div>
                  ))}
                </div>
              )}

              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2">
                  Full 30 Feature Vector Coordinates
                </h4>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 font-mono text-[11px]">
                  {Object.entries(inspectedRecord.features).map(([feat, val]) => (
                    <div key={feat} className="p-2 rounded bg-slate-900/60 border border-slate-800">
                      <div className="text-[9px] text-slate-500 font-sans">{feat}</div>
                      <div className={`mt-0.5 font-medium truncate ${
                        feat === 'Amount' ? 'text-emerald-400' : Math.abs(val) > 3 ? 'text-sky-300' : 'text-slate-300'
                      }`}>
                        {val.toFixed(2)}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-slate-800 bg-slate-900/30 flex justify-end">
              <Button variant="secondary" size="sm" onClick={() => setInspectedRecord(null)}>
                Close Record
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL: Upload Dataset CSV or Local Path */}
      {showUploadModal && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#111724] border border-slate-800 rounded-2xl max-w-lg w-full p-6 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-sm font-semibold text-slate-100">Load European Credit Card Dataset</h3>
                <p className="text-xs text-slate-500 mt-0.5">Upload a CSV file or specify a local filesystem path</p>
              </div>
              <button
                type="button"
                onClick={() => setShowUploadModal(false)}
                className="text-slate-400 hover:text-slate-200"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {uploadError && (
              <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-xs">
                {uploadError}
              </div>
            )}

            {uploadSuccess && (
              <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-emerald-300 text-xs">
                {uploadSuccess}
              </div>
            )}

            {/* Option A: Drag & Drop / File Select */}
            <div className="space-y-2">
              <label className="text-xs font-semibold text-slate-300 block">
                Option 1: Upload CSV File
              </label>
              <label className="border border-dashed border-slate-700 hover:border-slate-500 rounded-xl p-6 flex flex-col items-center justify-center cursor-pointer bg-slate-900/40 transition-colors">
                <Upload className="w-6 h-6 text-slate-400 mb-2" />
                <span className="text-xs font-medium text-slate-300">Click to select creditcard.csv</span>
                <span className="text-[10px] text-slate-500 mt-0.5">Requires Time, V1-V28, Amount, Class</span>
                <input
                  type="file"
                  accept=".csv"
                  onChange={handleFileUpload}
                  disabled={isUploading}
                  className="hidden"
                />
              </label>
            </div>

            <div className="relative flex py-1 items-center">
              <div className="flex-grow border-t border-slate-800"></div>
              <span className="flex-shrink mx-3 text-slate-500 text-[10px] uppercase font-mono">OR</span>
              <div className="flex-grow border-t border-slate-800"></div>
            </div>

            {/* Option B: Local Server Path */}
            <div className="space-y-2 text-xs">
              <label className="font-semibold text-slate-300 block">
                Option 2: Local Server File Path
              </label>
              <div className="flex items-center gap-2">
                <input
                  type="text"
                  placeholder="/Users/.../creditcard.csv or ./backend/data/creditcard.csv"
                  value={localPathInput}
                  onChange={(e) => setLocalPathInput(e.target.value)}
                  className="bg-slate-900 border border-slate-800 rounded-lg p-2 text-xs text-slate-200 flex-1 focus:outline-none"
                />
                <Button
                  variant="primary"
                  size="sm"
                  onClick={handleLoadFromPath}
                  isLoading={isUploading}
                >
                  Load Path
                </Button>
              </div>
            </div>

            <div className="pt-2 flex justify-end">
              <Button variant="ghost" size="sm" onClick={() => setShowUploadModal(false)}>
                Cancel
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
