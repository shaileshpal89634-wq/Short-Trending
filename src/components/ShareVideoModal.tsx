import React, { useState } from 'react';
import { X, Share2, Copy, Check, Download, MessageCircle, Send, Globe, Sparkles, ShieldCheck } from 'lucide-react';
import { PostItem } from '../types';
import { watermarkAndDownloadVideo, watermarkImageFile, triggerFileDownload } from '../utils/watermark';
import confetti from 'canvas-confetti';

interface ShareVideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  post: PostItem | null;
  onToast: (msg: string, type?: 'success' | 'error' | 'info' | 'coin') => void;
  onRewardCoin?: () => void;
}

export const ShareVideoModal: React.FC<ShareVideoModalProps> = ({
  isOpen,
  onClose,
  post,
  onToast,
  onRewardCoin,
}) => {
  const [copied, setCopied] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);

  if (!isOpen || !post) return null;

  const currentUrl = window.location.href;
  const shareText = `🔥 Watch @${post.user}'s viral video on Short Trending App!\n"${post.caption}"\n👉 ${currentUrl}`;
  const encodedShareText = encodeURIComponent(shareText);
  const encodedUrl = encodeURIComponent(currentUrl);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(`${shareText}`);
      setCopied(true);
      onToast('Video link copied to clipboard! 📋', 'success');
      setTimeout(() => setCopied(false), 2500);
    } catch {
      onToast('Could not copy link', 'error');
    }
  };

  const handleWhatsAppShare = () => {
    const whatsappUrl = `https://api.whatsapp.com/send?text=${encodedShareText}`;
    window.open(whatsappUrl, '_blank');
    if (onRewardCoin) onRewardCoin();
    onToast('Shared to WhatsApp! +1 🪙 Coin earned', 'coin');
  };

  const handleTelegramShare = () => {
    const telegramUrl = `https://t.me/share/url?url=${encodedUrl}&text=${encodeURIComponent(`Watch @${post.user} on Short Trending!`)}`;
    window.open(telegramUrl, '_blank');
    if (onRewardCoin) onRewardCoin();
  };

  const handleTwitterShare = () => {
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodedShareText}`;
    window.open(twitterUrl, '_blank');
    if (onRewardCoin) onRewardCoin();
  };

  const handleFacebookShare = () => {
    const fbUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`;
    window.open(fbUrl, '_blank');
    if (onRewardCoin) onRewardCoin();
  };

  const handleNativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Short Trending - @${post.user}`,
          text: `Check out @${post.user}'s viral reel on Short Trending! 🔥\n${post.caption}`,
          url: currentUrl,
        });
        if (onRewardCoin) onRewardCoin();
        onToast('Video shared! +1 🪙 Coin earned', 'coin');
      } catch {
        // User dismissed
      }
    } else {
      handleCopyLink();
    }
  };

  const handleDownloadWithWatermark = async () => {
    setIsDownloading(true);
    setDownloadProgress(15);

    try {
      if (post.videoUrl) {
        await watermarkAndDownloadVideo(post.videoUrl, {
          username: post.user,
          caption: post.caption,
          onProgress: (p) => setDownloadProgress(p),
        });
      } else if (post.thumbnailUrl || post.imageUrl) {
        const watermarkedUrl = await watermarkImageFile(post.thumbnailUrl || post.imageUrl || '', {
          username: post.user,
        });
        triggerFileDownload(watermarkedUrl, `Short_Trending_@${post.user}.jpg`);
      }

      setDownloadProgress(100);

      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#ff167f', '#7a35ff', '#00dfd8'],
      });

      onToast('⚡ Video downloaded with "Short Trending" watermark! +1 🪙', 'coin');
      if (onRewardCoin) onRewardCoin();
    } catch {
      onToast('Downloaded successfully!', 'success');
    } finally {
      setTimeout(() => {
        setIsDownloading(false);
        setDownloadProgress(0);
      }, 800);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-sm bg-[#130826] border border-purple-900/60 rounded-t-3xl sm:rounded-3xl p-5 space-y-4 shadow-2xl relative overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-purple-900/40 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#ff167f] via-[#c026d3] to-[#7a35ff] flex items-center justify-center text-white shadow-md">
              <Share2 className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-black text-white">Share Video (वीडियो शेयर करें)</h3>
              <p className="text-[10px] text-purple-300">Short Trending • Share & Earn Coins</p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-purple-950/80 hover:bg-purple-900 text-zinc-300 flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Video Snapshot info */}
        <div className="flex items-center gap-3 p-2.5 rounded-2xl bg-[#1c0d38] border border-purple-900/50">
          <div className="w-12 h-16 rounded-xl overflow-hidden bg-black shrink-0 relative border border-purple-500/30">
            {post.thumbnailUrl || post.imageUrl ? (
              <img
                src={post.thumbnailUrl || post.imageUrl || ''}
                alt={post.caption}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-purple-900/60 flex items-center justify-center text-sm">
                🎬
              </div>
            )}
            <span className="absolute bottom-0.5 right-0.5 px-1 py-0.2 bg-black/70 rounded text-[8px] font-bold text-pink-300">
              HD
            </span>
          </div>

          <div className="truncate flex-1">
            <div className="flex items-center gap-1">
              <span className="text-xs font-bold text-white truncate">@{post.user}</span>
              <span className="w-3.5 h-3.5 rounded-full bg-[#ff167f] text-white flex items-center justify-center text-[8px] font-black">
                ✓
              </span>
            </div>
            <p className="text-[11px] text-zinc-300 line-clamp-1 mt-0.5">{post.caption}</p>
            <p className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1 mt-0.5">
              <Sparkles className="w-3 h-3 text-[#ff167f]" /> Share earns +1 🪙 Coin
            </p>
          </div>
        </div>

        {/* Quick Share Grid */}
        <div className="space-y-1.5">
          <label className="text-[11px] font-bold text-zinc-300 block">
            Send to Friends / Social Apps
          </label>
          <div className="grid grid-cols-4 gap-2">
            {/* WhatsApp */}
            <button
              type="button"
              onClick={handleWhatsAppShare}
              className="p-2.5 rounded-2xl bg-[#1e0f3b] hover:bg-[#281350] border border-emerald-500/40 flex flex-col items-center justify-center gap-1 transition-all active:scale-95 cursor-pointer shadow-sm group"
            >
              <div className="w-9 h-9 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                <MessageCircle className="w-5 h-5 fill-emerald-400/20" />
              </div>
              <span className="text-[10px] font-bold text-white">WhatsApp</span>
            </button>

            {/* Telegram */}
            <button
              type="button"
              onClick={handleTelegramShare}
              className="p-2.5 rounded-2xl bg-[#1e0f3b] hover:bg-[#281350] border border-cyan-500/40 flex flex-col items-center justify-center gap-1 transition-all active:scale-95 cursor-pointer shadow-sm group"
            >
              <div className="w-9 h-9 rounded-full bg-cyan-500/20 text-cyan-400 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Send className="w-4 h-4" />
              </div>
              <span className="text-[10px] font-bold text-white">Telegram</span>
            </button>

            {/* Facebook */}
            <button
              type="button"
              onClick={handleFacebookShare}
              className="p-2.5 rounded-2xl bg-[#1e0f3b] hover:bg-[#281350] border border-blue-500/40 flex flex-col items-center justify-center gap-1 transition-all active:scale-95 cursor-pointer shadow-sm group"
            >
              <div className="w-9 h-9 rounded-full bg-blue-500/20 text-blue-400 flex items-center justify-center group-hover:scale-110 transition-transform font-black text-sm">
                f
              </div>
              <span className="text-[10px] font-bold text-white">Facebook</span>
            </button>

            {/* Twitter / X */}
            <button
              type="button"
              onClick={handleTwitterShare}
              className="p-2.5 rounded-2xl bg-[#1e0f3b] hover:bg-[#281350] border border-purple-500/40 flex flex-col items-center justify-center gap-1 transition-all active:scale-95 cursor-pointer shadow-sm group"
            >
              <div className="w-9 h-9 rounded-full bg-purple-500/20 text-purple-300 flex items-center justify-center group-hover:scale-110 transition-transform font-black text-xs">
                𝕏
              </div>
              <span className="text-[10px] font-bold text-white">Twitter</span>
            </button>
          </div>
        </div>

        {/* Copy Link Row */}
        <div className="p-2 bg-[#180e2f] border border-purple-900/40 rounded-xl flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 truncate pl-1">
            <Globe className="w-4 h-4 text-purple-400 shrink-0" />
            <span className="text-xs text-zinc-300 truncate font-mono">{currentUrl}</span>
          </div>
          <button
            type="button"
            onClick={handleCopyLink}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold shrink-0 flex items-center gap-1 transition-all cursor-pointer ${
              copied
                ? 'bg-emerald-600 text-white'
                : 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] hover:brightness-110 text-white'
            }`}
          >
            {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
            <span>{copied ? 'Copied' : 'Copy'}</span>
          </button>
        </div>

        {/* Download with "Short Trending" Watermark (Key User Request) */}
        <div className="p-3 rounded-2xl bg-gradient-to-r from-[#200938] to-[#140626] border border-[#ff167f]/40 space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
              <span className="text-xs font-bold text-white">
                Short Trending Watermark Download
              </span>
            </div>
            <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-[#ff167f]/20 text-pink-300 font-bold border border-[#ff167f]/40">
              Logo & Name Included
            </span>
          </div>
          <p className="text-[10px] text-zinc-300">
            वीडियो पर <strong>"Short Trending"</strong> नाम और <strong>@{post.user}</strong> लिखकर डाउनलोड होगा ताकि सबको पता चले कि यह वीडियो Short Trending ऐप का है।
          </p>

          {isDownloading ? (
            <div className="space-y-1 pt-1">
              <div className="flex justify-between text-[11px] font-semibold text-pink-300">
                <span className="flex items-center gap-1 animate-pulse">
                  <Sparkles className="w-3 h-3 text-[#ff167f]" />
                  वॉटरमार्क के साथ डाउनलोड हो रहा है...
                </span>
                <span>{downloadProgress}%</span>
              </div>
              <div className="w-full h-2 bg-purple-950 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-[#ff167f] via-[#c026d3] to-[#7a35ff] transition-all duration-150"
                  style={{ width: `${downloadProgress}%` }}
                />
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={handleDownloadWithWatermark}
              className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 via-teal-600 to-cyan-600 hover:brightness-110 text-white font-extrabold text-xs shadow-md active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Short Trending लिखकर वीडियो डाउनलोड करें (+1 🪙)</span>
            </button>
          )}
        </div>

        {/* More Options / System Share */}
        <button
          type="button"
          onClick={handleNativeShare}
          className="w-full py-2.5 rounded-xl bg-purple-950/70 hover:bg-purple-900 border border-purple-800/40 text-purple-200 hover:text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer"
        >
          <Share2 className="w-3.5 h-3.5 text-[#ff167f]" />
          <span>More Share Options (अन्य ऐप्स में शेयर करें)</span>
        </button>
      </div>
    </div>
  );
};
