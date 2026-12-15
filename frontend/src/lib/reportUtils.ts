import { SavedExperimentRecord } from '../types';

export const STANDARD_REPORT_DOMAINS = [
  'campusconnect-demo-nine.vercel.app',
  '127.0.0.1:5500',
] as const;

export interface RunLedgerEntry {
  savedAt: string;
  experimentId: string;
  experimentName: string;
  personaEnabled: boolean;
  constraintsEnabled: boolean;
  personaLabel: string;
  url: string;
  domain: string;
  task: string;
  actions: number;
  rate: number;
  isBlocked: boolean;
  outcomeStatus: string;
  gateType: string;
  blockedReason: string | null;
}

export interface ConditionSummary {
  id: string;
  name: string;
  runs: number;
  blockedRuns: number;
  avgActions: string;
  avgRate: string;
}

export interface ComputedReportStats {
  totalRuns: number;
  usabilityRunsCount: number;
  blockedRunsCount: number;
  rates: ConditionSummary[];
  runLedgers: RunLedgerEntry[];
}

export function extractRecordDomain(record: SavedExperimentRecord): string {
  const exp = record.experiment;
  if (exp?.domain) {
    return String(exp.domain).toLowerCase();
  }
  const url =
    exp?.url ||
    exp?.batch_metadata?.url ||
    exp?.agent_results?.session_report?.website ||
    'http://127.0.0.1:5500/';
  try {
    return new URL(url).host.toLowerCase();
  } catch {
    return '127.0.0.1:5500';
  }
}

export function buildDomainFilterOptions(records: SavedExperimentRecord[]): string[] {
  const ordered = new Set<string>(STANDARD_REPORT_DOMAINS);
  records.forEach((r) => {
    const d = extractRecordDomain(r);
    if (d) ordered.add(d);
  });
  return Array.from(ordered);
}

export function filterRecordsByDomain(
  records: SavedExperimentRecord[],
  selectedDomain: string
): SavedExperimentRecord[] {
  if (!selectedDomain || selectedDomain === 'All') {
    return records;
  }
  const target = selectedDomain.toLowerCase();
  return records.filter((r) => extractRecordDomain(r) === target);
}

export function computeReportStats(records: SavedExperimentRecord[]): ComputedReportStats {
  const totalRuns = records.length;
  const expStats: Record<
    string,
    { runs: number; blockedRuns: number; totalActions: number; totalRate: number; name: string }
  > = {
    E1: { runs: 0, blockedRuns: 0, totalActions: 0, totalRate: 0, name: 'Baseline Agent' },
    E2: { runs: 0, blockedRuns: 0, totalActions: 0, totalRate: 0, name: 'Persona Only' },
    E3: { runs: 0, blockedRuns: 0, totalActions: 0, totalRate: 0, name: 'Persona + Human Constraints' },
  };

  const runLedgers: RunLedgerEntry[] = records.map((r) => {
    const exp = r.experiment;
    const id = exp?.experiment_id || 'E';
    const isBlocked = Boolean(
      exp?.status === 'blocked' ||
        exp?.access_status?.blocked ||
        exp?.evaluation?.is_blocked
    );
    const url =
      exp?.url ||
      exp?.batch_metadata?.url ||
      exp?.agent_results?.session_report?.website ||
      'http://127.0.0.1:5500/';
    const domain = extractRecordDomain(r);
    const task =
      exp?.task ||
      exp?.agent_results?.task ||
      exp?.batch_metadata?.task ||
      'Usability task evaluation';
    const personaObj = exp?.agent_results?.persona;
    const personaId = exp?.persona_id || personaObj?.id || exp?.batch_metadata?.persona_id || null;
    const personaLabel =
      exp?.persona_enabled === false
        ? 'None (Unconstrained Baseline)'
        : personaObj?.name
        ? `${personaId ? `${personaId} — ` : ''}${personaObj.name}`
        : personaId || 'Assigned Persona';
    const actions = exp?.evaluation?.total_actions ?? exp?.total_actions ?? 0;
    const rate = exp?.evaluation?.success_rate ?? exp?.success_rate ?? 0;
    const outcomeStatus = isBlocked
      ? 'blocked'
      : exp?.evaluation?.outcome_status || (rate > 0 ? 'completed' : 'failed');
    const gateType =
      exp?.access_status?.gate_type || exp?.evaluation?.access_status?.gate_type || 'none';
    const blockedReason =
      exp?.access_status?.reason || exp?.evaluation?.access_status?.reason || null;

    if (expStats[id]) {
      if (isBlocked) {
        expStats[id].blockedRuns++;
      } else {
        expStats[id].runs++;
        expStats[id].totalActions += actions || 4;
        expStats[id].totalRate += exp?.evaluation?.success_rate ?? exp?.success_rate ?? 100;
      }
    }

    return {
      savedAt: r.saved_at || '',
      experimentId: id,
      experimentName: exp?.experiment_name || id,
      personaEnabled: Boolean(exp?.persona_enabled),
      constraintsEnabled: Boolean(exp?.constraints_enabled),
      personaLabel,
      url,
      domain,
      task,
      actions,
      rate,
      isBlocked,
      outcomeStatus,
      gateType,
      blockedReason,
    };
  });

  const usabilityRuns = runLedgers.filter((r) => !r.isBlocked);
  const blockedRuns = runLedgers.filter((r) => r.isBlocked);

  const rates: ConditionSummary[] = Object.entries(expStats).map(([id, d]) => ({
    id,
    name: d.name,
    runs: d.runs,
    blockedRuns: d.blockedRuns,
    avgActions: d.runs > 0 ? (d.totalActions / d.runs).toFixed(1) : '0.0',
    avgRate: d.runs > 0 ? (d.totalRate / d.runs).toFixed(1) : 'N/A',
  }));

  return {
    totalRuns,
    usabilityRunsCount: usabilityRuns.length,
    blockedRunsCount: blockedRuns.length,
    rates,
    runLedgers,
  };
}
