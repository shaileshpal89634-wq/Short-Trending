import React, { useState, useEffect, useRef } from 'react';
import { App as CapacitorApp } from '@capacitor/app';
import { Capacitor } from '@capacitor/core';
import { PostItem, UserProfile, CommentItem, WithdrawalRequest, NotificationItem, RankingCategoryType, RankingItem, MusicTrack, UserStoryGroup, ShortSeries, ShortSeriesEpisode } from './types';
import { INITIAL_POSTS, INITIAL_COMMENTS_MAP } from './data/sampleVideos';
import { INITIAL_SHORT_SERIES, INITIAL_SERIES_FEED_POSTS } from './data/sampleSeries';
import { Header } from './components/Header';
import { BottomNav } from './components/BottomNav';
import { VideoCard } from './components/VideoCard';
import { ReelsFeed } from './components/ReelsFeed';
import { InstagramHomeFeed } from './components/InstagramHomeFeed';
import { FullScreenVideoViewer } from './components/FullScreenVideoViewer';
import { StoryViewerModal } from './components/StoryViewerModal';
import { StoryCreatorModal } from './components/StoryCreatorModal';
import { StoryService } from './data/sampleStories';
import { SearchView } from './components/SearchView';
import { CreateView } from './components/CreateView';
import { ShortSeriesView } from './components/ShortSeriesView';
import { BulkSeriesUploadModal } from './components/BulkSeriesUploadModal';
import { ProfileView } from './components/ProfileView';
import { RewardsView } from './components/RewardsView';
import { RankingsView } from './components/RankingsView';
import { VideoEditorModal, EditorSettings } from './components/VideoEditorModal';
import { CommentsModal } from './components/CommentsModal';
import { AuthModal } from './components/AuthModal';
import { LanguageSelectorModal } from './components/LanguageSelectorModal';
import { DownloadModal } from './components/DownloadModal';
import { ShareVideoModal } from './components/ShareVideoModal';
import { AppDownloadModal } from './components/AppDownloadModal';
import { PlayStoreOpinionModal } from './components/PlayStoreOpinionModal';
import { GooglePlayConsoleModal } from './components/GooglePlayConsoleModal';
import { OfflineIndicator } from './components/OfflineIndicator';
import { SpotifyMusicModal } from './components/SpotifyMusicModal';
import { ApnaMusicModal } from './components/ApnaMusicModal';
import { RemixStudioModal, RemixLayoutType } from './components/RemixStudioModal';
import { ShortReelActionModal } from './components/ShortReelActionModal';
import { CompetitionArenaView } from './components/CompetitionArenaView';
import { ReportBlockModal } from './components/ReportBlockModal';
import { Toast, ToastMessage } from './components/Toast';
import { AdCampaign } from './types/ads';
import { AdActionModal, AdActionDetails } from './components/AdActionModal';
import { AdCampaignModal } from './components/AdCampaignModal';
import { getTranslation } from './i18n/translations';
import { LANGUAGES } from './i18n/languages';
import { WalletApiService } from './services/walletApi';
import { isVideoFile, loadMediaBlobUrl, saveMediaBlob } from './utils/mediaAudioSync';
import { audioPreviewEngine } from './utils/audioPreview';
import { enterMobileFullscreen } from './utils/fullscreen';
import { showBannerAd, hideBannerAd, showInterstitialAd, showRewardedAd } from './services/adMobService';
import confetti from 'canvas-confetti';

const STORAGE_KEY = 'trending_app_v2';

