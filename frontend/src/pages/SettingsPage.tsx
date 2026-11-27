import React, { useState } from 'react';
import {
  Settings,
  Server,
  Globe,
  Database,
  Cpu,
  RefreshCw,
  CheckCircle2,
  XCircle,
  Save,
  RotateCcw,
  Sparkles,
  ShieldCheck,
  FileCode,
  Activity,
  AlertTriangle,
} from 'lucide-react';
import { useLab } from '../context/LabContext';
import { getApiBaseUrl, setApiBaseUrl, DEFAULT_API_BASE, labApi } from '../services/api';

export const SettingsPage: React.FC = () => {
  const { status, results, personas, refreshAllData } = useLab();
  const [apiUrl, setApiUrl] = useState<string>(getApiBaseUrl());
  const [testSiteUrl, setTestSiteUrl] = useState<string>('http://127.0.0.1:5500/');
  const [isTesting, setIsTesting] = useState<boolean>(false);
  const [testStatusMsg, setTestStatusMsg] = useState<string | null>(null);
  const [testSuccess, setTestSuccess] = useState<boolean>(false);
  const [isSaved, setIsSaved] = useState<boolean>(false);

  const handleSaveApi = (e: React.FormEvent) => {
    e.preventDefault();
    setApiBaseUrl(apiUrl);
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2500);
    refreshAllData();
  };

  const handleResetDefault = () => {
    setApiUrl(DEFAULT_API_BASE);
    setApiBaseUrl(DEFAULT_API_BASE);
    refreshAllData();
  };

  const handleTestConnection = async () => {
    setIsTesting(true);
    setTestStatusMsg(null);
    try {
      const res = await labApi.checkHealth();
      if (res.online) {
        setTestSuccess(true);
        setTestStatusMsg(`Connected · Latency ${res.latencyMs}ms · ${res.project}`);
      } else {
        setTestSuccess(false);
        setTestStatusMsg('Connection failed: server did not respond at the configured URL.');
      }
    } catch (err: any) {
      setTestSuccess(false);
      setTestStatusMsg(`Error: ${err.message}`);
    } finally {
      setIsTesting(false);
    }
  };

  const SectionHeader = ({ icon: Icon, title, color = 'text-gold-500' }: { icon: React.ElementType; title: string; color?: string }) => (
    <div className="flex items-center gap-2.5 pb-4 border-b border-espresso-700/40 mb-5">
      <Icon className={`w-4 h-4 ${color}`} />
      <h3 className="text-sm font-semibold text-ivory-200">{title}</h3>
    </div>
  );

  return (
    <div className="space-y-10 max-w-4xl mx-auto">
      {/* Page Header */}
      <div className="border-b border-espresso-700/40 pb-8">
        <p className="text-xs font-mono uppercase tracking-[0.2em] text-gold-500/70 mb-2">Platform Configuration</p>
        <h2 className="font-serif text-3xl text-ivory-100 leading-tight">Settings & Diagnostics</h2>
        <p className="text-sm text-ivory-300/60 mt-2 max-w-2xl leading-relaxed">
          Configure FastAPI backend connectivity, Playwright test target domains, model telemetry parameters, and data persistence paths.
        </p>
      </div>

      {/* Backend Connection */}
      <div className="rounded-2xl border border-espresso-700/40 bg-espresso-950/60 p-7">
        <SectionHeader icon={Server} title="FastAPI Backend Endpoint" />

        <div className="flex items-center gap-3 mb-6 p-3 rounded-lg border border-espresso-700/30 bg-espresso-900/40">
          <div className={`w-2.5 h-2.5 rounded-full ${status.online ? 'bg-gold-400 shadow-[0_0_8px_rgba(217,167,78,0.6)]' : 'bg-wine-500'}`} />
          <span className="text-sm text-ivory-300/80 font-mono">
            {status.online ? `Online · ${status.latencyMs}ms` : 'Offline · No response'}
          </span>
          {status.online && <CheckCircle2 className="w-4 h-4 text-gold-400 ml-auto" />}
          {!status.online && <XCircle className="w-4 h-4 text-wine-400 ml-auto" />}
        </div>

        <form onSubmit={handleSaveApi} className="space-y-4">
          <div>
            <label className="block text-[10px] font-mono uppercase tracking-[0.18em] text-gold-500/60 mb-2">
              API Base URL
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={apiUrl}
                onChange={(e) => setApiUrl(e.target.value)}
                placeholder="http://127.0.0.1:8000"
                required
                className="flex-1 px-4 py-2.5 rounded-lg bg-espresso-900/60 border border-espresso-700/40 focus:border-gold-600/60 text-sm text-ivory-200 font-mono outline-none transition-colors"
              />
              <button
                type="button"
                onClick={handleTestConnection}
                disabled={isTesting}
                className="px-4 py-2.5 rounded-lg bg-espresso-800 hover:bg-espresso-700 border border-espresso-600/40 text-ivory-200 text-sm font-medium transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isTesting ? 'animate-spin' : ''}`} />
                <span>Test</span>
              </button>
              <button
                type="submit"
                className="px-5 py-2.5 rounded-lg bg-burgundy-700 hover:bg-burgundy-600 border border-burgundy-500/40 text-ivory-100 text-sm font-medium transition-all flex items-center gap-2 cursor-pointer"
              >
                <Save className="w-3.5 h-3.5 text-gold-400" />
                <span>{isSaved ? 'Saved ✓' : 'Save'}</span>
              </button>
            </div>
            <p className="text-[11px] text-ivory-300/40 font-mono mt-2">Default: http://127.0.0.1:8000</p>
          </div>

          {testStatusMsg && (
            <div className={`p-3.5 rounded-lg border flex items-start gap-2.5 text-sm ${
              testSuccess
                ? 'border-gold-700/40 bg-gold-900/20 text-gold-300'
                : 'border-wine-700/40 bg-wine-900/20 text-wine-300'
            }`}>
              {testSuccess
                ? <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
                : <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
              }
              <span className="font-mono text-xs">{testStatusMsg}</span>
            </div>
          )}

          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleResetDefault}
              className="text-xs text-ivory-300/50 hover:text-ivory-300/80 flex items-center gap-1.5 font-mono transition-colors"
            >
              <RotateCcw className="w-3 h-3" />
              Reset to default URL
            </button>
          </div>
        </form>
      </div>

      {/* Target Test Site */}
      <div className="rounded-2xl border border-espresso-700/40 bg-espresso-950/60 p-7">
        <SectionHeader icon={Globe} title="Target Testing Website" color="text-champagne-400" />
        <div>
          <label className="block text-[10px] font-mono uppercase tracking-[0.18em] text-gold-500/60 mb-2">
            Default Test Site Address
          </label>
          <input
            type="text"
            value={testSiteUrl}
            onChange={(e) => setTestSiteUrl(e.target.value)}
            className="w-full px-4 py-2.5 rounded-lg bg-espresso-900/60 border border-espresso-700/40 focus:border-gold-600/60 text-sm text-ivory-200 font-mono outline-none transition-colors"
          />
          <p className="text-[11px] text-ivory-300/40 mt-2">
            Points to the local synthetic test site at <code className="text-gold-500/60">data/test_site/index.html</code> — the CampusConnect event registration portal with 8 seeded usability defects.
          </p>
        </div>
      </div>

      {/* Diagnostics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* LLM Engine */}
        <div className="rounded-2xl border border-espresso-700/40 bg-espresso-950/60 p-7">
          <SectionHeader icon={Cpu} title="LLM Decision Engine" color="text-champagne-400" />
          <div className="space-y-0">
            {[
              { label: 'Primary Model', value: 'gemini-2.5-flash-lite', accent: 'text-gold-400' },
              { label: 'Fallback Model 1', value: 'gemini-2.5-flash', accent: 'text-ivory-300' },
              { label: 'Fallback Model 2', value: 'gemini-2.0-flash', accent: 'text-ivory-300' },
              { label: 'Response MIME', value: 'application/json', accent: 'text-champagne-400' },
              { label: 'Temperature', value: '0.2 · Low stochasticity', accent: 'text-ivory-300/70' },
            ].map(({ label, value, accent }) => (
              <div key={label} className="flex justify-between py-3 border-b border-espresso-700/20 last:border-b-0 text-sm">
                <span className="text-ivory-300/60">{label}</span>
                <span className={`font-mono text-xs font-semibold ${accent}`}>{value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Data Storage */}
        <div className="rounded-2xl border border-espresso-700/40 bg-espresso-950/60 p-7">
          <SectionHeader icon={Database} title="Data Storage & Ground Truth" color="text-champagne-400" />
          <div className="space-y-0">
            {[
              { label: 'Results File', value: 'data/experiment_results.json', accent: 'text-ivory-300/70' },
              { label: 'Total Saved Runs', value: `${results.length}`, accent: 'text-gold-400' },
              { label: 'Ground Truth File', value: 'data/ground_truth.json', accent: 'text-ivory-300/70' },
              { label: 'Seeded Defects', value: '8 Issues', accent: 'text-champagne-400' },
              { label: 'Active Personas', value: `${personas.length || 4} Profiles`, accent: 'text-gold-400' },
            ].map(({ label, value, accent }) => (
              <div key={label} className="flex justify-between py-3 border-b border-espresso-700/20 last:border-b-0 text-sm">
                <span className="text-ivory-300/60">{label}</span>
                <span className={`font-mono text-xs font-semibold ${accent}`}>{value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* API Endpoint Reference */}
      <div className="rounded-2xl border border-espresso-700/40 bg-espresso-950/60 p-7">
        <SectionHeader icon={FileCode} title="Available API Endpoints" color="text-champagne-400" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          {[
            { method: 'GET', path: '/', desc: 'Health check & version' },
            { method: 'GET', path: '/personas', desc: 'List synthetic personas' },
            { method: 'POST', path: '/agent/run', desc: 'Run scripted agent actions' },
            { method: 'POST', path: '/agent/autonomous', desc: 'Run autonomous agent task' },
            { method: 'POST', path: '/experiments/run', desc: 'Execute E1 / E2 / E3 experiment' },
            { method: 'GET', path: '/experiments/results', desc: 'Fetch all saved results' },
            { method: 'GET', path: '/experiments/compare-saved', desc: 'Cross-condition comparison' },
            { method: 'POST', path: '/analyzer/analyze-website', desc: 'Full heuristic website scan' },
            { method: 'POST', path: '/analyzer/detect-issues', desc: 'Issue detection from observation' },
          ].map(({ method, path, desc }) => (
            <div
              key={path}
              className="flex items-center gap-3 p-3 rounded-lg bg-espresso-900/40 border border-espresso-700/30"
            >
              <span className={`text-[10px] font-mono font-bold px-1.5 py-0.5 rounded border shrink-0 ${
                method === 'GET'
                  ? 'border-champagne-700/40 bg-champagne-900/10 text-champagne-400'
                  : 'border-gold-700/40 bg-gold-900/20 text-gold-400'
              }`}>
                {method}
              </span>
              <div className="min-w-0">
                <p className="font-mono text-xs text-ivory-200 truncate">{path}</p>
                <p className="text-[10px] text-ivory-300/50 truncate">{desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Activity Log Strip */}
      <div className="rounded-2xl border border-espresso-700/40 bg-espresso-950/60 p-7">
        <SectionHeader icon={Activity} title="Platform Status" color="text-champagne-400" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            {
              label: 'FastAPI Backend',
              value: status.online ? 'Online' : 'Offline',
              sub: status.online ? `${status.latencyMs}ms response time` : 'Not reachable at configured URL',
              ok: status.online,
            },
            {
              label: 'Vite Frontend',
              value: 'Running',
              sub: 'http://localhost:5173',
              ok: true,
            },
            {
              label: 'Data Persistence',
              value: results.length > 0 ? 'Active' : 'Empty',
              sub: `${results.length} experiment records stored`,
              ok: results.length >= 0,
            },
          ].map(({ label, value, sub, ok }) => (
            <div
              key={label}
              className={`p-4 rounded-xl border ${ok ? 'border-gold-700/30 bg-gold-900/10' : 'border-wine-700/30 bg-wine-900/10'}`}
            >
              <div className="flex items-center gap-2 mb-2">
                <div className={`w-2 h-2 rounded-full ${ok ? 'bg-gold-400' : 'bg-wine-500'}`} />
                <span className="text-xs font-mono text-ivory-300/70">{label}</span>
              </div>
              <p className={`text-sm font-semibold ${ok ? 'text-gold-400' : 'text-wine-400'}`}>{value}</p>
              <p className="text-[11px] text-ivory-300/50 mt-0.5">{sub}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
