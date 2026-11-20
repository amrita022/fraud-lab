import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Database,
  Cpu,
  FlaskConical,
  BarChart3,
  ShieldCheck,
  ShieldAlert,
  ArrowRight,
  Play,
  GitCompare,
  Layers,
  History,
  CheckCircle2,
  Clock,
  Sparkles,
  Zap,
  Award,
  GraduationCap
} from 'lucide-react';
import {
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
  Tooltip as RechartsTooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts';
import { MetricCard } from '../components/ui/MetricCard';
import { Button } from '../components/ui/Button';
import { Card } from '../components/ui/Card';
import { api } from '../services/api';
import { DatasetSummary, ExperimentRun } from '../types';

export const Overview: React.FC = () => {
  const navigate = useNavigate();
  const [dataset, setDataset] = useState<DatasetSummary | null>(null);
  const [experiments, setExperiments] = useState<ExperimentRun[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    let isMounted = true;
    const loadOverviewData = async () => {
      try {
        const [datasetRes, experimentsRes] = await Promise.allSettled([
          api.getDatasetSummary(),
          api.getExperiments(),
        ]);

        if (isMounted) {
          if (datasetRes.status === 'fulfilled') {
            setDataset(datasetRes.value);
          }
          if (experimentsRes.status === 'fulfilled') {
            setExperiments(experimentsRes.value);
          }
        }
      } catch (err) {
        console.warn('Overview data fetch notice:', err);
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    loadOverviewData();
    return () => {
      isMounted = false;
    };
  }, []);

  const totalSamples = dataset?.totalSamples || 284807;
  const fraudCount = dataset?.fraudulentCount || 492;
  const legitCount = dataset?.legitimateCount || (totalSamples - fraudCount);
  const fraudPct = dataset?.fraudPercentage || 0.172;

  // Donut chart data for class distribution
  const fraudDistributionData = [
    { name: 'Legitimate (Class 0)', value: legitCount, color: '#10b981', percentage: (100 - fraudPct).toFixed(3) },
    { name: 'Fraudulent (Class 1)', value: fraudCount, color: '#f43f5e', percentage: fraudPct.toFixed(3) },
  ];

  // Model category distribution
  const modelCategoryData = [
    { category: 'Classical ML', implemented: 3, researchOnly: 0, models: 'LR, RF, XGBoost' },
    { category: 'Deep Learning', implemented: 2, researchOnly: 0, models: 'Autoencoder, LSTM' },
    { category: 'Emerging AI', implemented: 2, researchOnly: 0, models: 'GNN, ProtoNet' },
  ];

  const latestRun = experiments.length > 0 ? experiments[0] : null;

  // Synchronized Best Model computation using the active latest experiment (latestRun)
  // Multi-tier academic ranking:
  // 1. PR-AUC (AUPRC - primary metric under extreme imbalance)
  // 2. F1-Score (balance of Precision and Recall at operational decision threshold)
  // 3. Precision (minimizing false positive cardholder friction)
  // 4. ROC-AUC (overall separation power)
  // 5. Inference Latency (real-time transaction speed)
  let topModelDisplay = 'XGBoost';
  let topModelSubtitle = 'PR-AUC: 0.865 (Baseline Benchmark)';
  let topModelRunId = '';

  if (latestRun && latestRun.results && Object.keys(latestRun.results).length > 0) {
    topModelRunId = latestRun.id;
    const modelEntries = Object.entries(latestRun.results).map(([id, data]) => ({
      id,
      name: data.modelName || id,
      prAuc: typeof data.prAuc === 'number' ? data.prAuc : 0,
      f1Score: typeof data.f1Score === 'number' ? data.f1Score : 0,
      precision: typeof data.precision === 'number' ? data.precision : 0,
      recall: typeof data.recall === 'number' ? data.recall : 0,
      rocAuc: typeof data.rocAuc === 'number' ? data.rocAuc : 0,
      latencyMs: typeof data.inferenceLatencyMs === 'number' ? data.inferenceLatencyMs : 999,
    }));

    // Find highest PR-AUC
    const maxPrAuc = Math.max(...modelEntries.map((m) => m.prAuc));
    const prAucWinners = modelEntries.filter((m) => Math.abs(m.prAuc - maxPrAuc) < 1e-4);

    if (prAucWinners.length === 1) {
      const winner = prAucWinners[0];
      topModelDisplay = winner.name;
      topModelSubtitle = `PR-AUC: ${winner.prAuc.toFixed(3)} (F1: ${winner.f1Score.toFixed(3)})`;
    } else {
      // Tie on PR-AUC -> Use F1-Score as secondary tie-breaker
      const maxF1 = Math.max(...prAucWinners.map((m) => m.f1Score));
      const f1Winners = prAucWinners.filter((m) => Math.abs(m.f1Score - maxF1) < 1e-4);

      if (f1Winners.length === 1) {
        const winner = f1Winners[0];
        topModelDisplay = winner.name;
        topModelSubtitle = `PR-AUC: ${winner.prAuc.toFixed(3)} (F1: ${winner.f1Score.toFixed(3)} • Tie-break)`;
      } else {
        // Tie on PR-AUC and F1 -> Use Precision as tertiary tie-breaker
        const maxPrec = Math.max(...f1Winners.map((m) => m.precision));
        const precWinners = f1Winners.filter((m) => Math.abs(m.precision - maxPrec) < 1e-4);

        if (precWinners.length === 1) {
          const winner = precWinners[0];
          topModelDisplay = winner.name;
          topModelSubtitle = `PR-AUC: ${winner.prAuc.toFixed(3)} (Prec: ${(winner.precision * 100).toFixed(1)}% • Tie-break)`;
        } else {
          // Authentic tie across all detection metrics (e.g. XGBoost & Random Forest)
          precWinners.sort((a, b) => a.latencyMs - b.latencyMs);
          const tiedNames = precWinners.map((m) => {
            if (m.name.toLowerCase().includes('random forest')) return 'RF';
            if (m.name.toLowerCase().includes('xgboost')) return 'XGB';
            if (m.name.toLowerCase().includes('logistic regression')) return 'LR';
            return m.name;
          });

          topModelDisplay = tiedNames.length <= 2 ? `${tiedNames.join(' & ')} (Tie)` : 'Multiple (Tie)';
          topModelSubtitle = `PR-AUC: ${maxPrAuc.toFixed(3)} • F1: ${maxF1.toFixed(3)} (Tied 1st)`;
        }
      }
    }
  }

  const workspaceCards = [
    {
      title: 'Dataset Explorer',
      description: 'Analyze class distribution, high-dimensional PCA properties, and SMOTE resampling.',
      icon: <Database className="w-4 h-4 text-sky-400" />,
      path: '/dataset',
    },
    {
      title: 'Model Laboratory',
      description: 'Inspect classical ML, deep neural representations, and theoretical emerging AI.',
      icon: <Cpu className="w-4 h-4 text-indigo-400" />,
      path: '/models',
    },
    {
      title: 'Experiment Runner',
      description: 'Execute reproducible training runs with custom split ratios and imbalance treatments.',
      icon: <FlaskConical className="w-4 h-4 text-emerald-400" />,
      path: '/experiments',
    },
    {
      title: 'Comparative Analysis',
      description: 'Evaluate cross-model PR-AUC, ROC curves, latency constraints, and financial loss tradeoffs.',
      icon: <BarChart3 className="w-4 h-4 text-pink-400" />,
      path: '/comparison',
    },
    {
      title: 'Fraud Detection',
      description: 'Run single-transaction scoring or batch CSV streams against live serialized models.',
      icon: <Zap className="w-4 h-4 text-amber-400" />,
      path: '/detection',
    },
    {
      title: 'Research & Methodology',
      description: 'Academic seminar synthesis addressing the 7 core questions, loss mathematics, and SDGs.',
      icon: <GraduationCap className="w-4 h-4 text-purple-400" />,
      path: '/research',
    },
  ];

  return (
    <div className="space-y-8">
      {/* 1. Compact Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <h1 className="text-xl font-semibold tracking-tight text-slate-100">
              Financial Fraud Detection Research
            </h1>
            <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-medium bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              {dataset ? 'Dataset Active' : 'System Initialized'}
            </span>
          </div>
          <p className="text-xs text-slate-400 max-w-xl">
            An academic bench evaluating Classical ML, Deep Learning, and Emerging AI under extreme class imbalance (578:1 skew).
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <Button
            variant="secondary"
            size="md"
            icon={<GitCompare className="w-3.5 h-3.5" />}
            onClick={() => navigate('/comparison')}
          >
            Compare Models
          </Button>
          <Button
            variant="primary"
            size="md"
            icon={<Play className="w-3.5 h-3.5" />}
            onClick={() => navigate('/experiments')}
          >
            Run Experiment
          </Button>
        </div>
      </div>

      {/* 2. Primary Research Metrics (5 cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        <MetricCard
          label="Total Transactions"
          value={totalSamples.toLocaleString()}
          subtitle="48-hour card observation pool"
          icon={<Database className="w-4 h-4" />}
          loading={loading}
        />
        <MetricCard
          label="Fraudulent Transactions"
          value={fraudCount.toLocaleString()}
          subtitle={`${fraudPct}% minority prevalence`}
          icon={<ShieldAlert className="w-4 h-4" />}
          variant="fraud"
          loading={loading}
        />
        <MetricCard
          label="Legitimate Transactions"
          value={legitCount.toLocaleString()}
          subtitle="99.828% majority baseline"
          icon={<ShieldCheck className="w-4 h-4" />}
          loading={loading}
        />
        <MetricCard
          label="Implemented Models"
          value="7 Core"
          subtitle="All Classical, DL & Emerging live"
          icon={<Cpu className="w-4 h-4" />}
          loading={loading}
        />
        <MetricCard
          label="Best Model (PR-AUC)"
          value={topModelDisplay}
          subtitle={topModelSubtitle}
          icon={<Award className="w-4 h-4 text-amber-400" />}
          variant="accent"
          loading={loading}
        />
      </div>

      {/* 3. Distribution Visualizations Section (Two Columns) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Extreme Class Imbalance Donut Chart */}
        <div className="lg:col-span-6">
          <Card
            title="Class Imbalance Distribution (The Accuracy Paradox)"
            subtitle="Severe 578:1 skew between legitimate card spending and fraudulent chargebacks"
          >
            <div className="flex flex-col sm:flex-row items-center justify-between gap-6 pt-2">
              <div className="w-48 h-48 relative shrink-0">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={fraudDistributionData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={52}
                      outerRadius={78}
                      paddingAngle={4}
                      stroke="none"
                    >
                      {fraudDistributionData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <RechartsTooltip
                      content={({ active, payload }) => {
                        if (active && payload && payload.length) {
                          const data = payload[0].payload;
                          return (
                            <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-700/80 shadow-xl text-xs font-sans">
                              <div className="font-semibold text-slate-200">{data.name}</div>
                              <div className="font-mono text-sky-400 mt-1">
                                {data.value.toLocaleString()} transactions ({data.percentage}%)
                              </div>
                            </div>
                          );
                        }
                        return null;
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
                {/* Center Label */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <span className="text-[10px] uppercase font-semibold text-slate-400">Class Skew</span>
                  <span className="text-sm font-bold font-mono text-slate-100">578 : 1</span>
                </div>
              </div>

              {/* Legend & Theoretical Summary */}
              <div className="space-y-3 text-xs w-full">
                <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
                    <span className="text-slate-300 font-medium">Legitimate Transactions</span>
                  </div>
                  <span className="font-mono text-emerald-400 font-semibold">
                    {legitCount.toLocaleString()} (99.83%)
                  </span>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-900/60 border border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-rose-400" />
                    <span className="text-slate-300 font-medium">Fraudulent Transactions</span>
                  </div>
                  <span className="font-mono text-rose-400 font-semibold">
                    {fraudCount.toLocaleString()} (0.17%)
                  </span>
                </div>

                <p className="text-[11px] text-slate-400 leading-relaxed pt-1">
                  <span className="text-amber-400 font-medium">Why PR-AUC is Mandatory:</span> A naive model predicting &ldquo;Legitimate&rdquo; for all inputs achieves 99.828% standard accuracy but zero fraud interception. Area Under Precision-Recall Curve (PR-AUC) evaluates precision exclusively on the positive minority class without distortion from true negatives.
                </p>
              </div>
            </div>
          </Card>
        </div>

        {/* Right Column: Model Category Architecture Coverage */}
        <div className="lg:col-span-6">
          <Card
            title="Algorithm Scope & Implementation Coverage"
            subtitle="7 models spanning 3 paradigms benchmarked under identical holdout criteria"
          >
            <div className="h-48 pt-2">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={modelCategoryData} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" horizontal={false} />
                  <XAxis type="number" domain={[0, 4]} stroke="#64748b" tick={{ fontSize: 11 }} />
                  <YAxis type="category" dataKey="category" stroke="#94a3b8" tick={{ fontSize: 11 }} />
                  <RechartsTooltip
                    content={({ active, payload }) => {
                      if (active && payload && payload.length) {
                        const d = payload[0].payload;
                        return (
                          <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-700/80 shadow-xl text-xs font-sans">
                            <div className="font-semibold text-slate-200">{d.category}</div>
                            <div className="text-sky-400 font-mono mt-1">
                              Implemented: {d.implemented} | Research: {d.researchOnly}
                            </div>
                            <div className="text-slate-400 text-[11px] mt-0.5">Models: {d.models}</div>
                          </div>
                        );
                      }
                      return null;
                    }}
                  />
                  <Bar dataKey="implemented" name="Implemented (Trained)" fill="#0ea5e9" radius={[0, 4, 4, 0]} barSize={16} />
                  <Bar dataKey="researchOnly" name="Research Extensions" fill="#8b5cf6" radius={[0, 4, 4, 0]} barSize={16} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center text-xs pt-3 border-t border-slate-800">
              <div className="p-2 rounded bg-slate-900/40 border border-slate-800">
                <div className="text-[10px] text-slate-400 font-medium">Classical ML (3)</div>
                <div className="text-xs text-sky-400 font-mono mt-0.5">LR, RF, XGB</div>
              </div>
              <div className="p-2 rounded bg-slate-900/40 border border-slate-800">
                <div className="text-[10px] text-slate-400 font-medium">Deep Learning (2)</div>
                <div className="text-xs text-indigo-400 font-mono mt-0.5">Autoencoder, LSTM</div>
              </div>
              <div className="p-2 rounded bg-slate-900/40 border border-slate-800">
                <div className="text-[10px] text-slate-400 font-medium">Emerging AI (2)</div>
                <div className="text-xs text-purple-400 font-mono mt-0.5">GNN, Meta-Learning</div>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* 4. Latest Experiment Banner (If experiments exist) */}
      {latestRun && (
        <div className="p-4 rounded-xl border border-sky-500/20 bg-sky-500/5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-sky-500/10 border border-sky-500/20 flex items-center justify-center shrink-0">
              <History className="w-4 h-4 text-sky-400" />
            </div>
            <div>
              <div className="text-xs font-semibold text-slate-200 flex items-center gap-2">
                <span>Latest Experiment: {latestRun.id}</span>
                <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-sky-500/10 text-sky-300 border border-sky-500/20">
                  {latestRun.imbalanceStrategy}
                </span>
              </div>
              <p className="text-[11px] text-slate-400 mt-0.5">
                Executed {new Date(latestRun.timestamp).toLocaleDateString()} with {Object.keys(latestRun.results || {}).length} models evaluated on holdout test partition ({latestRun.totalSamples?.toLocaleString()} samples).
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <Button
              variant="secondary"
              size="sm"
              icon={<GitCompare className="w-3.5 h-3.5" />}
              onClick={() => navigate('/comparison')}
            >
              View Matrix
            </Button>
            <Button
              variant="primary"
              size="sm"
              icon={<Play className="w-3.5 h-3.5" />}
              onClick={() => navigate('/experiments')}
            >
              New Experiment
            </Button>
          </div>
        </div>
      )}

      {/* 5. Research Workspace Navigation (6 interactive cards) */}
      <div>
        <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
          Research Modules & Navigation
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {workspaceCards.map((card) => (
            <button
              key={card.title}
              type="button"
              onClick={() => navigate(card.path)}
              className="group p-5 rounded-xl border border-slate-800/80 bg-[#111724] hover:bg-[#141C2C] hover:border-slate-700/80 text-left transition-all duration-150 flex flex-col justify-between"
            >
              <div>
                <div className="w-8 h-8 rounded-lg bg-slate-800/60 border border-slate-700/60 flex items-center justify-center mb-3 group-hover:border-slate-600 transition-colors">
                  {card.icon}
                </div>
                <h3 className="text-sm font-semibold text-slate-100 group-hover:text-sky-300 transition-colors">
                  {card.title}
                </h3>
                <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                  {card.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-800/60 flex items-center justify-between text-xs text-slate-500 group-hover:text-slate-300 transition-colors">
                <span>Enter workspace</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </div>
            </button>
          ))}
        </div>
      </div>

      {/* 6. Recent Experiment Activity Table */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
            Recent Benchmark Experiments
          </h2>
          {experiments.length > 0 && (
            <button
              type="button"
              onClick={() => navigate('/experiments')}
              className="text-xs text-sky-400 hover:text-sky-300 font-medium transition-colors"
            >
              View all experiments &rarr;
            </button>
          )}
        </div>

        {experiments.length === 0 ? (
          <div className="p-8 rounded-xl border border-dashed border-slate-800 bg-[#111724]/40 text-center">
            <FlaskConical className="w-6 h-6 text-slate-600 mx-auto mb-2" />
            <div className="text-xs font-medium text-slate-300">No experiments recorded yet</div>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              Execute your first benchmark suite to compare classical and deep learning models under class imbalance.
            </p>
            <div className="mt-4">
              <Button
                variant="primary"
                size="sm"
                icon={<Play className="w-3.5 h-3.5" />}
                onClick={() => navigate('/experiments')}
              >
                Launch First Experiment
              </Button>
            </div>
          </div>
        ) : (
          <div className="rounded-xl border border-slate-800/80 bg-[#111724] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-800/80 text-slate-400 font-medium bg-slate-900/30">
                    <th className="px-5 py-3">Run ID</th>
                    <th className="px-5 py-3">Date</th>
                    <th className="px-5 py-3">Resampling Treatment</th>
                    <th className="px-5 py-3">Models Evaluated</th>
                    <th className="px-5 py-3">Top PR-AUC</th>
                    <th className="px-5 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60 font-mono">
                  {experiments.slice(0, 5).map((run) => {
                    const topPr = Object.values(run.results || {}).reduce(
                      (max, m) => (m.prAuc > max ? m.prAuc : max),
                      0
                    );

                    return (
                      <tr key={run.id} className="hover:bg-slate-800/30 transition-colors">
                        <td className="px-5 py-3 text-slate-200 font-medium font-mono">
                          {run.id}
                        </td>
                        <td className="px-5 py-3 text-slate-400 font-sans">
                          {new Date(run.timestamp).toLocaleDateString()} {new Date(run.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                        </td>
                        <td className="px-5 py-3">
                          <span className="px-2 py-0.5 rounded bg-slate-800 text-slate-300 font-mono text-[11px] border border-slate-700/60">
                            {run.imbalanceStrategy}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-slate-300 font-sans">
                          {Object.keys(run.results || {}).length} models
                        </td>
                        <td className="px-5 py-3 text-sky-400 font-bold">
                          {topPr > 0 ? topPr.toFixed(3) : '—'}
                        </td>
                        <td className="px-5 py-3 text-right font-sans">
                          <button
                            type="button"
                            onClick={() => navigate('/comparison')}
                            className="text-slate-400 hover:text-slate-200 text-xs font-medium"
                          >
                            Inspect &rarr;
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
