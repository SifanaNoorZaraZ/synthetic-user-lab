import React, { useMemo, useState } from 'react';
import {
  Users,
  Compass,
  Hourglass,
  Languages,
  Eye,
  Brain,
  Zap,
  Target,
  ArrowRight,
  ShieldCheck,
  Activity,
  History,
  Sparkles,
} from 'lucide-react';
import { useLab } from '../context/LabContext';
import { PersonaVisual } from '../components/common/PersonaVisual';
import { CognitiveStreamVisual } from '../components/common/CognitiveStreamVisual';

interface PersonaDetail {
  id: string;
  name: string;
  age: number;
  experience: string;
  role: string;
  accentClass: string;
  barClass: string;
  badgeClass: string;
  icon: React.ElementType;
  behavior: string;
  goal: string;
  limitations: string[];
  cognitiveTraits: {
    patienceBudget: number;
    workingMemory: number;
    visualScanLimit: number;
    readingSpeed: 'Normal' | 'Slow' | 'Rapid' | 'Careful';
  };
}

const PERSONA_DETAILS: PersonaDetail[] = [
  {
    id: 'P1',
    name: 'First-Time User',
    age: 22,
    experience: 'Beginner',
    role: 'Digital Novice & Exploratory Learner',
    accentClass: 'text-gold-500',
    barClass: 'bg-gold-500',
    badgeClass: 'border-gold-700/40 bg-gold-900/20 text-gold-400',
    icon: Compass,
    behavior:
      'Explores the website carefully, reads element labels thoroughly, and may need contextual guidance before taking action.',
    goal: 'Understand how the website works and successfully complete the given task without triggering unhandled errors.',
    limitations: [
      'Unfamiliar with dense technical jargon or uncommon UI metaphors.',
      'Hesitates before clicking primary CTA buttons without clear visual affordances.',
      'Requires descriptive confirmation messages upon form submission.',
    ],
    cognitiveTraits: {
      patienceBudget: 7,
      workingMemory: 4,
      visualScanLimit: 5,
      readingSpeed: 'Careful',
    },
  },
  {
    id: 'P2',
    name: 'Elderly User',
    age: 65,
    experience: 'Low',
    role: 'Senior Citizen & Accessibility Dependent',
    accentClass: 'text-champagne-400',
    barClass: 'bg-champagne-500',
    badgeClass: 'border-champagne-700/40 bg-champagne-900/10 text-champagne-400',
    icon: Eye,
    behavior:
      'Needs clear instructions, prefers simple, linear navigation, and relies heavily on accessible inputs and high-contrast labels.',
    goal: 'Complete the task without confusion, unexpected modal interruptions, or hidden navigation paths.',
    limitations: [
      'Struggles with small, low-contrast text and unlabelled icons.',
      'Easily disoriented by missing form labels or ambiguous placeholder-only inputs.',
      'Prefers single-column layouts over complex nested multi-step menus.',
    ],
    cognitiveTraits: {
      patienceBudget: 5,
      workingMemory: 3,
      visualScanLimit: 3,
      readingSpeed: 'Slow',
    },
  },
  {
    id: 'P3',
    name: 'Impatient User',
    age: 28,
    experience: 'Average',
    role: 'Time-Constrained Goal Maximizer',
    accentClass: 'text-wine-400',
    barClass: 'bg-wine-500',
    badgeClass: 'border-wine-700/40 bg-wine-900/20 text-wine-300',
    icon: Hourglass,
    behavior:
      'Wants quick, immediate results, skims headers rapidly, and abandons flows requiring repetitive steps or multi-page loops.',
    goal: 'Complete the task as quickly as possible with minimal clicks and immediate visual feedback.',
    limitations: [
      'Low tolerance for sluggish loading states or non-functioning dropdowns.',
      'Will abandon forms that clear entered values upon validation failure.',
      'Frequently ignores explanatory body copy and clicks primary CTA prematurely.',
    ],
    cognitiveTraits: {
      patienceBudget: 3,
      workingMemory: 5,
      visualScanLimit: 6,
      readingSpeed: 'Rapid',
    },
  },
  {
    id: 'P4',
    name: 'Non-Native English Speaker',
    age: 25,
    experience: 'Average',
    role: 'Multilingual Reader & Linguistic Barrier',
    accentClass: 'text-ivory-400',
    barClass: 'bg-ivory-500',
    badgeClass: 'border-ivory-700/40 bg-ivory-900/10 text-ivory-400',
    icon: Languages,
    behavior:
      'May struggle with idioms, multi-syllable administrative phrasing, or untranslated labels without visual icon reinforcement.',
    goal: 'Understand the website intent and complete the registration without misinterpreting terms.',
    limitations: [
      'Confused by idiomatic expressions, regional slang, or ambiguous button verbs.',
      'Relies heavily on icon hints, field placeholders, and visual hierarchy.',
      'May misinterpret validation error messages if written in complex phrasing.',
    ],
    cognitiveTraits: {
      patienceBudget: 6,
      workingMemory: 4,
      visualScanLimit: 4,
      readingSpeed: 'Careful',
    },
  },
];

