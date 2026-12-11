import React, { useState, useRef, useEffect, useCallback } from 'react';
import { PostItem } from '../types';
import { VideoCard } from './VideoCard';
import { ArrowLeft, ChevronUp, ChevronDown, Maximize2, Search, X } from 'lucide-react';
import { TranslationStrings } from '../i18n/translations';
import { AdActionDetails } from './AdActionModal';
import { audioPreviewEngine } from '../utils/audioPreview';
import { enterMobileFullscreen, exitMobileFullscreen } from '../utils/fullscreen';

interface FullScreenVideoViewerProps {
  isOpen: boolean;
  posts: PostItem[];
  initialPostId: string | number | null;
  categoriesList?: { id: string; label: string }[];
  feedCategory?: string;
  onSelectCategory?: (category: string) => void;
  onClose: () => void;
  onOpenSearch?: () => void;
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
  onView?: (post: PostItem, durationSec: number) => void;
  onOpenAdAction?: (details: AdActionDetails) => void;
  onReportOrBlock?: (post: PostItem) => void;
  t: TranslationStrings;
}

export const FullScreenVideoViewer: React.FC<FullScreenVideoViewerProps> = ({
  isOpen,
  posts,
  initialPostId,
  categoriesList,
  feedCategory,
  onSelectCategory,
  onClose,
  onOpenSearch,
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
  onView,
  onOpenAdAction,
  onReportOrBlock,
  t,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [showSwipeHint, setShowSwipeHint] = useState(true);

  const touchStartY = useRef<number | null>(null);
  const touchStartX = useRef<number | null>(null);
  const isSwiping = useRef(false);
  const lastScrollTime = useRef(0);

  const handleClose = useCallback(() => {
    exitMobileFullscreen();
    onClose();
  }, [onClose]);

  // Lock background page scroll and stop audio previews while full-screen viewer is open
  useEffect(() => {
    if (!isOpen) return;
    audioPreviewEngine.stop();
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
      exitMobileFullscreen();
    };
  }, [isOpen]);

  // Keep itemRefs synced
  useEffect(() => {
    itemRefs.current = itemRefs.current.slice(0, posts.length);
  }, [posts.length]);

  // Jump directly to clicked post when viewer opens, initialPostId changes, or category switches
  useEffect(() => {
    if (!isOpen || posts.length === 0) return;
    const foundIndex = initialPostId !== null
      ? posts.findIndex((p) => String(p.id) === String(initialPostId))
      : 0;
    const targetIdx = foundIndex >= 0 ? foundIndex : 0;
    setActiveIndex(targetIdx);

    requestAnimationFrame(() => {
      const targetElem = itemRefs.current[targetIdx];
      if (targetElem && containerRef.current) {
        targetElem.scrollIntoView({ behavior: 'auto', block: 'start' });
      }
    });
  }, [isOpen, initialPostId, feedCategory, posts.length]);

  // Hide swipe hint automatically
  useEffect(() => {
    if (!isOpen) return;
    setShowSwipeHint(true);
    const timer = setTimeout(() => setShowSwipeHint(false), 3500);
    return () => clearTimeout(timer);
  }, [isOpen]);

  // Record view milestone after 2.5s focused playback
  useEffect(() => {
    if (!isOpen) return;
    if (activeIndex > 0) setShowSwipeHint(false);
    const currentPost = posts[activeIndex];
    if (currentPost && onView) {
      const viewTimer = setTimeout(() => {
        onView(currentPost, 3);
      }, 2500);
      return () => clearTimeout(viewTimer);
    }
  }, [isOpen, activeIndex, posts, onView]);

  const scrollToIndex = useCallback(
    (index: number) => {
      if (index < 0 || index >= posts.length) return;
      const targetElem = itemRefs.current[index];
      if (targetElem && containerRef.current) {
        targetElem.scrollIntoView({ behavior: 'smooth', block: 'start' });
        setActiveIndex(index);
      }
    },
    [posts.length]
  );

  const handleNext = useCallback(() => {
    if (activeIndex < posts.length - 1) {
      scrollToIndex(activeIndex + 1);
    }
  }, [activeIndex, posts.length, scrollToIndex]);

  const handlePrev = useCallback(() => {
    if (activeIndex > 0) {
      scrollToIndex(activeIndex - 1);
    }
  }, [activeIndex, scrollToIndex]);

  // Track visible reel via IntersectionObserver
  useEffect(() => {
    if (!isOpen) return;
    const container = containerRef.current;
    if (!container || posts.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = Number(entry.target.getAttribute('data-index'));
            if (!isNaN(index)) {
              setActiveIndex(index);
            }
          }
        });
      },
      {
        root: container,
        threshold: 0.6,
      }
    );

    itemRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => observer.disconnect();
  }, [isOpen, posts]);

  // Keyboard shortcuts (Escape to exit, ArrowUp/ArrowDown for desktop)
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      const activeTag = document.activeElement?.tagName.toLowerCase();
      if (activeTag === 'input' || activeTag === 'textarea') return;

      if (e.key === 'Escape') {
        e.preventDefault();
        handleClose();
      } else if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === 'j') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp' || e.key === 'k') {
        e.preventDefault();
        handlePrev();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, handleNext, handlePrev, handleClose]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
    touchStartX.current = e.touches[0].clientX;
    isSwiping.current = true;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!isSwiping.current || touchStartY.current === null || touchStartX.current === null) return;
    const deltaY = touchStartY.current - e.changedTouches[0].clientY;
    const deltaX = touchStartX.current - e.changedTouches[0].clientX;
    touchStartY.current = null;
    touchStartX.current = null;
    isSwiping.current = false;

    if (Math.abs(deltaY) > Math.abs(deltaX) && Math.abs(deltaY) > 40) {
      const now = Date.now();
      if (now - lastScrollTime.current < 320) return;
      lastScrollTime.current = now;
      if (deltaY > 0) handleNext();
      else handlePrev();
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    const now = Date.now();
    if (now - lastScrollTime.current < 380) return;
    if (Math.abs(e.deltaY) > 25) {
      lastScrollTime.current = now;
      if (e.deltaY > 0) handleNext();
      else handlePrev();
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[45] bg-black flex flex-col items-center justify-center select-none animate-in fade-in duration-150">
      {/* Main Full-Screen Mobile & Centered Desktop TikTok/Vigo Viewport */}
      <div className="relative w-full h-[100dvh] sm:max-w-[460px] sm:h-[calc(100dvh-20px)] sm:rounded-3xl overflow-hidden bg-black sm:border sm:border-purple-900/50 shadow-2xl flex flex-col pb-[env(safe-area-inset-bottom)]">
        {/* Floating TikTok / Vigo Video Top Navigation Bar */}
        <div className="absolute top-0 left-0 right-0 z-30 pt-[max(10px,env(safe-area-inset-top))] pb-4 px-3 bg-gradient-to-b from-black/80 via-black/40 to-transparent flex items-center justify-between gap-2 pointer-events-none">
          {/* Back button */}
          <button
            type="button"
            onClick={handleClose}
            className="w-9 h-9 rounded-full bg-black/55 hover:bg-black/80 backdrop-blur-md border border-white/20 text-white flex items-center justify-center active:scale-90 transition-all cursor-pointer pointer-events-auto shrink-0"
            aria-label="Exit Full Screen"
            title="Back"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>

          {/* Center TikTok / Vigo Feed Tabs */}
          {onSelectCategory && feedCategory ? (
            <div className="flex items-center justify-center gap-4 pointer-events-auto overflow-x-auto no-scrollbar">
              <button
                type="button"
                onClick={() => onSelectCategory('Following')}
                className={`text-xs font-extrabold transition-all cursor-pointer relative pb-1 whitespace-nowrap ${
                  feedCategory === 'Following'
                    ? 'text-white'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                <span>Following</span>
                {feedCategory === 'Following' && (
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-5 h-0.5 rounded-full bg-[#ff167f]" />
                )}
              </button>

              <button
                type="button"
                onClick={() => onSelectCategory('For You')}
                className={`text-sm font-black transition-all cursor-pointer relative pb-1 whitespace-nowrap ${
                  feedCategory === 'For You'
                    ? 'text-white'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                <span>{t.forYou || 'For You'}</span>
                {feedCategory === 'For You' && (
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-6 h-0.5 rounded-full bg-gradient-to-r from-[#ff167f] to-[#7a35ff]" />
                )}
              </button>

              <button
                type="button"
                onClick={() => onSelectCategory('Trending')}
                className={`text-xs font-extrabold transition-all cursor-pointer relative pb-1 whitespace-nowrap ${
                  feedCategory === 'Trending'
                    ? 'text-amber-300'
                    : 'text-white/60 hover:text-white'
                }`}
              >
                <span>🔥 Trending</span>
                {feedCategory === 'Trending' && (
                  <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-5 h-0.5 rounded-full bg-amber-400" />
                )}
              </button>
            </div>
          ) : (
            <div className="px-3 py-1 rounded-full bg-black/50 backdrop-blur-md border border-white/15 text-xs font-bold text-white pointer-events-auto">
              Full Screen Reels
            </div>
          )}

          {/* Right Quick Controls: Native Fullscreen, Search & Close */}
          <div className="flex items-center gap-1.5 pointer-events-auto shrink-0">
            <button
              type="button"
              onClick={() => enterMobileFullscreen()}
              className="w-9 h-9 rounded-full bg-black/55 hover:bg-[#ff167f] backdrop-blur-md border border-white/20 text-white flex items-center justify-center active:scale-90 transition-all cursor-pointer"
              aria-label="Device Full Screen"
              title="True Device Full Screen"
            >
              <Maximize2 className="w-4 h-4" />
            </button>
            {onOpenSearch && (
              <button
                type="button"
                onClick={() => {
                  handleClose();
                  onOpenSearch();
                }}
                className="w-9 h-9 rounded-full bg-black/55 hover:bg-black/80 backdrop-blur-md border border-white/20 text-white flex items-center justify-center active:scale-90 transition-all cursor-pointer"
                aria-label="Search Videos"
                title="Search"
              >
                <Search className="w-4 h-4" />
              </button>
            )}
            <button
              type="button"
              onClick={handleClose}
              className="w-9 h-9 rounded-full bg-black/55 hover:bg-black/80 backdrop-blur-md border border-white/20 text-white flex items-center justify-center active:scale-90 transition-all cursor-pointer"
              aria-label="Close Full Screen"
              title="Close"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Snap Vertical Reels Scroller */}
        {posts.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-zinc-300 space-y-3">
            <p className="text-sm">No videos available in this category yet.</p>
            {onSelectCategory && (
              <button
                type="button"
                onClick={() => onSelectCategory('For You')}
                className="px-4 py-2 rounded-full bg-[#ff167f] text-white text-xs font-bold cursor-pointer"
              >
                {t.forYou || 'For You'}
              </button>
            )}
          </div>
        ) : (
          <div
            ref={containerRef}
            onTouchStart={handleTouchStart}
            onTouchEnd={handleTouchEnd}
            onWheel={handleWheel}
            className="flex-1 w-full h-full overflow-y-scroll snap-y snap-mandatory scroll-smooth no-scrollbar focus:outline-none"
            tabIndex={0}
          >
            {posts.map((post, idx) => (
              <div
                key={post.id}
                ref={(el) => {
                  itemRefs.current[idx] = el;
                }}
                data-index={idx}
                className="w-full h-full snap-start snap-always shrink-0 flex items-center justify-center"
              >
                <VideoCard
                  post={post}
                  isActive={isOpen && idx === activeIndex}
                  isFullScreen={true}
                  onLike={onLike}
                  onFollow={onFollow}
                  onOpenComments={onOpenComments}
                  onShare={onShare}
                  onRemix={onRemix}
                  onViewOriginalVideo={onViewOriginalVideo}
                  onDownload={onDownload}
                  onShareAppDownload={onShareAppDownload}
                  onSelectTag={(tag) => {
                    onClose();
                    if (onSelectTag) onSelectTag(tag);
                  }}
                  onSelectSound={onSelectSound}
                  onOpenAdAction={onOpenAdAction}
                  onReportOrBlock={onReportOrBlock}
                />
              </div>
            ))}
          </div>
        )}

        {/* Quick Swipe Hint */}
        {showSwipeHint && posts.length > 1 && (
          <div className="absolute bottom-20 left-1/2 -translate-x-1/2 z-30 pointer-events-none">
            <div className="px-3.5 py-1.5 rounded-full bg-black/75 backdrop-blur-md border border-pink-500/40 text-white text-xs font-semibold flex items-center gap-1.5 shadow-xl animate-bounce">
              <span>👆</span>
              <span>Swipe Up for Next Video</span>
            </div>
          </div>
        )}

        {/* Up/Down Navigation Controls (Super handy on Desktop / Computer + Quick Jump) */}
        {posts.length > 1 && (
          <div className="hidden sm:flex absolute left-3 top-1/2 -translate-y-1/2 z-30 flex-col items-center gap-1.5 pointer-events-auto">
            <button
              type="button"
              onClick={handlePrev}
              disabled={activeIndex === 0}
              className={`w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md border transition-all cursor-pointer ${
                activeIndex === 0
                  ? 'bg-black/30 border-white/5 text-zinc-600 opacity-40 cursor-not-allowed'
                  : 'bg-black/60 hover:bg-[#ff167f] border-white/20 text-white active:scale-90'
              }`}
              aria-label="Previous Video"
            >
              <ChevronUp className="w-5 h-5" />
            </button>
            <div className="px-1.5 py-0.5 rounded-md bg-black/70 border border-white/10 text-[10px] font-mono font-bold text-purple-200">
              {activeIndex + 1}/{posts.length}
            </div>
            <button
              type="button"
              onClick={handleNext}
              disabled={activeIndex === posts.length - 1}
              className={`w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md border transition-all cursor-pointer ${
                activeIndex === posts.length - 1
                  ? 'bg-black/30 border-white/5 text-zinc-600 opacity-40 cursor-not-allowed'
                  : 'bg-black/60 hover:bg-[#ff167f] border-white/20 text-white active:scale-90'
              }`}
              aria-label="Next Video"
            >
              <ChevronDown className="w-5 h-5" />
            </button>
          </div>
        )}
      </div>

      {/* Categories Quick Bar for Desktop Side Panel (only on wide screens if categories provided) */}
      {categoriesList && onSelectCategory && feedCategory && (
        <div className="hidden lg:flex fixed bottom-5 left-1/2 -translate-x-1/2 z-30 max-w-2xl items-center gap-1.5 px-3 py-1.5 rounded-full bg-black/75 backdrop-blur-xl border border-purple-900/50 overflow-x-auto no-scrollbar">
          {categoriesList.slice(0, 8).map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onSelectCategory(cat.id)}
              className={`px-2.5 py-1 rounded-full text-[11px] font-bold whitespace-nowrap transition-all cursor-pointer ${
                feedCategory === cat.id
                  ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white'
                  : 'text-zinc-300 hover:text-white hover:bg-white/10'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
