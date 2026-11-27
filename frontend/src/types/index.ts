export interface Persona {
  id: string;
  name: string;
  age: number;
  experience: string;
  behavior: string;
  goal: string;
}

export interface Decision {
  type: 'click' | 'fill' | 'select' | 'navigate' | 'stop' | string;
  target?: string;
  value?: string;
  reason?: string;
  step?: number;
}

export interface ActionRecord {
  action: Decision;
  status: 'success' | 'failed' | 'stopped';
  timestamp?: string;
  error?: string;
}

export interface SessionReport {
  website?: string;
  task?: string;
  total_actions?: number;
  successful_actions?: number;
  failed_actions?: number;
  action_history?: ActionRecord[];
}

export interface ExperimentEvaluation {
  total_actions: number;
  successful_actions: number;
  failed_actions: number;
  success_rate: number;
  failure_rate: number;
  action_sequence_similarity?: number;
  issue_metrics?: IssueMetrics;
}

export interface IssueMetrics {
  precision: number;
  recall: number;
  f1_score: number;
  true_positives: number;
  false_positives: number;
  false_negatives: number;
  total_detected_issues: number;
  total_actual_issues: number;
}

export interface AgentResult {
  persona: Persona | null;
  task: string;
  total_decisions: number;
  decisions: Decision[];
  session_report: SessionReport;
}

export interface ExperimentRun {
  experiment_id: 'E1' | 'E2' | 'E3' | string;
  experiment_name: string;
  persona_enabled?: boolean;
  constraints_enabled?: boolean;
  agent_results?: AgentResult;
  evaluation?: ExperimentEvaluation;
  success_rate?: number;
  total_actions?: number;
  batch_metadata?: {
    repetition?: number;
    persona_id?: string;
    url?: string;
    task?: string;
  };
}

export interface SavedExperimentRecord {
  saved_at: string;
  experiment: ExperimentRun;
}

export interface UsabilityIssue {
  id: string;
  issue: string;
  severity: 'High' | 'Medium' | 'Low' | string;
  category: 'Accessibility' | 'Navigation' | 'Form Usability' | 'Content Structure' | string;
  element_type?: string;
  details?: string;
}

export interface WebsiteAnalysisReport {
  message: string;
  website: {
    url: string;
    title: string;
  };
  inspection: {
    visible_buttons: any[];
    visible_links: any[];
    visible_inputs: any[];
    visible_selects: any[];
    visible_images: any[];
    visible_headings: any[];
    visible_forms: any[];
  };
  analysis: {
    total_issues: number;
    issues: UsabilityIssue[];
  };
  ground_truth?: {
    total_actual_issues: number;
    actual_issue_ids: string[];
  };
  evaluation?: IssueMetrics;
}

export interface ComparisonSummary {
  experiment_id: string;
  experiment_name: string;
  total_runs: number;
  average_success_rate: number;
  average_actions: number;
  total_successful_actions: number;
  total_failed_actions: number;
}

export interface CompareSavedResponse {
  message: string;
  experiments_compared: number;
  selected_runs: Array<{
    experiment_id: string;
    experiment_name: string;
    saved_at: string;
  }>;
  comparison: {
    comparison: any[];
    summary: Record<string, ComparisonSummary>;
    pairwise_similarity: Record<string, number>;
  };
}

export interface BackendStatus {
  online: boolean;
  latencyMs: number;
  project?: string;
  version?: string;
  lastChecked: Date;
}

export interface ShareInfo {
  title: string;
  tagline: string;
  description: string;
  public_url: string;
  hashtags: string[];
  twitter_handle: string;
}

export interface AdminAuthState {
  isAuthenticated: boolean;
  username: string | null;
  token: string | null;
  isConfigured: boolean;
}