export const PersonasPage: React.FC = () => {
  const { results, setActivePage, setPrefilledTest } = useLab();
  const [selectedPersonaId, setSelectedPersonaId] = useState<string>('P1');

  const personaStats = useMemo(() => {
    const stats: Record<string, { totalRuns: number; successfulActions: number; failedActions: number; successRateSum: number; actionCounts: number[] }> = {
      P1: { totalRuns: 0, successfulActions: 0, failedActions: 0, successRateSum: 0, actionCounts: [] },
      P2: { totalRuns: 0, successfulActions: 0, failedActions: 0, successRateSum: 0, actionCounts: [] },
      P3: { totalRuns: 0, successfulActions: 0, failedActions: 0, successRateSum: 0, actionCounts: [] },
      P4: { totalRuns: 0, successfulActions: 0, failedActions: 0, successRateSum: 0, actionCounts: [] },
    };

    results.forEach((record) => {
      const exp = record.experiment;
      const pId = exp?.agent_results?.persona?.id || exp?.batch_metadata?.persona_id;
      if (pId && stats[pId]) {
        stats[pId].totalRuns++;
        const actions = exp?.evaluation?.total_actions ?? exp?.total_actions ?? 4;
        stats[pId].actionCounts.push(actions);
        stats[pId].successfulActions += exp?.evaluation?.successful_actions ?? actions;
        stats[pId].failedActions += exp?.evaluation?.failed_actions ?? 0;
        const rate = exp?.evaluation?.success_rate ?? exp?.success_rate ?? 100;
        stats[pId].successRateSum += rate;
      }
    });

    return stats;
  }, [results]);

  const selectedPersona = PERSONA_DETAILS.find((p) => p.id === selectedPersonaId) || PERSONA_DETAILS[0];
  const pStats = personaStats[selectedPersona.id];
  const avgRate = pStats.totalRuns > 0 ? (pStats.successRateSum / pStats.totalRuns).toFixed(1) : '—';
  const avgSteps =
    pStats.actionCounts.length > 0
      ? (pStats.actionCounts.reduce((a, b) => a + b, 0) / pStats.actionCounts.length).toFixed(1)
      : '—';

  const handleLaunchTesting = (personaId: string) => {
    setPrefilledTest(
      'http://127.0.0.1:5500/',
      'Find the event registration section and register for the AI Innovation Summit using dummy test details.',
      personaId
    );
    setActivePage('testing');
  };

  const SelectedIcon = selectedPersona.icon;

  return (
    <div className="space-y-10">
      {/* Page Header */}
      <div className="border-b border-espresso-700/40 pb-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <p className="text-xs font-mono uppercase tracking-[0.2em] text-gold-500/70 mb-2">
              Research Configuration
            </p>
            <h2 className="font-serif text-3xl text-ivory-100 leading-tight">
              Synthetic User Personas
            </h2>
            <p className="text-sm text-ivory-300/60 mt-2 max-w-2xl leading-relaxed">
              Parameterized human models with calibrated cognitive limitations — working memory spans, visual attention fields, patience budgets, and demographic reading profiles.
            </p>
          </div>
          <div className="shrink-0 flex items-center gap-2 px-4 py-2 rounded border border-gold-700/30 bg-espresso-900/60">
            <Users className="w-4 h-4 text-gold-500" />
            <span className="text-xs font-mono text-gold-400">4 Calibrated Profiles</span>
          </div>
        </div>
      </div>

      {/* Persona Selector Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {PERSONA_DETAILS.map((persona) => {
          const Icon = persona.icon;
          const isSelected = selectedPersonaId === persona.id;
          const stats = personaStats[persona.id];

          return (
            <button
              key={persona.id}
              onClick={() => setSelectedPersonaId(persona.id)}
              className={`relative text-left p-5 rounded-xl border transition-all duration-300 overflow-hidden group ${
                isSelected
                  ? 'bg-burgundy-900/60 border-gold-600/50 shadow-luxury'
                  : 'bg-espresso-900/40 border-espresso-700/40 hover:border-espresso-600/60 hover:bg-espresso-900/60'
              }`}
            >
              {/* Subtle top accent line */}
              {isSelected && (
                <div className="absolute top-0 inset-x-0 h-0.5 bg-gradient-to-r from-gold-600 via-gold-400 to-gold-600" />
              )}

              <div className="flex items-start justify-between mb-4">
                <div className={`w-10 h-10 rounded-lg border flex items-center justify-center font-serif font-bold text-sm ${
                  isSelected
                    ? 'border-gold-600/50 bg-gold-900/30 text-gold-400'
                    : 'border-espresso-600/40 bg-espresso-800/40 text-ivory-300/70'
                }`}>
                  {persona.id}
                </div>
                <Icon className={`w-4 h-4 mt-0.5 transition-colors ${isSelected ? 'text-gold-400' : 'text-ivory-300/40 group-hover:text-ivory-300/60'}`} />
              </div>

              <h3 className={`text-sm font-semibold leading-tight mb-1 transition-colors ${
                isSelected ? 'text-ivory-100' : 'text-ivory-200/80'
              }`}>
                {persona.name}
              </h3>
              <p className="text-[11px] text-ivory-300/50">Age {persona.age} · {persona.experience}</p>

              <div className="mt-4 pt-3 border-t border-espresso-700/30 flex items-center justify-between text-[11px] font-mono">
                <span className="text-ivory-300/40">Runs: <strong className="text-ivory-200/70">{stats.totalRuns || 0}</strong></span>
                <span className={`font-medium ${persona.accentClass}`}>
                  {stats.totalRuns > 0 ? `${(stats.successRateSum / stats.totalRuns).toFixed(0)}%` : '—'}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Selected Persona Detail Panel */}
      <div className="rounded-2xl border border-espresso-700/40 bg-espresso-950/60 overflow-hidden">
        {/* Panel Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 px-8 py-6 border-b border-espresso-700/40 bg-espresso-900/40">
          <div className="flex items-center gap-5">
            <div className="w-20 h-20 rounded-2xl border border-gold-700/40 bg-gold-900/20 flex items-center justify-center overflow-hidden p-1 shadow-lg">
              <PersonaVisual id={selectedPersona.id} size="md" />
            </div>
            <div>
              <div className="flex items-center gap-3 mb-1">
                <span className="text-xs font-mono text-gold-500/70">{selectedPersona.id}</span>
                <div className="h-px w-6 bg-gold-700/30" />
                <span className={`text-[10px] font-mono uppercase tracking-wider px-2 py-0.5 rounded border ${selectedPersona.badgeClass}`}>
                  {selectedPersona.experience}
                </span>
              </div>
              <h3 className="font-serif text-2xl text-ivory-100">{selectedPersona.name}</h3>
              <p className="text-xs text-ivory-300/60 mt-0.5">{selectedPersona.role}</p>
            </div>
          </div>

          <button
            onClick={() => handleLaunchTesting(selectedPersona.id)}
            className="shrink-0 flex items-center gap-2 px-5 py-2.5 rounded-lg bg-burgundy-700 hover:bg-burgundy-600 border border-burgundy-500/40 text-ivory-100 text-sm font-medium transition-all duration-200"
          >
            <Sparkles className="w-4 h-4 text-gold-400" />
            <span>Simulate This Persona</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {/* Panel Body */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-0 divide-y lg:divide-y-0 lg:divide-x divide-espresso-700/40">
          {/* Col 1: Behaviour & Goal */}
          <div className="px-7 py-6 space-y-6">
            <div>
              <h4 className="text-[10px] font-mono uppercase tracking-[0.18em] text-gold-500/60 mb-3 flex items-center gap-2">
                <Brain className="w-3.5 h-3.5" />
                Behavioural Pattern
              </h4>
              <p className="text-sm text-ivory-300/70 leading-relaxed bg-espresso-900/40 p-4 rounded-lg border border-espresso-700/30">
                {selectedPersona.behavior}
              </p>
            </div>

            <div>
              <h4 className="text-[10px] font-mono uppercase tracking-[0.18em] text-gold-500/60 mb-3 flex items-center gap-2">
                <Target className="w-3.5 h-3.5" />
                Primary Goal
              </h4>
              <p className="text-sm text-ivory-300/70 leading-relaxed bg-espresso-900/40 p-4 rounded-lg border border-espresso-700/30">
                {selectedPersona.goal}
              </p>
            </div>
          </div>

          {/* Col 2: Cognitive Constraints */}
          <div className="px-7 py-6 space-y-6">
            <div>
              <h4 className="text-[10px] font-mono uppercase tracking-[0.18em] text-gold-500/60 mb-3 flex items-center gap-2">
                <Zap className="w-3.5 h-3.5" />
                Cognitive Constraints
              </h4>
              <div className="bg-espresso-900/40 p-4 rounded-lg border border-espresso-700/30 space-y-4">
                {[
                  { label: 'Patience Budget', value: selectedPersona.cognitiveTraits.patienceBudget, max: 10, unit: 'steps' },
                  { label: 'Working Memory Span', value: selectedPersona.cognitiveTraits.workingMemory, max: 8, unit: 'items' },
                  { label: 'Visual Attention Field', value: selectedPersona.cognitiveTraits.visualScanLimit, max: 8, unit: 'elements' },
                ].map(({ label, value, max, unit }) => (
                  <div key={label}>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <span className="text-ivory-300/60">{label}</span>
                      <span className="font-mono text-ivory-200/80 font-semibold">{value} {unit}</span>
                    </div>
                    <div className="w-full bg-espresso-800 h-1.5 rounded-full overflow-hidden">
                      <div
                        className="bg-gold-500 h-full rounded-full transition-all duration-500"
                        style={{ width: `${(value / max) * 100}%` }}
                      />
                    </div>
                  </div>
                ))}

                <div className="pt-2 border-t border-espresso-700/30">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-ivory-300/60">Reading Speed</span>
                    <span className="font-mono text-gold-400 font-semibold">
                      {selectedPersona.cognitiveTraits.readingSpeed}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            <div>
              <h4 className="text-[10px] font-mono uppercase tracking-[0.18em] text-gold-500/60 mb-3 flex items-center gap-2">
                <ShieldCheck className="w-3.5 h-3.5" />
                Human Limitations
              </h4>
              <ul className="bg-espresso-900/40 p-4 rounded-lg border border-espresso-700/30 space-y-2.5">
                {selectedPersona.limitations.map((lim, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-sm text-ivory-300/70">
                    <span className="text-gold-500/60 shrink-0 mt-0.5">—</span>
                    <span>{lim}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* Col 3: Performance Telemetry */}
          <div className="px-7 py-6 space-y-6">
            <div>
              <h4 className="text-[10px] font-mono uppercase tracking-[0.18em] text-gold-500/60 mb-3 flex items-center gap-2">
                <Activity className="w-3.5 h-3.5" />
                Performance Telemetry
              </h4>
              <div className="bg-espresso-900/40 p-4 rounded-lg border border-espresso-700/30 space-y-3">
                {[
                  { label: 'Total Recorded Runs', value: pStats.totalRuns.toString(), accent: 'text-ivory-100' },
                  { label: 'Avg. Success Rate', value: pStats.totalRuns > 0 ? `${avgRate}%` : '—', accent: 'text-gold-400' },
                  { label: 'Avg. Steps Per Task', value: pStats.actionCounts.length > 0 ? `${avgSteps}` : '—', accent: 'text-champagne-400' },
                  { label: 'Successful Actions', value: pStats.successfulActions.toString(), accent: 'text-ivory-200' },
                  { label: 'Failed Actions', value: pStats.failedActions.toString(), accent: 'text-wine-400' },
                ].map(({ label, value, accent }) => (
                  <div key={label} className="flex items-center justify-between py-1 border-b border-espresso-700/20 last:border-b-0">
                    <span className="text-xs text-ivory-300/60">{label}</span>
                    <span className={`font-mono text-sm font-bold ${accent}`}>{value}</span>
                  </div>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-[10px] font-mono uppercase tracking-[0.18em] text-gold-500/60 mb-3 flex items-center gap-2">
                <History className="w-3.5 h-3.5" />
                Recent Execution
              </h4>
              <div className="bg-espresso-900/40 p-4 rounded-lg border border-espresso-700/30">
                {pStats.totalRuns > 0 ? (
                  <div className="space-y-2">
                    <p className="text-xs font-mono text-ivory-300/60">
                      Task: AI Innovation Summit Registration
                    </p>
                    <div className="flex items-center gap-2 mt-2">
                      <div className="w-1.5 h-1.5 rounded-full bg-gold-400" />
                      <span className="text-xs font-mono text-gold-400">
                        {pStats.totalRuns} run{pStats.totalRuns !== 1 ? 's' : ''} recorded
                      </span>
                    </div>
                  </div>
                ) : (
                  <p className="text-xs text-ivory-300/40 font-mono">
                    No runs recorded yet for {selectedPersona.name}.
                    <br />Click "Simulate This Persona" to begin.
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Real-time Cognitive Stream Telemetry */}
        <div className="p-7 border-t border-espresso-700/40 bg-espresso-900/30">
          <div className="flex items-center justify-between mb-3">
            <h4 className="text-[10px] font-mono uppercase tracking-[0.2em] text-gold-500/70 flex items-center gap-2">
              <Brain className="w-3.5 h-3.5 text-gold-400" />
              Live Cognitive Decision Pipeline & Attention Architecture
            </h4>
            <span className="text-[10px] font-mono text-emerald-400 border border-emerald-500/30 px-2 py-0.5 rounded bg-emerald-900/10">
              SYNAPSE ACTIVE
            </span>
          </div>
          <CognitiveStreamVisual />
        </div>
      </div>
    </div>
  );
};
