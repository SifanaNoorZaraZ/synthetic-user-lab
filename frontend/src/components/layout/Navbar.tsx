import React from 'react';
import { RefreshCw, Play, ShieldAlert, Home, Share2, Lock, ShieldCheck } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { useLab, PageId } from '../../context/LabContext';

const PAGE_META: Record<PageId, { title: string; subtitle: string; index: string }> = {
  overview: {
    index: '01',
    title: 'Research Laboratory Overview',
    subtitle: 'Real-time telemetry, model benchmarks, and experiment analytics',
  },
  personas: {
    index: '02',
    title: 'Synthetic User Personas',
    subtitle: 'Cognitive profiles, behavioral parameters, and demographic archetypes',
  },
  experiments: {
    index: '03',
    title: 'Experiment Management',
    subtitle: 'Condition matrix execution (E1 Baseline, E2 Persona, E3 Constraints)',
  },
  testing: {
    index: '04',
    title: 'Website Testing Workspace',
    subtitle: 'Autonomous browser observation, visual DOM inspection, and action sequencing',
  },
  issues: {
    index: '05',
    title: 'Automated Usability Issue Detection',
    subtitle: 'Heuristic evaluation, accessibility compliance, and ground-truth validation',
  },
  analytics: {
    index: '06',
    title: 'Results & Comparative Analytics',
    subtitle: 'Precision, recall, F1 matrix, and action similarity sequence cross-examination',
  },
  reports: {
    index: '07',
    title: 'Research Reports & Publications',
    subtitle: 'Structured scientific report with methodology, limitations, and multi-format exports',
  },
  settings: {
    index: '08',
    title: 'Laboratory Environment Settings',
    subtitle: 'Backend endpoints, Playwright settings, and API diagnostics',
  },
  admin: {
    index: '09',
    title: 'Owner Administration & Telemetry',
    subtitle: 'Cryptographic owner session, database controls, and system parameters',
  },
  login: {
    index: '09',
    title: 'Owner Authentication Portal',
    subtitle: 'Sole platform creator cryptographic sign-in',
  },
};

export const Navbar: React.FC = () => {
  const {
    activePage,
    setActivePage,
    refreshing,
    refreshAllData,
    status,
    exitToLanding,
    openShareModal,
    isOwner,
    ownerUsername
  } = useLab();
  const meta = PAGE_META[activePage] || PAGE_META.overview;

  return (
    <header className="h-20 border-b border-gold-500/15 bg-espresso-950/80 backdrop-blur-md px-8 flex items-center justify-between sticky top-0 z-20">
      <div className="flex items-center gap-4">
        <motion.span
          key={`index-${meta.index}`}
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.25 }}
          className="font-mono text-xs px-2.5 py-1 rounded-md bg-burgundy-950 text-gold-400 border border-gold-500/30 font-semibold"
        >
          {meta.index}
        </motion.span>
        <div>
          <AnimatePresence mode="wait">
            <motion.div
              key={activePage}
              initial={{ opacity: 0, y: -6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 6 }}
              transition={{ duration: 0.2 }}
            >
              <h2 className="text-base font-serif font-bold text-ivory-50 tracking-tight">{meta.title}</h2>
              <p className="text-xs text-ivory-300/70">{meta.subtitle}</p>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>

      <div className="flex items-center gap-3">
        {!status.online && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/10 border border-rose-500/20 text-rose-300 text-xs"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            <span>FastAPI Offline</span>
          </motion.div>
        )}

        {/* Share Platform Button */}
        <motion.button
          onClick={openShareModal}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-champagne-500/30 hover:border-champagne-400 bg-champagne-500/10 hover:bg-champagne-500/20 text-champagne-300 text-xs font-medium transition-all cursor-pointer shadow-sm"
          title="Share Synthetic User Lab"
        >
          <Share2 className="w-3.5 h-3.5 text-champagne-400" />
          <span>Share</span>
        </motion.button>

        {/* Owner Security Badge / Login Link */}
        {isOwner ? (
          <motion.button
            onClick={() => setActivePage('admin')}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-emerald-500/30 bg-emerald-950/30 text-emerald-300 text-xs font-medium hover:border-emerald-400 transition-all cursor-pointer"
            title="Owner Administrative Dashboard"
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Owner: {ownerUsername || 'Active'}</span>
          </motion.button>
        ) : (
          <motion.button
            onClick={() => setActivePage('login')}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-gold-500/20 hover:border-gold-500/40 bg-espresso-900/40 hover:bg-espresso-900 text-ivory-300 hover:text-gold-300 text-xs font-sans transition-all cursor-pointer"
            title="Owner Portal (Creator Login)"
          >
            <Lock className="w-3.5 h-3.5 text-gold-400/80" />
            <span className="hidden sm:inline">Owner</span>
          </motion.button>
        )}

        {/* Back to Public Landing Page */}
        <motion.button
          onClick={exitToLanding}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-gold-500/20 hover:border-gold-500/40 bg-espresso-900/40 hover:bg-espresso-900 text-ivory-200 text-xs font-sans transition-all cursor-pointer"
        >
          <Home className="w-3.5 h-3.5 text-gold-400" />
          <span className="hidden md:inline">Public Website</span>
        </motion.button>

        <motion.button
          onClick={() => setActivePage('testing')}
          whileHover={{ scale: 1.04, boxShadow: '0 8px 24px rgba(201,168,76,0.35)' }}
          whileTap={{ scale: 0.97 }}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-gold-500 to-gold-600 hover:from-gold-400 hover:to-gold-500 text-espresso-950 text-xs font-semibold uppercase tracking-wider shadow-luxury transition-all cursor-pointer"
        >
          <Play className="w-3 h-3 fill-current" />
          <span>New Test Session</span>
        </motion.button>

        <motion.button
          onClick={refreshAllData}
          disabled={refreshing}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-espresso-900/60 hover:bg-espresso-800 text-ivory-200 border border-gold-500/20 text-xs font-sans transition-all disabled:opacity-50 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-gold-400' : 'text-gold-400'}`} />
          <span>Refresh</span>
        </motion.button>
      </div>
    </header>
  );
};
