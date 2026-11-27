import React from 'react';

interface BrandLogoProps {
  variant?: 'light' | 'dark' | 'gold';
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  className?: string;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  variant = 'light',
  size = 'md',
  showTagline = false,
  className = '',
}) => {
  const iconSizes = {
    sm: 'w-7 h-7 text-xs',
    md: 'w-9 h-9 text-sm',
    lg: 'w-12 h-12 text-base',
  }[size];

  const titleSizes = {
    sm: 'text-xs tracking-wider',
    md: 'text-sm tracking-wider',
    lg: 'text-base tracking-widest',
  }[size];

  return (
    <div className={`flex items-center gap-3 select-none ${className}`}>
      {/* Luxury Monogram Glyphic Icon */}
      <div
        className={`${iconSizes} rounded-lg bg-gradient-to-br from-burgundy-900 via-espresso-900 to-burgundy-800 border border-gold-500/40 flex items-center justify-center relative shadow-luxury shadow-burgundy-950/60 overflow-hidden group shrink-0`}
      >
        {/* Subtle antique gold reticle */}
        <svg
          viewBox="0 0 32 32"
          className="w-full h-full p-1.5 transition-transform duration-500 group-hover:scale-105"
        >
          {/* Subtle outer geometric ring */}
          <circle
            cx="16"
            cy="16"
            r="12"
            fill="none"
            stroke="#C5A880"
            strokeWidth="0.75"
            strokeDasharray="1.5 2.5"
            className="opacity-70"
          />
          {/* SUL Axis */}
          <line x1="16" y1="4" x2="16" y2="28" stroke="#C5A880" strokeWidth="0.8" opacity="0.4" />
          <line x1="4" y1="16" x2="28" y2="16" stroke="#C5A880" strokeWidth="0.8" opacity="0.4" />
          {/* Core Lens */}
          <circle cx="16" cy="16" r="5" fill="none" stroke="#E2CE9F" strokeWidth="1.2" />
          <circle cx="16" cy="16" r="2" fill="#C5A880" />
        </svg>
      </div>

      <div>
        <div className="flex items-center gap-1.5">
          <span
            className={`font-serif uppercase font-semibold ${
              variant === 'dark' ? 'text-espresso-950' : 'text-ivory-50'
            } ${titleSizes}`}
          >
            Synthetic User Lab
          </span>
          <span className="text-[9px] font-mono uppercase px-1.5 py-0.5 rounded border border-gold-500/30 text-gold-400 bg-gold-500/10">
            Research
          </span>
        </div>
        {showTagline && (
          <p
            className={`text-[10px] font-sans tracking-wide mt-0.5 ${
              variant === 'dark' ? 'text-charcoal-700' : 'text-ivory-300/80'
            }`}
          >
            Understand Users. Simulate Experiences. Improve Interfaces.
          </p>
        )}
      </div>
    </div>
  );
};
