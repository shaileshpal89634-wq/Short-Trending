import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Heart,
  Send,
  Volume2,
  VolumeX,
  Eye,
  MoreVertical,
  ChevronLeft,
  ChevronRight,
  Sparkles,
  Music,
  ExternalLink,
} from 'lucide-react';
import { UserStoryGroup, StoryItem } from '../types';
import { AdActionDetails } from './AdActionModal';
import confetti from 'canvas-confetti';

interface StoryViewerModalProps {
  isOpen: boolean;
  onClose: () => void;
  storyGroups: UserStoryGroup[];
  initialGroupIndex: number;
  currentUser: { username: string; name: string };
  onToast: (msg: string, type?: 'success' | 'error' | 'info' | 'coin') => void;
  onOpenAdAction?: (details: AdActionDetails) => void;
}

export const StoryViewerModal: React.FC<StoryViewerModalProps> = ({
  isOpen,
  onClose,
  storyGroups,
  initialGroupIndex,
  currentUser,
  onToast,
  onOpenAdAction,
}) => {
  const [groupIndex, setGroupIndex] = useState(initialGroupIndex);
  const [storyIndex, setStoryIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [isLiked, setIsLiked] = useState(false);
  const [showViewersSheet, setShowViewersSheet] = useState(false);

  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    setGroupIndex(initialGroupIndex);
    setStoryIndex(0);
    setProgress(0);
    setIsLiked(false);
  }, [initialGroupIndex, isOpen]);

  const currentGroup = storyGroups[groupIndex] || storyGroups[0];
  const stories = currentGroup?.stories || [];
  const currentStory: StoryItem | undefined = stories[storyIndex];

  // Auto advance timer
  useEffect(() => {
    if (!isOpen || !currentStory || isPaused || showViewersSheet) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    const intervalTime = 50; // update every 50ms
    const totalDuration = 5000; // 5 seconds per story
    const step = (intervalTime / totalDuration) * 100;

    timerRef.current = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          handleNextStory();
          return 0;
        }
        return prev + step;
      });
    }, intervalTime);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isOpen, groupIndex, storyIndex, isPaused, showViewersSheet, currentStory]);

  if (!isOpen || !currentStory) return null;

  const handleNextStory = () => {
    setProgress(0);
    if (storyIndex < stories.length - 1) {
      setStoryIndex((prev) => prev + 1);
    } else {
      // Go to next user's story
      if (groupIndex < storyGroups.length - 1) {
        setGroupIndex((prev) => prev + 1);
        setStoryIndex(0);
      } else {
        onClose();
      }
    }
  };

  const handlePrevStory = () => {
    setProgress(0);
    if (storyIndex > 0) {
      setStoryIndex((prev) => prev - 1);
    } else {
      // Go to previous user's story
      if (groupIndex > 0) {
        const prevGroup = storyGroups[groupIndex - 1];
        setGroupIndex((prev) => prev - 1);
        setStoryIndex(Math.max(0, (prevGroup.stories?.length || 1) - 1));
      }
    }
  };

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!replyText.trim()) return;
    onToast(`Reply sent to ${currentGroup.username}! 💬`, 'success');
    setReplyText('');
    setIsPaused(false);
  };

  const handleSendReaction = (emoji: string) => {
    confetti({
      particleCount: 20,
      spread: 60,
      origin: { y: 0.8 },
    });
    onToast(`Sent ${emoji} to ${currentGroup.username}!`, 'info');
  };

  const handleToggleLike = () => {
    setIsLiked((prev) => !prev);
    if (!isLiked) {
      confetti({
        particleCount: 30,
        spread: 50,
        origin: { y: 0.85 },
        colors: ['#ff167f', '#ff758c', '#ffffff'],
      });
      onToast(`Liked ${currentGroup.username}'s story ❤️`, 'info');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black flex items-center justify-center select-none animate-in fade-in duration-200">
      {/* 9:16 Story Container */}
      <div className="relative w-full max-w-md h-full max-h-[100dvh] bg-[#0c0414] overflow-hidden flex flex-col justify-between">
        {/* Background Media */}
        <div
          className="absolute inset-0 bg-black flex items-center justify-center cursor-pointer"
          onMouseDown={() => setIsPaused(true)}
          onMouseUp={() => setIsPaused(false)}
          onTouchStart={() => setIsPaused(true)}
          onTouchEnd={() => setIsPaused(false)}
          onClick={(e) => {
            const rect = e.currentTarget.getBoundingClientRect();
            const clickX = e.clientX - rect.left;
            if (clickX < rect.width * 0.35) {
              handlePrevStory();
            } else {
              handleNextStory();
            }
          }}
        >
          {currentStory.mediaType === 'video' ? (
            <video
              src={currentStory.mediaUrl}
              autoPlay
              playsInline
              loop
              muted={isMuted}
              className="w-full h-full object-cover"
            />
          ) : (
            <img
              src={currentStory.mediaUrl}
              alt={currentStory.caption || 'Story'}
              className="w-full h-full object-cover"
            />
          )}

          {/* Vignette overlays */}
          <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-black/80 via-black/30 to-transparent pointer-events-none" />
          <div className="absolute inset-x-0 bottom-0 h-44 bg-gradient-to-t from-black/90 via-black/40 to-transparent pointer-events-none" />

          {/* On-screen stickers */}
          {currentStory.stickers && (
            <div className="absolute inset-0 pointer-events-none p-6 flex flex-col items-center justify-center gap-2">
              {currentStory.stickers.map((stk, idx) => (
                <div
                  key={idx}
                  className="px-3.5 py-1.5 rounded-2xl bg-black/70 backdrop-blur-md text-white font-black text-xs border border-white/20 shadow-xl flex items-center gap-1.5 animate-pulse"
                >
                  <Sparkles className="w-3.5 h-3.5 text-pink-400" />
                  <span>{stk.text}</span>
                </div>
              ))}
            </div>
          )}

          {/* Caption */}
          {currentStory.caption && (
            <div className="absolute bottom-20 inset-x-4 pointer-events-none text-center">
              <span className="inline-block px-3 py-1.5 rounded-xl bg-black/60 backdrop-blur-md text-white text-xs sm:text-sm font-semibold shadow-lg">
                {currentStory.caption}
              </span>
            </div>
          )}
        </div>

        {/* Top Header Controls */}
        <div className="relative z-20 pt-3 px-3 space-y-2">
          {/* Segmented Progress Bars */}
          <div className="flex gap-1.5 items-center">
            {stories.map((st, idx) => {
              let fillWidth = '0%';
              if (idx < storyIndex) fillWidth = '100%';
              else if (idx === storyIndex) fillWidth = `${progress}%`;

              return (
                <div
                  key={st.id || idx}
                  className="flex-1 h-1 bg-white/30 rounded-full overflow-hidden"
                >
                  <div
                    className="h-full bg-white transition-all duration-75 rounded-full"
                    style={{ width: fillWidth }}
                  />
                </div>
              );
            })}
          </div>

          {/* User Info Bar */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <img
                src={currentGroup.avatar}
                alt={currentGroup.name}
                className="w-9 h-9 rounded-full object-cover ring-2 ring-[#ff167f]"
              />
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-white drop-shadow">
                    {currentStory.adBrandName || currentGroup.username}
                  </span>
                  {currentStory.isSponsored && (
                    <span className="px-2 py-0.2 rounded-full bg-pink-500/30 text-pink-300 text-[9px] font-black border border-pink-500/50">
                      प्रायोजित • SPONSORED
                    </span>
                  )}
                  <span className="text-[10px] text-white/70 drop-shadow">
                    • {currentStory.timeAgo || '2h'}
                  </span>
                </div>
                {currentStory.musicTitle && (
                  <div className="flex items-center gap-1 text-[10px] text-pink-300 drop-shadow truncate max-w-[180px]">
                    <Music className="w-2.5 h-2.5" />
                    <span>{currentStory.musicTitle}</span>
                  </div>
                )}
              </div>
            </div>

            <div className="flex items-center gap-2">
              <button
                onClick={() => setIsMuted((prev) => !prev)}
                className="p-1.5 rounded-full bg-black/40 text-white hover:bg-black/60 transition-colors"
              >
                {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              </button>
              <button
                onClick={onClose}
                className="p-1.5 rounded-full bg-black/40 text-white hover:bg-black/60 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5 stroke-[2.5]" />
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Bar: Reply, View Count, or Sponsored CTA */}
        <div className="relative z-20 pb-4 px-3 space-y-2">
          {currentStory.isSponsored ? (
            /* Sponsored Story Ad View: Swipe Up / Open Link Action */
            <div className="space-y-2">
              <button
                onClick={() => {
                  if (onOpenAdAction) {
                    onOpenAdAction({
                      brandName: currentStory.adBrandName || currentGroup.name,
                      brandLogo: currentStory.adBrandLogo || currentGroup.avatar,
                      headline: currentStory.adHeadline || currentStory.caption || 'Special Brand Deal',
                      caption: currentStory.caption,
                      mediaUrl: currentStory.mediaUrl,
                      ctaText: currentStory.adCtaText || 'लिंक खोलें (Visit Offer)',
                      ctaUrl: currentStory.adCtaUrl || 'https://www.trending.app',
                      discountCode: currentStory.adDiscountCode,
                      discountBadge: currentStory.adDiscountBadge,
                      placement: 'story',
                      campaignId: currentStory.adCampaignId,
                      providerSource: currentStory.adProviderSource,
                    });
                  }
                }}
                className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#ff167f] via-[#b82eff] to-[#7a35ff] hover:opacity-95 text-white font-black text-xs sm:text-sm shadow-[0_0_20px_rgba(255,22,127,0.5)] flex items-center justify-center gap-2 cursor-pointer active:scale-95 transition-all"
              >
                <span>{currentStory.adCtaText || 'लिंक खोलें (Swipe Up / Visit Offer)'}</span>
                <ExternalLink className="w-4 h-4" />
              </button>

              <div className="flex items-center justify-between px-2 text-[10px] text-white/60">
                <span>प्रायोजित स्टोरी • 50% क्रिएटर शेयर</span>
                {currentStory.adDiscountCode && (
                  <span className="font-mono font-bold text-amber-300">Code: {currentStory.adDiscountCode}</span>
                )}
              </div>
            </div>
          ) : currentGroup.isCurrentUser ? (
            /* Current User View: Viewer counter + Activity */
            <div className="flex items-center justify-between p-2.5 rounded-2xl bg-black/70 backdrop-blur-md border border-white/10 text-white">
              <button
                onClick={() => setShowViewersSheet(true)}
                className="flex items-center gap-2 text-xs font-bold text-white/90 hover:text-white cursor-pointer"
              >
                <Eye className="w-4 h-4 text-pink-400" />
                <span>Seen by {currentStory.viewCount || 1}</span>
              </button>
              <div className="flex items-center gap-1.5 text-xs text-rose-400 font-bold">
                <Heart className="w-3.5 h-3.5 fill-rose-500" />
                <span>{currentStory.likes || 0}</span>
              </div>
            </div>
          ) : (
            /* Viewer View: Reply Input + Reactions + Like */
            <div className="space-y-2">
              {/* Quick Emojis strip */}
              <div className="flex justify-around items-center px-2 py-1">
                {['❤️', '🔥', '👏', '😂', '😍', '😮'].map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => handleSendReaction(emoji)}
                    className="text-lg hover:scale-125 active:scale-95 transition-transform cursor-pointer"
                  >
                    {emoji}
                  </button>
                ))}
              </div>

              <form onSubmit={handleSendReply} className="flex items-center gap-2">
                <input
                  type="text"
                  value={replyText}
                  onFocus={() => setIsPaused(true)}
                  onBlur={() => setIsPaused(false)}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder={`Send message to ${currentGroup.username}...`}
                  className="flex-1 bg-black/60 backdrop-blur-md border border-white/30 rounded-full px-4 py-2.5 text-xs text-white placeholder-white/60 focus:outline-none focus:border-[#ff167f]"
                />

                {replyText.trim() ? (
                  <button
                    type="submit"
                    className="p-2.5 rounded-full bg-gradient-to-tr from-[#ff167f] to-[#7a35ff] text-white shadow-lg active:scale-90 transition-transform cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleToggleLike}
                    className="p-2.5 rounded-full bg-black/60 text-white hover:bg-black/80 active:scale-90 transition-all cursor-pointer"
                  >
                    <Heart
                      className={`w-5 h-5 transition-colors ${
                        isLiked ? 'fill-rose-500 text-rose-500 scale-110' : 'text-white'
                      }`}
                    />
                  </button>
                )}
              </form>
            </div>
          )}
        </div>

        {/* Viewers Sheet for Your Story */}
        {showViewersSheet && (
          <div className="absolute inset-0 z-30 bg-black/85 backdrop-blur-md flex flex-col justify-end animate-in fade-in">
            <div className="bg-[#140827] border-t border-purple-800/50 rounded-t-3xl p-4 max-h-[60%] flex flex-col">
              <div className="flex items-center justify-between pb-3 border-b border-white/10">
                <h4 className="text-sm font-black text-white flex items-center gap-2">
                  <Eye className="w-4 h-4 text-pink-400" />
                  <span>Story Viewers ({currentStory.viewCount || 1})</span>
                </h4>
                <button
                  onClick={() => setShowViewersSheet(false)}
                  className="p-1 rounded-full text-white/70 hover:text-white"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto py-2 space-y-2">
                {(currentStory.viewers || [
                  { username: 'riya_143', name: 'Riya 💖', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80', time: '2m ago' },
                  { username: 'official_sonu', name: 'Sonu Kumar', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80', time: '10m ago' },
                ]).map((v, i) => (
                  <div key={i} className="flex items-center justify-between p-2 rounded-xl bg-white/5">
                    <div className="flex items-center gap-2.5">
                      <img src={v.avatar} alt={v.name} className="w-8 h-8 rounded-full object-cover" />
                      <div>
                        <span className="text-xs font-bold text-white block">{v.name}</span>
                        <span className="text-[10px] text-white/50">@{v.username} • {v.time}</span>
                      </div>
                    </div>
                    <Heart className="w-4 h-4 fill-rose-500 text-rose-500" />
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