export default function App() {
  // Language state (default 'en' for English in India first time)
  const [currentLang, setCurrentLang] = useState<string>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_lang`);
    return saved || 'en';
  });

  const [languageModalOpen, setLanguageModalOpen] = useState(false);

  // Translation strings
  const t = getTranslation(currentLang);

  // Persistence state
  const [user, setUser] = useState<UserProfile>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_user`);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return {
      name: 'Trending Creator',
      username: 'trending_creator',
      email: 'creator@trending.app',
      bio: '🔥 Creating viral shorts on Trending | Dance • Comedy • Tech',
      avatarUrl: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      coins: 250,
      followers: 1420,
      following: 88,
      likes: 42800,
      views: 125000,
      logged: false,
    };
  });

  const [posts, setPosts] = useState<PostItem[]>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_posts`);
    const baseCombined = [...INITIAL_SERIES_FEED_POSTS, ...INITIAL_POSTS];
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          if (parsed.length < INITIAL_POSTS.length) {
            return baseCombined;
          }
          const updated = parsed.map((p: PostItem) => {
            if (p.videoUrl && p.videoUrl.includes('mixkit.co')) {
              const matched = INITIAL_POSTS.find((ip) => ip.id === p.id);
              return matched || { ...p, videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4' };
            }
            return p;
          });
          // Ensure Short Series category posts are always available
          const missingSeries = INITIAL_SERIES_FEED_POSTS.filter(
            (sp) => !updated.some((p: PostItem) => p.id === sp.id)
          );
          return [...missingSeries, ...updated];
        }
      } catch (e) {}
    }
    return baseCombined;
  });

  const [recommendedPosts, setRecommendedPosts] = useState<PostItem[]>([]);

  const [commentsMap, setCommentsMap] = useState<Record<string, CommentItem[]>>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_comments`);
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {}
    }
    return INITIAL_COMMENTS_MAP;
  });

  const [withdrawals, setWithdrawals] = useState<WithdrawalRequest[]>([
    {
      id: 'w-1',
      amountInr: 50,
      coinsDeducted: 5000,
      method: 'UPI',
      payTo: 'creator@okaxis',
      status: 'Completed',
      date: 'Aug 17, 2026',
    },
  ]);

  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: 'n-1',
      type: 'follow',
      title: 'Aarav Sharma started following you',
      desc: 'Follow back to earn +2 creator coins!',
      time: '2m ago',
      read: false,
    },
    {
      id: 'n-2',
      type: 'like',
      title: 'Pooja and 48 others liked your reel',
      desc: '🔥 Mumbai street dance battle!',
      time: '15m ago',
      read: false,
    },
    {
      id: 'n-3',
      type: 'reward',
      title: '🪙 +5 Coins Creator Reward Added',
      desc: 'Thanks for publishing new content to Trending!',
      time: '1h ago',
      read: true,
    },
  ]);

  // App Usage Time in seconds (tracked real-time for Time Bonus milestones)
  const [usageSeconds, setUsageSeconds] = useState<number>(() => {
    const saved = localStorage.getItem(`${STORAGE_KEY}_usage_sec`);
    if (saved) {
      const num = Number(saved);
      if (!isNaN(num)) return num;
    }
    return 2400; // Default to 40 mins initial progress so 1h bonus is quickly unlockable
  });

  // UI state
  const [activeNav, setActiveNav] = useState<string>('home');
  const [feedCategory, setFeedCategory] = useState<string>('For You');
  const [activePostIndex, setActivePostIndex] = useState<number>(0);
  const [fullScreenPostId, setFullScreenPostId] = useState<string | number | null>(null);
  const [fullScreenSource, setFullScreenSource] = useState<'feed' | 'all'>('feed');
  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [blockedUsers, setBlockedUsers] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_KEY}_blocked_users`);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed.map((u) => String(u).toLowerCase());
      }
    } catch {}
    return [];
  });
  const [hiddenPostIds, setHiddenPostIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_KEY}_hidden_posts`);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed.map((id) => String(id));
      }
    } catch {}
    return [];
  });
  const [reportBlockPost, setReportBlockPost] = useState<PostItem | null>(null);
  const lastBackPressRef = useRef<number>(0);
  const [rankingsCategory, setRankingsCategory] = useState<RankingCategoryType>('gaana');
  const [draftSoundTitle, setDraftSoundTitle] = useState<string | undefined>(undefined);
  const [draftBackgroundMusic, setDraftBackgroundMusic] = useState<{
    title: string;
    audioUrl?: string;
    synthPattern?: number[];
  } | null>(null);
  const [draftEditorSettings, setDraftEditorSettings] = useState<EditorSettings | null>(null);
  const [draftHashtags, setDraftHashtags] = useState<string | undefined>(undefined);
  const [rewardsInitialTab, setRewardsInitialTab] = useState<'creatorWallet' | 'wallet' | 'timeBonus' | 'monetization' | 'calculator' | 'admin'>('creatorWallet');

  // Rehydrate uploaded video & local background audio blobs from IndexedDB across reloads
  useEffect(() => {
    let active = true;
    const hydrateMedia = async () => {
      const targets = posts.filter((p) => p.videoMediaId || p.bgAudioMediaId);
      if (targets.length === 0) return;
      const updates = await Promise.all(
        targets.map(async (p) => {
          const videoUrl = p.videoMediaId ? await loadMediaBlobUrl(p.videoMediaId) : null;
          const bgUrl = p.bgAudioMediaId ? await loadMediaBlobUrl(p.bgAudioMediaId) : null;
          return { id: p.id, videoUrl, bgUrl };
        })
      );
      if (!active) return;
      setPosts((prev) =>
        prev.map((post) => {
          const match = updates.find((u) => u.id === post.id);
          if (!match) return post;
          return {
            ...post,
            videoUrl: match.videoUrl || post.videoUrl,
            backgroundMusicUrl: match.bgUrl || post.backgroundMusicUrl,
          };
        })
      );
    };
    hydrateMedia();
    return () => {
      active = false;
    };
  }, []);

  // Server-Side Recommendation Algorithm Integration
  useEffect(() => {
    WalletApiService.getRecommendedFeed({
      posts,
      userId: user.username,
      userInterests: ['Dance', 'Comedy', 'Hindi', 'Bhojpuri', 'Remix'],
      followedCreators: posts.filter((p) => p.isFollowing).map((p) => p.user),
    }).then((ranked) => {
      if (ranked && ranked.length > 0) {
        setRecommendedPosts(ranked);
      }
    });
  }, [posts.length, user.username]);

  // Modals
  const [editorModalOpen, setEditorModalOpen] = useState(false);
  const [editorMediaFile, setEditorMediaFile] = useState<File | null>(null);
  const [editorMediaUrl, setEditorMediaUrl] = useState<string | null>(null);
  const [editorInitialMode, setEditorInitialMode] = useState<'reel' | 'post' | 'story'>('reel');
  const [activeCommentPostId, setActiveCommentPostId] = useState<string | number | null>(null);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [downloadModalPost, setDownloadModalPost] = useState<PostItem | null>(null);
  const [shareModalPost, setShareModalPost] = useState<PostItem | null>(null);
  const [playStoreModalOpen, setPlayStoreModalOpen] = useState(false);
  const [playStoreOpinionModalOpen, setPlayStoreOpinionModalOpen] = useState(false);
  const [googlePlayConsoleModalOpen, setGooglePlayConsoleModalOpen] = useState(false);
  const [musicModalOpen, setMusicModalOpen] = useState(false);
  const [musicModalCategory, setMusicModalCategory] = useState<'Hindi' | 'Bhojpuri' | 'Regional' | 'Remix' | 'Comedy' | 'All'>('All');
  const [apnaMusicModalOpen, setApnaMusicModalOpen] = useState(false);
  const [apnaMusicInitialTab, setApnaMusicInitialTab] = useState<'library' | 'upload' | 'record' | 'trending'>('library');
  const [remixStudioOpen, setRemixStudioOpen] = useState(false);
  const [activeRemixPost, setActiveRemixPost] = useState<PostItem | null>(null);
  const [shortReelActionModalOpen, setShortReelActionModalOpen] = useState(false);
  const [selectedShortForReel, setSelectedShortForReel] = useState<PostItem | null>(null);
  const [remixInitialLayout, setRemixInitialLayout] = useState<RemixLayoutType>('side_by_side');

  // Instagram Stories State & Modals
  const [storyGroups, setStoryGroups] = useState<UserStoryGroup[]>(() => {
    return StoryService.getStoryGroups({
      username: user.username,
      name: user.name,
      avatarUrl: user.avatarUrl,
    });
  });
  const [selectedStoryGroupIndex, setSelectedStoryGroupIndex] = useState<number | null>(null);
  const [isStoryViewerOpen, setIsStoryViewerOpen] = useState(false);
  const [isStoryCreatorOpen, setIsStoryCreatorOpen] = useState(false);

  // Short Series State (Kuku TV / Story TV Style 50-60 Episodes)
  const [shortSeriesList, setShortSeriesList] = useState<ShortSeries[]>(() => {
    try {
      const saved = localStorage.getItem(`${STORAGE_KEY}_short_series`);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) {
          const customOnes = parsed.filter(
            (s: ShortSeries) => !INITIAL_SHORT_SERIES.some((base) => base.id === s.id)
          );
          return [...customOnes, ...INITIAL_SHORT_SERIES];
        }
      }
    } catch (e) {}
    return INITIAL_SHORT_SERIES;
  });
  const [bulkSeriesModalOpen, setBulkSeriesModalOpen] = useState(false);
  const [bulkSeriesTargetId, setBulkSeriesTargetId] = useState<string | null>(null);

  useEffect(() => {
    try {
      const customOnly = shortSeriesList.filter(
        (s) => !INITIAL_SHORT_SERIES.some((base) => base.id === s.id)
      );
      localStorage.setItem(`${STORAGE_KEY}_short_series`, JSON.stringify(customOnly));
    } catch (e) {}
  }, [shortSeriesList]);

  // Advertising System State (Stories, Reels & Feed Posts - Automatic Model C)
  const [adCampaigns, setAdCampaigns] = useState<AdCampaign[]>([]);
  const [adCampaignModalOpen, setAdCampaignModalOpen] = useState(false);
  const [activeAdAction, setActiveAdAction] = useState<AdActionDetails | null>(null);

  const refreshAdCampaigns = () => {
    WalletApiService.getAdCampaigns().then((list) => {
      if (Array.isArray(list)) {
        setAdCampaigns(list);
      }
    });
  };

  useEffect(() => {
    refreshAdCampaigns();
    WalletApiService.getAppVersion().catch(() => {});
    WalletApiService.getShortSeries().then((serverSeries) => {
      if (Array.isArray(serverSeries) && serverSeries.length > 0) {
        setShortSeriesList((prev) => {
          const merged = [...prev];
          serverSeries.forEach((srv) => {
            if (!merged.some((m) => m.id === srv.id)) {
              merged.unshift(srv);
            }
          });
          return merged;
        });
      }
    });
  }, []);

  const handleOpenAdAction = (details: AdActionDetails) => {
    setActiveAdAction({
      ...details,
      creatorId: details.creatorId || user.username,
    });
    if (details.campaignId) {
      WalletApiService.recordAdEvent(details.campaignId, 'impression', details.placement, user.username).then(() => {
        refreshAdCampaigns();
      });
    }
  };

  const handleSelectStoryGroup = (group: UserStoryGroup, index: number) => {
    setSelectedStoryGroupIndex(index);
    setIsStoryViewerOpen(true);
    setStoryGroups((prev) =>
      prev.map((g, i) => (i === index ? { ...g, hasUnseen: false } : g))
    );
  };

  const handleOpenStoryCreator = () => {
    setIsStoryCreatorOpen(true);
  };

  const handleStoryPublished = () => {
    const updated = StoryService.getStoryGroups({
      username: user.username,
      name: user.name,
      avatarUrl: user.avatarUrl,
    });
    setStoryGroups(updated);
    setUser((prev) => ({ ...prev, coins: prev.coins + 5 }));
    addToast('Story published! +5 🪙 Creator Coins awarded', 'coin');
  };

  const handleAddCommentDirect = (postId: string | number, text: string) => {
    if (!text.trim()) return;
    const newComment: CommentItem = {
      id: 'c_' + Date.now(),
      user: user.username,
      avatar: user.avatarUrl,
      text: text.trim(),
      time: 'Just now',
      likes: 0,
    };

    setCommentsMap((prev) => ({
      ...prev,
      [String(postId)]: [...(prev[String(postId)] || []), newComment],
    }));

    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId ? { ...p, commentsCount: p.commentsCount + 1 } : p
      )
    );

    const targetPost = posts.find((p) => p.id === postId);
    WalletApiService.recordComment({
      creatorId: targetPost?.user || user.username,
      videoId: postId,
      videoTitle: targetPost?.caption || 'Short Trending Reel',
      userId: user.username,
      commentText: text,
    }).then((res) => {
      if (res.rewarded && res.coinsEarned > 0) {
        setUser((prev) => ({
          ...prev,
          coins: Math.round((prev.coins + res.coinsEarned) * 100) / 100,
        }));
        addToast(res.notificationMessage || `Comment posted! +${res.coinsEarned} 🪙 Coin earned`, 'coin');
      } else {
        addToast('Comment posted! 💬', 'info');
      }
    });
  };

  const handleOpenApnaMusic = (tab: 'library' | 'upload' | 'record' | 'trending' = 'library') => {
    setApnaMusicInitialTab(tab);
    setApnaMusicModalOpen(true);
  };

  const handleSelectMusicTrack = (track: MusicTrack) => {
    // Store selected track as OPTIONAL separate background music so original video audio is never replaced
    setDraftBackgroundMusic({
      title: track.title,
      audioUrl: track.audioUrl,
      synthPattern: track.audioSynthPattern,
    });
    const catTag = track.category === 'Bhojpuri' ? '#BhojpuriDhamaka #BhojpuriReels' :
      track.category === 'Regional' ? `#RegionalHits #${track.language || 'Desi'}Hits` :
      track.category === 'Comedy' ? '#ComedyShorts #FunnyAudio #Relatable' :
      track.category === 'Remix' ? '#RemixMusic #8DAudio #BassBoosted' :
      '#TrendingMusic #ViralSound #DesiReels';
    setDraftHashtags(`${catTag} #ForYou #Trending`);
    setUser((prev) => ({ ...prev, coins: prev.coins + 5 }));
    addToast(`🎵 Background music "${track.title}" added separately (Original video audio preserved)! +5 🪙`, 'coin');
    if (!editorModalOpen) {
      setActiveNav('upload');
    }
  };

  // Sync to local storage
  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_lang`, currentLang);
  }, [currentLang]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_user`, JSON.stringify(user));
  }, [user]);

  useEffect(() => {
    localStorage.setItem(`${STORAGE_KEY}_posts`, JSON.stringify(posts));
  }, [posts]);

  // Real-time App Usage tracking timer
  useEffect(() => {
    const timer = setInterval(() => {
      setUsageSeconds((prev) => {
        const next = prev + 1;
        if (next % 10 === 0) {
          localStorage.setItem(`${STORAGE_KEY}_usage_sec`, next.toString());
        }
        return next;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Time Bonus Milestone Claim handler
  const handleClaimTimeMilestone = (hours: number, coins: number) => {
    const already = user.claimedTimeMilestones || [];
    if (already.includes(hours)) return;

    const nextClaimed = [...already, hours];
    setUser((prev) => ({
      ...prev,
      coins: Math.round((prev.coins + coins) * 100) / 100,
      claimedTimeMilestones: nextClaimed,
    }));

    const formattedCoins = Number(coins).toLocaleString('en-IN', {
      minimumFractionDigits: Number.isInteger(coins) ? 0 : 2,
      maximumFractionDigits: 2,
    });

    const newNotif: NotificationItem = {
      id: 'n-time-' + Date.now(),
      type: 'reward',
      title: `🪙 +${formattedCoins} Coins Time Bonus Claimed!`,
      desc: `Claimed for ${hours} hours of app usage on Trending. (₹${(coins / 10).toFixed(2)})`,
      time: 'Just now',
      read: false,
    };
    setNotifications((prev) => [newNotif, ...prev]);
    if (Capacitor.isNativePlatform()) {
      showRewardedAd().catch(() => {});
    }
  };

  const handleAddUsageTime = (additionalSeconds: number) => {
    setUsageSeconds((prev) => {
      const next = Math.max(0, prev + additionalSeconds);
      localStorage.setItem(`${STORAGE_KEY}_usage_sec`, next.toString());
      return next;
    });
  };

  const handleResetUsageTime = () => {
    setUsageSeconds(0);
    localStorage.setItem(`${STORAGE_KEY}_usage_sec`, '0');
    setUser((prev) => ({
      ...prev,
      claimedTimeMilestones: [],
    }));
    addToast('Usage time reset to 0h 0m', 'info');
  };

  // Toast helper
  const addToast = (text: string, type: ToastMessage['type'] = 'info') => {
    const id = Date.now().toString() + Math.random();
    setToasts((prev) => [...prev.slice(-3), { id, text, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2400);
  };

  const dismissToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  useEffect(() => {
    try {
      localStorage.setItem(`${STORAGE_KEY}_blocked_users`, JSON.stringify(blockedUsers));
    } catch {}
  }, [blockedUsers]);

  useEffect(() => {
    try {
      localStorage.setItem(`${STORAGE_KEY}_hidden_posts`, JSON.stringify(hiddenPostIds));
    } catch {}
  }, [hiddenPostIds]);

  const handleSubmitReport = async ({
    post,
    reason,
    details,
    hidePost,
  }: {
    post: PostItem;
    reason: string;
    details: string;
    hidePost: boolean;
  }) => {
    await WalletApiService.submitModerationReport({
      targetType: 'VIDEO',
      targetId: String(post.id),
      targetHandle: post.user,
      reason,
      details,
      reportedBy: user.username,
    });
    if (hidePost) {
      setHiddenPostIds((prev) => Array.from(new Set([...prev, String(post.id)])));
      if (fullScreenPostId !== null && String(fullScreenPostId) === String(post.id)) {
        setFullScreenPostId(null);
      }
    }
    addToast('Report submitted to Short Trending Safety Desk. 🛡️', 'success');
  };

  const handleBlockUser = async (username: string) => {
    const clean = username.trim().replace(/^@+/, '').toLowerCase();
    if (!clean) return;
    setBlockedUsers((prev) => Array.from(new Set([...prev, clean])));
    if (
      fullScreenPostId !== null &&
      posts.some((p) => String(p.id) === String(fullScreenPostId) && p.user.toLowerCase() === clean)
    ) {
      setFullScreenPostId(null);
    }
    await WalletApiService.blockUser(user.username, clean);
    addToast(`Blocked @${clean}. Their videos are now hidden.`, 'info');
  };

  const handleUnblockUser = async (username: string) => {
    const clean = username.trim().replace(/^@+/, '').toLowerCase();
    setBlockedUsers((prev) => prev.filter((u) => u !== clean));
    await WalletApiService.unblockUser(user.username, clean);
    addToast(`Unblocked @${clean}.`, 'success');
  };

  // Native Android Hardware Back Button & Gesture Navigation Handler
  const backHandlerRef = useRef<() => boolean>(() => false);
  backHandlerRef.current = () => {
    // 1. Let nested overlays (SettingsModal, Edit Profile, Photo Sheet) intercept first
    const overlayEvent = new CustomEvent('shorttrending:close-overlay', { cancelable: true });
    if (!window.dispatchEvent(overlayEvent)) {
      return true;
    }
    // 2. Close active top-level modals in priority order
    if (reportBlockPost !== null) {
      setReportBlockPost(null);
      return true;
    }
    if (bulkSeriesModalOpen) {
      setBulkSeriesModalOpen(false);
      setBulkSeriesTargetId(null);
      return true;
    }
    if (activeAdAction !== null) {
      setActiveAdAction(null);
      return true;
    }
    if (adCampaignModalOpen) {
      setAdCampaignModalOpen(false);
      return true;
    }
    if (isStoryCreatorOpen) {
      setIsStoryCreatorOpen(false);
      return true;
    }
    if (isStoryViewerOpen) {
      setIsStoryViewerOpen(false);
      setSelectedStoryGroupIndex(null);
      return true;
    }
    if (remixStudioOpen) {
      setRemixStudioOpen(false);
      setActiveRemixPost(null);
      return true;
    }
    if (shortReelActionModalOpen) {
      setShortReelActionModalOpen(false);
      setSelectedShortForReel(null);
      return true;
    }
    if (apnaMusicModalOpen) {
      setApnaMusicModalOpen(false);
      return true;
    }
    if (musicModalOpen) {
      setMusicModalOpen(false);
      return true;
    }
    if (googlePlayConsoleModalOpen) {
      setGooglePlayConsoleModalOpen(false);
      return true;
    }
    if (playStoreOpinionModalOpen) {
      setPlayStoreOpinionModalOpen(false);
      return true;
    }
    if (playStoreModalOpen) {
      setPlayStoreModalOpen(false);
      return true;
    }
    if (shareModalPost !== null) {
      setShareModalPost(null);
      return true;
    }
    if (downloadModalPost !== null) {
      setDownloadModalPost(null);
      return true;
    }
    if (languageModalOpen) {
      setLanguageModalOpen(false);
      return true;
    }
    if (authModalOpen) {
      setAuthModalOpen(false);
      return true;
    }
    if (activeCommentPostId !== null) {
      setActiveCommentPostId(null);
      return true;
    }
    if (editorModalOpen) {
      setEditorModalOpen(false);
      return true;
    }
    // 3. Exit Full-Screen Video Viewer
    if (fullScreenPostId !== null) {
      setFullScreenPostId(null);
      return true;
    }
    // 4. Return to Home tab from secondary tabs
    if (activeNav !== 'home') {
      audioPreviewEngine.stop();
      setActiveNav('home');
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return true;
    }
    // 5. Already on Home: double-tap Back within 2s to exit Android app
    const now = Date.now();
    if (now - lastBackPressRef.current < 2000) {
      CapacitorApp.exitApp().catch(() => {});
      return true;
    }
    lastBackPressRef.current = now;
    addToast('Press Back again to exit Short Trending', 'info');
    return true;
  };

  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    let listenerHandle: { remove: () => Promise<void> } | null = null;
    CapacitorApp.addListener('backButton', () => {
      backHandlerRef.current();
    }).then((handle) => {
      listenerHandle = handle;
    });
    return () => {
      if (listenerHandle) {
        listenerHandle.remove().catch(() => {});
      }
    };
  }, []);

  // Manage native Android AdMob banner visibility cleanly outside fullscreen/upload views
  useEffect(() => {
    if (!Capacitor.isNativePlatform()) return;
    const shouldShowBanner =
      fullScreenPostId === null &&
      !isStoryViewerOpen &&
      activeNav !== 'upload';
    if (shouldShowBanner) {
      showBannerAd().catch(() => {});
    } else {
      hideBannerAd().catch(() => {});
    }
  }, [fullScreenPostId, isStoryViewerOpen, activeNav]);

  const handleChangeLanguage = (newCode: string) => {
    setCurrentLang(newCode);
    const langObj = LANGUAGES.find((l) => l.code === newCode);
    if (langObj) {
      addToast(`Language set to ${langObj.flag} ${langObj.nativeName} (${langObj.name})`, 'success');
    }
  };

  // Like video handler with automatic creator reward & anti-fraud deduplication
  const handleLikePost = (postId: string | number) => {
    const targetPost = posts.find((p) => p.id === postId);
    const nextLiked = targetPost ? !targetPost.isLiked : true;

    setPosts((prev) =>
      prev.map((p) => {
        if (p.id === postId) {
          const delta = nextLiked ? 1 : -1;
          return {
            ...p,
            isLiked: nextLiked,
            likes: Math.max(0, p.likes + delta),
          };
        }
        return p;
      })
    );

    // Call server-side atomic engagement reward API:
    // 100 valid likes = 100 Coins = ₹1.00 (1 coin/like). Deduplicates so unliking/re-liking doesn't double-award!
    WalletApiService.recordLike({
      creatorId: targetPost?.user || user.username,
      videoId: postId,
      videoTitle: targetPost?.caption || 'Short Trending Reel',
      userId: user.username,
      isLiked: nextLiked,
    }).then((res) => {
      if (res.rewarded && res.coinsEarned > 0) {
        setUser((prev) => ({
          ...prev,
          coins: Math.round((prev.coins + res.coinsEarned) * 100) / 100,
          likes: prev.likes + 1,
        }));
        addToast(res.notificationMessage || `+${res.coinsEarned} 🪙 Creator Reward Added!`, 'coin');
      } else if (res.reason && nextLiked) {
        // User notification explaining deduplication or criteria
        addToast(res.reason, 'info');
      } else if (nextLiked) {
        addToast('Liked! Video saved to your liked reels.', 'info');
      }
    });
  };

  // View video duration watcher with automatic view rewards:
  // 1,000 valid views = 1,000 Coins = ₹10.00 (1 coin/view). Partial rewards e.g. 500 views = 500 Coins.
  const handleViewPost = (post: PostItem, durationSec: number) => {
    if (post.isSponsored && post.adCampaignId) {
      WalletApiService.recordAdEvent(
        post.adCampaignId,
        'impression',
        post.adPlacement || 'reel',
        user.username
      ).then((res) => {
        if (res.success && res.stats?.creatorShareInr) {
          refreshAdCampaigns();
        }
      });
      return;
    }

    WalletApiService.recordView({
      creatorId: post.user || 'trending_creator',
      videoId: post.id,
      videoTitle: post.caption,
      userId: user.username,
      durationWatchedSec: durationSec,
      count: 1,
    }).then((res) => {
      if (res.rewarded && res.coinsEarned > 0) {
        setUser((prev) => ({
          ...prev,
          coins: Math.round((prev.coins + res.coinsEarned) * 100) / 100,
        }));
      }
    });
  };

  // Follow creator handler
  const handleFollowPost = (postId: string | number) => {
    setPosts((prev) =>
      prev.map((p) => {
        if (p.id === postId) {
          const nextFollowing = !p.isFollowing;
          return { ...p, isFollowing: nextFollowing };
        }
        return p;
      })
    );

    setUser((prev) => ({
      ...prev,
      following: prev.following + 1,
      coins: prev.coins + 2,
    }));

    addToast('Following creator! +2 🪙 Coins earned', 'coin');
  };

  // Share video handler (Opens Short Trending Share Sheet with WhatsApp, Socials & Watermark Download)
  const handleSharePost = (post: PostItem) => {
    setShareModalPost(post);
  };

  // Share reward callback:
  // 10 valid shares = 100 Coins = ₹1.00 (10 coins/share)
  const handleRecordShareReward = (post: PostItem, platform = 'WhatsApp') => {
    WalletApiService.recordShare({
      creatorId: post.user || user.username,
      videoId: post.id,
      videoTitle: post.caption,
      userId: user.username,
      platform,
    }).then((res) => {
      if (res.rewarded && res.coinsEarned > 0) {
        setUser((prev) => ({
          ...prev,
          coins: Math.round((prev.coins + res.coinsEarned) * 100) / 100,
        }));
        addToast(res.notificationMessage || `+${res.coinsEarned} 🪙 Share Creator Reward Added!`, 'coin');
      }
    });
  };

  // Comments handler
  const handleOpenComments = (postId: string | number) => {
    setActiveCommentPostId(postId);
  };

  // 10 valid comments = 50 Coins = ₹0.50 (5 coins/comment)
  const handleAddComment = (postId: string | number, text: string) => {
    const targetPost = posts.find((p) => p.id === postId);

    const newComment: CommentItem = {
      id: 'c_' + Date.now(),
      user: user.username,
      avatar: user.avatarUrl,
      text,
      time: 'Just now',
      likes: 0,
      isLiked: false,
    };

    setCommentsMap((prev) => ({
      ...prev,
      [String(postId)]: [newComment, ...(prev[String(postId)] || [])],
    }));

    setPosts((prev) =>
      prev.map((p) =>
        p.id === postId ? { ...p, commentsCount: p.commentsCount + 1 } : p
      )
    );

    // Call server-side atomic comment reward API
    WalletApiService.recordComment({
      creatorId: targetPost?.user || user.username,
      videoId: postId,
      videoTitle: targetPost?.caption || 'Short Trending Reel',
      userId: user.username,
      commentText: text,
    }).then((res) => {
      if (res.rewarded && res.coinsEarned > 0) {
        setUser((prev) => ({
          ...prev,
          coins: Math.round((prev.coins + res.coinsEarned) * 100) / 100,
        }));
        addToast(res.notificationMessage || `Comment posted! +${res.coinsEarned} 🪙 Coin earned`, 'coin');
      } else if (res.reason) {
        addToast(res.reason, 'info');
      } else {
        addToast('Comment posted! 💬', 'info');
      }
    });
  };

  const handleLikeComment = (commentId: string) => {
    if (!activeCommentPostId) return;
    const pId = String(activeCommentPostId);
    setCommentsMap((prev) => ({
      ...prev,
      [pId]: (prev[pId] || []).map((c) => {
        if (c.id === commentId) {
          const nextLiked = !c.isLiked;
          return {
            ...c,
            isLiked: nextLiked,
            likes: Math.max(0, c.likes + (nextLiked ? 1 : -1)),
          };
        }
        return c;
      }),
    }));
  };

  const handleSeriesCreated = (newSeries: ShortSeries) => {
    setShortSeriesList((prev) => [newSeries, ...prev]);
    const ep1 = newSeries.episodes[0];
    if (ep1) {
      const seriesFeedPost: PostItem = {
        id: `post_${newSeries.id}_ep1`,
        user: newSeries.creatorHandle,
        name: newSeries.creatorName,
        avatar: user.avatarUrl || newSeries.posterUrl,
        caption: `📺 Short Series Ep 1 (${newSeries.totalEpisodes} Episodes): ${newSeries.hindiTitle || newSeries.title} — ${newSeries.description}`,
        tags: `#ShortSeries #${newSeries.genre.replace(/[^a-zA-Z0-9]/g, '')} #MicroDrama`,
        likes: 0,
        commentsCount: 0,
        sharesCount: 0,
        views: 0,
        videoUrl: ep1.videoUrl,
        imageUrl: newSeries.posterUrl,
        thumbnailUrl: newSeries.posterUrl,
        soundTitle: `${newSeries.title} Original Series Score`,
        category: 'Short Series',
        seriesId: newSeries.id,
        seriesTitle: newSeries.title,
        episodeNumber: 1,
        createdAt: Date.now(),
      };
      setPosts((prev) => [seriesFeedPost, ...prev]);
    }
    setUser((prev) => ({ ...prev, coins: prev.coins + 15 }));
    setActiveNav('series');
  };

  const handleEpisodesAppended = (seriesId: string, newEpisodes: ShortSeriesEpisode[]) => {
    setShortSeriesList((prev) =>
      prev.map((s) =>
        s.id === seriesId
          ? {
              ...s,
              episodes: [...s.episodes, ...newEpisodes],
              totalEpisodes: s.episodes.length + newEpisodes.length,
            }
          : s
      )
    );
    setActiveNav('series');
  };

  // Withdrawal handler
  const handleWithdraw = (
    amountInr: number,
    method: 'UPI' | 'Bank Account',
    payTo: string
  ) => {
    // Rule: Non-monetized accounts can only withdraw up to ₹100
    if (amountInr > 100 && !user.isMonetized) {
      addToast('₹100 से अधिक निकालने के लिए चैनल को Monetize करना होगा! (1,000 Coins या 5k फॉलोअर्स + 100k व्यूज)', 'error');
      return false;
    }

    const coinsNeeded = amountInr * 10;
    if (coinsNeeded > user.coins) {
      return false;
    }

    const newReq: WithdrawalRequest = {
      id: 'w_' + Date.now(),
      amountInr,
      coinsDeducted: coinsNeeded,
      method,
      payTo,
      status: 'Processing',
      date: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }),
    };

    setUser((prev) => ({
      ...prev,
      coins: prev.coins - coinsNeeded,
    }));

    setWithdrawals((prev) => [newReq, ...prev]);
    return true;
  };

  // Open Studio Editor with picked file or media url & mode
  const handleOpenEditorWithFile = (file: File) => {
    setEditorMediaFile(file);
    setEditorMediaUrl(null);
    setEditorInitialMode('reel');
    setEditorModalOpen(true);
  };

  const handleOpenEditorWithMedia = (file: File | null, url?: string, mode?: 'reel' | 'post' | 'story') => {
    setEditorMediaFile(file);
    setEditorMediaUrl(url || null);
    if (mode) setEditorInitialMode(mode);
    setEditorModalOpen(true);
  };

  // Publish flow
  const handlePublishPost = (postData: {
    file: File | null;
    caption: string;
    hashtags: string;
    privacy: 'Public' | 'Followers' | 'Private';
    soundTitle: string;
    editorSettings?: EditorSettings;
  }) => {
    const { file, caption, hashtags, privacy, soundTitle, editorSettings } = postData;
    let url: string | null = null;
    if (file) {
      url = URL.createObjectURL(file);
    }

    const postId = 'post_' + Date.now();
    const isVid = file ? isVideoFile(file) : true;
    const finalVideoUrl = isVid
      ? (url || editorSettings?.customMediaUrl || 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4')
      : null;
    const finalImageUrl = !isVid
      ? (url || editorSettings?.customMediaUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=900&auto=format&fit=crop&q=80')
      : null;

    const videoMediaId = file && isVid ? `vid_${postId}` : undefined;
    if (file && videoMediaId) {
      saveMediaBlob(videoMediaId, file);
    }

    const bgMusicUrl = editorSettings?.backgroundMusicUrl;
    const bgAudioMediaId = bgMusicUrl && bgMusicUrl.startsWith('blob:') ? `bgaud_${postId}` : undefined;
    if (bgMusicUrl && bgAudioMediaId) {
      fetch(bgMusicUrl)
        .then((res) => res.blob())
        .then((blob) => saveMediaBlob(bgAudioMediaId, blob))
        .catch(() => {});
    }

    const preserveOriginalAudio = editorSettings?.preserveOriginalAudio ?? true;
    const originalAudioVolume = editorSettings?.originalAudioVolume ?? 1;
    const backgroundMusicTitle = editorSettings?.backgroundMusicTitle;
    const backgroundMusicSynthPattern = editorSettings?.backgroundMusicSynthPattern;
    const backgroundMusicVolume = editorSettings?.backgroundMusicVolume ?? 0.35;
    const audioLanguage = editorSettings?.audioLanguage || 'Auto / All Languages';

    const newPost: PostItem = {
      id: postId,
      user: user.username,
      name: user.name,
      avatar: user.avatarUrl,
      caption,
      tags: hashtags,
      likes: 1,
      commentsCount: 0,
      sharesCount: 0,
      views: 1,
      videoUrl: finalVideoUrl,
      imageUrl: finalImageUrl,
      thumbnailUrl: editorSettings?.thumbnailDataUrl || (finalImageUrl ? finalImageUrl : undefined),
      soundTitle: soundTitle || 'Original Audio',
      preserveOriginalAudio,
      originalAudioVolume,
      backgroundMusicTitle,
      backgroundMusicUrl: bgMusicUrl,
      backgroundMusicSynthPattern,
      backgroundMusicVolume,
      audioLanguage,
      videoMediaId,
      bgAudioMediaId,
      filter: editorSettings?.filter,
      overlayText: editorSettings?.overlayText,
      sticker: editorSettings?.sticker,
      privacy,
      category: 'Trending',
      createdAt: Date.now(),
      isLiked: true,
      isFollowing: false,
    };

    setPosts((prev) => [newPost, ...prev]);
    setDraftEditorSettings(null);
    setDraftBackgroundMusic(null);
    setDraftSoundTitle(undefined);

    // +5 Creator Coins Bonus
    setUser((prev) => ({
      ...prev,
      coins: prev.coins + 5,
      views: prev.views + 10,
    }));

    confetti({
      particleCount: 100,
      spread: 80,
      origin: { y: 0.6 },
      colors: ['#ff167f', '#7a35ff', '#00dfd8', '#ffb703'],
    });

    addToast('Reel published with Full Original Audio! +5 🪙 Coins added 🎉', 'coin');
    setActiveNav('home');
    setActivePostIndex(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Login handler - immediately opens app to home feed
  const handleLoginSuccess = (email: string, name: string, avatarUrl?: string) => {
    setUser((prev) => ({
      ...prev,
      email,
      name,
      username: name.toLowerCase().replace(/\s+/g, '_'),
      avatarUrl: avatarUrl || prev.avatarUrl,
      logged: true,
    }));
    setAuthModalOpen(false);
    setActiveNav('home');
    addToast(`App Kholen / स्वागत है @${name}! 🚀 Explore all Reels & Remixes`, 'success');
  };

  // Short video Reel creation & Remix handlers
  const handleOpenRemix = (post: PostItem) => {
    setSelectedShortForReel(post);
    setShortReelActionModalOpen(true);
  };

  const handleSelectRemixLayoutFromModal = (layout: RemixLayoutType) => {
    if (selectedShortForReel) {
      setActiveRemixPost(selectedShortForReel);
      setRemixInitialLayout(layout);
      setRemixStudioOpen(true);
    }
  };

  const handleUseAudioFromShort = (post: PostItem) => {
    const soundName = post.soundTitle || `Audio from @${post.user}`;
    setDraftSoundTitle(soundName);
    const cleanUser = post.user.replace(/[^a-zA-Z0-9]/g, '');
    setDraftHashtags(`#${soundName.replace(/[^a-zA-Z0-9]/g, '').slice(0, 15)} #RemixWith${cleanUser} #TrendingReels #DesiReels`);
    setUser((prev) => ({ ...prev, coins: prev.coins + 5 }));
    addToast(`🎵 @${post.user} का ऑडियो चुना गया! 100% नो कॉपीराइट स्ट्राइक (+5 🪙)`, 'coin');
    setActiveNav('upload');
  };

  const handleCutVideoFromShort = (post: PostItem) => {
    const soundName = post.soundTitle || `Hook - @${post.user}`;
    setDraftSoundTitle(soundName);
    setDraftHashtags(`#CutHook #RemixWith${post.user.replace(/[^a-zA-Z0-9]/g, '')} #ViralShorts`);
    setUser((prev) => ({ ...prev, coins: prev.coins + 5 }));
    addToast(`✂️ @${post.user} का वीडियो क्लिप चुना गया! एडिटिंग स्टूडियो खुल रहा है (+5 🪙)`, 'coin');
    handleOpenEditorWithMedia(null, post.videoUrl || undefined, 'reel');
  };

  const handlePostRemix = (remixData: {
    videoBlob?: Blob | null;
    videoUrl: string;
    caption: string;
    hashtags: string;
    privacy: 'Public' | 'Followers' | 'Private';
    layout: RemixLayoutType;
    originalPost: PostItem;
    overlayText?: string;
    filter?: string;
  }) => {
    const { videoUrl, caption, hashtags, privacy, layout, originalPost, overlayText, filter } = remixData;

    const newRemixPost: PostItem = {
      id: 'remix_' + Date.now(),
      user: user.username,
      name: user.name,
      avatar: user.avatarUrl,
      caption,
      tags: hashtags,
      likes: 1,
      commentsCount: 0,
      sharesCount: 0,
      views: 1,
      remixesCount: 0,
      remixOf: {
        id: originalPost.id,
        user: originalPost.user,
        name: originalPost.name,
        avatar: originalPost.avatar,
        videoUrl: originalPost.videoUrl,
        caption: originalPost.caption,
        layout,
      },
      videoUrl,
      imageUrl: originalPost.imageUrl,
      thumbnailUrl: originalPost.thumbnailUrl,
      soundTitle: originalPost.soundTitle || `Original Audio · Remix @${originalPost.user}`,
      preserveOriginalAudio: true,
      originalAudioVolume: 1,
      audioLanguage: originalPost.audioLanguage || 'Auto / All Languages',
      filter,
      overlayText,
      privacy,
      category: originalPost.category || 'Trending',
      createdAt: Date.now(),
      isLiked: true,
      isFollowing: false,
    };

    // Prepend new remix to posts and increment original post's remix count
    setPosts((prev) => [
      newRemixPost,
      ...prev.map((p) => (p.id === originalPost.id ? { ...p, remixesCount: (p.remixesCount || 0) + 1 } : p)),
    ]);

    // Send notification
    const newNotif: NotificationItem = {
      id: 'n-remix-' + Date.now(),
      type: 'remix',
      title: `@${user.username} ने आपकी video का Remix बनाया! 🔥`,
      desc: `Check out the new Remix: "${caption.slice(0, 40)}..." with original creator @${originalPost.user}`,
      time: 'Just now',
      read: false,
      userAvatar: user.avatarUrl,
      postId: newRemixPost.id,
    };
    setNotifications((prev) => [newNotif, ...prev]);

    // Reward coins
    setUser((prev) => ({
      ...prev,
      coins: prev.coins + 5,
      views: prev.views + 25,
    }));

    confetti({
      particleCount: 90,
      spread: 75,
      origin: { y: 0.6 },
      colors: ['#ff167f', '#7a35ff', '#00dfd8'],
    });

    addToast(`🎉 Remix published! Original creator @${originalPost.user} credited (+5 🪙 Coins)`, 'coin');
    setActiveNav('home');
    setActivePostIndex(0);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleViewOriginalVideo = (originalPostId: string | number) => {
    setActiveNav('home');
    setFeedCategory('For You');
    const found = posts.find((p) => p.id === originalPostId);
    if (found) {
      addToast(`Showing original video by @${found.user} 🎬`, 'info');
    }
  };

  const handleLogout = () => {
    setUser((prev) => ({
      ...prev,
      logged: false,
    }));
    addToast('Logged out of session', 'info');
  };

  // Sub-categories list mapped to localized values and distinct genres
  const categoriesList = [
    { id: 'For You', label: t.forYou },
    { id: 'Trending', label: '🔥 ' + t.trending },
    { id: 'Short Series', label: '📺 Short Series' },
    { id: 'Comedy', label: '😂 ' + t.comedy },
    { id: 'Songs', label: '🎵 ' + t.music },
    { id: 'Bhojpuri', label: '🔊 Bhojpuri Hits' },
    { id: 'Regional', label: '🥁 Regional Songs' },
    { id: 'Remix', label: '⚡ Remix & 8D' },
    { id: 'Dance', label: '💃 Dance' },
    { id: 'Tech', label: '⚡ Tech' },
    { id: 'Fitness', label: '💪 Fitness' },
    { id: 'Food', label: '🍛 Food' },
    { id: 'Shayari', label: '✍️ Shayari' },
    { id: 'Following', label: '👤 ' + t.following },
  ];

  // Filtered feed for Home (excludes blocked creators & hidden reports)
  const visiblePosts = posts.filter(
    (p) =>
      !blockedUsers.includes((p.user || '').toLowerCase()) &&
      !hiddenPostIds.includes(String(p.id))
  );
  const candidateBase =
    feedCategory === 'For You' && recommendedPosts.length > 0 ? recommendedPosts : visiblePosts;
  const candidatePosts = candidateBase.filter(
    (p) =>
      !blockedUsers.includes((p.user || '').toLowerCase()) &&
      !hiddenPostIds.includes(String(p.id))
  );
  const feedPosts = candidatePosts.filter((p) => {
    if (feedCategory === 'For You') return true;
    if (feedCategory === 'Following') return p.isFollowing;
    if (feedCategory === 'Short Series') return p.category === 'Short Series' || Boolean(p.seriesId);
    if (feedCategory === 'Trending') return p.category === 'Trending' || (p.views && p.views > 300000);
    if (feedCategory === 'Bhojpuri') {
      return (
        p.caption.toLowerCase().includes('bhojpuri') ||
        p.tags?.toLowerCase().includes('bhojpuri') ||
        p.soundTitle?.toLowerCase().includes('bhojpuri') ||
        p.soundTitle?.toLowerCase().includes('pawan') ||
        p.soundTitle?.toLowerCase().includes('khesari') ||
        p.soundTitle?.toLowerCase().includes('lagelu')
      );
    }
    if (feedCategory === 'Regional') {
      return (
        p.caption.toLowerCase().includes('punjabi') ||
        p.caption.toLowerCase().includes('haryanvi') ||
        p.caption.toLowerCase().includes('south') ||
        p.caption.toLowerCase().includes('tamil') ||
        p.caption.toLowerCase().includes('dhol') ||
        p.tags?.toLowerCase().includes('punjabi') ||
        p.tags?.toLowerCase().includes('haryanvi') ||
        p.tags?.toLowerCase().includes('south') ||
        p.soundTitle?.toLowerCase().includes('punjabi') ||
        p.soundTitle?.toLowerCase().includes('daman') ||
        p.soundTitle?.toLowerCase().includes('kuthu')
      );
    }
    if (feedCategory === 'Remix') {
      return (
        p.caption.toLowerCase().includes('remix') ||
        p.caption.toLowerCase().includes('bass') ||
        p.caption.toLowerCase().includes('8d') ||
        p.tags?.toLowerCase().includes('remix') ||
        p.tags?.toLowerCase().includes('8d') ||
        p.soundTitle?.toLowerCase().includes('remix') ||
        p.soundTitle?.toLowerCase().includes('bass')
      );
    }
    return p.category === feedCategory;
  });

  const activeAds = adCampaigns.filter((c) => c.status === 'ACTIVE');

  // Auto-inject Story Ads into StoryBar & StoryViewer
  const storyAdsGroups: UserStoryGroup[] = activeAds
    .filter((c) => c.targetPlacements.includes('story'))
    .map((c) => ({
      userId: `ad_story_${c.id}`,
      username: c.brandName,
      name: c.brandName,
      avatar: c.brandLogo,
      hasUnseen: true,
      isSponsored: true,
      sponsorBadge: c.discountBadge || 'AD',
      stories: [
        {
          id: `ad_st_item_${c.id}`,
          userId: `ad_story_${c.id}`,
          username: c.brandName,
          name: c.brandName,
          userAvatar: c.brandLogo,
          mediaUrl: c.mediaUrl,
          mediaType: c.mediaType,
          caption: c.headline,
          timestamp: Date.now(),
          timeAgo: 'Sponsored',
          likes: c.clicks || 0,
          isSponsored: true,
          adBrandName: c.brandName,
          adBrandLogo: c.brandLogo,
          adHeadline: c.headline,
          adCtaText: c.ctaText,
          adCtaUrl: c.ctaUrl,
          adDiscountCode: c.discountCode,
          adDiscountBadge: c.discountBadge,
          adCampaignId: c.id,
          adProviderSource: c.providerSource,
          adVerified: c.verifiedAdvertiser ?? true,
        },
      ],
    }));

  const storyGroupsWithAds: UserStoryGroup[] = [
    ...storyGroups.slice(0, 2),
    ...storyAdsGroups,
    ...storyGroups.slice(2),
  ];

  // Auto-inject Reel & Feed Post Ads automatically every 3 posts
  const feedAdCampaigns = activeAds.filter(
    (c) => c.targetPlacements.includes('reel') || c.targetPlacements.includes('post')
  );
  const feedPostsWithAds: PostItem[] = [];
  let adCursor = 0;
  feedPosts.forEach((post, idx) => {
    feedPostsWithAds.push(post);
    if ((idx + 1) % 3 === 0 && feedAdCampaigns.length > 0) {
      const ad = feedAdCampaigns[adCursor % feedAdCampaigns.length];
      adCursor += 1;
      feedPostsWithAds.push({
        id: `ad_feed_${ad.id}_${idx}`,
        user: ad.advertiserHandle || ad.brandName.toLowerCase().replace(/\s+/g, '_'),
        name: ad.brandName,
        avatar: ad.brandLogo,
        caption: `${ad.headline} — ${ad.caption}`,
        tags: `#${ad.category.replace(/[^a-zA-Z0-9]/g, '')} #Sponsored #Ad`,
        likes: ad.clicks || 0,
        commentsCount: 0,
        sharesCount: 0,
        views: ad.impressions || 0,
        videoUrl: ad.mediaType === 'video' ? ad.mediaUrl : null,
        imageUrl: ad.mediaType === 'image' ? ad.mediaUrl : null,
        thumbnailUrl: ad.thumbnailUrl || ad.mediaUrl,
        soundTitle: ad.providerSource ? `${ad.providerSource} • Sponsored` : 'Sponsored Promo Audio',
        category: ad.category,
        createdAt: Date.now(),
        isSponsored: true,
        adBrandName: ad.brandName,
        adBrandLogo: ad.brandLogo,
        adHeadline: ad.headline,
        adCtaText: ad.ctaText,
        adCtaUrl: ad.ctaUrl,
        adDiscountCode: ad.discountCode,
        adDiscountBadge: ad.discountBadge,
        adCampaignId: ad.id,
        adPlacement: ad.targetPlacements.includes('reel') ? 'reel' : 'post',
        adProviderSource: ad.providerSource,
        adVerified: ad.verifiedAdvertiser ?? true,
      });
    }
  });

  const unreadNotificationsCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="min-h-screen bg-[#07030e] text-white flex flex-col items-center select-none font-sans">
      {/* App Container */}
      <div className="w-full max-w-lg min-h-screen bg-gradient-to-b from-[#100720] via-[#090414] to-[#06020c] flex flex-col pb-[70px] shadow-2xl relative">
        {/* Sticky Header with Language Picker and Instagram Navigation Icons */}
        <Header
          user={user}
          activeTab={activeNav}
          currentLang={currentLang}
          t={t}
          usageSeconds={usageSeconds}
          unreadCount={unreadNotificationsCount}
          onOpenLanguageSelector={() => setLanguageModalOpen(true)}
          onOpenRewards={() => setActiveNav('rewards')}
          onOpenSearch={() => setActiveNav('search')}
          onOpenRankings={() => setActiveNav('rankings')}
          onOpenCompetitions={() => setActiveNav('competitions')}
          onOpenProfile={() => setActiveNav('profile')}
          onOpenAuth={() => setAuthModalOpen(true)}
          onOpenSeries={() => setActiveNav('series')}
          onOpenStoryCreator={handleOpenStoryCreator}
          onOpenApnaMusic={() => handleOpenApnaMusic('library')}
          onOpenAppDownload={() => setPlayStoreModalOpen(true)}
          onOpenAdStudio={() => setAdCampaignModalOpen(true)}
        />

        {/* Dynamic Views */}
        <main className="flex-1 w-full flex flex-col">
          {/* INSTAGRAM HOME FEED (STORIES RAIL + DUAL FEED/REELS SWITCHER) */}
          {activeNav === 'home' && (
            <InstagramHomeFeed
              posts={feedPostsWithAds}
              storyGroups={storyGroupsWithAds}
              currentUser={user}
              categoriesList={categoriesList}
              feedCategory={feedCategory}
              onSelectCategory={(cat) => setFeedCategory(cat)}
              onSelectStoryGroup={handleSelectStoryGroup}
              onOpenStoryCreator={handleOpenStoryCreator}
              onLike={handleLikePost}
              onFollow={handleFollowPost}
              onOpenComments={handleOpenComments}
              onShare={handleSharePost}
              onRemix={handleOpenRemix}
              onViewOriginalVideo={handleViewOriginalVideo}
              onDownload={(post) => setDownloadModalPost(post)}
              onSelectTag={(_tag) => {
                setActiveNav('search');
              }}
              onSelectSound={(soundTitle) => {
                setDraftSoundTitle(soundTitle);
                const currentPost = feedPosts[activePostIndex] || posts[0];
                if (currentPost) {
                  setSelectedShortForReel(currentPost);
                  setShortReelActionModalOpen(true);
                } else {
                  handleOpenApnaMusic('library');
                }
              }}
              onView={handleViewPost}
              onAddCommentDirect={handleAddCommentDirect}
              onToast={addToast}
              onOpenAdAction={handleOpenAdAction}
              onOpenSeriesHub={() => setActiveNav('series')}
              onOpenBulkSeriesUpload={() => {
                setBulkSeriesTargetId(null);
                setBulkSeriesModalOpen(true);
              }}
              onOpenFullScreen={(post) => {
                enterMobileFullscreen();
                setFullScreenSource('feed');
                setFullScreenPostId(post.id);
              }}
              onReportOrBlock={(post) => setReportBlockPost(post)}
              t={t}
            />
          )}

          {/* 🏆 TOP 50 RANKINGS (GAANA, COMEDY, FUTURE ADS, CREATORS, CHALLENGES) */}
          {activeNav === 'rankings' && (
            <RankingsView
              user={user}
              initialCategory={rankingsCategory}
              onUpdateUser={(updated) => setUser((prev) => ({ ...prev, ...updated }))}
              onSelectSongOrTopicForReel={(item) => {
                if (item.category === 'gaana') {
                  setDraftSoundTitle(item.title);
                  setDraftHashtags(`#${item.title.replace(/[^a-zA-Z0-9]/g, '')} #TrendingGaana #Top50`);
                } else if (item.category === 'comedy') {
                  setDraftSoundTitle(`Comedy Audio: ${item.title}`);
                  setDraftHashtags(`#${item.title.replace(/[^a-zA-Z0-9]/g, '')} #ComedyReels #DesiHumor`);
                } else if (item.category === 'future_ads') {
                  setDraftSoundTitle(`Brand Anthem: ${item.title}`);
                  setDraftHashtags(`#${item.title.replace(/[^a-zA-Z0-9]/g, '')} #BrandCollab #Sponsored`);
                } else if (item.category === 'challenges') {
                  setDraftHashtags(`${item.title} #ViralChallenge #Trending50`);
                }
                setActiveNav('upload');
                addToast(`Selected "${item.title}" for your new reel! 🎬`, 'success');
              }}
              onOpenCompetitions={() => setActiveNav('competitions')}
              onToast={addToast}
            />
          )}

          {/* 🏆 ALL-INDIA TALENT & ART COMPETITIONS ARENA (26 CATEGORIES, VOTING, RANKING & WINNERS) */}
          {activeNav === 'competitions' && (
            <div className="w-full px-3 sm:px-4 pt-3">
              <CompetitionArenaView
                currentUser={user}
                onRewardCoins={(amount) => {
                  setUser((prev) => ({
                    ...prev,
                    coins: Math.max(0, Math.round((prev.coins + amount) * 100) / 100),
                  }));
                }}
                onOpenWallet={() => {
                  setRewardsInitialTab('creatorWallet');
                  setActiveNav('rewards');
                }}
                onToast={addToast}
              />
            </div>
          )}

          {/* SEARCH / EXPLORE */}
          {activeNav === 'search' && (
            <SearchView
              posts={visiblePosts}
              onSelectPost={(post) => {
                const foundIdx = posts.findIndex((p) => p.id === post.id);
                if (foundIdx !== -1) setActivePostIndex(foundIdx);
                enterMobileFullscreen();
                setFullScreenSource('all');
                setFullScreenPostId(post.id);
              }}
              onSearchTag={() => {}}
              onOpenRankings={(cat) => {
                if (cat) setRankingsCategory(cat);
                setActiveNav('rankings');
              }}
            />
          )}

          {/* CREATE / STUDIO */}
          {activeNav === 'upload' && (
            <CreateView
              onOpenEditorWithFile={handleOpenEditorWithFile}
              onOpenEditorWithMedia={handleOpenEditorWithMedia}
              onOpenPlayStoreModal={() => setPlayStoreModalOpen(true)}
              onPublish={handlePublishPost}
              onToast={addToast}
              initialSoundTitle={draftSoundTitle}
              initialBackgroundMusic={draftBackgroundMusic}
              initialEditorSettings={draftEditorSettings}
              initialHashtags={draftHashtags}
              onOpenMusicModal={() => {
                setMusicModalCategory('All');
                setMusicModalOpen(true);
              }}
              onOpenApnaMusic={() => handleOpenApnaMusic('upload')}
              onOpenCompetitions={() => setActiveNav('competitions')}
              onOpenBulkSeriesUpload={() => {
                setBulkSeriesTargetId(null);
                setBulkSeriesModalOpen(true);
              }}
              onOpenShareModal={(partialPost) => {
                setShareModalPost(partialPost as PostItem);
              }}
              onViewFeed={() => {
                setActiveNav('home');
                setActivePostIndex(0);
                window.scrollTo({ top: 0, behavior: 'smooth' });
              }}
            />
          )}

          {/* SHORT SERIES (KUKU TV / STORY TV VERTICAL MICRO-DRAMA HUB) */}
          {activeNav === 'series' && (
            <ShortSeriesView
              seriesList={shortSeriesList}
              onOpenBulkUpload={(targetSeriesId) => {
                setBulkSeriesTargetId(targetSeriesId || null);
                setBulkSeriesModalOpen(true);
              }}
              onShareSeries={(series, episode) => {
                setShareModalPost({
                  id: episode.id,
                  user: series.creatorHandle,
                  name: series.creatorName,
                  caption: `${series.hindiTitle || series.title} · Ep ${episode.episodeNumber}: ${episode.title}`,
                  tags: '#ShortSeries #MicroDrama',
                  likes: episode.likes,
                  commentsCount: 0,
                  sharesCount: 0,
                  views: episode.views,
                  videoUrl: episode.videoUrl,
                  thumbnailUrl: episode.thumbnailUrl,
                  createdAt: series.createdAt,
                });
              }}
              onToast={addToast}
            />
          )}

          {/* PROFILE */}
          {activeNav === 'profile' && (
            <ProfileView
              user={user}
              userPosts={posts.filter((p) => p.user === user.username)}
              savedPosts={posts.filter((p) => p.isSaved)}
              likedPosts={posts.filter((p) => p.isLiked)}
              currentLang={currentLang}
              t={t}
              onOpenLanguageSelector={() => setLanguageModalOpen(true)}
              onUpdateProfile={(updated) => setUser((prev) => ({ ...prev, ...updated }))}
              onOpenRewards={() => setActiveNav('rewards')}
              onOpenCompetitions={() => setActiveNav('competitions')}
              onOpenAuth={() => setAuthModalOpen(true)}
              onOpenStoryCreator={handleOpenStoryCreator}
              onOpenStoryViewer={(groupIdx) => {
                setSelectedStoryGroupIndex(groupIdx);
                setIsStoryViewerOpen(true);
              }}
              onLogout={handleLogout}
              onSelectPost={(post) => {
                const foundIdx = posts.findIndex((p) => p.id === post.id);
                if (foundIdx !== -1) setActivePostIndex(foundIdx);
                enterMobileFullscreen();
                setFullScreenSource('all');
                setFullScreenPostId(post.id);
              }}
              onSharePost={handleSharePost}
              onDownloadPost={(post) => setDownloadModalPost(post)}
              onToast={addToast}
              onOpenAdminAuth={() => {
                setRewardsInitialTab('admin');
                setActiveNav('rewards');
              }}
              onOpenApnaMusicStudio={(tab) => handleOpenApnaMusic(tab || 'library')}
              onSelectMusicTrackForReel={(track) => handleSelectMusicTrack(track)}
              blockedUsers={blockedUsers}
              onUnblockUser={handleUnblockUser}
            />
          )}

          {/* REWARDS & MONETIZATION */}
          {activeNav === 'rewards' && (
            <RewardsView
              user={user}
              withdrawals={withdrawals}
              creatorVideos={posts.filter((p) => p.user === user.username)}
              onWithdraw={handleWithdraw}
              onUpdateProfile={(updated) => setUser((prev) => ({ ...prev, ...updated }))}
              onToast={addToast}
              usageSeconds={usageSeconds}
              onClaimMilestone={handleClaimTimeMilestone}
              onAddUsageTime={handleAddUsageTime}
              onResetUsageTime={handleResetUsageTime}
              initialTab={rewardsInitialTab}
              onOpenAdStudio={() => setAdCampaignModalOpen(true)}
            />
          )}
        </main>

        {/* Bottom Navigation */}
        <BottomNav
          activeTab={activeNav}
          onChangeTab={(tab) => {
            audioPreviewEngine.stop();
            setFullScreenPostId(null);
            setActiveNav(tab);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          t={t}
          unreadCount={unreadNotificationsCount}
        />

        {/* TikTok / Vigo Video Full-Screen Player Overlay */}
        <FullScreenVideoViewer
          isOpen={fullScreenPostId !== null}
          posts={fullScreenSource === 'feed' ? feedPostsWithAds : visiblePosts}
          initialPostId={fullScreenPostId}
          categoriesList={categoriesList}
          feedCategory={feedCategory}
          onSelectCategory={(cat) => {
            setFeedCategory(cat);
            setFullScreenSource('feed');
          }}
          onClose={() => {
            setFullScreenPostId(null);
            if (Capacitor.isNativePlatform()) {
              showInterstitialAd().catch(() => {});
            }
          }}
          onOpenSearch={() => {
            setFullScreenPostId(null);
            setActiveNav('search');
          }}
          onLike={handleLikePost}
          onFollow={handleFollowPost}
          onOpenComments={handleOpenComments}
          onShare={handleSharePost}
          onRemix={handleOpenRemix}
          onViewOriginalVideo={(origId) => {
            setFullScreenPostId(origId);
            handleViewOriginalVideo(origId);
          }}
          onDownload={(post) => setDownloadModalPost(post)}
          onSelectTag={() => {
            setFullScreenPostId(null);
            setActiveNav('search');
          }}
          onSelectSound={(soundTitle) => {
            setDraftSoundTitle(soundTitle);
            const currentPost = posts.find((p) => String(p.id) === String(fullScreenPostId)) || posts[0];
            if (currentPost) {
              setSelectedShortForReel(currentPost);
              setShortReelActionModalOpen(true);
            } else {
              handleOpenApnaMusic('library');
            }
          }}
          onView={handleViewPost}
          onOpenAdAction={handleOpenAdAction}
          onReportOrBlock={(post) => setReportBlockPost(post)}
          t={t}
        />

        {/* Video & Photo Instagram Studio Editor Modal */}
        <VideoEditorModal
          isOpen={editorModalOpen}
          onClose={() => setEditorModalOpen(false)}
          mediaFile={editorMediaFile}
          initialMediaUrl={editorMediaUrl}
          initialMode={editorInitialMode}
          initialBackgroundMusic={draftBackgroundMusic}
          onSaveEdits={(settings) => {
            setDraftEditorSettings(settings);
            addToast('Studio audio & visual edits applied! ✨', 'success');
          }}
          onOpenMusicHub={() => setMusicModalOpen(true)}
          onDirectPublish={(postData) => {
            handlePublishPost(postData);
            setEditorModalOpen(false);
            setActiveNav('home');
          }}
          onDirectPublishStory={(storyData) => {
            StoryService.addStory(
              user,
              storyData.mediaUrl,
              'video',
              storyData.caption,
              storyData.musicTitle
            );
            setStoryGroups(
              StoryService.getStoryGroups({
                username: user.username,
                name: user.name,
                avatarUrl: user.avatarUrl,
              })
            );
            setUser((prev) => ({ ...prev, coins: prev.coins + 5 }));
            addToast('⭕ Story published to top bar! +5 🪙 Clean Money Active', 'coin');
            setEditorModalOpen(false);
            setActiveNav('home');
          }}
          onToast={addToast}
        />

        {/* Comments Drawer */}
        <CommentsModal
          isOpen={activeCommentPostId !== null}
          onClose={() => setActiveCommentPostId(null)}
          postId={activeCommentPostId}
          comments={activeCommentPostId ? commentsMap[String(activeCommentPostId)] || [] : []}
          user={user}
          onAddComment={handleAddComment}
          onLikeComment={handleLikeComment}
        />

        {/* Email Auth Modal (With Language Option) */}
        <AuthModal
          isOpen={authModalOpen}
          onClose={() => setAuthModalOpen(false)}
          currentLang={currentLang}
          onChangeLang={handleChangeLanguage}
          t={t}
          onLoginSuccess={handleLoginSuccess}
          onToast={addToast}
        />

        {/* Comprehensive Multi-Language Selector Modal */}
        <LanguageSelectorModal
          isOpen={languageModalOpen}
          onClose={() => setLanguageModalOpen(false)}
          currentLang={currentLang}
          onSelectLanguage={handleChangeLanguage}
        />

        {/* Video Download & Save Modal with Short Trending Watermark */}
        <DownloadModal
          isOpen={downloadModalPost !== null}
          onClose={() => setDownloadModalPost(null)}
          post={downloadModalPost}
          onDownloaded={() => {
            setUser((prev) => ({ ...prev, coins: prev.coins + 1 }));
          }}
          onToast={addToast}
        />

        {/* Share Video Sheet Modal (WhatsApp, Telegram, Socials & Watermark Download) */}
        <ShareVideoModal
          isOpen={shareModalPost !== null}
          onClose={() => setShareModalPost(null)}
          post={shareModalPost}
          onToast={addToast}
          onRewardCoin={() => {
            if (shareModalPost) {
              handleRecordShareReward(shareModalPost, 'WhatsApp');
            } else {
              setUser((prev) => ({ ...prev, coins: prev.coins + 1 }));
            }
          }}
        />

        {/* 🎵 Trending & Regional Music Hub Modal */}
        <SpotifyMusicModal
          isOpen={musicModalOpen}
          onClose={() => setMusicModalOpen(false)}
          onSelectTrack={handleSelectMusicTrack}
          onToast={addToast}
          initialCategory={musicModalCategory}
          onOpenApnaMusicStudio={() => handleOpenApnaMusic('upload')}
        />

        {/* 🎙️ Dedicated Apna Music Studio (5 to 8 Min Audio, Mic Recording, Upload & Original Sound) */}
        <ApnaMusicModal
          isOpen={apnaMusicModalOpen}
          onClose={() => setApnaMusicModalOpen(false)}
          onSelectTrack={handleSelectMusicTrack}
          onToast={addToast}
          user={user}
          initialTab={apnaMusicInitialTab}
        />

        {/* 🌐 Offline Connectivity Status Toast */}
        <OfflineIndicator />

        {/* 📦 Google Play Store Publishing & Developer Kit Modal */}
        <AppDownloadModal
          isOpen={playStoreModalOpen}
          onClose={() => setPlayStoreModalOpen(false)}
          initialTab="android"
          onClaimInstallBonus={(coins) => {
            setUser((prev) => ({ ...prev, coins: prev.coins + coins }));
          }}
          onOpenPlayStoreOpinion={() => {
            setPlayStoreModalOpen(false);
            setPlayStoreOpinionModalOpen(true);
          }}
          onOpenPlayConsole={() => {
            setPlayStoreModalOpen(false);
            setGooglePlayConsoleModalOpen(true);
          }}
          onToast={addToast}
        />

        {/* ⭐ Google Play Store Public Opinion & User Ratings Modal */}
        <PlayStoreOpinionModal
          isOpen={playStoreOpinionModalOpen}
          onClose={() => setPlayStoreOpinionModalOpen(false)}
          user={user}
          onRewardCoins={(coins) => {
            setUser((prev) => ({ ...prev, coins: prev.coins + coins }));
          }}
          onOpenPlayConsole={() => {
            setPlayStoreOpinionModalOpen(false);
            setGooglePlayConsoleModalOpen(true);
          }}
          onToast={addToast}
        />

        {/* 📱 Google Play Console Release Manager & Digital Asset Links Modal */}
        <GooglePlayConsoleModal
          isOpen={googlePlayConsoleModalOpen}
          onClose={() => setGooglePlayConsoleModalOpen(false)}
          onOpenOpinionModal={() => {
            setGooglePlayConsoleModalOpen(false);
            setPlayStoreOpinionModalOpen(true);
          }}
          onToast={addToast}
        />

        {/* 🎬 Short Reel Action Modal (Make Reel from any Short Video) */}
        <ShortReelActionModal
          isOpen={shortReelActionModalOpen}
          onClose={() => {
            setShortReelActionModalOpen(false);
            setSelectedShortForReel(null);
          }}
          post={selectedShortForReel}
          onSelectRemixLayout={handleSelectRemixLayoutFromModal}
          onUseAudioForReel={handleUseAudioFromShort}
          onCutVideoForReel={handleCutVideoFromShort}
          onToast={addToast}
        />

        {/* 🔄 Full Modern Dual-Viewport Remix Studio Modal */}
        {activeRemixPost && (
          <RemixStudioModal
            isOpen={remixStudioOpen}
            onClose={() => {
              setRemixStudioOpen(false);
              setActiveRemixPost(null);
            }}
            originalPost={activeRemixPost}
            initialLayout={remixInitialLayout}
            onPostRemix={handlePostRemix}
            onToast={addToast}
            currentUserName={user.username}
            currentUserAvatar={user.avatarUrl}
          />
        )}

        {/* ⭕ Instagram Full-Screen Story Viewer */}
        <StoryViewerModal
          isOpen={isStoryViewerOpen && selectedStoryGroupIndex !== null}
          onClose={() => {
            setIsStoryViewerOpen(false);
            setSelectedStoryGroupIndex(null);
          }}
          storyGroups={storyGroupsWithAds}
          initialGroupIndex={selectedStoryGroupIndex ?? 0}
          currentUser={user}
          onToast={addToast}
          onOpenAdAction={handleOpenAdAction}
        />

        {/* 📢 Ads Studio & Campaign Manager Modal */}
        <AdCampaignModal
          isOpen={adCampaignModalOpen}
          onClose={() => setAdCampaignModalOpen(false)}
          currentUser={user}
          onToast={addToast}
          onCampaignCreated={() => {
            refreshAdCampaigns();
          }}
        />

        {/* 💰 Ad CTA & Verified Coupon Modal */}
        <AdActionModal
          isOpen={activeAdAction !== null}
          onClose={() => setActiveAdAction(null)}
          ad={activeAdAction}
          onToast={addToast}
          onAdClicked={() => refreshAdCampaigns()}
        />

        {/* 🌟 Instagram Story Creator Studio Modal */}
        <StoryCreatorModal
          isOpen={isStoryCreatorOpen}
          onClose={() => setIsStoryCreatorOpen(false)}
          currentUser={user}
          onStoryPublished={handleStoryPublished}
          onToast={addToast}
          onSwitchToReel={() => {
            setIsStoryCreatorOpen(false);
            setActiveNav('upload');
          }}
        />

        {/* 📺 Short Series 50-60 Episode Bulk Upload Modal */}
        <BulkSeriesUploadModal
          isOpen={bulkSeriesModalOpen}
          onClose={() => {
            setBulkSeriesModalOpen(false);
            setBulkSeriesTargetId(null);
          }}
          existingSeries={shortSeriesList}
          initialTargetSeriesId={bulkSeriesTargetId}
          currentUser={user}
          onSeriesCreated={handleSeriesCreated}
          onEpisodesAppended={handleEpisodesAppended}
          onToast={addToast}
        />

        {/* 🛡️ In-App Report, Block & Content Moderation Modal */}
        <ReportBlockModal
          isOpen={reportBlockPost !== null}
          post={reportBlockPost}
          currentUsername={user.username}
          isBlocked={
            reportBlockPost
              ? blockedUsers.includes((reportBlockPost.user || '').toLowerCase())
              : false
          }
          onClose={() => setReportBlockPost(null)}
          onSubmitReport={handleSubmitReport}
          onBlockUser={handleBlockUser}
          onUnblockUser={handleUnblockUser}
        />

        {/* Dynamic Animated Toasts */}
        <Toast toasts={toasts} onDismiss={dismissToast} />
      </div>
    </div>
  );
}
