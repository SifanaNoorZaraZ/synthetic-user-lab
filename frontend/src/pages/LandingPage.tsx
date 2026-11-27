import React, { useState, useRef } from 'react';
import {
  ArrowRight, Sparkles, Compass, Hourglass, Languages, Eye,
  Brain, Sliders, CheckCircle2, ShieldAlert, Terminal, Activity,
  Layers, Globe, Database, Cpu, FileCheck, ChevronRight, Menu, X,
  Share2, Lock, ShieldCheck
} from 'lucide-react';
import {
  motion, useScroll, useTransform, AnimatePresence,
  useInView,
} from 'framer-motion';
import { useLab } from '../context/LabContext';
import { BrandLogo } from '../components/common/BrandLogo';
import { AmbientBackground } from '../components/effects/AmbientBackground';
import { Robot3D } from '../components/robot/Robot3D';
import { PersonaVisual } from '../components/common/PersonaVisual';
import {
  staggerContainer, staggerContainerSlow, fadeInUp, fadeIn,
  slideInLeft, slideInRight, scaleIn, heroWord, maskReveal,
  cardHover, buttonTap, counterReveal, floatIdle, glowPulse,
} from '../lib/motionVariants';

// ─── Utility: scroll-triggered section wrapper ────────────────────────────────
function ScrollSection({
  children,
  className,
  id,
  style,
}: {
  children: React.ReactNode;
  className?: string;
  id?: string;
  style?: React.CSSProperties;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, amount: 0.12 });
  return (
    <motion.div
      ref={ref}
      id={id}
      className={className}
      style={style}
      variants={staggerContainer}
      initial="hidden"
      animate={isInView ? 'visible' : 'hidden'}
    >
      {children}
    </motion.div>
  );
}

// ─── Animated counter ─────────────────────────────────────────────────────────
function AnimatedStat({ label, value, suffix = '' }: { label: string; value: string; suffix?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true });
  return (
    <motion.div ref={ref} variants={counterReveal} className="text-center sm:text-left">
      <motion.span
        className="font-serif text-3xl font-bold text-burgundy-900 block"
        initial={{ scale: 0.5, opacity: 0 }}
        animate={isInView ? { scale: 1, opacity: 1 } : {}}
        transition={{ type: 'spring', stiffness: 200, damping: 20, delay: 0.1 }}
      >
        {value}
        {suffix}
      </motion.span>
      <span className="text-xs text-charcoal-600 uppercase tracking-wider">{label}</span>
    </motion.div>
  );
}

