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
          className="fixed inset-0 bg-[#211511]/85 backdrop-blur-md"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        />

        {/* Modal Window */}
        <motion.div
          className="relative w-full max-w-lg overflow-hidden rounded-2xl border border-[#543D34] bg-[#34231F] p-6 sm:p-8 shadow-2xl backdrop-blur-xl text-[#F5EBDD]"
          initial={{ scale: 0.92, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        >
          {/* Subtle gold glow behind header */}
          <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-64 h-48 bg-[#D6B477]/10 rounded-full blur-3xl" />

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 rounded-full p-2 text-[#C6B8AA] hover:text-[#F5EBDD] hover:bg-[#40302A] transition-all cursor-pointer"
            aria-label="Close"
          >
            <X className="w-5 h-5" />
          </button>

          {/* Header */}
          <div className="flex items-center space-x-3 mb-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#40302A] border border-[#543D34] text-[#D6B477] shadow-inner">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] tracking-[0.25em] uppercase font-semibold text-[#D6B477]">
                Public Access
              </span>
              <h3 className="font-serif text-2xl text-[#F5EBDD] tracking-tight">
                Share Synthetic User Lab
              </h3>
            </div>
          </div>

          <p className="text-sm text-[#C6B8AA] mb-6 leading-relaxed font-sans">
            Invite researchers, engineers, and product designers to simulate authentic human behavior across digital interfaces.
          </p>

          {/* Copy Link Section */}
          <div className="mb-6 space-y-2">
            <label className="text-xs font-semibold tracking-wider uppercase text-[#D6B477] block">
              Public Platform URL
            </label>
            <div className="flex items-center rounded-xl border border-[#543D34] bg-[#211511] p-1.5 focus-within:border-[#D6B477] transition-all">
              <div className="pl-3 pr-2 text-[#D6B477]/80">
                <Globe className="w-4 h-4" />
              </div>
              <input
                type="text"
                readOnly
                value={loading ? 'Generating link...' : targetUrl}
                className="w-full bg-transparent text-sm text-[#F5EBDD] outline-none font-mono selection:bg-[#D6B477]/30"
              />
              <button
                onClick={handleCopy}
                className="flex items-center space-x-1.5 rounded-lg bg-gradient-to-r from-[#D6B477] to-[#C5A880] px-4 py-2 text-xs font-semibold text-[#211511] hover:brightness-110 active:scale-95 transition-all shadow-md shrink-0 cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-[#211511]" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-[#211511]" />
                    <span>Copy</span>
                  </>
                )}
              </button>
            </div>
            {copied && (
              <motion.div
                initial={{ opacity: 0, y: -4 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-xs text-[#D6B477] font-medium flex items-center space-x-1 pl-1"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Link copied to clipboard! Ready to paste and share.</span>
              </motion.div>
            )}
          </div>

          {/* Social Channels Grid */}
          <div className="space-y-2 mb-6">
            <label className="text-xs font-semibold tracking-wider uppercase text-[#D6B477] block">
              Share Direct to Network
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {/* WhatsApp */}
              <a
                href={shareLinks.whatsapp}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center justify-center p-3 rounded-xl border border-[#543D34] bg-[#40302A] hover:bg-[#4D3A33] hover:border-[#D6B477]/40 text-[#F5EBDD] hover:text-[#D6B477] transition-all group"
              >
                <div className="h-8 w-8 rounded-lg bg-[#34231F] flex items-center justify-center text-[#D6B477] group-hover:scale-110 transition-transform mb-1.5 border border-[#543D34]">
                  <Send className="w-4 h-4" />
                </div>
                <span className="text-xs font-medium">WhatsApp</span>
              </a>

              {/* LinkedIn */}
              <a
                href={shareLinks.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center justify-center p-3 rounded-xl border border-[#543D34] bg-[#40302A] hover:bg-[#4D3A33] hover:border-[#D6B477]/40 text-[#F5EBDD] hover:text-[#D6B477] transition-all group"
              >
                <div className="h-8 w-8 rounded-lg bg-[#34231F] flex items-center justify-center text-[#D6B477] group-hover:scale-110 transition-transform mb-1.5 border border-[#543D34]">
                  <ExternalLink className="w-4 h-4" />
                </div>
                <span className="text-xs font-medium">LinkedIn</span>
              </a>

              {/* X / Twitter */}
              <a
                href={shareLinks.twitter}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-col items-center justify-center p-3 rounded-xl border border-[#543D34] bg-[#40302A] hover:bg-[#4D3A33] hover:border-[#D6B477]/40 text-[#F5EBDD] hover:text-[#D6B477] transition-all group"
              >
                <div className="h-8 w-8 rounded-lg bg-[#34231F] flex items-center justify-center text-[#D6B477] group-hover:scale-110 transition-transform mb-1.5 border border-[#543D34]">
                  <span className="font-bold text-xs">𝕏</span>
                </div>
                <span className="text-xs font-medium">X / Twitter</span>
              </a>

              {/* Email */}
              <a
                href={shareLinks.email}
                className="flex flex-col items-center justify-center p-3 rounded-xl border border-[#543D34] bg-[#40302A] hover:bg-[#4D3A33] hover:border-[#713B48] text-[#F5EBDD] hover:text-[#D6B477] transition-all group"
              >
                <div className="h-8 w-8 rounded-lg bg-[#34231F] flex items-center justify-center text-[#D6B477] group-hover:scale-110 transition-transform mb-1.5 border border-[#543D34]">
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
              className="w-full flex items-center justify-center space-x-2 py-2.5 rounded-xl border border-[#543D34] bg-[#40302A] hover:bg-[#4D3A33] text-[#F5EBDD] hover:text-[#D6B477] text-xs font-semibold transition-all mb-4 cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-[#D6B477]" />
              <span>Use Device Native Share Sheet</span>
            </button>
          )}

          {/* Footer note */}
          <div className="pt-3 border-t border-[#543D34]/40 flex items-center justify-between text-[11px] text-[#C6B8AA]">
            <span>Open Access Usability Research</span>
            <span className="text-[#D6B477]">Public Edition v1.0</span>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};
