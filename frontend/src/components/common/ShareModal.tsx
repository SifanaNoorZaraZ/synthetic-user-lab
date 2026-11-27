import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Share2,
  Copy,
  Check,
  Globe,
  Mail,
  Send,
  Sparkles,
  ExternalLink
} from 'lucide-react';
import { labApi } from '../../services/api';
import { ShareInfo } from '../../types';

interface ShareModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const ShareModal: React.FC<ShareModalProps> = ({ isOpen, onClose }) => {
  const [copied, setCopied] = useState(false);
  const [shareInfo, setShareInfo] = useState<ShareInfo | null>(null);
  const [loading, setLoading] = useState(true);

  // Fetch live sharing info from backend on open
  useEffect(() => {
    if (isOpen) {
      labApi.getShareInfo()
        .then((info) => {
          // If public_url is localhost or 127.0.0.1 and window is available, prefer current origin if not localhost,
          // or use the server's public_url
          let url = info.public_url;
          if (typeof window !== 'undefined' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
            url = window.location.origin;
          }
          setShareInfo({
            ...info,
            public_url: url,
          });
        })
        .catch(() => {
          // Fallback if backend offline
          const currentUrl = typeof window !== 'undefined' ? window.location.origin : 'https://syntheticuserlab.org';
          setShareInfo({
            title: 'Synthetic User Lab — Autonomous Usability Research',
            tagline: 'Understand Users. Simulate Experiences. Improve Interfaces.',
            description: 'Autonomous AI user agents with biological cognitive constraints evaluating digital interfaces.',
            public_url: currentUrl,
            hashtags: ['UXResearch', 'AIagents', 'Accessibility', 'HumanFactors'],
            twitter_handle: '@SyntheticUserLab',
          });
        })
        .finally(() => setLoading(false));
    }
  }, [isOpen]);

  const targetUrl = shareInfo?.public_url || (typeof window !== 'undefined' ? window.location.origin : 'https://syntheticuserlab.org');
  const title = shareInfo?.title || 'Synthetic User Lab — Autonomous Usability Research';
  const description = shareInfo?.description || 'Autonomous AI user agents with cognitive constraints for digital interfaces.';

