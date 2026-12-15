import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  Persona,
  SavedExperimentRecord,
  CompareSavedResponse,
  BackendStatus
} from '../types';
import { labApi } from '../services/api';

export type PageId =
  | 'overview'
  | 'personas'
  | 'experiments'
  | 'testing'
  | 'issues'
  | 'analytics'
  | 'reports'
  | 'settings'
  | 'admin'
  | 'login';

export type ViewMode = 'landing' | 'app';

interface LabContextType {
  viewMode: ViewMode;
  setViewMode: (mode: ViewMode) => void;
  enterPlatform: (initialPage?: PageId) => void;
  exitToLanding: () => void;
  activePage: PageId;
  setActivePage: (page: PageId) => void;
  status: BackendStatus;
  personas: Persona[];
  results: SavedExperimentRecord[];
  comparison: CompareSavedResponse | null;
  loading: boolean;
  refreshing: boolean;
  error: string | null;
  refreshAllData: () => Promise<void>;
  prefilledTestUrl?: string;
  prefilledTask?: string;
  prefilledPersonaId?: string;
  setPrefilledTest: (url?: string, task?: string, personaId?: string) => void;

  // Share Modal
  isShareModalOpen: boolean;
  openShareModal: () => void;
  closeShareModal: () => void;

  // Owner Authentication & Authorization
  isOwner: boolean;
  ownerUsername: string | null;
  isOwnerConfigured: boolean;
  checkingOwnerAuth: boolean;
  loginOwner: (username: string, password: string) => Promise<{ success: boolean; message: string }>;
  setupOwner: (credentials: { username: string; password: string; email?: string; organization?: string }) => Promise<{ success: boolean; message: string }>;
  logoutOwner: () => void;

  // Reviewer / Demo Safe Mode
  demoMode: boolean;
  setDemoMode: (enabled: boolean) => void;
  loadDemoBenchmark: () => Promise<void>;
}

const LabContext = createContext<LabContextType | undefined>(undefined);

