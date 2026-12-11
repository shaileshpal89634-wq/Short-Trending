import React, { useState, useRef, useEffect } from 'react';
import { PostItem } from '../types';
import { Heart, MessageCircle, Share2, Volume2, VolumeX, Play, Music, Check, Plus, Bookmark, Download, Repeat, Sparkles, Film, ExternalLink, Sliders, Maximize2, Flag } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AdActionDetails } from './AdActionModal';
import { audioPreviewEngine } from '../utils/audioPreview';
import { attachAudioVideoSync, synthPatternToWavUrl } from '../utils/mediaAudioSync';
import confetti from 'canvas-confetti';

interface VideoCardProps {
  post: PostItem;
  isActive: boolean;
  isFullScreen?: boolean;
  onOpenFullScreen?: (post: PostItem) => void;
  onLike: (id: string | number) => void;
  onFollow: (id: string | number) => void;
  onOpenComments: (id: string | number) => void;
  onShare: (post: PostItem) => void;
  onRemix?: (post: PostItem) => void;
  onViewOriginalVideo?: (originalPostId: string | number) => void;
  onDownload?: (post: PostItem) => void;
  onShareAppDownload?: (post: PostItem) => void;
  onSelectTag?: (tag: string) => void;
  onSelectSound?: (soundTitle: string) => void;
  onOpenAdAction?: (details: AdActionDetails) => void;
  onReportOrBlock?: (post: PostItem) => void;
}

