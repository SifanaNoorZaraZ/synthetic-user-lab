import React, { useEffect, useState } from 'react';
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
import { UNIVERSAL_WEBSITE_PRESETS } from '../lib/websitePresets';

export const WebsiteTestingPage: React.FC = () => {
  const { prefilledTestUrl, prefilledTask, prefilledPersonaId, setPrefilledTest, status } = useLab();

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

  // Keep the workspace fields in sync when another page pre-fills a test.
  useEffect(() => {
    if (prefilledTestUrl !== undefined) setUrl(prefilledTestUrl);
    if (prefilledTask !== undefined) setTask(prefilledTask);
    if (prefilledPersonaId !== undefined) setPersonaId(prefilledPersonaId);
  }, [prefilledTestUrl, prefilledTask, prefilledPersonaId]);

  // Quick preset targets (CampusConnect default + optional public websites)
  const presets = UNIVERSAL_WEBSITE_PRESETS;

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
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-[#543D34] pb-6">
        <div>
          <p className="text-xs font-mono uppercase tracking-[0.2em] text-[#D6B477] mb-2">Integrated Usability Workbench</p>
          <h2 className="text-xl font-bold text-[#F5EBDD] tracking-tight">Website Testing Workspace</h2>
          <p className="text-xs text-[#C6B8AA] mt-1 max-w-2xl">
            Inspect DOM structure, extract interactive element inventories, detect usability defects, and launch autonomous synthetic testing.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleInspectWebsite}
            disabled={isInspecting || !status.online}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#40302A] hover:bg-[#4D3A33] text-[#F5EBDD] border border-[#543D34] text-xs font-medium transition-all disabled:opacity-50 cursor-pointer"
          >
            <Search className={`w-3.5 h-3.5 ${isInspecting ? 'animate-spin text-[#D6B477]' : 'text-[#D6B477]'}`} />
            <span>{isInspecting ? 'Inspecting DOM...' : 'Start Inspection'}</span>
          </button>

          <button
            onClick={handleScanIssues}
            disabled={isAnalyzingIssues || !status.online}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#713B48]/30 hover:bg-[#713B48]/50 text-[#F5EBDD] border border-[#713B48]/50 text-xs font-medium transition-all disabled:opacity-50 cursor-pointer"
          >
            <AlertTriangle className={`w-3.5 h-3.5 ${isAnalyzingIssues ? 'animate-spin' : ''}`} />
            <span>{isAnalyzingIssues ? 'Scanning Defects...' : 'Scan Issues'}</span>
          </button>
        </div>
      </div>

      {errorMsg && (
        <div className="p-4 rounded-xl bg-[#713B48]/20 border border-[#713B48]/50 text-[#F5EBDD] text-xs flex items-center justify-between">
          <div className="flex items-center gap-2">
            <XCircle className="w-4 h-4 text-[#F5EBDD] shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button onClick={() => setErrorMsg(null)} className="text-[#C6B8AA] hover:text-[#F5EBDD] text-xs font-mono">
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
            className="rounded-2xl border border-[#543D34] bg-[#34231F] p-6 space-y-5"
          >
            <div className="flex items-center justify-between border-b border-[#543D34] pb-4">
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-[#D6B477]" />
                <h3 className="text-sm font-semibold text-[#F5EBDD]">Target Testing Setup</h3>
              </div>
              <span className="text-[10px] font-mono text-[#C6B8AA]">Playwright Live</span>
            </div>

            {/* Target URL */}
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[#D6B477] mb-1.5">
                Target Website URL
              </label>
              <input
                type="text"
                value={url}
                onChange={(e) => { setUrl(e.target.value); setPrefilledTest(e.target.value, undefined, undefined); }}
                placeholder="http://127.0.0.1:5500/"
                required
                className="w-full px-3 py-2 rounded-lg bg-[#211511] border border-[#543D34] focus:border-[#D6B477] text-xs text-[#F5EBDD] font-mono outline-none transition-colors"
              />
              <div className="flex flex-wrap gap-1.5 mt-2">
                {presets.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    onClick={() => {
                      setUrl(p.url);
                      if (!task.trim()) {
                        setTask(p.defaultTask);
                      }
                    }}
                    className={`text-[10px] font-mono px-2 py-0.5 rounded border cursor-pointer transition-colors ${
                      url === p.url
                        ? 'bg-[#D6B477]/20 text-[#D6B477] border-[#D6B477]/50'
                        : 'bg-[#40302A] hover:bg-[#4D3A33] text-[#C6B8AA] border-[#543D34]'
                    }`}
                    title={p.note}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Persona Selection */}
            <div>
              <label className="block text-xs font-mono uppercase tracking-wider text-[#D6B477] mb-1.5">
                Assigned Persona
              </label>
              <select
                value={personaId}
                onChange={(e) => { setPersonaId(e.target.value); setPrefilledTest(undefined, undefined, e.target.value); }}
                className="w-full px-3 py-2 rounded-lg bg-[#211511] border border-[#543D34] focus:border-[#D6B477] text-xs text-[#F5EBDD] outline-none transition-colors"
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
                <label className="text-xs font-mono uppercase tracking-wider text-[#D6B477]">
                  Testing Task Prompt
                </label>
              </div>
              <textarea
                value={task}
                onChange={(e) => { setTask(e.target.value); setPrefilledTest(undefined, e.target.value, undefined); }}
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
                  Step Budget
                </label>
                <span className="font-mono text-xs text-[#D6B477] font-semibold">{maxSteps} Actions</span>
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

            {/* Action Buttons */}
            <div className="space-y-2 pt-2">
              <button
                type="submit"
                disabled={isTestingAgent || !status.online}
                className="w-full py-2.5 rounded-xl bg-[#D6B477] hover:bg-[#c4a162] text-[#211511] text-xs font-semibold shadow-md flex items-center justify-center gap-2 transition-all disabled:opacity-50 cursor-pointer"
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
                className="w-full py-2 rounded-xl bg-[#40302A] hover:bg-[#4D3A33] text-[#F5EBDD] border border-[#543D34] text-xs font-medium flex items-center justify-center gap-1.5 transition-all disabled:opacity-50 cursor-pointer"
              >
                <AlertTriangle className="w-3.5 h-3.5 text-[#D6B477]" />
                <span>Quick Usability Issue Scan</span>
              </button>
            </div>
          </form>
        </div>

        {/* Right Column: Interactive Tabbed Workspace (8 cols) */}
        <div className="lg:col-span-8 space-y-6">
          {/* Top Navigation Tabs */}
          <div className="flex items-center justify-between border-b border-[#543D34] pb-3">
            <div className="flex items-center gap-2">
              <button
                onClick={() => setActiveTab('elements')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'elements'
                    ? 'bg-[#D6B477]/20 text-[#D6B477] border border-[#D6B477]/30'
                    : 'text-[#C6B8AA] hover:text-[#F5EBDD]'
                }`}
              >
                <Search className="w-3.5 h-3.5" />
                <span>DOM Inspection ({inspectionData ? 'Active' : 'Empty'})</span>
              </button>

              <button
                onClick={() => setActiveTab('issues')}
                className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer ${
                  activeTab === 'issues'
                    ? 'bg-[#713B48]/30 text-[#F5EBDD] border border-[#713B48]/50'
                    : 'text-[#C6B8AA] hover:text-[#F5EBDD]'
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
                    ? 'bg-[#D6B477]/20 text-[#D6B477] border border-[#D6B477]/30'
                    : 'text-[#C6B8AA] hover:text-[#F5EBDD]'
                }`}
              >
                <Terminal className="w-3.5 h-3.5" />
                <span>Agent Execution ({agentExecutionResult ? 'Done' : 'Idle'})</span>
              </button>
            </div>

            {inspectionData?.title && (
              <span className="text-[11px] font-mono text-[#C6B8AA] truncate max-w-xs">
                {inspectionData.title}
              </span>
            )}
          </div>

          {(inspectionData?.access_gate?.blocked ||
            detectedIssuesReport?.access_status?.blocked ||
            agentExecutionResult?.results?.session_report?.access_status?.blocked) && (
            <div className="p-3.5 rounded-xl bg-[#713B48]/20 border border-[#713B48]/60 text-[#F5EBDD] text-xs flex items-start gap-2.5">
              <ShieldAlert className="w-4 h-4 text-[#E29CA9] shrink-0 mt-0.5" />
              <div>
                <div className="font-semibold">
                  Target Website Restricted Automated Access (
                  {inspectionData?.access_gate?.gate_type ||
                    detectedIssuesReport?.access_status?.gate_type ||
                    agentExecutionResult?.results?.session_report?.access_status?.gate_type}
                  )
                </div>
                <p className="text-[#C6B8AA] mt-0.5">
                  {inspectionData?.access_gate?.reason ||
                    detectedIssuesReport?.access_status?.reason ||
                    agentExecutionResult?.results?.session_report?.access_status?.reason ||
                    'CAPTCHA, bot protection, or login wall encountered. Security gates are never bypassed.'}
                </p>
              </div>
            </div>
          )}

          {/* TAB 1: DOM Elements Inspector */}
          {activeTab === 'elements' && (
            <div className="rounded-2xl border border-[#543D34] bg-[#34231F] p-6 space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#543D34] pb-4">
                <div>
                  <h3 className="text-sm font-semibold text-[#F5EBDD]">Inspected Page Elements</h3>
                  <p className="text-xs text-[#C6B8AA]">Extracted in real time via Playwright Chromium automation</p>
                </div>

                {inspectionData && (
                  <div className="flex items-center gap-1 bg-[#211511] p-1 rounded-lg border border-[#543D34] text-[11px]">
                    {(['inputs', 'buttons', 'links', 'forms'] as const).map((tab) => (
                      <button
                        key={tab}
                        onClick={() => setActiveDomTab(tab)}
                        className={`px-2.5 py-1 rounded-md capitalize font-medium transition-all cursor-pointer ${
                          activeDomTab === tab
                            ? 'bg-[#D6B477] text-[#211511] shadow-sm'
                            : 'text-[#C6B8AA] hover:text-[#F5EBDD]'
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
                  <div className="w-10 h-10 rounded-full border-2 border-[#D6B477]/20 border-t-[#D6B477] animate-spin mx-auto" />
                  <p className="text-xs text-[#C6B8AA]">Navigating headless browser to {url} and parsing DOM...</p>
                </div>
              ) : inspectionData ? (
                <div className="space-y-4">
                  {/* Website summary header */}
                  <div className="p-3.5 rounded-xl bg-[#40302A] border border-[#543D34] flex items-center justify-between text-xs">
                    <div>
                      <span className="font-mono text-[10px] text-[#D6B477] uppercase">Page Title:</span>
                      <p className="text-sm font-bold text-[#F5EBDD] mt-0.5">{inspectionData.title || 'Untitled Page'}</p>
                    </div>
                    <div>
                      <span className="font-mono text-[10px] text-[#D6B477] uppercase">Target:</span>
                      <p className="font-mono text-[#D6B477] mt-0.5">{inspectionData.url || url}</p>
                    </div>
                  </div>

                  <div className="max-h-72 overflow-y-auto space-y-2 pr-1 font-mono text-xs">
                    {activeDomTab === 'inputs' && (
                      <div className="space-y-2">
                        {inspectionData.inputs?.map((input: any, idx: number) => (
                          <div
                            key={idx}
                            className="p-3 rounded-xl bg-[#40302A] border border-[#543D34] flex items-center justify-between text-xs"
                          >
                            <div>
                              <div className="text-[#F5EBDD]">
                                Type: <span className="text-[#D6B477]">{input.type || 'text'}</span> • Placeholder: &quot;{input.placeholder || 'none'}&quot;
                              </div>
                              <div className="text-[10px] text-[#C6B8AA] mt-0.5">
                                ID: <code>{input.id || 'none'}</code> • Name: <code>{input.name || 'none'}</code>
                              </div>
                            </div>
                            <span
                              className={`text-[10px] px-2 py-0.5 rounded font-mono ${
                                input.has_accessible_label
                                  ? 'bg-[#D6B477]/20 text-[#D6B477] border border-[#D6B477]/40'
                                  : 'bg-[#713B48]/20 text-[#F5EBDD] border border-[#713B48]/50'
                              }`}
                            >
                              {input.has_accessible_label ? 'Label Valid' : 'Missing Label'}
                            </span>
                          </div>
                        )) || <p className="text-[#C6B8AA]">No input fields detected</p>}
                      </div>
                    )}

                    {activeDomTab === 'buttons' && (
                      <div className="space-y-2">
                        {inspectionData.buttons?.map((btn: any, idx: number) => (
                          <div
                            key={idx}
                            className="p-3 rounded-xl bg-[#40302A] border border-[#543D34] flex items-center justify-between text-xs"
                          >
                            <div className="text-[#F5EBDD] font-sans font-medium">
                              &quot;{btn.text || 'Unnamed Button'}&quot;
                            </div>
                            <span className="text-[10px] text-[#C6B8AA]">
                              {btn.aria_label ? `aria: ${btn.aria_label}` : 'No aria-label'}
                            </span>
                          </div>
                        )) || <p className="text-[#C6B8AA]">No buttons detected</p>}
                      </div>
                    )}

                    {activeDomTab === 'links' && (
                      <div className="space-y-2">
                        {inspectionData.links?.map((link: any, idx: number) => (
                          <div
                            key={idx}
                            className="p-3 rounded-xl bg-[#40302A] border border-[#543D34] flex items-center justify-between text-xs"
                          >
                            <div className="truncate max-w-sm text-[#F5EBDD]">
                              {link.text || 'Link without text'}
                            </div>
                            <code className="text-[10px] text-[#D6B477] truncate max-w-xs">{link.href || '#'}</code>
                          </div>
                        )) || <p className="text-[#C6B8AA]">No links detected</p>}
                      </div>
                    )}

                    {activeDomTab === 'forms' && (
                      <div className="space-y-2">
                        {inspectionData.forms?.map((form: any, idx: number) => (
                          <div
                            key={idx}
                            className="p-3 rounded-xl bg-[#40302A] border border-[#543D34] flex items-center justify-between text-xs"
                          >
                            <div className="text-[#F5EBDD] font-sans">
                              Form #{idx + 1}
                            </div>
                            <span
                              className={`text-[10px] px-2 py-0.5 rounded font-mono ${
                                form.has_submit_button
                                  ? 'bg-[#D6B477]/20 text-[#D6B477] border border-[#D6B477]/40'
                                  : 'bg-[#713B48]/20 text-[#F5EBDD] border border-[#713B48]/50'
                              }`}
                            >
                              {form.has_submit_button ? 'Submit Button Present' : 'Missing Submit Button'}
                            </span>
                          </div>
                        )) || <p className="text-[#C6B8AA]">No forms detected</p>}
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="py-16 text-center text-[#C6B8AA] text-xs">
                  Click &ldquo;Start Inspection&rdquo; above to extract live elements from the website.
                </div>
              )}
            </div>
          )}

          {/* TAB 2: Detected Usability Issues */}
          {activeTab === 'issues' && (
            <div className="rounded-2xl border border-[#543D34] bg-[#34231F] p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-[#543D34] pb-4">
                <div>
                  <h3 className="text-sm font-semibold text-[#F5EBDD]">Detected Usability Defects</h3>
                  <p className="text-xs text-[#C6B8AA]">Evaluated against WCAG 2.1 and heuristic standards</p>
                </div>
                {detectedIssuesReport && (
                  <span className="text-xs font-mono text-[#D6B477] font-semibold px-2 py-0.5 rounded bg-[#40302A] border border-[#543D34]">
                    {detectedIssuesReport.analysis?.total_issues} Issues Identified
                  </span>
                )}
              </div>

              {isAnalyzingIssues ? (
                <div className="py-20 text-center space-y-3">
                  <div className="w-10 h-10 rounded-full border-2 border-[#D6B477]/20 border-t-[#D6B477] animate-spin mx-auto" />
                  <p className="text-xs text-[#C6B8AA]">Executing heuristic issue detectors against DOM nodes...</p>
                </div>
              ) : detectedIssuesReport ? (
                <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
                  {detectedIssuesReport.analysis?.issues?.map((issue) => {
                    const severityClass = {
                      High: 'bg-[#713B48]/30 text-[#F5EBDD] border-[#713B48]',
                      Medium: 'bg-[#D6B477]/20 text-[#D6B477] border-[#D6B477]/50',
                      Low: 'bg-[#C6B8AA]/10 text-[#C6B8AA] border-[#C6B8AA]/30',
                    }[issue.severity] || 'bg-[#40302A] text-[#C6B8AA]';

                    return (
                      <div
                        key={issue.id}
                        className="p-3.5 rounded-xl border border-[#543D34] bg-[#40302A] text-xs flex items-center justify-between gap-3"
                      >
                        <div className="flex items-center gap-3">
                          <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-[#211511] border border-[#543D34] text-[#C6B8AA]">
                            {issue.id}
                          </span>
                          <div>
                            <p className="font-medium text-[#F5EBDD]">{issue.issue}</p>
                            <p className="text-[10px] text-[#C6B8AA] mt-0.5">{issue.category}</p>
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
                <div className="py-16 text-center text-[#C6B8AA] text-xs">
                  Click &ldquo;Scan Issues&rdquo; above to run automated defect detection on {url}.
                </div>
              )}
            </div>
          )}

          {/* TAB 3: Agent Execution Timeline */}
          {activeTab === 'agent' && (
            <div className="rounded-2xl border border-[#543D34] bg-[#34231F] p-6 space-y-4">
              <div className="flex items-center justify-between border-b border-[#543D34] pb-4">
                <div>
                  <h3 className="text-sm font-semibold text-[#F5EBDD]">Autonomous Agent Trace</h3>
                  <p className="text-xs text-[#C6B8AA]">Step-by-step interaction sequence generated by Gemini</p>
                </div>
                {agentExecutionResult && (
                  <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-[#D6B477]/20 text-[#D6B477] border border-[#D6B477]/30">
                    {agentExecutionResult.results?.total_decisions || 4} Steps Executed
                  </span>
                )}
              </div>

              {isTestingAgent ? (
                <div className="py-20 text-center space-y-4">
                  <div className="w-12 h-12 rounded-full border-2 border-[#D6B477]/20 border-t-[#D6B477] animate-spin mx-auto" />
                  <p className="text-xs text-[#C6B8AA] max-w-sm mx-auto">
                    Agent is reading DOM state, consulting persona guidelines, and clicking/filling target controls...
                  </p>
                </div>
              ) : agentExecutionResult ? (
                <div className="space-y-4">
                  <div className="p-3.5 rounded-xl bg-[#40302A] border border-[#543D34] flex items-center justify-between text-xs">
                    <div>
                      <span className="font-mono text-[10px] text-[#D6B477] uppercase">Assigned Persona:</span>
                      <p className="font-semibold text-[#F5EBDD] mt-0.5">{agentExecutionResult.persona}</p>
                    </div>
                    <div>
                      <span className="font-mono text-[10px] text-[#D6B477] uppercase">Outcome:</span>
                      {(() => {
                        const outcome = agentExecutionResult.evaluation?.outcome_status;
                        if (outcome === 'completed') {
                          return (
                            <p className="font-semibold text-[#D6B477] mt-0.5 flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Task Completed
                            </p>
                          );
                        }
                        if (outcome === 'blocked') {
                          return (
                            <p className="font-semibold text-[#E29CA9] mt-0.5 flex items-center gap-1">
                              Access Blocked
                            </p>
                          );
                        }
                        if (outcome === 'incomplete') {
                          return (
                            <p className="font-semibold text-[#D6B477] mt-0.5 flex items-center gap-1">
                              Incomplete
                            </p>
                          );
                        }
                        if (outcome === 'failed') {
                          return (
                            <p className="font-semibold text-[#E29CA9] mt-0.5 flex items-center gap-1">
                              Task Failed
                            </p>
                          );
                        }
                        return (
                          <p className="font-semibold text-[#C6B8AA] mt-0.5 flex items-center gap-1">
                            Unverified
                          </p>
                        );
                      })()}
                    </div>
                  </div>

                  <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                    {agentExecutionResult.results?.decisions?.map((dec: any, idx: number) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-xl border border-[#543D34] bg-[#40302A] text-xs flex items-start gap-3"
                      >
                        <div className="w-6 h-6 rounded-md bg-[#D6B477]/10 border border-[#D6B477]/30 flex items-center justify-center font-mono font-bold text-[#D6B477] shrink-0 text-xs">
                          {idx + 1}
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="font-mono font-semibold uppercase text-[#F5EBDD] bg-[#211511] px-1.5 py-0.5 rounded text-[10px]">
                              {dec.type}
                            </span>
                            {dec.target && (
                              <code className="text-[#D6B477] bg-[#211511] px-1.5 py-0.5 rounded font-mono text-[11px] truncate">
                                {dec.target}
                              </code>
                            )}
                            {dec.value && (
                              <span className="text-[#C6B8AA] text-[11px]">
                                = &quot;<strong className="text-[#F5EBDD]">{dec.value}</strong>&quot;
                              </span>
                            )}
                          </div>
                          {dec.reason && (
                            <p className="text-[11px] text-[#C6B8AA] mt-1 italic">
                              &ldquo;{dec.reason}&rdquo;
                            </p>
                          )}
                        </div>
                        <CheckCircle2 className="w-4 h-4 text-[#D6B477] shrink-0 mt-0.5" />
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="py-16 text-center text-[#C6B8AA] text-xs">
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
