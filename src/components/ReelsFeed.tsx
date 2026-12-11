import React, { useState, useRef, useEffect, useCallback } from 'react';
import { PostItem } from '../types';
import { VideoCard } from './VideoCard';
import { ChevronUp, ChevronDown, Sparkles } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { TranslationStrings } from '../i18n/translations';
import { AdActionDetails } from './AdActionModal';

interface ReelsFeedProps {
  posts: PostItem[];
  categoriesList: { id: string; label: string }[];
  feedCategory: string;
  onSelectCategory: (category: string) => void;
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
  onOpenFullScreen?: (post: PostItem) => void;
  onReportOrBlock?: (post: PostItem) => void;
  t: TranslationStrings;
}

export const ReelsFeed: React.FC<ReelsFeedProps> = ({
  posts,
  categoriesList,
  feedCategory,
  onSelectCategory,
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
  onOpenFullScreen,
  onReportOrBlock,
  t,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLDivElement | null)[]>([]);
  const [activeIndex, setActiveIndex] = useState(0);
  const [showSwipeHint, setShowSwipeHint] = useState(true);

  // Touch tracking for swipe up / down
  const touchStartY = useRef<number | null>(null);
  const touchStartX = useRef<number | null>(null);
  const isSwiping = useRef(false);
  const lastScrollTime = useRef(0);

  // Keep itemRefs length in sync with posts
  useEffect(() => {
    itemRefs.current = itemRefs.current.slice(0, posts.length);
  }, [posts]);

  // Hide swipe hint after 4.5 seconds or when index changes
  useEffect(() => {
    const timer = setTimeout(() => setShowSwipeHint(false), 4500);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (activeIndex > 0) {
      setShowSwipeHint(false);
    }

    // Automatically trigger view engagement reward after 2.5s of focused viewing
    const currentPost = posts[activeIndex];
    if (currentPost && onView) {
      const viewTimer = setTimeout(() => {
        onView(currentPost, 3);
      }, 2500);
      return () => clearTimeout(viewTimer);
    }
  }, [activeIndex, posts, onView]);

  // Scroll to a specific reel smoothly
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

  const handleNext = () => {
    if (activeIndex < posts.length - 1) {
      scrollToIndex(activeIndex + 1);
    }
  };

  const handlePrev = () => {
    if (activeIndex > 0) {
      scrollToIndex(activeIndex - 1);
    }
  };

  // Setup Intersection Observer to detect currently focused reel
  useEffect(() => {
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
        threshold: 0.6, // reel must be 60% visible to become active
      }
    );

    itemRefs.current.forEach((el) => {
      if (el) observer.observe(el);
    });

    return () => {
      observer.disconnect();
    };
  }, [posts]);

  // Handle Touch Gestures for Up/Down Swipe
  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartY.current = e.touches[0].clientY;
    touchStartX.current = e.touches[0].clientX;
    isSwiping.current = true;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (!isSwiping.current || touchStartY.current === null || touchStartX.current === null) return;
    
    const touchEndY = e.changedTouches[0].clientY;
    const touchEndX = e.changedTouches[0].clientX;
    const deltaY = touchStartY.current - touchEndY;
    const deltaX = touchStartX.current - touchEndX;

    touchStartY.current = null;
    touchStartX.current = null;
    isSwiping.current = false;

    // Ensure it was predominantly a vertical swipe, not horizontal
    if (Math.abs(deltaY) > Math.abs(deltaX) && Math.abs(deltaY) > 40) {
      const now = Date.now();
      if (now - lastScrollTime.current < 350) return; // Prevent double trigger
      lastScrollTime.current = now;

      if (deltaY > 0) {
        // Swiped UP -> Go to NEXT reel (Niche)
        handleNext();
      } else {
        // Swiped DOWN -> Go to PREVIOUS reel (Upar)
        handlePrev();
      }
    }
  };

  // Keyboard navigation for desktop / emulator (ArrowUp, ArrowDown, PageUp, PageDown)
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is typing in an input/textarea
      const activeTag = document.activeElement?.tagName.toLowerCase();
      if (activeTag === 'input' || activeTag === 'textarea') return;

      if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === 'j') {
        e.preventDefault();
        handleNext();
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp' || e.key === 'k') {
        e.preventDefault();
        handlePrev();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, posts.length]);

  // Wheel listener for snappy desktop mouse scrolling
  const handleWheel = (e: React.WheelEvent) => {
    const now = Date.now();
    if (now - lastScrollTime.current < 400) return;

    if (Math.abs(e.deltaY) > 25) {
      lastScrollTime.current = now;
      if (e.deltaY > 0) {
        handleNext();
      } else {
        handlePrev();
      }
    }
  };

  return (
    <div className="relative w-full h-[calc(100dvh-174px)] sm:h-[calc(100dvh-180px)] flex flex-col overflow-hidden bg-[#06020c]">
      {/* Primary Feeds Switcher: [ Following | For You | Trending ] */}
      <div className="flex items-center justify-center gap-6 py-2 px-4 bg-[#0d0718]/95 backdrop-blur-xl z-20 border-b border-white/5 shrink-0">
        <button
          onClick={() => onSelectCategory('Following')}
          className={`text-xs sm:text-sm font-extrabold transition-all cursor-pointer relative pb-1 ${
            feedCategory === 'Following'
              ? 'text-white font-black'
              : 'text-white/40 hover:text-white/70'
          }`}
        >
          <span>Following</span>
          {feedCategory === 'Following' && (
            <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-0.5 rounded-full bg-[#ff167f]" />
          )}
        </button>

        <button
          onClick={() => onSelectCategory('For You')}
          className={`text-sm sm:text-base font-black transition-all cursor-pointer relative pb-1 ${
            feedCategory === 'For You'
              ? 'text-white'
              : 'text-white/40 hover:text-white/70'
          }`}
        >
          <span>For You</span>
          {feedCategory === 'For You' && (
            <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-6 h-0.5 rounded-full bg-gradient-to-r from-[#ff167f] to-[#7a35ff]" />
          )}
        </button>

        <button
          onClick={() => onSelectCategory('Trending')}
          className={`text-xs sm:text-sm font-extrabold transition-all cursor-pointer relative pb-1 flex items-center gap-1 ${
            feedCategory === 'Trending'
              ? 'text-amber-300 font-black'
              : 'text-white/40 hover:text-white/70'
          }`}
        >
          <span>🔥 Trending</span>
          {feedCategory === 'Trending' && (
            <span className="absolute bottom-0 left-1/2 -translate-x-1/2 w-4 h-0.5 rounded-full bg-amber-400" />
          )}
        </button>
      </div>

      {/* Category Sub-Tabs Pill Header */}
      <div className="flex items-center gap-1.5 py-1.5 px-3 bg-[#0a0414]/90 backdrop-blur-md z-20 border-b border-purple-950/40 overflow-x-auto no-scrollbar shrink-0">
        {categoriesList
          .filter((c) => c.id !== 'Following' && c.id !== 'For You' && c.id !== 'Trending')
          .map((cat) => (
            <button
              key={cat.id}
              onClick={() => onSelectCategory(cat.id)}
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold whitespace-nowrap transition-all cursor-pointer ${
                feedCategory === cat.id
                  ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white shadow-[0_0_12px_rgba(255,22,127,0.4)] scale-105'
                  : 'text-zinc-400 hover:text-zinc-200 bg-[#170e28]/60 border border-purple-900/30'
              }`}
            >
              {cat.label}
            </button>
          ))}
      </div>

      {/* Main Snap Scrolling Container for Reels */}
      {posts.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center text-center p-6 text-zinc-400 text-sm space-y-3">
          <p>No reels in this category yet.</p>
          <button
            onClick={() => onSelectCategory('For You')}
            className="px-4 py-2 rounded-full bg-[#ff167f] text-white text-xs font-bold shadow-lg shadow-pink-500/20"
          >
            {t.forYou}
          </button>
        </div>
      ) : (
        <div
          ref={containerRef}
          onTouchStart={handleTouchStart}
          onTouchEnd={handleTouchEnd}
          onWheel={handleWheel}
          className="relative flex-1 w-full overflow-y-scroll snap-y snap-mandatory scroll-smooth no-scrollbar focus:outline-none"
          tabIndex={0}
        >
          {posts.map((post, idx) => (
            <div
              key={post.id}
              ref={(el) => {
                itemRefs.current[idx] = el;
              }}
              data-index={idx}
              className="w-full h-full snap-start snap-always shrink-0 p-0 sm:p-2 flex items-center justify-center"
            >
              <VideoCard
                post={post}
                isActive={idx === activeIndex}
                onOpenFullScreen={onOpenFullScreen}
                onLike={onLike}
                onFollow={onFollow}
                onOpenComments={onOpenComments}
                onShare={onShare}
                onRemix={onRemix}
                onViewOriginalVideo={onViewOriginalVideo}
                onDownload={onDownload}
                onShareAppDownload={onShareAppDownload}
                onSelectTag={onSelectTag}
                onSelectSound={onSelectSound}
                onOpenAdAction={onOpenAdAction}
                onReportOrBlock={onReportOrBlock}
              />
            </div>
          ))}
        </div>
      )}

      {/* 👆 Swipe Up / Down Helper Overlay Hint */}
      <AnimatePresence>
        {showSwipeHint && posts.length > 1 && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            transition={{ duration: 0.4 }}
            className="absolute bottom-6 left-1/2 -translate-x-1/2 z-30 pointer-events-none flex flex-col items-center"
          >
            <div className="px-3.5 py-1.5 rounded-full bg-black/80 backdrop-blur-md border border-purple-500/40 shadow-[0_0_20px_rgba(255,22,127,0.4)] flex items-center gap-2 text-white text-xs font-semibold">
              <motion.div
                animate={{ y: [0, -6, 0] }}
                transition={{ repeat: Infinity, duration: 1.2, ease: 'easeInOut' }}
              >
                👆
              </motion.div>
              <span>Swipe Up for Next Reel / ऊपर स्वाइप करें</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Floating Quick Navigation Buttons (Up / Down / Reel Counter) */}
      {posts.length > 1 && (
        <div className="absolute left-3 bottom-1/2 translate-y-1/2 z-30 flex flex-col items-center gap-1.5 pointer-events-auto">
          {/* UPAR (Previous Reel) */}
          <button
            onClick={handlePrev}
            disabled={activeIndex === 0}
            className={`w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md border transition-all cursor-pointer ${
              activeIndex === 0
                ? 'bg-black/30 border-white/5 text-zinc-600 opacity-40 cursor-not-allowed'
                : 'bg-black/60 hover:bg-[#ff167f] border-white/20 text-white hover:border-[#ff167f] active:scale-90 shadow-lg'
            }`}
            title="Upar (Previous Reel / ऊपर का रील)"
            aria-label="Previous Reel"
          >
            <ChevronUp className="w-5 h-5 stroke-[2.5]" />
          </button>

          {/* Reel Index Indicator */}
          <div className="px-1.5 py-0.5 rounded-md bg-black/70 backdrop-blur-md border border-white/10 text-[10px] font-mono font-bold text-purple-200">
            {activeIndex + 1}/{posts.length}
          </div>

          {/* NICHE (Next Reel) */}
          <button
            onClick={handleNext}
            disabled={activeIndex === posts.length - 1}
            className={`w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md border transition-all cursor-pointer ${
              activeIndex === posts.length - 1
                ? 'bg-black/30 border-white/5 text-zinc-600 opacity-40 cursor-not-allowed'
                : 'bg-black/60 hover:bg-[#ff167f] border-white/20 text-white hover:border-[#ff167f] active:scale-90 shadow-lg'
            }`}
            title="Niche (Next Reel / नीचे का रील)"
            aria-label="Next Reel"
          >
            <ChevronDown className="w-5 h-5 stroke-[2.5]" />
          </button>
        </div>
      )}
    </div>
  );
};