  const handleCopy = async () => {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(targetUrl);
      } else {
        const input = document.createElement('input');
        input.value = targetUrl;
        document.body.appendChild(input);
        input.select();
        document.execCommand('copy');
        document.body.removeChild(input);
      }
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 3000);
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title,
          text: description,
          url: targetUrl,
        });
      } catch (err: any) {
        if (err.name !== 'AbortError') {
          handleCopy();
        }
      }
    } else {
      handleCopy();
    }
  };

  const shareLinks = {
    whatsapp: `https://api.whatsapp.com/send?text=${encodeURIComponent(`${title}\n\n${description}\n\n${targetUrl}`)}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(targetUrl)}`,
    twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(`${title} — ${description}`)}&url=${encodeURIComponent(targetUrl)}&hashtags=${encodeURIComponent((shareInfo?.hashtags || ['UXResearch', 'AI']).join(','))}`,
    email: `mailto:?subject=${encodeURIComponent(title)}&body=${encodeURIComponent(`Hi,\n\nI wanted to share Synthetic User Lab with you — an autonomous AI usability research laboratory:\n\n${description}\n\nExplore the platform here: ${targetUrl}\n`)}`,
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6">
        {/* Backdrop */}
        <motion.div
          className="fixed inset-0 bg-espresso-950/80 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        />

        {/* Modal Window */}
        <motion.div
          className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-champagne-500/30 bg-espresso-900/95 p-6 sm:p-8 shadow-2xl backdrop-blur-xl"
          initial={{ scale: 0.92, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        >
          {/* Subtle gold glow behind header */}
          <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-64 h-48 bg-champagne-400/15 rounded-full blur-3xl" />

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 rounded-full p-2 text-ivory-300 hover:text-champagne-300 hover:bg-espresso-800/80 transition-all"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Header */}
          <div className="flex items-center space-x-3 mb-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-champagne-400/30 to-burgundy-900/60 border border-champagne-500/40 text-champagne-300">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] tracking-[0.25em] uppercase font-semibold text-champagne-400">
                Public Access
              </span>
              <h3 className="font-serif text-2xl text-ivory-50 tracking-tight">
                Share Synthetic User Lab
              </h3>
            </div>
          </div>

          <p className="text-sm text-ivory-300/80 mb-6 leading-relaxed font-sans">
            Invite researchers, engineers, and product designers to simulate authentic human behavior across digital interfaces.
          </p>

          {/* Copy Link Section */}
          <div className="mb-6 space-y-2">
            <label className="text-xs font-semibold tracking-wider uppercase text-champagne-400/90 block">
              Public Platform URL
            </label>
            <div className="flex items-center rounded-xl border border-champagne-500/30 bg-espresso-950/70 p-1.5 focus-within:border-champagne-400 transition-all">
              <div className="pl-3 pr-2 text-champagne-400/70">
                <Globe className="w-4 h-4" />
              </div>
              <input
                type="text"
                readOnly
                value={loading ? 'Generating link...' : targetUrl}
                className="w-full bg-transparent text-sm text-ivory-100 outline-none font-mono selection:bg-champagne-500/30"
              />
              <button
                onClick={handleCopy}
                className="flex items-center space-x-1.5 rounded-lg bg-gradient-to-r from-champagne-400 to-champagne-500 px-4 py-2 text-xs font-semibold text-espresso-950 hover:brightness-110 active:scale-95 transition-all shadow-md shadow-champagne-950/40 shrink-0"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-espresso-950" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-espresso-950" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
            {copied && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-xs text-emerald-400 font-medium flex items-center space-x-1 pl-1"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Link copied to clipboard! Ready to paste and share.</span>
              </motion.div>
            )}
          </div>

          {/* Social Channels Grid */}
          <div className="space-y-2 mb-6">
            <label className="text-xs font-semibold tracking-wider uppercase text-champagne-400/90 block">
              Share Direct to Network
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {/* WhatsApp */}
              <a
                href={shareLinks.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center justify-center p-3 rounded-xl border border-champagne-500/20 bg-espresso-950/50 hover:bg-emerald-950/40 hover:border-emerald-500/40 text-ivory-200 hover:text-emerald-300 transition-all group"
              >
                <div className="h-8 w-8 rounded-lg bg-emerald-500/20 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform mb-1.5">
                  <Send className="w-4 h-4" />
                </div>
                <span className="text-xs font-medium">WhatsApp</span>
              </a>

              {/* LinkedIn */}
              <a
                href={shareLinks.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center justify-center p-3 rounded-xl border border-champagne-500/20 bg-espresso-950/50 hover:bg-blue-950/40 hover:border-blue-500/40 text-ivory-200 hover:text-blue-300 transition-all group"
              >
                <div className="h-8 w-8 rounded-lg bg-blue-500/20 flex items-center justify-center text-blue-400 group-hover:scale-110 transition-transform mb-1.5">
                  <ExternalLink className="w-4 h-4" />
                </div>
                <span className="text-xs font-medium">LinkedIn</span>
              </a>

              {/* X / Twitter */}
              <a
                href={shareLinks.twitter}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center justify-center p-3 rounded-xl border border-champagne-500/20 bg-espresso-950/50 hover:bg-champagne-950/40 hover:border-champagne-500/40 text-ivory-200 hover:text-champagne-300 transition-all group"
              >
                <div className="h-8 w-8 rounded-lg bg-champagne-500/20 flex items-center justify-center text-champagne-300 group-hover:scale-110 transition-transform mb-1.5">
                  <span className="font-bold text-xs">𝕏</span>
                </div>
                <span className="text-xs font-medium">X / Twitter</span>
              </a>

              {/* Email */}
              <a
                href={shareLinks.email}
                className="flex flex-col items-center justify-center p-3 rounded-xl border border-champagne-500/20 bg-espresso-950/50 hover:bg-burgundy-950/40 hover:border-burgundy-500/40 text-ivory-200 hover:text-burgundy-300 transition-all group"
              >
                <div className="h-8 w-8 rounded-lg bg-burgundy-500/20 flex items-center justify-center text-burgundy-300 group-hover:scale-110 transition-transform mb-1.5">
                  <Mail className="w-4 h-4" />
                </div>
                <span className="text-xs font-medium">Email</span>
              </a>
            </div>
          </div>

          {/* Native Web Share Button (Mobile & Desktop supported browsers) */}
          {typeof navigator !== 'undefined' && 'share' in navigator && (
            <button
              onClick={handleNativeShare}
              className="w-full flex items-center justify-center space-x-2 py-2.5 rounded-xl border border-champagne-500/30 bg-espresso-800/60 hover:bg-espresso-800 text-ivory-100 hover:text-champagne-300 text-xs font-semibold transition-all mb-4"
            >
              <Sparkles className="w-4 h-4 text-champagne-400" />
              <span>Use Device Native Share Sheet</span>
            </button>
          )}

          {/* Footer note */}
          <div className="pt-3 border-t border-champagne-500/15 flex items-center justify-between text-[11px] text-ivory-400">
            <span>Open Access Usability Research</span>
            <span className="text-champagne-400/80">Public Edition v1.0</span>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
