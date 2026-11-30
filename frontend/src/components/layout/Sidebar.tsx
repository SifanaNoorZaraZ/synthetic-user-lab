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
    <aside className="w-64 border-r border-[#543D34]/50 bg-[#211511] flex flex-col shrink-0 h-screen sticky top-0 select-none">
      {/* Brand Header */}
      <div className="p-5 border-b border-[#543D34]/40 bg-[#1E130F]">
        <BrandLogo size="md" variant="light" />
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 space-y-1.5 overflow-y-auto">
        <div className="px-3 pb-2 text-[10px] font-mono uppercase tracking-widest text-[#D6B477]/90 font-semibold">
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
              className={`relative w-full group flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-all duration-200 cursor-pointer ${
                isActive
                  ? 'text-[#F5EBDD] border border-[#D6B477]/40 shadow-md shadow-[#1E130F]'
                  : 'text-[#C6B8AA] hover:text-[#F5EBDD] hover:bg-[#34231F]/80 border border-transparent'
              }`}
            >
              {/* Animated active background gliding between tabs */}
              {isActive && (
                <motion.div
                  layoutId="sidebar-active-pill"
                  className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#713B48] via-[#5A2C37] to-[#713B48] -z-10"
                  transition={{ type: 'spring', stiffness: 350, damping: 30 }}
                />
              )}

              <span
                className={`font-mono text-[10px] w-5 text-left transition-colors ${
                  isActive ? 'text-[#D6B477] font-semibold' : 'text-[#968779] group-hover:text-[#D6B477]'
                }`}
              >
                {item.index}
              </span>
              <Icon
                className={`w-4 h-4 transition-colors ${
                  isActive ? 'text-[#D6B477]' : 'text-[#968779] group-hover:text-[#F5EBDD]'
                }`}
              />
              <span className="flex-1 text-left truncate font-sans">{item.label}</span>
              {isActive && (
                <motion.div
                  layoutId="sidebar-active-dot"
                  className="w-1.5 h-1.5 rounded-full bg-[#D6B477] shadow-[0_0_8px_#D6B477]"
                  transition={{ type: 'spring', stiffness: 400, damping: 25 }}
                />
              )}
            </motion.button>
          );
        })}
      </nav>

      {/* Action Buttons: Share & Owner Admin */}
      <div className="px-3 py-3 space-y-2 border-t border-[#543D34]/40 bg-[#1E130F]/40">
        <motion.button
          onClick={openShareModal}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          className="w-full flex items-center justify-center gap-2 py-2 rounded-xl border border-[#543D34] hover:border-[#D6B477]/50 bg-[#34231F] hover:bg-[#40302A] text-[#F5EBDD] text-xs font-sans transition-all cursor-pointer shadow-sm"
        >
          <Share2 className="w-3.5 h-3.5 text-[#D6B477]" />
          <span>Share Platform</span>
        </motion.button>

        {isOwner ? (
          <motion.button
            onClick={() => setActivePage('admin')}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            className={`w-full flex items-center justify-center gap-2 py-2 rounded-xl border text-xs font-sans transition-all cursor-pointer ${
              activePage === 'admin'
                ? 'border-[#D6B477] bg-[#713B48] text-[#F5EBDD] font-semibold'
                : 'border-[#543D34] hover:border-[#D6B477]/50 bg-[#34231F] text-[#D6B477]'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 text-[#D6B477]" />
            <span>Owner Dashboard</span>
          </motion.button>
        ) : (
          <motion.button
            onClick={() => setActivePage('login')}
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.97 }}
            className="w-full flex items-center justify-center gap-2 py-2 rounded-xl border border-[#543D34] hover:border-[#D6B477]/50 bg-[#34231F] hover:bg-[#40302A] text-[#C6B8AA] hover:text-[#D6B477] text-xs font-sans transition-all cursor-pointer"
          >
            <Lock className="w-3.5 h-3.5 text-[#D6B477]/80" />
            <span>Owner Access</span>
          </motion.button>
        )}

        {/* Return to Public Site Button */}
        <motion.button
          onClick={exitToLanding}
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          className="w-full flex items-center justify-center gap-2 py-2 rounded-xl border border-[#543D34]/80 hover:border-[#713B48] bg-[#2A1B16] hover:bg-[#34231F] text-[#C6B8AA] hover:text-[#F5EBDD] text-xs font-sans transition-all cursor-pointer"
        >
          <ArrowLeft className="w-3.5 h-3.5 text-[#D6B477]" />
          <span>Public Website</span>
        </motion.button>
      </div>

      {/* Bottom Telemetry Status */}
      <div className="p-4 border-t border-[#543D34]/40 bg-[#1E130F]">
        <div className="flex items-center justify-between text-[11px] font-mono text-[#C6B8AA] mb-2">
          <span className="text-[10px] uppercase text-[#968779]">FastAPI Telemetry</span>
          <span className="text-[#D6B477] font-semibold">{status.latencyMs}ms</span>
        </div>
        <div className="flex items-center gap-2">
          <motion.div
            className={`w-2 h-2 rounded-full ${
              status.online ? 'bg-[#D6B477] shadow-[0_0_8px_#D6B477]' : 'bg-[#713B48]'
            }`}
            animate={status.online ? { scale: [1, 1.25, 1], opacity: [0.7, 1, 0.7] } : {}}
            transition={{ repeat: Infinity, duration: 2 }}
          />
          <span className="text-xs text-[#F5EBDD] truncate">
            {status.online ? status.project || 'Backend Live' : 'Backend Offline'}
          </span>
        </div>
      </div>
    </aside>
  );
};
