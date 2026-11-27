import React from 'react';
import { motion } from 'framer-motion';

interface PersonaVisualProps {
  id: 'P1' | 'P2' | 'P3' | 'P4' | string;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

export const PersonaVisual: React.FC<PersonaVisualProps> = ({ id, className = '', size = 'md' }) => {
  const dim = size === 'sm' ? 80 : size === 'lg' ? 180 : 120;

  // Custom visual personalities per persona
  // P1: Exploratory novice with curious eyes and scanner beam
  // P2: Senior user with magnifying glass / focus spectacles & calm breathing
  // P3: Impatient user with rapid clockwork / speed lines & high energy
  // P4: Non-native speaker with linguistic translation floating glyphs & dictionary lens

  if (id === 'P1') {
    return (
      <div className={`relative flex items-center justify-center ${className}`} style={{ width: dim, height: dim }}>
        {/* Ambient Halo */}
        <motion.div
          className="absolute inset-0 rounded-full bg-gold-500/10"
          animate={{ scale: [1, 1.15, 1], opacity: [0.3, 0.6, 0.3] }}
          transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
        />
        <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_8px_16px_rgba(201,168,76,0.25)]">
          {/* Subtle Scanning Radar Cone */}
          <motion.path
            d="M 50 45 L 20 85 L 80 85 Z"
            fill="url(#p1-radar)"
            opacity="0.35"
            animate={{ rotate: [-20, 20, -20], originX: '50px', originY: '45px' }}
            transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut' }}
          />
          {/* Persona Head / Body */}
          <circle cx="50" cy="40" r="22" fill="#1f1412" stroke="#d4af37" strokeWidth="2" />
          <path d="M 28 82 C 28 64, 72 64, 72 82 Z" fill="#2d171a" stroke="#d4af37" strokeWidth="1.5" />
          
          {/* Inquisitive Eyes */}
          <motion.circle
            cx="43"
            cy="38"
            r="3.5"
            fill="#f7f3ea"
            animate={{ cx: [43, 45, 41, 43], cy: [38, 36, 38, 38] }}
            transition={{ repeat: Infinity, duration: 3.5, ease: 'easeInOut' }}
          />
          <motion.circle
            cx="57"
            cy="38"
            r="3.5"
            fill="#f7f3ea"
            animate={{ cx: [57, 59, 55, 57], cy: [38, 36, 38, 38] }}
            transition={{ repeat: Infinity, duration: 3.5, ease: 'easeInOut' }}
          />
          <circle cx="43" cy="38" r="1.5" fill="#0d0807" />
          <circle cx="57" cy="38" r="1.5" fill="#0d0807" />

          {/* Wonder / Discovery Reticle */}
          <motion.circle
            cx="50"
            cy="40"
            r="28"
            fill="none"
            stroke="#e6ca65"
            strokeWidth="1"
            strokeDasharray="4 6"
            animate={{ rotate: 360 }}
            transition={{ repeat: Infinity, duration: 16, ease: 'linear' }}
          />

          <defs>
            <linearGradient id="p1-radar" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#d4af37" stopOpacity="0.8" />
              <stop offset="100%" stopColor="#d4af37" stopOpacity="0" />
            </linearGradient>
          </defs>
        </svg>
      </div>
    );
  }

