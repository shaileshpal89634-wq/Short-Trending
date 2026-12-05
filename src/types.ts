export interface CommentItem {
  id: string;
  user: string;
  avatar?: string;
  text: string;
  time: string;
  likes: number;
  isLiked?: boolean;
}

export interface PostItem {
  id: string | number;
  user: string;
  name: string;
  avatar?: string;
  caption: string;
  tags: string;
  likes: number;
  commentsCount: number;
  sharesCount: number;
  views: number;
  collaborator?: string;
  collaboratorName?: string;
  collaboratorAvatar?: string;
  isCollaboration?: boolean;
  remixesCount?: number;
  allowRemix?: boolean;
  remixOf?: {
    id: string | number;
    user: string;
    name: string;
    avatar?: string;
    videoUrl?: string | null;
    caption?: string;
    layout?: 'side_by_side' | 'top_bottom' | 'green_screen' | 'picture_in_picture';
  };
  videoUrl?: string | null;
  imageUrl?: string | null;
  thumbnailUrl?: string;
  soundTitle?: string;
  // Dual-Track Audio System: Original Video Audio (preserved) + Optional Separate Background Music
  preserveOriginalAudio?: boolean;
  originalAudioVolume?: number; // 0 to 1 (default 1)
  backgroundMusicTitle?: string;
  backgroundMusicUrl?: string;
  backgroundMusicSynthPattern?: number[];
  backgroundMusicVolume?: number; // 0 to 1 (default 0.35)
  audioLanguage?: string;
  videoMediaId?: string;
  bgAudioMediaId?: string;
  isLiked?: boolean;
  isFollowing?: boolean;
  isSaved?: boolean;
  filter?: string;
  overlayText?: string;
  sticker?: string;
  privacy?: 'Public' | 'Followers' | 'Private';
  category?: 'For You' | 'Trending' | 'Short Series' | 'Comedy' | 'Songs' | 'Dance' | 'Tech' | 'Fitness' | 'Food' | 'Shayari' | string;
  seriesId?: string;
  seriesTitle?: string;
  episodeNumber?: number;
  createdAt: number;
  // Advertisement / Sponsored fields
  isSponsored?: boolean;
  adBrandName?: string;
  adBrandLogo?: string;
  adHeadline?: string;
  adCtaText?: string;
  adCtaUrl?: string;
  adDiscountCode?: string;
  adDiscountBadge?: string;
  adCampaignId?: string;
  adPlacement?: 'reel' | 'post';
  adProviderSource?: string;
  adVerified?: boolean;
}

export interface TimeBonusMilestone {
  hours: number;
  labelHindi: string;
  labelEn: string;
  coins: number;
  cumulativeCoins?: number;
  inrValue: number;
  cumulativeInr?: number;
}

export interface StoryItem {
  id: string;
  userId: string;
  username: string;
  name?: string;
  userAvatar: string;
  mediaUrl: string;
  mediaType: 'image' | 'video';
  caption?: string;
  timestamp: number;
  timeAgo: string;
  likes: number;
  isLiked?: boolean;
  viewCount?: number;
  viewers?: { username: string; name: string; avatar: string; time: string }[];
  musicTitle?: string;
  stickers?: { type: string; text: string; x?: number; y?: number }[];
  hasSeen?: boolean;
  // Advertisement / Sponsored fields for Story
  isSponsored?: boolean;
  adBrandName?: string;
  adBrandLogo?: string;
  adHeadline?: string;
  adCtaText?: string;
  adCtaUrl?: string;
  adDiscountCode?: string;
  adDiscountBadge?: string;
  adCampaignId?: string;
  adProviderSource?: string;
  adVerified?: boolean;
}

export interface UserStoryGroup {
  userId: string;
  username: string;
  name: string;
  avatar: string;
  isCurrentUser?: boolean;
  hasUnseen: boolean;
  stories: StoryItem[];
  isSponsored?: boolean;
  sponsorBadge?: string;
}

export interface UserProfile {
  name: string;
  username: string;
  email: string;
  bio: string;
  avatarUrl: string;
  coins: number;
  followers: number;
  following: number;
  likes: number;
  views: number;
  monthlyFollowers?: number;
  monthlyViews?: number;
  isMonetized?: boolean;
  monetizationApplied?: boolean;
  usageSeconds?: number;
  claimedTimeMilestones?: number[];
  logged: boolean;
}

export interface WithdrawalRequest {
  id: string;
  amountInr: number;
  coinsDeducted: number;
  method: 'UPI' | 'Bank Account';
  payTo: string;
  status: 'Pending' | 'Completed' | 'Processing';
  date: string;
}

export interface NotificationItem {
  id: string;
  type: 'like' | 'comment' | 'follow' | 'reward' | 'system' | 'remix';
  title: string;
  desc: string;
  time: string;
  read: boolean;
  userAvatar?: string;
  postId?: string | number;
}

export type RankingCategoryType = 'gaana' | 'comedy' | 'future_ads' | 'creators' | 'challenges';

