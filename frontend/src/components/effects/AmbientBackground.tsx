/**
 * AmbientBackground — moving gradient orbs + subtle grain texture.
 * Drop inside any section with `position: relative` and `overflow: hidden`.
 */
import React from 'react';
import { motion } from 'framer-motion';

interface AmbientBackgroundProps {
  variant?: 'dark' | 'ivory';
  intensity?: 'low' | 'medium';
}

export const AmbientBackground: React.FC<AmbientBackgroundProps> = ({
  variant = 'dark',
  intensity = 'medium',
}) => {
  const orbs =
    variant === 'dark'
      ? [
          { cx: '20%', cy: '30%', color: 'rgba(90,15,35,0.4)', size: 500, duration: 12 },
          { cx: '75%', cy: '60%', color: 'rgba(60,10,20,0.3)', size: 400, duration: 15 },
          { cx: '50%', cy: '80%', color: 'rgba(201,168,76,0.07)', size: 350, duration: 10 },
        ]
      : [
          { cx: '25%', cy: '40%', color: 'rgba(120,40,60,0.07)', size: 400, duration: 11 },
          { cx: '70%', cy: '30%', color: 'rgba(201,168,76,0.06)', size: 350, duration: 13 },
        ];

  const opacity = intensity === 'low' ? 0.5 : 1;

  return (
    <div className="absolute inset-0 pointer-events-none overflow-hidden" style={{ opacity }}>
      {orbs.map((orb, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full"
          style={{
            left: orb.cx,
            top: orb.cy,
            width: orb.size,
            height: orb.size,
            background: `radial-gradient(circle at center, ${orb.color} 0%, transparent 70%)`,
            transform: 'translate(-50%, -50%)',
            filter: 'blur(60px)',
          }}
          animate={{
            x: [0, 30, -20, 0],
            y: [0, -20, 25, 0],
            scale: [1, 1.12, 0.95, 1],
          }}
          transition={{
            duration: orb.duration,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: i * 1.5,
          }}
        />
      ))}

      {/* Fine grain overlay */}
      <div
        className="absolute inset-0 opacity-[0.025]"
        style={{
          backgroundImage:
            'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.65\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\'/%3E%3C/svg%3E")',
          backgroundSize: '200px',
        }}
      />
    </div>
  );
};