// ─── Main Page ────────────────────────────────────────────────────────────────
export const LandingPage: React.FC = () => {
  const { enterPlatform, status, results, openShareModal, isOwner, setActivePage } = useLab();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [robotWaving, setRobotWaving] = useState(false);
  const heroRef = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ['start start', 'end start'] });
  const heroY = useTransform(scrollYProgress, [0, 1], ['0%', '25%']);
  const heroOpacity = useTransform(scrollYProgress, [0, 0.6], [1, 0]);

  const scrollTo = (id: string) => {
    setMobileMenuOpen(false);
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
  };

  const workflowSteps = [
    { num: '01', title: 'Define User Personas', desc: 'Formulate diverse demographic profiles with distinct goals, digital proficiency levels, and behavioral predispositions.' },
    { num: '02', title: 'Apply Human Constraints', desc: 'Inject real biological cognitive boundaries: patience budget countdowns, bounded working memory stacks, and restricted visual scanning fields.' },
    { num: '03', title: 'Execute Autonomous Experiments', desc: 'Orchestrate headless browser navigation via Playwright driven by Gemini 2.5 Flash-Lite decision reasoning.' },
    { num: '04', title: 'Detect Usability Issues', desc: 'Extract DOM nodes and audit programmatic compliance against WCAG 2.1 accessibility criteria, broken labels, and form friction.' },
    { num: '05', title: 'Evaluate & Compare Results', desc: 'Compute objective precision, recall, and action sequence similarity across experimental conditions E1, E2, and E3.' },
  ];

  const personas = [
    { id: 'P1', name: 'First-Time User', age: 22, exp: 'Beginner', behavior: 'Explores cautiously, reads all field hints, sensitive to ambiguous buttons.', icon: Compass, tag: 'Exploratory Novice' },
    { id: 'P2', name: 'Elderly User', age: 65, exp: 'Low Digital', behavior: 'Prefers simple, single-column paths, strictly depends on explicit form labels.', icon: Eye, tag: 'Accessibility Dependent' },
    { id: 'P3', name: 'Impatient User', age: 28, exp: 'Average', behavior: 'Wants instant outcomes, low step patience budget, rapidly abandons sluggish flows.', icon: Hourglass, tag: 'Time-Constrained Optimizer' },
    { id: 'P4', name: 'Non-Native Speaker', age: 25, exp: 'Average', behavior: 'Struggles with regional idioms and dense copy, relies heavily on clear visual icons.', icon: Languages, tag: 'Linguistic Caution' },
  ];

  const techStack = [
    { name: 'Python 3.11+ / FastAPI', role: 'High-performance asynchronous API backend & experiment orchestrator' },
    { name: 'Playwright Automation', role: 'Headless Chromium controller for authentic browser interaction' },
    { name: 'Google Gemini 2.5 Flash-Lite', role: 'Cognitive decision core evaluating DOM state & selecting next actions' },
    { name: 'React 18 / TypeScript / Vite', role: 'Luxury editorial interface & real-time telemetry visualizer' },
    { name: 'Tailwind CSS & Recharts', role: 'Custom luxury typography system & comparative analytics charts' },
    { name: 'Framer Motion / Three.js', role: 'Premium cinematic animation system & 3D interactive robot mascot' },
  ];

  // Respect prefers-reduced-motion
  const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  return (
    <div className="min-h-screen bg-espresso-950 text-ivory-100 font-sans selection:bg-gold-500/25 selection:text-gold-200">

      {/* ================================================================
          SECTION A: NAVBAR
      ================================================================ */}
      <motion.header
        className="sticky top-0 z-50 border-b border-gold-500/15"
        initial={{ y: -80, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        style={{ backdropFilter: 'blur(20px)', background: 'rgba(15,10,8,0.85)' }}
      >
        <div className="max-w-7xl mx-auto px-6 sm:px-8 h-20 flex items-center justify-between">
          <BrandLogo size="md" variant="light" />

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-8 text-xs uppercase tracking-widest text-ivory-200/80 font-sans">
            {[
              { label: 'Home', id: 'hero' },
              { label: 'About', id: 'about' },
              { label: 'Research', id: 'methodology' },
              { label: 'Technology', id: 'technology' },
            ].map(({ label, id }) => (
              <motion.button
                key={id}
                onClick={() => scrollTo(id)}
                className="relative cursor-pointer hover:text-gold-400 transition-colors group"
                whileHover={{ y: -1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
              >
                {label}
                <motion.span
                  className="absolute -bottom-1 left-0 h-px bg-gold-400"
                  initial={{ width: 0 }}
                  whileHover={{ width: '100%' }}
                  transition={{ duration: 0.25 }}
                />
              </motion.button>
            ))}
          </nav>

          {/* Desktop CTA */}
          <div className="hidden md:flex items-center gap-3">
            <motion.div
              className="flex items-center gap-2 text-[11px] font-mono text-ivory-300/70 border border-gold-500/20 px-2.5 py-1 rounded-full bg-burgundy-950/40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
            >
              <motion.span
                className={`w-2 h-2 rounded-full ${status.online ? 'bg-emerald-400' : 'bg-rose-400'}`}
                animate={status.online ? { boxShadow: ['0 0 0px #34d399', '0 0 10px #34d399', '0 0 0px #34d399'] } : {}}
                transition={{ repeat: Infinity, duration: 2 }}
              />
              <span>{status.online ? 'Backend Live' : 'API Offline'}</span>
            </motion.div>

            {/* Share Platform Button */}
            <motion.button
              onClick={openShareModal}
              className="px-3.5 py-2 rounded-full border border-champagne-500/30 hover:border-champagne-400 bg-champagne-500/10 hover:bg-champagne-500/20 text-champagne-300 text-xs font-medium flex items-center gap-1.5 cursor-pointer transition-all"
              whileHover={{ scale: 1.02 }}
              whileTap={buttonTap}
              title="Share Platform"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share</span>
            </motion.button>

            {/* Owner Security Button */}
            <motion.button
              onClick={() => {
                if (isOwner) {
                  setActivePage('admin');
                  enterPlatform('admin');
                } else {
                  setActivePage('login');
                  enterPlatform('login');
                }
              }}
              className="p-2 rounded-full border border-gold-500/20 hover:border-gold-500/40 bg-espresso-900/40 text-ivory-300 hover:text-gold-300 cursor-pointer transition-all"
              title={isOwner ? "Owner Administrative Dashboard" : "Owner Authentication Portal"}
              whileHover={{ scale: 1.05 }}
              whileTap={buttonTap}
            >
              {isOwner ? <ShieldCheck className="w-4 h-4 text-emerald-400" /> : <Lock className="w-4 h-4 text-gold-400/80" />}
            </motion.button>

            <motion.button
              onClick={() => enterPlatform('overview')}
              className="px-5 py-2.5 rounded-full bg-gradient-to-r from-gold-500 to-gold-600 text-espresso-950 text-xs font-semibold uppercase tracking-wider shadow-luxury flex items-center gap-2 cursor-pointer group"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.7, duration: 0.5 }}
              whileHover={{ scale: 1.03, boxShadow: '0 12px 40px rgba(201,168,76,0.4)' }}
              whileTap={buttonTap}
            >
              <span>Explore Platform</span>
              <motion.div animate={{ x: [0, 3, 0] }} transition={{ repeat: Infinity, duration: 1.6, ease: 'easeInOut' }}>
                <ArrowRight className="w-3.5 h-3.5" />
              </motion.div>
            </motion.button>
          </div>

          {/* Mobile toggle */}
          <motion.button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="md:hidden text-ivory-200 p-2 rounded-lg border border-gold-500/20 cursor-pointer"
            whileTap={buttonTap}
          >
            <AnimatePresence mode="wait">
              <motion.div
                key={mobileMenuOpen ? 'x' : 'menu'}
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 90, opacity: 0 }}
                transition={{ duration: 0.2 }}
              >
                {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </motion.div>
            </AnimatePresence>
          </motion.button>
        </div>

        {/* Mobile dropdown */}
        <AnimatePresence>
          {mobileMenuOpen && (
            <motion.div
              className="md:hidden bg-burgundy-950 border-b border-gold-500/20 px-6 py-6 space-y-4 text-sm font-serif"
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              {['hero', 'about', 'methodology', 'technology'].map((id) => (
                <motion.button
                  key={id}
                  onClick={() => scrollTo(id)}
                  className="block w-full text-left py-2 border-b border-burgundy-800 text-ivory-100 capitalize"
                  whileTap={buttonTap}
                >
                  {id === 'hero' ? 'Home' : id === 'methodology' ? 'Research & Methodology' : id.charAt(0).toUpperCase() + id.slice(1)}
                </motion.button>
              ))}
              <motion.button
                onClick={() => enterPlatform('overview')}
                className="w-full mt-4 py-3 rounded-full bg-gold-500 text-espresso-950 font-sans font-semibold text-xs uppercase tracking-wider text-center cursor-pointer"
                whileTap={buttonTap}
              >
                Explore the Laboratory →
              </motion.button>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      {/* ================================================================
          SECTION B: HERO (Cinematic, staggered, with 3D Robot)
      ================================================================ */}
      <section
        id="hero"
        ref={heroRef}
        className="relative min-h-screen pt-20 pb-20 overflow-hidden bg-gradient-to-b from-burgundy-950 via-espresso-950 to-espresso-900 border-b border-gold-500/20 flex items-center"
      >
        <AmbientBackground variant="dark" />

        <motion.div className="max-w-7xl mx-auto px-6 sm:px-8 relative z-10 w-full" style={{ y: prefersReducedMotion ? 0 : heroY, opacity: heroOpacity }}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            {/* Left: Text */}
            <motion.div
              className="text-left"
              variants={staggerContainerSlow}
              initial="hidden"
              animate="visible"
            >
              {/* Kicker badge */}
              <motion.div
                variants={fadeInUp}
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-gold-500/30 bg-burgundy-900/40 text-gold-400 text-xs font-mono tracking-widest uppercase mb-8 shadow-sm"
              >
                <motion.div
                  animate={{ rotate: [0, 20, -20, 0], scale: [1, 1.2, 1] }}
                  transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
                >
                  <Sparkles className="w-3.5 h-3.5" />
                </motion.div>
                Autonomous LLM Usability Testing
              </motion.div>

              {/* Hero headline — word by word */}
              <motion.h1
                className="text-4xl sm:text-5xl md:text-6xl font-serif font-bold text-ivory-50 tracking-tight leading-[1.1] mb-6"
                variants={staggerContainer}
                initial="hidden"
                animate="visible"
              >
                {'Understand the Human'.split(' ').map((word, i) => (
                  <motion.span key={i} variants={heroWord} className="inline-block mr-3">
                    {word}
                  </motion.span>
                ))}
                <br />
                <motion.span
                  variants={maskReveal}
                  className="italic font-normal text-gold-300"
                >
                  Behind Every Click.
                </motion.span>
              </motion.h1>

              <motion.p
                variants={fadeInUp}
                className="text-base sm:text-lg text-ivory-200/80 font-sans font-normal max-w-xl leading-relaxed mb-10"
              >
                An AI-powered research laboratory exploring digital usability through autonomous synthetic users, cognitive constraints and intelligent experimentation.
              </motion.p>

              {/* CTA Group */}
              <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                <motion.button
                  onClick={() => enterPlatform('overview')}
                  className="relative px-8 py-4 rounded-full text-espresso-950 text-xs uppercase tracking-widest font-semibold flex items-center justify-center gap-3 cursor-pointer overflow-hidden group"
                  style={{ background: 'linear-gradient(135deg, #d4a84c, #c9a84c, #e8c56a)' }}
                  whileHover={{ scale: 1.04, boxShadow: '0 20px 60px rgba(201,168,76,0.4)' }}
                  whileTap={buttonTap}
                >
                  {/* Shimmer */}
                  <motion.div
                    className="absolute inset-0"
                    style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.3), transparent)' }}
                    animate={{ x: ['-100%', '200%'] }}
                    transition={{ repeat: Infinity, duration: 2.5, ease: 'easeInOut', repeatDelay: 1.5 }}
                  />
                  <span className="relative">Explore the Laboratory</span>
                  <motion.div
                    className="relative"
                    animate={{ x: [0, 4, 0] }}
                    transition={{ repeat: Infinity, duration: 1.6 }}
                  >
                    <ArrowRight className="w-4 h-4" />
                  </motion.div>
                </motion.button>

                <motion.button
                  onClick={() => scrollTo('methodology')}
                  className="px-8 py-4 rounded-full border border-gold-500/30 hover:border-gold-400 hover:bg-gold-500/5 text-ivory-100 text-xs uppercase tracking-widest font-semibold transition-all cursor-pointer"
                  whileHover={{ scale: 1.02 }}
                  whileTap={buttonTap}
                >
                  Discover Our Research
                </motion.button>

                <motion.button
                  onClick={openShareModal}
                  className="px-6 py-4 rounded-full border border-champagne-500/30 hover:border-champagne-400 bg-champagne-500/10 hover:bg-champagne-500/20 text-champagne-300 text-xs uppercase tracking-widest font-semibold flex items-center gap-2 transition-all cursor-pointer"
                  whileHover={{ scale: 1.02 }}
                  whileTap={buttonTap}
                >
                  <Share2 className="w-3.5 h-3.5" />
                  <span>Share Platform</span>
                </motion.button>
              </motion.div>

              {/* Stats row */}
              <motion.div
                variants={fadeInUp}
                className="mt-12 flex items-center gap-8 pt-8 border-t border-gold-500/15"
              >
                {[
                  { v: results.length || '34+', l: 'Experiment Runs' },
                  { v: '100%', l: 'Defect Recall' },
                  { v: '4', l: 'Synthetic Personas' },
                ].map(({ v, l }) => (
                  <div key={l}>
                    <span className="font-serif text-2xl font-bold text-gold-300 block">{v}</span>
                    <span className="text-[11px] text-ivory-300/60 uppercase tracking-wider">{l}</span>
                  </div>
                ))}
              </motion.div>
            </motion.div>

            {/* Right: 3D Robot */}
            <motion.div
              className="relative flex items-center justify-center"
              initial={{ opacity: 0, scale: 0.7, x: 60 }}
              animate={{ opacity: 1, scale: 1, x: 0 }}
              transition={{ delay: 0.5, duration: 1, ease: [0.22, 1, 0.36, 1] }}
            >
              {/* Glow behind robot */}
              <motion.div
                className="absolute w-80 h-80 rounded-full"
                style={{ background: 'radial-gradient(circle, rgba(100,20,40,0.5) 0%, transparent 70%)', filter: 'blur(40px)' }}
                variants={glowPulse}
                animate="animate"
              />
              <motion.div
                className="absolute w-64 h-64 rounded-full"
                style={{ background: 'radial-gradient(circle, rgba(0,180,220,0.1) 0%, transparent 70%)', filter: 'blur(30px)' }}
                animate={{ scale: [1, 1.3, 1], opacity: [0.3, 0.6, 0.3] }}
                transition={{ repeat: Infinity, duration: 4, ease: 'easeInOut', delay: 0.5 }}
              />

              {/* Interactive robot with full upper body & real-time cursor tracking */}
              <motion.div
                className="w-[360px] sm:w-[480px] md:w-[520px] h-[500px] sm:h-[560px] cursor-pointer"
                onHoverStart={() => setRobotWaving(true)}
                onHoverEnd={() => setRobotWaving(false)}
                onClick={() => {
                  setRobotWaving(true);
                  setTimeout(() => setRobotWaving(false), 2800);
                }}
                whileHover={{ scale: 1.02 }}
                title="Move your mouse to watch the robot follow your cursor! Click to wave."
              >
                <Robot3D
                  waving={robotWaving}
                  onClick={() => {
                    setRobotWaving(true);
                    setTimeout(() => setRobotWaving(false), 2800);
                  }}
                />
              </motion.div>

              {/* Floating UI chips */}
              <motion.div
                className="absolute -top-4 -left-4 bg-espresso-950/90 border border-gold-500/30 rounded-xl px-3 py-2 text-xs font-mono text-gold-400"
                animate={{ y: [0, -8, 0] }}
                transition={{ repeat: Infinity, duration: 3, ease: 'easeInOut' }}
              >
                <div className="flex items-center gap-1.5">
                  <div className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span>Persona P3 Active</span>
                </div>
              </motion.div>

              <motion.div
                className="absolute -bottom-2 -right-4 bg-espresso-950/90 border border-gold-500/30 rounded-xl px-3 py-2 text-xs font-mono text-champagne-400"
                animate={{ y: [0, 8, 0] }}
                transition={{ repeat: Infinity, duration: 3.5, ease: 'easeInOut', delay: 0.8 }}
              >
                <div className="flex items-center gap-1.5">
                  <Brain className="w-3 h-3" />
                  <span>Gemini 2.5 Flash-Lite</span>
                </div>
              </motion.div>

              <motion.div
                className="absolute top-1/2 -right-8 bg-espresso-950/90 border border-gold-500/30 rounded-xl px-3 py-2 text-xs font-mono text-ivory-300"
                animate={{ y: [0, 5, 0] }}
                transition={{ repeat: Infinity, duration: 2.8, ease: 'easeInOut', delay: 1.2 }}
              >
                <span>F1-Score: </span><span className="text-gold-400 font-bold">100%</span>
              </motion.div>
            </motion.div>
          </div>
        </motion.div>
      </section>

      {/* ================================================================
          SECTION C: ABOUT (Warm Ivory)
      ================================================================ */}
      <ScrollSection
        id="about"
        className="py-28 bg-ivory-50 text-espresso-950 relative overflow-hidden"
      >
        <AmbientBackground variant="ivory" intensity="low" />
        <div className="max-w-7xl mx-auto px-6 sm:px-8 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <motion.div variants={slideInLeft} className="lg:col-span-7 space-y-6">
              <span className="font-mono text-xs uppercase tracking-widest text-burgundy-800 font-semibold block">
                Research Philosophy
              </span>
              <h2 className="text-3xl sm:text-5xl font-serif font-bold text-espresso-950 tracking-tight leading-tight">
                Beyond Traditional <br />
                <span className="italic font-normal text-burgundy-700">Usability Testing.</span>
              </h2>
              <p className="text-base text-charcoal-700 leading-relaxed font-sans">
                Human usability testing is foundational to building accessible digital interfaces. Yet product teams routinely face critical bottlenecks: recruiting diverse participants is slow, moderation is expensive, and human participants suffer from evaluation fatigue.
              </p>
              <p className="text-base text-charcoal-700 leading-relaxed font-sans">
                <strong>Synthetic User Lab</strong> reimagines empirical usability research by orchestrating multimodal LLMs governed by parameterized cognitive constraints—working memory boundaries, visual search limitations, and patience limits—that autonomously inspect web interfaces without scheduling friction.
              </p>

              <motion.div
                className="pt-4 flex items-center gap-8 border-t border-ivory-300/80"
                variants={staggerContainer}
              >
                {[
                  { v: 'Zero', l: 'Participant Fatigue' },
                  { v: '4 Archetypes', l: 'Demographic Personas' },
                  { v: '100%', l: 'Ground Truth Recall' },
                ].map(({ v, l }) => (
                  <AnimatedStat key={l} value={v} label={l} />
                ))}
              </motion.div>
            </motion.div>

            <motion.div variants={slideInRight} className="lg:col-span-5">
              <motion.div
                className="rounded-3xl border border-ivory-300 bg-ivory-100 p-8 shadow-xl space-y-6 relative overflow-hidden"
                whileHover={{ y: -4, boxShadow: '0 32px 80px rgba(0,0,0,0.12)' }}
                transition={{ type: 'spring', stiffness: 200, damping: 25 }}
              >
                <div className="w-10 h-10 rounded-xl bg-burgundy-900 text-ivory-50 flex items-center justify-center font-serif font-bold text-sm">§</div>
                <h3 className="font-serif text-xl font-bold text-espresso-950">Autonomous Inspection vs. Real Human Trials</h3>
                <p className="text-xs text-charcoal-700 leading-relaxed">
                  We maintain strict scientific transparency: synthetic agents do not eliminate the necessity of eventual human validation. Instead, they serve as a rigorous pre-flight automated audit, intercepting high-severity accessibility defects long before human participants are seated in the lab.
                </p>
                <div className="p-4 rounded-2xl bg-white border border-ivory-300 text-xs space-y-1 font-mono text-charcoal-800">
                  <div className="text-[10px] text-burgundy-700 uppercase font-semibold">Scientific Disclaimer</div>
                  <p className="text-[11px] text-charcoal-600 font-sans">
                    Findings reflect controlled prototype benchmarks and do not replace formal human user validation.
                  </p>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </ScrollSection>

      {/* ================================================================
          SECTION D: HOW IT WORKS
      ================================================================ */}
      <ScrollSection
        className="py-28 bg-burgundy-950 text-ivory-100 border-y border-gold-500/20 relative overflow-hidden"
      >
        <AmbientBackground variant="dark" />
        <div className="max-w-7xl mx-auto px-6 sm:px-8 relative z-10">
          <motion.div variants={fadeInUp} className="text-center max-w-3xl mx-auto mb-16">
            <span className="font-mono text-xs uppercase tracking-widest text-gold-400 font-semibold block mb-2">Research Pipeline</span>
            <h2 className="text-3xl sm:text-5xl font-serif font-bold text-ivory-50 tracking-tight">Five Phases of Autonomous Usability</h2>
            <p className="text-sm text-ivory-200/70 mt-3">From cognitive parameterization to ground-truth precision scoring.</p>
          </motion.div>

          <motion.div className="grid grid-cols-1 md:grid-cols-5 gap-4" variants={staggerContainer}>
            {workflowSteps.map((step, i) => (
              <motion.div
                key={step.num}
                variants={fadeInUp}
                custom={i}
                whileHover={{ y: -8, borderColor: 'rgba(201,168,76,0.6)' }}
                className="p-6 rounded-2xl border border-gold-500/20 bg-espresso-950/70 backdrop-blur-md flex flex-col justify-between transition-colors duration-300 cursor-default"
              >
                <div>
                  <motion.span
                    className="font-mono text-2xl font-serif font-bold text-gold-400/80 block mb-4"
                    animate={{ opacity: [0.7, 1, 0.7] }}
                    transition={{ repeat: Infinity, duration: 3, delay: i * 0.4 }}
                  >
                    {step.num}
                  </motion.span>
                  <h3 className="font-serif text-sm font-semibold text-ivory-50 mb-2">{step.title}</h3>
                  <p className="text-xs text-ivory-300/75 leading-relaxed">{step.desc}</p>
                </div>
                <div className="mt-6 pt-4 border-t border-gold-500/15 flex items-center text-[10px] font-mono text-gold-400/60 uppercase">
                  <span>Phase Complete</span>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </ScrollSection>

      {/* ================================================================
          SECTION E: PERSONAS (Champagne surface)
      ================================================================ */}
      <ScrollSection className="py-28 bg-champagne-50 text-espresso-950 relative overflow-hidden">
        <AmbientBackground variant="ivory" intensity="low" />
        <div className="max-w-7xl mx-auto px-6 sm:px-8 relative z-10">
          <motion.div variants={fadeInUp} className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
            <div>
              <span className="font-mono text-xs uppercase tracking-widest text-burgundy-800 font-semibold block mb-2">User Archetypes</span>
              <h2 className="text-3xl sm:text-5xl font-serif font-bold text-espresso-950 tracking-tight">Calibrated Synthetic Personas</h2>
            </div>
            <p className="text-sm text-charcoal-600 max-w-md">
              Demographically parameterized user models embedded with distinct digital expectations, patience budgets, and sensory preferences.
            </p>
          </motion.div>

          <motion.div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6" variants={staggerContainer}>
            {personas.map((persona, i) => {
              const Icon = persona.icon;
              return (
                <motion.div
                  key={persona.id}
                  variants={fadeInUp}
                  whileHover={{ y: -10, boxShadow: '0 32px 80px rgba(0,0,0,0.15)' }}
                  whileTap={buttonTap}
                  className="rounded-3xl border border-champagne-200 bg-white p-6 shadow-lg flex flex-col justify-between cursor-default transition-shadow"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="font-mono text-xs font-bold px-2 py-0.5 rounded bg-burgundy-900 text-ivory-50">{persona.id}</span>
                      <PersonaVisual id={persona.id} size="sm" className="w-14 h-14 -my-2" />
                    </div>
                    <h3 className="font-serif text-lg font-bold text-espresso-950 mb-1">{persona.name}</h3>
                    <p className="text-xs text-charcoal-500 font-sans mb-3">Age: {persona.age} • Digital Proficiency: {persona.exp}</p>
                    <p className="text-xs text-charcoal-700 leading-relaxed mb-4">{persona.behavior}</p>
                  </div>
                  <div className="pt-4 border-t border-champagne-200">
                    <motion.button
                      onClick={() => enterPlatform('personas')}
                      className="w-full py-2 rounded-xl bg-ivory-100 hover:bg-burgundy-900 hover:text-ivory-50 text-espresso-950 text-xs font-medium transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                      whileTap={buttonTap}
                    >
                      <span>Examine Profile</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </motion.button>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </ScrollSection>

      {/* ================================================================
          SECTION F: EXPERIMENT CONDITIONS
      ================================================================ */}
      <ScrollSection
        id="methodology"
        className="py-28 bg-espresso-950 text-ivory-100 border-t border-gold-500/20 relative overflow-hidden"
      >
        <AmbientBackground variant="dark" />
        <div className="max-w-7xl mx-auto px-6 sm:px-8 relative z-10">
          <motion.div variants={fadeInUp} className="text-center max-w-3xl mx-auto mb-16">
            <span className="font-mono text-xs uppercase tracking-widest text-gold-400 font-semibold block mb-2">Experimental Design</span>
            <h2 className="text-3xl sm:text-5xl font-serif font-bold text-ivory-50 tracking-tight">Three Experimental Conditions</h2>
            <p className="text-sm text-ivory-200/70 mt-3">Evaluating the differential impact of demographic personas and biological constraints on navigation fidelity.</p>
          </motion.div>

          <motion.div className="grid grid-cols-1 md:grid-cols-3 gap-6" variants={staggerContainer}>
            {[
              {
                label: 'E1', title: 'Baseline Agent',
                desc: 'No persona prompt and no human constraints. The LLM acts purely as an unconstrained rational actor with infinite patience and unlimited visual scanning.',
                persona: 'Disabled', patience: 'Infinite', memory: 'Unbounded', cta: 'Configure E1 Run →', highlight: false,
              },
              {
                label: 'E2', title: 'Persona Only',
                desc: 'Persona-driven interaction without additional biological constraints. The agent adopts persona attitudes and goals while retaining infinite patience.',
                persona: 'Active (P1–P4)', patience: 'Infinite', memory: 'Unbounded', cta: 'Configure E2 Run →', highlight: false,
              },
              {
                label: 'E3', title: 'Persona + Human Constraints',
                desc: 'Full human simulation with bounded patience countdowns, restricted visual scanning, and FIFO working memory queues.',
                persona: 'Active (P1–P4)', patience: 'Enforced (1–10)', memory: 'Enforced (FIFO 3–5)', cta: 'Launch E3 Experiment →', highlight: true,
              },
            ].map((exp) => (
              <motion.div
                key={exp.label}
                variants={scaleIn}
                whileHover={{ y: -8, borderColor: exp.highlight ? 'rgba(201,168,76,0.8)' : 'rgba(201,168,76,0.4)' }}
                className={`p-8 rounded-3xl border flex flex-col justify-between transition-colors ${
                  exp.highlight
                    ? 'border-gold-500/40 bg-gradient-to-b from-burgundy-900/60 to-espresso-900/80 shadow-luxury'
                    : 'border-gold-500/20 bg-burgundy-950/40 backdrop-blur-xl'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-mono text-xs font-bold text-gold-400 uppercase tracking-widest">{`Condition ${exp.label}`}</span>
                    {exp.highlight && (
                      <span className="px-2 py-0.5 rounded text-[10px] font-mono bg-gold-500/20 text-gold-300 border border-gold-500/30">
                        Full Human Simulation
                      </span>
                    )}
                  </div>
                  <h3 className="font-serif text-2xl font-bold text-ivory-50 mb-3">{exp.title}</h3>
                  <p className="text-xs text-ivory-300/80 leading-relaxed mb-6">{exp.desc}</p>
                  <div className="space-y-2 text-xs font-mono text-ivory-300/90 border-t border-gold-500/15 pt-4">
                    {[
                      { k: 'Persona Guidance', v: exp.persona },
                      { k: 'Patience Budget', v: exp.patience },
                      { k: 'Memory Limit', v: exp.memory },
                    ].map(({ k, v }) => (
                      <div key={k} className="flex justify-between">
                        <span className="text-ivory-400">{k}:</span>
                        <span className={v === 'Disabled' || v === 'Infinite' || v === 'Unbounded' ? 'text-rose-400' : 'text-emerald-400'}>{v}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="mt-8 pt-4">
                  <motion.button
                    onClick={() => enterPlatform('experiments')}
                    className={`w-full py-2.5 rounded-xl text-xs font-medium transition-all cursor-pointer ${
                      exp.highlight
                        ? 'bg-gold-500 hover:bg-gold-400 text-espresso-950 font-semibold uppercase tracking-wider'
                        : 'border border-gold-500/30 hover:bg-gold-500/10 text-gold-300'
                    }`}
                    whileHover={{ scale: 1.02 }}
                    whileTap={buttonTap}
                  >
                    {exp.cta}
                  </motion.button>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </ScrollSection>

      {/* ================================================================
          SECTION G: METRICS (Ivory)
      ================================================================ */}
      <ScrollSection className="py-24 bg-ivory-100 text-espresso-950 border-t border-ivory-300 relative overflow-hidden">
        <AmbientBackground variant="ivory" intensity="low" />
        <div className="max-w-7xl mx-auto px-6 sm:px-8 relative z-10">
          <motion.div variants={fadeInUp} className="text-center max-w-2xl mx-auto mb-16">
            <span className="font-mono text-xs uppercase tracking-widest text-burgundy-800 font-semibold block mb-2">Empirical Benchmarking</span>
            <h2 className="text-3xl sm:text-5xl font-serif font-bold text-espresso-950 tracking-tight">Research & Evaluation Metrics</h2>
          </motion.div>

          <motion.div className="grid grid-cols-2 md:grid-cols-5 gap-4 text-center" variants={staggerContainer}>
            {[
              { label: 'Issue Precision', v: '100.0%', sub: 'Zero False Positives' },
              { label: 'Issue Recall', v: '100.0%', sub: 'All Seeded Issues Found' },
              { label: 'F1-Score', v: '100.0%', sub: 'Harmonic Alignment' },
              { label: 'Action Success', v: '100.0%', sub: 'Form Task Completion' },
              { label: 'Similarity', v: '100.0%', sub: 'Sequence Trajectory' },
            ].map(({ label, v, sub }, i) => (
              <motion.div
                key={label}
                variants={counterReveal}
                whileHover={{ y: -6, boxShadow: '0 20px 60px rgba(0,0,0,0.12)' }}
                className="p-6 rounded-2xl bg-white border border-ivory-300 shadow-sm col-span-1 cursor-default"
              >
                <span className="font-mono text-xs text-charcoal-500 uppercase block mb-1">{label}</span>
                <motion.p
                  className="text-3xl font-serif font-bold text-burgundy-900"
                  initial={{ opacity: 0, scale: 0.5 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ type: 'spring', stiffness: 180, damping: 18, delay: i * 0.08 }}
                >
                  {v}
                </motion.p>
                <p className="text-[10px] text-charcoal-500 mt-1">{sub}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </ScrollSection>

      {/* ================================================================
          SECTION H: TECH STACK
      ================================================================ */}
      <ScrollSection
        id="technology"
        className="py-24 bg-espresso-950 text-ivory-100 border-t border-gold-500/20 relative overflow-hidden"
      >
        <AmbientBackground variant="dark" />
        <div className="max-w-7xl mx-auto px-6 sm:px-8 relative z-10">
          <motion.div variants={fadeInUp} className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-16">
            <div>
              <span className="font-mono text-xs uppercase tracking-widest text-gold-400 font-semibold block mb-2">Core Engineering</span>
              <h2 className="text-3xl sm:text-5xl font-serif font-bold text-ivory-50 tracking-tight">Architectural Technology Stack</h2>
            </div>
            <p className="text-xs text-ivory-300/70 max-w-sm font-mono">
              Built on battle-tested Python and TypeScript tooling configured for sub-second latency and reproducible research trials.
            </p>
          </motion.div>

          <motion.div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" variants={staggerContainer}>
            {techStack.map((tech, i) => (
              <motion.div
                key={i}
                variants={fadeInUp}
                whileHover={{ y: -6, borderColor: 'rgba(201,168,76,0.4)' }}
                className="p-6 rounded-2xl border border-gold-500/20 bg-burgundy-950/30 backdrop-blur-md transition-all cursor-default"
              >
                <motion.div
                  className="w-8 h-8 rounded-lg bg-gold-500/10 border border-gold-500/30 flex items-center justify-center font-mono text-gold-400 text-xs mb-3"
                  animate={{ borderColor: ['rgba(201,168,76,0.3)', 'rgba(201,168,76,0.6)', 'rgba(201,168,76,0.3)'] }}
                  transition={{ repeat: Infinity, duration: 3, delay: i * 0.3 }}
                >
                  0{i + 1}
                </motion.div>
                <h3 className="font-serif text-lg font-bold text-ivory-50 mb-1">{tech.name}</h3>
                <p className="text-xs text-ivory-300/75 leading-relaxed">{tech.role}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </ScrollSection>

      {/* ================================================================
          SECTION I: DRAMATIC CTA
      ================================================================ */}
      <ScrollSection className="py-32 text-center relative overflow-hidden border-t border-gold-500/20" style={{ background: 'linear-gradient(180deg, #1a0812 0%, #0f0a08 50%, #1a0812 100%)' } as React.CSSProperties}>
        <AmbientBackground variant="dark" intensity="medium" />

        {/* Large decorative robot with full upper body */}
        <motion.div
          className="absolute right-0 bottom-0 opacity-20 pointer-events-none"
          style={{ width: 480, height: 520 }}
          animate={{ y: [0, -20, 0] }}
          transition={{ repeat: Infinity, duration: 6, ease: 'easeInOut' }}
        >
          <Robot3D />
        </motion.div>

        <div className="max-w-3xl mx-auto px-6 relative z-10">
          <motion.span variants={fadeInUp} className="font-mono text-xs uppercase tracking-widest text-gold-400 font-semibold block mb-4">
            Begin Evaluation
          </motion.span>
          <motion.h2 variants={fadeInUp} className="text-4xl sm:text-6xl font-serif font-bold text-ivory-50 tracking-tight leading-tight mb-6">
            Enter the Usability Laboratory.
          </motion.h2>
          <motion.p variants={fadeInUp} className="text-sm text-ivory-200/80 max-w-xl mx-auto mb-10 leading-relaxed font-sans">
            Access live telemetry, inspect website DOM elements, launch autonomous synthetic user experiments, and audit ground-truth defect reports in real time.
          </motion.p>

          <motion.button
            variants={fadeInUp}
            onClick={() => enterPlatform('overview')}
            className="relative px-10 py-5 rounded-full text-espresso-950 font-sans font-semibold text-xs uppercase tracking-widest inline-flex items-center gap-3 cursor-pointer overflow-hidden"
            style={{ background: 'linear-gradient(135deg, #d4a84c, #c9a84c, #e8c56a)' }}
            whileHover={{ scale: 1.05, boxShadow: '0 24px 80px rgba(201,168,76,0.5)' }}
            whileTap={buttonTap}
          >
            <motion.div
              className="absolute inset-0"
              style={{ background: 'linear-gradient(90deg, transparent, rgba(255,255,255,0.35), transparent)' }}
              animate={{ x: ['-100%', '200%'] }}
              transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut', repeatDelay: 1.5 }}
            />
            <span className="relative">Launch Research Platform</span>
            <motion.div className="relative" animate={{ x: [0, 5, 0] }} transition={{ repeat: Infinity, duration: 1.5 }}>
              <ArrowRight className="w-4 h-4" />
            </motion.div>
          </motion.button>
        </div>
      </ScrollSection>

      {/* ================================================================
          SECTION J: FOOTER
      ================================================================ */}
      <footer className="py-16 bg-espresso-950 border-t border-gold-500/15 text-xs text-ivory-400 font-sans">
        <div className="max-w-7xl mx-auto px-6 sm:px-8">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-gold-500/10">
            <div className="md:col-span-2 space-y-3">
              <BrandLogo size="md" showTagline variant="light" />
              <p className="text-ivory-400/80 text-xs max-w-sm leading-relaxed mt-2">
                An advanced AI usability research laboratory applying autonomous LLM personas and biological cognitive constraints to digital interface evaluation.
              </p>
            </div>
            <div>
              <h4 className="font-serif font-bold text-ivory-100 uppercase tracking-wider text-[11px] mb-3">Laboratory Modules</h4>
              <ul className="space-y-2 text-ivory-300/80">
                {(['overview', 'personas', 'experiments', 'testing', 'issues'] as const).map((p, i) => (
                  <li key={p}>
                    <motion.button
                      onClick={() => enterPlatform(p)}
                      className="hover:text-gold-400 transition-colors"
                      whileHover={{ x: 3 }}
                    >
                      {`0${i + 1} ${p.charAt(0).toUpperCase() + p.slice(1)}`}
                    </motion.button>
                  </li>
                ))}
              </ul>
            </div>
            <div>
              <h4 className="font-serif font-bold text-ivory-100 uppercase tracking-wider text-[11px] mb-3">Research & Standards</h4>
              <ul className="space-y-2 text-ivory-300/80">
                {(['analytics', 'reports', 'settings'] as const).map((p, i) => (
                  <li key={p}>
                    <motion.button
                      onClick={() => enterPlatform(p)}
                      className="hover:text-gold-400 transition-colors"
                      whileHover={{ x: 3 }}
                    >
                      {`0${i + 6} ${p.charAt(0).toUpperCase() + p.slice(1)}`}
                    </motion.button>
                  </li>
                ))}
                <li className="pt-2 text-[10px] font-mono text-gold-400">CampusConnect Ground-Truth Suite</li>
                <li className="pt-3 border-t border-gold-500/10">
                  <motion.button
                    onClick={() => {
                      if (isOwner) {
                        setActivePage('admin');
                        enterPlatform('admin');
                      } else {
                        setActivePage('login');
                        enterPlatform('login');
                      }
                    }}
                    className="flex items-center gap-1.5 text-[11px] text-champagne-400 hover:text-champagne-300 font-medium transition-colors"
                    whileHover={{ x: 3 }}
                  >
                    <Lock className="w-3 h-3 text-champagne-400" />
                    <span>Sole Owner Administration</span>
                  </motion.button>
                </li>
              </ul>
            </div>
          </div>
          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-ivory-400/60 font-mono">
            <p>© {new Date().getFullYear()} Synthetic User Lab. Research Prototype. All rights reserved.</p>
            <p>Understand Users. Simulate Experiences. Improve Interfaces.</p>
          </div>
        </div>
      </footer>
    </div>
  );
};