export const LabProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  // Initial view is the public landing page as requested
  const [viewMode, setViewMode] = useState<ViewMode>(() => {
    if (typeof window !== 'undefined' && window.location.hash.startsWith('#app')) {
      return 'app';
    }
    return 'landing';
  });

  const [activePage, setActivePage] = useState<PageId>('overview');
  const [status, setStatus] = useState<BackendStatus>({
    online: false,
    latencyMs: 0,
    lastChecked: new Date(),
  });
  const [personas, setPersonas] = useState<Persona[]>([]);
  const [results, setResults] = useState<SavedExperimentRecord[]>([]);
  const [comparison, setComparison] = useState<CompareSavedResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [prefilledTestUrl, setPrefilledTestUrl] = useState<string | undefined>('http://127.0.0.1:5500/');
  const [prefilledTask, setPrefilledTask] = useState<string | undefined>(
    'Find the event registration section and register for the AI Innovation Summit using dummy test details.'
  );
  const [prefilledPersonaId, setPrefilledPersonaId] = useState<string | undefined>('P1');

  // Share modal state
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  // Owner authentication state
  const [isOwner, setIsOwner] = useState(false);
  const [ownerUsername, setOwnerUsername] = useState<string | null>(null);
  const [isOwnerConfigured, setIsOwnerConfigured] = useState(false);
  const [checkingOwnerAuth, setCheckingOwnerAuth] = useState(true);

  // Reviewer / Demo mode state
  const [demoMode, setDemoMode] = useState(false);

  const openShareModal = () => setIsShareModalOpen(true);
  const closeShareModal = () => setIsShareModalOpen(false);

  const enterPlatform = (initialPage?: PageId) => {
    if (initialPage) setActivePage(initialPage);
    setViewMode('app');
    window.location.hash = '#app';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const exitToLanding = () => {
    setViewMode('landing');
    window.location.hash = '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const setPrefilledTest = (url?: string, task?: string, personaId?: string) => {
    if (url !== undefined) setPrefilledTestUrl(url);
    if (task !== undefined) setPrefilledTask(task);
    if (personaId !== undefined) setPrefilledPersonaId(personaId);
  };

  // Verify owner token and check if owner is configured
  const verifyOwnerSession = useCallback(async () => {
    try {
      const statusRes = await labApi.getAdminStatus();
      setIsOwnerConfigured(statusRes.owner_configured);

      const token = localStorage.getItem('sul_owner_token');
      if (token) {
        try {
          const verifyRes = await labApi.verifyOwnerToken();
          if (verifyRes.valid) {
            setIsOwner(true);
            setOwnerUsername(verifyRes.username);
          } else {
            setIsOwner(false);
            setOwnerUsername(null);
            localStorage.removeItem('sul_owner_token');
          }
        } catch {
          setIsOwner(false);
          setOwnerUsername(null);
          localStorage.removeItem('sul_owner_token');
        }
      } else {
        setIsOwner(false);
        setOwnerUsername(null);
      }
    } catch {
      // Backend may be offline
    } finally {
      setCheckingOwnerAuth(false);
    }
  }, []);

  const loginOwner = async (username: string, password: string) => {
    const res = await labApi.loginOwner({ username, password });
    if (res.token) {
      localStorage.setItem('sul_owner_token', res.token);
      setIsOwner(true);
      setOwnerUsername(res.username);
      return { success: true, message: res.message };
    }
    return { success: false, message: 'Authentication failed' };
  };

  const setupOwner = async (credentials: { username: string; password: string; email?: string; organization?: string }) => {
    const res = await labApi.setupOwner(credentials);
    if (res.token) {
      localStorage.setItem('sul_owner_token', res.token);
      setIsOwner(true);
      setOwnerUsername(res.username);
      setIsOwnerConfigured(true);
      return { success: true, message: res.message };
    }
    return { success: false, message: 'Setup failed' };
  };

  const logoutOwner = () => {
    labApi.logoutOwner().catch(() => {});
    localStorage.removeItem('sul_owner_token');
    setIsOwner(false);
    setOwnerUsername(null);
    if (activePage === 'admin') {
      setActivePage(window.location.pathname === '/owner' ? 'login' : 'overview');
    }
  };

  const loadDemoBenchmark = async () => {
    try {
      setRefreshing(true);
      const demoData = await labApi.getDemoData();
      if (demoData && demoData.sample_runs) {
        setResults(demoData.sample_runs);
      }
      if (demoData && demoData.comparison_preview) {
        setComparison(demoData.comparison_preview);
      }
      setDemoMode(true);
    } catch (err: any) {
      setError(err.message || 'Failed to load demo benchmarks');
    } finally {
      setRefreshing(false);
    }
  };

  const refreshAllData = useCallback(async () => {
    setRefreshing(true);
    setError(null);
    try {
      const health = await labApi.checkHealth();
      setStatus(health);

      if (health.online) {
        const [personasRes, resultsRes] = await Promise.allSettled([
          labApi.getPersonas(),
          labApi.getExperimentResults(),
        ]);

        if (personasRes.status === 'fulfilled') {
          setPersonas(personasRes.value.personas || []);
        }

        if (resultsRes.status === 'fulfilled') {
          setResults(resultsRes.value.results || []);
        }

        try {
          const comp = await labApi.compareSaved();
          setComparison(comp);
        } catch {
          setComparison(null);
        }
      }
    } catch (err: any) {
      setError(err.message || 'Failed to connect to backend');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    refreshAllData();
    verifyOwnerSession();
    let wasOnline = false;
    const interval = setInterval(async () => {
      const nextStatus = await labApi.checkHealth();
      setStatus(nextStatus);
      if (!wasOnline && nextStatus.online) {
        refreshAllData();
        verifyOwnerSession();
      }
      wasOnline = nextStatus.online;
    }, 15000);
    return () => clearInterval(interval);
  }, [refreshAllData, verifyOwnerSession]);

  // Handle browser back/forward buttons with hash
  useEffect(() => {
    const handleHash = () => {
      if (window.location.hash.startsWith('#app')) {
        setViewMode('app');
      } else if (!window.location.hash || window.location.hash === '#') {
        setViewMode('landing');
      }
    };
    window.addEventListener('hashchange', handleHash);
    return () => window.removeEventListener('hashchange', handleHash);
  }, []);

  return (
    <LabContext.Provider
      value={{
        viewMode,
        setViewMode,
        enterPlatform,
        exitToLanding,
        activePage,
        setActivePage,
        status,
        personas,
        results,
        comparison,
        loading,
        refreshing,
        error,
        refreshAllData,
        prefilledTestUrl,
        prefilledTask,
        prefilledPersonaId,
        setPrefilledTest,

        // Sharing
        isShareModalOpen,
        openShareModal,
        closeShareModal,

        // Owner security
        isOwner,
        ownerUsername,
        isOwnerConfigured,
        checkingOwnerAuth,
        loginOwner,
        setupOwner,
        logoutOwner,

        // Reviewer Demo
        demoMode,
        setDemoMode,
        loadDemoBenchmark,
      }}
    >
      {children}
    </LabContext.Provider>
  );
};

export function useLab(): LabContextType {
  const context = useContext(LabContext);
  if (!context) {
    throw new Error('useLab must be used within a LabProvider');
  }
  return context;
}