export const VideoCard: React.FC<VideoCardProps> = ({
  post,
  isActive,
  isFullScreen = false,
  onOpenFullScreen,
  onLike,
  onFollow,
  onOpenComments,
  onShare,
  onRemix,
  onViewOriginalVideo,
  onDownload,
  onShareAppDownload,
  onSelectTag,
  onSelectSound,
  onOpenAdAction,
  onReportOrBlock,
}) => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const bgAudioRef = useRef<HTMLAudioElement>(null);
  const autoplayBlockedRef = useRef(false);

  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);
  const [preserveOriginal, setPreserveOriginal] = useState<boolean>(post.preserveOriginalAudio !== false);
  const [originalVolume, setOriginalVolume] = useState<number>(
    typeof post.originalAudioVolume === 'number' ? post.originalAudioVolume : 1
  );
  const [bgVolume, setBgVolume] = useState<number>(
    typeof post.backgroundMusicVolume === 'number' ? post.backgroundMusicVolume : 0.35
  );
  const [showAudioControls, setShowAudioControls] = useState(false);
  const [videoError, setVideoError] = useState(false);
  const [progress, setProgress] = useState(0);
  const [showHeartAnim, setShowHeartAnim] = useState(false);
  const [heartCoords, setHeartCoords] = useState({ x: 0, y: 0 });
  const [showControlsHint, setShowControlsHint] = useState<string | null>(null);
  const [isSaved, setIsSaved] = useState(post.isSaved || false);

  // Press-and-hold (daba ke rakhna) to pause video state & refs
  const touchStartPos = useRef({ x: 0, y: 0 });
  const longPressTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isHoldingToPauseRef = useRef(false);
  const [isHoldingPaused, setIsHoldingPaused] = useState(false);
  const lastTapRef = useRef<number>(0);

  const canRemix = Boolean(post.privacy !== 'Private' && post.allowRemix !== false);
  const remixesCount = post.remixesCount ?? Math.floor(((Number(post.likes) || 1000) % 180) + 45);

  const resolvedBgAudioUrl =
    post.backgroundMusicUrl ||
    (post.backgroundMusicSynthPattern && post.backgroundMusicSynthPattern.length > 0
      ? synthPatternToWavUrl(post.backgroundMusicSynthPattern)
      : null);

  // Sync volume & mute properties directly on <video> and optional <audio> without restarting playback
  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      const effectiveOriginalMuted = isMuted || !preserveOriginal || originalVolume <= 0;
      video.muted = effectiveOriginalMuted;
      video.volume = Math.max(0, Math.min(1, originalVolume));
    }
    const bgAudio = bgAudioRef.current;
    if (bgAudio) {
      bgAudio.muted = isMuted;
      bgAudio.volume = Math.max(0, Math.min(1, bgVolume));
    }
  }, [isMuted, preserveOriginal, originalVolume, bgVolume]);

  // Play/Pause sync with active card in viewport - unmuted by default
  useEffect(() => {
    const video = videoRef.current;
    if (!video || videoError) return;

    if (isActive) {
      audioPreviewEngine.stop();
      const effectiveOriginalMuted = isMuted || !preserveOriginal || originalVolume <= 0;
      video.muted = effectiveOriginalMuted;
      video.volume = Math.max(0, Math.min(1, originalVolume));
      const playPromise = video.play();
      if (playPromise !== undefined) {
        playPromise
          .then(() => {
            autoplayBlockedRef.current = false;
            setIsPlaying(true);
          })
          .catch(() => {
            // Browser autoplay policy blocked unmuted playback before user gesture:
            // temporarily mute to start video, and automatically unmute on first user tap
            autoplayBlockedRef.current = true;
            setIsMuted(true);
            video.muted = true;
            video
              .play()
              .then(() => setIsPlaying(true))
              .catch(() => {
                setIsPlaying(false);
              });
          });
      }
    } else {
      video.pause();
      if (bgAudioRef.current) {
        bgAudioRef.current.pause();
      }
      setIsPlaying(false);
      setShowAudioControls(false);
      if (isHoldingToPauseRef.current) {
        isHoldingToPauseRef.current = false;
        setIsHoldingPaused(false);
      }
    }
  }, [isActive, videoError]);

  // Synchronize optional separate background music track with video timeline (play/pause/seek/drift/rate)
  useEffect(() => {
    const video = videoRef.current;
    const bgAudio = bgAudioRef.current;
    if (!video || !bgAudio || !resolvedBgAudioUrl || !isActive) return;

    return attachAudioVideoSync(video, bgAudio, {
      backgroundVolume: bgVolume,
      isMuted,
    });
  }, [resolvedBgAudioUrl, isActive]);

  // Automatically restore full original audio on first user gesture if browser blocked unmuted autoplay
  useEffect(() => {
    if (!isActive) return;
    const handleFirstGesture = () => {
      const video = videoRef.current;
      if (video && autoplayBlockedRef.current) {
        autoplayBlockedRef.current = false;
        setIsMuted(false);
        video.muted = !preserveOriginal || originalVolume <= 0;
        video.volume = Math.max(0, Math.min(1, originalVolume));
        if (bgAudioRef.current) {
          bgAudioRef.current.muted = false;
          bgAudioRef.current.volume = Math.max(0, Math.min(1, bgVolume));
        }
      }
    };
    window.addEventListener('pointerdown', handleFirstGesture, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', handleFirstGesture);
    };
  }, [isActive, preserveOriginal, originalVolume, bgVolume]);

  const togglePlay = () => {
    const video = videoRef.current;
    if (!video || videoError) return;

    if (video.paused) {
      video.play().then(() => {
        setIsPlaying(true);
        triggerHint('play');
      }).catch(() => {
        setIsPlaying(false);
      });
    } else {
      video.pause();
      setIsPlaying(false);
      triggerHint('pause');
    }
  };

  const triggerHint = (type: string) => {
    setShowControlsHint(type);
    setTimeout(() => setShowControlsHint(null), 800);
  };

  // Press and hold on screen to pause ("स्क्रीन पर दबा के रखना"), release to resume
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return; // Only primary button/touch
    touchStartPos.current = { x: e.clientX, y: e.clientY };
    isHoldingToPauseRef.current = false;

    // Start 180ms hold timer to trigger pause
    longPressTimerRef.current = setTimeout(() => {
      const video = videoRef.current;
      if (video) {
        video.pause();
        isHoldingToPauseRef.current = true;
        setIsHoldingPaused(true);
        setIsPlaying(false);
      }
    }, 180);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const dist = Math.hypot(e.clientX - touchStartPos.current.x, e.clientY - touchStartPos.current.y);
    // If dragging finger (e.g. scrolling feed), cancel hold timer so feed scroll is smooth
    if (dist > 12) {
      if (longPressTimerRef.current) {
        clearTimeout(longPressTimerRef.current);
        longPressTimerRef.current = null;
      }
      if (isHoldingToPauseRef.current) {
        isHoldingToPauseRef.current = false;
        setIsHoldingPaused(false);
        if (videoRef.current && isActive) {
          videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
        }
      }
    }
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }

    if (isHoldingToPauseRef.current) {
      // User was holding to pause; now lifted finger: resume video immediately!
      isHoldingToPauseRef.current = false;
      setIsHoldingPaused(false);
      if (videoRef.current && isActive) {
        videoRef.current.play().then(() => {
          setIsPlaying(true);
        }).catch(() => {});
      }
      return;
    }

    // Quick tap or double-tap
    const now = Date.now();
    const DOUBLE_TAP_DELAY = 280;

    if (now - lastTapRef.current < DOUBLE_TAP_DELAY) {
      // Double tap detected: trigger like & heart animation
      const rect = e.currentTarget.getBoundingClientRect();
      setHeartCoords({
        x: e.clientX - rect.left,
        y: e.clientY - rect.top,
      });
      setShowHeartAnim(true);
      setTimeout(() => setShowHeartAnim(false), 900);

      if (!post.isLiked) {
        onLike(post.id);
      }
      lastTapRef.current = 0;
    } else {
      lastTapRef.current = now;
      setTimeout(() => {
        if (lastTapRef.current === now) {
          // If video was muted by browser autoplay restrictions, tap immediately unmutes!
          const video = videoRef.current;
          if (video && autoplayBlockedRef.current) {
            autoplayBlockedRef.current = false;
            video.muted = !preserveOriginal || originalVolume <= 0;
            video.volume = Math.max(0, Math.min(1, originalVolume));
            setIsMuted(false);
            if (video.paused) {
              video.play().then(() => setIsPlaying(true)).catch(() => {});
            }
            triggerHint('unmuted');
          } else {
            togglePlay();
          }
        }
      }, DOUBLE_TAP_DELAY);
    }
  };

  const handlePointerCancel = () => {
    if (longPressTimerRef.current) {
      clearTimeout(longPressTimerRef.current);
      longPressTimerRef.current = null;
    }
    if (isHoldingToPauseRef.current) {
      isHoldingToPauseRef.current = false;
      setIsHoldingPaused(false);
      if (videoRef.current && isActive) {
        videoRef.current.play().then(() => setIsPlaying(true)).catch(() => {});
      }
    }
  };

  const toggleMute = (e: React.MouseEvent) => {
    e.stopPropagation();
    autoplayBlockedRef.current = false;
    const nextMuted = !isMuted;
    if (videoRef.current) {
      videoRef.current.muted = nextMuted || !preserveOriginal || originalVolume <= 0;
    }
    if (bgAudioRef.current) {
      bgAudioRef.current.muted = nextMuted;
    }
    setIsMuted(nextMuted);
    triggerHint(nextMuted ? 'muted' : 'unmuted');
  };

  const handleTimeUpdate = () => {
    if (videoRef.current && videoRef.current.duration) {
      const current = videoRef.current.currentTime;
      const total = videoRef.current.duration;
      setProgress((current / total) * 100);
    }
  };

  const formatCount = (n: number) => {
    if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
    if (n >= 1000) return (n / 1000).toFixed(1) + 'K';
    return n.toString();
  };

  const handleBookmark = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsSaved(!isSaved);
  };

  return (
    <article
      className={`relative w-full h-full mx-auto bg-[#0a0514] overflow-hidden shadow-2xl select-none group ${
        isFullScreen
          ? 'max-w-none rounded-none sm:rounded-3xl border-0 sm:border sm:border-purple-950/60'
          : 'max-w-lg rounded-none sm:rounded-3xl border-0 sm:border sm:border-purple-950/60'
      }`}
    >
      {/* Video Content / Canvas Layer with Press-and-Hold to Pause */}
      <div
        className="relative w-full h-full cursor-pointer flex items-center justify-center bg-gradient-to-br from-[#1b0a33] via-[#0d061c] to-[#120824] select-none"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerCancel}
      >
        {post.videoUrl && !videoError ? (
          <>
            <video
              ref={videoRef}
              src={post.videoUrl}
              loop
              playsInline
              muted={isMuted || !preserveOriginal || originalVolume <= 0}
              poster={post.thumbnailUrl || post.imageUrl || undefined}
              preload="auto"
              onError={() => {
                setVideoError(true);
              }}
              onTimeUpdate={handleTimeUpdate}
              className="w-full h-full object-cover transition-transform duration-300"
              style={{
                filter: post.filter && post.filter !== 'none' ? post.filter : undefined,
              }}
            />
            {resolvedBgAudioUrl && (
              <audio
                ref={bgAudioRef}
                src={resolvedBgAudioUrl}
                loop
                preload="auto"
                className="hidden"
              />
            )}
          </>
        ) : post.imageUrl || post.thumbnailUrl ? (
          <div className="relative w-full h-full flex items-center justify-center overflow-hidden">
            <img
              src={post.imageUrl || post.thumbnailUrl}
              alt={post.caption}
              className={`w-full h-full object-cover transition-all duration-700 ${
                isPlaying ? 'scale-105' : 'scale-100'
              }`}
              style={{
                filter: post.filter && post.filter !== 'none' ? post.filter : undefined,
              }}
            />
            {/* Audio wave simulation indicator if playing audio */}
            {isPlaying && (
              <div className="absolute top-4 right-16 flex items-center gap-1 bg-black/50 backdrop-blur-md px-2.5 py-1 rounded-full border border-purple-500/30">
                <div className="w-1 h-3 bg-[#ff167f] animate-pulse rounded-full" />
                <div className="w-1 h-5 bg-[#7a35ff] animate-pulse rounded-full" style={{ animationDelay: '0.2s' }} />
                <div className="w-1 h-2 bg-cyan-400 animate-pulse rounded-full" style={{ animationDelay: '0.4s' }} />
                <span className="text-[10px] text-purple-200 font-bold ml-1">LIVE</span>
              </div>
            )}
          </div>
        ) : (
          /* Placeholder animated visualizer */
          <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-gradient-to-b from-[#2e1053] via-[#140b29] to-[#0a0514]">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-[#ff167f] to-[#7a35ff] flex items-center justify-center text-white text-3xl shadow-[0_0_30px_rgba(255,22,127,0.5)] mb-4 animate-pulse">
              <Play className="w-10 h-10 fill-white" />
            </div>
            <p className="text-white font-bold text-lg">{post.name}</p>
            <p className="text-purple-300 text-xs mt-1">Tap to simulate preview</p>
          </div>
        )}

        {/* Custom Text Overlay if added by Creator */}
        {post.overlayText && (
          <div className="absolute top-1/4 left-1/2 -translate-x-1/2 px-4 py-2 bg-black/60 backdrop-blur-md rounded-xl text-white font-black text-xl sm:text-2xl text-center shadow-[0_0_20px_rgba(0,0,0,0.8)] border border-white/20 pointer-events-none">
            {post.overlayText}
          </div>
        )}

        {/* Custom Sticker if added */}
        {post.sticker && (
          <div className="absolute top-1/3 right-6 text-4xl sm:text-5xl animate-bounce drop-shadow-[0_0_12px_rgba(0,0,0,0.8)] pointer-events-none">
            {post.sticker}
          </div>
        )}

        {/* Subtle Dark Gradient Vignette for Readability */}
        <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-black/90 pointer-events-none" />

        {/* Center Pause/Play Icon Indicator (only shown if not holding) */}
        {!isPlaying && !isHoldingPaused && (
          <motion.div
            initial={{ scale: 0.6, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="absolute inset-0 flex items-center justify-center pointer-events-none"
          >
            <div className="w-16 h-16 rounded-full bg-black/60 backdrop-blur-md border border-white/20 flex items-center justify-center text-white shadow-2xl">
              <Play className="w-8 h-8 fill-white ml-1 text-white" />
            </div>
          </motion.div>
        )}

        {/* Screen Press & Hold Pause Overlay ("स्क्रीन पर दबा के रखना") */}
        <AnimatePresence>
          {isHoldingPaused && (
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.12 }}
              className="absolute inset-0 z-25 flex flex-col items-center justify-center bg-black/55 backdrop-blur-[2px] pointer-events-none"
            >
              <div className="w-16 h-16 rounded-full bg-black/80 border-2 border-pink-500/70 shadow-[0_0_30px_rgba(255,22,127,0.5)] flex items-center justify-center text-white mb-2 animate-pulse">
                <div className="flex items-center gap-1.5">
                  <div className="w-2.5 h-7 bg-white rounded-full shadow" />
                  <div className="w-2.5 h-7 bg-white rounded-full shadow" />
                </div>
              </div>
              <div className="px-4 py-1.5 rounded-full bg-black/85 border border-white/25 text-white text-xs font-bold tracking-wide shadow-xl flex items-center gap-2">
                <span>⏸️ Video Paused</span>
                <span className="text-[10px] text-pink-300 font-medium">| स्क्रीन छोड़ते ही चालू होगा</span>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Double-Tap Heart Floating Burst */}
        <AnimatePresence>
          {showHeartAnim && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: [0, 1.4, 1.1], opacity: [0, 1, 0] }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.8, ease: 'easeOut' }}
              style={{
                position: 'absolute',
                left: heartCoords.x ? `${heartCoords.x - 45}px` : 'calc(50% - 45px)',
                top: heartCoords.y ? `${heartCoords.y - 45}px` : 'calc(50% - 45px)',
              }}
              className="pointer-events-none z-30"
            >
              <Heart className="w-24 h-24 fill-[#ff167f] text-[#ff167f] drop-shadow-[0_0_25px_#ff167f]" />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Top Control Bar (Mute, Category, Sponsored Badge) */}
        <div
          className={`absolute left-3 right-3 flex items-center justify-between z-20 pointer-events-auto ${
            isFullScreen ? 'top-14' : 'top-3'
          }`}
        >
          <div className="flex items-center gap-1.5">
            {post.isSponsored ? (
              <span className="px-2.5 py-1 text-[11px] font-black text-pink-300 bg-black/60 backdrop-blur-md rounded-full border border-pink-500/50 flex items-center gap-1 shadow-lg">
                <Sparkles className="w-3.5 h-3.5 text-pink-400" />
                <span>प्रायोजित • Sponsored</span>
                {post.adDiscountBadge && (
                  <span className="ml-1 px-1.5 py-0.5 rounded-md bg-rose-500 text-white text-[9px] font-black">
                    {post.adDiscountBadge}
                  </span>
                )}
              </span>
            ) : (
              <>
                {post.category && (
                  <span className="px-2.5 py-1 text-[11px] font-semibold text-purple-200 bg-black/50 backdrop-blur-md rounded-full border border-purple-500/30">
                    #{post.category}
                  </span>
                )}
                <span className="px-2 py-1 text-[10px] font-extrabold text-amber-300 bg-black/50 backdrop-blur-md rounded-full border border-amber-400/30 flex items-center gap-1">
                  <span>🔥</span>
                  <span>{formatCount(post.views || 12400)}</span>
                </span>
              </>
            )}
          </div>
          
          <div className="relative flex items-center gap-1.5 ml-auto">
            {!isFullScreen && onOpenFullScreen && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpenFullScreen(post);
                }}
                onPointerDown={(e) => e.stopPropagation()}
                onPointerUp={(e) => e.stopPropagation()}
                className="h-9 px-2.5 rounded-full bg-black/60 border border-pink-500/50 text-white hover:bg-[#ff167f] hover:border-[#ff167f] backdrop-blur-md flex items-center gap-1 text-[11px] font-bold active:scale-90 transition-all cursor-pointer shadow-lg"
                aria-label="Full Screen"
                title="Mobile Full Screen"
              >
                <Maximize2 className="w-3.5 h-3.5 text-pink-300" />
                <span>Full Screen</span>
              </button>
            )}

            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setShowAudioControls((prev) => !prev);
              }}
              onPointerDown={(e) => e.stopPropagation()}
              onPointerUp={(e) => e.stopPropagation()}
              className={`w-9 h-9 rounded-full backdrop-blur-md border flex items-center justify-center transition-all cursor-pointer ${
                showAudioControls
                  ? 'bg-[#ff167f] border-pink-400 text-white'
                  : 'bg-black/50 border-white/20 text-white hover:bg-black/70'
              }`}
              aria-label="Audio Volume Controls"
              title="Original Audio & Music Volume"
            >
              <Sliders className="w-4 h-4" />
            </button>

            <button
              onClick={toggleMute}
              onPointerDown={(e) => e.stopPropagation()}
              onPointerUp={(e) => e.stopPropagation()}
              className="w-9 h-9 rounded-full bg-black/50 backdrop-blur-md border border-white/20 flex items-center justify-center text-white hover:bg-black/70 active:scale-90 transition-all cursor-pointer"
              aria-label={isMuted ? 'Unmute' : 'Mute'}
            >
              {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-white" />}
            </button>

            {onReportOrBlock && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onReportOrBlock(post);
                }}
                onPointerDown={(e) => e.stopPropagation()}
                onPointerUp={(e) => e.stopPropagation()}
                className="w-9 h-9 rounded-full bg-black/50 backdrop-blur-md border border-white/20 flex items-center justify-center text-zinc-200 hover:bg-rose-600/80 hover:border-rose-400 hover:text-white active:scale-90 transition-all cursor-pointer"
                aria-label="Report or Block Creator"
                title="Report Video or Block User"
              >
                <Flag className="w-4 h-4" />
              </button>
            )}

            {/* Compact Dual-Audio Volume Control Popover */}
            {showAudioControls && (
              <div
                onClick={(e) => e.stopPropagation()}
                onPointerDown={(e) => e.stopPropagation()}
                onPointerUp={(e) => e.stopPropagation()}
                className="absolute right-0 top-11 w-60 p-3 rounded-2xl bg-[#120824]/95 backdrop-blur-xl border border-purple-700/60 shadow-2xl space-y-2.5 z-40 text-left"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-white">Original Video Audio</span>
                  <button
                    type="button"
                    onClick={() => {
                      const next = !preserveOriginal;
                      setPreserveOriginal(next);
                      if (next && isMuted) setIsMuted(false);
                    }}
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold cursor-pointer ${
                      preserveOriginal ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40' : 'bg-white/10 text-zinc-400'
                    }`}
                  >
                    {preserveOriginal ? 'ON' : 'OFF'}
                  </button>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between text-[10px] text-zinc-300">
                    <span>Original Volume</span>
                    <span className="font-mono text-pink-300 font-bold">{Math.round(originalVolume * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={originalVolume}
                    onChange={(e) => {
                      const v = Number(e.target.value);
                      setOriginalVolume(v);
                      if (v > 0 && !preserveOriginal) setPreserveOriginal(true);
                      if (v > 0 && isMuted) setIsMuted(false);
                    }}
                    className="w-full accent-[#ff167f] h-1.5 bg-purple-950 rounded-lg cursor-pointer"
                  />
                </div>

                {resolvedBgAudioUrl && (
                  <div className="space-y-1 pt-1.5 border-t border-purple-800/40">
                    <div className="flex items-center justify-between text-[10px] text-zinc-300">
                      <span className="truncate max-w-[140px]">
                        BG: {post.backgroundMusicTitle || 'Background Music'}
                      </span>
                      <span className="font-mono text-emerald-300 font-bold">{Math.round(bgVolume * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min="0"
                      max="1"
                      step="0.05"
                      value={bgVolume}
                      onChange={(e) => setBgVolume(Number(e.target.value))}
                      className="w-full accent-emerald-400 h-1.5 bg-purple-950 rounded-lg cursor-pointer"
                    />
                  </div>
                )}

                {post.audioLanguage && (
                  <div className="text-[10px] text-purple-300 pt-0.5">
                    Language: <span className="font-semibold text-white">{post.audioLanguage}</span>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Hint Pill */}
        {showControlsHint && (
          <div className="absolute top-14 left-1/2 -translate-x-1/2 px-3 py-1 bg-black/75 backdrop-blur-md rounded-full text-xs font-semibold text-white pointer-events-none">
            {showControlsHint === 'play' && '▶ Playing'}
            {showControlsHint === 'pause' && '⏸ Paused'}
            {showControlsHint === 'muted' && '🔇 Muted'}
            {showControlsHint === 'unmuted' && '🔊 Unmuted'}
          </div>
        )}
      </div>

      {/* Right Actions Bar */}
      <aside className="absolute right-3 bottom-16 z-20 flex flex-col items-center gap-3.5">
        {/* Creator Avatar with Follow Button */}
        <div className="relative mb-1">
          <div className="w-12 h-12 rounded-full p-[2px] bg-gradient-to-tr from-[#ff167f] to-[#7a35ff] shadow-lg">
            <img
              src={post.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80'}
              alt={post.name}
              className="w-full h-full rounded-full object-cover"
            />
          </div>

          <button
            onClick={(e) => {
              e.stopPropagation();
              onFollow(post.id);
            }}
            className={`absolute -bottom-2 left-1/2 -translate-x-1/2 w-5 h-5 rounded-full flex items-center justify-center shadow-md transition-all active:scale-75 ${
              post.isFollowing
                ? 'bg-emerald-500 text-white'
                : 'bg-[#ff167f] text-white hover:scale-110'
            }`}
            title={post.isFollowing ? 'Following' : 'Follow Creator (+2 Coins)'}
          >
            {post.isFollowing ? <Check className="w-3 h-3 stroke-[3]" /> : <Plus className="w-3.5 h-3.5 stroke-[3]" />}
          </button>
        </div>

        {/* Like Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onLike(post.id);
          }}
          className="flex flex-col items-center group active:scale-75 transition-transform"
          aria-label="Like Video"
        >
          <div
            className={`w-11 h-11 rounded-full flex items-center justify-center backdrop-blur-md border transition-all ${
              post.isLiked
                ? 'bg-[#ff167f]/20 border-[#ff167f] text-[#ff167f] shadow-[0_0_15px_rgba(255,22,127,0.5)]'
                : 'bg-black/40 border-white/10 text-white hover:bg-black/60'
            }`}
          >
            <Heart
              className={`w-6 h-6 transition-transform ${
                post.isLiked ? 'fill-[#ff167f] scale-110 animate-bounce' : 'group-hover:scale-110'
              }`}
            />
          </div>
          <span className="text-[11px] font-bold text-white mt-1 drop-shadow-md">
            {formatCount(post.likes)}
          </span>
        </button>

        {/* Comment Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onOpenComments(post.id);
          }}
          className="flex flex-col items-center group active:scale-75 transition-transform"
          aria-label="View Comments"
        >
          <div className="w-11 h-11 rounded-full bg-black/40 hover:bg-black/60 backdrop-blur-md border border-white/10 flex items-center justify-center text-white transition-all">
            <MessageCircle className="w-6 h-6 group-hover:scale-110 transition-transform" />
          </div>
          <span className="text-[11px] font-bold text-white mt-1 drop-shadow-md">
            {formatCount(post.commentsCount)}
          </span>
        </button>

        {/* Bookmark / Save Button */}
        <button
          onClick={handleBookmark}
          className="flex flex-col items-center group active:scale-75 transition-transform"
          aria-label="Save Video"
        >
          <div
            className={`w-11 h-11 rounded-full flex items-center justify-center backdrop-blur-md border transition-all ${
              isSaved
                ? 'bg-amber-500/20 border-amber-400 text-amber-400'
                : 'bg-black/40 border-white/10 text-white hover:bg-black/60'
            }`}
          >
            <Bookmark className={`w-5 h-5 ${isSaved ? 'fill-amber-400' : ''}`} />
          </div>
          <span className="text-[11px] font-bold text-white mt-1 drop-shadow-md">
            {isSaved ? 'Saved' : 'Save'}
          </span>
        </button>

        {/* Share Video Button */}
        <button
          onClick={(e) => {
            e.stopPropagation();
            onShare(post);
          }}
          className="flex flex-col items-center group active:scale-75 transition-transform"
          aria-label="Share Video"
          title="Share Video (वीडियो शेयर करें)"
        >
          <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-[#ff167f]/30 to-[#7a35ff]/30 hover:bg-[#ff167f]/50 backdrop-blur-md border border-[#ff167f]/60 flex items-center justify-center text-white transition-all shadow-[0_0_12px_rgba(255,22,127,0.35)]">
            <Share2 className="w-5 h-5 group-hover:scale-110 transition-transform text-pink-300" />
          </div>
          <span className="text-[11px] font-bold text-white mt-1 drop-shadow-md">
            Share
          </span>
        </button>

        {/* Download with Watermark button */}
        {onDownload && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onDownload(post);
            }}
            className="flex flex-col items-center group active:scale-75 transition-transform"
            aria-label="Download with Short Trending Watermark"
            title="Download Video with Short Trending Watermark"
          >
            <div className="w-11 h-11 rounded-full bg-black/40 hover:bg-black/60 backdrop-blur-md border border-emerald-500/40 flex items-center justify-center text-emerald-400 transition-all">
              <Download className="w-5 h-5 group-hover:scale-110 transition-transform" />
            </div>
            <span className="text-[10px] font-bold text-emerald-300 mt-1 drop-shadow-md">
              Download
            </span>
          </button>
        )}

        {/* 🎬 रील बनाएं (Make Reel / Remix) Button */}
        {canRemix && onRemix && (
          <button
            onClick={(e) => {
              e.stopPropagation();
              onRemix(post);
            }}
            className="flex flex-col items-center group active:scale-75 transition-transform"
            aria-label="Make Reel from this video"
            title="इस शॉर्ट से रील बनाएं (Remix / Duet / Audio)"
          >
            <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-[#ff167f] via-purple-600 to-[#00dfd8] hover:brightness-125 backdrop-blur-md border border-white/40 flex items-center justify-center text-white transition-all shadow-[0_0_20px_rgba(255,22,127,0.7)] animate-pulse">
              <Film className="w-5 h-5 text-white group-hover:scale-110 transition-transform" />
            </div>
            <span className="text-[10px] font-black text-white mt-1 drop-shadow-md text-center leading-tight">
              रील बनाएं
            </span>
            <span className="text-[9px] font-bold text-pink-300">
              🔥 {formatCount(remixesCount)}
            </span>
          </button>
        )}

        {/* Spinning Vinyl Record with Audio Art */}
        <div
          onClick={(e) => {
            e.stopPropagation();
            if (onRemix) onRemix(post);
            else if (onSelectSound) onSelectSound(post.soundTitle || 'Trending Sound');
          }}
          className="relative mt-1 cursor-pointer active:scale-90 transition-transform"
          title="इस शॉर्ट से रील बनाएं या गाना चुनें"
        >
          <div
            className={`w-11 h-11 rounded-full bg-gradient-to-tr from-[#18181b] via-[#27272a] to-[#09090b] p-[6px] border-2 border-purple-400/50 shadow-[0_0_15px_rgba(255,22,127,0.35)] ${
              isPlaying ? 'animate-[spin_4s_linear_infinite]' : ''
            }`}
          >
            {post.avatar ? (
              <img
                src={post.avatar}
                alt={post.name}
                className="w-full h-full rounded-full object-cover border border-white/30"
              />
            ) : (
              <div className="w-full h-full rounded-full bg-gradient-to-tr from-[#ff167f] to-[#7a35ff] flex items-center justify-center text-white text-[9px] font-bold">
                🎵
              </div>
            )}
          </div>
          {isPlaying && (
            <motion.div
              animate={{ y: [-5, -20], x: [-5, -15], opacity: [0.8, 0], scale: [0.8, 1.2] }}
              transition={{ duration: 1.5, repeat: Infinity, ease: 'easeOut' }}
              className="absolute -top-1 -left-2 text-[#ff167f] text-xs pointer-events-none font-bold"
            >
              ♪
            </motion.div>
          )}
        </div>
      </aside>

      {/* Bottom Info Overlay */}
      <div className="absolute left-3 bottom-4 right-16 z-20 text-white pointer-events-none">
        {/* Remix of @user pill & Original Video jump button */}
        {post.remixOf && (
          <div className="flex items-center gap-1.5 mb-1.5 flex-wrap pointer-events-auto">
            <span className="px-2.5 py-0.5 rounded-full bg-[#ff167f]/30 border border-[#ff167f]/70 text-pink-200 text-[11px] font-extrabold flex items-center gap-1 shadow-[0_0_12px_rgba(255,22,127,0.4)]">
              <Repeat className="w-3 h-3 text-[#ff167f]" />
              <span>Remix of @{post.remixOf.user}</span>
            </span>
            {onViewOriginalVideo && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  onViewOriginalVideo(post.remixOf!.id);
                }}
                className="px-2 py-0.5 rounded-full bg-purple-900/90 hover:bg-purple-800 border border-purple-500/50 text-purple-200 hover:text-white text-[10px] font-bold flex items-center gap-1 transition-all active:scale-95 cursor-pointer shadow-md"
              >
                <span>👁️ Original Video</span>
              </button>
            )}
          </div>
        )}

        {/* Creator Name & Verified + Share Video Button next to user */}
        <div className="flex items-center gap-1.5 mb-1 pointer-events-auto flex-wrap">
          <span className="font-bold text-sm sm:text-base hover:underline cursor-pointer">
            @{post.user}
          </span>
          <span className="w-4 h-4 rounded-full bg-[#ff167f] text-white flex items-center justify-center text-[9px] font-black">
            ✓
          </span>

          {/* Remixes Count Badge */}
          {canRemix && onRemix && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onRemix(post);
              }}
              className="px-2 py-0.5 rounded-full bg-amber-500/20 hover:bg-amber-500/30 border border-amber-500/40 text-amber-300 text-[10px] font-extrabold flex items-center gap-1 transition-all active:scale-95 cursor-pointer"
              title="Click to Remix this video"
            >
              <span>🔥</span>
              <span>{formatCount(remixesCount)} Remixes</span>
            </button>
          )}
        </div>

        {/* Caption */}
        <p className="text-xs sm:text-sm text-zinc-100 line-clamp-2 mb-1.5 leading-snug drop-shadow-md pointer-events-auto">
          {post.caption}
        </p>

        {/* Sponsored Ad CTA Action Button */}
        {post.isSponsored && (
          <div className="mb-2 pointer-events-auto">
            <button
              onClick={(e) => {
                e.stopPropagation();
                if (onOpenAdAction) {
                  onOpenAdAction({
                    brandName: post.adBrandName || post.name,
                    brandLogo: post.adBrandLogo || post.avatar || '',
                    headline: post.adHeadline || post.caption,
                    caption: post.caption,
                    mediaUrl: post.imageUrl || post.videoUrl || undefined,
                    ctaText: post.adCtaText || '🛍️ अभी खरीदें (Shop Now)',
                    ctaUrl: post.adCtaUrl || 'https://www.trending.app',
                    discountCode: post.adDiscountCode,
                    discountBadge: post.adDiscountBadge,
                    placement: 'reel',
                    campaignId: post.adCampaignId,
                    providerSource: post.adProviderSource,
                  });
                }
              }}
              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-[#ff167f] via-[#b82eff] to-[#7a35ff] hover:opacity-95 text-white font-black text-xs shadow-[0_0_15px_rgba(255,22,127,0.4)] flex items-center gap-1.5 cursor-pointer active:scale-95 transition-all"
            >
              <span>{post.adCtaText || '🛍️ अभी खरीदें (Shop Now)'}</span>
              <ExternalLink className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Clickable Hashtags */}
        {post.tags && (
          <div className="flex flex-wrap gap-1.5 mb-2 pointer-events-auto">
            {post.tags.split(' ').map((tag, idx) => (
              <span
                key={idx}
                onClick={() => onSelectTag && onSelectTag(tag)}
                className="text-[11px] font-semibold text-purple-300 hover:text-[#ff167f] cursor-pointer transition-colors"
              >
                {tag}
              </span>
            ))}
          </div>
        )}

        {/* Soundtrack Pill & Quick Reel Action Button */}
        <div className="flex items-center gap-2 flex-wrap pointer-events-auto">
          <div
            onClick={(e) => {
              e.stopPropagation();
              if (onRemix) onRemix(post);
              else if (onSelectSound) onSelectSound(post.soundTitle || 'Trending Sound');
            }}
            className="flex items-center gap-2 px-2.5 py-1 rounded-full bg-black/40 backdrop-blur-md border border-purple-500/30 w-fit max-w-[190px] sm:max-w-[230px] cursor-pointer hover:bg-black/60 hover:border-emerald-400/60 transition-all active:scale-95"
            title="इस ऑडियो पर रील बनाएं (Use Soundtrack to make Reel)"
          >
            <Music className="w-3.5 h-3.5 text-[#ff167f] shrink-0 animate-bounce" />
            <span className="text-[11px] text-zinc-200 truncate font-medium">
              {post.soundTitle || 'Original Audio - Trending Mix'}
            </span>
          </div>

          {canRemix && onRemix && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onRemix(post);
              }}
              className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-gradient-to-r from-[#ff167f] via-purple-600 to-[#00dfd8] hover:brightness-110 active:scale-95 text-white font-extrabold text-[11px] cursor-pointer shadow-[0_0_12px_rgba(255,22,127,0.5)] border border-white/30 transition-all"
              title="इस शॉर्ट वीडियो पर रील बनाएं (Make Reel from this Short)"
            >
              <Repeat className="w-3.5 h-3.5 animate-spin-slow" />
              <span>रील बनाएं</span>
            </button>
          )}
        </div>
      </div>

      {/* Bottom Progress Scrubber (Click/Tap to Seek) */}
      <div
        onClick={(e) => {
          e.stopPropagation();
          const video = videoRef.current;
          if (!video || !video.duration) return;
          const rect = e.currentTarget.getBoundingClientRect();
          const ratio = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
          video.currentTime = ratio * video.duration;
          setProgress(ratio * 100);
        }}
        onPointerDown={(e) => e.stopPropagation()}
        onPointerUp={(e) => e.stopPropagation()}
        className="absolute bottom-0 left-0 right-0 h-2.5 flex items-end bg-transparent z-30 cursor-pointer"
      >
        <div className="w-full h-1 bg-white/15">
          <div
            className="h-full bg-gradient-to-r from-[#ff167f] to-[#7a35ff] transition-all duration-100"
            style={{ width: `${progress}%` }}
          />
        </div>
      </div>
    </article>
  );
};
