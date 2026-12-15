import React, { useMemo, useState } from 'react';
import {
  Download,
  Printer,
  ShieldAlert,
  Globe,
  RotateCw,
  Filter
} from 'lucide-react';
import { useLab } from '../context/LabContext';
import {
  buildDomainFilterOptions,
  computeReportStats,
  filterRecordsByDomain,
} from '../lib/reportUtils';

export const ReportsPage: React.FC = () => {
  const { results, loading, refreshing } = useLab();
  const [selectedDomain, setSelectedDomain] = useState<string>('All');

  const domainOptions = useMemo(() => buildDomainFilterOptions(results), [results]);

  const filteredRecords = useMemo(
    () => filterRecordsByDomain(results, selectedDomain),
    [results, selectedDomain]
  );

  // Dynamic quantitative findings computed directly from filtered runs,
  // separating blocked runs from completed/failed usability tests.
  const reportStats = useMemo(
    () => computeReportStats(filteredRecords),
    [filteredRecords]
  );

  const selectedScopeLabel =
    selectedDomain === 'All' ? 'All Websites' : selectedDomain;
  const domainFileSlug =
    selectedDomain === 'All'
      ? 'all-websites'
      : selectedDomain.replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '');

  // Export JSON Report (respects selected website/domain filter)
  const handleExportJson = () => {
    const reportData = {
      project: 'Synthetic User Lab',
      title: 'LLM Agents for Usability Testing Research Report',
      date: new Date().toISOString(),
      website_filter: selectedScopeLabel,
      evaluation_conditions: reportStats.rates,
      total_runs_analyzed: reportStats.totalRuns,
      usability_runs_count: reportStats.usabilityRunsCount,
      blocked_runs_count: reportStats.blockedRunsCount,
      methodology:
        'Empirical comparison of Gemini 3.5 Flash-Lite agents across parameterized cognitive profiles and universal public targets.',
      academic_disclosure: {
        selected_website: selectedScopeLabel,
        analyzed_runs: reportStats.totalRuns,
        usability_runs: reportStats.usabilityRunsCount,
        access_blocked_runs: reportStats.blockedRunsCount,
        note: 'Simulated synthetic agent runs only; blocked targets are separated from usability pass/fail statistics.',
      },
      limitations: [
        'Controlled prototype and public-site simulation; real-human user validation has NOT yet been completed.',
        'Blocked runs (CAPTCHA, bot protection, or login walls) are reported separately from usability pass/fail metrics.',
        'Action sequence similarity does not establish human cognitive equivalence.',
      ],
      structured_run_ledger: reportStats.runLedgers,
      experiment_runs: filteredRecords,
    };

    const blob = new Blob([JSON.stringify(reportData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `synthetic_user_lab_report_${domainFileSlug}_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // Export CSV Data (respects selected website/domain filter)
  const handleExportCsv = () => {
    const headers = [
      'SavedAt',
      'ExperimentID',
      'ExperimentName',
      'PersonaEnabled',
      'ConstraintsEnabled',
      'Persona',
      'TargetURL',
      'Domain',
      'Task',
      'TotalActions',
      'OutcomeStatus',
      'SuccessRate',
      'AccessBlocked',
      'GateType',
      'BlockedReason',
    ];
    const rows = reportStats.runLedgers.map((row) => {
      const esc = (v: string | number | boolean | null) =>
        `"${String(v ?? '').replace(/"/g, '""')}"`;
      return [
        esc(row.savedAt),
        esc(row.experimentId),
        esc(row.experimentName),
        row.personaEnabled,
        row.constraintsEnabled,
        esc(row.personaLabel),
        esc(row.url),
        esc(row.domain),
        esc(row.task),
        row.actions,
        esc(row.outcomeStatus),
        row.isBlocked ? 'N/A' : row.rate,
        row.isBlocked,
        esc(row.gateType),
        esc(row.blockedReason || ''),
      ].join(',');
    });

    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `experiment_runs_${domainFileSlug}_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto pb-12 print:p-0 print:m-0">
      {/* Header, Website Filter & Export Actions */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#543D34] pb-6 print:hidden">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="font-mono text-xs px-2 py-0.5 rounded bg-[#40302A] text-[#D6B477] font-semibold border border-[#543D34]">
              ACADEMIC DISCLOSURE
            </span>
            <span className="text-xs text-[#C6B8AA]">
              Scope: <strong className="text-[#F5EBDD] font-mono">{selectedScopeLabel}</strong> • Total Analyzed: {reportStats.totalRuns} Runs ({reportStats.usabilityRunsCount} Usability • {reportStats.blockedRunsCount} Access-Blocked)
            </span>
          </div>
          <h2 className="text-xl font-bold text-[#F5EBDD] tracking-tight">Research Reports &amp; Documentation</h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Website / Domain Dropdown Filter */}
          <div className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-[#34231F] border border-[#543D34]">
            <Filter className="w-3.5 h-3.5 text-[#D6B477]" />
            <label htmlFor="report-domain-filter" className="text-[11px] font-mono text-[#C6B8AA]">
              Website:
            </label>
            <select
              id="report-domain-filter"
              value={selectedDomain}
              onChange={(e) => setSelectedDomain(e.target.value)}
              className="bg-[#211511] border border-[#543D34] rounded px-2 py-1 text-xs font-mono text-[#F5EBDD] outline-none focus:border-[#D6B477] cursor-pointer"
            >
              <option value="All">All Websites</option>
              {domainOptions.map((domain) => (
                <option key={domain} value={domain}>
                  {domain}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={handleExportCsv}
            disabled={loading || reportStats.totalRuns === 0}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#40302A] hover:bg-[#4D3A33] text-[#F5EBDD] border border-[#543D34] text-xs font-medium transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export CSV</span>
          </button>
          <button
            onClick={handleExportJson}
            disabled={loading || reportStats.totalRuns === 0}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#40302A] hover:bg-[#4D3A33] text-[#F5EBDD] border border-[#543D34] text-xs font-medium transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export JSON</span>
          </button>
          <button
            onClick={handlePrint}
            disabled={loading}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#D6B477] hover:bg-[#c4a162] text-[#211511] text-xs font-semibold shadow-md transition-all cursor-pointer disabled:opacity-50"
          >
            <Printer className="w-3.5 h-3.5" />
            <span>Print / Save PDF</span>
          </button>
        </div>
      </div>

      {/* Loading State */}
      {loading ? (
        <div className="rounded-2xl border border-[#543D34] bg-[#34231F] p-12 flex flex-col items-center justify-center text-center space-y-3">
          <RotateCw className="w-6 h-6 text-[#D6B477] animate-spin" />
          <div className="text-sm font-semibold text-[#F5EBDD]">Loading Research Telemetry</div>
          <p className="text-xs text-[#C6B8AA]">
            Fetching experiment records and generating condition summaries...
          </p>
        </div>
      ) : (
      <article className="rounded-2xl border border-[#543D34] bg-[#34231F] p-8 space-y-8 text-[#F5EBDD] print:border-none print:bg-white print:text-black">
        {/* Document Title Header */}
        <div className="border-b border-[#543D34] pb-6 print:border-black space-y-3">
          <h1 className="text-2xl font-bold text-[#F5EBDD] tracking-tight print:text-black">
            LLM Agents for Usability Testing: Autonomous Persona Simulation and Heuristic Evaluation
          </h1>
          <p className="text-xs font-mono text-[#C6B8AA] print:text-slate-700">
            Synthetic User Lab • University Research Project • Lead Architect &amp; Full-Stack AI Engineer
          </p>
          <div className="flex flex-wrap items-center gap-3 pt-1 text-[11px] font-mono">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#40302A] border border-[#543D34] text-[#D6B477] print:border-slate-300 print:bg-slate-100 print:text-black">
              <Globe className="w-3 h-3" />
              Website Scope: {selectedScopeLabel}
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-[#40302A] border border-[#543D34] text-[#F5EBDD] print:border-slate-300 print:bg-slate-100 print:text-black">
              Analyzed Runs: {reportStats.totalRuns} ({reportStats.usabilityRunsCount} Usability, {reportStats.blockedRunsCount} Access-Blocked)
            </span>
            {refreshing && (
              <span className="inline-flex items-center gap-1 text-[#D6B477]">
                <RotateCw className="w-3 h-3 animate-spin" />
                Refreshing...
              </span>
            )}
          </div>
        </div>

        {/* Section 1: Experiment Overview */}
        <section className="space-y-3">
          <h3 className="text-sm font-mono uppercase tracking-wider text-[#D6B477] font-semibold print:text-violet-700">
            1. Experiment Overview
          </h3>
          <p className="text-xs leading-relaxed text-[#C6B8AA] print:text-slate-800">
            Usability testing is a cornerstone of human-computer interaction (HCI), yet traditional user studies remain bottlenecked by participant recruitment costs, scheduling latency, and participant fatigue. This project introduces <strong className="text-[#F5EBDD]">Synthetic User Lab</strong>, an autonomous benchmarking platform that pairs Large Language Models (Gemini) with headless browser automation (Playwright) to systematically test web applications across distinct demographic personas and biological human cognitive constraints.
          </p>
        </section>

        {/* Section 2: Research Methodology */}
        <section className="space-y-3">
          <h3 className="text-sm font-mono uppercase tracking-wider text-[#D6B477] font-semibold print:text-violet-700">
            2. Research Methodology
          </h3>
          <p className="text-xs leading-relaxed text-[#C6B8AA] print:text-slate-800">
            The platform architecture decouples perception, cognitive decision-making, and execution. Headless Chromium navigates to target web pages, extracts interactive DOM elements (buttons, inputs, links, forms, selects), and limits observational state according to simulated human visual scanning thresholds. The LLM acts as the decision core, selecting appropriate actions (click, fill, select, stop) guided by persona prompt directives and bounded by a dynamic patience budget.
          </p>
        </section>

        {/* Section 3: Experimental Conditions (E1, E2, E3) */}
        <section className="space-y-3">
          <h3 className="text-sm font-mono uppercase tracking-wider text-[#D6B477] font-semibold print:text-violet-700">
            3. Experimental Conditions
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
            <div className="p-4 rounded-xl bg-[#40302A] border border-[#543D34] print:border-slate-300">
              <span className="font-mono text-xs font-bold text-[#D6B477]">Condition E1</span>
              <h4 className="text-xs font-semibold text-[#F5EBDD] mt-1 print:text-black">Baseline Agent</h4>
              <p className="text-[11px] text-[#C6B8AA] mt-1 print:text-slate-600">
                Pure rational LLM agent without persona directives or cognitive constraints. Operates with maximum memory and unlimited patience.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#40302A] border border-[#543D34] print:border-slate-300">
              <span className="font-mono text-xs font-bold text-[#D6B477]">Condition E2</span>
              <h4 className="text-xs font-semibold text-[#F5EBDD] mt-1 print:text-black">Persona Only</h4>
              <p className="text-[11px] text-[#C6B8AA] mt-1 print:text-slate-600">
                Agent assigned demographic background (P1–P4) and behavioral goals, evaluating whether personality prompting alone alters interaction paths.
              </p>
            </div>
            <div className="p-4 rounded-xl bg-[#40302A] border border-[#543D34] print:border-slate-300">
              <span className="font-mono text-xs font-bold text-[#D6B477]">Condition E3</span>
              <h4 className="text-xs font-semibold text-[#F5EBDD] mt-1 print:text-black">Persona + Human Constraints</h4>
              <p className="text-[11px] text-[#C6B8AA] mt-1 print:text-slate-600">
                Persona prompt combined with strict cognitive boundaries: patience budget exhaustion, FIFO memory stack limits, and restricted visual scan fields.
              </p>
            </div>
          </div>
        </section>

        {/* Section 4: Persona Analysis */}
        <section className="space-y-3">
          <h3 className="text-sm font-mono uppercase tracking-wider text-[#D6B477] font-semibold print:text-violet-700">
            4. Synthetic Persona Calibration
          </h3>
          <p className="text-xs leading-relaxed text-[#C6B8AA] print:text-slate-800">
            Four calibrated user archetypes were developed:
          </p>
          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-[#C6B8AA] print:text-slate-800 pt-1">
            <li className="p-3 rounded-lg bg-[#40302A] border border-[#543D34]">
              <strong className="text-[#F5EBDD] print:text-black">P1 (First-Time User, Age 22):</strong> Explores carefully, reads all input descriptions, highly sensitive to ambiguous UI states.
            </li>
            <li className="p-3 rounded-lg bg-[#40302A] border border-[#543D34]">
              <strong className="text-[#F5EBDD] print:text-black">P2 (Elderly User, Age 65):</strong> Prefers linear single-column flows, requires explicit input labels, disoriented by unlabelled icons.
            </li>
            <li className="p-3 rounded-lg bg-[#40302A] border border-[#543D34]">
              <strong className="text-[#F5EBDD] print:text-black">P3 (Impatient User, Age 28):</strong> High speed, low patience budget, triggers premature form submission if navigation lags.
            </li>
            <li className="p-3 rounded-lg bg-[#40302A] border border-[#543D34]">
              <strong className="text-[#F5EBDD] print:text-black">P4 (Non-Native Speaker, Age 25):</strong> Struggles with complex administrative idioms, depends heavily on visual icons.
            </li>
          </ul>
        </section>

        {/* Section 5: Human Constraint Analysis */}
        <section className="space-y-3">
          <h3 className="text-sm font-mono uppercase tracking-wider text-[#D6B477] font-semibold print:text-violet-700">
            5. Human Cognitive Constraint Mechanisms
          </h3>
          <p className="text-xs leading-relaxed text-[#C6B8AA] print:text-slate-800">
            The <code className="text-[#D6B477] bg-[#40302A] px-1 rounded">HumanConstraints</code> module enforces biological cognitive ceilings:
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs pt-1">
            <div className="p-3 rounded-lg bg-[#40302A] border border-[#543D34]">
              <h5 className="font-semibold text-[#F5EBDD] print:text-black">Patience Budget</h5>
              <p className="text-[11px] text-[#C6B8AA] mt-1">
                A decrementing step budget. If an agent loops repeatedly without reaching goal states, patience drops to zero and forces an abandonment action.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-[#40302A] border border-[#543D34]">
              <h5 className="font-semibold text-[#F5EBDD] print:text-black">Working Memory Limit</h5>
              <p className="text-[11px] text-[#C6B8AA] mt-1">
                A bounded FIFO memory queue (3–5 items) modeling Miller&apos;s Law (7±2 chunks), preventing the agent from retaining unbounded state across page navigations.
              </p>
            </div>
            <div className="p-3 rounded-lg bg-[#40302A] border border-[#543D34]">
              <h5 className="font-semibold text-[#F5EBDD] print:text-black">Visual Attention Field</h5>
              <p className="text-[11px] text-[#C6B8AA] mt-1">
                Truncates the DOM list exposed to the LLM to simulate human foveal focus, preventing unrealistic instant awareness of off-screen elements.
              </p>
            </div>
          </div>
        </section>

        {/* Section 6: Evaluation Metrics & Results */}
        <section className="space-y-3">
          <h3 className="text-sm font-mono uppercase tracking-wider text-[#D6B477] font-semibold print:text-violet-700">
            6. Empirical Results & Heuristic Validation
          </h3>
          <p className="text-xs leading-relaxed text-[#C6B8AA] print:text-slate-800">
            Quantitative metrics for <strong className="text-[#F5EBDD] font-mono print:text-black">{selectedScopeLabel}</strong> computed across {reportStats.usabilityRunsCount} completed/failed usability runs ({reportStats.blockedRunsCount} access-blocked runs separated below and excluded from usability pass/fail averages):
          </p>
          {reportStats.totalRuns === 0 ? (
            <div className="rounded-xl border border-[#543D34] bg-[#211511]/60 p-6 text-center space-y-3">
              <div className="text-xs font-semibold text-[#F5EBDD]">
                No experiment runs recorded for <span className="font-mono text-[#D6B477]">{selectedScopeLabel}</span>
              </div>
              <p className="text-[11px] text-[#C6B8AA] max-w-md mx-auto">
                Run an E1, E2, or E3 experiment targeting this website in the Experiments or Website Testing workspace, or switch the website filter back to All Websites.
              </p>
              {selectedDomain !== 'All' && (
                <button
                  type="button"
                  onClick={() => setSelectedDomain('All')}
                  className="px-3 py-1.5 rounded-lg bg-[#40302A] hover:bg-[#4D3A33] border border-[#543D34] text-xs font-medium text-[#D6B477] transition-colors cursor-pointer"
                >
                  Show All Websites
                </button>
              )}
            </div>
          ) : (
          <>
          <div className="overflow-x-auto pt-1">
            <table className="w-full text-xs text-left">
              <thead className="border-b border-[#543D34] font-mono text-[10px] text-[#D6B477]">
                <tr>
                  <th className="pb-2">Condition</th>
                  <th className="pb-2">Usability Runs</th>
                  <th className="pb-2">Blocked Runs</th>
                  <th className="pb-2">Average Actions</th>
                  <th className="pb-2">Success Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#40302A] font-mono text-[11px]">
                {reportStats.rates.map((r) => (
                  <tr key={r.id}>
                    <td className="py-2 text-[#F5EBDD] font-sans font-medium">
                      <span className="px-1.5 py-0.5 rounded bg-[#40302A] text-[#D6B477] font-semibold mr-2 border border-[#543D34]">
                        {r.id}
                      </span>
                      {r.name}
                    </td>
                    <td className="py-2 text-[#C6B8AA]">{r.runs} Runs</td>
                    <td className="py-2 text-[#E29CA9]">{r.blockedRuns} Blocked</td>
                    <td className="py-2 text-[#D6B477]">{r.avgActions} Steps</td>
                    <td className="py-2 text-[#D6B477] font-bold">{r.avgRate === 'N/A' ? 'N/A' : `${r.avgRate}%`}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Per-Run Target URL, Domain, Task, Configuration & Access Ledger */}
          <div className="pt-4 space-y-2">
            <h4 className="text-xs font-mono uppercase tracking-wider text-[#D6B477] font-semibold">
              Run-by-Run Target, Persona &amp; Access Status Ledger (Latest 12 Runs)
            </h4>
            <div className="overflow-x-auto rounded-xl border border-[#543D34] bg-[#211511]/60 p-3">
              <table className="w-full text-xs text-left">
                <thead className="border-b border-[#543D34] font-mono text-[10px] text-[#D6B477]">
                  <tr>
                    <th className="pb-2 pr-3">Experiment &amp; Config</th>
                    <th className="pb-2 pr-3">Target Website</th>
                    <th className="pb-2 pr-3">Persona</th>
                    <th className="pb-2 pr-3">Task</th>
                    <th className="pb-2">Outcome &amp; Access Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#40302A] text-[11px]">
                  {reportStats.runLedgers.slice(-12).reverse().map((row, idx) => (
                    <tr key={idx} className="align-top">
                      <td className="py-2.5 pr-3">
                        <div className="font-mono text-[#D6B477] font-semibold">
                          {row.experimentId} • {row.experimentName}
                        </div>
                        <div className="text-[10px] text-[#C6B8AA]">
                          Persona: {row.personaEnabled ? 'On' : 'Off'} | Constraints: {row.constraintsEnabled ? 'On' : 'Off'}
                        </div>
                      </td>
                      <td className="py-2.5 pr-3">
                        <div className="font-mono text-[#F5EBDD]">{row.domain}</div>
                        <div className="text-[10px] text-[#C6B8AA] break-all max-w-[200px]">{row.url}</div>
                      </td>
                      <td className="py-2.5 pr-3 text-[#C6B8AA]">{row.personaLabel}</td>
                      <td className="py-2.5 pr-3 text-[#C6B8AA] max-w-[220px]">{row.task}</td>
                      <td className="py-2.5">
                        {row.isBlocked ? (
                          <div className="space-y-1">
                            <span className="inline-block px-2 py-0.5 rounded bg-[#713B48]/30 text-[#E29CA9] border border-[#713B48]/60 font-mono text-[10px]">
                              ACCESS BLOCKED ({row.gateType})
                            </span>
                            {row.blockedReason && (
                              <div className="text-[10px] text-[#C6B8AA] max-w-[200px]">{row.blockedReason}</div>
                            )}
                          </div>
                        ) : (
                          <div className="space-y-1">
                            <span className="inline-block px-2 py-0.5 rounded bg-[#D6B477]/20 text-[#D6B477] border border-[#D6B477]/30 font-mono text-[10px]">
                              {row.outcomeStatus.toUpperCase()} ({row.rate}%)
                            </span>
                            <div className="text-[10px] text-[#C6B8AA] font-mono">Access: Allowed</div>
                          </div>
                        )}
                      </td>
                    </tr>
                  ))}
                  {reportStats.runLedgers.length === 0 && (
                    <tr>
                      <td colSpan={5} className="py-6 text-center text-[#C6B8AA]">
                        No experiment runs recorded for {selectedScopeLabel}.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
          </>
          )}
        </section>

        {/* Section 7: Academic Limitations & Disclaimers */}
        <section className="space-y-3">
          <div className="p-4 rounded-xl border border-[#D6B477]/30 bg-[#D6B477]/10">
            <div className="flex items-center gap-2 mb-2">
              <ShieldAlert className="w-4 h-4 text-[#D6B477]" />
              <h4 className="text-xs font-bold text-[#D6B477] uppercase tracking-wider font-mono">
                7. Limitations &amp; Academic Disclosure ({selectedScopeLabel} — {reportStats.totalRuns} Analyzed Runs)
              </h4>
            </div>
            <ul className="space-y-1.5 text-xs text-[#C6B8AA] leading-relaxed list-disc list-inside">
              <li>
                <strong className="text-[#F5EBDD]">No Real-Human Validation:</strong> This current prototype has NOT undergone real-user validation studies. Findings represent simulated synthetic behavior only.
              </li>
              <li>
                <strong className="text-[#F5EBDD]">Controlled Test Environment:</strong> The current evaluation relies on a test website with seeded defects; results cannot be generalized to all commercial enterprise websites without broader empirical trials.
              </li>
              <li>
                <strong className="text-[#F5EBDD]">Similarity vs Human Ground Truth:</strong> High sequence similarity between E1, E2, and E3 reflects the deterministic nature of the structured form flow, not proof of human cognitive realism.
              </li>
              <li>
                <strong className="text-[#F5EBDD]">Single-Task Scope:</strong> Evaluated primarily on registration and multi-step form completion workflows.
              </li>
            </ul>
          </div>
        </section>

        {/* Section 8: Conclusion */}
        <section className="space-y-3">
          <h3 className="text-sm font-mono uppercase tracking-wider text-[#D6B477] font-semibold print:text-violet-700">
            8. Conclusion & Future Work
          </h3>
          <p className="text-xs leading-relaxed text-[#C6B8AA] print:text-slate-800">
            Synthetic User Lab demonstrates that constrained LLM agents can autonomously execute multi-step web usability protocols and pinpoint objective accessibility violations with zero human fatigue. Future research should prioritize conducting side-by-side comparative human user trials to quantitatively calibrate synthetic agent hesitation, eye-tracking saccades, and frustration abandonment thresholds against true human participant telemetry.
          </p>
        </section>
      </article>
      )}
    </div>
  );
};