  if (id === 'P2') {
    return (
      <div className={`relative flex items-center justify-center ${className}`} style={{ width: dim, height: dim }}>
        {/* Soft Warm Halo */}
        <motion.div
          className="absolute inset-0 rounded-full bg-champagne-500/15"
          animate={{ scale: [1, 1.08, 1], opacity: [0.2, 0.5, 0.2] }}
          transition={{ repeat: Infinity, duration: 4.5, ease: 'easeInOut' }}
        />
        <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_8px_16px_rgba(217,167,78,0.2)]">
          {/* Gentle Breathing Aura */}
          <circle cx="50" cy="42" r="22" fill="#1a1215" stroke="#cbb291" strokeWidth="2" />
          <path d="M 26 84 C 26 66, 74 66, 74 84 Z" fill="#24141d" stroke="#cbb291" strokeWidth="1.5" />

          {/* Reading Spectacles */}
          <circle cx="42" cy="42" r="7" fill="none" stroke="#e8d5be" strokeWidth="1.8" />
          <circle cx="58" cy="42" r="7" fill="none" stroke="#e8d5be" strokeWidth="1.8" />
          <line x1="49" y1="42" x2="51" y2="42" stroke="#e8d5be" strokeWidth="2" />

          {/* Eyes behind lenses blinking slowly */}
          <motion.line
            x1="39"
            y1="42"
            x2="45"
            y2="42"
            stroke="#f9f6f0"
            strokeWidth="2"
            strokeLinecap="round"
            animate={{ scaleY: [1, 0.1, 1] }}
            transition={{ repeat: Infinity, duration: 4, times: [0, 0.05, 0.1] }}
          />
          <motion.line
            x1="55"
            y1="42"
            x2="61"
            y2="42"
            stroke="#f9f6f0"
            strokeWidth="2"
            strokeLinecap="round"
            animate={{ scaleY: [1, 0.1, 1] }}
            transition={{ repeat: Infinity, duration: 4, times: [0, 0.05, 0.1] }}
          />

          {/* Magnifying Inspection Glass */}
          <motion.g
            animate={{ x: [-4, 6, -4], y: [-2, 3, -2], rotate: [-5, 8, -5] }}
            transition={{ repeat: Infinity, duration: 5, ease: 'easeInOut' }}
          >
            <circle cx="70" cy="34" r="10" fill="#d4af37" fillOpacity="0.15" stroke="#e6ca65" strokeWidth="1.5" />
            <line x1="77" y1="41" x2="86" y2="50" stroke="#e6ca65" strokeWidth="2.5" strokeLinecap="round" />
          </motion.g>
        </svg>
      </div>
    );
  }

  if (id === 'P3') {
    return (
      <div className={`relative flex items-center justify-center ${className}`} style={{ width: dim, height: dim }}>
        {/* High-speed Wine/Burgundy Pulse */}
        <motion.div
          className="absolute inset-0 rounded-full bg-wine-600/20"
          animate={{ scale: [1, 1.25, 1], opacity: [0.4, 0.8, 0.4] }}
          transition={{ repeat: Infinity, duration: 1.4, ease: 'easeInOut' }}
        />
        <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_8px_16px_rgba(180,40,70,0.3)]">
          {/* Speed dashes */}
          <motion.line
            x1="12" y1="35" x2="24" y2="35"
            stroke="#e05260" strokeWidth="2" strokeLinecap="round"
            animate={{ x2: [24, 18, 24], opacity: [0.4, 1, 0.4] }}
            transition={{ repeat: Infinity, duration: 0.8 }}
          />
          <motion.line
            x1="8" y1="45" x2="20" y2="45"
            stroke="#e05260" strokeWidth="2" strokeLinecap="round"
            animate={{ x2: [20, 14, 20], opacity: [0.6, 1, 0.6] }}
            transition={{ repeat: Infinity, duration: 0.6, delay: 0.2 }}
          />

          {/* Persona Head */}
          <circle cx="50" cy="40" r="22" fill="#240c12" stroke="#e05260" strokeWidth="2" />
          <path d="M 26 84 C 26 66, 74 66, 74 84 Z" fill="#3b0f19" stroke="#e05260" strokeWidth="1.5" />

          {/* Focused Sharp Eyes */}
          <polygon points="40,36 47,38 40,40" fill="#fdf2f4" />
          <polygon points="60,36 53,38 60,40" fill="#fdf2f4" />

          {/* Ticking Patience Clockwork Gauge */}
          <circle cx="76" cy="24" r="12" fill="#1f090e" stroke="#e05260" strokeWidth="1.5" />
          <motion.line
            x1="76" y1="24" x2="76" y2="16"
            stroke="#f5a3ab" strokeWidth="2" strokeLinecap="round"
            animate={{ rotate: 360, originX: '76px', originY: '24px' }}
            transition={{ repeat: Infinity, duration: 1.8, ease: 'linear' }}
          />
        </svg>
      </div>
    );
  }

  // P4: Non-Native English Speaker
  return (
    <div className={`relative flex items-center justify-center ${className}`} style={{ width: dim, height: dim }}>
      <motion.div
        className="absolute inset-0 rounded-full bg-champagne-500/15"
        animate={{ scale: [1, 1.12, 1], opacity: [0.3, 0.6, 0.3] }}
        transition={{ repeat: Infinity, duration: 3.2, ease: 'easeInOut' }}
      />
      <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-[0_8px_16px_rgba(217,167,78,0.25)]">
        {/* Floating linguistic / translation symbols */}
        <motion.text
          x="18" y="26" fill="#d4af37" fontSize="11" fontFamily="serif"
          animate={{ y: [26, 22, 26], opacity: [0.5, 1, 0.5] }}
          transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
        >
          文
        </motion.text>
        <motion.text
          x="75" y="28" fill="#e8c56a" fontSize="11" fontFamily="sans-serif"
          animate={{ y: [28, 24, 28], opacity: [0.5, 1, 0.5] }}
          transition={{ repeat: Infinity, duration: 3.4, ease: 'easeInOut', delay: 0.5 }}
        >
          Aa
        </motion.text>

        {/* Persona Head */}
        <circle cx="50" cy="42" r="22" fill="#181419" stroke="#d4af37" strokeWidth="2" />
        <path d="M 26 84 C 26 66, 74 66, 74 84 Z" fill="#291a27" stroke="#d4af37" strokeWidth="1.5" />

        {/* Thoughtful Scanning Gaze */}
        <circle cx="43" cy="40" r="3" fill="#fdfbf7" />
        <circle cx="57" cy="40" r="3" fill="#fdfbf7" />
        <motion.circle
          cx="44" cy="40" r="1.5" fill="#120c11"
          animate={{ cx: [43, 45, 43] }}
          transition={{ repeat: Infinity, duration: 2.5 }}
        />
        <motion.circle
          cx="58" cy="40" r="1.5" fill="#120c11"
          animate={{ cx: [57, 59, 57] }}
          transition={{ repeat: Infinity, duration: 2.5 }}
        />

        {/* Dictionary Reticle Ring */}
        <motion.circle
          cx="50" cy="42" r="27"
          fill="none" stroke="#d4af37" strokeWidth="1" strokeDasharray="3 5"
          animate={{ rotate: -360 }}
          transition={{ repeat: Infinity, duration: 20, ease: 'linear' }}
        />
      </svg>
    </div>
  );
};
