import React, { useState } from 'react';
import { PostItem, UserStoryGroup, UserProfile } from '../types';
import { StoryBar } from './StoryBar';
import { InstagramPostCard } from './InstagramPostCard';
import { ReelsFeed } from './ReelsFeed';
import { Film, LayoutGrid, Maximize2, Sparkles } from 'lucide-react';
import { TranslationStrings } from '../i18n/translations';
import { AdActionDetails } from './AdActionModal';

interface InstagramHomeFeedProps {
  posts: PostItem[];
  storyGroups: UserStoryGroup[];
  currentUser: UserProfile;
  categoriesList: { id: string; label: string }[];
  feedCategory: string;
  onSelectCategory: (cat: string) => void;
  onSelectStoryGroup: (group: UserStoryGroup, index: number) => void;
  onOpenStoryCreator: () => void;
  onLike: (id: string | number) => void;
  onFollow: (id: string | number) => void;
  onOpenComments: (id: string | number) => void;
  onShare: (post: PostItem) => void;
  onRemix?: (post: PostItem) => void;
  onViewOriginalVideo?: (originalPostId: string | number) => void;
  onDownload?: (post: PostItem) => void;
  onSelectTag?: (tag: string) => void;
  onSelectSound?: (soundTitle: string) => void;
  onView?: (post: PostItem, durationSec: number) => void;
  onAddCommentDirect?: (postId: string | number, text: string) => void;
  onToast: (msg: string, type?: 'success' | 'error' | 'info' | 'coin') => void;
  onOpenAdAction?: (details: AdActionDetails) => void;
  onOpenSeriesHub?: () => void;
  onOpenBulkSeriesUpload?: () => void;
  onOpenFullScreen?: (post: PostItem) => void;
  onReportOrBlock?: (post: PostItem) => void;
  t: TranslationStrings;
}

