import React, { useState } from 'react';
import { X, Share2, Copy, Check, Download, Flame, Sparkles, TrendingUp } from 'lucide-react';
import { RankingItem } from '../types';

interface ShareRankingCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: RankingItem | null;
  onToast: (msg: string, type?: 'success' | 'info' | 'coin') => void;
}

export const ShareRankingCardModal: React.FC<ShareRankingCardModalProps> = ({
  isOpen,
  onClose,
  item,
  onToast,
}) => {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !item) return null;

  const handleCopyLink = () => {
    const text = `🔥 ${item.title} is currently ranked #${item.rank} on Trending Top 50 (${item.category.toUpperCase()})!\nCheck out the chart: ${window.location.href}`;
    navigator.clipboard?.writeText(text);
    setCopied(true);
    onToast('Ranking Card link copied to clipboard! 📋', 'success');
    setTimeout(() => setCopied(false), 2000);
  };

  const handleNativeShare = () => {
    if (navigator.share) {
      navigator.share({
        title: `Trending Top 50 - #${item.rank} ${item.title}`,
        text: `🔥 Check out #${item.rank} on Trending Top 50 Chart: ${item.title} (${item.subtitle}) with ${(item.reelsCount / 1000000).toFixed(1)}M reels!`,
        url: window.location.href,
      }).catch(() => {});
    } else {
      handleCopyLink();
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 backdrop-blur-md p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-sm bg-[#120724] border border-purple-800/60 rounded-3xl p-5 space-y-4 shadow-2xl animate-in zoom-in-95 duration-200 text-white">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-purple-900/40 pb-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-purple-300">
            <Share2 className="w-4 h-4 text-[#ff167f]" />
            <span>Instagram Story Share Card</span>
          </div>
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-purple-950 flex items-center justify-center text-zinc-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* The Card to Share */}
        <div className="relative aspect-[4/5] w-full rounded-2xl overflow-hidden bg-gradient-to-tr from-[#120524] via-[#2d0f50] to-[#ff167f]/30 border-2 border-purple-500/50 p-5 flex flex-col justify-between shadow-2xl select-none">
          {/* Background Glows */}
          <div className="absolute -top-10 -right-10 w-32 h-32 bg-[#ff167f]/30 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute -bottom-10 -left-10 w-32 h-32 bg-[#7a35ff]/30 rounded-full blur-2xl pointer-events-none" />

          {/* Top Bar on Card */}
          <div className="relative z-10 flex items-center justify-between">
            <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-black/60 backdrop-blur-md border border-purple-500/40 text-[10px] font-extrabold uppercase tracking-wider text-purple-200">
              <span className="text-[#ff167f]">TRENDING</span> TOP 50
            </div>

            <div className="flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-400/20 border border-amber-400/50 text-amber-300 text-[10px] font-bold">
              <Flame className="w-3 h-3 text-rose-500 fill-rose-500" /> Viral Chart
            </div>
          </div>

          {/* Center Graphic & Rank */}
          <div className="relative z-10 text-center space-y-2.5 my-auto py-2">
            <div className="relative inline-block">
              {item.avatarUrl || item.coverUrl ? (
                <img
                  src={item.coverUrl || item.avatarUrl}
                  alt={item.title}
                  className="w-24 h-24 mx-auto rounded-2xl object-cover border-2 border-white/40 shadow-[0_0_25px_rgba(255,22,127,0.4)]"
                />
              ) : (
                <div className="w-24 h-24 mx-auto rounded-2xl bg-gradient-to-tr from-[#ff167f] to-[#7a35ff] flex items-center justify-center text-4xl shadow-xl">
                  {item.category === 'gaana' ? '🎵' : item.category === 'comedy' ? '😂' : '📢'}
                </div>
              )}

              <div className="absolute -bottom-2 -right-2 px-2.5 py-0.5 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 text-black text-xs font-black shadow-lg border border-yellow-300">
                #{item.rank}
              </div>
            </div>

            <div>
              <h3 className="text-base font-extrabold text-white leading-snug drop-shadow-md">
                {item.title}
              </h3>
              <p className="text-xs text-purple-200/90 font-medium">
                {item.subtitle}
              </p>
            </div>

            {/* Quick stats badges */}
            <div className="flex items-center justify-center gap-2 pt-1 text-[11px]">
              <span className="px-2.5 py-1 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 font-bold">
                🎬 {(item.reelsCount / 1000000).toFixed(1)}M Reels
              </span>
              <span className="px-2.5 py-1 rounded-xl bg-white/10 backdrop-blur-md border border-white/20 font-bold text-emerald-300">
                📈 {item.metrics.growth7d} Growth
              </span>
            </div>
          </div>

          {/* Bottom Card Footer */}
          <div className="relative z-10 flex items-center justify-between pt-2 border-t border-purple-400/20 text-[10px] text-zinc-300">
            <span className="font-semibold tracking-wide">trending.app/rankings</span>
            <span className="text-[#ff167f] font-bold">#1 Short Video App</span>
          </div>
        </div>

        {/* Sharing Action Buttons */}
        <div className="space-y-2 pt-1">
          <button
            onClick={handleNativeShare}
            className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#ff167f] via-[#c7178a] to-[#7a35ff] text-white font-bold text-xs shadow-lg shadow-[#ff167f]/30 hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Share2 className="w-4 h-4" /> Share to Instagram / WhatsApp
          </button>

          <button
            onClick={handleCopyLink}
            className="w-full py-2.5 rounded-2xl bg-[#1c0f33] hover:bg-[#281549] border border-purple-800/50 text-zinc-300 hover:text-white text-xs font-semibold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
            {copied ? 'Copied to Clipboard!' : 'Copy Ranking Card Link'}
          </button>
        </div>
      </div>
    </div>
  );
};
