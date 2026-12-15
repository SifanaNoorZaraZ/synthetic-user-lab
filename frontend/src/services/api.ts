import {
  Persona,
  ExperimentRun,
  SavedExperimentRecord,
  CompareSavedResponse,
  WebsiteAnalysisReport,
  BackendStatus
} from '../types';

const API_BASE_KEY = 'sul_api_base_url';
export const ENV_API_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim().replace(/\/$/, '') || '';
export const DEFAULT_API_BASE = ENV_API_BASE || 'http://127.0.0.1:8000';

export function getApiBaseUrl(): string {
  // If an environment variable is configured (e.g. deployed to Render on Vercel),
  // prioritize it over any stale localhost URL previously stored in localStorage.
  if (typeof localStorage !== 'undefined') {
    const saved = localStorage.getItem(API_BASE_KEY)?.trim().replace(/\/$/, '');
    if (saved) {
      // If we have an explicit non-localhost production env URL and localStorage has a stale localhost URL,
      // override and clear the stale entry so production connects to Render immediately.
      if (ENV_API_BASE && (saved.includes('127.0.0.1') || saved.includes('localhost'))) {
        localStorage.setItem(API_BASE_KEY, ENV_API_BASE);
        return ENV_API_BASE;
      }
      return saved;
    }
  }
  return DEFAULT_API_BASE;
}

export function setApiBaseUrl(url: string): void {
  const cleanUrl = url.trim().replace(/\/$/, '');
  localStorage.setItem(API_BASE_KEY, cleanUrl);
}

async function request<T>(endpoint: string, options: RequestInit & { timeoutMs?: number } = {}): Promise<T> {
  const base = getApiBaseUrl();
  const url = `${base}${endpoint}`;
  
  const headers = new Headers(options.headers || {});
  headers.set('Accept', 'application/json');
  if (options.body && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  // Inject server-issued signed browser token for private history isolation
  if (
    typeof localStorage !== 'undefined' &&
    !headers.has('X-Browser-Token') &&
    endpoint !== '/session/browser-token'
  ) {
    let browserToken = localStorage.getItem('sul_browser_token');
    if (!browserToken) {
      try {
        const tokRes = await fetch(`${base}/session/browser-token`, { credentials: 'include' });
        if (tokRes.ok) {
          const tokData = await tokRes.json();
          if (tokData?.browser_token) {
            browserToken = String(tokData.browser_token);
            localStorage.setItem('sul_browser_token', browserToken);
          }
        }
      } catch {
        // Ignore if backend is offline
      }
    }
    if (browserToken) {
      headers.set('X-Browser-Token', browserToken);
    }
  }

  // Inject Owner Bearer Token if logged in
  const ownerToken = typeof localStorage !== 'undefined' ? localStorage.getItem('sul_owner_token') : null;
  if (ownerToken && !headers.has('Authorization')) {
    headers.set('Authorization', `Bearer ${ownerToken}`);
  }

  // Inject CSRF token from double-submit cookie on state-changing requests
  const method = (options.method || 'GET').toUpperCase();
  if (method !== 'GET' && method !== 'HEAD' && typeof document !== 'undefined') {
    const csrfMatch = document.cookie.match(/(?:^|;\s*)sul_csrf_token=([^;]+)/);
    if (csrfMatch && !headers.has('X-CSRF-Token')) {
      headers.set('X-CSRF-Token', decodeURIComponent(csrfMatch[1]));
    }
  }

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), options.timeoutMs ?? 60000);

  try {
    const response = await fetch(url, {
      ...options,
      credentials: 'include',
      headers,
      signal: controller.signal,
    });

    clearTimeout(timeoutId);

    const text = await response.text();
    let data: any = null;
    if (text) {
      try {
        data = JSON.parse(text);
      } catch {
        data = { message: text };
      }
    }

    if (!response.ok) {
      const errorMsg = data?.detail || data?.message || `HTTP ${response.status}: ${response.statusText}`;
      throw new Error(typeof errorMsg === 'string' ? errorMsg : JSON.stringify(errorMsg));
    }

    return data as T;
  } catch (error: any) {
    clearTimeout(timeoutId);
    if (error.name === 'AbortError') {
      throw new Error(`Request timed out while waiting for ${endpoint}`);
    }
    throw error;
  }
}