export const InstagramHomeFeed: React.FC<InstagramHomeFeedProps> = ({
  posts,
  storyGroups,
  currentUser,
  categoriesList,
  feedCategory,
  onSelectCategory,
  onSelectStoryGroup,
  onOpenStoryCreator,
  onLike,
  onFollow,
  onOpenComments,
  onShare,
  onRemix,
  onViewOriginalVideo,
  onDownload,
  onSelectTag,
  onSelectSound,
  onView,
  onAddCommentDirect,
  onToast,
  onOpenAdAction,
  onOpenSeriesHub,
  onOpenBulkSeriesUpload,
  onOpenFullScreen,
  onReportOrBlock,
  t,
}) => {
  // Default to 'reels' for TikTok / Vigo Video vertical experience; users can switch to 'feed' anytime
  const [feedMode, setFeedMode] = useState<'feed' | 'reels'>('reels');

  return (
    <div className="w-full flex-1 flex flex-col bg-[#07030e] text-white">
      {/* 1. Instagram Stories Rail (Always expanded on Feed mode; compact pill in Reels mode so video fills mobile screen) */}
      {feedMode === 'feed' && (
        <StoryBar
          storyGroups={storyGroups}
          onSelectStoryGroup={onSelectStoryGroup}
          onOpenStoryCreator={onOpenStoryCreator}
        />
      )}

      {/* 2. Mode Switcher: Reels (TikTok/Vigo) 🎬 vs Feed 📰 + Stories & Full Screen */}
      <div className="flex items-center justify-between px-3 py-1.5 bg-[#0c0517]/95 backdrop-blur-md border-b border-purple-950/40 shrink-0">
        <div className="flex items-center gap-1 p-0.5 rounded-xl bg-purple-950/40 border border-purple-900/30">
          <button
            onClick={() => setFeedMode('reels')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              feedMode === 'reels'
                ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white shadow-md'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Film className="w-3.5 h-3.5" />
            <span>Reels</span>
          </button>
          <button
            onClick={() => setFeedMode('feed')}
            className={`flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              feedMode === 'feed'
                ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white shadow-md'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <LayoutGrid className="w-3.5 h-3.5" />
            <span>Feed</span>
          </button>
        </div>

        <div className="flex items-center gap-1.5">
          {feedMode === 'reels' && storyGroups.length > 0 && (
            <button
              type="button"
              onClick={() => onSelectStoryGroup(storyGroups[0], 0)}
              className="flex items-center gap-1 px-2 py-1 rounded-lg bg-[#1a0d2e] hover:bg-purple-900/60 border border-pink-500/40 text-[11px] font-bold text-pink-300 active:scale-95 transition-all cursor-pointer"
              title="Watch Stories"
            >
              <span>⭕</span>
              <span>Stories</span>
            </button>
          )}

          {onOpenFullScreen && posts.length > 0 && (
            <button
              type="button"
              onClick={() => onOpenFullScreen(posts[0])}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gradient-to-r from-[#ff167f]/25 to-[#7a35ff]/25 hover:from-[#ff167f]/45 hover:to-[#7a35ff]/45 border border-pink-500/50 text-[11px] font-black text-white transition-all active:scale-95 cursor-pointer"
              title="Mobile Full Screen (TikTok / Vigo)"
            >
              <Maximize2 className="w-3 h-3 text-[#ff167f]" />
              <span>Full Screen</span>
            </button>
          )}

          {/* Story shortcut indicator */}
          <button
            onClick={onOpenStoryCreator}
            className="flex items-center gap-1 text-[11px] font-bold text-pink-400 hover:text-pink-300 active:scale-95 transition-transform cursor-pointer pl-0.5"
          >
            <Sparkles className="w-3 h-3 text-pink-400" />
            <span className="hidden xs:inline">+ Story</span>
          </button>
        </div>
      </div>

      {/* 3. Conditional View: Instagram Posts Feed OR Full-Screen Reels */}
      {feedMode === 'reels' ? (
        <ReelsFeed
          posts={posts}
          categoriesList={categoriesList}
          feedCategory={feedCategory}
          onSelectCategory={onSelectCategory}
          onLike={onLike}
          onFollow={onFollow}
          onOpenComments={onOpenComments}
          onShare={onShare}
          onRemix={onRemix}
          onViewOriginalVideo={onViewOriginalVideo}
          onDownload={onDownload}
          onSelectTag={onSelectTag}
          onSelectSound={onSelectSound}
          onView={onView}
          onOpenAdAction={onOpenAdAction}
          onOpenFullScreen={onOpenFullScreen}
          onReportOrBlock={onReportOrBlock}
          t={t}
        />
      ) : (
        <div className="flex-1 w-full flex flex-col overflow-y-auto">
          {/* Categories Horizontal Filter */}
          <div className="flex items-center gap-1.5 py-2 px-3 bg-[#0d0718]/90 backdrop-blur-md border-b border-purple-950/40 overflow-x-auto no-scrollbar shrink-0">
            {categoriesList.map((cat) => (
              <button
                key={cat.id}
                onClick={() => onSelectCategory(cat.id)}
                className={`px-3 py-1 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                  feedCategory === cat.id
                    ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white shadow-[0_0_12px_rgba(255,22,127,0.4)] scale-105'
                    : 'text-zinc-400 hover:text-zinc-200 bg-[#170e28]/60 border border-purple-900/30'
                }`}
              >
                {cat.label}
              </button>
            ))}
          </div>

          {/* Short Series Quick Hub Banner when Short Series category is active */}
          {feedCategory === 'Short Series' && (
            <div className="mx-3 mt-3 p-3.5 rounded-2xl bg-[#160b29] border border-purple-800/60 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-sm font-bold text-white truncate">
                  Short Series · Kuku TV & Story TV Hub
                </div>
                <div className="text-xs text-zinc-400 truncate">
                  50–60 Episode Web Dramas · Watch or Upload in Bulk
                </div>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {onOpenBulkSeriesUpload && (
                  <button
                    type="button"
                    onClick={onOpenBulkSeriesUpload}
                    className="min-h-[40px] px-3 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white cursor-pointer whitespace-nowrap"
                  >
                    + 50–60 Ep
                  </button>
                )}
                {onOpenSeriesHub && (
                  <button
                    type="button"
                    onClick={onOpenSeriesHub}
                    className="min-h-[40px] px-3 rounded-xl bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-xs font-bold text-white cursor-pointer whitespace-nowrap"
                  >
                    Open Series
                  </button>
                )}
              </div>
            </div>
          )}

          {/* Posts Stream */}
          {posts.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-zinc-400 space-y-3">
              <p className="text-sm">No posts in this category yet.</p>
              <button
                onClick={() => onSelectCategory('For You')}
                className="px-4 py-2 rounded-full bg-[#ff167f] text-white text-xs font-bold"
              >
                Explore For You
              </button>
            </div>
          ) : (
            <div className="w-full flex flex-col divide-y divide-purple-950/40 pb-20">
              {posts.map((post) => (
                <InstagramPostCard
                  key={post.id}
                  post={post}
                  currentUser={currentUser}
                  onLike={onLike}
                  onOpenComments={onOpenComments}
                  onShare={onShare}
                  onRemix={onRemix}
                  onSelectTag={onSelectTag}
                  onOpenStoryForUser={(authorUsername) => {
                    const matchedIdx = storyGroups.findIndex(
                      (g) => g.username.toLowerCase() === authorUsername.toLowerCase()
                    );
                    if (matchedIdx !== -1) {
                      onSelectStoryGroup(storyGroups[matchedIdx], matchedIdx);
                    } else {
                      onToast(`Viewing @${authorUsername}'s posts`, 'info');
                    }
                  }}
                  onAddCommentDirect={onAddCommentDirect}
                  onToast={onToast}
                  onOpenAdAction={onOpenAdAction}
                  onOpenFullScreen={onOpenFullScreen}
                  onReportOrBlock={onReportOrBlock}
                />
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
