import React, { useState, useRef, useEffect } from 'react';
import { PostItem } from '../types';
import {
  Heart,
  MessageCircle,
  Send,
  Bookmark,
  MoreHorizontal,
  Volume2,
  VolumeX,
  Play,
  Pause,
  Music,
  Share2,
  Sparkles,
  Check,
  ExternalLink,
  Sliders,
  Maximize2,
  Flag,
  ShieldBan,
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { AdActionDetails } from './AdActionModal';
import { audioPreviewEngine } from '../utils/audioPreview';
import { attachAudioVideoSync, isVideoUrl, synthPatternToWavUrl } from '../utils/mediaAudioSync';
import confetti from 'canvas-confetti';

interface InstagramPostCardProps {
  post: PostItem;
  currentUser: { username: string; name: string; avatarUrl?: string };
  onLike: (id: string | number) => void;
  onOpenComments: (id: string | number) => void;
  onShare: (post: PostItem) => void;
  onRemix?: (post: PostItem) => void;
  onSelectTag?: (tag: string) => void;
  onOpenStoryForUser?: (username: string) => void;
  onAddCommentDirect?: (postId: string | number, text: string) => void;
  onToast: (msg: string, type?: 'success' | 'error' | 'info' | 'coin') => void;
  onOpenAdAction?: (details: AdActionDetails) => void;
  onOpenFullScreen?: (post: PostItem) => void;
  onReportOrBlock?: (post: PostItem) => void;
}

export const InstagramPostCard: React.FC<InstagramPostCardProps> = ({
  post,
  currentUser,
  onLike,
  onOpenComments,
  onShare,
  onRemix,
  onSelectTag,
  onOpenStoryForUser,
  onAddCommentDirect,
  onToast,
  onOpenAdAction,
  onOpenFullScreen,
  onReportOrBlock,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [preserveOriginal, setPreserveOriginal] = useState<boolean>(post.preserveOriginalAudio !== false);
  const [originalVolume, setOriginalVolume] = useState<number>(
    typeof post.originalAudioVolume === 'number' ? post.originalAudioVolume : 1
  );
  const [bgVolume, setBgVolume] = useState<number>(
    typeof post.backgroundMusicVolume === 'number' ? post.backgroundMusicVolume : 0.35
  );
  const [showAudioMixer, setShowAudioMixer] = useState(false);
  const [isSaved, setIsSaved] = useState(post.isSaved || false);
  const [showHeartPop, setShowHeartPop] = useState(false);
  const [quickComment, setQuickComment] = useState('');
  const [showMoreMenu, setShowMoreMenu] = useState(false);

  const videoRef = useRef<HTMLVideoElement>(null);
  const bgAudioRef = useRef<HTMLAudioElement>(null);
  const lastTapRef = useRef<number>(0);

  const isVideo = isVideoUrl(post.videoUrl);
  const resolvedBgAudioUrl =
    post.backgroundMusicUrl ||
    (post.backgroundMusicSynthPattern && post.backgroundMusicSynthPattern.length > 0
      ? synthPatternToWavUrl(post.backgroundMusicSynthPattern)
      : null);

  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      video.muted = isMuted || !preserveOriginal || originalVolume <= 0;
      video.volume = Math.max(0, Math.min(1, originalVolume));
    }
    const bgAudio = bgAudioRef.current;
    if (bgAudio) {
      bgAudio.muted = isMuted;
      bgAudio.volume = Math.max(0, Math.min(1, bgVolume));
    }
  }, [isMuted, preserveOriginal, originalVolume, bgVolume]);

  useEffect(() => {
    const video = videoRef.current;
    const bgAudio = bgAudioRef.current;
    if (!video || !bgAudio || !resolvedBgAudioUrl) return;
    return attachAudioVideoSync(video, bgAudio, {
      backgroundVolume: bgVolume,
      isMuted,
    });
  }, [resolvedBgAudioUrl]);

  // Toggle play/pause for video
  const togglePlay = () => {
    const video = videoRef.current;
    if (!video) return;
    if (!video.paused) {
      video.pause();
      if (bgAudioRef.current) bgAudioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioPreviewEngine.stop();
      video.muted = isMuted || !preserveOriginal || originalVolume <= 0;
      video.volume = Math.max(0, Math.min(1, originalVolume));
      video
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {
          // Retry muted only if browser blocks audio, and immediately show muted state
          video.muted = true;
          setIsMuted(true);
          video.play().then(() => setIsPlaying(true)).catch(() => {});
        });
    }
  };

  const singleTapTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const openFullScreenView = () => {
    if (videoRef.current && !videoRef.current.paused) {
      videoRef.current.pause();
      setIsPlaying(false);
    }
    if (bgAudioRef.current) {
      bgAudioRef.current.pause();
    }
    if (onOpenFullScreen) {
      onOpenFullScreen(post);
    }
  };

  // Double tap to like (Instagram/TikTok gesture); single tap opens full-screen TikTok/Vigo view
  const handleMediaClick = () => {
    const now = Date.now();
    const DOUBLE_TAP_DELAY = 250;
    if (now - lastTapRef.current < DOUBLE_TAP_DELAY) {
      if (singleTapTimerRef.current) {
        clearTimeout(singleTapTimerRef.current);
        singleTapTimerRef.current = null;
      }
      lastTapRef.current = 0;
      if (!post.isLiked) {
        onLike(post.id);
      }
      setShowHeartPop(true);
      setTimeout(() => setShowHeartPop(false), 900);
      confetti({
        particleCount: 25,
        spread: 60,
        origin: { y: 0.7 },
        colors: ['#ff167f', '#ff758c', '#ffffff'],
      });
      return;
    }

    lastTapRef.current = now;
    singleTapTimerRef.current = setTimeout(() => {
      singleTapTimerRef.current = null;
      if (onOpenFullScreen) {
        openFullScreenView();
      } else if (isVideo) {
        togglePlay();
      }
    }, DOUBLE_TAP_DELAY);
  };

  const handleToggleSave = () => {
    setIsSaved((prev) => !prev);
    onToast(isSaved ? 'Post removed from saved' : 'Post saved to collection! 📌', 'info');
  };

  const handlePostQuickComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickComment.trim()) return;
    if (onAddCommentDirect) {
      onAddCommentDirect(post.id, quickComment.trim());
      setQuickComment('');
      onToast('Comment posted! 💬', 'success');
    } else {
      onOpenComments(post.id);
    }
  };

  return (
    <article className="w-full bg-[#0d0718] border-b border-purple-950/40 pb-3 mb-2">
      {/* 1. Header: Avatar, Username, Audio/Location, 3-dots */}
      <div className="flex items-center justify-between px-3.5 py-2.5">
        <div
          className="flex items-center gap-2.5 cursor-pointer group"
          onClick={() => onOpenStoryForUser && onOpenStoryForUser(post.user)}
        >
          {/* Gradient story ring */}
          <div className="p-[2px] rounded-full bg-gradient-to-tr from-[#ff167f] via-[#c026d3] to-[#fbbf24] shadow-[0_0_8px_rgba(255,22,127,0.3)] group-hover:scale-105 transition-transform">
            <div className="p-[1.5px] bg-[#0d0718] rounded-full">
              <img
                src={post.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100&auto=format&fit=crop&q=80'}
                alt={post.name}
                className="w-9 h-9 rounded-full object-cover"
              />
            </div>
          </div>

          <div className="flex flex-col">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-bold text-white group-hover:text-pink-400 transition-colors">
                {post.adBrandName || post.name || post.user}
              </span>
              <span className="w-3.5 h-3.5 rounded-full bg-[#3897f0] text-white flex items-center justify-center text-[8px] font-black">
                ✓
              </span>
              {post.adDiscountBadge && (
                <span className="px-1.5 py-0.2 rounded bg-rose-500 text-white font-black text-[9px] shadow-sm">
                  {post.adDiscountBadge}
                </span>
              )}
            </div>
            {post.isSponsored ? (
              <span className="text-[10px] text-pink-300 font-bold flex items-center gap-1">
                <Sparkles className="w-2.5 h-2.5 text-pink-400" />
                प्रायोजित • Sponsored Ad
              </span>
            ) : post.soundTitle ? (
              <div className="flex items-center gap-1 text-[10px] text-zinc-400">
                <Music className="w-2.5 h-2.5 text-pink-400" />
                <span className="truncate max-w-[180px]">{post.soundTitle}</span>
              </div>
            ) : (
              <span className="text-[10px] text-zinc-400">Trending India</span>
            )}
          </div>
        </div>

        {/* 3 dots menu */}
        <div className="relative">
          <button
            onClick={() => setShowMoreMenu((prev) => !prev)}
            className="p-1.5 text-zinc-400 hover:text-white rounded-full hover:bg-white/5 active:scale-90 transition-transform cursor-pointer"
            aria-label="More options"
          >
            <MoreHorizontal className="w-4 h-4" />
          </button>

          {showMoreMenu && (
            <div className="absolute right-0 top-8 z-30 w-44 rounded-xl bg-[#1a0f30] border border-purple-800/50 shadow-2xl p-1 text-xs text-white space-y-0.5 animate-in fade-in zoom-in-95">
              <button
                onClick={() => {
                  onShare(post);
                  setShowMoreMenu(false);
                }}
                className="w-full text-left px-3 py-2 rounded-lg hover:bg-purple-900/40 flex items-center gap-2"
              >
                <Share2 className="w-3.5 h-3.5 text-pink-400" />
                <span>Share via WhatsApp</span>
              </button>
              {onRemix && post.allowRemix !== false && (
                <button
                  onClick={() => {
                    onRemix(post);
                    setShowMoreMenu(false);
                  }}
                  className="w-full text-left px-3 py-2 rounded-lg hover:bg-purple-900/40 flex items-center gap-2"
                >
                  <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                  <span>Remix this post</span>
                </button>
              )}
              <button
                onClick={() => {
                  navigator.clipboard?.writeText(window.location.href);
                  onToast('Link copied to clipboard! 📋', 'success');
                  setShowMoreMenu(false);
                }}
                className="w-full text-left px-3 py-2 rounded-lg hover:bg-purple-900/40"
              >
                Copy Link
              </button>
              {onReportOrBlock && (
                <>
                  <button
                    onClick={() => {
                      onReportOrBlock(post);
                      setShowMoreMenu(false);
                    }}
                    className="w-full text-left px-3 py-2 rounded-lg hover:bg-rose-900/40 text-amber-300 flex items-center gap-2 cursor-pointer"
                  >
                    <Flag className="w-3.5 h-3.5 text-amber-400" />
                    <span>Report Video</span>
                  </button>
                  {post.user.toLowerCase() !== currentUser.username.toLowerCase() && (
                    <button
                      onClick={() => {
                        onReportOrBlock(post);
                        setShowMoreMenu(false);
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg hover:bg-rose-900/40 text-rose-300 flex items-center gap-2 cursor-pointer"
                    >
                      <ShieldBan className="w-3.5 h-3.5 text-rose-400" />
                      <span>Block @{post.user}</span>
                    </button>
                  )}
                </>
              )}
              <button
                onClick={() => {
                  setShowMoreMenu(false);
                }}
                className="w-full text-left px-3 py-2 rounded-lg hover:bg-white/5 text-zinc-400"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 2. Media Area (Video or Photo with double-tap heart) */}
      <div
        className="relative w-full aspect-square sm:aspect-[4/5] bg-black overflow-hidden flex items-center justify-center cursor-pointer select-none"
        onClick={handleMediaClick}
      >
        {isVideo ? (
          <>
            <video
              ref={videoRef}
              src={post.videoUrl || undefined}
              poster={post.thumbnailUrl || post.imageUrl || undefined}
              playsInline
              loop
              preload="auto"
              muted={isMuted || !preserveOriginal || originalVolume <= 0}
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
              className="w-full h-full object-cover"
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
        ) : (
          <img
            src={post.imageUrl || post.thumbnailUrl || 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?w=900&auto=format&fit=crop&q=80'}
            alt={post.caption}
            className="w-full h-full object-cover"
            loading="lazy"
          />
        )}

        {/* Center play prompt when video is paused */}
        {isVideo && !isPlaying && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/20 pointer-events-none">
            <div className="w-14 h-14 rounded-full bg-black/60 backdrop-blur-md border border-white/25 flex items-center justify-center text-white shadow-xl">
              <Play className="w-7 h-7 fill-white ml-0.5" />
            </div>
          </div>
        )}

        {/* Full-Screen TikTok/Vigo Watch Badge */}
        {onOpenFullScreen && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              openFullScreenView();
            }}
            className="absolute bottom-3 left-3 z-10 px-2.5 py-1 rounded-full bg-black/65 hover:bg-[#ff167f] backdrop-blur-md border border-white/20 text-white text-[10px] font-bold flex items-center gap-1 active:scale-95 transition-all cursor-pointer"
            aria-label="Open Full Screen"
          >
            <Maximize2 className="w-3 h-3" />
            <span>Full Screen</span>
          </button>
        )}

        {/* Video play/pause, mute/unmute & original/BG audio volume controls */}
        {isVideo && (
          <div
            className="absolute bottom-3 right-3 flex items-center gap-1.5 z-10 pointer-events-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={togglePlay}
              className="p-1.5 rounded-full bg-black/60 backdrop-blur-md text-white border border-white/20 hover:scale-105 active:scale-90 transition-transform cursor-pointer"
              aria-label={isPlaying ? 'Pause' : 'Play'}
              title={isPlaying ? 'Pause' : 'Play Inline'}
            >
              {isPlaying ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5 fill-white" />}
            </button>

            <button
              type="button"
              onClick={() => setShowAudioMixer((prev) => !prev)}
              className={`p-1.5 rounded-full backdrop-blur-md border transition-transform cursor-pointer ${
                showAudioMixer
                  ? 'bg-[#ff167f] border-pink-400 text-white'
                  : 'bg-black/60 border-white/20 text-white hover:scale-105'
              }`}
              title="Audio Volume Controls"
            >
              <Sliders className="w-3.5 h-3.5" />
            </button>

            <button
              type="button"
              onClick={() => setIsMuted((prev) => !prev)}
              className="p-1.5 rounded-full bg-black/60 backdrop-blur-md text-white border border-white/20 hover:scale-105 active:scale-90 transition-transform cursor-pointer"
              aria-label={isMuted ? 'Unmute' : 'Mute'}
            >
              {isMuted ? <VolumeX className="w-3.5 h-3.5 text-rose-400" /> : <Volume2 className="w-3.5 h-3.5 text-white" />}
            </button>

            {showAudioMixer && (
              <div className="absolute bottom-10 right-0 w-56 p-3 rounded-2xl bg-[#120824]/95 backdrop-blur-xl border border-purple-700/60 shadow-2xl space-y-2 z-30">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-white">Original Audio</span>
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
                  <div className="flex justify-between text-[10px] text-zinc-300">
                    <span>Volume</span>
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
                  <div className="space-y-1 pt-1 border-t border-purple-800/40">
                    <div className="flex justify-between text-[10px] text-zinc-300">
                      <span className="truncate max-w-[130px]">{post.backgroundMusicTitle || 'BG Music'}</span>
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
              </div>
            )}
          </div>
        )}

        {/* Double-tap animated heart pop */}
        <AnimatePresence>
          {showHeartPop && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: [0, 1.25, 1], opacity: [0, 1, 0.9] }}
              exit={{ scale: 1.4, opacity: 0 }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
              className="absolute pointer-events-none z-20"
            >
              <Heart className="w-24 h-24 text-rose-500 fill-rose-500 drop-shadow-[0_0_24px_rgba(244,63,94,0.9)]" />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Sponsored Ad Action Bar */}
      {post.isSponsored && (
        <div
          onClick={() => {
            if (onOpenAdAction) {
              onOpenAdAction({
                brandName: post.adBrandName || post.name || post.user,
                brandLogo: post.adBrandLogo || post.avatar || '',
                headline: post.adHeadline || post.caption,
                caption: post.caption,
                mediaUrl: post.imageUrl || post.videoUrl || undefined,
                ctaText: post.adCtaText || '🛍️ अभी खरीदें (Shop Now)',
                ctaUrl: post.adCtaUrl || 'https://www.trending.app',
                discountCode: post.adDiscountCode,
                discountBadge: post.adDiscountBadge,
                placement: 'post',
                campaignId: post.adCampaignId,
                providerSource: post.adProviderSource,
              });
            }
          }}
          className="w-full px-4 py-2.5 bg-gradient-to-r from-pink-600/30 via-purple-600/30 to-indigo-600/30 border-y border-pink-500/30 flex items-center justify-between cursor-pointer hover:bg-pink-600/40 transition-colors"
        >
          <div className="flex items-center gap-2">
            <span className="text-xs font-black text-white">{post.adHeadline || 'विशेष प्रायोजित ऑफर'}</span>
            {post.adDiscountCode && (
              <span className="px-2 py-0.5 rounded bg-amber-500/20 text-amber-300 font-mono text-[10px] font-bold border border-amber-500/30">
                Code: {post.adDiscountCode}
              </span>
            )}
          </div>
          <div className="flex items-center gap-1 text-xs font-black text-pink-300">
            <span>{post.adCtaText || 'Shop Now'}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </div>
        </div>
      )}

      {/* 3. Instagram Action Bar (Heart, Comment, Share, Bookmark) */}
      <div className="px-3.5 pt-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          {/* Like */}
          <button
            onClick={() => onLike(post.id)}
            className="text-white hover:text-rose-500 active:scale-75 transition-all cursor-pointer"
            aria-label="Like"
          >
            <Heart
              className={`w-6 h-6 transition-colors ${
                post.isLiked ? 'fill-[#ff167f] text-[#ff167f] scale-110' : 'text-zinc-200'
              }`}
            />
          </button>

          {/* Comment */}
          <button
            onClick={() => onOpenComments(post.id)}
            className="text-zinc-200 hover:text-white active:scale-75 transition-all cursor-pointer"
            aria-label="Comment"
          >
            <MessageCircle className="w-6 h-6" />
          </button>

          {/* Share / Direct send */}
          <button
            onClick={() => onShare(post)}
            className="text-zinc-200 hover:text-pink-400 active:scale-75 transition-all cursor-pointer"
            aria-label="Share"
          >
            <Send className="w-6 h-6 -rotate-12" />
          </button>
        </div>

        {/* Bookmark / Save */}
        <button
          onClick={handleToggleSave}
          className="text-zinc-200 hover:text-amber-400 active:scale-75 transition-all cursor-pointer"
          aria-label="Save"
        >
          <Bookmark className={`w-6 h-6 ${isSaved ? 'fill-amber-400 text-amber-400' : ''}`} />
        </button>
      </div>

      {/* 4. Likes Counter */}
      <div className="px-3.5 pt-2">
        <span className="text-xs font-bold text-white">
          {(post.likes || 1200).toLocaleString('en-IN')} likes
        </span>
      </div>

      {/* 5. Caption & Tags */}
      <div className="px-3.5 pt-1 space-y-1">
        <p className="text-xs text-zinc-200 leading-snug">
          <span className="font-bold text-white mr-1.5">{post.user}</span>
          <span>{post.caption}</span>
        </p>

        {post.tags && (
          <div className="flex flex-wrap gap-1 text-[11px] font-semibold text-[#0095f6]">
            {post.tags.split(' ').map((tag, idx) => (
              <span
                key={idx}
                onClick={() => onSelectTag && onSelectTag(tag)}
                className="cursor-pointer hover:underline"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* 6. Comments Preview & Link */}
      <div className="px-3.5 pt-1.5">
        <button
          onClick={() => onOpenComments(post.id)}
          className="text-xs text-zinc-400 hover:text-zinc-300 font-medium cursor-pointer"
        >
          View all {post.commentsCount || 18} comments
        </button>
      </div>

      {/* 7. Quick Inline Comment Input */}
      <form onSubmit={handlePostQuickComment} className="px-3.5 pt-2 flex items-center gap-2">
        <img
          src={currentUser.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=60&auto=format&fit=crop&q=80'}
          alt={currentUser.name}
          className="w-6 h-6 rounded-full object-cover"
        />
        <input
          type="text"
          value={quickComment}
          onChange={(e) => setQuickComment(e.target.value)}
          placeholder="Add a comment..."
          className="flex-1 bg-transparent text-xs text-white placeholder-zinc-500 focus:outline-none"
        />
        {quickComment.trim() && (
          <button
            type="submit"
            className="text-xs font-bold text-[#ff167f] hover:text-pink-400 active:scale-95 transition-transform cursor-pointer"
          >
            Post
          </button>
        )}
      </form>

      {/* 8. Timestamp */}
      <div className="px-3.5 pt-1">
        <span className="text-[10px] text-zinc-500 uppercase tracking-wider font-semibold">
          2 hours ago • Trending
        </span>
      </div>
    </article>
  );
};
