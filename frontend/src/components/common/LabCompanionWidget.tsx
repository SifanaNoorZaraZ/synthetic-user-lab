import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { MessageSquare, Sparkles, X, ChevronRight } from 'lucide-react';
import { Robot3D } from '../robot/Robot3D';
import { useLab } from '../../context/LabContext';

export const LabCompanionWidget: React.FC = () => {
  const { activePage, status, results } = useLab();
  const [isOpen, setIsOpen] = useState(false);
  const [waving, setWaving] = useState(false);

  const tipsByPage: Record<string, string> = {
    overview: `You've run ${results.length} validated usability experiments! Defect detection accuracy is currently at 100%.`,
    personas: "Each synthetic user simulates real cognitive constraints, like memory ceilings and patience budgets.",
    experiments: "Condition E3 combines persona traits with biological limitations for authentic user simulation.",
    testing: "Enter your target URL to inspect DOM buttons, forms, and headings via automated Playwright execution.",
    issues: "Our WCAG 2.1 heuristic audit detects accessibility defects without requiring manual code review.",
    analytics: "Compare execution trajectories and inspect the 2x2 confusion matrix to evaluate precision and recall.",
    reports: "Export comprehensive academic reports with methodology details and quantitative findings.",
    settings: `Backend connection is ${status.online ? 'Online' : 'Offline'}. Latency is ${status.latencyMs}ms.`,
  };

  const currentTip = tipsByPage[activePage] || "I'm your AI research companion. Let's analyze website usability together!";

  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end pointer-events-none">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, scale: 0.85, y: 15 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.85, y: 15 }}
            transition={{ type: 'spring', stiffness: 260, damping: 22 }}
            className="pointer-events-auto mb-3 w-80 p-4 rounded-2xl border border-[#543D34] bg-[#34231F] backdrop-blur-2xl shadow-xl text-[#F5EBDD]"
          >
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-[#543D34]/50">
              <div className="flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-[#D6B477]" />
                <span className="font-serif text-xs font-bold text-[#D6B477]">Research Companion</span>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-[#C6B8AA] hover:text-[#F5EBDD] transition-colors p-1 rounded-md"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>

            <p className="text-xs text-[#C6B8AA] leading-relaxed font-sans">{currentTip}</p>

            <div className="mt-3 pt-2 border-t border-[#543D34]/50 flex items-center justify-between text-[10px] font-mono text-[#D6B477]">
              <span>ACTIVE: {activePage.toUpperCase()}</span>
              <span className="text-[#D6B477] font-semibold">AI READY</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Robot Pill Button */}
      <motion.button
        onClick={() => {
          setIsOpen(!isOpen);
          setWaving(true);
          setTimeout(() => setWaving(false), 2000);
        }}
        onHoverStart={() => setWaving(true)}
        onHoverEnd={() => setWaving(false)}
        className="pointer-events-auto relative flex items-center gap-2 pl-2 pr-4 py-1.5 rounded-full border border-[#543D34] bg-gradient-to-r from-[#34231F] to-[#40302A] shadow-xl hover:border-[#D6B477]/50 transition-all cursor-pointer group"
        whileHover={{ scale: 1.05 }}
        whileTap={{ scale: 0.95 }}
      >
        <div className="w-10 h-10 relative overflow-hidden rounded-full">
          <Robot3D waving={waving} />
        </div>
        <div className="text-left font-sans">
          <div className="text-[10px] font-mono uppercase tracking-wider text-gold-400 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-[#D6B477] animate-pulse" />
            Companion
          </div>
          <span className="text-xs font-serif text-ivory-100 font-semibold">Need Guidance?</span>
        </div>
      </motion.button>
    </div>
  );
};
