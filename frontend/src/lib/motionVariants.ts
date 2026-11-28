/**
 * Synthetic User Lab — Motion Design System
 * Centralised Framer Motion variants & easing curves
 */

import type { Variants } from 'framer-motion';

// ─── Easing curves ────────────────────────────────────────────────────────────
export const ease = {
  luxury: [0.22, 1, 0.36, 1] as const,
  cinematic: [0.76, 0, 0.24, 1] as const,
  soft: [0.4, 0, 0.2, 1] as const,
  spring: { type: 'spring', stiffness: 180, damping: 28 } as const,
  gentleSpring: { type: 'spring', stiffness: 80, damping: 20 } as const,
};

// ─── Fade in up ───────────────────────────────────────────────────────────────
export const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 32 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.75, ease: ease.luxury },
  },
};

// ─── Fade in ─────────────────────────────────────────────────────────────────
export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.6, ease: ease.soft },
  },
};

// ─── Slide in from left ───────────────────────────────────────────────────────
export const slideInLeft: Variants = {
  hidden: { opacity: 0, x: -48 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.8, ease: ease.luxury },
  },
};

// ─── Slide in from right ──────────────────────────────────────────────────────
export const slideInRight: Variants = {
  hidden: { opacity: 0, x: 48 },
  visible: {
    opacity: 1,
    x: 0,
    transition: { duration: 0.8, ease: ease.luxury },
  },
};

// ─── Scale in ─────────────────────────────────────────────────────────────────
export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.88 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.65, ease: ease.luxury },
  },
};

// ─── Stagger container ───────────────────────────────────────────────────────
export const staggerContainer: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.05,
    },
  },
};

// ─── Stagger container (slow) ────────────────────────────────────────────────
export const staggerContainerSlow: Variants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.1,
    },
  },
};

// ─── Hero title word-by-word ─────────────────────────────────────────────────
export const heroWord: Variants = {
  hidden: { opacity: 0, y: 24, filter: 'blur(8px)' },
  visible: {
    opacity: 1,
    y: 0,
    filter: 'blur(0px)',
    transition: { duration: 0.7, ease: ease.luxury },
  },
};

// ─── Cinematic mask reveal ───────────────────────────────────────────────────
export const maskReveal: Variants = {
  hidden: { clipPath: 'inset(0 100% 0 0)' },
  visible: {
    clipPath: 'inset(0 0% 0 0)',
    transition: { duration: 1.1, ease: ease.cinematic },
  },
};

// ─── Card hover lift ─────────────────────────────────────────────────────────
export const cardHover = {
  rest: { y: 0, boxShadow: '0 4px 24px rgba(0,0,0,0.12)', scale: 1 },
  hover: {
    y: -6,
    boxShadow: '0 20px 60px rgba(0,0,0,0.25)',
    scale: 1.01,
    transition: { duration: 0.3, ease: ease.soft },
  },
};

// ─── Button press ────────────────────────────────────────────────────────────
export const buttonTap = { scale: 0.97, transition: { duration: 0.1 } };

// ─── Page transition (for internal pages) ────────────────────────────────────
export const pageTransition: Variants = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.45, ease: ease.luxury },
  },
  exit: {
    opacity: 0,
    y: -12,
    transition: { duration: 0.25, ease: ease.soft },
  },
};

// ─── Number counter (keyframe) ───────────────────────────────────────────────
export const counterReveal: Variants = {
  hidden: { opacity: 0, scale: 0.5 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { type: 'spring', stiffness: 200, damping: 20, delay: 0.1 },
  },
};

// ─── Loading skeleton pulse ──────────────────────────────────────────────────
export const skeletonPulse = {
  animate: {
    backgroundPosition: ['200% center', '-200% center'],
    transition: { repeat: Infinity, duration: 2, ease: 'linear' },
  },
};

// ─── Floating idle animation ─────────────────────────────────────────────────
export const floatIdle = {
  animate: {
    y: [0, -12, 0],
    rotate: [0, 1.5, 0, -1.5, 0],
    transition: {
      y: { repeat: Infinity, duration: 4, ease: 'easeInOut' },
      rotate: { repeat: Infinity, duration: 6, ease: 'easeInOut' },
    },
  },
};

// ─── Ambient glow pulse ──────────────────────────────────────────────────────
export const glowPulse: Variants = {
  animate: {
    opacity: [0.3, 0.7, 0.3],
    scale: [1, 1.08, 1],
    transition: { repeat: Infinity, duration: 3.5, ease: 'easeInOut' },
  },
};
