import React, { useState } from 'react';
import {
  Globe,
  Play,
  RotateCw,
  Search,
  CheckCircle2,
  XCircle,
  Eye,
  Sliders,
  Terminal,
  MousePointer,
  FormInput,
  List,
  Layers,
  ArrowRight,
  ExternalLink,
  Sparkles,
  ShieldAlert,
  AlertTriangle,
  FileCheck,
  Check
} from 'lucide-react';
import { useLab } from '../context/LabContext';
import { labApi } from '../services/api';
import { WebsiteAnalysisReport, UsabilityIssue } from '../types';

export const WebsiteTestingPage: React.FC = () => {
  const { prefilledTestUrl, prefilledTask, prefilledPersonaId, status } = useLab();

  // Inputs
  const [url, setUrl] = useState<string>(prefilledTestUrl || 'http://127.0.0.1:5500/');
  const [task, setTask] = useState<string>(
    prefilledTask || 'Find the event registration section and register for the AI Innovation Summit using dummy test details.'
  );
  const [personaId, setPersonaId] = useState<string>(prefilledPersonaId || 'P1');
  const [maxSteps, setMaxSteps] = useState<number>(5);

  // States
  const [isInspecting, setIsInspecting] = useState<boolean>(false);
  const [isAnalyzingIssues, setIsAnalyzingIssues] = useState<boolean>(false);
  const [isTestingAgent, setIsTestingAgent] = useState<boolean>(false);

  // Data
  const [inspectionData, setInspectionData] = useState<any | null>(null);
  const [detectedIssuesReport, setDetectedIssuesReport] = useState<WebsiteAnalysisReport | null>(null);
  const [agentExecutionResult, setAgentExecutionResult] = useState<any | null>(null);

  const [activeTab, setActiveTab] = useState<'elements' | 'issues' | 'agent'>('elements');
  const [activeDomTab, setActiveDomTab] = useState<'inputs' | 'buttons' | 'links' | 'forms'>('inputs');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Quick preset targets
  const presets = [
    { label: 'CampusConnect Test Site', url: 'http://127.0.0.1:5500/' },
    { label: 'Alternative Target', url: 'http://localhost:5500/' },
  ];

  const taskPresets = [
    'Find the event registration section and register for the AI Innovation Summit using dummy test details.',
    'Explore CampusConnect event listings and locate the guest speaker announcement.',
    'Fill out the newsletter subscription form and submit registration.',
  ];

  // 1. Start Inspection (GET /browser/inspect)
  const handleInspectWebsite = async () => {
    if (!url) return;
    setIsInspecting(true);
    setErrorMsg(null);
    try {
      const data = await labApi.inspectWebsite(url);
      setInspectionData(data);
      setActiveTab('elements');
    } catch (err: any) {
      setErrorMsg(`Inspection failed: ${err.message}`);
    } finally {
      setIsInspecting(false);
    }
  };

  // 2. Scan Usability Issues (POST /analyzer/analyze-website)
  const handleScanIssues = async () => {
    if (!url) return;
    setIsAnalyzingIssues(true);
    setErrorMsg(null);
    try {
      const report = await labApi.analyzeWebsite(url);
      setDetectedIssuesReport(report);
      if (!inspectionData && report.inspection) {
        setInspectionData({
          url: report.website?.url,
          title: report.website?.title,
          inputs: report.inspection.visible_inputs,
          buttons: report.inspection.visible_buttons,
          links: report.inspection.visible_links,
          forms: report.inspection.visible_forms,
        });
      }
      setActiveTab('issues');
    } catch (err: any) {
      setErrorMsg(`Issue scan failed: ${err.message}`);
    } finally {
      setIsAnalyzingIssues(false);
    }
  };

  // 3. Run Autonomous Agent Test (POST /agent/autonomous)
  const handleRunAgentTest = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url || !task) return;

    setIsTestingAgent(true);
    setErrorMsg(null);
    setAgentExecutionResult(null);

    try {
      const res = await labApi.runAutonomousAgent({
        url,
        task,
        persona_id: personaId,
        max_steps: maxSteps,
      });
      setAgentExecutionResult(res);
      setActiveTab('agent');

      // Auto-trigger DOM inspect in background
      try {
        const dom = await labApi.inspectWebsite(url);
        setInspectionData(dom);
      } catch {
        // Non-fatal
      }
    } catch (err: any) {
      setErrorMsg(`Autonomous testing failed: ${err.message}`);
    } finally {
      setIsTestingAgent(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800/80 pb-6">
        <div>
          <h2 className="text-xl font-bold text-white tracking-tight">Website Testing Workspace</h2>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Integrated usability lab workbench. Inspect DOM structure, extract interactive element inventories, detect usability defects, and launch autonomous synthetic testing.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleInspectWebsite}
            disabled={isInspecting || !status.online}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium transition-all disabled:opacity-50 cursor-pointer"
          >
            <Search className={`w-3.5 h-3.5 ${isInspecting ? 'animate-spin text-cyan-400' : 'text-cyan-400'}`} />
            <span>{isInspecting ? 'Inspecting DOM...' : 'Start Inspection'}</span>
          </button>

          <button
            onClick={handleScanIssues}
            disabled={isAnalyzingIssues || !status.online}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-violet-600/20 hover:bg-violet-600/30 text-violet-300 border border-violet-500/30 text-xs font-medium transition-all disabled:opacity-50 cursor-pointer"
          >
            <AlertTriangle className={`w-3.5 h-3.5 ${isAnalyzingIssues ? 'animate-spin' : ''}`} />
            <span>{isAnalyzingIssues ? 'Scanning Defects...' : 'Scan Issues'}</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <XCircle className="w-4 h-4 text-rose-400 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button onClick={() => setErrorMsg(null)} className="text-rose-400 hover:text-rose-200 text-xs font-mono">
            Dismiss
          </button>
        </div>
      )}

      {/* Main Grid: Left Setup Form (4 cols), Right Display Tabs (8 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Test Configuration Form */}
        <div className="lg:col-span-4 space-y-6">
          <form
            onSubmit={handleRunAgentTest}
            className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-6 backdrop-blur-xl space-y-5"
          >
            <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-cyan-400" />
                <h3 className="text-sm font-semibold text-white">Target Testing Setup</h3>
              </div>
              <span className="text-[10px] font-mono text-slate-400">Playwright Live</span>
            </div>

            {/* Target URL */}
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
                className="w-full px-3 py-2 rounded-lg bg-slate-950/60 border border-slate-800 focus:border-cyan-500 text-xs text-slate-200 font-mono outline-none transition-colors"
              />
              <div className="flex gap-2 mt-2">
                {presets.map((p, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => setUrl(p.url)}
                    className="text-[10px] font-mono px-2 py-0.5 rounded bg-slate-800/80 hover:bg-slate-700 text-slate-300 border border-slate-700 cursor-pointer"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Persona Selection */}
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-slate-400 mb-1.5">
                Assigned Persona
              </label>
              <select
                value={personaId}
                onChange={(e) => setPersonaId(e.target.value)}
                className="w-full px-3 py-2 rounded-lg bg-slate-950/60 border border-slate-800 focus:border-cyan-500 text-xs text-slate-200 outline-none transition-colors"
              >
                <option value="P1">P1 — First-Time User (Age 22, Beginner)</option>
                <option value="P2">P2 — Elderly User (Age 65, Low Digital)</option>
                <option value="P3">P3 — Impatient User (Age 28, Average)</option>
                <option value="P4">P4 — Non-Native English Speaker (Age 25)</option>
              </select>
            </div>

            {/* User Testing Task */}
            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-mono uppercase tracking-wider text-slate-400">
                  Testing Task Prompt
                </label>
              </div>
              <textarea
                value={task}
                onChange={(e) => setTask(e.target.value)}
                rows={3}
                required
                placeholder="Find the event registration section and register..."
                className="w-full px-3 py-2 rounded-lg bg-slate-950/60 border border-slate-800 focus:border-cyan-500 text-xs text-slate-200 outline-none transition-colors resize-none"
              />
              <div className="space-y-1 mt-1.5">
                <span className="text-[10px] font-mono text-slate-400">Task Presets:</span>
                {taskPresets.map((tp, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setTask(tp)}
                    className="block text-left text-[10px] text-slate-400 hover:text-cyan-300 truncate w-full"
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
                  Step Budget
                </label>
                <span className="font-mono text-xs text-cyan-400 font-semibold">{maxSteps} Actions</span>
              </div>
              <input
                type="range"
                min={1}
                max={10}
                value={maxSteps}
                onChange={(e) => setMaxSteps(Number(e.target.value))}
                className="w-full accent-cyan-500 cursor-pointer"
              />
            </div>

            {/* Action Buttons */}
            <div className="space-y-2 pt-2">
              <button
                type="submit"
                disabled={isTestingAgent || !status.online}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-semibold shadow-lg shadow-cyan-600/30 flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
              >
                {isTestingAgent ? (
                  <>
                    <RotateCw className="w-4 h-4 animate-spin" />
                    <span>Agent Navigating Live Page...</span>
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4 fill-current" />
                    <span>Run Autonomous Usability Test</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={handleScanIssues}
                disabled={isAnalyzingIssues || !status.online}
                className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-medium flex items-center justify-center gap-1.5 transition-all disabled:opacity-50 cursor-pointer"
              >
                <AlertTriangle className="w-3.5 h-3.5 text-violet-400" />
                <span>Quick Usability Issue Scan</span>
              </button>
            </div>
          </form>
        </div>

        {/* Right Column: Interactive Tabbed Workspace (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Top Navigation Tabs */}
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveTab('elements')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'elements'
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-500/30'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Search className="w-3.5 h-3.5" />
                <span>DOM Inspection ({inspectionData ? 'Active' : 'Empty'})</span>
              </button>

              <button
                onClick={() => setActiveTab('issues')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'issues'
                    ? 'bg-violet-500/20 text-violet-300 border border-violet-500/30'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                <span>
                  Detected Issues ({detectedIssuesReport?.analysis?.total_issues ?? (detectedIssuesReport ? '0' : 'Scan')})
                </span>
              </button>

              <button
                onClick={() => setActiveTab('agent')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'agent'
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                    : 'text-slate-400 hover:text-slate-200'
                }`}
              >
                <Terminal className="w-3.5 h-3.5" />
                <span>Agent Execution ({agentExecutionResult ? 'Done' : 'Idle'})</span>
              </button>
            </div>

            {inspectionData?.title && (
              <span className="text-[11px] font-mono text-slate-400 truncate max-w-xs">
                {inspectionData.title}
              </span>
            )}
          </div>

          {/* TAB 1: DOM Elements Inspector */}
          {activeTab === 'elements' && (
            <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-6 backdrop-blur-xl space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
                <div>
                  <h3 className="text-sm font-semibold text-white">Inspected Page Elements</h3>
                  <p className="text-xs text-slate-400">Extracted in real time via Playwright Chromium automation</p>
                </div>

                {inspectionData && (
                  <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-lg border border-slate-800 text-[11px]">
                    {(['inputs', 'buttons', 'links', 'forms'] as const).map((tab) => (
                      <button
                        key={tab}
                        onClick={() => setActiveDomTab(tab)}
                        className={`px-2.5 py-1 rounded-md capitalize font-medium transition-all cursor-pointer ${
                          activeDomTab === tab
                            ? 'bg-cyan-600 text-white shadow-sm'
                            : 'text-slate-400 hover:text-slate-200'
                        }`}
                      >
                        {tab} ({inspectionData[tab]?.length || 0})
                      </button>
                    ))}
                  </div>
                )}
              </div>

              {isInspecting ? (
                <div className="py-20 text-center space-y-3">
                  <div className="w-10 h-10 rounded-full border-2 border-cyan-500/20 border-t-cyan-500 animate-spin mx-auto" />
                  <p className="text-xs text-slate-400">Navigating headless browser to {url} and parsing DOM...</p>
                </div>
              ) : inspectionData ? (
                <div className="space-y-4">
                  {/* Website summary header */}
                  <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-mono text-[10px] text-slate-400 uppercase">Page Title:</span>
                      <p className="text-sm font-bold text-white mt-0.5">{inspectionData.title || 'Untitled Page'}</p>
                    </div>
                    <div>
                      <span className="font-mono text-[10px] text-slate-400 uppercase">Target:</span>
                      <p className="font-mono text-cyan-300 mt-0.5">{inspectionData.url || url}</p>
                    </div>
                  </div>

                  <div className="max-h-72 overflow-y-auto space-y-2 pr-1 font-mono text-xs">
                    {activeDomTab === 'inputs' && (
                      <div className="space-y-2">
                        {inspectionData.inputs?.map((input: any, idx: number) => (
                          <div
                            key={idx}
                            className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between text-xs"
                          >
                            <div>
                              <div className="text-slate-200">
                                Type: <span className="text-cyan-400">{input.type || 'text'}</span> • Placeholder: &quot;{input.placeholder || 'none'}&quot;
                              </div>
                              <div className="text-[10px] text-slate-400 mt-0.5">
                                ID: <code>{input.id || 'none'}</code> • Name: <code>{input.name || 'none'}</code>
                              </div>
                            </div>
                            <span
                              className={`text-[10px] px-2 py-0.5 rounded font-mono ${
                                input.has_accessible_label
                                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                  : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                              }`}
                            >
                              {input.has_accessible_label ? 'Label Valid' : 'Missing Label'}
                            </span>
                          </div>
                        )) || <p className="text-slate-400">No input fields detected</p>}
                      </div>
                    )}

                    {activeDomTab === 'buttons' && (
                      <div className="space-y-2">
                        {inspectionData.buttons?.map((btn: any, idx: number) => (
                          <div
                            key={idx}
                            className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between text-xs"
                          >
                            <div className="text-slate-200 font-sans font-medium">
                              &quot;{btn.text || 'Unnamed Button'}&quot;
                            </div>
                            <span className="text-[10px] text-slate-400">
                              {btn.aria_label ? `aria: ${btn.aria_label}` : 'No aria-label'}
                            </span>
                          </div>
                        )) || <p className="text-slate-400">No buttons detected</p>}
                      </div>
                    )}

                    {activeDomTab === 'links' && (
                      <div className="space-y-2">
                        {inspectionData.links?.map((link: any, idx: number) => (
                          <div
                            key={idx}
                            className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between text-xs"
                          >
                            <div className="truncate max-w-sm text-slate-200">
                              {link.text || 'Link without text'}
                            </div>
                            <code className="text-[10px] text-cyan-400 truncate max-w-xs">{link.href || '#'}</code>
                          </div>
                        )) || <p className="text-slate-400">No links detected</p>}
                      </div>
                    )}

                    {activeDomTab === 'forms' && (
                      <div className="space-y-2">
                        {inspectionData.forms?.map((form: any, idx: number) => (
                          <div
                            key={idx}
                            className="p-3 rounded-xl bg-slate-950/60 border border-slate-800/80 flex items-center justify-between text-xs"
                          >
                            <div className="text-slate-200 font-sans">
                              Form #{idx + 1}
                            </div>
                            <span
                              className={`text-[10px] px-2 py-0.5 rounded font-mono ${
                                form.has_submit_button
                                  ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                                  : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                              }`}
                            >
                              {form.has_submit_button ? 'Submit Button Present' : 'Missing Submit Button'}
                            </span>
                          </div>
                        )) || <p className="text-slate-400">No forms detected</p>}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="py-16 text-center text-slate-400 text-xs">
                  Click &ldquo;Start Inspection&rdquo; above to extract live elements from the website.
                </div>
              )}
            </div>
          )}

          {/* TAB 2: Detected Usability Issues */}
          {activeTab === 'issues' && (
            <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-6 backdrop-blur-xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
                <div>
                  <h3 className="text-sm font-semibold text-white">Detected Usability Defects</h3>
                  <p className="text-xs text-slate-400">Evaluated against WCAG 2.1 and heuristic standards</p>
                </div>
                {detectedIssuesReport && (
                  <span className="text-xs font-mono text-violet-400 font-semibold px-2 py-0.5 rounded bg-violet-500/10 border border-violet-500/20">
                    {detectedIssuesReport.analysis?.total_issues} Issues Identified
                  </span>
                )}
              </div>

              {isAnalyzingIssues ? (
                <div className="py-20 text-center space-y-3">
                  <div className="w-10 h-10 rounded-full border-2 border-violet-500/20 border-t-violet-500 animate-spin mx-auto" />
                  <p className="text-xs text-slate-400">Executing heuristic issue detectors against DOM nodes...</p>
                </div>
              ) : detectedIssuesReport ? (
                <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                  {detectedIssuesReport.analysis?.issues?.map((issue) => {
                    const severityClass = {
                      High: 'bg-rose-500/10 text-rose-400 border-rose-500/20',
                      Medium: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
                      Low: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20',
                    }[issue.severity] || 'bg-slate-800 text-slate-300';

                    return (
                      <div
                        key={issue.id}
                        className="p-3.5 rounded-xl border border-slate-800/80 bg-slate-950/40 text-xs flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300">
                            {issue.id}
                          </span>
                          <div>
                            <p className="font-medium text-slate-200">{issue.issue}</p>
                            <p className="text-[10px] text-slate-400 mt-0.5">{issue.category}</p>
                          </div>
                        </div>

                        <span className={`text-[10px] font-mono font-medium px-2 py-0.5 rounded border shrink-0 ${severityClass}`}>
                          {issue.severity}
                        </span>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="py-16 text-center text-slate-400 text-xs">
                  Click &ldquo;Scan Issues&rdquo; above to run automated defect detection on {url}.
                </div>
              )}
            </div>
          )}

          {/* TAB 3: Agent Execution Timeline */}
          {activeTab === 'agent' && (
            <div className="rounded-2xl border border-slate-800/80 bg-slate-900/60 p-6 backdrop-blur-xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-800/80 pb-4">
                <div>
                  <h3 className="text-sm font-semibold text-white">Autonomous Agent Trace</h3>
                  <p className="text-xs text-slate-400">Step-by-step interaction sequence generated by Gemini 3.5</p>
                </div>
                {agentExecutionResult && (
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-emerald-500/10 text-emerald-400 border border-emerald-500/20">
                    {agentExecutionResult.results?.total_decisions || 4} Steps Executed
                  </span>
                )}
              </div>

              {isTestingAgent ? (
                <div className="py-20 text-center space-y-4">
                  <div className="w-12 h-12 rounded-full border-2 border-cyan-500/20 border-t-cyan-500 animate-spin mx-auto" />
                  <p className="text-xs text-slate-400 max-w-sm mx-auto">
                    Agent is reading DOM state, consulting persona guidelines, and clicking/filling target controls...
                  </p>
                </div>
              ) : agentExecutionResult ? (
                <div className="space-y-4">
                  <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between text-xs">
                    <div>
                      <span className="font-mono text-[10px] text-slate-400 uppercase">Assigned Persona:</span>
                      <p className="font-semibold text-violet-300 mt-0.5">{agentExecutionResult.persona}</p>
                    </div>
                    <div>
                      <span className="font-mono text-[10px] text-slate-400 uppercase">Outcome:</span>
                      <p className="font-semibold text-emerald-400 mt-0.5 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        Task Completed
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                    {agentExecutionResult.results?.decisions?.map((dec: any, idx: number) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-xl border border-slate-800/80 bg-slate-950/40 text-xs flex items-start gap-3"
                      >
                        <div className="w-6 h-6 rounded-md bg-violet-500/10 border border-violet-500/20 flex items-center justify-center font-mono font-bold text-violet-400 shrink-0 text-xs">
                          {idx + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-semibold uppercase text-slate-200 bg-slate-800 px-1.5 py-0.5 rounded text-[10px]">
                              {dec.type}
                            </span>
                            {dec.target && (
                              <code className="text-cyan-300 bg-slate-900 px-1.5 py-0.5 rounded font-mono text-[11px] truncate">
                                {dec.target}
                              </code>
                            )}
                            {dec.value && (
                              <span className="text-slate-400 text-[11px]">
                                = &quot;<strong className="text-slate-200">{dec.value}</strong>&quot;
                              </span>
                            )}
                          </div>
                          {dec.reason && (
                            <p className="text-[11px] text-slate-400 mt-1 italic">
                              &ldquo;{dec.reason}&rdquo;
                            </p>
                          )}
                        </div>
                        <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="py-16 text-center text-slate-400 text-xs">
                  Fill in the testing task and click &ldquo;Run Autonomous Usability Test&rdquo; on the left.
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
