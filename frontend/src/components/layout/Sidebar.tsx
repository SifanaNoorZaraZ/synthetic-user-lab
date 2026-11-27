import React from 'react';
import {
  LayoutDashboard,
  Users,
  FlaskConical,
  Globe,
  AlertTriangle,
  BarChart3,
  FileText,
  Settings,
  ArrowLeft,
  Sparkles,
  Share2,
  Lock,
  ShieldCheck
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useLab, PageId } from '../../context/LabContext';
import { BrandLogo } from '../common/BrandLogo';

interface NavItem {
  id: PageId;
  label: string;
  index: string;
  icon: React.ElementType;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'overview', label: 'Overview', index: '01', icon: LayoutDashboard },
  { id: 'personas', label: 'Synthetic Users', index: '02', icon: Users },
  { id: 'experiments', label: 'Experiments', index: '03', icon: FlaskConical },
  { id: 'testing', label: 'Website Testing', index: '04', icon: Globe },
  { id: 'issues', label: 'Issue Detection', index: '05', icon: AlertTriangle },
  { id: 'analytics', label: 'Results & Analytics', index: '06', icon: BarChart3 },
  { id: 'reports', label: 'Research Reports', index: '07', icon: FileText },
  { id: 'settings', label: 'Settings', index: '08', icon: Settings },
];

export const Sidebar: React.FC = () => {
  const {
    activePage,
    setActivePage,
    status,
    exitToLanding,
    openShareModal,
    isOwner,
    ownerUsername
  } = useLab();

  return (
    <aside className="w-64 border-r border-gold-500/15 bg-espresso-950 flex flex-col shrink-0 h-screen sticky top-0 select-none">
      {/* Brand Header */}
      <div className="p-5 border-b border-gold-500/15">
        <BrandLogo size="md" variant="light" />
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1 overflow-y-auto">
        <div className="px-3 pb-2 text-[10px] font-mono uppercase tracking-widest text-gold-400/80">
          Laboratory Modules
        </div>
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;
          return (
            <motion.button
              key={item.id}
              onClick={() => setActivePage(item.id)}
              whileHover={{ x: 2 }}
              whileTap={{ scale: 0.98 }}
              className={`relative w-full group flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-medium transition-colors duration-200 cursor-pointer ${
                isActive
                  ? 'text-ivory-50 border border-gold-500/40 shadow-luxury shadow-burgundy-950'
                  : 'text-ivory-300/70 hover:text-ivory-50 hover:bg-espresso-900/60 border border-transparent'
              }`}
            >
              {/* Animated active background gliding between tabs */}
              {isActive && (
                <motion.div
                  layoutId="sidebar-active-pill"
                  className="absolute inset-0 rounded-xl bg-gradient-to-r from-burgundy-900 via-burgundy-800 to-burgundy-900 -z-10"
                  transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                />
              )}

              <span
                className={`font-mono text-[10px] w-5 text-left transition-colors ${
                  isActive ? 'text-gold-400 font-semibold' : 'text-ivory-400 group-hover:text-gold-400'
                }`}
              >
                {item.index}
              </span>
              <Icon
                className={`w-4 h-4 transition-colors ${
                  isActive ? 'text-gold-400' : 'text-ivory-400 group-hover:text-ivory-200'
                }`}
              />
              <span className="flex-1 text-left truncate font-sans">{item.label}</span>
              {isActive && (
                <motion.div
                  layoutId="sidebar-active-dot"
                  className="w-1.5 h-1.5 rounded-full bg-gold-400 shadow-[0_0_8px_#c5a880]"
                  transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                />
              )}
            </motion.button>
          );
        })}
      </nav>

      {/* Action Buttons: Share & Owner Admin */}
      <div className="px-3 py-2 space-y-1.5 border-t border-gold-500/15">
        <motion.button
          onClick={openShareModal}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          className="w-full flex items-center justify-center gap-2 py-2 rounded-xl border border-champagne-500/30 hover:border-champagne-400 bg-champagne-500/10 hover:bg-champagne-500/20 text-champagne-300 text-xs font-sans transition-all cursor-pointer"
        >
          <Share2 className="w-3.5 h-3.5" />
          <span>Share Platform</span>
        </motion.button>

        {isOwner ? (
          <motion.button
            onClick={() => setActivePage('admin')}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            className={`w-full flex items-center justify-center gap-2 py-2 rounded-xl border text-xs font-sans transition-all cursor-pointer ${
              activePage === 'admin'
                ? 'border-emerald-400 bg-emerald-950/60 text-emerald-200'
                : 'border-emerald-500/30 hover:border-emerald-400 bg-emerald-950/30 text-emerald-300'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
            <span>Owner Dashboard</span>
          </motion.button>
        ) : (
          <motion.button
            onClick={() => setActivePage('login')}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-xl border border-gold-500/20 hover:border-gold-500/40 bg-espresso-900/40 hover:bg-espresso-900 text-ivory-300 hover:text-gold-300 text-xs font-sans transition-all cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5 text-gold-400/80" />
            <span>Owner Access</span>
          </motion.button>
        )}

        {/* Return to Public Site Button */}
        <motion.button
          onClick={exitToLanding}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          className="w-full flex items-center justify-center gap-2 py-2 rounded-xl border border-gold-500/20 hover:border-gold-500/40 bg-burgundy-950/40 hover:bg-burgundy-900/50 text-gold-300 text-xs font-sans transition-all cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Public Website</span>
        </motion.button>
      </div>

      {/* Bottom Telemetry Status */}
      <div className="p-4 border-t border-gold-500/15 bg-espresso-900/30">
        <div className="flex items-center justify-between text-[11px] font-mono text-ivory-300/70 mb-2">
          <span className="text-[10px] uppercase text-ivory-400">FastAPI Telemetry</span>
          <span className="text-gold-400 font-semibold">{status.latencyMs}ms</span>
        </div>
        <div className="flex items-center gap-2">
          <motion.div
            className={`w-2 h-2 rounded-full ${
              status.online ? 'bg-emerald-400' : 'bg-rose-400'
            }`}
            animate={status.online ? { scale: [1, 1.25, 1], opacity: [0.7, 1, 0.7] } : {}}
            transition={{ repeat: Infinity, duration: 2 }}
          />
          <span className="text-xs text-ivory-200 truncate">
            {status.online ? status.project || 'Backend Live' : 'Backend Offline'}
          </span>
        </div>
      </div>
    </aside>
  );
};
