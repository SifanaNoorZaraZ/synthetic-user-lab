import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ShieldCheck,
  Lock,
  User,
  KeyRound,
  ArrowRight,
  AlertCircle,
  CheckCircle2,
  Building,
  Mail,
  Sparkles,
  ArrowLeft
} from 'lucide-react';
import { useLab } from '../context/LabContext';

export const AdminLoginPage: React.FC = () => {
  const {
    isOwnerConfigured,
    loginOwner,
    setupOwner,
    setActivePage,
    enterPlatform,
  } = useLab();

  // Mode: if not configured -> 'setup'; if configured -> 'login'
  const isSetupMode = !isOwnerConfigured;

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [email, setEmail] = useState('');
  const [organization, setOrganization] = useState('');

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!username.trim() || !password) {
      setError('Please provide both username and password.');
      return;
    }

    if (isSetupMode) {
      if (password.length < 8) {
        setError('Master password must be at least 8 characters for cryptographic security.');
        return;
      }
      if (password !== confirmPassword) {
        setError('Passwords do not match. Please re-enter carefully.');
        return;
      }

      setLoading(true);
      try {
        const res = await setupOwner({
          username: username.trim(),
          password,
          email: email.trim() || undefined,
          organization: organization.trim() || undefined,
        });

        if (res.success) {
          setSuccess('Owner account successfully initialized! Redirecting to Admin Dashboard...');
          setTimeout(() => {
            setActivePage('admin');
          }, 1200);
        } else {
          setError(res.message);
        }
      } catch (err: any) {
        setError(err.message || 'Setup failed. Please check network connectivity.');
      } finally {
        setLoading(false);
      }
    } else {
      setLoading(true);
      try {
        const res = await loginOwner(username.trim(), password);
        if (res.success) {
          setSuccess('Owner credentials authenticated. Access granted.');
          setTimeout(() => {
            setActivePage('admin');
          }, 1000);
        } else {
          setError(res.message);
        }
      } catch (err: any) {
        setError(err.message || 'Invalid owner credentials or unauthorized access attempt.');
      } finally {
        setLoading(false);
      }
    }
  };

  return (
    <div className="relative min-h-[82vh] flex items-center justify-center p-4">
      {/* Editorial Luxury Ambient Background */}
      <div className="pointer-events-none absolute -top-10 left-1/2 -translate-x-1/2 w-96 h-96 bg-burgundy-900/30 rounded-full blur-3xl" />
      <div className="pointer-events-none absolute bottom-0 right-1/4 w-80 h-80 bg-champagne-500/10 rounded-full blur-3xl" />

      <motion.div
        className="relative w-full max-w-md overflow-hidden rounded-3xl border border-champagne-500/30 bg-espresso-900/90 p-8 shadow-2xl backdrop-blur-2xl"
        initial={{ opacity: 0, y: 20, scale: 0.96 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.4 }}
      >
        {/* Return Button */}
        <button
          onClick={() => setActivePage('overview')}
          className="flex items-center space-x-1.5 text-xs text-ivory-300 hover:text-champagne-300 transition-colors mb-6 group"
        >
          <ArrowLeft className="w-3.5 h-3.5 group-hover:-translate-x-0.5 transition-transform" />
          <span>Return to Research Platform</span>
        </button>

        {/* Shield Header */}
        <div className="flex items-center space-x-3 mb-6">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-champagne-400/25 to-burgundy-900/60 border border-champagne-500/40 text-champagne-300 shadow-inner">
            {isSetupMode ? <Sparkles className="w-6 h-6" /> : <Lock className="w-6 h-6" />}
          </div>
          <div>
            <span className="text-[10px] tracking-[0.25em] uppercase font-bold text-champagne-400">
              {isSetupMode ? 'Initial Authorization' : 'Sole Owner Portal'}
            </span>
            <h2 className="font-serif text-2xl text-ivory-50 tracking-tight">
              {isSetupMode ? 'Setup Owner Key' : 'Owner Authentication'}
            </h2>
          </div>
        </div>

        {/* Informative notice badge */}
        <div className="mb-6 rounded-xl border border-champagne-500/20 bg-espresso-950/60 p-3.5 text-xs text-ivory-300/90 leading-relaxed">
          {isSetupMode ? (
            <div className="flex items-start space-x-2">
              <ShieldCheck className="w-4 h-4 text-champagne-400 mt-0.5 shrink-0" />
              <span>
                <strong>First-Time Owner Registration:</strong> As the sole creator, define your private administrative credentials. Once created, the setup portal permanently locks.
              </span>
            </div>
          ) : (
            <div className="flex items-start space-x-2">
              <ShieldCheck className="w-4 h-4 text-champagne-400 mt-0.5 shrink-0" />
              <span>
                Administrative control is restricted to the platform owner. All public research features remain unrestricted for general visitors.
              </span>
            </div>
          )}
        </div>

        {/* Feedback Alerts */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-5 flex items-start space-x-2.5 rounded-xl border border-[#713B48]/50 bg-[#713B48]/20 p-3 text-xs text-[#F5EBDD]"
          >
            <AlertCircle className="w-4 h-4 text-[#F5EBDD] mt-0.5 shrink-0" />
            <div className="flex-1">{error}</div>
          </motion.div>
        )}

        {success && (
          <motion.div
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mb-5 flex items-start space-x-2.5 rounded-xl border border-[#D6B477]/30 bg-[#D6B477]/10 p-3 text-xs text-[#D6B477]"
          >
            <CheckCircle2 className="w-4 h-4 text-[#D6B477] mt-0.5 shrink-0" />
            <div className="flex-1">{success}</div>
          </motion.div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          {/* Username */}
          <div>
            <label className="text-[11px] font-semibold tracking-wider uppercase text-champagne-400/90 block mb-1.5">
              Owner Username
            </label>
            <div className="flex items-center rounded-xl border border-champagne-500/30 bg-espresso-950/70 px-3.5 py-2.5 focus-within:border-champagne-400 focus-within:ring-1 focus-within:ring-champagne-400/30 transition-all">
              <User className="w-4 h-4 text-champagne-400/60 mr-2.5" />
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="e.g. lab_owner"
                autoComplete="username"
                required
                className="w-full bg-transparent text-sm text-ivory-100 placeholder-ivory-400/50 outline-none font-sans"
              />
            </div>
          </div>

          {/* Email (Setup mode only) */}
          {isSetupMode && (
            <div>
              <label className="text-[11px] font-semibold tracking-wider uppercase text-champagne-400/90 block mb-1.5">
                Recovery Email (Optional)
              </label>
              <div className="flex items-center rounded-xl border border-champagne-500/30 bg-espresso-950/70 px-3.5 py-2.5 focus-within:border-champagne-400 transition-all">
                <Mail className="w-4 h-4 text-champagne-400/60 mr-2.5" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="owner@domain.com"
                  autoComplete="email"
                  className="w-full bg-transparent text-sm text-ivory-100 placeholder-ivory-400/50 outline-none font-sans"
                />
              </div>
            </div>
          )}

          {/* Password */}
          <div>
            <label className="text-[11px] font-semibold tracking-wider uppercase text-champagne-400/90 block mb-1.5">
              {isSetupMode ? 'Create Master Password' : 'Owner Master Password'}
            </label>
            <div className="flex items-center rounded-xl border border-champagne-500/30 bg-espresso-950/70 px-3.5 py-2.5 focus-within:border-champagne-400 focus-within:ring-1 focus-within:ring-champagne-400/30 transition-all">
              <KeyRound className="w-4 h-4 text-champagne-400/60 mr-2.5" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={isSetupMode ? 'Minimum 8 characters' : 'Enter master password'}
                autoComplete={isSetupMode ? 'new-password' : 'current-password'}
                required
                className="w-full bg-transparent text-sm text-ivory-100 placeholder-ivory-400/50 outline-none font-sans"
              />
            </div>
          </div>

          {/* Confirm Password (Setup mode only) */}
          {isSetupMode && (
            <div>
              <label className="text-[11px] font-semibold tracking-wider uppercase text-champagne-400/90 block mb-1.5">
                Confirm Master Password
              </label>
              <div className="flex items-center rounded-xl border border-champagne-500/30 bg-espresso-950/70 px-3.5 py-2.5 focus-within:border-champagne-400 transition-all">
                <KeyRound className="w-4 h-4 text-champagne-400/60 mr-2.5" />
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Re-type password"
                  autoComplete="new-password"
                  required
                  className="w-full bg-transparent text-sm text-ivory-100 placeholder-ivory-400/50 outline-none font-sans"
                />
              </div>
            </div>
          )}

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full mt-6 flex items-center justify-center space-x-2 rounded-xl bg-gradient-to-r from-champagne-400 via-champagne-500 to-champagne-400 bg-[length:200%_auto] py-3 text-sm font-semibold text-espresso-950 hover:bg-right hover:shadow-lg hover:shadow-champagne-500/20 active:scale-[0.98] transition-all disabled:opacity-60 disabled:cursor-not-allowed cursor-pointer"
          >
            <span>{loading ? 'Authenticating Cryptographically...' : isSetupMode ? 'Initialize Owner Security' : 'Authenticate & Unlock'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        {/* Public Visitor Link */}
        <div className="mt-6 pt-5 border-t border-champagne-500/15 text-center">
          <p className="text-xs text-ivory-300">
            Visiting as a guest researcher or evaluator?{' '}
            <button
              onClick={() => setActivePage('testing')}
              className="text-champagne-400 font-semibold underline underline-offset-2 hover:text-champagne-300 transition-colors ml-1 cursor-pointer"
            >
              Run Free Usability Tests
            </button>
          </p>
        </div>
      </motion.div>
    </div>
  );
};
