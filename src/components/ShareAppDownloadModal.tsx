import React, { useState } from 'react';
import { X, Share2, Copy, Check, MessageCircle, Send, Sparkles, Smartphone, Download, Award, QrCode } from 'lucide-react';
import confetti from 'canvas-confetti';

interface ShareAppDownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onToast: (msg: string, type?: 'success' | 'error' | 'info' | 'coin') => void;
  onRewardUser?: (coins: number) => void;
  onOpenInstallGuide?: () => void;
}

export const ShareAppDownloadModal: React.FC<ShareAppDownloadModalProps> = ({
  isOpen,
  onClose,
  onToast,
  onRewardUser,
  onOpenInstallGuide,
}) => {
  const [copied, setCopied] = useState(false);
  const [showQR, setShowQR] = useState(false);

  if (!isOpen) return null;

  const appUrl = typeof window !== 'undefined' ? window.location.origin : 'https://remixtrending.app';
  const shareMessage = `🔥 Remix Trending App डाउनलोड करें और वायरल रील्स बनाकर पैसे व कॉइन्स कमाएं! अभी इंस्टॉल करें 👉 ${appUrl}`;

  const triggerShareReward = () => {
    try {
      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 },
      });
    } catch {
      // Ignore
    }
    if (onRewardUser) {
      onRewardUser(10);
    }
    onToast('App download link shared! +10 🪙 Coins added to balance!', 'coin');
  };

  const handleCopyLink = () => {
    navigator.clipboard.writeText(appUrl);
    setCopied(true);
    triggerShareReward();
    setTimeout(() => setCopied(false), 2500);
  };

  const handleWhatsAppShare = () => {
    const waUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(shareMessage)}`;
    window.open(waUrl, '_blank');
    triggerShareReward();
  };

  const handleTelegramShare = () => {
    const tgUrl = `https://t.me/share/url?url=${encodeURIComponent(appUrl)}&text=${encodeURIComponent('🔥 Download Remix Trending App & Watch Viral Reels!')}`;
    window.open(tgUrl, '_blank');
    triggerShareReward();
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Remix Trending - Short Video & Reels App',
          text: '🔥 Watch viral reels, create trending videos & earn coins on Remix Trending App!',
          url: appUrl,
        });
        triggerShareReward();
      } catch (err) {
        if ((err as Error).name !== 'AbortError') {
          handleCopyLink();
        }
      }
    } else {
      handleCopyLink();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full max-w-md bg-[#0e071a] border border-pink-500/40 rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden shadow-[0_0_40px_rgba(255,22,127,0.25)] animate-in slide-in-from-bottom-4 duration-300">
        {/* Header */}
        <div className="p-4 border-b border-purple-900/40 flex items-center justify-between bg-gradient-to-r from-[#220c38] to-[#120624]">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#ff167f] to-[#7a35ff] flex items-center justify-center text-white shadow-[0_0_15px_rgba(255,22,127,0.5)]">
              <Share2 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-extrabold text-white flex items-center gap-1.5">
                <span>Share App Download</span>
                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/40 text-amber-300 text-[10px] font-bold">
                  +10 🪙
                </span>
              </h3>
              <p className="text-[11px] text-pink-200/80">ऐप डाउनलोड लिंक शेयर करें और कॉइन्स पाएं</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 text-zinc-300 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Card Body */}
        <div className="p-4 space-y-4 max-h-[75vh] overflow-y-auto">
          {/* App Preview Card */}
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-[#1b0a30] via-[#150726] to-[#0c0417] border border-purple-800/50 flex items-center gap-3.5 shadow-md">
            <div className="relative w-14 h-14 rounded-2xl overflow-hidden shadow-lg border border-pink-500/40 shrink-0 bg-gradient-to-tr from-[#ff167f] to-[#7a35ff] flex items-center justify-center">
              <img
                src="/pwa-512x512.png"
                alt="Remix Trending App"
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLElement).style.display = 'none';
                }}
              />
              <Smartphone className="w-7 h-7 text-white" />
            </div>

            <div className="min-w-0 flex-1">
              <h4 className="text-sm font-black text-white flex items-center gap-1.5 truncate">
                <span>Remix Trending</span>
                <span className="text-[10px] text-amber-300 font-bold bg-amber-400/10 px-1.5 py-0.5 rounded">
                  ★ 4.9
                </span>
              </h4>
              <p className="text-[11px] text-purple-200 truncate">
                Short Video, Reels & Creator Studio
              </p>
              <div className="flex items-center gap-2 mt-1">
                <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                  <Sparkles className="w-3 h-3" /> 100% Free App
                </span>
                <span className="text-[10px] text-zinc-400">• Android & iOS</span>
              </div>
            </div>
          </div>

          {/* Reward Callout */}
          <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-full bg-amber-500/20 flex items-center justify-center shrink-0">
              <Award className="w-4 h-4 text-amber-400" />
            </div>
            <p className="text-xs text-amber-200">
              दोस्तों के साथ <b>Remix Trending</b> ऐप डाउनलोड लिंक शेयर करें और हर शेयर पर तुरंत{' '}
              <b className="text-amber-300 font-black">+10 🪙 Creator Coins</b> पाएं!
            </p>
          </div>

          {/* Direct Share Options */}
          <div className="space-y-2.5">
            {/* WhatsApp */}
            <button
              onClick={handleWhatsAppShare}
              className="w-full p-3 rounded-2xl bg-[#25D366]/20 hover:bg-[#25D366]/30 border border-[#25D366]/60 text-white font-bold text-xs flex items-center justify-between transition-all active:scale-[0.98] cursor-pointer shadow-md group"
            >
              <span className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#25D366] flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform">
                  <MessageCircle className="w-4 h-4 fill-white text-white" />
                </div>
                <span className="text-left">
                  <span className="block font-black text-sm">WhatsApp पर शेयर करें</span>
                  <span className="text-[10px] text-emerald-200">सीधे दोस्तों व ग्रुप में भेजें</span>
                </span>
              </span>
              <span className="px-2.5 py-1 rounded-full bg-[#25D366] text-black text-[11px] font-black">
                Share +10 🪙
              </span>
            </button>

            {/* Telegram */}
            <button
              onClick={handleTelegramShare}
              className="w-full p-3 rounded-2xl bg-[#0088cc]/20 hover:bg-[#0088cc]/30 border border-[#0088cc]/60 text-white font-bold text-xs flex items-center justify-between transition-all active:scale-[0.98] cursor-pointer shadow-md group"
            >
              <span className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-[#0088cc] flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform">
                  <Send className="w-4 h-4 fill-white text-white ml-0.5" />
                </div>
                <span className="text-left">
                  <span className="block font-black text-sm">Telegram पर शेयर करें</span>
                  <span className="text-[10px] text-sky-200">टेलीग्राम चैनल व चैट पर लिंक भेजें</span>
                </span>
              </span>
              <span className="px-2.5 py-1 rounded-full bg-[#0088cc] text-white text-[11px] font-black">
                Share +10 🪙
              </span>
            </button>

            {/* Native Phone Share */}
            {typeof navigator !== 'undefined' && 'share' in navigator && (
              <button
                onClick={handleNativeShare}
                className="w-full p-3 rounded-2xl bg-gradient-to-r from-[#ff167f]/30 to-[#7a35ff]/30 hover:from-[#ff167f]/40 hover:to-[#7a35ff]/40 border border-pink-500/50 text-white font-bold text-xs flex items-center justify-between transition-all active:scale-[0.98] cursor-pointer shadow-md group"
              >
                <span className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#ff167f] to-[#7a35ff] flex items-center justify-center text-white shadow-sm group-hover:scale-105 transition-transform">
                    <Share2 className="w-4 h-4 text-white" />
                  </div>
                  <span className="text-left">
                    <span className="block font-black text-sm">All Apps (फोन के सभी ऐप्स)</span>
                    <span className="text-[10px] text-pink-200">Instagram, Facebook, Bluetooth आदि</span>
                  </span>
                </span>
                <span className="px-2.5 py-1 rounded-full bg-[#ff167f] text-white text-[11px] font-black">
                  Share +10 🪙
                </span>
              </button>
            )}
          </div>

          {/* Copy Link Input Bar */}
          <div className="space-y-1.5">
            <span className="text-[11px] font-bold text-zinc-300 flex items-center gap-1">
              <span>🔗</span> App Download Link:
            </span>
            <div className="flex items-center gap-2 p-1.5 pl-3 rounded-xl bg-black/60 border border-purple-900/60">
              <span className="text-xs text-zinc-400 font-mono truncate flex-1">{appUrl}</span>
              <button
                onClick={handleCopyLink}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-1 cursor-pointer shrink-0 ${
                  copied
                    ? 'bg-emerald-500 text-white shadow-[0_0_12px_rgba(16,185,129,0.5)]'
                    : 'bg-[#ff167f] hover:bg-[#ff2d8d] text-white active:scale-95'
                }`}
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copied ? 'Copied! +10 🪙' : 'Copy Link'}</span>
              </button>
            </div>
          </div>

          {/* QR Code toggle & Self install helper */}
          <div className="pt-2 border-t border-purple-900/30 flex items-center justify-between">
            <button
              onClick={() => setShowQR(!showQR)}
              className="text-xs text-purple-300 hover:text-white flex items-center gap-1.5 cursor-pointer font-semibold"
            >
              <QrCode className="w-3.5 h-3.5 text-pink-400" />
              <span>{showQR ? 'Hide QR Code' : 'Scan QR Code'}</span>
            </button>

            {onOpenInstallGuide && (
              <button
                onClick={() => {
                  onClose();
                  onOpenInstallGuide();
                }}
                className="text-xs text-pink-400 hover:text-pink-300 flex items-center gap-1 cursor-pointer font-bold"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Install Guide & Play Store</span>
              </button>
            )}
          </div>

          {/* QR Code Box */}
          {showQR && (
            <div className="p-4 rounded-2xl bg-white text-black flex flex-col items-center justify-center space-y-2 text-center animate-in fade-in-50 duration-200">
              <div className="w-36 h-36 border-4 border-black p-1 rounded-xl flex items-center justify-center bg-zinc-50 shadow-inner">
                {/* Visual QR pattern */}
                <div className="relative w-full h-full flex flex-col justify-between p-2">
                  <div className="flex justify-between">
                    <div className="w-7 h-7 bg-black rounded-sm flex items-center justify-center">
                      <div className="w-3 h-3 bg-white" />
                    </div>
                    <div className="w-7 h-7 bg-black rounded-sm flex items-center justify-center">
                      <div className="w-3 h-3 bg-white" />
                    </div>
                  </div>
                  <div className="text-center font-black text-[9px] tracking-widest uppercase text-purple-900">
                    SCAN TO INSTALL
                  </div>
                  <div className="flex justify-between items-end">
                    <div className="w-7 h-7 bg-black rounded-sm flex items-center justify-center">
                      <div className="w-3 h-3 bg-white" />
                    </div>
                    <div className="w-6 h-6 bg-gradient-to-tr from-[#ff167f] to-[#7a35ff] rounded-md flex items-center justify-center text-white text-[10px] font-black">
                      RT
                    </div>
                  </div>
                </div>
              </div>
              <p className="text-[11px] font-bold text-zinc-800">
                दूसरे फोन के कैमरे से स्कैन करके ऐप तुरंत इंस्टॉल करें
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
