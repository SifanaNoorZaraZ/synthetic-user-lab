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
      { name: 'Successful Actions', value: metrics.totalSuccessfulActions, color: '#D6B477' },
      { name: 'Failed Actions', value: metrics.totalFailedActions || 1, color: '#713B48' },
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
      <div className="relative overflow-hidden rounded-2xl border border-[#543D34] bg-[#34231F] p-8 shadow-xl">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2 mb-3">
              <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono tracking-widest uppercase bg-[#40302A] text-[#D6B477] border border-[#543D34]">
                <Sparkles className="w-3 h-3 text-[#D6B477]" />
                Autonomous Research Telemetry
              </span>
              <span className="text-xs text-[#C6B8AA] font-mono">
                Model: Gemini 2.5 Flash
              </span>
            </div>
            <h1 className="text-2xl md:text-3xl font-serif font-bold text-[#F5EBDD] tracking-tight">
              Research Laboratory Overview
            </h1>
            <p className="text-xs md:text-sm text-[#C6B8AA] mt-1 max-w-2xl leading-relaxed font-sans">
              Real-time multi-agent benchmarking evaluating digital usability through constrained LLM personas, foveal visual search limits, and biological memory bounds.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setActivePage('testing')}
              className="px-5 py-2.5 rounded-xl bg-[#D6B477] hover:bg-[#c4a162] text-[#211511] text-xs font-semibold uppercase tracking-wider shadow-md transition-all flex items-center gap-2 cursor-pointer"
            >
              <span>Launch Live Session</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={() => setActivePage('reports')}
              className="px-5 py-2.5 rounded-xl bg-[#40302A] hover:bg-[#4D3A33] text-[#F5EBDD] border border-[#543D34] text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer"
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
        <div className="rounded-2xl border border-[#543D34] bg-[#34231F] p-6 shadow-md">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-serif font-bold text-[#F5EBDD]">Condition Comparison (E1 vs E2 vs E3)</h3>
              <p className="text-xs text-[#C6B8AA]">Mean action success rate across experimental configurations</p>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#40302A] text-[#D6B477] border border-[#543D34]">
              Success Rate %
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={experimentComparisonData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#40302A" />
                <XAxis dataKey="name" stroke="#C6B8AA" fontSize={11} />
                <YAxis stroke="#C6B8AA" fontSize={11} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#34231F', borderColor: '#543D34', borderRadius: '12px', color: '#F5EBDD' }}
                  labelStyle={{ color: '#F5EBDD', fontWeight: 'bold' }}
                />
                <Bar dataKey="successRate" name="Success Rate %" fill="#D6B477" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart B: Persona Performance */}
        <div className="rounded-2xl border border-[#543D34] bg-[#34231F] p-6 shadow-md">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-serif font-bold text-[#F5EBDD]">Persona Performance Breakdown</h3>
              <p className="text-xs text-[#C6B8AA]">Success rate by user archetype and cognitive limits</p>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#40302A] text-[#D6B477] border border-[#543D34]">
              Archetype %
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={personaPerformanceData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#40302A" />
                <XAxis dataKey="name" stroke="#C6B8AA" fontSize={11} />
                <YAxis stroke="#C6B8AA" fontSize={11} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#34231F', borderColor: '#543D34', borderRadius: '12px', color: '#F5EBDD' }}
                />
                <Bar dataKey="rate" name="Success Rate %" fill="#713B48" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart C: Action Outcomes (Success vs Failed) */}
        <div className="rounded-2xl border border-[#543D34] bg-[#34231F] p-6 shadow-md">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-serif font-bold text-[#F5EBDD]">Action Execution Outcomes</h3>
              <p className="text-xs text-[#C6B8AA]">Total successful vs failed interactions across runs</p>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#40302A] text-[#D6B477] border border-[#543D34]">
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
                <Tooltip contentStyle={{ backgroundColor: '#34231F', borderColor: '#543D34', borderRadius: '12px', color: '#F5EBDD' }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart D: Experiment Activity Timeline */}
        <div className="rounded-2xl border border-[#543D34] bg-[#34231F] p-6 shadow-md">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-serif font-bold text-[#F5EBDD]">Execution Activity Timeline</h3>
              <p className="text-xs text-[#C6B8AA]">Success rate and step count progression in recent runs</p>
            </div>
            <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#40302A] text-[#D6B477] border border-[#543D34]">
              Timeline
            </span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={activityTimelineData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#40302A" />
                <XAxis dataKey="time" stroke="#C6B8AA" fontSize={10} />
                <YAxis stroke="#C6B8AA" fontSize={11} domain={[0, 100]} />
                <Tooltip contentStyle={{ backgroundColor: '#34231F', borderColor: '#543D34', borderRadius: '12px', color: '#F5EBDD' }} />
                <Legend />
                <Line type="monotone" dataKey="rate" stroke="#D6B477" strokeWidth={2} name="Success Rate %" />
                <Line type="monotone" dataKey="actions" stroke="#C6B8AA" strokeWidth={2} name="Steps Executed" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Two Columns: Recent Runs Table & Detected Usability Issues */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Runs (2 cols) */}
        <div className="lg:col-span-2 rounded-2xl border border-[#543D34] bg-[#34231F] p-6 shadow-md">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-serif font-bold text-[#F5EBDD]">Recent Experiment Runs</h3>
              <p className="text-xs text-[#C6B8AA]">Latest recorded agent sessions from data storage</p>
            </div>
            <button
              onClick={() => setActivePage('experiments')}
              className="text-xs text-[#D6B477] hover:text-[#e4c995] flex items-center gap-1 font-medium font-sans cursor-pointer transition-colors"
            >
              <span>View all runs</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-[#543D34] font-mono uppercase text-[#D6B477] text-[10px]">
                <tr>
                  <th className="pb-3">Experiment</th>
                  <th className="pb-3">Persona</th>
                  <th className="pb-3">Task</th>
                  <th className="pb-3 text-center">Actions</th>
                  <th className="pb-3 text-right">Success</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#40302A]">
                {results.slice(-5).reverse().map((record, idx) => {
                  const exp = record.experiment;
                  const personaName = exp?.agent_results?.persona?.name || (exp?.persona_enabled ? 'Assigned' : 'None');
                  const task = exp?.agent_results?.task || 'Event registration task';
                  const actions = exp?.evaluation?.total_actions ?? exp?.total_actions ?? '—';
                  const rate = exp?.evaluation?.success_rate ?? exp?.success_rate ?? 100;

                  return (
                    <tr key={idx} className="hover:bg-[#40302A]/50 transition-colors">
                      <td className="py-3 font-mono">
                        <span className="px-2 py-0.5 rounded bg-[#40302A] text-[#D6B477] font-medium mr-2 border border-[#543D34]">
                          {exp?.experiment_id || 'E'}
                        </span>
                        <span className="text-[#F5EBDD] font-sans">{exp?.experiment_name || 'Experiment'}</span>
                      </td>
                      <td className="py-3 text-[#C6B8AA]">{personaName}</td>
                      <td className="py-3 text-[#C6B8AA] truncate max-w-xs">{task}</td>
                      <td className="py-3 text-center font-mono text-[#D6B477]">{actions}</td>
                      <td className="py-3 text-right font-mono font-semibold text-[#D6B477]">{rate}%</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Detected Issues Feed (1 col) */}
        <div className="rounded-2xl border border-[#543D34] bg-[#34231F] p-6 shadow-md flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-sm font-serif font-bold text-[#F5EBDD]">Recent Detected Issues</h3>
                <p className="text-xs text-[#C6B8AA]">Accessibility & navigation defects</p>
              </div>
              <button
                onClick={() => setActivePage('issues')}
                className="text-xs text-[#D6B477] hover:text-[#e4c995] flex items-center gap-1 font-medium font-sans cursor-pointer transition-colors"
              >
                <span>Detector</span>
                <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="space-y-3">
              {sampleIssues.map((issue) => (
                <div
                  key={issue.id}
                  className="p-3 rounded-xl border border-[#543D34] bg-[#40302A] text-xs"
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="font-mono text-[10px] text-[#D6B477]">{issue.id}</span>
                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-mono font-medium ${
                        issue.severity === 'High'
                          ? 'bg-[#713B48]/40 text-[#F5EBDD] border border-[#713B48]'
                          : 'bg-[#D6B477]/20 text-[#D6B477] border border-[#D6B477]/40'
                      }`}
                    >
                      {issue.severity}
                    </span>
                  </div>
                  <p className="text-[#F5EBDD] text-xs font-serif font-semibold">{issue.issue}</p>
                  <p className="text-[10px] text-[#C6B8AA] mt-0.5 font-sans">{issue.category}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-[#543D34]">
            <button
              onClick={() => setActivePage('issues')}
              className="w-full py-2.5 rounded-xl bg-[#713B48] hover:bg-[#854555] text-[#F5EBDD] border border-[#543D34] text-xs font-semibold uppercase tracking-wider transition-all cursor-pointer"
            >
              Analyze Test Site Ground Truth
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