export const labApi = {
  // Health & Ping
  async checkHealth(): Promise<BackendStatus> {
    const start = performance.now();
    try {
      const data = await request<{ project?: string; status?: string; message?: string }>('/');
      const latencyMs = Math.round(performance.now() - start);
      return {
        online: true,
        latencyMs,
        project: data.project || 'Synthetic User Lab',
        lastChecked: new Date(),
      };
    } catch (err) {
      return {
        online: false,
        latencyMs: 0,
        lastChecked: new Date(),
      };
    }
  },

  // Personas
  async getPersonas(): Promise<{ total_personas: number; personas: Persona[] }> {
    return request<{ total_personas: number; personas: Persona[] }>('/personas');
  },

  // Experiments Definitions
  async getAvailableExperiments(): Promise<{ available_experiments: Record<string, any> }> {
    return request<{ available_experiments: Record<string, any> }>('/experiments');
  },

  // Results History
  async getExperimentResults(): Promise<{ total_results: number; results: SavedExperimentRecord[] }> {
    return request<{ total_results: number; results: SavedExperimentRecord[] }>('/experiments/results');
  },

  // Compare Saved Runs (E1, E2, E3)
  async compareSaved(params?: {
    domain?: string;
    task?: string;
    include_mixed?: boolean;
  }): Promise<CompareSavedResponse> {
    const query = new URLSearchParams();
    if (params?.domain) query.set('domain', params.domain);
    if (params?.task) query.set('task', params.task);
    if (params?.include_mixed) query.set('include_mixed', 'true');
    const qs = query.toString();
    return request<CompareSavedResponse>(`/experiments/compare-saved${qs ? `?${qs}` : ''}`);
  },

  // Run Experiment
  async runExperiment(params: {
    experiment_id: string;
    url: string;
    task: string;
    persona_id?: string;
    max_steps?: number;
  }): Promise<{ message: string; experiment: ExperimentRun; storage: any }> {
    return request('/experiments/run', {
      method: 'POST',
      body: JSON.stringify({
        experiment_id: params.experiment_id,
        url: params.url,
        task: params.task,
        persona_id: params.persona_id || 'P1',
        max_steps: params.max_steps || 5,
      }),
    });
  },

  // Autonomous Agent Run
  async runAutonomousAgent(params: {
    url: string;
    task: string;
    persona_id?: string;
    max_steps?: number;
  }): Promise<{ message: string; website: string; task: string; persona: string; results: any }> {
    return request('/agent/autonomous', {
      method: 'POST',
      body: JSON.stringify({
        url: params.url,
        task: params.task,
        persona_id: params.persona_id || 'P1',
        max_steps: params.max_steps || 5,
      }),
      timeoutMs: 180000,
    });
  },

  // Inspect Website DOM
  async inspectWebsite(url: string): Promise<any> {
    return request(`/browser/inspect?url=${encodeURIComponent(url)}`);
  },

  // Analyze Website for Usability Issues
  async analyzeWebsite(url: string): Promise<WebsiteAnalysisReport> {
    return request<WebsiteAnalysisReport>('/analyzer/analyze-website', {
      method: 'POST',
      body: JSON.stringify({ url }),
    });
  },

  // Test Human Constraints demo
  async testConstraints(): Promise<any> {
    return request('/constraints/demo');
  },

  // --- Public Sharing & Reviewer Endpoints ---
  async getShareInfo(): Promise<{
    title: string;
    tagline: string;
    description: string;
    public_url: string;
    hashtags: string[];
    twitter_handle: string;
  }> {
    return request('/api/public/share-info');
  },

  async getDemoData(): Promise<any> {
    return request('/api/public/demo-data');
  },

  async getDocsSummary(): Promise<any> {
    return request('/api/public/docs-summary');
  },

  // --- Owner Security & Administration Endpoints ---
  async getAdminStatus(): Promise<{
    owner_configured: boolean;
    owner_username?: string;
    auth_type: string;
    timestamp: number;
  }> {
    return request('/admin/status');
  },

  async setupOwner(credentials: {
    username: string;
    password: string;
    email?: string;
    organization?: string;
  }): Promise<{
    success: boolean;
    message: string;
    token: string;
    username: string;
    expires_in_hours: number;
  }> {
    return request('/admin/setup', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  },

  async loginOwner(credentials: {
    username: string;
    password: string;
  }): Promise<{
    success: boolean;
    message: string;
    token: string;
    username: string;
    expires_in_hours: number;
  }> {
    return request('/admin/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  },

  async verifyOwnerToken(): Promise<{
    valid: boolean;
    username: string;
    role: string;
    server_time: number;
  }> {
    return request('/admin/verify');
  },

  async logoutOwner(): Promise<{ status: string; message: string }> {
    return request('/admin/logout', { method: 'POST' });
  },

  async getAdminAnalytics(): Promise<{
    status: string;
    storage_size_bytes: number;
    storage_size_formatted: string;
    total_stored_runs: number;
    total_actions_logged: number;
    unique_urls_tested: number;
    distribution: Record<string, number>;
    recent_runs: any[];
    rate_limiting: {
      active_tracked_ips: number;
      window_seconds: number;
    };
  }> {
    return request('/admin/analytics');
  },

  async getAdminSettings(): Promise<any> {
    return request('/admin/settings');
  },

  async updateAdminSettings(settings: any): Promise<any> {
    return request('/admin/settings', {
      method: 'POST',
      body: JSON.stringify(settings),
    });
  },
};
