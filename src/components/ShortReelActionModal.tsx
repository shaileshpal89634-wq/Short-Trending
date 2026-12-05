import React from 'react';
import {
  X,
  Repeat,
  Music,
  Video,
  Scissors,
  Layers,
  Sparkles,
  ShieldCheck,
  CheckCircle2,
  Tv,
  ArrowRight,
  Flame,
  Radio
} from 'lucide-react';
import { PostItem } from '../types';
import { RemixLayoutType } from './RemixStudioModal';

interface ShortReelActionModalProps {
  isOpen: boolean;
  onClose: () => void;
  post: PostItem | null;
  onSelectRemixLayout: (layout: RemixLayoutType) => void;
  onUseAudioForReel: (post: PostItem) => void;
  onCutVideoForReel?: (post: PostItem) => void;
  onOpenMusicHub?: (post: PostItem) => void;
  onToast: (msg: string, type?: 'success' | 'error' | 'info' | 'coin') => void;
}

export const ShortReelActionModal: React.FC<ShortReelActionModalProps> = ({
  isOpen,
  onClose,
  post,
  onSelectRemixLayout,
  onUseAudioForReel,
  onCutVideoForReel,
  onOpenMusicHub,
  onToast,
}) => {
  if (!isOpen || !post) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-[#0e061c] border border-purple-900/60 rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden shadow-2xl animate-in slide-in-from-bottom-4 duration-300 max-h-[94vh]">
        {/* Header */}
        <div className="p-4 border-b border-purple-900/40 flex items-center justify-between bg-gradient-to-r from-[#170a2c] via-[#10071f] to-[#170a2c]">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#ff167f] via-purple-600 to-[#00dfd8] flex items-center justify-center text-white shadow-[0_0_15px_rgba(255,22,127,0.4)]">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="text-sm sm:text-base font-black text-white">
                  इस शॉर्ट से रील बनाएं (Create Reel)
                </h3>
                <span className="px-1.5 py-0.5 rounded bg-[#ff167f]/20 text-pink-300 text-[9px] font-black uppercase">
                  Remix
                </span>
              </div>
              <p className="text-[11px] text-zinc-300">
                @{post.user} के वीडियो या ऑडियो के साथ अपनी नई रील तैयार करें
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Close"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
          {/* Active Short Video Information Card */}
          <div className="p-3 rounded-2xl bg-[#150a2b] border border-purple-900/50 flex items-center gap-3">
            <div className="w-14 h-16 rounded-xl overflow-hidden bg-black shrink-0 relative border border-purple-800/40">
              {post.videoUrl ? (
                <video
                  src={post.videoUrl}
                  className="w-full h-full object-cover"
                  muted
                  playsInline
                />
              ) : post.imageUrl ? (
                <img
                  src={post.imageUrl}
                  alt={post.caption}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full bg-purple-950 flex items-center justify-center text-purple-400 text-xs">
                  🎬
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent flex items-end p-1">
                <span className="text-[9px] text-white font-mono font-bold">Short</span>
              </div>
            </div>

            <div className="min-w-0 flex-1">
              <span className="text-xs font-bold text-white block truncate">
                @{post.user}
              </span>
              <p className="text-[11px] text-zinc-300 line-clamp-1 mt-0.5">
                {post.caption || 'Trending Short Video'}
              </p>
              <div className="flex items-center gap-1.5 mt-1 text-[10px] text-pink-300 font-medium truncate">
                <Music className="w-3 h-3 text-[#ff167f] shrink-0" />
                <span className="truncate">{post.soundTitle || 'Original Audio'}</span>
              </div>
            </div>
          </div>

          {/* 🛡️ Fair Use & Anti-Copyright Protection Shield Guarantee */}
          <div className="p-2.5 rounded-xl bg-gradient-to-r from-emerald-950/70 via-[#0a1e15] to-[#150a29] border border-emerald-500/40 flex items-center justify-between gap-2 shadow-sm">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 animate-pulse" />
              <p className="text-[10px] text-zinc-300 leading-tight">
                <span className="font-extrabold text-white">100% नो कॉपीराइट स्ट्राइक:</span> मूल क्रिएटर @{post.user} को क्रेडिट और मोनेटाइजेशन सुरक्षित।
              </p>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[9px] font-black uppercase shrink-0 border border-emerald-500/30">
              0% Strike
            </span>
          </div>

          <div className="space-y-2">
            <span className="text-[11px] font-black text-purple-300 uppercase tracking-wider block">
              रील बनाने का तरीका चुनें (Choose Creation Mode):
            </span>

            {/* Mode 1: 🎥 डुएट रील (Side-by-Side Duet) */}
            <button
              type="button"
              onClick={() => {
                onClose();
                onSelectRemixLayout('side_by_side');
              }}
              className="w-full p-3.5 rounded-2xl bg-gradient-to-r from-[#1c0d38] to-[#251048] hover:from-[#2a1352] hover:to-[#361666] border border-purple-800/40 hover:border-pink-500/60 text-left flex items-center justify-between group transition-all cursor-pointer shadow-md"
            >
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-[#ff167f] to-purple-600 flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform">
                  <Repeat className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs sm:text-sm font-black text-white">
                      🎥 साथ में डुएट रील (Side-by-Side Duet)
                    </span>
                    <span className="px-1.5 py-0.2 rounded bg-pink-500/20 text-pink-300 text-[9px] font-bold">
                      लोकप्रिय
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-400 mt-0.5">
                    स्क्रीन पर 50/50 ओरिजिनल वीडियो और साथ में आपकी लाइव एक्टिंग या डांस
                  </p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-purple-400 group-hover:text-white group-hover:translate-x-1 transition-all shrink-0" />
            </button>

            {/* Mode 2: 📱 ऊपर-नीचे रिएक्शन रील (Top-Bottom Reaction Split) */}
            <button
              type="button"
              onClick={() => {
                onClose();
                onSelectRemixLayout('top_bottom');
              }}
              className="w-full p-3.5 rounded-2xl bg-gradient-to-r from-[#1c0d38] to-[#251048] hover:from-[#2a1352] hover:to-[#361666] border border-purple-800/40 hover:border-purple-500/60 text-left flex items-center justify-between group transition-all cursor-pointer shadow-md"
            >
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-purple-600 to-indigo-600 flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform">
                  <Tv className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs sm:text-sm font-black text-white">
                      📱 रिएक्शन रील (Top & Bottom Split)
                    </span>
                    <span className="px-1.5 py-0.2 rounded bg-purple-500/20 text-purple-300 text-[9px] font-bold">
                      Desi Hit
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-400 mt-0.5">
                    ऊपर ओरिजिनल शॉर्ट वीडियो और नीचे आपका रिएक्शन व मजेदार कॉमेडी
                  </p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-purple-400 group-hover:text-white group-hover:translate-x-1 transition-all shrink-0" />
            </button>

            {/* Mode 3: 🪟 ग्रीन स्क्रीन रील (Green Screen Reel) */}
            <button
              type="button"
              onClick={() => {
                onClose();
                onSelectRemixLayout('green_screen');
              }}
              className="w-full p-3.5 rounded-2xl bg-gradient-to-r from-[#1c0d38] to-[#251048] hover:from-[#2a1352] hover:to-[#361666] border border-purple-800/40 hover:border-emerald-500/60 text-left flex items-center justify-between group transition-all cursor-pointer shadow-md"
            >
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-emerald-500 to-teal-600 flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs sm:text-sm font-black text-white">
                      🪟 ग्रीन स्क्रीन रील (Green Screen)
                    </span>
                    <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-bold">
                      ट्रेंडिंग
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-400 mt-0.5">
                    यह शॉर्ट वीडियो बैकग्राउंड में चलेगा और आप सामने खड़े होकर रील बनाएंगे
                  </p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-purple-400 group-hover:text-white group-hover:translate-x-1 transition-all shrink-0" />
            </button>

            {/* Mode 4: 🎵 इस गाने / ऑडियो पर रील बनाएं (Use this Audio) */}
            <button
              type="button"
              onClick={() => {
                onClose();
                onUseAudioForReel(post);
              }}
              className="w-full p-3.5 rounded-2xl bg-gradient-to-r from-emerald-950/80 via-[#10241b] to-[#150a29] hover:brightness-110 border border-emerald-500/50 text-left flex items-center justify-between group transition-all cursor-pointer shadow-md"
            >
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-emerald-500 to-[#00dfd8] flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform">
                  <Music className="w-5 h-5" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs sm:text-sm font-black text-white">
                      🎵 इस ऑडियो / गाने पर रील बनाएं (Use Audio)
                    </span>
                    <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-bold">
                      शील्ड ऑन
                    </span>
                  </div>
                  <p className="text-[11px] text-zinc-300 mt-0.5">
                    गाना अपने स्टूडियो में लगाएं और अपनी नई रील शूट या अपलोड करें
                  </p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-emerald-300 group-hover:text-white group-hover:translate-x-1 transition-all shrink-0" />
            </button>

            {/* Mode 5: ✂️ यह वीडियो काट कर रील बनाएं (Cut / Trim Video Clip) */}
            {onCutVideoForReel && (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onCutVideoForReel(post);
                }}
                className="w-full p-3.5 rounded-2xl bg-gradient-to-r from-[#1c0d38] to-[#251048] hover:from-[#2a1352] hover:to-[#361666] border border-purple-800/40 hover:border-pink-500/60 text-left flex items-center justify-between group transition-all cursor-pointer shadow-md"
              >
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-gradient-to-tr from-pink-500 to-rose-600 flex items-center justify-center text-white shadow-md group-hover:scale-105 transition-transform">
                    <Scissors className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs sm:text-sm font-black text-white">
                        ✂️ वीडियो काट कर जोड़ें (Cut Video Snippet)
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-400 mt-0.5">
                      इस वीडियो का हुक पार्ट (15s/30s) काटें और अपनी नई रील के साथ एडिट करें
                    </p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-purple-400 group-hover:text-white group-hover:translate-x-1 transition-all shrink-0" />
              </button>
            )}
          </div>
        </div>

        {/* Footer */}
        <div className="p-3 bg-[#110722] border-t border-purple-900/40 flex items-center justify-between text-xs text-zinc-400">
          <span className="flex items-center gap-1.5 text-zinc-300 text-[11px]">
            <Sparkles className="w-3.5 h-3.5 text-pink-400" />
            <span>रील पोस्ट करने पर +5 🪙 क्रिएटर कॉइन्स मिलेंगे!</span>
          </span>
          <button
            type="button"
            onClick={onClose}
            className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 text-zinc-300 text-xs font-bold transition-all cursor-pointer"
          >
            बंद करें
          </button>
        </div>
      </div>
    </div>
  );
};
