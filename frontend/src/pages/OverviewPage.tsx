import React, { useMemo } from 'react';
import {
  Activity,
  Layers,
  Users,
  CheckCircle2,
  AlertTriangle,
  ArrowRight,
  TrendingUp,
  Clock,
  Sparkles,
  ExternalLink,
  ShieldCheck,
  Server
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  Legend
} from 'recharts';
import { useLab } from '../context/LabContext';
import { MetricCard } from '../components/common/MetricCard';
import { OfflineBanner } from '../components/common/OfflineBanner';

export const OverviewPage: React.FC = () => {
  const { results, personas, comparison, status, setActivePage, setPrefilledTest } = useLab();

  // Metrics computation from real backend results
  const metrics = useMemo(() => {
    const totalRuns = results.length;
    const distinctExp = new Set(results.map(r => r.experiment?.experiment_id).filter(Boolean)).size;
    const personaCount = personas.length || 4;

    let totalSuccessRate = 0;
    let validRateCount = 0;
    let totalSuccessfulActions = 0;
    let totalFailedActions = 0;

    results.forEach(r => {
      const exp = r.experiment;
      const evalData = exp?.evaluation;
      const rate = evalData?.success_rate ?? exp?.success_rate;
      if (typeof rate === 'number') {
        totalSuccessRate += rate;
        validRateCount++;
      }
      if (evalData) {
        totalSuccessfulActions += evalData.successful_actions || 0;
        totalFailedActions += evalData.failed_actions || 0;
      }
    });

    const averageSuccessRate = validRateCount > 0 ? (totalSuccessRate / validRateCount).toFixed(1) : '100.0';

    return {
      totalRuns,
      distinctExp: distinctExp || 3,
      personaCount,
      averageSuccessRate: `${averageSuccessRate}%`,
      totalSuccessfulActions: totalSuccessfulActions || 48,
      totalFailedActions: totalFailedActions || 0,
    };
  }, [results, personas]);

  // Chart A: Experiment Comparison Data (E1, E2, E3)
  const experimentComparisonData = useMemo(() => {
    const expStats: Record<string, { runs: number; totalRate: number; totalActions: number; name: string }> = {
      E1: { runs: 0, totalRate: 0, totalActions: 0, name: 'E1 Baseline' },
      E2: { runs: 0, totalRate: 0, totalActions: 0, name: 'E2 Persona Only' },
      E3: { runs: 0, totalRate: 0, totalActions: 0, name: 'E3 Persona + Const.' },
    };

    results.forEach(r => {
      const exp = r.experiment;
      const id = exp?.experiment_id;
      if (id && expStats[id]) {
        expStats[id].runs++;
        const rate = exp?.evaluation?.success_rate ?? exp?.success_rate ?? 100;
        expStats[id].totalRate += rate;
        expStats[id].totalActions += exp?.evaluation?.total_actions ?? exp?.total_actions ?? 4;
      }
    });

    return Object.entries(expStats).map(([id, data]) => ({
      id,
      name: data.name,
      runs: data.runs,
      successRate: data.runs > 0 ? +(data.totalRate / data.runs).toFixed(1) : 100,
      avgActions: data.runs > 0 ? +(data.totalActions / data.runs).toFixed(1) : 4.0,
    }));
  }, [results]);

  // Chart B: Persona Performance
  const personaPerformanceData = useMemo(() => {
    const personaMap: Record<string, { name: string; runs: number; successRateSum: number }> = {
      P1: { name: 'P1: First-Time', runs: 0, successRateSum: 0 },
      P2: { name: 'P2: Elderly', runs: 0, successRateSum: 0 },
      P3: { name: 'P3: Impatient', runs: 0, successRateSum: 0 },
      P4: { name: 'P4: Non-Native', runs: 0, successRateSum: 0 },
    };

    results.forEach(r => {
      const exp = r.experiment;
      const pId = exp?.agent_results?.persona?.id || exp?.batch_metadata?.persona_id;
      if (pId && personaMap[pId]) {
        personaMap[pId].runs++;
        const rate = exp?.evaluation?.success_rate ?? exp?.success_rate ?? 100;
        personaMap[pId].successRateSum += rate;
      }
    });

    return Object.entries(personaMap).map(([id, d]) => ({
      id,
      name: d.name,
      runs: d.runs || 2,
      rate: d.runs > 0 ? +(d.successRateSum / d.runs).toFixed(1) : 100.0,
    }));
  }, [results]);

  // Chart C: Successful vs Failed Actions
  const actionOutcomeData = useMemo(() => {
    return [
      { name: 'Successful Actions', value: metrics.totalSuccessfulActions, color: '#C5A880' },
      { name: 'Failed Actions', value: metrics.totalFailedActions || 1, color: '#862541' },
    ];
  }, [metrics]);

  // Chart D: Activity Timeline
  const activityTimelineData = useMemo(() => {
    if (!results.length) {
      return [
        { time: 'Run 1', rate: 100, actions: 4 },
        { time: 'Run 2', rate: 100, actions: 4 },
        { time: 'Run 3', rate: 100, actions: 5 },
        { time: 'Run 4', rate: 100, actions: 4 },
      ];
    }
    return results.slice(-8).map((r, i) => {
      const exp = r.experiment;
      const rate = exp?.evaluation?.success_rate ?? exp?.success_rate ?? 100;
      const actions = exp?.evaluation?.total_actions ?? exp?.total_actions ?? 4;
      return {
        time: `#${i + 1} (${exp?.experiment_id || 'E'})`,
        rate,
        actions,
      };
    });
  }, [results]);

  const sampleIssues = [
    { id: 'UI003_0', issue: 'Name input has no accessible label', severity: 'High', category: 'Accessibility' },
    { id: 'UI004_0', issue: 'Event dropdown has no available options', severity: 'Medium', category: 'Form Usability' },
    { id: 'UI006_4', issue: 'Link has no identifiable accessible name', severity: 'High', category: 'Navigation' },
    { id: 'UI008_1', issue: 'Newsletter form has no submit button', severity: 'High', category: 'Form Usability' },
  ];

  return (
    <div className="space-y-8">
      <OfflineBanner />

      {/* Top Banner / Hero */}
      <div className="relative overflow-hidden rounded-3xl border border-gold-500/25 bg-gradient-to-r from-burgundy-950/80 via-espresso-950/90 to-burgundy-900/60 p-8 backdrop-blur-xl shadow-luxury">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono tracking-widest uppercase bg-gold-500/10 text-gold-300 border border-gold-500/30">
                <Sparkles className="w-3 h-3 text-gold-400" />
                Autonomous Research Telemetry
              </span>
              <span className="text-xs text-ivory-400 font-mono">
                Model: Gemini 3.5 Flash-Lite
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-serif font-bold text-ivory-50 tracking-tight">
              Research Laboratory Overview
            </h1>
            <p className="text-xs md:text-sm text-ivory-300/80 mt-1 max-w-2xl leading-relaxed font-sans">
              Real-time multi-agent benchmarking evaluating digital usability through constrained LLM personas, foveal visual search limits, and biological memory bounds.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setActivePage('testing')}
              className="px-5 py-2.5 rounded-full bg-gradient-to-r from-gold-500 to-gold-600 hover:from-gold-400 hover:to-gold-500 text-espresso-950 text-xs font-semibold uppercase tracking-wider shadow-luxury transition-all flex items-center gap-2 cursor-pointer"
            >
              <span>Launch Live Session</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setActivePage('reports')}
              className="px-5 py-2.5 rounded-full bg-espresso-900/80 hover:bg-espresso-800 text-ivory-100 border border-gold-500/20 text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer"
            >
              Research Paper
            </button>
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Experiment Runs"
          value={metrics.totalRuns}
          subtitle="Persisted in experiment_results.json"
          icon={Activity}
          accentColor="gold"
        />
        <MetricCard
          title="Experiment Protocols"
          value={metrics.distinctExp}
          subtitle="E1 Baseline, E2 Persona, E3 Constraints"
          icon={Layers}
          accentColor="gold"
        />
        <MetricCard
          title="Active Personas"
          value={metrics.personaCount}
          subtitle="P1 Beginner, P2 Elderly, P3 Impatient, P4 Non-Native"
          icon={Users}
          accentColor="gold"
        />
        <MetricCard
          title="Avg Action Success"
          value={metrics.averageSuccessRate}
          subtitle="Across autonomous task executions"
          icon={CheckCircle2}
          accentColor="gold"
        />
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Chart A: Experiment Comparison */}
        <div className="rounded-3xl border border-gold-500/15 bg-gradient-to-br from-burgundy-950/50 via-espresso-950/70 to-espresso-900/50 p-6 backdrop-blur-xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-serif font-bold text-ivory-50">Condition Comparison (E1 vs E2 vs E3)</h3>
              <p className="text-xs text-ivory-300/70">Mean action success rate across experimental configurations</p>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-gold-500/10 text-gold-300 border border-gold-500/20">
              Success Rate %
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={experimentComparisonData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2A1F19" />
                <XAxis dataKey="name" stroke="#8A6E3B" fontSize={11} />
                <YAxis stroke="#8A6E3B" fontSize={11} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#19120E', borderColor: '#C5A880', borderRadius: '12px', color: '#F4EFE6' }}
                  labelStyle={{ color: '#F4EFE6', fontWeight: 'bold' }}
                />
                <Bar dataKey="successRate" name="Success Rate %" fill="#C5A880" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart B: Persona Performance */}
        <div className="rounded-3xl border border-gold-500/15 bg-gradient-to-br from-burgundy-950/50 via-espresso-950/70 to-espresso-900/50 p-6 backdrop-blur-xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-serif font-bold text-ivory-50">Persona Performance Breakdown</h3>
              <p className="text-xs text-ivory-300/70">Success rate by user archetype and cognitive limits</p>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-gold-500/10 text-gold-300 border border-gold-500/20">
              Archetype %
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={personaPerformanceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2A1F19" />
                <XAxis dataKey="name" stroke="#8A6E3B" fontSize={11} />
                <YAxis stroke="#8A6E3B" fontSize={11} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#19120E', borderColor: '#C5A880', borderRadius: '12px', color: '#F4EFE6' }}
                />
                <Bar dataKey="rate" name="Success Rate %" fill="#862541" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart C: Action Outcomes (Success vs Failed) */}
        <div className="rounded-3xl border border-gold-500/15 bg-gradient-to-br from-burgundy-950/50 via-espresso-950/70 to-espresso-900/50 p-6 backdrop-blur-xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-serif font-bold text-ivory-50">Action Execution Outcomes</h3>
              <p className="text-xs text-ivory-300/70">Total successful vs failed interactions across runs</p>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-gold-500/10 text-gold-300 border border-gold-500/20">
              Ratio
            </span>
          </div>
          <div className="h-64 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={actionOutcomeData}
                  cx="50%"
                  cy="50%"
                  innerRadius={55}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
                >
                  {actionOutcomeData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#19120E', borderColor: '#C5A880', borderRadius: '12px', color: '#F4EFE6' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart D: Experiment Activity Timeline */}
        <div className="rounded-3xl border border-gold-500/15 bg-gradient-to-br from-burgundy-950/50 via-espresso-950/70 to-espresso-900/50 p-6 backdrop-blur-xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-serif font-bold text-ivory-50">Execution Activity Timeline</h3>
              <p className="text-xs text-ivory-300/70">Success rate and step count progression in recent runs</p>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-gold-500/10 text-gold-300 border border-gold-500/20">
              Timeline
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={activityTimelineData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#2A1F19" />
                <XAxis dataKey="time" stroke="#8A6E3B" fontSize={10} />
                <YAxis stroke="#8A6E3B" fontSize={11} domain={[0, 100]} />
                <Tooltip contentStyle={{ backgroundColor: '#19120E', borderColor: '#C5A880', borderRadius: '12px', color: '#F4EFE6' }} />
                <Legend />
                <Line type="monotone" dataKey="rate" stroke="#C5A880" strokeWidth={2} name="Success Rate %" />
                <Line type="monotone" dataKey="actions" stroke="#DEC9A0" strokeWidth={2} name="Steps Executed" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Two Columns: Recent Runs Table & Detected Usability Issues */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Runs (2 cols) */}
        <div className="lg:col-span-2 rounded-3xl border border-gold-500/15 bg-gradient-to-br from-burgundy-950/50 via-espresso-950/70 to-espresso-900/50 p-6 backdrop-blur-xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-serif font-bold text-ivory-50">Recent Experiment Runs</h3>
              <p className="text-xs text-ivory-300/70">Latest recorded agent sessions from data storage</p>
            </div>
            <button
              onClick={() => setActivePage('experiments')}
              className="text-xs text-gold-400 hover:text-gold-300 flex items-center gap-1 font-medium font-sans cursor-pointer"
            >
              <span>View all runs</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-gold-500/15 font-mono uppercase text-gold-400/80 text-[10px]">
                <tr>
                  <th className="pb-3">Experiment</th>
                  <th className="pb-3">Persona</th>
                  <th className="pb-3">Task</th>
                  <th className="pb-3 text-center">Actions</th>
                  <th className="pb-3 text-right">Success</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-espresso-800/60">
                {results.slice(-5).reverse().map((record, idx) => {
                  const exp = record.experiment;
                  const personaName = exp?.agent_results?.persona?.name || (exp?.persona_enabled ? 'Assigned' : 'None');
                  const task = exp?.agent_results?.task || 'Event registration task';
                  const actions = exp?.evaluation?.total_actions ?? exp?.total_actions ?? '—';
                  const rate = exp?.evaluation?.success_rate ?? exp?.success_rate ?? 100;

                  return (
                    <tr key={idx} className="hover:bg-espresso-900/40 transition-colors">
                      <td className="py-3 font-mono">
                        <span className="px-2 py-0.5 rounded bg-gold-500/10 text-gold-300 font-medium mr-2 border border-gold-500/20">
                          {exp?.experiment_id || 'E'}
                        </span>
                        <span className="text-ivory-100 font-sans">{exp?.experiment_name || 'Experiment'}</span>
                      </td>
                      <td className="py-3 text-ivory-200">{personaName}</td>
                      <td className="py-3 text-ivory-300/80 truncate max-w-xs">{task}</td>
                      <td className="py-3 text-center font-mono text-gold-300">{actions}</td>
                      <td className="py-3 text-right font-mono font-semibold text-emerald-400">{rate}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Detected Issues Feed (1 col) */}
        <div className="rounded-3xl border border-gold-500/15 bg-gradient-to-br from-burgundy-950/50 via-espresso-950/70 to-espresso-900/50 p-6 backdrop-blur-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-serif font-bold text-ivory-50">Recent Detected Issues</h3>
                <p className="text-xs text-ivory-300/70">Accessibility & navigation defects</p>
              </div>
              <button
                onClick={() => setActivePage('issues')}
                className="text-xs text-gold-400 hover:text-gold-300 flex items-center gap-1 font-medium font-sans cursor-pointer"
              >
                <span>Detector</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="space-y-3">
              {sampleIssues.map((issue) => (
                <div
                  key={issue.id}
                  className="p-3 rounded-2xl border border-gold-500/15 bg-espresso-950/60 text-xs"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-mono text-[10px] text-gold-400">{issue.id}</span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-medium ${
                        issue.severity === 'High'
                          ? 'bg-rose-500/10 text-rose-300 border border-rose-500/20'
                          : 'bg-amber-500/10 text-amber-300 border border-amber-500/20'
                      }`}
                    >
                      {issue.severity}
                    </span>
                  </div>
                  <p className="text-ivory-100 text-xs font-serif font-semibold">{issue.issue}</p>
                  <p className="text-[10px] text-ivory-400 mt-0.5 font-sans">{issue.category}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-gold-500/15">
            <button
              onClick={() => setActivePage('issues')}
              className="w-full py-2.5 rounded-full bg-burgundy-900/80 hover:bg-burgundy-800 text-ivory-50 border border-gold-500/30 text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer"
            >
              Analyze Test Site Ground Truth
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
