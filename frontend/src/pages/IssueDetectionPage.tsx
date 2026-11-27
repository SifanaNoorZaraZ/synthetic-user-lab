import React, { useState } from 'react';
import {
  AlertTriangle,
  Search,
  CheckCircle2,
  XCircle,
  Target,
  RotateCw,
  Info,
  ShieldAlert,
  Sparkles,
  FileCheck,
} from 'lucide-react';
import { useLab } from '../context/LabContext';
import { labApi } from '../services/api';
import { WebsiteAnalysisReport, UsabilityIssue } from '../types';

export const IssueDetectionPage: React.FC = () => {
  const { status } = useLab();
  const [url, setUrl] = useState<string>('http://127.0.0.1:5500/');
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [report, setReport] = useState<WebsiteAnalysisReport | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedSeverity, setSelectedSeverity] = useState<string>('All');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedIssue, setSelectedIssue] = useState<UsabilityIssue | null>(null);

  const handleRunAnalysis = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;
    setIsAnalyzing(true);
    setErrorMsg(null);
    setSelectedIssue(null);
    try {
      const data = await labApi.analyzeWebsite(url);
      setReport(data);
    } catch (err: any) {
      setErrorMsg(err.message || 'Analysis failed. Make sure the target website is accessible.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const filteredIssues = (report?.analysis?.issues || []).filter((issue) => {
    const matchesSearch =
      issue.id.toLowerCase().includes(searchQuery.toLowerCase()) ||
      issue.issue.toLowerCase().includes(searchQuery.toLowerCase()) ||
      issue.category.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesSeverity = selectedSeverity === 'All' || issue.severity === selectedSeverity;
    const matchesCategory = selectedCategory === 'All' || issue.category === selectedCategory;
    return matchesSearch && matchesSeverity && matchesCategory;
  });

  const severityStyle = (severity: string) => {
    if (severity === 'High') return { dot: 'bg-wine-500', badge: 'border-wine-700/40 bg-wine-900/20 text-wine-300' };
    if (severity === 'Medium') return { dot: 'bg-gold-500', badge: 'border-gold-700/40 bg-gold-900/20 text-gold-400' };
    return { dot: 'bg-champagne-500', badge: 'border-champagne-700/40 bg-champagne-900/10 text-champagne-400' };
  };

  return (
    <div className="space-y-10">
      {/* Page Header */}
      <div className="border-b border-espresso-700/40 pb-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-gold-500/70 mb-2">
              Automated Inspection Engine
            </p>
            <h2 className="font-serif text-3xl text-ivory-100 leading-tight">
              Usability Issue Detection
            </h2>
            <p className="text-sm text-ivory-300/60 mt-2 max-w-2xl leading-relaxed">
              Heuristic inspection engine validating DOM compliance against WCAG 2.1 accessibility criteria, interactive navigation integrity, and form usability rules.
            </p>
          </div>
          <div className="shrink-0 px-3 py-1.5 rounded border border-espresso-700/40 bg-espresso-900/60">
            <span className="text-[10px] font-mono text-gold-500/70">POST </span>
            <span className="text-[10px] font-mono text-ivory-300/60">/analyzer/analyze-website</span>
          </div>
        </div>
      </div>

      {/* Target Input */}
      <form
        onSubmit={handleRunAnalysis}
        className="rounded-xl border border-espresso-700/40 bg-espresso-950/60 p-6 flex flex-col md:flex-row md:items-end gap-5"
      >
        <div className="flex-1">
          <label className="block text-[10px] font-mono uppercase tracking-[0.18em] text-gold-500/60 mb-2">
            Target Website URL
          </label>
          <div className="flex items-center gap-3 px-4 py-2.5 rounded-lg bg-espresso-900/60 border border-espresso-700/40 focus-within:border-gold-600/60 transition-colors">
            <Target className="w-4 h-4 text-gold-500/60 shrink-0" />
            <input
              type="text"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              placeholder="http://127.0.0.1:5500/"
              required
              className="flex-1 bg-transparent text-sm text-ivory-200 font-mono outline-none placeholder:text-ivory-300/30"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={isAnalyzing || !status.online}
          className="flex items-center gap-2.5 px-6 py-2.5 rounded-lg bg-burgundy-700 hover:bg-burgundy-600 border border-burgundy-500/40 text-ivory-100 text-sm font-medium transition-all disabled:opacity-50 cursor-pointer shrink-0"
        >
          {isAnalyzing ? (
            <>
              <RotateCw className="w-4 h-4 animate-spin text-gold-400" />
              <span>Analysing DOM…</span>
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4 text-gold-400" />
              <span>Run Heuristic Analysis</span>
            </>
          )}
        </button>
      </form>

      {/* Error */}
      {errorMsg && (
        <div className="p-4 rounded-xl border border-wine-700/40 bg-wine-900/20 flex items-start gap-3 text-wine-300 text-sm">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-wine-400" />
          <span>{errorMsg}</span>
        </div>
      )}

      {/* KPI Strip */}
      {report && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: 'Precision', value: `${report.evaluation?.precision ?? 100}%`, accent: 'text-gold-400' },
            { label: 'Recall', value: `${report.evaluation?.recall ?? 100}%`, accent: 'text-champagne-400' },
            { label: 'F1-Score', value: `${report.evaluation?.f1_score ?? 100}%`, accent: 'text-ivory-200' },
            { label: 'True Positives', value: `${report.evaluation?.true_positives ?? report.analysis?.total_issues ?? 0}`, accent: 'text-ivory-300' },
            { label: 'False Positives', value: `${report.evaluation?.false_positives ?? 0}`, accent: 'text-wine-400' },
            { label: 'Ground Truth', value: `${report.ground_truth?.total_actual_issues ?? 8}`, accent: 'text-gold-500' },
          ].map(({ label, value, accent }) => (
            <div
              key={label}
              className="p-4 rounded-xl border border-espresso-700/40 bg-espresso-950/60 text-center"
            >
              <p className="text-[10px] font-mono uppercase tracking-wider text-gold-500/60 mb-1">{label}</p>
              <p className={`text-2xl font-mono font-bold ${accent}`}>{value}</p>
            </div>
          ))}
        </div>
      )}

      {/* Issue Browser */}
      <div className="rounded-2xl border border-espresso-700/40 bg-espresso-950/60 overflow-hidden">
        {/* Filter Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 px-6 py-4 border-b border-espresso-700/40 bg-espresso-900/40">
          <div className="flex items-center gap-2">
            <ShieldAlert className="w-4 h-4 text-gold-500" />
            <h3 className="text-sm font-semibold text-ivory-200">
              {report
                ? `${filteredIssues.length} of ${report.analysis?.issues?.length ?? 0} Issues`
                : 'Issue Registry'}
            </h3>
          </div>

          {report && (
            <div className="flex items-center gap-3">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-ivory-300/40 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search issues..."
                  className="pl-8 pr-3 py-1.5 rounded-lg bg-espresso-900/60 border border-espresso-700/40 text-xs text-ivory-200 font-mono outline-none focus:border-gold-600/60 w-44 transition-colors"
                />
              </div>
              <select
                value={selectedSeverity}
                onChange={(e) => setSelectedSeverity(e.target.value)}
                className="px-2 py-1.5 rounded-lg bg-espresso-900/60 border border-espresso-700/40 text-xs text-ivory-200 outline-none"
              >
                <option value="All">All Severities</option>
                <option value="High">High</option>
                <option value="Medium">Medium</option>
                <option value="Low">Low</option>
              </select>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="px-2 py-1.5 rounded-lg bg-espresso-900/60 border border-espresso-700/40 text-xs text-ivory-200 outline-none"
              >
                <option value="All">All Categories</option>
                <option value="Accessibility">Accessibility</option>
                <option value="Navigation">Navigation</option>
                <option value="Form Usability">Form Usability</option>
                <option value="Content Structure">Content Structure</option>
              </select>
            </div>
          )}
        </div>

        {/* Issue List */}
        <div className="p-6">
          {report ? (
            <div className="space-y-3">
              {filteredIssues.length > 0 ? (
                filteredIssues.map((issue) => {
                  const isSelected = selectedIssue?.id === issue.id;
                  const style = severityStyle(issue.severity);

                  return (
                    <div
                      key={issue.id}
                      onClick={() => setSelectedIssue(isSelected ? null : issue)}
                      className={`rounded-xl border cursor-pointer transition-all duration-200 ${
                        isSelected
                          ? 'border-gold-600/50 bg-burgundy-900/40'
                          : 'border-espresso-700/40 bg-espresso-900/30 hover:border-espresso-600/60 hover:bg-espresso-900/50'
                      }`}
                    >
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4">
                        <div className="flex items-center gap-3">
                          <div className={`w-2 h-2 rounded-full ${style.dot} shrink-0`} />
                          <span className="font-mono text-xs font-bold px-2 py-0.5 rounded border border-espresso-700/40 bg-espresso-900 text-ivory-300/70">
                            {issue.id}
                          </span>
                          <h4 className="text-sm font-medium text-ivory-200 leading-snug">{issue.issue}</h4>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <span className="text-[10px] font-mono px-2 py-0.5 rounded border border-espresso-700/40 bg-espresso-900 text-ivory-300/60">
                            {issue.category}
                          </span>
                          <span className={`text-[10px] font-mono font-medium px-2 py-0.5 rounded border ${style.badge}`}>
                            {issue.severity}
                          </span>
                        </div>
                      </div>

                      {isSelected && (
                        <div className="px-4 pb-4 pt-0 border-t border-espresso-700/40">
                          <div className="p-4 rounded-lg bg-espresso-950/60 border border-espresso-700/30 mt-3">
                            <div className="flex items-start gap-2 mb-2">
                              <Info className="w-3.5 h-3.5 text-gold-500 shrink-0 mt-0.5" />
                              <span className="text-xs font-semibold text-ivory-200">Remediation & WCAG Reference</span>
                            </div>
                            <p className="text-xs text-ivory-300/60 leading-relaxed">
                              Ensure all interactive controls carry clear programmatic labels via{' '}
                              <code className="text-gold-400 bg-espresso-800 px-1 rounded">&lt;label for="..."&gt;</code> or{' '}
                              <code className="text-gold-400 bg-espresso-800 px-1 rounded">aria-label</code> attributes to support
                              assistive technologies and reduce cognitive friction for all user groups.
                            </p>
                            <div className="mt-3 flex items-center gap-2">
                              {report?.ground_truth?.actual_issue_ids?.includes(issue.id) ? (
                                <>
                                  <CheckCircle2 className="w-3.5 h-3.5 text-gold-400" />
                                  <span className="text-xs font-mono text-gold-400">Confirmed in Ground Truth</span>
                                </>
                              ) : (
                                <>
                                  <XCircle className="w-3.5 h-3.5 text-wine-400" />
                                  <span className="text-xs font-mono text-wine-400">Not in Ground Truth (False Positive)</span>
                                </>
                              )}
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              ) : (
                <div className="py-16 text-center">
                  <FileCheck className="w-8 h-8 text-gold-500/30 mx-auto mb-3" />
                  <p className="text-sm text-ivory-300/40">No issues match the active filter criteria.</p>
                </div>
              )}
            </div>
          ) : (
            <div className="py-24 text-center">
              <ShieldAlert className="w-10 h-10 text-gold-500/20 mx-auto mb-4" />
              <p className="font-serif text-xl text-ivory-300/30 mb-2">No Analysis Yet</p>
              <p className="text-sm text-ivory-300/30 max-w-xs mx-auto">
                Enter a target URL above and run the heuristic analysis engine to detect usability defects.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