export interface MusicTrack {
  id: string;
  title: string;
  artist: string;
  duration: string;
  durationSec?: number;
  category: 'Hindi' | 'Bhojpuri' | 'Regional' | 'Remix' | 'Comedy' | 'Apna Music';
  subCategory?: string;
  language?: string;
  coverUrl?: string;
  audioUrl?: string;
  audioSynthPattern?: number[];
  reelsCount?: string;
  bpm?: number;
  isTrending?: boolean;
  isHot?: boolean;
  isCustomUpload?: boolean;
  isOriginalSound?: boolean;
  recordedBy?: string;
  createdAt?: string;
  audioEffect?: 'normal' | 'bass' | 'reverb' | 'lofi';
  allowRemix?: boolean;
  lyricsOrDialogue?: string;
}

export interface RankingItem {
  id: string;
  rank: number;
  previousRank: number;
  category: RankingCategoryType;
  title: string;
  subtitle: string;
  avatarUrl?: string;
  coverUrl?: string;
  language?: 'Hindi' | 'Punjabi' | 'Bhojpuri' | 'English' | 'South' | 'All';
  reelsCount: number;
  viewsCount: number;
  trendDelta: number; // positive = up, negative = down, 0 = same
  isHot?: boolean;
  isBreakout?: boolean;
  futureForecast?: {
    predictedRank: number;
    viralProbability: number;
    forecastWindow: string;
    reason: string;
    confidence: 'High' | 'Very High' | 'Moderate' | string;
  };
  audioPreviewUrl?: string;
  audioSynthPattern?: number[]; // Frequencies for dynamic audio synth
  boostVotes: number;
  isBoosted?: boolean;
  metrics: {
    engagementRate: string;
    growth7d: string;
    estimatedAdCPM?: string;
    sponsorBudget?: string;
    topHashtag?: string;
    dailyReach?: string;
  };
  description?: string;
  sampleReels?: {
    id: string;
    title: string;
    user: string;
    views: string;
    thumb: string;
  }[];
}

export interface MusicRightsTrack {
  id: string;
  trackTitle: string;
  artist: string;
  rightsOwner: string;
  licenseStatus: 'ACTIVE' | 'RESTRICTED' | 'ROYALTY_FREE' | 'EXPIRED';
  territory: string;
  allowedUses: ('REEL_COMMERCIAL_50_SPLIT' | 'NON_COMMERCIAL' | 'REMIX' | 'FAIR_USE')[];
  royaltyRatePct: number;
  catalogNumber?: string;
  isMonetized: boolean;
}

export interface CopyrightDispute {
  disputeId: string;
  videoId: string | number;
  videoTitle: string;
  creatorId: string;
  claimant: string;
  claimantEmail: string;
  timestamp: string;
  reason: string;
  status: 'PENDING_REVIEW' | 'RESOLVED_FAIR_USE' | 'UPHELD' | 'WITHDRAWN';
  counterNoticeText?: string;
  adminNotes?: string;
}

export interface MonetizationPolicyConfig {
  creatorSharePct: number; // default: 50
  musicRightsPct: number; // default: 30
  platformSharePct: number; // default: 20
  minimumWatchSec: number; // default: 3
  minimumCompletionRate: number; // default: 0.35
  requireAdminApproval: boolean;
  totalAdRevenuePoolInr: number;
  eligibleMonetizedViews: number;
  updatedAt: string;
}

export interface CreatorAnalyticsData {
  creatorId: string;
  impressions: number;
  reach: number;
  totalWatchTimeSec: number;
  avgWatchDurationSec: number;
  avgCompletionRate: number;
  engagementRate: number;
  retentionScore: number;
  trafficSources: { name: string; percentage: number }[];
  topPerformingVideos: { id: string | number; title: string; views: number; watchTime: string; engagementRate: string }[];
  dayWiseTrends: { date: string; views: number; watchHours: number }[];
}

export interface ModerationReport {
  reportId: string;
  targetType: 'VIDEO' | 'USER' | 'COMMENT';
  targetId: string | number;
  targetTitle?: string;
  reportedBy: string;
  reason: 'COPYRIGHT' | 'SPAM' | 'HARMFUL' | 'INAPPROPRIATE' | 'OTHER';
  details: string;
  status: 'OPEN' | 'REVIEWED' | 'DISMISSED' | 'ACTION_TAKEN';
  actionTaken?: 'WARNING' | 'TAKEDOWN' | 'DEMONETIZED' | 'DISMISSED';
  createdAt: string;
}

export type ShortSeriesGenre =
  | 'Romantic Drama'
  | 'CEO & Billionaire'
  | 'Thriller & Crime'
  | 'Family & Sanskar'
  | 'Horror & Mystery'
  | 'Comedy';

export interface ShortSeriesEpisode {
  id: string;
  episodeNumber: number;
  title: string;
  durationLabel: string;
  durationSec: number;
  videoUrl: string;
  thumbnailUrl: string;
  views: number;
  likes: number;
  fileSizeMb?: number;
  isLiked?: boolean;
}

export interface ShortSeries {
  id: string;
  title: string;
  hindiTitle?: string;
  genre: ShortSeriesGenre;
  language: string;
  description: string;
  posterUrl: string;
  creatorHandle: string;
  creatorName: string;
  totalEpisodes: number;
  totalViews: number;
  rating: string;
  isNew?: boolean;
  isHot?: boolean;
  createdAt: number;
  episodes: ShortSeriesEpisode[];
}
