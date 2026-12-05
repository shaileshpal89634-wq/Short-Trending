export type OpinionPlatform = 'Play Store' | 'Google Website';

export interface PlayStoreReview {
  id: string;
  platform: OpinionPlatform;
  userName: string;
  avatarColor: string;
  rating: number;
  date: string;
  device: string;
  tags: string[];
  comment: string;
  helpfulCount: number;
  isHelpfulClicked?: boolean;
  developerReply?: {
    date: string;
    text: string;
  };
  verifiedUser?: boolean;
}

export interface PublishingReadinessStatus {
  websiteUrl: string;
  packageId: string;
  appVersion: string;
  playStoreUrl?: string;
  seoReady: boolean;
  robotsTxtReady: boolean;
  sitemapXmlReady: boolean;
  schemaJsonLdReady: boolean;
  pwaManifestReady: boolean;
  playStorePublished: boolean;
  googleSearchConsoleVerified: boolean;
}

export interface PublicOpinionsResponse {
  opinions: PlayStoreReview[];
  stats: {
    totalCount: number;
    averageRating: number;
    playStoreCount: number;
    googleWebsiteCount: number;
    starCounts: Record<1 | 2 | 3 | 4 | 5, number>;
  };
  publishingStatus: PublishingReadinessStatus;
}

export type PlayReleaseTrack = 'INTERNAL' | 'CLOSED_TESTING' | 'OPEN_TESTING' | 'PRODUCTION';

export interface PlayConsoleChecklist {
  aabGenerated: boolean;
  sha256Added: boolean;
  storeListingComplete: boolean;
  privacyPolicyLinked: boolean;
  dataSafetyDeclared: boolean;
  contentRatingCompleted: boolean;
  closedTesting12Testers: boolean;
  productionSubmitted: boolean;
}

export interface PlayConsoleConfig {
  appName: string;
  packageName: string;
  versionName: string;
  versionCode: number;
  defaultLanguage: string;
  appCategory: string;
  shortDescription: string;
  fullDescription: string;
  contactEmail: string;
  websiteUrl: string;
  privacyPolicyUrl: string;
  termsUrl: string;
  sha256Fingerprint: string;
  releaseTrack: PlayReleaseTrack;
  playStoreUrl: string;
  playStorePublished: boolean;
  googleSearchConsoleVerified: boolean;
  checklist: PlayConsoleChecklist;
  updatedAt: string;
}

export interface PlayConsoleAuditResult {
  manifestReady: boolean;
  twaManifestReady: boolean;
  assetLinksReady: boolean;
  icons192And512Ready: boolean;
  maskableIconReady: boolean;
  privacyPolicyReady: boolean;
  termsReady: boolean;
  robotsAndSitemapReady: boolean;
  faviconAndSwReady?: boolean;
  shortDescValid: boolean;
  sha256Configured: boolean;
  scorePct: number;
}

export const DEFAULT_PUBLISHING_STATUS: PublishingReadinessStatus = {
  websiteUrl: 'https://ais-pre-7fsua5vivwczoxqio5ffj4-376602051940.asia-southeast1.run.app',
  packageId: 'com.remixtrending.app',
  appVersion: '3.5.0',
  playStoreUrl: '',
  seoReady: true,
  robotsTxtReady: true,
  sitemapXmlReady: true,
  schemaJsonLdReady: true,
  pwaManifestReady: true,
  playStorePublished: false,
  googleSearchConsoleVerified: false,
};
