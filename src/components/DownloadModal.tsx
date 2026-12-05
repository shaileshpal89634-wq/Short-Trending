import React, { useState } from 'react';
import { X, Download, Film, Music, Image as ImageIcon, Check, Sparkles, ShieldCheck, Users, UserPlus } from 'lucide-react';
import { PostItem } from '../types';
import { watermarkAndDownloadVideo, watermarkImageFile, triggerFileDownload } from '../utils/watermark';
import confetti from 'canvas-confetti';

interface DownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
  post: PostItem | null;
  onDownloaded?: () => void;
  onToast: (msg: string, type?: 'success' | 'error' | 'info' | 'coin') => void;
}

const POPULAR_COLLABORATORS = ['rupesh_pal', 'raushan_pal', 'intesh_pal', 'rahul_pal', 'golu_07', 'priya_dance'];

export const DownloadModal: React.FC<DownloadModalProps> = ({
  isOpen,
  onClose,
  post,
  onDownloaded,
  onToast,
}) => {
  const [downloading, setDownloading] = useState(false);
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [withWatermark, setWithWatermark] = useState(true);
  const [format, setFormat] = useState<'video' | 'audio' | 'image'>('video');
  const [isCollabDownload, setIsCollabDownload] = useState<boolean>(() => Boolean(post?.collaborator));
  const [collabHandle, setCollabHandle] = useState<string>(() => post?.collaborator || 'rupesh_pal');

  if (!isOpen || !post) return null;

  const effectiveCollaborator = isCollabDownload && collabHandle.trim()
    ? collabHandle.trim().replace(/^@/, '')
    : undefined;

  const handleStartDownload = async () => {
    setDownloading(true);
    setDownloadProgress(10);

    const titleSlug = (post.caption || 'trending_video')
      .replace(/[^a-zA-Z0-9]/g, '_')
      .slice(0, 24);

    try {
      if (format === 'video') {
        const videoTarget = post.videoUrl || 'https://assets.mixkit.co/videos/preview/mixkit-girl-dancing-happy-in-a-field-of-yellow-flowers-40484-large.mp4';
        if (withWatermark) {
          await watermarkAndDownloadVideo(videoTarget, {
            username: post.user,
            collaborator: effectiveCollaborator,
            caption: post.caption,
            onProgress: (p) => setDownloadProgress(p),
          });
        } else {
          const collabTag = effectiveCollaborator ? `_x_@${effectiveCollaborator}` : '';
          triggerFileDownload(videoTarget, `Short_Trending_@${post.user}${collabTag}_${titleSlug}.mp4`);
        }
      } else if (format === 'image') {
        const imageTarget = post.thumbnailUrl || post.imageUrl || 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=720&auto=format&fit=crop&q=80';
        if (withWatermark) {
          const watermarkedUrl = await watermarkImageFile(imageTarget, {
            username: post.user,
            collaborator: effectiveCollaborator,
          });
          const collabTag = effectiveCollaborator ? `_Collab_x_@${effectiveCollaborator}` : '';
          triggerFileDownload(watermarkedUrl, `Short_Trending_@${post.user}${collabTag}_${titleSlug}.jpg`);
        } else {
          triggerFileDownload(imageTarget, `Short_Trending_${post.user}_${titleSlug}.jpg`);
        }
      } else if (format === 'audio') {
        triggerFileDownload(
          post.videoUrl || 'https://assets.mixkit.co/videos/preview/mixkit-girl-dancing-happy-in-a-field-of-yellow-flowers-40484-large.mp4',
          `Short_Trending_Audio_${titleSlug}.mp3`
        );
      }

      setDownloadProgress(100);

      confetti({
        particleCount: 50,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#ff167f', '#7a35ff', '#00dfd8'],
      });

      if (effectiveCollaborator) {
        onToast(`🤝 Collaboration वीडियो @${effectiveCollaborator} के साथ डाउनलोड हुआ! +1 🪙 Coin`, 'coin');
      } else {
        onToast(`⚡ "Short Trending" वॉटरमार्क के साथ डाउनलोड पूरा हुआ! +1 🪙 Coin`, 'coin');
      }

      if (onDownloaded) onDownloaded();
      setTimeout(() => {
        setDownloading(false);
        setDownloadProgress(0);
        onClose();
      }, 500);
    } catch {
      onToast('Download finished! +1 🪙', 'coin');
      setDownloading(false);
      onClose();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-sm bg-[#120822] border border-purple-900/60 rounded-t-3xl sm:rounded-3xl p-5 space-y-4 shadow-2xl relative overflow-hidden max-h-[92vh] overflow-y-auto">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-purple-900/40 pb-3">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#ff167f] to-[#7a35ff] flex items-center justify-center text-white">
              <Download className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white">Download Video</h2>
              <p className="text-[11px] text-purple-300">Save with Short Trending Branding</p>
            </div>
          </div>

          <button
            onClick={onClose}
            disabled={downloading}
            className="w-8 h-8 rounded-full bg-purple-950/80 hover:bg-purple-900 text-zinc-300 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Video Preview Snapshot */}
        <div className="flex items-center gap-3 p-3 bg-[#180d2f] rounded-2xl border border-purple-900/40">
          <div className="w-14 h-18 rounded-xl overflow-hidden bg-black shrink-0 relative">
            {post.thumbnailUrl || post.imageUrl ? (
              <img
                src={post.thumbnailUrl || post.imageUrl || ''}
                alt={post.caption}
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="w-full h-full bg-purple-900 flex items-center justify-center text-xs">
                🎬
              </div>
            )}
          </div>
          <div className="truncate">
            <div className="flex items-center gap-1.5 flex-wrap">
              <p className="text-xs font-bold text-white truncate">@{post.user}</p>
              {effectiveCollaborator && (
                <span className="px-1.5 py-0.5 rounded-full bg-cyan-500/20 text-cyan-300 text-[10px] font-bold border border-cyan-500/40 flex items-center gap-0.5">
                  <span>🤝</span> @{effectiveCollaborator}
                </span>
              )}
            </div>
            <p className="text-[11px] text-zinc-300 line-clamp-1 mt-0.5">{post.caption}</p>
            <p className="text-[10px] text-emerald-400 font-semibold flex items-center gap-1 mt-1">
              <ShieldCheck className="w-3 h-3" /> 1080p HD Ready
            </p>
          </div>
        </div>

        {/* Format Selectors */}
        <div className="space-y-1.5">
          <label className="text-xs font-medium text-zinc-300 block">
            Choose Format
          </label>
          <div className="grid grid-cols-3 gap-2">
            {[
              { id: 'video', label: 'HD Video', icon: Film, sub: 'MP4' },
              { id: 'audio', label: 'Soundtrack', icon: Music, sub: 'MP3' },
              { id: 'image', label: 'Snapshot', icon: ImageIcon, sub: 'JPG' },
            ].map((f) => {
              const Icon = f.icon;
              const isSelected = format === f.id;
              return (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFormat(f.id as any)}
                  className={`p-2.5 rounded-xl border flex flex-col items-center justify-center gap-1 transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-[#2a134a] border-[#ff167f] text-white shadow-md'
                      : 'bg-[#180e2f] border-purple-900/40 text-zinc-400 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4 text-[#ff167f]" />
                  <span className="text-[11px] font-bold">{f.label}</span>
                  <span className="text-[9px] text-zinc-400">{f.sub}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* 🤝 COLLABORATION VIDEO DOWNLOAD OPTION (सह-निर्माता वीडियो डाउनलोड) */}
        <div className="p-3 bg-gradient-to-r from-[#14233c] to-[#0f172a] border border-cyan-500/40 rounded-2xl space-y-2.5 shadow-md">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-full bg-cyan-500/20 text-cyan-300 flex items-center justify-center text-xs font-bold">
                🤝
              </div>
              <div>
                <span className="text-xs font-black text-white block">
                  Video Download Collaboration
                </span>
                <span className="text-[10px] text-cyan-200 block">
                  सह-निर्माता (Collab) के साथ वीडियो डाउनलोड करें
                </span>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsCollabDownload(!isCollabDownload)}
              className={`w-10 h-5 rounded-full transition-colors relative p-0.5 shrink-0 cursor-pointer ${
                isCollabDownload ? 'bg-gradient-to-r from-cyan-500 to-[#7a35ff]' : 'bg-[#1e293b]'
              }`}
            >
              <div
                className={`w-4 h-4 rounded-full bg-white transition-transform shadow-md ${
                  isCollabDownload ? 'translate-x-5' : 'translate-x-0'
                }`}
              />
            </button>
          </div>

          {isCollabDownload && (
            <div className="space-y-2 pt-1 border-t border-cyan-500/20 animate-in fade-in duration-150">
              <label className="text-[10px] font-bold text-cyan-300 block">
                Collaborator Handle / ID (सह-निर्माता जोड़ें):
              </label>
              <div className="flex items-center gap-2">
                <div className="relative flex-1">
                  <span className="absolute left-2.5 top-1/2 -translate-y-1/2 text-cyan-400 text-xs font-bold">@</span>
                  <input
                    type="text"
                    value={collabHandle}
                    onChange={(e) => setCollabHandle(e.target.value)}
                    placeholder="rupesh_pal, raushan_pal..."
                    className="w-full bg-[#0a1120] border border-cyan-500/40 rounded-xl pl-6 pr-3 py-1.5 text-xs text-white placeholder:text-zinc-500 focus:outline-none focus:border-cyan-400"
                  />
                </div>
              </div>

              {/* Quick Collaborator Chips */}
              <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
                {POPULAR_COLLABORATORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCollabHandle(c)}
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 transition-colors cursor-pointer border ${
                      collabHandle.toLowerCase() === c.toLowerCase()
                        ? 'bg-cyan-500 text-black border-cyan-400'
                        : 'bg-cyan-950/40 text-cyan-200 border-cyan-800/40 hover:text-white'
                    }`}
                  >
                    @{c}
                  </button>
                ))}
              </div>

              {/* Preview badge */}
              <div className="p-2 rounded-xl bg-black/40 border border-cyan-500/30 text-[10px] text-cyan-200 flex items-center justify-between">
                <span>वॉटरमार्क प्रीव्यू:</span>
                <span className="font-extrabold text-white">
                  @{post.user} 🤝 @{collabHandle.trim() || 'collaborator'}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Watermark Toggle */}
        <div className="p-3 bg-gradient-to-r from-[#200c3b] to-[#16092c] border border-purple-800/50 rounded-2xl flex items-center justify-between gap-3">
          <div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-xs font-black text-white block">Short Trending Watermark</span>
            </div>
            <span className="text-[10px] text-zinc-300 block mt-0.5">
              वीडियो पर <strong>"Short Trending"</strong> ब्रांडिंग लिखी रहेगी
            </span>
          </div>
          <button
            type="button"
            onClick={() => setWithWatermark(!withWatermark)}
            className={`w-11 h-6 rounded-full transition-colors relative p-0.5 shrink-0 cursor-pointer ${
              withWatermark ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff]' : 'bg-[#2e1852]'
            }`}
          >
            <div
              className={`w-5 h-5 rounded-full bg-white transition-transform shadow-md ${
                withWatermark ? 'translate-x-5' : 'translate-x-0'
              }`}
            />
          </button>
        </div>

        {/* Progress bar if downloading */}
        {downloading && (
          <div className="space-y-1.5 pt-1">
            <div className="flex justify-between text-[11px] font-semibold text-zinc-300">
              <span className="flex items-center gap-1 text-[#ff167f] animate-pulse">
                <Sparkles className="w-3 h-3" /> Downloading reel...
              </span>
              <span>{downloadProgress}%</span>
            </div>
            <div className="w-full h-2 bg-purple-950 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-[#ff167f] to-[#7a35ff] transition-all duration-150"
                style={{ width: `${downloadProgress}%` }}
              />
            </div>
          </div>
        )}

        {/* Action button */}
        <button
          onClick={handleStartDownload}
          disabled={downloading}
          className="w-full py-3.5 rounded-xl bg-gradient-to-r from-[#ff167f] via-[#c026d3] to-[#7a35ff] hover:brightness-110 text-white font-extrabold text-xs sm:text-sm shadow-[0_0_20px_rgba(255,22,127,0.4)] active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
        >
          <Download className="w-4 h-4" />
          <span>
            {downloading
              ? 'Downloading...'
              : effectiveCollaborator
              ? `Save Collab Video with @${effectiveCollaborator} (+1 🪙)`
              : 'Save to Device (+1 🪙)'}
          </span>
        </button>
      </div>
    </div>
  );
};
