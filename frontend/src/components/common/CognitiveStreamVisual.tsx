import React from 'react';
import { motion } from 'framer-motion';

export const CognitiveStreamVisual: React.FC<{ className?: string }> = ({ className = '' }) => {
  return (
    <div className={`relative w-full h-44 rounded-2xl overflow-hidden border border-[#543D34] bg-[#34231F] backdrop-blur-xl ${className}`}>
      {/* Background Grid Pattern */}
      <div
        className="absolute inset-0 opacity-[0.08]"
        style={{
          backgroundImage:
            'linear-gradient(to right, #D6B477 1px, transparent 1px), linear-gradient(to bottom, #D6B477 1px, transparent 1px)',
          backgroundSize: '24px 24px',
        }}
      />

      <svg className="w-full h-full" viewBox="0 0 600 160" preserveAspectRatio="none">
        <defs>
          <linearGradient id="stream-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#713B48" stopOpacity="0.3" />
            <stop offset="50%" stopColor="#D6B477" stopOpacity="0.8" />
            <stop offset="100%" stopColor="#C6B8AA" stopOpacity="0.9" />
          </linearGradient>
          <filter id="glow-filter" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Dynamic Curved Neural Pathways */}
        <path
          d="M 20 80 Q 150 20, 300 80 T 580 80"
          fill="none"
          stroke="url(#stream-grad)"
          strokeWidth="2.5"
          filter="url(#glow-filter)"
        />
        <path
          d="M 20 100 Q 180 140, 320 80 T 580 90"
          fill="none"
          stroke="rgba(214,180,119,0.3)"
          strokeWidth="1.5"
          strokeDasharray="4 6"
        />

        {/* Animated Packets Moving Along Path */}
        {[0, 1, 2, 3].map((idx) => (
          <motion.circle
            key={idx}
            r="4"
            fill="#D6B477"
            filter="url(#glow-filter)"
            animate={{
              cx: [20, 150, 300, 450, 580],
              cy: [80, 40, 80, 60, 80],
              opacity: [0, 1, 1, 1, 0],
            }}
            transition={{
              repeat: Infinity,
              duration: 3.5,
              ease: 'easeInOut',
              delay: idx * 0.9,
            }}
          />
        ))}

        {/* Neural Decision Clusters */}
        {[
          { x: 80, y: 70, label: 'DOM Perception', color: '#D6B477' },
          { x: 230, y: 55, label: 'Working Memory', color: '#713B48' },
          { x: 380, y: 75, label: 'Gemini Policy', color: '#D6B477' },
          { x: 520, y: 80, label: 'Browser Action', color: '#C6B8AA' },
        ].map((node, i) => (
          <g key={i}>
            <circle cx={node.x} cy={node.y} r="10" fill="#211511" stroke={node.color} strokeWidth="2" />
            <motion.circle
              cx={node.x}
              cy={node.y}
              r="15"
              fill="none"
              stroke={node.color}
              strokeWidth="1"
              animate={{ scale: [1, 1.4, 1], opacity: [0.6, 0.1, 0.6] }}
              transition={{ repeat: Infinity, duration: 2.2, delay: i * 0.4 }}
            />
            <circle cx={node.x} cy={node.y} r="4" fill={node.color} />
            <text
              x={node.x}
              y={node.y + 24}
              textAnchor="middle"
              fill="#F5EBDD"
              fontSize="9"
              fontFamily="monospace"
              opacity="0.8"
            >
              {node.label}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
};
