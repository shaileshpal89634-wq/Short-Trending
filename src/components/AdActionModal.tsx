import React, { useState } from 'react';
import { X, ExternalLink, Copy, Check, Sparkles, ShieldCheck, Tag } from 'lucide-react';
import confetti from 'canvas-confetti';
import { WalletApiService } from '../services/walletApi';

export interface AdActionDetails {
  brandName: string;
  brandLogo: string;
  headline: string;
  caption?: string;
  mediaUrl?: string;
  ctaText: string;
  ctaUrl: string;
  discountCode?: string;
  discountBadge?: string;
  placement: 'story' | 'reel' | 'post';
  campaignId?: string;
  creatorId?: string;
  providerSource?: string;
}

interface AdActionModalProps {
  isOpen: boolean;
  onClose: () => void;
  ad: AdActionDetails | null;
  onToast: (msg: string, type?: 'success' | 'error' | 'info' | 'coin') => void;
  onAdClicked?: () => void;
}

export const AdActionModal: React.FC<AdActionModalProps> = ({
  isOpen,
  onClose,
  ad,
  onToast,
  onAdClicked,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !ad) return null;

  const handleCopyCode = () => {
    if (!ad.discountCode) return;
    navigator.clipboard.writeText(ad.discountCode);
    setCopied(true);
    confetti({
      particleCount: 30,
      spread: 60,
      origin: { y: 0.6 },
      colors: ['#ff167f', '#a855f7', '#fbbf24'],
    });
    onToast(`Coupon code "${ad.discountCode}" copied! Use at checkout 🎉`, 'success');
    setTimeout(() => setCopied(false), 2500);
  };

  const handleTrackClick = () => {
    if (ad.campaignId) {
      WalletApiService.recordAdEvent(ad.campaignId, 'click', ad.placement, ad.creatorId).then((res) => {
        if (res.success && onAdClicked) {
          onAdClicked();
        }
      });
    }
    onToast(`Opening verified offer from ${ad.brandName}... 🚀`, 'info');
  };

  const getPlacementLabel = () => {
    switch (ad.placement) {
      case 'story':
        return '📱 Story Sponsored Ad (स्टोरी विज्ञापन)';
      case 'reel':
        return '🎬 Reel Short Sponsored Ad (रील विज्ञापन)';
      case 'post':
        return '📰 Feed Post Sponsored Ad (पोस्ट विज्ञापन)';
    }
  };

  const safeHref = /^https?:\/\//i.test(ad.ctaUrl) ? ad.ctaUrl : 'https://www.trending.app';

  return (
    <div
      className="fixed inset-0 z-[120] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-gradient-to-b from-[#190a2a] via-[#10051e] to-[#0a0314] rounded-t-3xl sm:rounded-3xl border border-purple-500/30 p-5 space-y-4 shadow-2xl relative max-h-[90vh] overflow-y-auto no-scrollbar"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-2 rounded-full bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Placement Badge */}
        <div className="flex items-center flex-wrap gap-2 pr-8">
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-gradient-to-r from-pink-500/20 to-purple-500/20 border border-pink-500/40 text-pink-300 text-[11px] font-black uppercase tracking-wider">
            <Sparkles className="w-3 h-3 text-pink-400" />
            {getPlacementLabel()}
          </span>
          <span className="text-[10px] text-emerald-300 flex items-center gap-1 font-bold">
            <ShieldCheck className="w-3 h-3 text-emerald-400" />
            Verified Sponsor • Anti-Scam Checked
          </span>
        </div>

        {/* Brand Header */}
        <div className="flex items-center gap-3.5 pt-1">
          <img
            src={ad.brandLogo}
            alt={ad.brandName}
            className="w-14 h-14 rounded-2xl object-cover ring-2 ring-purple-500/40 p-0.5 bg-black"
          />
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <h3 className="text-base font-black text-white truncate">{ad.brandName}</h3>
              <span className="w-4 h-4 rounded-full bg-blue-500 text-white flex items-center justify-center text-[10px] font-black">
                ✓
              </span>
            </div>
            <p className="text-xs text-pink-300 font-bold">
              {ad.providerSource || 'Trending Shorts Official Ad Partner'}
            </p>
          </div>
        </div>

        {/* Headline & Banner Preview */}
        <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-2">
          <h4 className="text-sm font-extrabold text-white leading-snug">{ad.headline}</h4>
          {ad.caption && (
            <p className="text-xs text-white/70 leading-relaxed">{ad.caption}</p>
          )}

          {ad.mediaUrl && (
            <div className="rounded-xl overflow-hidden mt-2 max-h-44 relative bg-black/40 border border-white/5">
              <img
                src={ad.mediaUrl}
                alt="Ad banner"
                className="w-full h-full object-cover"
              />
              {ad.discountBadge && (
                <div className="absolute top-2 right-2 px-2.5 py-1 rounded-xl bg-gradient-to-r from-rose-500 to-amber-500 text-white font-black text-xs shadow-lg animate-pulse">
                  {ad.discountBadge}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Promo Coupon Section if present */}
        {ad.discountCode && (
          <div className="p-3 rounded-2xl bg-gradient-to-r from-amber-500/15 via-pink-500/15 to-purple-500/15 border border-amber-400/30 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-amber-500/20 text-amber-300 flex items-center justify-center">
                <Tag className="w-4 h-4" />
              </div>
              <div>
                <p className="text-[10px] uppercase font-black text-amber-300">विशेष डिस्काउंट कूपन</p>
                <p className="text-xs font-mono font-black text-white tracking-widest">{ad.discountCode}</p>
              </div>
            </div>

            <button
              onClick={handleCopyCode}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                copied
                  ? 'bg-emerald-500 text-white'
                  : 'bg-amber-400 hover:bg-amber-300 text-black shadow-md'
              }`}
            >
              {copied ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5" />
                  <span>कॉपी करें</span>
                </>
              )}
            </button>
          </div>
        )}

        {/* Action Link: Visit External Website / Install App (Safe Anchor, no window.open) */}
        <a
          href={safeHref}
          target="_blank"
          rel="noopener noreferrer"
          onClick={handleTrackClick}
          className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#ff167f] via-[#b82eff] to-[#7a35ff] hover:opacity-95 text-white font-black text-sm shadow-[0_0_25px_rgba(255,22,127,0.4)] flex items-center justify-center gap-2 transition-all active:scale-98 cursor-pointer"
        >
          <span>{ad.ctaText || 'वेबसाइट पर जाएं (Visit Now)'}</span>
          <ExternalLink className="w-4 h-4" />
        </a>

        {/* Creator 50% Revenue Share Transparency Note */}
        <div className="p-2.5 rounded-xl bg-purple-500/10 border border-purple-500/20 text-center">
          <p className="text-[10px] text-purple-300 leading-relaxed">
            💰 <span className="font-bold text-white">50% क्रिएटर रेवेन्यू शेयर:</span> सत्यापित विज्ञापन से होने वाली पात्र आय का 50% क्रिएटर, 30% म्यूजिक राइट्स और 20% प्लेटफॉर्म हिस्सेदारी के रूप में वितरित होता है।
          </p>
        </div>
      </div>
    </div>
  );
};
