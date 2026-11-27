/**
 * WelcomeScreen — Full-screen animated robot greeting.
 * Shows on first visit (localStorage flag). Robot says hello, then transitions to landing.
 */
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowRight, Sparkles } from 'lucide-react';
import { Robot3D } from './Robot3D';

interface WelcomeScreenProps {
  onEnter: () => void;
}

const MESSAGES = [
  { id: 1, text: "Hey there! 👋 Welcome to Synthetic User Lab!" },
  { id: 2, text: "I'm your AI research companion. Ready to explore?" },
];

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({ onEnter }) => {
  const [phase, setPhase] = useState<'robot' | 'msg1' | 'msg2' | 'cta' | 'exit'>('robot');
  const [waving, setWaving] = useState(true);
  const [happy, setHappy] = useState(false);

  useEffect(() => {
    // Staggered reveal sequence
    const t1 = setTimeout(() => setPhase('msg1'), 1200);
    const t2 = setTimeout(() => setPhase('msg2'), 3000);
    const t3 = setTimeout(() => setPhase('cta'), 4600);
    const t4 = setTimeout(() => setWaving(false), 5000);
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3); clearTimeout(t4); };
  }, []);

  const handleEnter = () => {
    setHappy(true);
    setWaving(true);
    setPhase('exit');
    setTimeout(onEnter, 1100);
  };

  return (
    <motion.div
      className="fixed inset-0 z-[200] flex flex-col items-center justify-center overflow-hidden"
      style={{ background: 'linear-gradient(135deg, #1a0a12 0%, #0f0a08 50%, #180a06 100%)' }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0, scale: 1.04 }}
      transition={{ duration: 0.6 }}
    >
      {/* Ambient background glows */}
      <motion.div
        className="absolute top-1/4 left-1/4 w-96 h-96 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(100,20,40,0.35) 0%, transparent 70%)' }}
        animate={{ scale: [1, 1.15, 1], opacity: [0.4, 0.7, 0.4] }}
        transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute bottom-1/3 right-1/4 w-72 h-72 rounded-full"
        style={{ background: 'radial-gradient(circle, rgba(0,180,220,0.1) 0%, transparent 70%)' }}
        animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
        transition={{ repeat: Infinity, duration: 5, ease: 'easeInOut', delay: 1 }}
      />

      {/* Fine noise overlay */}
      <div
        className="absolute inset-0 opacity-[0.03] pointer-events-none"
        style={{
          backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.65\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\'/%3E%3C/svg%3E")',
          backgroundSize: '200px',
        }}
      />

      {/* Brand kicker */}
      <motion.div
        className="absolute top-10 left-1/2 -translate-x-1/2 flex items-center gap-2 px-4 py-1.5 rounded-full border border-gold-500/25 bg-burgundy-950/60"
        initial={{ opacity: 0, y: -16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.6 }}
      >
        <Sparkles className="w-3.5 h-3.5 text-gold-400" />
        <span className="text-[11px] font-mono uppercase tracking-widest text-gold-400">
          SYNTHETIC USER LAB
        </span>
      </motion.div>

      {/* Robot */}
      <motion.div
        className="relative"
        style={{ width: 440, height: 480 }}
        initial={{ opacity: 0, scale: 0.6, y: 40 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ type: 'spring', stiffness: 120, damping: 18, delay: 0.3 }}
      >
        <Robot3D waving={waving} happy={happy} />

        {/* Speech bubble */}
        <AnimatePresence mode="wait">
          {(phase === 'msg1' || phase === 'msg2') && (
            <motion.div
              key={phase}
              className="absolute -top-12 left-1/2 -translate-x-1/2 w-80 z-10"
              initial={{ opacity: 0, scale: 0.85, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: -8 }}
              transition={{ type: 'spring', stiffness: 200, damping: 20 }}
            >
              <div
                onClick={() => setPhase((p) => (p === 'msg1' ? 'msg2' : 'msg1'))}
                className="relative bg-ivory-50 text-espresso-950 rounded-2xl rounded-bl-sm px-6 py-4 shadow-luxury text-center border border-gold-500/30 cursor-pointer hover:border-gold-400 transition-colors"
                title="Click to toggle greeting"
              >
                <p className="font-serif text-sm font-semibold text-espresso-900 leading-snug">
                  {phase === 'msg1' ? MESSAGES[0].text : MESSAGES[1].text}
                </p>
                {/* Tail */}
                <div className="absolute -bottom-2 left-14 w-4 h-4 bg-ivory-50 rotate-45 border-r border-b border-gold-500/30" />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* CTA button */}
      <AnimatePresence>
        {phase === 'cta' && (
          <motion.div
            className="mt-8 flex flex-col items-center gap-4"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ type: 'spring', stiffness: 160, damping: 20 }}
          >
            <motion.button
              onClick={handleEnter}
              className="relative px-10 py-4 rounded-full text-espresso-950 font-sans font-semibold text-sm uppercase tracking-widest flex items-center gap-3 overflow-hidden cursor-pointer"
              style={{ background: 'linear-gradient(135deg, #d4a84c, #c9a84c, #e8c56a)' }}
              whileHover={{ scale: 1.04, boxShadow: '0 20px 60px rgba(201,168,76,0.4)' }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 300, damping: 20 }}
            >
              {/* Shimmer overlay */}
              <motion.div
                className="absolute inset-0 opacity-0"
                style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.4), transparent)' }}
                animate={{ x: ['-100%', '200%'], opacity: [0, 1, 0] }}
                transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut', repeatDelay: 1 }}
              />
              <span className="relative">LET&apos;S EXPLORE</span>
              <ArrowRight className="relative w-4 h-4" />
            </motion.button>

            <motion.p
              className="text-[11px] font-mono text-ivory-300/50 tracking-widest uppercase"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.4 }}
            >
              Enter the Research Laboratory
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Skip button (subtle) */}
      <motion.button
        className="absolute bottom-8 right-8 text-[11px] font-mono text-ivory-300/30 hover:text-ivory-300/60 transition-colors cursor-pointer"
        onClick={handleEnter}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 2 }}
      >
        Skip intro →
      </motion.button>
    </motion.div>
  );
};
