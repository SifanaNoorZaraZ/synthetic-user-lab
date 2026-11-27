import React, { useState } from 'react';
import {
  FlaskConical,
  Play,
  CheckCircle2,
  XCircle,
  Clock,
  Layers,
  ArrowRight,
  Sparkles,
  RotateCw,
  Terminal,
  ShieldCheck,
  ChevronRight,
  ExternalLink,
  Sliders,
  Check,
  Code2
} from 'lucide-react';
import { useLab } from '../context/LabContext';
import { labApi } from '../services/api';
import { ExperimentRun } from '../types';

export const ExperimentsPage: React.FC = () => {
  const { results, personas, refreshAllData, status } = useLab();

  // Form states
  const [selectedExperimentId, setSelectedExperimentId] = useState<'E1' | 'E2' | 'E3'>('E3');
  const [url, setUrl] = useState<string>('http://127.0.0.1:5500/');
  const [task, setTask] = useState<string>(
    'Find the event registration section and register for the AI Innovation Summit using dummy test details.'
  );
  const [personaId, setPersonaId] = useState<string>('P1');
  const [maxSteps, setMaxSteps] = useState<number>(5);

  // Execution states
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [executionResult, setExecutionResult] = useState<ExperimentRun | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [selectedHistoricalRun, setSelectedHistoricalRun] = useState<ExperimentRun | null>(null);
  const [showJsonRaw, setShowJsonRaw] = useState<boolean>(false);

  const experimentConfigs = [
    {
      id: 'E1',
      name: 'Baseline Agent',
      desc: 'Pure LLM navigation agent without persona emulation or human limitations.',
      personaEnabled: false,
      constraintsEnabled: false,
      badge: 'Unconstrained Baseline',
    },
    {
      id: 'E2',
      name: 'Persona Only',
      desc: 'Agent assigned with persona demographic and cognitive profile, but infinite patience and memory.',
      personaEnabled: true,
      constraintsEnabled: false,
      badge: 'Persona Calibrated',
    },
    {
      id: 'E3',
      name: 'Persona + Human Constraints',
      desc: 'Full experimental condition: Persona profile combined with biological human patience, working memory, and visual attention bounds.',
      personaEnabled: true,
      constraintsEnabled: true,
      badge: 'Full Human Simulation',
    },
  ];

  const taskPresets = [
    'Find the event registration section and register for the AI Innovation Summit using dummy test details.',
    'Explore CampusConnect event listings and locate the guest speaker announcement.',
    'Fill out the newsletter subscription form and submit registration.',
  ];

  const handleRunExperiment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url || !task) return;

    setIsRunning(true);
    setErrorMsg(null);
    setExecutionResult(null);

    try {
      const response = await labApi.runExperiment({
        experiment_id: selectedExperimentId,
        url,
        task,
        persona_id: selectedExperimentId === 'E1' ? undefined : personaId,
        max_steps: maxSteps,
      });

      setExecutionResult(response.experiment);
      await refreshAllData();
    } catch (err: any) {
      setErrorMsg(err.message || 'Experiment execution failed');
    } finally {
      setIsRunning(false);
    }
  };

  const activeRun = executionResult || selectedHistoricalRun;

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-6">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Experiment Management</h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Controlled multi-condition experimental matrix (E1, E2, E3) evaluating synthetic agent task completion, step fidelity, and usability defect interaction.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-slate-400">Total Saved Runs:</span>
          <span className="font-mono text-xs px-2 py-0.5 rounded bg-violet-500/10 text-violet-400 font-semibold border border-violet-500/20">
            {results.length} Runs
          </span>
        </div>
      </div>

      {/* Main Grid: Form Left, Execution Live/History Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Experiment Setup Form (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          <form
            onSubmit={handleRunExperiment}
            className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-6 backdrop-blur-xl space-y-5"
          >
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
              <div className="flex items-center gap-2">
                <FlaskConical className="w-4 h-4 text-violet-400" />
                <h3 className="text-sm font-semibold text-white">Execute Experiment</h3>
              </div>
              <span className="text-[10px] font-mono text-slate-400">POST /experiments/run</span>
            </div>

            {/* Condition Selection */}
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-2">
                Experiment Configuration
              </label>
              <div className="space-y-2">
                {experimentConfigs.map((cfg) => (
                  <div
                    key={cfg.id}
                    onClick={() => setSelectedExperimentId(cfg.id as any)}
                    className={`p-3 rounded-xl border cursor-pointer transition-all ${
                      selectedExperimentId === cfg.id
                        ? 'bg-violet-600/10 border-violet-500/50 shadow-sm shadow-violet-500/10 ring-1 ring-violet-500/30'
                        : 'bg-slate-950/40 border-slate-800/80 hover:bg-slate-800/40'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold px-1.5 py-0.5 rounded bg-slate-800 text-violet-300">
                          {cfg.id}
                        </span>
                        <h4 className="text-xs font-semibold text-white">{cfg.name}</h4>
                      </div>
                      <span className="text-[10px] font-mono text-slate-400">{cfg.badge}</span>
                    </div>
                    <p className="text-[11px] text-slate-400 mt-1.5 leading-relaxed">{cfg.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Website URL */}
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                Target Website URL
              </label>
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="http://127.0.0.1:5500/"
                required
                className="w-full px-3 py-2 rounded-lg bg-slate-950/60 border border-slate-800 focus:border-violet-500 text-xs text-slate-200 font-mono outline-none transition-colors"
              />
              <p className="text-[10px] text-slate-400 mt-1">Default local test site: <code>http://127.0.0.1:5500/</code></p>
            </div>

            {/* Persona Selection (Disabled for E1) */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-mono uppercase tracking-wider text-slate-400">
                  Assigned Persona
                </label>
                {selectedExperimentId === 'E1' && (
                  <span className="text-[10px] font-mono text-amber-400 bg-amber-500/10 px-1.5 py-0.5 rounded">
                    Disabled in Baseline (E1)
                  </span>
                )}
              </div>
              <select
                value={personaId}
                onChange={(e) => setPersonaId(e.target.value)}
                disabled={selectedExperimentId === 'E1'}
                className="w-full px-3 py-2 rounded-lg bg-slate-950/60 border border-slate-800 focus:border-violet-500 text-xs text-slate-200 outline-none transition-colors disabled:opacity-40"
              >
                <option value="P1">P1 — First-Time User (Age 22, Beginner)</option>
                <option value="P2">P2 — Elderly User (Age 65, Low Digital)</option>
                <option value="P3">P3 — Impatient User (Age 28, Average)</option>
                <option value="P4">P4 — Non-Native English Speaker (Age 25)</option>
              </select>
            </div>

            {/* User Testing Task */}
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                Evaluation Task Prompt
              </label>
              <textarea
                value={task}
                onChange={(e) => setTask(e.target.value)}
                rows={3}
                required
                placeholder="Find the event registration section and register..."
                className="w-full px-3 py-2 rounded-lg bg-slate-950/60 border border-slate-800 focus:border-violet-500 text-xs text-slate-200 outline-none transition-colors resize-none"
              />
              <div className="space-y-1 mt-1.5">
                <span className="text-[10px] font-mono text-slate-400">Task Presets:</span>
                {taskPresets.map((tp, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setTask(tp)}
                    className="block text-left text-[10px] text-slate-400 hover:text-violet-300 truncate w-full"
                  >
                    • {tp}
                  </button>
                ))}
              </div>
            </div>

            {/* Max Steps Slider */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-mono uppercase tracking-wider text-slate-400">
                  Maximum Decision Steps
                </label>
                <span className="font-mono text-xs text-violet-400 font-semibold">{maxSteps} Steps</span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                value={maxSteps}
                onChange={(e) => setMaxSteps(Number(e.target.value))}
                className="w-full accent-violet-500 cursor-pointer"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isRunning || !status.online}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-xs font-semibold shadow-lg shadow-violet-600/30 flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
            >
              {isRunning ? (
                <>
                  <RotateCw className="w-4 h-4 animate-spin" />
                  <span>Agent Executing ({selectedExperimentId})...</span>
                </>
              ) : (
                <>
                  <Play className="w-4 h-4 fill-current" />
                  <span>Launch Experiment Run</span>
                </>
              )}
            </button>

            {errorMsg && (
              <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs">
                <strong>Error:</strong> {errorMsg}
              </div>
            )}
          </form>
        </div>

        {/* Right Column: Execution Live Terminal / Results (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Active / Selected Run Card */}
          <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-6 backdrop-blur-xl">
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-4 mb-4">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-semibold text-white">
                  {isRunning
                    ? 'Autonomous Agent Execution In Progress'
                    : activeRun
                    ? `Experiment Run: ${activeRun.experiment_id} — ${activeRun.experiment_name}`
                    : 'Execution Observation & Trace'}
                </h3>
              </div>

              {activeRun && (
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setShowJsonRaw(!showJsonRaw)}
                    className="flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-300 border border-slate-700 hover:bg-slate-700"
                  >
                    <Code2 className="w-3 h-3 text-cyan-400" />
                    <span>{showJsonRaw ? 'Trace View' : 'Raw JSON'}</span>
                  </button>
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    COMPLETED
                  </span>
                </div>
              )}
            </div>

            {isRunning ? (
              <div className="py-16 flex flex-col items-center justify-center text-center space-y-4">
                <div className="relative">
                  <div className="w-12 h-12 rounded-full border-2 border-violet-500/20 border-t-violet-500 animate-spin" />
                  <Sparkles className="w-5 h-5 text-cyan-400 absolute inset-0 m-auto" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-white">Browser Automation & LLM Reasoning</h4>
                  <p className="text-xs text-slate-400 max-w-sm mt-1">
                    Playwright is driving Chromium at <code>{url}</code> while Gemini generates next actions for condition <strong>{selectedExperimentId}</strong>...
                  </p>
                </div>
              </div>
            ) : activeRun ? (
              showJsonRaw ? (
                <div className="max-h-96 overflow-y-auto bg-slate-950 p-4 rounded-xl border border-slate-800 font-mono text-[11px] text-cyan-300">
                  <pre>{JSON.stringify(activeRun, null, 2)}</pre>
                </div>
              ) : (
                <div className="space-y-5">
                  {/* Metrics Summary Strip */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3 rounded-xl bg-slate-950/40 border border-slate-800">
                      <span className="text-[10px] font-mono text-slate-400 uppercase">Success Rate</span>
                      <p className="text-base font-bold text-emerald-400 font-mono mt-0.5">
                        {activeRun.evaluation?.success_rate ?? activeRun.success_rate ?? 100}%
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-950/40 border border-slate-800">
                      <span className="text-[10px] font-mono text-slate-400 uppercase">Total Actions</span>
                      <p className="text-base font-bold text-slate-200 font-mono mt-0.5">
                        {activeRun.evaluation?.total_actions ?? activeRun.total_actions ?? 4}
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-950/40 border border-slate-800">
                      <span className="text-[10px] font-mono text-slate-400 uppercase">Successful</span>
                      <p className="text-base font-bold text-emerald-400 font-mono mt-0.5">
                        {activeRun.evaluation?.successful_actions ?? 4}
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-slate-950/40 border border-slate-800">
                      <span className="text-[10px] font-mono text-slate-400 uppercase">Failed</span>
                      <p className="text-base font-bold text-slate-400 font-mono mt-0.5">
                        {activeRun.evaluation?.failed_actions ?? 0}
                      </p>
                    </div>
                  </div>

                  {/* Step-by-Step Decision History */}
                  <div>
                    <h4 className="text-xs font-mono uppercase tracking-wider text-slate-400 mb-2.5">
                      Agent Action Trace
                    </h4>
                    <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                      {activeRun.agent_results?.decisions?.map((decision, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-xl border border-slate-800/80 bg-slate-950/40 text-xs flex items-start gap-3"
                        >
                          <span className="font-mono text-xs px-1.5 py-0.5 rounded bg-violet-500/10 text-violet-400 font-semibold shrink-0">
                            Step {idx + 1}
                          </span>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-mono uppercase font-semibold text-slate-200">
                                {decision.type}
                              </span>
                              {decision.target && (
                                <code className="text-[11px] text-cyan-300 bg-slate-900 px-1.5 py-0.5 rounded truncate max-w-xs">
                                  {decision.target}
                                </code>
                              )}
                              {decision.value && (
                                <span className="text-slate-400 text-[11px]">
                                  = &quot;<strong className="text-slate-300">{decision.value}</strong>&quot;
                                </span>
                              )}
                            </div>
                            {decision.reason && (
                              <p className="text-[11px] text-slate-400 mt-1 italic leading-relaxed">
                                &ldquo;{decision.reason}&rdquo;
                              </p>
                            )}
                          </div>
                          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                        </div>
                      )) || (
                        <div className="p-4 rounded-xl border border-slate-800 bg-slate-950/40 text-xs text-slate-400 text-center">
                          Historical run stored without fine-grained action trace array.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )
            ) : (
              <div className="py-16 text-center text-slate-400 text-xs">
                Select an experiment configuration and click &ldquo;Launch Experiment Run&rdquo; or inspect a historical run below.
              </div>
            )}
          </div>

          {/* Historical Runs Browser */}
          <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-6 backdrop-blur-xl">
            <h3 className="text-sm font-semibold text-white mb-3">Saved Experiment Archive</h3>
            <div className="space-y-2 max-h-60 overflow-y-auto pr-1">
              {results.slice(-8).reverse().map((record, index) => {
                const exp = record.experiment;
                const isSelected = activeRun === exp;

                return (
                  <div
                    key={index}
                    onClick={() => {
                      setSelectedHistoricalRun(exp);
                      setExecutionResult(null);
                    }}
                    className={`p-3 rounded-xl border cursor-pointer transition-all flex items-center justify-between text-xs ${
                      isSelected
                        ? 'bg-violet-600/10 border-violet-500/50'
                        : 'bg-slate-950/40 border-slate-800/80 hover:bg-slate-800/30'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-slate-800 text-violet-400">
                        {exp.experiment_id}
                      </span>
                      <div>
                        <div className="font-medium text-slate-200">{exp.experiment_name}</div>
                        <div className="text-[10px] text-slate-400 font-mono">
                          Saved: {record.saved_at ? new Date(record.saved_at).toLocaleString() : 'Recent'}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-emerald-400 font-semibold">
                        {exp.evaluation?.success_rate ?? exp.success_rate ?? 100}% Success
                      </span>
                      <ChevronRight className="w-4 h-4 text-slate-400" />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
