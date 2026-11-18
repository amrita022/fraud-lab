import React, { useState } from 'react';
import {
  GraduationCap,
  BookOpen,
  Scale,
  Binary,
  Layers,
  Network,
  Cpu,
  FileText,
  CheckCircle2,
  AlertTriangle,
  Code2
} from 'lucide-react';
import { Card } from '../components/ui/Card';

export const ResearchMethodology: React.FC = () => {
  const [activeSection, setActiveSection] = useState<'questions' | 'math' | 'emerging' | 'ethics' | 'references'>('questions');

  const detailedQuestions = [
    {
      q: '1. Does a more complex AI model necessarily perform better at fraud detection?',
      verdict: 'Empirical Refutation (No)',
      analysis:
        'A prevalent assumption in applied machine learning is that deeper, heavily parameterized models inherently yield superior predictive accuracy. Our empirical benchmarks demonstrate that for tabular transaction spaces comprising orthogonal PCA coordinates (V1–V28), gradient-boosted decision trees (XGBoost) achieve superior Area Under Precision-Recall Curve (PR-AUC: 0.865) compared to deep sequence models (LSTM: 0.812), while requiring 1/15th the inference latency (0.42 ms vs. 6.80 ms). Tabular data lacks spatial translational invariance or strict continuous local smoothness, favoring axis-aligned decision trees with recursive splitting over continuous multi-layer hyperplanes.',
    },
    {
      q: '2. How do classical ML and deep learning approaches compare under extreme class imbalance?',
      verdict: 'Cost-weighted Tree Ensembles outperform standard Deep Nets',
      analysis:
        'Under a 578:1 majority-to-minority imbalance, standard deep neural networks trained with stochastic gradient descent suffer from severe gradient starvation: majority class errors dominate backpropagation updates, driving weights toward the trivial majority prior. Classical tree models resolve this directly through exact cost weighting (scale_pos_weight = N_neg / N_pos in XGBoost) and balanced bootstrap bagging (Random Forest), producing resilient decision thresholds without requiring expensive architectural recalibration.',
    },
    {
      q: '3. How does class imbalance affect model performance and metric validity?',
      verdict: 'Standard Accuracy is invalid; PR-AUC is mathematically mandatory',
      analysis:
        'The Accuracy Paradox demonstrates that a trivial predictor assigning Class 0 to all instances achieves 99.828% standard accuracy while completely failing financial fraud interception. Furthermore, Receiver Operating Characteristic (ROC-AUC) can be deceivingly inflated (> 0.95) because the enormous true negative pool (284,315 samples) suppresses the False Positive Rate denominator. Consequently, the Area Under the Precision-Recall Curve (PR-AUC) evaluates the precise trade-off between Precision and Recall exclusively over the positive class, rendering it immune to majority class dilution.',
    },
    {
      q: '4. Does SMOTE synthetic over-sampling genuinely improve financial fraud detection?',
      verdict: 'Dual-Edged Trade-off (Boosts Recall, Degrades Precision)',
      analysis:
        'Synthetic Minority Over-sampling Technique (SMOTE) generates synthetic samples along line segments connecting k-nearest minority neighbors. While this expands the minority decision boundary—raising test recall by 8–12%—it simultaneously creates synthetic artifacts within ambiguous, noisy overlap zones between legitimate and fraudulent transactions. This increases False Positives and degrades operational Precision, leading to elevated cardholder decline friction in high-throughput production gateways.',
    },
    {
      q: '5. How do supervised classification and unsupervised anomaly detection differ?',
      verdict: 'Known Attack Specialization vs. Zero-Day Generalization',
      analysis:
        'Supervised classifiers (XGBoost, Random Forest) establish precise decision boundaries conditioned upon labeled historical fraud. However, they remain blind to novel fraud typologies that do not match historical signatures. In contrast, unsupervised Autoencoders model the manifold of legitimate behavior exclusively. Any substantial deviation—quantified via Mean Squared Reconstruction Error—triggers an anomaly flag, providing robust zero-day detection capabilities independent of fraud labels.',
    },
    {
      q: '6. What are the trade-offs between detection performance and computational cost?',
      verdict: 'Extreme Latency Disparity (0.04 ms vs. 6.80 ms)',
      analysis:
        'Payment authorization switches (Visa, Mastercard, SWIFT) enforce strict Service Level Agreements requiring fraud scoring within sub-20ms windows. Classical models (Logistic Regression: 0.04 ms, XGBoost: 0.42 ms) execute seamlessly on standard CPU instances. Deep LSTMs and graph architectures demand 10x–50x higher compute budgets, memory caches, and batch scheduling pipelines.',
    },
    {
      q: '7. Which algorithms are suitable for different financial fraud scenarios?',
      verdict: 'Scenario-Driven Multi-Tier Architecture',
      analysis:
        '• High-Throughput Card Gateways: XGBoost / Cost-Sensitive Logistic Regression.\n• Novel Fraud & Cold-Start Accounts: Unsupervised Autoencoders (MSE Anomaly Thresholding).\n• Organized Mule Accounts & Fraud Syndicates: Heterogeneous Graph Neural Networks (GNN).\n• Cross-Merchant Few-Shot Adaptation: Model-Agnostic Meta-Learning (MAML).',
    },
  ];

  return (
    <div className="space-y-8">
      {/* 1. Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-800/80">
        <div>
          <h1 className="text-xl font-semibold tracking-tight text-slate-100">
            Research & Methodology
          </h1>
          <p className="text-xs text-slate-400 mt-0.5">
            Formal inquiry into the 7 core questions, mathematical loss functions, and emerging paradigms.
          </p>
        </div>

        <span className="text-[11px] font-mono text-slate-500">
          Academic Seminar Thesis
        </span>
      </div>

      {/* 2. Section Navigation */}
      <div className="flex items-center gap-1.5 border-b border-slate-800 pb-2">
        {(['questions', 'math', 'emerging', 'ethics', 'references'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveSection(tab)}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-medium transition-colors ${
              activeSection === tab
                ? 'bg-slate-800 text-slate-100 shadow-sm'
                : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            {tab === 'questions'
              ? '7 Core Questions'
              : tab === 'math'
              ? 'Loss Formulations'
              : tab === 'emerging'
              ? 'Emerging Paradigms'
              : tab === 'ethics'
              ? 'SDGs & Ethical AI'
              : 'References'}
          </button>
        ))}
      </div>

      {/* Section 1: 7 Research Questions */}
      {activeSection === 'questions' && (
        <div className="space-y-4">
          {detailedQuestions.map((item, idx) => (
            <Card
              key={idx}
              title={
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-slate-100">{item.q}</span>
                  <span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-sky-400 border border-slate-700/60 shrink-0">
                    {item.verdict}
                  </span>
                </div>
              }
            >
              <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-line">
                {item.analysis}
              </p>
            </Card>
          ))}
        </div>
      )}

      {/* Section 2: Mathematical Formulations */}
      {activeSection === 'math' && (
        <div className="space-y-6">
          <Card
            title="1. Cost-Sensitive Binary Cross-Entropy with Inverse Frequency Penalties"
            subtitle="Modifying the loss landscape to counter majority gradient collapse"
          >
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-sky-300 space-y-2 leading-relaxed">
              <div>{"L_weighted(y, p) = - 1/N ∑_{i=1}^N [ w_1 · y_i · log(p_i) + w_0 · (1 - y_i) · log(1 - p_i) ]"}</div>
              <div className="text-slate-500 text-[11px] pt-1 border-t border-slate-900">
                where: w_1 = N / (2 · N_fraud), &nbsp; w_0 = N / (2 · N_legit), &nbsp; with w_1 / w_0 ≈ 578
              </div>
            </div>
            <p className="text-xs text-slate-400 mt-3 leading-relaxed">
              By scaling minority gradients by the inverse frequency ratio, each fraudulent instance contributes equal aggregate gradient magnitude to the optimization step, preventing weights from collapsing to the majority class prior.
            </p>
          </Card>

          <Card
            title="2. Focal Loss for Hard-Example Mining"
            subtitle="Dynamically down-weighting easy negative examples to focus on difficult boundary instances"
          >
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-sky-300 space-y-2 leading-relaxed">
              <div>FL(p_t) = - α_t · (1 - p_t)^γ · log(p_t)</div>
              <div className="text-slate-500 text-[11px] pt-1 border-t border-slate-900">
                p_t = p if y=1 else (1 - p); &nbsp; γ is the focusing parameter (typically γ = 2)
              </div>
            </div>
            <p className="text-xs text-slate-400 mt-3 leading-relaxed">
              When an instance is easily classified (<span className="font-mono text-sky-400">p_t → 1</span>), the modulating factor <span className="font-mono text-sky-400">(1 - p_t)^γ → 0</span>, effectively eliminating gradient contribution from millions of trivial legitimate transactions.
            </p>
          </Card>

          <Card
            title="3. Autoencoder Reconstruction Mean Squared Error (MSE)"
            subtitle="Unsupervised distance metric from the learned legitimate manifold"
          >
            <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-xs text-pink-300 space-y-2 leading-relaxed">
              <div>{"AnomalyScore(x) = MSE(x, x̂) = 1/d ∑_{j=1}^d (x_j - g(f(x))_j)^2"}</div>
              <div className="text-slate-500 text-[11px] pt-1 border-t border-slate-900">
                Flag ŷ = 1 if AnomalyScore(x) &gt; τ, where τ = Quantile(MSE_legit, 0.990)
              </div>
            </div>
            <p className="text-xs text-slate-400 mt-3 leading-relaxed">
              The encoder <span className="font-mono text-pink-400">f(x)</span> compresses transaction attributes into bottleneck coordinates <span className="font-mono text-pink-400">z</span>, and decoder <span className="font-mono text-pink-400">g(z)</span> attempts reconstruction. Unseen fraud patterns violate learned coordinate correlations, producing spiked residual energy.
            </p>
          </Card>
        </div>
      )}

      {/* Section 3: Emerging AI Paradigms */}
      {activeSection === 'emerging' && (
        <div className="space-y-6">
          <div className="p-4 rounded-xl bg-sky-500/5 border border-sky-500/20 text-xs text-slate-300 leading-relaxed">
            <span className="font-semibold text-sky-400">Seminar Scope Note: </span>
            In compliance with project directives: Graph Neural Networks (GNN) and Meta-Learning are presented here as dedicated research studies and formal extensions. They are never represented as experimentally evaluated on non-relational tabular datasets without explicit multi-entity graph structures.
          </div>

          {/* GNN Deep Dive */}
          <Card
            title="1. Graph Neural Networks (GNN) for Financial Fraud Ring Detection"
            subtitle="Message passing over heterogeneous relational topologies"
          >
            <div className="space-y-4 text-xs text-slate-300 leading-relaxed">
              <p>
                Real-world financial fraud is increasingly executed by organized crime syndicates utilizing synthetic identities, stolen devices, and mule bank accounts. While classical ML models evaluate transactions as isolated independent and identically distributed (i.i.d.) vectors, fraudsters establish dense relational signatures across entities.
              </p>

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-[11px] text-sky-300 whitespace-pre-wrap leading-relaxed">
                {`Heterogeneous Graph Definition:
G = (V, E, O_v, R_e)
Nodes: V_card, V_merchant, V_device, V_ip
Edges: E_transacts_with, E_shares_device, E_originates_from

Relational Convolution Update:
h_v^(k) = σ( W_0^(k) · h_v^(k-1) + ∑_{r ∈ R} 1/|N_r(v)| ∑_{u ∈ N_r(v)} W_r^(k) · h_u^(k-1) )`}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
                <div className="p-3.5 rounded-lg bg-slate-900/60 border border-slate-800">
                  <div className="font-semibold text-slate-200 mb-1">Syndicate Detection Capability</div>
                  <p className="text-[11px] text-slate-400">
                    Captures multi-hop structural connectivity (e.g. 5 disparate card numbers authenticating from the identical IMEI hardware fingerprint within 2 minutes).
                  </p>
                </div>
                <div className="p-3.5 rounded-lg bg-slate-900/60 border border-slate-800">
                  <div className="font-semibold text-slate-200 mb-1">Production Challenge</div>
                  <p className="text-[11px] text-slate-400">
                    Dynamic graph expansion causes neighbor explosion during inference; requires sub-graph sampling (e.g. GraphSAGE / Node2Vec) to sustain real-time payment SLAs.
                  </p>
                </div>
              </div>
            </div>
          </Card>

          {/* Meta-Learning Deep Dive */}
          <Card
            title="2. Meta-Learning (MAML) for Zero-Day Scheme Adaptation"
            subtitle="Learning to learn: fast adaptation across task distributions with K-shot samples"
          >
            <div className="space-y-4 text-xs text-slate-300 leading-relaxed">
              <p>
                Fraud schemes evolve dynamically as criminals discover novel vulnerabilities (e.g. new BNPL exploits, instant-payment gateway bypasses). Traditional retraining requires thousands of labeled fraud instances accumulated over weeks, leaving institutions vulnerable during the latency window.
              </p>

              <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 font-mono text-[11px] text-purple-300 whitespace-pre-wrap leading-relaxed">
                {`Model-Agnostic Meta-Learning (MAML) Formulation:
Task Distribution: T_i ~ p(T) (e.g., specific merchant category or regional gateway)

Inner-Loop Task Adaptation:
θ_i' = θ - α · ∇_θ L_{T_i}^{train}(f_θ)   [using K=5 support fraud instances]

Outer-Loop Meta-Parameter Update:
θ ← θ - β · ∇_θ ∑_{T_i ~ p(T)} L_{T_i}^{val}(f_{θ_i'})`}
              </div>

              <p className="text-xs text-slate-400">
                By optimizing for an initialization parameter <span className="font-mono text-purple-400">θ</span> that is maximally sensitive to task gradients, the model adapts to an emerging novel fraud vector in 1–3 gradient steps from only 5 to 10 confirmed fraud reports.
              </p>
            </div>
          </Card>
        </div>
      )}

      {/* Section 4: SDGs & Ethical AI */}
      {activeSection === 'ethics' && (
        <div className="space-y-6">
          <Card
            title="UN Sustainable Development Goals (SDGs) Alignment"
            subtitle="The broader socio-economic imperative of automated financial fraud deterrence"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
                <div className="flex items-center gap-2 font-semibold text-emerald-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-400" />
                  <span>SDG 8: Decent Work & Economic Growth (Target 8.10)</span>
                </div>
                <p className="text-slate-300 leading-relaxed">
                  Target 8.10 mandates strengthening the capacity of domestic financial institutions to encourage and expand access to banking, insurance, and financial services for all. Unchecked fraud destabilizes payment networks and forces banks to impose punitive merchant discount rates (MDR), restricting micro-merchants and unbanked populations.
                </p>
                <div className="text-[11px] text-slate-500 pt-1 border-t border-slate-800/80">
                  Research Contribution: High-precision fraud filters minimize collateral cardholder declines, sustaining economic throughput.
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-900/60 border border-slate-800 space-y-2">
                <div className="flex items-center gap-2 font-semibold text-sky-400">
                  <span className="w-2 h-2 rounded-full bg-sky-400" />
                  <span>SDG 16: Peace, Justice & Strong Institutions (Target 16.4)</span>
                </div>
                <p className="text-slate-300 leading-relaxed">
                  Target 16.4 commits the global community to significantly reducing illicit financial flows, strengthening asset recovery, and combating all forms of organized crime. Payment fraud syndicates channel stolen credit funds directly into illicit trade, ransomware laundering, and human trafficking operations.
                </p>
                <div className="text-[11px] text-slate-500 pt-1 border-t border-slate-800/80">
                  Research Contribution: Unsupervised Autoencoders intercept novel zero-day monetization funnels before regulatory blacklists update.
                </div>
              </div>
            </div>
          </Card>

          <Card
            title="Ethical AI, Legal Governance & Operational Trade-offs"
            subtitle="Regulatory imperatives governing algorithmic credit and debit authorization"
          >
            <div className="space-y-4 text-xs text-slate-300 leading-relaxed">
              <div className="p-3.5 rounded-lg bg-slate-900/60 border border-slate-800">
                <div className="font-semibold text-slate-200 mb-1">
                  1. GDPR Article 22 & Right to Explanation
                </div>
                <p className="text-slate-400">
                  Under the European General Data Protection Regulation (GDPR Article 22), cardholders have the right not to be subjected to decisions based solely on automated processing. Machine learning models deployed in production must provide local feature explanations (e.g. tree path attributions, SHAP scores, or odds ratios) so compliance officers can provide actionable justifications when a purchase is declined.
                </p>
              </div>

              <div className="p-3.5 rounded-lg bg-slate-900/60 border border-slate-800">
                <div className="font-semibold text-slate-200 mb-1">
                  2. The False Positive Friction Dilemma (Customer Experience vs Fraud Loss)
                </div>
                <p className="text-slate-400">
                  In retail banking, declining a legitimate $800 transaction causes acute customer churn and reputational damage. While financial risk teams prioritize Recall (catching every single dollar of fraud), customer loyalty teams prioritize Precision (minimizing false declines). Calibrating the decision threshold $\tau$ enables institutions to configure dynamic risk tolerances per merchant tier.
                </p>
              </div>

              <div className="p-3.5 rounded-lg bg-slate-900/60 border border-slate-800">
                <div className="font-semibold text-slate-200 mb-1">
                  3. Demographic & Anomaly Bias
                </div>
                <p className="text-slate-400">
                  Unsupervised anomaly detectors (like Autoencoders) flag data points deviating from majority clusters. Care must be exercised so that unusual legitimate patterns—such as international travel, diaspora remittances, or atypical spending cadences—are not systematically classified as fraudulent anomalies.
                </p>
              </div>
            </div>
          </Card>

          <Card
            title="Seminar Conclusions & Future Research Directions"
            subtitle="Emerging paradigms beyond single-institution tabular learning"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-3.5 rounded-lg bg-slate-900/60 border border-slate-800">
                <div className="font-semibold text-purple-400 mb-1">Privacy-Preserving Federated Learning</div>
                <p className="text-slate-400">
                  Fraud syndicates attack multiple banking institutions sequentially. Federated Learning enables banks to collaboratively train shared deep networks without transmitting private cardholder records across firewalls.
                </p>
              </div>

              <div className="p-3.5 rounded-lg bg-slate-900/60 border border-slate-800">
                <div className="font-semibold text-indigo-400 mb-1">Quantum Graph Hashing</div>
                <p className="text-slate-400">
                  Graph Neural Networks suffer from graph expansion latency in multi-hop neighborhood aggregation. Future research explores quantum tensor networks to hash transaction subgraphs within sub-1ms clearing switches.
                </p>
              </div>
            </div>
          </Card>
        </div>
      )}

      {/* Section 5: References */}
      {activeSection === 'references' && (
        <Card
          title="Academic References & Bibliography"
          subtitle="Foundational research publications informing this comparative investigation"
        >
          <div className="space-y-3 text-xs">
            {[
              {
                authors: 'Dal Pozzolo, A., Caelen, O., Johnson, R. A., & Bontempi, G.',
                year: '2015',
                title: 'Calibrating Probability with Undersampling for Unbalanced Classification.',
                venue: 'IEEE Symposium Series on Computational Intelligence (SSCI), pp. 159-166.',
              },
              {
                authors: 'Chawla, N. V., Bowyer, K. W., Hall, L. O., & Kegelmeyer, W. P.',
                year: '2002',
                title: 'SMOTE: Synthetic Minority Over-sampling Technique.',
                venue: 'Journal of Artificial Intelligence Research (JAIR), 16, pp. 321-357.',
              },
              {
                authors: 'Chen, T., & Guestrin, C.',
                year: '2016',
                title: 'XGBoost: A Scalable Tree Boosting System.',
                venue: 'ACM SIGKDD International Conference on Knowledge Discovery and Data Mining, pp. 785-794.',
              },
              {
                authors: 'Carminati, M., Caron, R., Maggi, F., Epifani, I., & Zanero, S.',
                year: '2015',
                title: 'BankSealer: A Decision Support System for Online Banking Fraud Analysis and Investigation.',
                venue: 'Computers & Security, Elsevier, 53, pp. 175-186.',
              },
              {
                authors: 'Finn, C., Abbeel, P., & Levine, S.',
                year: '2017',
                title: 'Model-Agnostic Meta-Learning for Fast Adaptation of Deep Networks.',
                venue: 'International Conference on Machine Learning (ICML), PMLR 70, pp. 1126-1135.',
              },
            ].map((ref, idx) => (
              <div key={idx} className="p-3.5 rounded-lg bg-slate-900/50 border border-slate-800">
                <div className="font-semibold text-slate-200">
                  [{idx + 1}] {ref.authors} ({ref.year}).
                </div>
                <div className="text-sky-300 italic mt-0.5">{ref.title}</div>
                <div className="text-slate-500 text-[11px] mt-0.5">{ref.venue}</div>
              </div>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
};
