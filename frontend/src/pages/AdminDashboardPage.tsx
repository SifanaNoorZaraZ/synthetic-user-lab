import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  ShieldAlert,
  ShieldCheck,
  HardDrive,
  Activity,
  Layers,
  Globe,
  Settings,
  Lock,
  LogOut,
  RefreshCw,
  Sliders,
  CheckCircle2,
  AlertTriangle,
  ExternalLink,
  Users,
  Eye,
  Save,
  Server
} from 'lucide-react';
import { useLab } from '../context/LabContext';
import { labApi } from '../services/api';

export const AdminDashboardPage: React.FC = () => {
  const {
    isOwner,
    ownerUsername,
    logoutOwner,
    setActivePage,
    status
  } = useLab();

  const [analytics, setAnalytics] = useState<any>(null);
  const [settings, setSettings] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [savingSettings, setSavingSettings] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Settings form local state
  const [publicUrl, setPublicUrl] = useState('');
  const [maintenanceMode, setMaintenanceMode] = useState(false);
  const [publicRateLimit, setPublicRateLimit] = useState(60);
  const [allowedOrigins, setAllowedOrigins] = useState('');
  const [reviewerDemoEnabled, setReviewerDemoEnabled] = useState(true);

  // Load telemetry & settings
  const loadDashboardData = async () => {
    setLoading(true);
    setError(null);
    try {
      const [analyticsData, settingsData] = await Promise.all([
        labApi.getAdminAnalytics(),
        labApi.getAdminSettings(),
      ]);

      setAnalytics(analyticsData);
      setSettings(settingsData);

      if (settingsData && settingsData.platform) {
        setPublicUrl(settingsData.platform.public_website_url || '');
        setMaintenanceMode(Boolean(settingsData.platform.maintenance_mode));
        setPublicRateLimit(settingsData.platform.rate_limit_per_minute || 60);
        setAllowedOrigins(
          Array.isArray(settingsData.platform.allowed_origins)
            ? settingsData.platform.allowed_origins.join(', ')
            : ''
        );
        setReviewerDemoEnabled(settingsData.platform.reviewer_demo_enabled ?? true);
      }
    } catch (err: any) {
      setError(err.message || 'Failed to load administrative analytics');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOwner) {
      loadDashboardData();
    }
  }, [isOwner]);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingSettings(true);
    setSaveSuccess(null);
    setError(null);

    try {
      const parsedOrigins = allowedOrigins
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const payload = {
        public_website_url: publicUrl.trim(),
        maintenance_mode: maintenanceMode,
        rate_limit_per_minute: Number(publicRateLimit),
        allowed_origins: parsedOrigins,
        reviewer_demo_enabled: reviewerDemoEnabled,
      };

      const res = await labApi.updateAdminSettings(payload);
      setSaveSuccess(res.message || 'Platform configurations updated successfully');
      setTimeout(() => setSaveSuccess(null), 4000);
    } catch (err: any) {
      setError(err.message || 'Failed to update administrative settings');
    } finally {
      setSavingSettings(false);
    }
  };

  // If not logged in, show access barrier
  if (!isOwner) {
    return (
      <div className="min-h-[70vh] flex flex-col items-center justify-center text-center p-6">
        <div className="w-16 h-16 rounded-2xl bg-red-950/40 border border-red-500/30 text-red-400 flex items-center justify-center mb-4">
          <ShieldAlert className="w-8 h-8" />
        </div>
        <h2 className="font-serif text-3xl text-ivory-50 mb-2">Restricted Owner Zone</h2>
        <p className="text-sm text-ivory-300 max-w-md mb-6 leading-relaxed">
          Administrative controls, telemetry, and platform configurations are strictly reserved for the verified platform creator.
        </p>
        <button
          onClick={() => setActivePage('login')}
          className="flex items-center space-x-2 rounded-xl bg-gradient-to-r from-champagne-400 to-champagne-500 px-6 py-2.5 text-xs font-semibold text-espresso-950 hover:brightness-110 transition-all cursor-pointer"
        >
          <Lock className="w-4 h-4" />
          <span>Authenticate as Owner</span>
        </button>
      </div>
    );
  }

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-12">
      {/* Top Banner: Owner Status Bar */}
      <div className="rounded-2xl border border-champagne-500/30 bg-espresso-900/80 p-6 backdrop-blur-xl shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-4">
          <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-champagne-400/20 to-burgundy-900/60 border border-champagne-500/40 text-champagne-300 flex items-center justify-center shadow-inner">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <span className="text-[10px] uppercase font-bold tracking-[0.2em] text-champagne-400">
                Verified Owner Authority
              </span>
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            </div>
            <h1 className="font-serif text-2xl text-ivory-50 tracking-tight">
              Administrative Control Center
            </h1>
            <p className="text-xs text-ivory-300">
              Authenticated as <strong className="text-champagne-300">{ownerUsername || 'Sole Owner'}</strong> with PBKDF2/HMAC Cryptographic Token.
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={loadDashboardData}
            disabled={loading}
            className="flex items-center space-x-1.5 rounded-xl border border-champagne-500/30 bg-espresso-950/60 px-4 py-2 text-xs font-medium text-ivory-200 hover:text-champagne-300 hover:border-champagne-400 transition-all cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin text-champagne-400' : ''}`} />
            <span>Refresh Telemetry</span>
          </button>

          <button
            onClick={() => setActivePage('overview')}
            className="flex items-center space-x-1.5 rounded-xl border border-champagne-500/20 bg-espresso-950/40 px-4 py-2 text-xs font-medium text-ivory-200 hover:text-champagne-300 transition-all cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>View Public Lab</span>
          </button>

          <button
            onClick={logoutOwner}
            className="flex items-center space-x-1.5 rounded-xl bg-burgundy-900/50 border border-burgundy-500/30 px-4 py-2 text-xs font-medium text-burgundy-200 hover:bg-burgundy-900 hover:text-ivory-50 transition-all cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Lock & Exit</span>
          </button>
        </div>
      </div>

      {/* Global Alerts */}
      {error && (
        <div className="flex items-center space-x-2 rounded-xl border border-red-500/40 bg-red-950/40 p-4 text-xs text-red-300">
          <AlertTriangle className="w-4 h-4 text-red-400 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {saveSuccess && (
        <div className="flex items-center space-x-2 rounded-xl border border-emerald-500/40 bg-emerald-950/40 p-4 text-xs text-emerald-300">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{saveSuccess}</span>
        </div>
      )}

      {/* Telemetry Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Runs */}
        <div className="rounded-2xl border border-champagne-500/25 bg-espresso-900/60 p-5 backdrop-blur-md">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] uppercase tracking-wider text-champagne-400 font-semibold">
              Experiment Records
            </span>
            <Layers className="w-4 h-4 text-champagne-400/80" />
          </div>
          <div className="font-serif text-3xl text-ivory-50 font-medium">
            {analytics?.total_stored_runs ?? '—'}
          </div>
          <div className="text-[11px] text-ivory-400 mt-1">
            Persisted in JSON database
          </div>
        </div>

        {/* Total Actions Logged */}
        <div className="rounded-2xl border border-champagne-500/25 bg-espresso-900/60 p-5 backdrop-blur-md">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] uppercase tracking-wider text-champagne-400 font-semibold">
              Simulated Decisions
            </span>
            <Activity className="w-4 h-4 text-champagne-400/80" />
          </div>
          <div className="font-serif text-3xl text-ivory-50 font-medium">
            {analytics?.total_actions_logged ?? '—'}
          </div>
          <div className="text-[11px] text-ivory-400 mt-1">
            Autonomous agent clicks & inputs
          </div>
        </div>

        {/* Database Storage Size */}
        <div className="rounded-2xl border border-champagne-500/25 bg-espresso-900/60 p-5 backdrop-blur-md">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] uppercase tracking-wider text-champagne-400 font-semibold">
              Storage Footprint
            </span>
            <HardDrive className="w-4 h-4 text-champagne-400/80" />
          </div>
          <div className="font-serif text-3xl text-ivory-50 font-medium">
            {analytics?.storage_size_formatted ?? '—'}
          </div>
          <div className="text-[11px] text-ivory-400 mt-1">
            {analytics?.storage_size_bytes ? `${analytics.storage_size_bytes.toLocaleString()} bytes` : 'Data storage'}
          </div>
        </div>

        {/* Unique URLs Tested */}
        <div className="rounded-2xl border border-champagne-500/25 bg-espresso-900/60 p-5 backdrop-blur-md">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] uppercase tracking-wider text-champagne-400 font-semibold">
              Target Domains
            </span>
            <Globe className="w-4 h-4 text-champagne-400/80" />
          </div>
          <div className="font-serif text-3xl text-ivory-50 font-medium">
            {analytics?.unique_urls_tested ?? '—'}
          </div>
          <div className="text-[11px] text-ivory-400 mt-1">
            Unique web interfaces evaluated
          </div>
        </div>
      </div>

      {/* Main Grid: Platform Settings & Reviewer Evaluation Info */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Settings Panel (2 Cols) */}
        <div className="lg:col-span-2 rounded-2xl border border-champagne-500/30 bg-espresso-900/80 p-6 backdrop-blur-xl">
          <div className="flex items-center justify-between pb-4 mb-6 border-b border-champagne-500/15">
            <div className="flex items-center space-x-2.5">
              <Sliders className="w-5 h-5 text-champagne-400" />
              <h3 className="font-serif text-xl text-ivory-50">
                Platform Configuration Settings
              </h3>
            </div>
            <span className="text-xs text-champagne-400 font-mono">Owner Write Privileges</span>
          </div>

          <form onSubmit={handleSaveSettings} className="space-y-5">
            {/* Public Website URL */}
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-champagne-400 block mb-1.5">
                Public Website URL (For Social Sharing & Deployed Origin)
              </label>
              <input
                type="text"
                value={publicUrl}
                onChange={(e) => setPublicUrl(e.target.value)}
                placeholder="https://your-public-domain.com"
                className="w-full rounded-xl border border-champagne-500/30 bg-espresso-950/70 px-4 py-2.5 text-sm text-ivory-100 font-mono outline-none focus:border-champagne-400 transition-all"
              />
              <p className="text-[11px] text-ivory-400 mt-1">
                Used in the Share button, WhatsApp, LinkedIn, X, and Email links to ensure public visitors open the production site.
              </p>
            </div>

            {/* Allowed CORS Origins */}
            <div>
              <label className="text-xs font-semibold uppercase tracking-wider text-champagne-400 block mb-1.5">
                Allowed Web Origins (Comma-separated)
              </label>
              <input
                type="text"
                value={allowedOrigins}
                onChange={(e) => setAllowedOrigins(e.target.value)}
                placeholder="http://localhost:5173, https://syntheticuserlab.org"
                className="w-full rounded-xl border border-champagne-500/30 bg-espresso-950/70 px-4 py-2.5 text-sm text-ivory-100 font-mono outline-none focus:border-champagne-400 transition-all"
              />
              <p className="text-[11px] text-ivory-400 mt-1">
                Origins authorized to make cross-origin requests to this FastAPI backend.
              </p>
            </div>

            {/* Rate Limit and Demo Toggle in 2 cols */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold uppercase tracking-wider text-champagne-400 block mb-1.5">
                  Public Rate Limit (req/min per IP)
                </label>
                <input
                  type="number"
                  min={10}
                  max={600}
                  value={publicRateLimit}
                  onChange={(e) => setPublicRateLimit(Number(e.target.value))}
                  className="w-full rounded-xl border border-champagne-500/30 bg-espresso-950/70 px-4 py-2.5 text-sm text-ivory-100 font-mono outline-none focus:border-champagne-400 transition-all"
                />
              </div>

              <div className="flex flex-col justify-center">
                <label className="text-xs font-semibold uppercase tracking-wider text-champagne-400 block mb-2">
                  Reviewer Safe Demo Mode
                </label>
                <label className="flex items-center space-x-3 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={reviewerDemoEnabled}
                    onChange={(e) => setReviewerDemoEnabled(e.target.checked)}
                    className="h-4 w-4 rounded accent-champagne-500 text-espresso-950"
                  />
                  <span className="text-xs text-ivory-200">
                    Allow public reviewers to load pre-calibrated sample benchmarks
                  </span>
                </label>
              </div>
            </div>

            {/* Maintenance Mode Toggle */}
            <div className="p-3.5 rounded-xl border border-burgundy-500/30 bg-burgundy-950/30 flex items-center justify-between">
              <div>
                <div className="text-xs font-semibold text-burgundy-200">
                  Maintenance Lock
                </div>
                <div className="text-[11px] text-ivory-300">
                  Temporarily pause public experiment executions while leaving the landing page accessible.
                </div>
              </div>
              <input
                type="checkbox"
                checked={maintenanceMode}
                onChange={(e) => setMaintenanceMode(e.target.checked)}
                className="h-5 w-5 rounded accent-burgundy-500 cursor-pointer"
              />
            </div>

            {/* Save Button */}
            <div className="pt-2">
              <button
                type="submit"
                disabled={savingSettings}
                className="flex items-center space-x-2 rounded-xl bg-gradient-to-r from-champagne-400 to-champagne-500 px-6 py-2.5 text-xs font-semibold text-espresso-950 hover:brightness-110 active:scale-95 transition-all shadow-md cursor-pointer disabled:opacity-60"
              >
                <Save className="w-4 h-4" />
                <span>{savingSettings ? 'Persisting Platform Settings...' : 'Save & Apply Platform Changes'}</span>
              </button>
            </div>
          </form>
        </div>

        {/* Reviewer / Inspection Card (1 Col) */}
        <div className="rounded-2xl border border-champagne-500/30 bg-espresso-900/80 p-6 backdrop-blur-xl flex flex-col justify-between">
          <div>
            <div className="flex items-center space-x-2.5 pb-4 mb-4 border-b border-champagne-500/15">
              <Eye className="w-5 h-5 text-champagne-400" />
              <h3 className="font-serif text-xl text-ivory-50">
                Public Reviewer Endpoints
              </h3>
            </div>

            <p className="text-xs text-ivory-300 mb-4 leading-relaxed">
              External reviewers (such as ChatGPT, journal evaluators, or public guests) evaluate research validity via pre-calibrated, read-only feeds without accessing owner keys or backend source code.
            </p>

            <div className="space-y-3">
              <div className="p-3 rounded-xl border border-champagne-500/20 bg-espresso-950/60">
                <div className="flex items-center justify-between text-xs font-semibold text-champagne-300 mb-1">
                  <span>/api/public/demo-data</span>
                  <span className="text-[10px] text-emerald-400 font-mono">Public Safe</span>
                </div>
                <p className="text-[11px] text-ivory-400 leading-normal">
                  Pre-calibrated baseline runs for E1 (Raw LLM), E2 (+ Persona), and E3 (+ Biological Constraints).
                </p>
              </div>

              <div className="p-3 rounded-xl border border-champagne-500/20 bg-espresso-950/60">
                <div className="flex items-center justify-between text-xs font-semibold text-champagne-300 mb-1">
                  <span>/api/public/docs-summary</span>
                  <span className="text-[10px] text-emerald-400 font-mono">Public Safe</span>
                </div>
                <p className="text-[11px] text-ivory-400 leading-normal">
                  Structured scientific summary of the multi-agent cognitive architecture.
                </p>
              </div>

              <div className="p-3 rounded-xl border border-champagne-500/20 bg-espresso-950/60">
                <div className="flex items-center justify-between text-xs font-semibold text-champagne-300 mb-1">
                  <span>/admin/* APIs</span>
                  <span className="text-[10px] text-red-400 font-mono">Owner Token Only</span>
                </div>
                <p className="text-[11px] text-ivory-400 leading-normal">
                  Protected with PBKDF2/HMAC-SHA256 bearer tokens. Unauthorized public requests are rejected with HTTP 401/403.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-champagne-500/15 flex items-center justify-between text-[11px] text-ivory-400">
            <span>Rate Limiter: <strong className="text-champagne-400">{analytics?.rate_limiting?.active_tracked_ips ?? 0} IPs</strong> tracked</span>
            <span className="text-emerald-400 flex items-center space-x-1">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              <span>Armed & Enforcing</span>
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
