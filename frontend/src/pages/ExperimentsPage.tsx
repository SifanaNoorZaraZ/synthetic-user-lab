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
  Code2,
  ShieldAlert
} from 'lucide-react';
import { useLab } from '../context/LabContext';
import { labApi } from '../services/api';
import { ExperimentRun } from '../types';
import { UNIVERSAL_WEBSITE_PRESETS } from '../lib/websitePresets';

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
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#543D34] pb-6">
        <div>
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#D6B477] mb-2">Experimental Matrix</p>
          <h2 className="text-xl font-bold text-[#F5EBDD] tracking-tight">Experiment Management</h2>
          <p className="text-xs text-[#C6B8AA] mt-1 max-w-2xl">
            Controlled multi-condition experimental matrix (E1, E2, E3) evaluating synthetic agent task completion, step fidelity, and usability defect interaction.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs font-mono text-[#C6B8AA]">Total Saved Runs:</span>
          <span className="font-mono text-xs px-2 py-0.5 rounded bg-[#40302A] text-[#D6B477] font-semibold border border-[#543D34]">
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
            className="rounded-2xl border border-[#543D34] bg-[#34231F] p-6 space-y-5"
          >
            <div className="flex items-center justify-between border-b border-[#543D34] pb-4">
              <div className="flex items-center gap-2">
                <FlaskConical className="w-4 h-4 text-[#D6B477]" />
                <h3 className="text-sm font-semibold text-[#F5EBDD]">Execute Experiment</h3>
              </div>
              <span className="text-[10px] font-mono text-[#C6B8AA]">POST /experiments/run</span>
            </div>

            {/* Condition Selection */}
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[#D6B477] mb-2">
                Experiment Configuration
              </label>
              <div className="space-y-2">
                {experimentConfigs.map((cfg) => (
                  <div
                    key={cfg.id}
                    onClick={() => setSelectedExperimentId(cfg.id as any)}
                    className={`p-3 rounded-xl border cursor-pointer transition-all ${
                      selectedExperimentId === cfg.id
                        ? 'bg-[#40302A] border-[#D6B477] shadow-sm'
                        : 'bg-[#211511] border-[#543D34] hover:bg-[#40302A]/60'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-xs font-bold px-1.5 py-0.5 rounded bg-[#40302A] text-[#D6B477]">
                          {cfg.id}
                        </span>
                        <h4 className="text-xs font-semibold text-[#F5EBDD]">{cfg.name}</h4>
                      </div>
                      <span className="text-[10px] font-mono text-[#C6B8AA]">{cfg.badge}</span>
                    </div>
                    <p className="text-[11px] text-[#C6B8AA] mt-1.5 leading-relaxed">{cfg.desc}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Website URL */}
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[#D6B477] mb-1.5">
                Target Website URL
              </label>
              <input
                type="text"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="http://127.0.0.1:5500/"
                required
                className="w-full px-3 py-2 rounded-lg bg-[#211511] border border-[#543D34] focus:border-[#D6B477] text-xs text-[#F5EBDD] font-mono outline-none transition-colors"
              />
              <p className="text-[10px] text-[#C6B8AA] mt-1">Default demo: <code>http://127.0.0.1:5500/</code></p>
              <div className="flex flex-wrap gap-1.5 mt-2">
                {UNIVERSAL_WEBSITE_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setUrl(preset.url);
                      setTask(preset.defaultTask);
                    }}
                    className={`text-[10px] font-mono px-2 py-0.5 rounded border transition-colors cursor-pointer ${
                      url === preset.url
                        ? 'bg-[#D6B477]/20 text-[#D6B477] border-[#D6B477]/50'
                        : 'bg-[#40302A] hover:bg-[#4D3A33] text-[#C6B8AA] border-[#543D34]'
                    }`}
                    title={preset.note}
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
              <p className="text-[10px] text-[#C6B8AA]/80 mt-2">
                Safety: Read-only browsing, search &amp; filters only. Purchases, payments, bookings, and logins are automatically blocked.
              </p>
            </div>

            {/* Persona Selection (Disabled for E1) */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-mono uppercase tracking-wider text-[#D6B477]">
                  Assigned Persona
                </label>
                {selectedExperimentId === 'E1' && (
                  <span className="text-[10px] font-mono text-[#D6B477] bg-[#40302A] px-1.5 py-0.5 rounded border border-[#543D34]">
                    Disabled in Baseline (E1)
                  </span>
                )}
              </div>
              <select
                value={personaId}
                onChange={(e) => setPersonaId(e.target.value)}
                disabled={selectedExperimentId === 'E1'}
                className="w-full px-3 py-2 rounded-lg bg-[#211511] border border-[#543D34] focus:border-[#D6B477] text-xs text-[#F5EBDD] outline-none transition-colors disabled:opacity-40"
              >
                <option value="P1">P1 — First-Time User (Age 22, Beginner)</option>
                <option value="P2">P2 — Elderly User (Age 65, Low Digital)</option>
                <option value="P3">P3 — Impatient User (Age 28, Average)</option>
                <option value="P4">P4 — Non-Native English Speaker (Age 25)</option>
              </select>
            </div>

            {/* User Testing Task */}
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[#D6B477] mb-1.5">
                Evaluation Task Prompt
              </label>
              <textarea
                value={task}
                onChange={(e) => setTask(e.target.value)}
                rows={3}
                required
                placeholder="Find the event registration section and register..."
                className="w-full px-3 py-2 rounded-lg bg-[#211511] border border-[#543D34] focus:border-[#D6B477] text-xs text-[#F5EBDD] outline-none transition-colors resize-none"
              />
              <div className="space-y-1 mt-1.5">
                <span className="text-[10px] font-mono text-[#C6B8AA]">Task Presets:</span>
                {taskPresets.map((tp, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setTask(tp)}
                    className="block text-left text-[10px] text-[#C6B8AA] hover:text-[#D6B477] truncate w-full transition-colors"
                  >
                    • {tp}
                  </button>
                ))}
              </div>
            </div>

            {/* Max Steps Slider */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-mono uppercase tracking-wider text-[#D6B477]">
                  Maximum Decision Steps
                </label>
                <span className="font-mono text-xs text-[#D6B477] font-semibold">{maxSteps} Steps</span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                value={maxSteps}
                onChange={(e) => setMaxSteps(Number(e.target.value))}
                className="w-full accent-[#D6B477] cursor-pointer"
              />
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              disabled={isRunning || !status.online}
              className="w-full py-2.5 rounded-xl bg-[#D6B477] hover:bg-[#c4a162] text-[#211511] text-xs font-semibold shadow-md flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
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
              <div className="p-3 rounded-lg bg-[#713B48]/20 border border-[#713B48]/50 text-[#F5EBDD] text-xs">
                <strong>Error:</strong> {errorMsg}
              </div>
            )}
          </form>
        </div>

        {/* Right Column: Execution Live Terminal / Results (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Active / Selected Run Card */}
          <div className="rounded-2xl border border-[#543D34] bg-[#34231F] p-6">
            <div className="flex items-center justify-between border-b border-[#543D34] pb-4 mb-4">
              <div className="flex items-center gap-2">
                <Terminal className="w-4 h-4 text-[#D6B477]" />
                <h3 className="text-sm font-semibold text-[#F5EBDD]">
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
                    className="flex items-center gap-1 text-[11px] font-mono px-2 py-0.5 rounded bg-[#40302A] text-[#C6B8AA] border border-[#543D34] hover:bg-[#4D3A33]"
                  >
                    <Code2 className="w-3 h-3 text-[#D6B477]" />
                    <span>{showJsonRaw ? 'Trace View' : 'Raw JSON'}</span>
                  </button>
                  {activeRun.status === 'blocked' || activeRun.access_status?.blocked ? (
                    <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#713B48]/30 text-[#E29CA9] border border-[#713B48]/60">
                      ACCESS RESTRICTED
                    </span>
                  ) : (
                    <span className={`px-2 py-0.5 rounded text-[10px] font-mono border ${
                      activeRun.status === 'completed'
                        ? 'bg-[#D6B477]/20 text-[#D6B477] border-[#D6B477]/30'
                        : 'bg-[#713B48]/20 text-[#E29CA9] border-[#713B48]/50'
                    }`}>
                      {(activeRun.status || activeRun.evaluation?.outcome_status || 'unverified').toUpperCase()}
                    </span>
                  )}
                </div>
              )}
            </div>

            {activeRun && (activeRun.status === 'blocked' || activeRun.access_status?.blocked) && !isRunning && (
              <div className="mb-4 p-3.5 rounded-xl bg-[#713B48]/20 border border-[#713B48]/60 text-[#F5EBDD] text-xs flex items-start gap-2.5">
                <ShieldAlert className="w-4 h-4 text-[#E29CA9] shrink-0 mt-0.5" />
                <div>
                  <div className="font-semibold text-[#F5EBDD]">
                    Automated Access Restricted ({activeRun.access_status?.gate_type || 'blocked'})
                  </div>
                  <div className="text-[#C6B8AA] mt-0.5">
                    {activeRun.access_status?.reason || 'Target website presented a CAPTCHA, bot-protection, or login gate. Reported separately from usability pass/fail.'}
                  </div>
                </div>
              </div>
            )}

            {isRunning ? (
              <div className="py-16 flex flex-col items-center justify-center text-center space-y-4">
                <div className="relative">
                  <div className="w-12 h-12 rounded-full border-2 border-[#D6B477]/20 border-t-[#D6B477] animate-spin" />
                  <Sparkles className="w-5 h-5 text-[#D6B477] absolute inset-0 m-auto" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-[#F5EBDD]">Browser Automation & LLM Reasoning</h4>
                  <p className="text-xs text-[#C6B8AA] max-w-sm mt-1">
                    Playwright is driving Chromium at <code>{url}</code> while Gemini generates next actions for condition <strong>{selectedExperimentId}</strong>...
                  </p>
                </div>
              </div>
            ) : activeRun ? (
              showJsonRaw ? (
                <div className="max-h-96 overflow-y-auto bg-[#211511] p-4 rounded-xl border border-[#543D34] font-mono text-[11px] text-[#D6B477]">
                  <pre>{JSON.stringify(activeRun, null, 2)}</pre>
                </div>
              ) : (
                <div className="space-y-5">
                  {/* Metrics Summary Strip */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div className="p-3 rounded-xl bg-[#40302A] border border-[#543D34]">
                      <span className="text-[10px] font-mono text-[#C6B8AA] uppercase">Success Rate</span>
                      <p className="text-base font-bold text-[#D6B477] font-mono mt-0.5">
                        {activeRun.evaluation?.success_rate ?? activeRun.success_rate ?? 0}%
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-[#40302A] border border-[#543D34]">
                      <span className="text-[10px] font-mono text-[#C6B8AA] uppercase">Total Actions</span>
                      <p className="text-base font-bold text-[#F5EBDD] font-mono mt-0.5">
                        {activeRun.evaluation?.total_actions ?? activeRun.total_actions ?? 0}
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-[#40302A] border border-[#543D34]">
                      <span className="text-[10px] font-mono text-[#C6B8AA] uppercase">Successful</span>
                      <p className="text-base font-bold text-[#D6B477] font-mono mt-0.5">
                        {activeRun.evaluation?.successful_actions ?? 0}
                      </p>
                    </div>
                    <div className="p-3 rounded-xl bg-[#40302A] border border-[#543D34]">
                      <span className="text-[10px] font-mono text-[#C6B8AA] uppercase">Failed</span>
                      <p className="text-base font-bold text-[#C6B8AA] font-mono mt-0.5">
                        {activeRun.evaluation?.failed_actions ?? 0}
                      </p>
                    </div>
                  </div>

                  {/* Step-by-Step Decision History */}
                  <div>
                    <h4 className="text-xs font-mono uppercase tracking-wider text-[#D6B477] mb-2.5">
                      Agent Action Trace
                    </h4>
                    <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                      {activeRun.agent_results?.decisions?.map((decision, idx) => (
                        <div
                          key={idx}
                          className="p-3 rounded-xl border border-[#543D34] bg-[#40302A] text-xs flex items-start gap-3"
                        >
                          <span className="font-mono text-xs px-1.5 py-0.5 rounded bg-[#34231F] text-[#D6B477] font-semibold shrink-0">
                            Step {idx + 1}
                          </span>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span className="font-mono uppercase font-semibold text-[#F5EBDD]">
                                {decision.type}
                              </span>
                              {decision.target && (
                                <code className="text-[11px] text-[#D6B477] bg-[#211511] px-1.5 py-0.5 rounded truncate max-w-xs">
                                  {decision.target}
                                </code>
                              )}
                              {decision.value && (
                                <span className="text-[#C6B8AA] text-[11px]">
                                  = &quot;<strong className="text-[#F5EBDD]">{decision.value}</strong>&quot;
                                </span>
                              )}
                            </div>
                            {decision.reason && (
                              <p className="text-[11px] text-[#C6B8AA] mt-1 italic leading-relaxed">
                                &ldquo;{decision.reason}&rdquo;
                              </p>
                            )}
                          </div>
                          <CheckCircle2 className="w-4 h-4 text-[#D6B477] shrink-0 mt-0.5" />
                        </div>
                      )) || (
                        <div className="p-4 rounded-xl border border-[#543D34] bg-[#40302A] text-xs text-[#C6B8AA] text-center">
                          Historical run stored without fine-grained action trace array.
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )
            ) : (
              <div className="py-16 text-center text-[#C6B8AA] text-xs">
                Select an experiment configuration and click &ldquo;Launch Experiment Run&rdquo; or inspect a historical run below.
              </div>
            )}
          </div>

          {/* Historical Runs Browser */}
          <div className="rounded-2xl border border-[#543D34] bg-[#34231F] p-6">
            <h3 className="text-sm font-semibold text-[#F5EBDD] mb-3">Saved Experiment Archive</h3>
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
                        ? 'bg-[#40302A] border-[#D6B477]'
                        : 'bg-[#211511] border-[#543D34] hover:bg-[#40302A]/60'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-[#40302A] text-[#D6B477] border border-[#543D34]">
                        {exp.experiment_id}
                      </span>
                      <div>
                        <div className="font-medium text-[#F5EBDD] flex items-center gap-2">
                          <span>{exp.experiment_name}</span>
                          {(exp.domain || exp.url) && (
                            <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-[#40302A] text-[#C6B8AA] border border-[#543D34]">
                              {exp.domain || exp.url}
                            </span>
                          )}
                        </div>
                        <div className="text-[10px] text-[#C6B8AA] font-mono">
                          Saved: {record.saved_at ? new Date(record.saved_at).toLocaleString() : 'Recent'}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      {exp.status === 'blocked' || exp.access_status?.blocked ? (
                        <span className="font-mono text-[#E29CA9] font-semibold">
                          Blocked ({exp.access_status?.gate_type || 'gate'})
                        </span>
                      ) : (
                        <span className="font-mono text-[#D6B477] font-semibold">
                          {exp.evaluation?.success_rate ?? exp.success_rate ?? 0}% Success
                        </span>
                      )}
                      <ChevronRight className="w-4 h-4 text-[#C6B8AA]" />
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
