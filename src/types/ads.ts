export type AdPlacement = 'story' | 'reel' | 'post' | 'banner' | 'rewarded';

export type AdProviderSource =
  | 'Platform Direct Sponsor'
  | 'Google AdMob'
  | 'Govt / Public Service'
  | 'Affiliate Partner';

export type AdFormatType =
  | 'feed'
  | 'reels'
  | 'stories'
  | 'banner'
  | 'rewarded'
  | 'app_install'
  | 'shopping'
  | 'carousel';

export interface AdCampaign {
  id: string;
  brandName: string;
  brandLogo: string;
  advertiserHandle: string;
  headline: string;
  caption: string;
  targetPlacements: AdPlacement[]; // Story, Reel, Post, Banner, Rewarded
  adFormat?: AdFormatType;
  providerSource?: AdProviderSource;
  verifiedAdvertiser?: boolean;
  mediaUrl: string;
  mediaType: 'image' | 'video';
  thumbnailUrl?: string;
  ctaText: string; // e.g., 'अभी खरीदें / Shop Now', 'ऐप इंस्टॉल करें / Install App'
  ctaUrl: string;
  discountCode?: string;
  discountBadge?: string;
  category: string; // 'Sarkari Yojana', 'Jobs & Naukri', 'Education & Skills', 'Shopping', 'Mobile & Recharge', 'Health', 'Travel', 'Local Shops', 'Kisan Yojana', 'Entertainment', 'Food', 'Tech & Audio', 'Fashion', 'App'
  dailyBudgetInr: number;
  totalBudgetInr: number;
  spentInr: number;
  cpmInr: number; // Cost Per 1000 Impressions
  cpcInr: number; // Cost Per Click
  impressions: number;
  clicks: number;
  todayImpressions?: number;
  todayClicks?: number;
  todaySpentInr?: number;
  status: 'ACTIVE' | 'PAUSED' | 'COMPLETED';
  createdBy: string;
  createdAt: string;
}

export interface AdEventPayload {
  campaignId: string;
  type: 'impression' | 'click';
  placement: AdPlacement;
  creatorId?: string;
  timestamp?: string;
}

export interface AdRevenuePeriodStats {
  views: number;
  clicks: number;
  grossInr: number;
  creatorShareInr: number;
  musicShareInr: number;
  platformShareInr: number;
  coinsEarned: number;
  eCpmInr: number;
  ctrPct: number;
}

export interface AdProviderBreakdown {
  provider: AdProviderSource;
  label: string;
  status: 'LIVE_TRACKING' | 'PENDING_ENV_KEY';
  envVarHint?: string;
  campaignsCount: number;
  impressions: number;
  clicks: number;
  dailyEarningsInr: number;
  monthlyEarningsInr: number;
}

export interface AdPlacementBreakdown {
  placement: AdPlacement;
  label: string;
  impressions: number;
  clicks: number;
  dailyEarningsInr: number;
  monthlyEarningsInr: number;
}

export interface AdRevenueSummary {
  creatorId: string;
  daily: AdRevenuePeriodStats;
  monthly: AdRevenuePeriodStats;
  byProvider: AdProviderBreakdown[];
  byPlacement: AdPlacementBreakdown[];
  revenueSplit: {
    creatorPct: number;
    musicPct: number;
    platformPct: number;
  };
  coinsPerRupee: number;
  autoAdsEnabled: boolean;
  activeCampaignsCount: number;
  lastUpdated: string;
}

export interface UploadLimitsConfig {
  standardMaxMb: number; // 100
  proMaxMb: number; // 500
  ultraMaxMb?: number; // 2048 (500 MB+)
  maxVideoDurationMin?: number; // 15+ minutes (5+ Min supported)
  activeTier: '100MB' | '500MB' | '1GB' | '2GB';
  maxUploadMb: number; // 100, 500, 1024, or 2048
  maxUploadBytes: number;
  updatedAt: string;
}

export interface AppVersionInfo {
  appName: string;
  version: string;
  buildNumber: number;
  releaseDate: string;
  channel: 'production-online';
  autoUpdateEnabled: boolean;
  autoPilotZeroControl: boolean;
  maxUploadLabel: string;
  maxVideoDurationLabel: string;
  downloadUrl: string;
  changelog: string[];
  checkedAt: string;
}

export interface OwnerAlertItem {
  id: string;
  severity: 'INFO' | 'WARNING' | 'CRITICAL';
  title: string;
  message: string;
  createdAt: string;
  resolved: boolean;
}

export interface AutomationOpsStatus {
  autoPilotMode: boolean;
  autoAdsEnabled: boolean;
  autoTrendingEnabled: boolean;
  autoFraudGuardEnabled: boolean;
  autoBackupEnabled: boolean;
  monetizationPaused: boolean;
  lastAutomationCycleAt: string;
  lastBackupAt: string;
  cyclesCompleted: number;
  ownerAlerts: OwnerAlertItem[];
  serviceConnections: {
    id: string;
    name: string;
    configured: boolean;
    mode: string;
    envKeys: string[];
    description: string;
  }[];
  uploadLimits: UploadLimitsConfig;
  dailyReportSummary: {
    activeUsersEst: number;
    totalVideos: number;
    todayAdGrossInr: number;
    todayCreatorShareInr: number;
    pendingWithdrawals: number;
    openFraudFlags: number;
    estimatedServerCostInr: number;
  };
}
