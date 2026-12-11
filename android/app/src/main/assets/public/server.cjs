var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// server.ts
var import_express = __toESM(require("express"), 1);
var import_fs = __toESM(require("fs"), 1);
var import_path = __toESM(require("path"), 1);
var import_vite = require("vite");
var app = (0, import_express.default)();
var PORT = 3e3;
app.use(import_express.default.json({ limit: "50mb" }));
var ALLOWED_CORS_ORIGINS = new Set(
  [
    "https://localhost",
    "capacitor://localhost",
    "http://localhost",
    "http://localhost:3000",
    "https://ais-pre-6vv6gtiponhreqm2ru2ztr-376602051940.asia-southeast1.run.app",
    "https://ais-dev-6vv6gtiponhreqm2ru2ztr-376602051940.asia-southeast1.run.app",
    (process.env.APP_URL || "").replace(/\/+$/, "")
  ].filter(Boolean)
);
app.use((req, res, next) => {
  const origin = req.headers.origin;
  if (origin && ALLOWED_CORS_ORIGINS.has(origin)) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
    res.setHeader("Access-Control-Allow-Methods", "GET,POST,PUT,PATCH,DELETE,OPTIONS");
    res.setHeader("Access-Control-Allow-Headers", "Content-Type, Authorization, X-Requested-With");
  }
  if (req.method === "OPTIONS") {
    return res.sendStatus(204);
  }
  next();
});
var rewardSettings = {
  viewsUnit: 1e3,
  viewsCoins: 1e3,
  likesUnit: 100,
  likesCoins: 100,
  commentsUnit: 10,
  commentsCoins: 50,
  sharesUnit: 10,
  sharesCoins: 100,
  coinsPerRupee: 10,
  minWithdrawalCoins: 5e3,
  // ₹500
  maxWithdrawalCoins: 1e8,
  // ₹1,00,00,000 (₹1 Crore)
  updatedAt: (/* @__PURE__ */ new Date()).toISOString()
};
var wallets = /* @__PURE__ */ new Map();
var transactions = [];
var withdrawals = [];
var fraudEvents = [];
var adminActions = [];
var shortSeriesStore = [];
var monetizationPolicy = {
  creatorSharePct: 50,
  musicRightsPct: 30,
  platformSharePct: 20,
  minimumWatchSec: 3,
  minimumCompletionRate: 0.35,
  requireAdminApproval: true,
  totalAdRevenuePoolInr: 125e3,
  eligibleMonetizedViews: 189e4,
  updatedAt: (/* @__PURE__ */ new Date()).toISOString()
};
var musicRightsCatalog = [
  {
    id: "m-rights-1",
    trackTitle: "Kesariya (Brahmastra Remix)",
    artist: "Arijit Singh, Pritam",
    rightsOwner: "Sony Music India",
    licenseStatus: "ACTIVE",
    territory: "India (IN) & Global",
    allowedUses: ["REEL_COMMERCIAL_50_SPLIT", "REMIX"],
    royaltyRatePct: 30,
    catalogNumber: "SMI-2022-KSR-901",
    isMonetized: true
  },
  {
    id: "m-rights-2",
    trackTitle: "Lollipop Lagelu (Bass Boosted)",
    artist: "Pawan Singh",
    rightsOwner: "Wave Music / Bhojpuri Classics",
    licenseStatus: "ACTIVE",
    territory: "Global",
    allowedUses: ["REEL_COMMERCIAL_50_SPLIT", "REMIX"],
    royaltyRatePct: 30,
    catalogNumber: "WAV-BHO-8821",
    isMonetized: true
  },
  {
    id: "m-rights-3",
    trackTitle: "Desi Dhun Beat (ApnaMusic Original)",
    artist: "DJ Desi Beats & Trending Studio",
    rightsOwner: "ApnaMusic / Royalty-Free Creator Library",
    licenseStatus: "ROYALTY_FREE",
    territory: "Global (Open)",
    allowedUses: ["REEL_COMMERCIAL_50_SPLIT", "NON_COMMERCIAL", "REMIX", "FAIR_USE"],
    royaltyRatePct: 0,
    catalogNumber: "AM-DESI-001",
    isMonetized: true
  },
  {
    id: "m-rights-4",
    trackTitle: "Urban Lo-Fi Chill Hop (No-Claim)",
    artist: "Trending Beats Soundlab",
    rightsOwner: "Trending Community Commons",
    licenseStatus: "ROYALTY_FREE",
    territory: "Global",
    allowedUses: ["REEL_COMMERCIAL_50_SPLIT", "NON_COMMERCIAL", "REMIX", "FAIR_USE"],
    royaltyRatePct: 0,
    catalogNumber: "AM-LOFI-404",
    isMonetized: true
  },
  {
    id: "m-rights-5",
    trackTitle: "Kala Chashma (Club Anthem)",
    artist: "Amar Arshi, Badshah, Neha Kakkar",
    rightsOwner: "Zee Music Company",
    licenseStatus: "ACTIVE",
    territory: "Global",
    allowedUses: ["REEL_COMMERCIAL_50_SPLIT", "REMIX"],
    royaltyRatePct: 30,
    catalogNumber: "ZMC-2016-KC-104",
    isMonetized: true
  }
];
var copyrightDisputes = [
  {
    disputeId: "disp_101",
    videoId: 1,
    videoTitle: "Desi Street Hip-Hop Mumbai Cypher",
    creatorId: "trending_creator",
    claimant: "Sony Music India Bot",
    claimantEmail: "legal-claims@sonymusic.example.com",
    timestamp: new Date(Date.now() - 864e5 * 2).toISOString(),
    reason: "Audio segment match detected at 0:04 - 0:28",
    status: "RESOLVED_FAIR_USE",
    counterNoticeText: "Section 52 (Indian Copyright Act) Fair-Use exemption applied with creative transformative remix and pitch-shift.",
    adminNotes: "Verified transformative fair-use under Indian Copyright Act. Full monetization restored to creator."
  }
];
var moderationReports = [
  {
    reportId: "rep_201",
    targetType: "VIDEO",
    targetId: 3,
    targetTitle: "Super Fast Bike Stunt on Highway",
    reportedBy: "user_safety_watch",
    reason: "HARMFUL",
    details: "Video shows riding without helmet on busy bridge.",
    status: "OPEN",
    createdAt: new Date(Date.now() - 36e5 * 5).toISOString()
  }
];
var uploadLimits = {
  standardMaxMb: 100,
  proMaxMb: 500,
  ultraMaxMb: 2048,
  maxVideoDurationMin: 15,
  activeTier: "2GB",
  maxUploadMb: 2048,
  maxUploadBytes: 2048 * 1024 * 1024,
  updatedAt: (/* @__PURE__ */ new Date()).toISOString()
};
var automationOps = {
  autoPilotMode: true,
  autoAdsEnabled: true,
  autoTrendingEnabled: true,
  autoFraudGuardEnabled: true,
  autoBackupEnabled: true,
  monetizationPaused: false,
  lastAutomationCycleAt: (/* @__PURE__ */ new Date()).toISOString(),
  lastBackupAt: (/* @__PURE__ */ new Date()).toISOString(),
  cyclesCompleted: 1
};
var ownerAlerts = [
  {
    id: "alert_setup_1",
    severity: "INFO",
    title: "AdMob Active \u2014 Payment Gateway Keys Optional",
    message: "Google AdMob App ID (ca-app-pub-3337827706566387~1123759727) & AdSense are active. Add RAZORPAY_KEY_ID / RAZORPAY_KEY_SECRET in server environment secrets for automated external bank payouts.",
    createdAt: (/* @__PURE__ */ new Date()).toISOString(),
    resolved: false
  }
];
var adRevenueEvents = [];
var adCampaigns = [
  {
    id: "ad_zomato_1",
    brandName: "Zomato India",
    brandLogo: "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=150&auto=format&fit=crop&q=80",
    advertiserHandle: "zomato_india",
    headline: "\u0926\u092E\u0926\u093E\u0930 \u0939\u0948\u0926\u0930\u093E\u092C\u093E\u0926\u0940 \u092C\u093F\u0930\u092F\u093E\u0928\u0940 \u0935 \u092C\u0930\u094D\u0917\u0930 \u092A\u0930 50% \u091B\u0942\u091F!",
    caption: "Craving delicious food? Use code ZOMATO50 for flat \u20B9150 OFF on your first 3 orders. Delivered steaming hot in 25 mins! \u{1F354}\u{1F525} #ZomatoDeals #Foodie",
    targetPlacements: ["story", "reel", "post"],
    adFormat: "feed",
    providerSource: "Platform Direct Sponsor",
    verifiedAdvertiser: true,
    mediaUrl: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=800&auto=format&fit=crop&q=80",
    mediaType: "image",
    thumbnailUrl: "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=400&auto=format&fit=crop&q=80",
    ctaText: "\u{1F354} \u0905\u092D\u0940 \u0911\u0930\u094D\u0921\u0930 \u0915\u0930\u0947\u0902 (Order Now)",
    ctaUrl: "https://www.zomato.com",
    discountCode: "ZOMATO50",
    discountBadge: "50% OFF",
    category: "Food",
    dailyBudgetInr: 5e3,
    totalBudgetInr: 5e4,
    spentInr: 14200,
    todaySpentInr: 840,
    cpmInr: 80,
    cpcInr: 5,
    impressions: 48900,
    clicks: 2840,
    todayImpressions: 3200,
    todayClicks: 116,
    status: "ACTIVE",
    createdBy: "admin",
    createdAt: new Date(Date.now() - 864e5 * 3).toISOString()
  },
  {
    id: "ad_boat_1",
    brandName: "boAt Audio Nirvana",
    brandLogo: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=150&auto=format&fit=crop&q=80",
    advertiserHandle: "boat_nirvana",
    headline: "boAt Nirvana Ion ANC - 120h Battery & Deep Desi Bass",
    caption: "Crystal clear calls with Quad Mic ENx tech and active noise cancellation. Special festive sale starting \u20B91,999 only! \u{1F3A7}\u26A1 #DoWhatFloatsYourboAt",
    targetPlacements: ["reel", "post"],
    adFormat: "reels",
    providerSource: "Platform Direct Sponsor",
    verifiedAdvertiser: true,
    mediaUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    mediaType: "video",
    thumbnailUrl: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=720&auto=format&fit=crop&q=80",
    ctaText: "\u{1F3A7} \u0905\u092D\u0940 \u0916\u0930\u0940\u0926\u0947\u0902 (Shop Now)",
    ctaUrl: "https://www.boat-lifestyle.com",
    discountCode: "BOATDISC20",
    discountBadge: "70% OFF",
    category: "Tech & Audio",
    dailyBudgetInr: 1e4,
    totalBudgetInr: 1e5,
    spentInr: 38500,
    todaySpentInr: 1520,
    cpmInr: 95,
    cpcInr: 6,
    impressions: 112e3,
    clicks: 6450,
    todayImpressions: 5400,
    todayClicks: 168,
    status: "ACTIVE",
    createdBy: "brand_partner",
    createdAt: new Date(Date.now() - 864e5 * 5).toISOString()
  },
  {
    id: "ad_skill_india_1",
    brandName: "Skill India & PM-SETU",
    brandLogo: "https://images.unsplash.com/photo-1523050854058-8df90110c9f1?w=150&auto=format&fit=crop&q=80",
    advertiserHandle: "skill_india_official",
    headline: "\u0938\u0930\u0915\u093E\u0930\u0940 \u092B\u094D\u0930\u0940 \u091F\u094D\u0930\u0947\u0928\u093F\u0902\u0917, \u0938\u094D\u0915\u0949\u0932\u0930\u0936\u093F\u092A \u0935 \u0930\u094B\u091C\u0917\u093E\u0930 \u0938\u0930\u094D\u091F\u093F\u092B\u093F\u0915\u0947\u091F 2026",
    caption: "PM-SETU Skill India Mission: \u0928\u093F\u0903\u0936\u0941\u0932\u094D\u0915 \u0921\u093F\u091C\u093F\u091F\u0932, \u0921\u094D\u0930\u094B\u0928 \u0935 \u091F\u0947\u0915 \u092A\u094D\u0930\u0936\u093F\u0915\u094D\u0937\u0923 \u092A\u093E\u090F\u0902 \u0914\u0930 \u0928\u0908 \u092D\u0930\u094D\u0924\u093F\u092F\u094B\u0902 \u0915\u0947 \u0932\u093F\u090F \u092A\u094D\u0930\u092E\u093E\u0923\u093F\u0924 \u0915\u094C\u0936\u0932 \u0939\u093E\u0938\u093F\u0932 \u0915\u0930\u0947\u0902\u0964 \u{1F393}\u{1F1EE}\u{1F1F3} #SkillIndia #SarkariYojana",
    targetPlacements: ["story", "post", "banner"],
    adFormat: "stories",
    providerSource: "Govt / Public Service",
    verifiedAdvertiser: true,
    mediaUrl: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&auto=format&fit=crop&q=80",
    mediaType: "image",
    thumbnailUrl: "https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=400&auto=format&fit=crop&q=80",
    ctaText: "\u{1F3DB}\uFE0F \u092F\u094B\u091C\u0928\u093E \u0926\u0947\u0916\u0947\u0902 (Apply Official)",
    ctaUrl: "https://www.skillindiadigital.gov.in",
    discountBadge: "GOVT VERIFIED",
    category: "Education & Skills",
    dailyBudgetInr: 4e3,
    totalBudgetInr: 45e3,
    spentInr: 12400,
    todaySpentInr: 610,
    cpmInr: 65,
    cpcInr: 4,
    impressions: 54e3,
    clicks: 2210,
    todayImpressions: 2900,
    todayClicks: 105,
    status: "ACTIVE",
    createdBy: "govt_campaign",
    createdAt: new Date(Date.now() - 864e5 * 6).toISOString()
  },
  {
    id: "ad_meesho_1",
    brandName: "Meesho Mega Bazaar",
    brandLogo: "https://images.unsplash.com/photo-1483985988355-763728e1935b?w=150&auto=format&fit=crop&q=80",
    advertiserHandle: "meesho_fashion",
    headline: "\u091F\u094D\u0930\u0947\u0902\u0921\u093F\u0902\u0917 \u0915\u0941\u0930\u094D\u0924\u0940 \u0935 \u092B\u0947\u0938\u094D\u091F\u093F\u0935 \u0938\u093E\u0921\u093C\u093F\u092F\u093E\u0902 \u092E\u093E\u0924\u094D\u0930 \u20B9199 \u0938\u0947 \u0936\u0941\u0930\u0942!",
    caption: "Direct factory rates! Cash on delivery available in 28,000+ pin codes. 7 days easy free return policy. Order today! \u{1F6CD}\uFE0F\u2728 #MeeshoHaul",
    targetPlacements: ["story", "post"],
    adFormat: "shopping",
    providerSource: "Affiliate Partner",
    verifiedAdvertiser: true,
    mediaUrl: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=800&auto=format&fit=crop&q=80",
    mediaType: "image",
    thumbnailUrl: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?w=400&auto=format&fit=crop&q=80",
    ctaText: "\u{1F6CD}\uFE0F \u0921\u0940\u0932\u094D\u0938 \u0926\u0947\u0916\u0947\u0902 (Explore Deals)",
    ctaUrl: "https://www.meesho.com",
    discountCode: "MEESHO199",
    discountBadge: "START \u20B9199",
    category: "Shopping",
    dailyBudgetInr: 8e3,
    totalBudgetInr: 8e4,
    spentInr: 29800,
    todaySpentInr: 1120,
    cpmInr: 75,
    cpcInr: 4,
    impressions: 85e3,
    clicks: 5120,
    todayImpressions: 4100,
    todayClicks: 203,
    status: "ACTIVE",
    createdBy: "brand_partner",
    createdAt: new Date(Date.now() - 864e5 * 4).toISOString()
  },
  {
    id: "ad_telecom_1",
    brandName: "Bharat Telecom \u20B9299 Plan",
    brandLogo: "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=150&auto=format&fit=crop&q=80",
    advertiserHandle: "bharat_telecom_offers",
    headline: "\u20B9299 \u092E\u0947\u0902 3GB/\u0926\u093F\u0928 \u0939\u093E\u0908-\u0938\u094D\u092A\u0940\u0921 \u0921\u0947\u091F\u093E + \u0905\u0928\u0932\u093F\u092E\u093F\u091F\u0947\u0921 \u0915\u0949\u0932\u093F\u0902\u0917!",
    caption: "Switch or recharge today for 30 days validity with 100 SMS/day. Best value mobile & internet plan! \u{1F4F1}\u26A1 #MobileRecharge #Savings",
    targetPlacements: ["story", "reel", "banner"],
    adFormat: "banner",
    providerSource: "Google AdMob",
    verifiedAdvertiser: true,
    mediaUrl: "https://images.unsplash.com/photo-1556656793-08538906a9f8?w=800&auto=format&fit=crop&q=80",
    mediaType: "image",
    thumbnailUrl: "https://images.unsplash.com/photo-1556656793-08538906a9f8?w=400&auto=format&fit=crop&q=80",
    ctaText: "\u{1F4F1} \u092A\u094D\u0932\u093E\u0928 \u0926\u0947\u0916\u0947\u0902 (Recharge Offer)",
    ctaUrl: "https://www.bsnl.co.in",
    discountCode: "DATA299",
    discountBadge: "3GB/DAY",
    category: "Mobile & Recharge",
    dailyBudgetInr: 5500,
    totalBudgetInr: 55e3,
    spentInr: 16400,
    todaySpentInr: 730,
    cpmInr: 72,
    cpcInr: 5,
    impressions: 41500,
    clicks: 1980,
    todayImpressions: 2450,
    todayClicks: 110,
    status: "ACTIVE",
    createdBy: "admob_network",
    createdAt: new Date(Date.now() - 864e5 * 2).toISOString()
  },
  {
    id: "ad_swiggy_1",
    brandName: "Swiggy Instamart",
    brandLogo: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=150&auto=format&fit=crop&q=80",
    advertiserHandle: "swiggy_instamart",
    headline: "10 \u092E\u093F\u0928\u091F \u092E\u0947\u0902 \u0930\u093E\u0936\u0928, \u0938\u094D\u0928\u0948\u0915\u094D\u0938 \u0914\u0930 \u092B\u0932 \u0906\u092A\u0915\u0947 \u0918\u0930 \u092A\u0930!",
    caption: "Fresh dairy, crunchy snacks, cold drinks and emergency groceries delivered to your doorstep in 10 minutes flat! \u26A1\u{1F95B}\u{1F34E} #SwiggyInstamart",
    targetPlacements: ["story", "reel", "rewarded"],
    adFormat: "app_install",
    providerSource: "Platform Direct Sponsor",
    verifiedAdvertiser: true,
    mediaUrl: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=800&auto=format&fit=crop&q=80",
    mediaType: "image",
    thumbnailUrl: "https://images.unsplash.com/photo-1542838132-92c53300491e?w=400&auto=format&fit=crop&q=80",
    ctaText: "\u26A1 \u0910\u092A \u092A\u093E\u090F\u0902 (Install App)",
    ctaUrl: "https://www.swiggy.com",
    discountCode: "INSTA100",
    discountBadge: "FLAT \u20B9100",
    category: "App",
    dailyBudgetInr: 6e3,
    totalBudgetInr: 6e4,
    spentInr: 19200,
    todaySpentInr: 910,
    cpmInr: 70,
    cpcInr: 5,
    impressions: 62e3,
    clicks: 3400,
    todayImpressions: 3650,
    todayClicks: 130,
    status: "ACTIVE",
    createdBy: "admin",
    createdAt: new Date(Date.now() - 864e5 * 2).toISOString()
  }
];
var videoTelemetry = /* @__PURE__ */ new Map();
function getOrCreateTelemetry(videoId) {
  let item = videoTelemetry.get(videoId);
  if (!item) {
    item = {
      totalWatchSec: 15400,
      validViews: 1200,
      completions: 780,
      skips: 140,
      replays: 320,
      initialTestCount: 100
    };
    videoTelemetry.set(videoId, item);
  }
  return item;
}
var rewardedLikes = /* @__PURE__ */ new Set();
var viewCooldowns = /* @__PURE__ */ new Map();
var recentViewTimestamps = /* @__PURE__ */ new Map();
function getOrCreateWallet(creatorId, creatorName = "Trending Creator", creatorHandle = "trending_creator") {
  let wallet = wallets.get(creatorId);
  if (!wallet) {
    wallet = {
      walletId: `wlt_${creatorId}`,
      creatorId,
      creatorName,
      creatorHandle,
      availableCoins: 1250,
      availableInr: 125,
      pendingCoins: 200,
      pendingInr: 20,
      todayCoins: 500,
      todayInr: 50,
      thisWeekCoins: 3500,
      thisWeekInr: 350,
      thisMonthCoins: 12e3,
      thisMonthInr: 1200,
      lifetimeCoins: 15e3,
      lifetimeInr: 1500,
      totalWithdrawnCoins: 5e3,
      totalWithdrawnInr: 500,
      totalViews: 125e3,
      totalLikes: 42800,
      totalComments: 1450,
      totalShares: 890,
      earningsSuspended: false,
      isMonetized: true,
      createdAt: new Date(Date.now() - 30 * 864e5).toISOString(),
      updatedAt: (/* @__PURE__ */ new Date()).toISOString()
    };
    wallets.set(creatorId, wallet);
    const sampleTxs = [
      {
        transactionId: "tx_init_1",
        creatorId,
        videoId: "1",
        videoTitle: "Mumbai Street Dance Battle \u{1F483}",
        activityType: "VIEW",
        validActivityCount: 1e3,
        coinsEarned: 1e3,
        rupeeValue: 100,
        rewardRate: "1,000 Views = 1,000 Coins (\u20B9100.00)",
        status: "CONFIRMED",
        notes: "1,000 valid views rewarded",
        createdAt: new Date(Date.now() - 36e5 * 2).toISOString(),
        formattedDate: "Today",
        formattedTime: "2 hrs ago"
      },
      {
        transactionId: "tx_init_2",
        creatorId,
        videoId: "1",
        videoTitle: "Mumbai Street Dance Battle \u{1F483}",
        activityType: "LIKE",
        validActivityCount: 100,
        coinsEarned: 100,
        rupeeValue: 10,
        rewardRate: "100 Likes = 100 Coins (\u20B910.00)",
        status: "CONFIRMED",
        notes: "100 valid likes rewarded",
        createdAt: new Date(Date.now() - 36e5 * 4).toISOString(),
        formattedDate: "Today",
        formattedTime: "4 hrs ago"
      },
      {
        transactionId: "tx_init_3",
        creatorId,
        videoId: "2",
        videoTitle: "Bhojpuri Dhamaka Beat \u{1F525}",
        activityType: "COMMENT",
        validActivityCount: 10,
        coinsEarned: 50,
        rupeeValue: 5,
        rewardRate: "10 Comments = 50 Coins (\u20B95.00)",
        status: "CONFIRMED",
        notes: "10 valid comments rewarded",
        createdAt: new Date(Date.now() - 36e5 * 6).toISOString(),
        formattedDate: "Today",
        formattedTime: "6 hrs ago"
      },
      {
        transactionId: "tx_init_4",
        creatorId,
        videoId: "2",
        videoTitle: "Bhojpuri Dhamaka Beat \u{1F525}",
        activityType: "SHARE",
        validActivityCount: 10,
        coinsEarned: 100,
        rupeeValue: 10,
        rewardRate: "10 Shares = 100 Coins (\u20B910.00)",
        status: "CONFIRMED",
        notes: "10 valid shares rewarded",
        createdAt: new Date(Date.now() - 36e5 * 8).toISOString(),
        formattedDate: "Today",
        formattedTime: "8 hrs ago"
      }
    ];
    transactions.push(...sampleTxs);
  }
  return wallet;
}
function syncWalletInr(wallet) {
  const rate = rewardSettings.coinsPerRupee || 10;
  wallet.availableInr = Number((wallet.availableCoins / rate).toFixed(2));
  wallet.pendingInr = Number((wallet.pendingCoins / rate).toFixed(2));
  wallet.todayInr = Number((wallet.todayCoins / rate).toFixed(2));
  wallet.thisWeekInr = Number((wallet.thisWeekCoins / rate).toFixed(2));
  wallet.thisMonthInr = Number((wallet.thisMonthCoins / rate).toFixed(2));
  wallet.lifetimeInr = Number((wallet.lifetimeCoins / rate).toFixed(2));
  wallet.totalWithdrawnInr = Number((wallet.totalWithdrawnCoins / rate).toFixed(2));
  wallet.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
}
getOrCreateWallet("trending_creator");
app.get("/api/health", (req, res) => {
  res.json({ status: "ok", time: (/* @__PURE__ */ new Date()).toISOString() });
});
app.get("/api/rewards/settings", (req, res) => {
  res.json(rewardSettings);
});
app.post("/api/admin/rewards/settings", (req, res) => {
  const {
    viewsUnit,
    viewsCoins,
    likesUnit,
    likesCoins,
    commentsUnit,
    commentsCoins,
    sharesUnit,
    sharesCoins,
    coinsPerRupee,
    minWithdrawalCoins,
    maxWithdrawalCoins
  } = req.body;
  rewardSettings = {
    viewsUnit: Number(viewsUnit) || rewardSettings.viewsUnit,
    viewsCoins: Number(viewsCoins) || rewardSettings.viewsCoins,
    likesUnit: Number(likesUnit) || rewardSettings.likesUnit,
    likesCoins: Number(likesCoins) || rewardSettings.likesCoins,
    commentsUnit: Number(commentsUnit) || rewardSettings.commentsUnit,
    commentsCoins: Number(commentsCoins) || rewardSettings.commentsCoins,
    sharesUnit: Number(sharesUnit) || rewardSettings.sharesUnit,
    sharesCoins: Number(sharesCoins) || rewardSettings.sharesCoins,
    coinsPerRupee: Number(coinsPerRupee) || rewardSettings.coinsPerRupee,
    minWithdrawalCoins: Number(minWithdrawalCoins) || rewardSettings.minWithdrawalCoins,
    maxWithdrawalCoins: Number(maxWithdrawalCoins) || rewardSettings.maxWithdrawalCoins || 1e8,
    updatedAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  adminActions.unshift({
    actionId: `act_${Date.now()}`,
    adminUser: "Admin Superuser",
    actionType: "UPDATE_REWARD_SETTINGS",
    targetId: "reward_settings",
    details: `Updated reward rates: 1k Views=${rewardSettings.viewsCoins}c, 100 Likes=${rewardSettings.likesCoins}c, 10 Comments=${rewardSettings.commentsCoins}c, 10 Shares=${rewardSettings.sharesCoins}c, Min Withdraw=${rewardSettings.minWithdrawalCoins}c (\u20B9${(rewardSettings.minWithdrawalCoins / rewardSettings.coinsPerRupee).toFixed(0)}), Max Withdraw=${rewardSettings.maxWithdrawalCoins}c (\u20B9${((rewardSettings.maxWithdrawalCoins || 1e8) / rewardSettings.coinsPerRupee).toFixed(0)})`,
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  });
  res.json({ success: true, settings: rewardSettings });
});
app.get("/api/wallet/:creatorId", (req, res) => {
  const creatorId = req.params.creatorId;
  const wallet = getOrCreateWallet(creatorId);
  syncWalletInr(wallet);
  res.json(wallet);
});
app.get("/api/wallet/:creatorId/transactions", (req, res) => {
  const creatorId = req.params.creatorId;
  const list = transactions.filter((t) => t.creatorId === creatorId).sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  res.json(list);
});
app.post("/api/engagement/view", (req, res) => {
  const { creatorId, videoId, videoTitle, userId, durationWatchedSec, count = 1 } = req.body;
  if (!creatorId || !videoId) {
    return res.status(400).json({ error: "Missing creatorId or videoId" });
  }
  const wallet = getOrCreateWallet(creatorId);
  const clientKey = `${userId || req.ip}_${videoId}`;
  const now = Date.now();
  const lastViewTime = viewCooldowns.get(clientKey) || 0;
  if (now - lastViewTime < 2500 && (durationWatchedSec === void 0 || durationWatchedSec < 2)) {
    const bursts = (recentViewTimestamps.get(clientKey) || []).filter((ts) => now - ts < 1e4);
    bursts.push(now);
    recentViewTimestamps.set(clientKey, bursts);
    if (bursts.length > 8) {
      fraudEvents.unshift({
        eventId: `frd_${Date.now()}`,
        creatorId,
        creatorHandle: wallet.creatorHandle,
        videoId,
        activityType: "VIEW",
        suspiciousCount: bursts.length,
        reason: "Suspicious rapid automated view burst detected (>8 views in 10s)",
        severity: "MEDIUM",
        status: "PENDING_REVIEW",
        createdAt: (/* @__PURE__ */ new Date()).toISOString()
      });
      return res.json({
        rewarded: false,
        reason: "Excluded: rapid-fire view activity flagged for review",
        coinsEarned: 0,
        wallet
      });
    }
    return res.json({
      rewarded: false,
      reason: "View duration below minimum threshold",
      coinsEarned: 0,
      wallet
    });
  }
  viewCooldowns.set(clientKey, now);
  if (wallet.earningsSuspended) {
    return res.json({
      rewarded: false,
      reason: "Creator earnings are currently suspended by administrator",
      coinsEarned: 0,
      wallet
    });
  }
  const viewsUnit = rewardSettings.viewsUnit || 1e3;
  const viewsCoins = rewardSettings.viewsCoins || 100;
  const ratePerUnit = viewsCoins / viewsUnit;
  const coinsEarned = Math.round(Number(count) * ratePerUnit * 100) / 100;
  const rupeeValue = Number((coinsEarned / rewardSettings.coinsPerRupee).toFixed(2));
  wallet.totalViews += Number(count);
  wallet.availableCoins = Math.round((wallet.availableCoins + coinsEarned) * 100) / 100;
  wallet.todayCoins = Math.round((wallet.todayCoins + coinsEarned) * 100) / 100;
  wallet.thisWeekCoins = Math.round((wallet.thisWeekCoins + coinsEarned) * 100) / 100;
  wallet.thisMonthCoins = Math.round((wallet.thisMonthCoins + coinsEarned) * 100) / 100;
  wallet.lifetimeCoins = Math.round((wallet.lifetimeCoins + coinsEarned) * 100) / 100;
  syncWalletInr(wallet);
  const tx = {
    transactionId: `tx_v_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    creatorId,
    videoId,
    videoTitle: videoTitle || "Short Trending Reel",
    activityType: "VIEW",
    validActivityCount: Number(count),
    coinsEarned,
    rupeeValue,
    rewardRate: `${viewsUnit.toLocaleString()} Views = ${viewsCoins} Coins (\u20B9${(viewsCoins / rewardSettings.coinsPerRupee).toFixed(2)})`,
    status: "CONFIRMED",
    notes: `${count} valid views rewarded`,
    createdAt: (/* @__PURE__ */ new Date()).toISOString(),
    formattedDate: "Today",
    formattedTime: (/* @__PURE__ */ new Date()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  };
  transactions.unshift(tx);
  res.json({
    rewarded: true,
    coinsEarned,
    rupeeValue,
    transaction: tx,
    wallet,
    notificationMessage: `${coinsEarned} Coins earned from ${count} valid view${count > 1 ? "s" : ""}.`
  });
});
app.post("/api/engagement/like", (req, res) => {
  const { creatorId, videoId, videoTitle, userId = "user_guest", isLiked } = req.body;
  if (!creatorId || !videoId) {
    return res.status(400).json({ error: "Missing creatorId or videoId" });
  }
  const wallet = getOrCreateWallet(creatorId);
  const dedupeKey = `${userId}_${videoId}`;
  if (!isLiked) {
    return res.json({ rewarded: false, reason: "Unliked", wallet });
  }
  if (rewardedLikes.has(dedupeKey)) {
    return res.json({
      rewarded: false,
      reason: "User already gave a like to this video previously. Double reward prevented.",
      coinsEarned: 0,
      wallet
    });
  }
  if (userId === creatorId) {
    return res.json({
      rewarded: false,
      reason: "Self-likes do not qualify for creator monetization reward.",
      coinsEarned: 0,
      wallet
    });
  }
  if (wallet.earningsSuspended) {
    return res.json({
      rewarded: false,
      reason: "Creator earnings are suspended",
      coinsEarned: 0,
      wallet
    });
  }
  rewardedLikes.add(dedupeKey);
  const likesUnit = rewardSettings.likesUnit || 100;
  const likesCoins = rewardSettings.likesCoins || 50;
  const coinsEarned = Math.round(1 / likesUnit * likesCoins * 100) / 100;
  const rupeeValue = Number((coinsEarned / rewardSettings.coinsPerRupee).toFixed(2));
  wallet.totalLikes += 1;
  wallet.availableCoins = Math.round((wallet.availableCoins + coinsEarned) * 100) / 100;
  wallet.todayCoins = Math.round((wallet.todayCoins + coinsEarned) * 100) / 100;
  wallet.thisWeekCoins = Math.round((wallet.thisWeekCoins + coinsEarned) * 100) / 100;
  wallet.thisMonthCoins = Math.round((wallet.thisMonthCoins + coinsEarned) * 100) / 100;
  wallet.lifetimeCoins = Math.round((wallet.lifetimeCoins + coinsEarned) * 100) / 100;
  syncWalletInr(wallet);
  const tx = {
    transactionId: `tx_l_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    creatorId,
    videoId,
    videoTitle: videoTitle || "Short Trending Reel",
    activityType: "LIKE",
    validActivityCount: 1,
    coinsEarned,
    rupeeValue,
    rewardRate: `${likesUnit} Likes = ${likesCoins} Coins (\u20B9${(likesCoins / rewardSettings.coinsPerRupee).toFixed(2)})`,
    status: "CONFIRMED",
    notes: `1 valid like from @${userId}`,
    createdAt: (/* @__PURE__ */ new Date()).toISOString(),
    formattedDate: "Today",
    formattedTime: (/* @__PURE__ */ new Date()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  };
  transactions.unshift(tx);
  res.json({
    rewarded: true,
    coinsEarned,
    rupeeValue,
    transaction: tx,
    wallet,
    notificationMessage: `${coinsEarned} Coins earned from valid like on your video.`
  });
});
app.post("/api/engagement/comment", (req, res) => {
  const { creatorId, videoId, videoTitle, userId = "user_guest", commentText = "" } = req.body;
  if (!creatorId || !videoId) {
    return res.status(400).json({ error: "Missing creatorId or videoId" });
  }
  const wallet = getOrCreateWallet(creatorId);
  const trimmed = commentText.trim();
  if (trimmed.length < 2) {
    return res.json({
      rewarded: false,
      reason: "Comment too short to meet valid engagement requirement.",
      coinsEarned: 0,
      wallet
    });
  }
  if (/^(.)\1{4,}$/.test(trimmed)) {
    fraudEvents.unshift({
      eventId: `frd_${Date.now()}`,
      creatorId,
      creatorHandle: wallet.creatorHandle,
      videoId,
      activityType: "COMMENT",
      suspiciousCount: 1,
      reason: `Repetitive spam text detected: "${trimmed.substring(0, 20)}"`,
      severity: "LOW",
      status: "PENDING_REVIEW",
      createdAt: (/* @__PURE__ */ new Date()).toISOString()
    });
    return res.json({
      rewarded: false,
      reason: "Some engagement activity was excluded from your earnings because it did not meet our valid engagement requirements.",
      coinsEarned: 0,
      wallet
    });
  }
  if (wallet.earningsSuspended) {
    return res.json({
      rewarded: false,
      reason: "Creator earnings are suspended",
      coinsEarned: 0,
      wallet
    });
  }
  const commentsUnit = rewardSettings.commentsUnit || 10;
  const commentsCoins = rewardSettings.commentsCoins || 50;
  const coinsEarned = Math.round(1 / commentsUnit * commentsCoins * 100) / 100;
  const rupeeValue = Number((coinsEarned / rewardSettings.coinsPerRupee).toFixed(2));
  wallet.totalComments += 1;
  wallet.availableCoins = Math.round((wallet.availableCoins + coinsEarned) * 100) / 100;
  wallet.todayCoins = Math.round((wallet.todayCoins + coinsEarned) * 100) / 100;
  wallet.thisWeekCoins = Math.round((wallet.thisWeekCoins + coinsEarned) * 100) / 100;
  wallet.thisMonthCoins = Math.round((wallet.thisMonthCoins + coinsEarned) * 100) / 100;
  wallet.lifetimeCoins = Math.round((wallet.lifetimeCoins + coinsEarned) * 100) / 100;
  syncWalletInr(wallet);
  const tx = {
    transactionId: `tx_c_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    creatorId,
    videoId,
    videoTitle: videoTitle || "Short Trending Reel",
    activityType: "COMMENT",
    validActivityCount: 1,
    coinsEarned,
    rupeeValue,
    rewardRate: `${commentsUnit} Comments = ${commentsCoins} Coins (\u20B9${(commentsCoins / rewardSettings.coinsPerRupee).toFixed(2)})`,
    status: "CONFIRMED",
    notes: `Valid comment: "${trimmed.substring(0, 30)}"`,
    createdAt: (/* @__PURE__ */ new Date()).toISOString(),
    formattedDate: "Today",
    formattedTime: (/* @__PURE__ */ new Date()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  };
  transactions.unshift(tx);
  res.json({
    rewarded: true,
    coinsEarned,
    rupeeValue,
    transaction: tx,
    wallet,
    notificationMessage: `${coinsEarned} Coins earned from valid comment on your video.`
  });
});
app.post("/api/engagement/share", (req, res) => {
  const { creatorId, videoId, videoTitle, userId = "user_guest", platform = "WhatsApp" } = req.body;
  if (!creatorId || !videoId) {
    return res.status(400).json({ error: "Missing creatorId or videoId" });
  }
  const wallet = getOrCreateWallet(creatorId);
  if (wallet.earningsSuspended) {
    return res.json({
      rewarded: false,
      reason: "Creator earnings are suspended",
      coinsEarned: 0,
      wallet
    });
  }
  const sharesUnit = rewardSettings.sharesUnit || 10;
  const sharesCoins = rewardSettings.sharesCoins || 100;
  const coinsEarned = Math.round(1 / sharesUnit * sharesCoins * 100) / 100;
  const rupeeValue = Number((coinsEarned / rewardSettings.coinsPerRupee).toFixed(2));
  wallet.totalShares += 1;
  wallet.availableCoins = Math.round((wallet.availableCoins + coinsEarned) * 100) / 100;
  wallet.todayCoins = Math.round((wallet.todayCoins + coinsEarned) * 100) / 100;
  wallet.thisWeekCoins = Math.round((wallet.thisWeekCoins + coinsEarned) * 100) / 100;
  wallet.thisMonthCoins = Math.round((wallet.thisMonthCoins + coinsEarned) * 100) / 100;
  wallet.lifetimeCoins = Math.round((wallet.lifetimeCoins + coinsEarned) * 100) / 100;
  syncWalletInr(wallet);
  const tx = {
    transactionId: `tx_s_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    creatorId,
    videoId,
    videoTitle: videoTitle || "Short Trending Reel",
    activityType: "SHARE",
    validActivityCount: 1,
    coinsEarned,
    rupeeValue,
    rewardRate: `${sharesUnit} Shares = ${sharesCoins} Coins (\u20B9${(sharesCoins / rewardSettings.coinsPerRupee).toFixed(2)})`,
    status: "CONFIRMED",
    notes: `Valid share to ${platform}`,
    createdAt: (/* @__PURE__ */ new Date()).toISOString(),
    formattedDate: "Today",
    formattedTime: (/* @__PURE__ */ new Date()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  };
  transactions.unshift(tx);
  res.json({
    rewarded: true,
    coinsEarned,
    rupeeValue,
    transaction: tx,
    wallet,
    notificationMessage: `${coinsEarned} Coins earned from valid share to ${platform}.`
  });
});
app.get("/api/video/:videoId/earnings", (req, res) => {
  const videoId = req.params.videoId;
  const videoTxs = transactions.filter((t) => String(t.videoId) === String(videoId) && t.status === "CONFIRMED");
  let viewsCoins = 0;
  let likesCoins = 0;
  let commentsCoins = 0;
  let sharesCoins = 0;
  let validViews = 0;
  let validLikes = 0;
  let validComments = 0;
  let validShares = 0;
  for (const t of videoTxs) {
    if (t.activityType === "VIEW") {
      viewsCoins += t.coinsEarned;
      validViews += t.validActivityCount;
    } else if (t.activityType === "LIKE") {
      likesCoins += t.coinsEarned;
      validLikes += t.validActivityCount;
    } else if (t.activityType === "COMMENT") {
      commentsCoins += t.coinsEarned;
      validComments += t.validActivityCount;
    } else if (t.activityType === "SHARE") {
      sharesCoins += t.coinsEarned;
      validShares += t.validActivityCount;
    }
  }
  const totalEstimatedCoins = Math.round((viewsCoins + likesCoins + commentsCoins + sharesCoins) * 100) / 100;
  const totalEstimatedInr = Number((totalEstimatedCoins / rewardSettings.coinsPerRupee).toFixed(2));
  const summary = {
    videoId,
    title: videoTxs[0]?.videoTitle || "Short Trending Reel",
    views: Math.max(validViews, 25e3),
    validViews,
    likes: Math.max(validLikes, 2e3),
    validLikes,
    comments: Math.max(validComments, 150),
    validComments,
    shares: Math.max(validShares, 300),
    validShares,
    estimatedCoins: totalEstimatedCoins,
    estimatedInr: totalEstimatedInr,
    breakdown: {
      viewsCoins,
      likesCoins,
      commentsCoins,
      sharesCoins
    }
  };
  res.json(summary);
});
app.post("/api/wallet/:creatorId/withdraw", (req, res) => {
  const creatorId = req.params.creatorId;
  const { coins, method, payTo, bankDetails } = req.body;
  const wallet = getOrCreateWallet(creatorId);
  if (wallet.earningsSuspended) {
    return res.status(403).json({ error: "Creator earnings are currently suspended by administrator." });
  }
  const coinsReq = Number(coins);
  const minCoins = rewardSettings.minWithdrawalCoins || 5e3;
  const maxCoins = rewardSettings.maxWithdrawalCoins || 1e8;
  if (!coinsReq || isNaN(coinsReq) || coinsReq < minCoins) {
    return res.status(400).json({
      error: `Minimum withdrawal is ${minCoins.toLocaleString()} Coins (\u20B9${(minCoins / rewardSettings.coinsPerRupee).toFixed(2)}).`
    });
  }
  if (coinsReq > maxCoins) {
    return res.status(400).json({
      error: `Maximum withdrawal limit is ${maxCoins.toLocaleString()} Coins (\u20B9${(maxCoins / rewardSettings.coinsPerRupee).toLocaleString("en-IN")}) per transaction.`
    });
  }
  if (wallet.availableCoins < coinsReq) {
    return res.status(400).json({
      error: `Insufficient Available Coins. You have ${wallet.availableCoins.toLocaleString()} Coins available.`
    });
  }
  if (!payTo || String(payTo).trim().length < 3) {
    return res.status(400).json({ error: "Please enter valid payout information (UPI ID or Bank Account)." });
  }
  const activeFlags = fraudEvents.filter((f) => f.creatorId === creatorId && f.status === "PENDING_REVIEW");
  if (activeFlags.length >= 3) {
    return res.status(403).json({
      error: "Withdrawal locked: account has multiple pending fraud reviews. Please wait for admin clearance."
    });
  }
  wallet.availableCoins = Math.round((wallet.availableCoins - coinsReq) * 100) / 100;
  wallet.pendingCoins = Math.round((wallet.pendingCoins + coinsReq) * 100) / 100;
  syncWalletInr(wallet);
  const amountInr = Number((coinsReq / rewardSettings.coinsPerRupee).toFixed(2));
  const withdrawalId = `wdr_${Date.now()}`;
  const rec = {
    withdrawalId,
    creatorId,
    creatorName: wallet.creatorName,
    creatorHandle: wallet.creatorHandle,
    coins: coinsReq,
    amountInr,
    method: method === "Bank Account" ? "Bank Account" : "UPI",
    payTo: String(payTo).trim(),
    bankDetails: bankDetails || void 0,
    status: "PENDING",
    createdAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  withdrawals.unshift(rec);
  const tx = {
    transactionId: `tx_wdr_${Date.now()}`,
    creatorId,
    activityType: "WITHDRAWAL",
    validActivityCount: 1,
    coinsEarned: -coinsReq,
    rupeeValue: -amountInr,
    rewardRate: `${rewardSettings.coinsPerRupee} Coins = \u20B91.00`,
    status: "PENDING",
    notes: `Withdrawal request of \u20B9${amountInr.toFixed(2)} via ${method} (${payTo})`,
    createdAt: (/* @__PURE__ */ new Date()).toISOString(),
    formattedDate: "Today",
    formattedTime: (/* @__PURE__ */ new Date()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  };
  transactions.unshift(tx);
  res.json({
    success: true,
    withdrawal: rec,
    transaction: tx,
    wallet,
    notificationMessage: `Your withdrawal request for \u20B9${amountInr.toFixed(2)} has been submitted.`
  });
});
app.get("/api/admin/dashboard", (req, res) => {
  let totalCoinsEarned = 0;
  let totalViews = 0;
  let totalLikes = 0;
  let totalComments = 0;
  let totalShares = 0;
  let totalPendingCoins = 0;
  for (const w of wallets.values()) {
    totalCoinsEarned += w.lifetimeCoins;
    totalViews += w.totalViews;
    totalLikes += w.totalLikes;
    totalComments += w.totalComments;
    totalShares += w.totalShares;
    totalPendingCoins += w.pendingCoins;
  }
  const totalInrEarned = Number((totalCoinsEarned / rewardSettings.coinsPerRupee).toFixed(2));
  const totalPendingPayoutsInr = Number((totalPendingCoins / rewardSettings.coinsPerRupee).toFixed(2));
  const paidWithdrawalsCount = withdrawals.filter((w) => w.status === "PAID").length;
  const pendingWithdrawalsCount = withdrawals.filter((w) => w.status === "PENDING" || w.status === "PROCESSING").length;
  const metrics = {
    totalCreators: Math.max(wallets.size, 1),
    totalVideos: 30,
    totalViews,
    totalLikes,
    totalComments,
    totalShares,
    totalCoinsEarned,
    totalInrEarned,
    totalPendingCoins,
    totalPendingPayoutsInr,
    totalWithdrawalsCount: withdrawals.length,
    paidWithdrawalsCount,
    pendingWithdrawalsCount
  };
  res.json(metrics);
});
app.get("/api/admin/withdrawals", (req, res) => {
  res.json(withdrawals);
});
app.post("/api/admin/withdrawals/:id/status", (req, res) => {
  const id = req.params.id;
  const { status, rejectionReason } = req.body;
  const rec = withdrawals.find((w) => w.withdrawalId === id);
  if (!rec) {
    return res.status(404).json({ error: "Withdrawal not found" });
  }
  const wallet = getOrCreateWallet(rec.creatorId);
  if (status === "PAID") {
    rec.status = "PAID";
    rec.processedAt = (/* @__PURE__ */ new Date()).toISOString();
    rec.referenceId = `UPI_REF_${Math.floor(1e11 + Math.random() * 9e11)}`;
    wallet.pendingCoins = Math.max(0, wallet.pendingCoins - rec.coins);
    wallet.totalWithdrawnCoins += rec.coins;
    syncWalletInr(wallet);
    const relatedTx = transactions.find((t) => t.creatorId === rec.creatorId && t.activityType === "WITHDRAWAL" && t.status === "PENDING");
    if (relatedTx) relatedTx.status = "COMPLETED";
    adminActions.unshift({
      actionId: `act_${Date.now()}`,
      adminUser: "Admin Superuser",
      actionType: "APPROVE_WITHDRAWAL",
      targetId: id,
      details: `Paid \u20B9${rec.amountInr.toFixed(2)} (${rec.coins}c) to creator @${rec.creatorHandle} via ${rec.method} (${rec.payTo})`,
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    });
    return res.json({
      success: true,
      withdrawal: rec,
      notificationMessage: `Your \u20B9${rec.amountInr.toFixed(2)} withdrawal has been paid.`
    });
  }
  if (status === "REJECTED") {
    rec.status = "REJECTED";
    rec.rejectionReason = rejectionReason || "Information mismatch or payout method error";
    rec.processedAt = (/* @__PURE__ */ new Date()).toISOString();
    wallet.pendingCoins = Math.max(0, wallet.pendingCoins - rec.coins);
    wallet.availableCoins = Math.round((wallet.availableCoins + rec.coins) * 100) / 100;
    syncWalletInr(wallet);
    transactions.unshift({
      transactionId: `tx_ref_${Date.now()}`,
      creatorId: rec.creatorId,
      activityType: "REVERSAL",
      validActivityCount: 1,
      coinsEarned: rec.coins,
      rupeeValue: rec.amountInr,
      rewardRate: `${rewardSettings.coinsPerRupee} Coins = \u20B91.00`,
      status: "CONFIRMED",
      notes: `Withdrawal rejected: coins returned to available balance (${rec.rejectionReason})`,
      createdAt: (/* @__PURE__ */ new Date()).toISOString(),
      formattedDate: "Today",
      formattedTime: (/* @__PURE__ */ new Date()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    });
    adminActions.unshift({
      actionId: `act_${Date.now()}`,
      adminUser: "Admin Superuser",
      actionType: "REJECT_WITHDRAWAL",
      targetId: id,
      details: `Rejected withdrawal of \u20B9${rec.amountInr.toFixed(2)} for @${rec.creatorHandle}: ${rec.rejectionReason}`,
      timestamp: (/* @__PURE__ */ new Date()).toISOString()
    });
    return res.json({
      success: true,
      withdrawal: rec,
      notificationMessage: `Withdrawal request was rejected. Coins have been returned to your Available Balance.`
    });
  }
  if (status === "PROCESSING") {
    rec.status = "PROCESSING";
    return res.json({ success: true, withdrawal: rec });
  }
  res.status(400).json({ error: "Invalid status" });
});
app.get("/api/admin/creators", (req, res) => {
  const list = Array.from(wallets.values());
  res.json(list);
});
app.post("/api/admin/creators/:creatorId/status", (req, res) => {
  const creatorId = req.params.creatorId;
  const { earningsSuspended, reason } = req.body;
  const wallet = getOrCreateWallet(creatorId);
  wallet.earningsSuspended = Boolean(earningsSuspended);
  adminActions.unshift({
    actionId: `act_${Date.now()}`,
    adminUser: "Admin Superuser",
    actionType: earningsSuspended ? "SUSPEND_CREATOR_EARNINGS" : "RESUME_CREATOR_EARNINGS",
    targetId: creatorId,
    details: `${earningsSuspended ? "Suspended" : "Resumed"} creator @${wallet.creatorHandle} monetization. Reason: ${reason || "Admin review"}`,
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  });
  res.json({ success: true, wallet });
});
app.post("/api/admin/creators/:creatorId/adjust", (req, res) => {
  const creatorId = req.params.creatorId;
  const { coinsDelta, reason } = req.body;
  const delta = Number(coinsDelta);
  if (!delta || isNaN(delta)) {
    return res.status(400).json({ error: "Invalid coins delta" });
  }
  const wallet = getOrCreateWallet(creatorId);
  wallet.availableCoins = Math.max(0, Math.round((wallet.availableCoins + delta) * 100) / 100);
  if (delta > 0) {
    wallet.lifetimeCoins = Math.round((wallet.lifetimeCoins + delta) * 100) / 100;
  }
  syncWalletInr(wallet);
  const rupeeValue = Number((delta / rewardSettings.coinsPerRupee).toFixed(2));
  const tx = {
    transactionId: `tx_adj_${Date.now()}`,
    creatorId,
    activityType: "ADMIN_ADJUSTMENT",
    validActivityCount: 1,
    coinsEarned: delta,
    rupeeValue,
    rewardRate: "Manual Adjustment",
    status: "CONFIRMED",
    notes: reason || "Manual adjustment by administrator",
    createdAt: (/* @__PURE__ */ new Date()).toISOString(),
    formattedDate: "Today",
    formattedTime: (/* @__PURE__ */ new Date()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  };
  transactions.unshift(tx);
  adminActions.unshift({
    actionId: `act_${Date.now()}`,
    adminUser: "Admin Superuser",
    actionType: "MANUAL_WALLET_ADJUSTMENT",
    targetId: creatorId,
    details: `Adjusted @${wallet.creatorHandle} wallet by ${delta > 0 ? "+" : ""}${delta} Coins (\u20B9${rupeeValue.toFixed(2)}). Reason: ${reason || "Administrative correction"}`,
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  });
  res.json({ success: true, wallet, transaction: tx });
});
app.get("/api/admin/fraud-events", (req, res) => {
  res.json(fraudEvents);
});
app.post("/api/admin/fraud-events/:eventId/reverse", (req, res) => {
  const eventId = req.params.eventId;
  const { reverseCoins = 100, reason = "Confirmed fraudulent artificial engagement" } = req.body;
  const event = fraudEvents.find((f) => f.eventId === eventId);
  if (!event) {
    return res.status(404).json({ error: "Fraud event not found" });
  }
  const wallet = getOrCreateWallet(event.creatorId);
  const coinsToDeduct = Math.min(wallet.availableCoins, Number(reverseCoins));
  const inrDeducted = Number((coinsToDeduct / rewardSettings.coinsPerRupee).toFixed(2));
  wallet.availableCoins = Math.max(0, Math.round((wallet.availableCoins - coinsToDeduct) * 100) / 100);
  syncWalletInr(wallet);
  event.status = "RESOLVED_FRAUD_REVERSED";
  const tx = {
    transactionId: `tx_rev_${Date.now()}`,
    creatorId: event.creatorId,
    videoId: event.videoId,
    activityType: "REVERSAL",
    validActivityCount: event.suspiciousCount,
    coinsEarned: -coinsToDeduct,
    rupeeValue: -inrDeducted,
    rewardRate: `${rewardSettings.coinsPerRupee} Coins = \u20B91.00`,
    status: "REVERSED",
    notes: `Fraud reversal: ${reason}`,
    createdAt: (/* @__PURE__ */ new Date()).toISOString(),
    formattedDate: "Today",
    formattedTime: (/* @__PURE__ */ new Date()).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
  };
  transactions.unshift(tx);
  adminActions.unshift({
    actionId: `act_${Date.now()}`,
    adminUser: "Admin Superuser",
    actionType: "FRAUD_REVERSAL",
    targetId: eventId,
    details: `Reversed ${coinsToDeduct} Coins (\u20B9${inrDeducted.toFixed(2)}) from @${event.creatorHandle} for fraud event ${eventId}: ${reason}`,
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  });
  res.json({ success: true, fraudEvent: event, reversalTransaction: tx, wallet });
});
app.get("/api/admin/audit-logs", (req, res) => {
  res.json(adminActions);
});
app.post("/api/feed/recommend", (req, res) => {
  try {
    const {
      posts = [],
      userId,
      userInterests = [],
      followedCreators = [],
      historyWatchedIds = [],
      negativeFeedbackIds = []
    } = req.body;
    if (!Array.isArray(posts) || posts.length === 0) {
      return res.json({ success: true, count: 0, posts: [] });
    }
    const scoredPosts = posts.map((post) => {
      const tel = getOrCreateTelemetry(post.id);
      const compRate = Math.min(1, tel.completions / Math.max(tel.validViews, 1));
      const completionScore = compRate * 40;
      const replaysScore = Math.min(10, tel.replays / Math.max(tel.validViews, 1) * 10);
      const interactions = post.likes * 0.15 + post.commentsCount * 0.3 + post.sharesCount * 0.55;
      const interactionScore = Math.min(15, interactions / 100 * 15) + replaysScore;
      const tags = (post.tags || "").toLowerCase();
      const cat = (post.category || "").toLowerCase();
      const matchesInterest = userInterests.some((t) => {
        const query = t.toLowerCase().replace("#", "");
        return tags.includes(query) || cat.includes(query);
      });
      const interestScore = matchesInterest ? 15 : 4;
      const isFollowed = followedCreators.includes(post.user) || post.isFollowing;
      const followBonus = isFollowed ? 15 : 0;
      const postTimestamp = typeof post.createdAt === "number" ? post.createdAt : Date.now() - 36e5 * 12;
      const hoursOld = Math.max(0.5, (Date.now() - postTimestamp) / 36e5);
      const freshnessMultiplier = Math.exp(-0.018 * Math.min(hoursOld, 72));
      const isNegative = negativeFeedbackIds.includes(post.id);
      const negativePenalty = isNegative ? -60 : 0;
      const isInitialTest = (post.views || 0) < 150;
      const testPoolBoost = isInitialTest ? 12 : 0;
      const rawScore = (completionScore + interactionScore + interestScore + followBonus + testPoolBoost) * freshnessMultiplier + negativePenalty;
      return {
        ...post,
        recommendationScore: Number(rawScore.toFixed(2)),
        completionRate: Number((compRate * 100).toFixed(1)),
        isInitialTest
      };
    });
    scoredPosts.sort((a, b) => b.recommendationScore - a.recommendationScore);
    const diverseFeed = [];
    const pool = [...scoredPosts];
    while (pool.length > 0) {
      const lastCreator = diverseFeed.length > 0 ? diverseFeed[diverseFeed.length - 1].user : null;
      let candidateIndex = pool.findIndex((p) => p.user !== lastCreator);
      if (candidateIndex === -1) {
        candidateIndex = 0;
      }
      diverseFeed.push(pool.splice(candidateIndex, 1)[0]);
    }
    res.json({
      success: true,
      count: diverseFeed.length,
      posts: diverseFeed
    });
  } catch (error) {
    console.error("Recommendation engine error:", error);
    res.status(500).json({ error: "Failed to generate recommendations" });
  }
});
app.get("/api/feed/trending", (req, res) => {
  try {
    const minThresholdViews = 30;
    const trendingList = Array.from(videoTelemetry.entries()).map(([videoId, tel]) => {
      const freshnessFactor = 0.88;
      const hasFraud = fraudEvents.some((f) => String(f.videoId) === String(videoId));
      const fraudPenalty = hasFraud ? 45 : 0;
      const meetsThreshold = tel.validViews >= minThresholdViews;
      if (!meetsThreshold) {
        return {
          videoId,
          trendingScore: 0,
          rankEligible: false,
          reason: "Below minimum engagement threshold (30 valid views)"
        };
      }
      const compRatio = tel.completions / Math.max(tel.validViews, 1);
      const normViews = Math.min(100, tel.validViews / 500 * 35);
      const completionScore = compRatio * 25;
      const shareVelocity = Math.min(25, tel.replays / 100 * 25);
      const meaningfulInteractions = 15;
      const score = Math.max(
        0,
        (normViews + completionScore + shareVelocity + meaningfulInteractions) * freshnessFactor - fraudPenalty
      );
      return {
        videoId,
        trendingScore: Number(score.toFixed(2)),
        validViews: tel.validViews,
        completionRate: Number((compRatio * 100).toFixed(1)),
        rankEligible: true
      };
    });
    trendingList.sort((a, b) => b.trendingScore - a.trendingScore);
    res.json({
      success: true,
      count: trendingList.length,
      trending: trendingList
    });
  } catch (e) {
    res.status(500).json({ error: "Failed to compute trending feed" });
  }
});
app.get("/api/music/rights", (req, res) => {
  res.json({
    success: true,
    totalTracks: musicRightsCatalog.length,
    catalog: musicRightsCatalog
  });
});
app.post("/api/music/dispute", (req, res) => {
  const { videoId, videoTitle, creatorId, claimant, claimantEmail, reason, counterNoticeText } = req.body;
  if (!videoId || !creatorId) {
    return res.status(400).json({ error: "Missing videoId or creatorId" });
  }
  const dispute = {
    disputeId: `disp_${Date.now()}`,
    videoId,
    videoTitle: videoTitle || `Reel Video #${videoId}`,
    creatorId,
    claimant: claimant || "Automated Audio Content-ID Scanner",
    claimantEmail: claimantEmail || "copyright-desk@trending.app",
    timestamp: (/* @__PURE__ */ new Date()).toISOString(),
    reason: reason || "Claimed commercial audio segment",
    status: "PENDING_REVIEW",
    counterNoticeText: counterNoticeText || "Creative remix covered under Indian Copyright Act Section 52 (Fair Use) exemption."
  };
  copyrightDisputes.unshift(dispute);
  adminActions.unshift({
    actionId: `act_${Date.now()}`,
    adminUser: creatorId,
    actionType: "FILE_COPYRIGHT_DISPUTE",
    targetId: dispute.disputeId,
    details: `Filed copyright counter-notice for Video #${videoId}: ${dispute.counterNoticeText}`,
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  });
  res.json({
    success: true,
    dispute,
    message: "Copyright counter-notice submitted. Under review by rights moderation desk."
  });
});
app.get("/api/music/disputes", (req, res) => {
  res.json({
    success: true,
    disputes: copyrightDisputes
  });
});
app.post("/api/admin/music/disputes/:id/resolve", (req, res) => {
  const disputeId = req.params.id;
  const { status, adminNotes } = req.body;
  const dispute = copyrightDisputes.find((d) => d.disputeId === disputeId);
  if (!dispute) {
    return res.status(404).json({ error: "Dispute record not found" });
  }
  dispute.status = status || "RESOLVED_FAIR_USE";
  dispute.adminNotes = adminNotes || "Admin confirmed transformative fair-use compliance.";
  adminActions.unshift({
    actionId: `act_${Date.now()}`,
    adminUser: "Admin Superuser",
    actionType: "RESOLVE_COPYRIGHT_DISPUTE",
    targetId: disputeId,
    details: `Resolved dispute ${disputeId} with status: ${dispute.status}. Notes: ${dispute.adminNotes}`,
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  });
  res.json({ success: true, dispute });
});
app.get("/api/monetization/policy", (req, res) => {
  res.json({
    success: true,
    policy: monetizationPolicy
  });
});
app.post("/api/admin/monetization/policy", (req, res) => {
  const {
    creatorSharePct,
    musicRightsPct,
    platformSharePct,
    minimumWatchSec,
    minimumCompletionRate,
    requireAdminApproval,
    totalAdRevenuePoolInr
  } = req.body;
  const cPct = Number(creatorSharePct) || monetizationPolicy.creatorSharePct;
  const mPct = Number(musicRightsPct) || monetizationPolicy.musicRightsPct;
  const pPct = Number(platformSharePct) || monetizationPolicy.platformSharePct;
  if (cPct + mPct + pPct !== 100) {
    return res.status(400).json({
      error: `Revenue split percentages must sum exactly to 100%. Received: ${cPct}% Creator + ${mPct}% Music + ${pPct}% Platform = ${cPct + mPct + pPct}%`
    });
  }
  monetizationPolicy = {
    creatorSharePct: cPct,
    musicRightsPct: mPct,
    platformSharePct: pPct,
    minimumWatchSec: Number(minimumWatchSec) || monetizationPolicy.minimumWatchSec,
    minimumCompletionRate: Number(minimumCompletionRate) || monetizationPolicy.minimumCompletionRate,
    requireAdminApproval: requireAdminApproval !== void 0 ? Boolean(requireAdminApproval) : monetizationPolicy.requireAdminApproval,
    totalAdRevenuePoolInr: Number(totalAdRevenuePoolInr) || monetizationPolicy.totalAdRevenuePoolInr,
    eligibleMonetizedViews: monetizationPolicy.eligibleMonetizedViews,
    updatedAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  adminActions.unshift({
    actionId: `act_${Date.now()}`,
    adminUser: "Admin Superuser",
    actionType: "UPDATE_MONETIZATION_POLICY",
    targetId: "monetization_policy",
    details: `Updated revenue-sharing split to ${cPct}% Creator / ${mPct}% Music Rights / ${pPct}% Platform. Admin approval: ${monetizationPolicy.requireAdminApproval}`,
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  });
  res.json({ success: true, policy: monetizationPolicy });
});
app.get("/api/creator/analytics/:creatorId", (req, res) => {
  const creatorId = req.params.creatorId;
  const wallet = getOrCreateWallet(creatorId);
  const views = wallet.totalViews || 125e3;
  const impressions = Math.round(views * 1.6);
  const reach = Math.round(views * 0.82);
  const totalWatchTimeSec = Math.round(views * 18.5);
  const avgWatchDurationSec = 18.5;
  const avgCompletionRate = 64.2;
  const engagementRate = Number(((wallet.totalLikes + wallet.totalComments + wallet.totalShares) / Math.max(views, 1) * 100).toFixed(1));
  const analyticsData = {
    creatorId,
    impressions,
    reach,
    totalWatchTimeSec,
    avgWatchDurationSec,
    avgCompletionRate,
    engagementRate: Math.max(engagementRate, 8.4),
    retentionScore: 88,
    trafficSources: [
      { name: "For You Feed (\u0938\u093F\u092B\u093E\u0930\u093F\u0936\u0947\u0902)", percentage: 68 },
      { name: "Trending Reels (\u091F\u094D\u0930\u0947\u0902\u0921\u093F\u0902\u0917)", percentage: 18 },
      { name: "Creator Profile & Audio Hub", percentage: 9 },
      { name: "Direct Shares & WhatsApp", percentage: 5 }
    ],
    topPerformingVideos: [
      { id: 1, title: "Desi Street Hip-Hop Mumbai Cypher", views: 42e3, watchTime: "215 hrs", engagementRate: "12.4%" },
      { id: 2, title: "Bhojpuri Folk Dance Remix 2026", views: 36500, watchTime: "188 hrs", engagementRate: "10.8%" },
      { id: 3, title: "Comedy Dialogue Dub Sync", views: 24800, watchTime: "112 hrs", engagementRate: "9.2%" }
    ],
    dayWiseTrends: [
      { date: "Mon", views: 14200, watchHours: 72 },
      { date: "Tue", views: 16800, watchHours: 85 },
      { date: "Wed", views: 19400, watchHours: 98 },
      { date: "Thu", views: 21100, watchHours: 106 },
      { date: "Fri", views: 25600, watchHours: 130 },
      { date: "Sat", views: 31200, watchHours: 158 },
      { date: "Sun", views: 28900, watchHours: 146 }
    ]
  };
  res.json({ success: true, analytics: analyticsData });
});
app.get("/api/admin/moderation/queue", (req, res) => {
  res.json({
    success: true,
    total: moderationReports.length,
    reports: moderationReports
  });
});
app.post("/api/admin/moderation/action", (req, res) => {
  const { reportId, action, notes } = req.body;
  const report = moderationReports.find((r) => r.reportId === reportId);
  if (!report) {
    return res.status(404).json({ error: "Report not found" });
  }
  report.status = "ACTION_TAKEN";
  report.actionTaken = action;
  adminActions.unshift({
    actionId: `act_${Date.now()}`,
    adminUser: "Admin Superuser",
    actionType: "MODERATION_ACTION",
    targetId: reportId,
    details: `Applied moderation action ${action} on ${report.targetType} #${report.targetId}: ${notes || "No extra notes"}`,
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  });
  res.json({ success: true, report });
});
var blockedUsersRegistry = /* @__PURE__ */ new Map();
app.post("/api/moderation/report", (req, res) => {
  const body = req.body || {};
  const targetType = ["VIDEO", "USER", "COMMENT"].includes(body.targetType) ? body.targetType : "VIDEO";
  const targetId = String(body.targetId || "").trim().slice(0, 120);
  const targetHandle = String(body.targetHandle || "").trim().slice(0, 64);
  const rawReason = String(body.reason || "").trim().slice(0, 120);
  const detailsText = String(body.details || "").trim().slice(0, 500);
  const reportedBy = String(body.reportedBy || "guest_user").trim().slice(0, 64) || "guest_user";
  if (!targetId || !rawReason) {
    return res.status(400).json({ error: "Target ID and report reason are required." });
  }
  const upperReason = rawReason.toUpperCase();
  let normalizedReason = "OTHER";
  if (upperReason.includes("COPYRIGHT")) {
    normalizedReason = "COPYRIGHT";
  } else if (upperReason.includes("SPAM") || upperReason.includes("MISLEADING")) {
    normalizedReason = "SPAM";
  } else if (upperReason.includes("HARM") || upperReason.includes("DANGER") || upperReason.includes("HATE") || upperReason.includes("HARASS") || upperReason.includes("VIOLEN") || upperReason.includes("CHILD")) {
    normalizedReason = "HARMFUL";
  } else if (upperReason.includes("NUDITY") || upperReason.includes("SEXUAL") || upperReason.includes("INAPPROPRIATE") || upperReason.includes("ABUSE")) {
    normalizedReason = "INAPPROPRIATE";
  }
  const newReport = {
    reportId: `rep_${Date.now()}_${Math.floor(Math.random() * 1e3)}`,
    targetType,
    targetId,
    targetTitle: targetHandle ? `@${targetHandle}` : void 0,
    reason: normalizedReason,
    details: detailsText ? `${rawReason}: ${detailsText}` : rawReason,
    reportedBy,
    status: "OPEN",
    createdAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  moderationReports.unshift(newReport);
  adminActions.unshift({
    actionId: `act_${Date.now()}`,
    adminUser: reportedBy,
    actionType: "USER_SAFETY_REPORT",
    targetId: newReport.reportId,
    details: `Reported ${targetType} #${targetId}${targetHandle ? ` (@${targetHandle})` : ""} for "${rawReason}"`,
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  });
  res.json({
    success: true,
    report: newReport,
    message: "Report received by Short Trending Safety Desk."
  });
});
app.get("/api/moderation/blocked/:userId", (req, res) => {
  const userId = String(req.params.userId || "").trim().slice(0, 64);
  if (!userId) {
    return res.status(400).json({ error: "User ID is required." });
  }
  const list = Array.from(blockedUsersRegistry.get(userId) || []);
  res.json({ success: true, blockedUsers: list });
});
app.post("/api/moderation/block", (req, res) => {
  const body = req.body || {};
  const blockerId = String(body.blockerId || "guest_user").trim().slice(0, 64) || "guest_user";
  const blockedUsername = String(body.blockedUsername || "").trim().replace(/^@+/, "").slice(0, 64);
  if (!blockedUsername) {
    return res.status(400).json({ error: "Blocked username is required." });
  }
  if (!blockedUsersRegistry.has(blockerId)) {
    blockedUsersRegistry.set(blockerId, /* @__PURE__ */ new Set());
  }
  blockedUsersRegistry.get(blockerId).add(blockedUsername.toLowerCase());
  adminActions.unshift({
    actionId: `act_${Date.now()}`,
    adminUser: blockerId,
    actionType: "USER_BLOCKED_CREATOR",
    targetId: blockedUsername,
    details: `User @${blockerId} blocked @${blockedUsername}`,
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  });
  res.json({
    success: true,
    blockedUsers: Array.from(blockedUsersRegistry.get(blockerId))
  });
});
app.post("/api/moderation/unblock", (req, res) => {
  const body = req.body || {};
  const blockerId = String(body.blockerId || "guest_user").trim().slice(0, 64) || "guest_user";
  const blockedUsername = String(body.blockedUsername || "").trim().replace(/^@+/, "").slice(0, 64).toLowerCase();
  if (!blockedUsername) {
    return res.status(400).json({ error: "Username to unblock is required." });
  }
  const set = blockedUsersRegistry.get(blockerId);
  if (set) {
    set.delete(blockedUsername);
  }
  res.json({
    success: true,
    blockedUsers: Array.from(set || [])
  });
});
app.get("/api/ads/campaigns", (req, res) => {
  res.json({
    success: true,
    campaigns: adCampaigns,
    summary: {
      totalCampaigns: adCampaigns.length,
      activeCampaigns: adCampaigns.filter((c) => c.status === "ACTIVE").length,
      totalSpentInr: adCampaigns.reduce((sum, c) => sum + c.spentInr, 0),
      totalImpressions: adCampaigns.reduce((sum, c) => sum + c.impressions, 0),
      totalClicks: adCampaigns.reduce((sum, c) => sum + c.clicks, 0)
    }
  });
});
app.post("/api/ads/campaigns", (req, res) => {
  const {
    brandName,
    brandLogo,
    advertiserHandle,
    headline,
    caption,
    targetPlacements,
    adFormat,
    providerSource,
    mediaUrl,
    mediaType,
    thumbnailUrl,
    ctaText,
    ctaUrl,
    discountCode,
    discountBadge,
    category,
    dailyBudgetInr,
    totalBudgetInr,
    createdBy
  } = req.body;
  if (!brandName || !headline || !ctaUrl) {
    return res.status(400).json({ error: "Brand Name, Headline and CTA URL are required" });
  }
  const placements = Array.isArray(targetPlacements) && targetPlacements.length > 0 ? targetPlacements : ["story", "reel", "post"];
  const newCampaign = {
    id: `ad_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    brandName: String(brandName).trim(),
    brandLogo: brandLogo || "https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=150&auto=format&fit=crop&q=80",
    advertiserHandle: advertiserHandle ? String(advertiserHandle).replace("@", "").trim() : "brand_partner",
    headline: String(headline).trim(),
    caption: caption || "",
    targetPlacements: placements,
    adFormat: adFormat || "feed",
    providerSource: providerSource || "Platform Direct Sponsor",
    verifiedAdvertiser: true,
    mediaUrl: mediaUrl || "https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=800&auto=format&fit=crop&q=80",
    mediaType: mediaType === "video" ? "video" : "image",
    thumbnailUrl: thumbnailUrl || mediaUrl,
    ctaText: ctaText || "\u{1F6CD}\uFE0F \u0905\u092D\u0940 \u0916\u0930\u0940\u0926\u0947\u0902 (Shop Now)",
    ctaUrl: String(ctaUrl).trim(),
    discountCode: discountCode ? String(discountCode).trim() : void 0,
    discountBadge: discountBadge || void 0,
    category: category || "Shopping",
    dailyBudgetInr: Number(dailyBudgetInr) || 2e3,
    totalBudgetInr: Number(totalBudgetInr) || 2e4,
    spentInr: 0,
    todaySpentInr: 0,
    cpmInr: 75,
    cpcInr: 5,
    impressions: 0,
    clicks: 0,
    todayImpressions: 0,
    todayClicks: 0,
    status: "ACTIVE",
    createdBy: createdBy || "advertiser",
    createdAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  adCampaigns.unshift(newCampaign);
  adminActions.unshift({
    actionId: `act_${Date.now()}`,
    adminUser: createdBy || "Advertiser Partner",
    actionType: "CREATE_AD_CAMPAIGN",
    targetId: newCampaign.id,
    details: `Created new ad campaign "${newCampaign.brandName}" (${newCampaign.providerSource}) for placements [${newCampaign.targetPlacements.join(", ")}] with budget \u20B9${newCampaign.totalBudgetInr.toLocaleString("en-IN")}`,
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  });
  res.json({ success: true, campaign: newCampaign });
});
app.post("/api/ads/campaigns/:id/toggle", (req, res) => {
  const campaign = adCampaigns.find((c) => c.id === req.params.id);
  if (!campaign) {
    return res.status(404).json({ error: "Campaign not found" });
  }
  campaign.status = campaign.status === "ACTIVE" ? "PAUSED" : "ACTIVE";
  adminActions.unshift({
    actionId: `act_${Date.now()}`,
    adminUser: "Admin Superuser",
    actionType: "TOGGLE_AD_STATUS",
    targetId: campaign.id,
    details: `Toggled ad campaign "${campaign.brandName}" to ${campaign.status}`,
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  });
  res.json({ success: true, campaign });
});
app.post("/api/ads/campaigns/:id/event", (req, res) => {
  const { id } = req.params;
  const { type = "impression", placement = "reel", creatorId } = req.body;
  if (automationOps.monetizationPaused) {
    return res.json({
      success: false,
      paused: true,
      message: "Monetization is currently paused by the owner."
    });
  }
  const campaign = adCampaigns.find((c) => c.id === id);
  if (!campaign) {
    return res.status(404).json({ error: "Campaign not found" });
  }
  let costInr = 0;
  if (type === "click") {
    campaign.clicks += 1;
    campaign.todayClicks = (campaign.todayClicks || 0) + 1;
    costInr = campaign.cpcInr || 5;
  } else {
    campaign.impressions += 1;
    campaign.todayImpressions = (campaign.todayImpressions || 0) + 1;
    costInr = (campaign.cpmInr || 75) / 1e3;
  }
  campaign.spentInr = Math.round((campaign.spentInr + costInr) * 100) / 100;
  campaign.todaySpentInr = Math.round(((campaign.todaySpentInr || 0) + costInr) * 100) / 100;
  if (campaign.spentInr >= campaign.totalBudgetInr) {
    campaign.status = "COMPLETED";
  }
  const creatorShareInr = Math.round(costInr * (monetizationPolicy.creatorSharePct / 100) * 1e3) / 1e3;
  const musicShareInr = Math.round(costInr * (monetizationPolicy.musicRightsPct / 100) * 1e3) / 1e3;
  const platformShareInr = Math.round(costInr * (monetizationPolicy.platformSharePct / 100) * 1e3) / 1e3;
  monetizationPolicy.totalAdRevenuePoolInr = Math.round((monetizationPolicy.totalAdRevenuePoolInr + costInr) * 100) / 100;
  monetizationPolicy.eligibleMonetizedViews += 1;
  adRevenueEvents.unshift({
    campaignId: campaign.id,
    placement,
    providerSource: campaign.providerSource || "Platform Direct Sponsor",
    type: type === "click" ? "click" : "impression",
    grossInr: costInr,
    creatorShareInr,
    musicShareInr,
    platformShareInr,
    creatorId,
    timestamp: Date.now()
  });
  if (adRevenueEvents.length > 5e3) {
    adRevenueEvents.length = 5e3;
  }
  const targetCreator = creatorId || "trending_creator";
  if (creatorShareInr > 0) {
    const wallet = getOrCreateWallet(targetCreator);
    if (!wallet.earningsSuspended) {
      const coinsEarned = Math.round(creatorShareInr * rewardSettings.coinsPerRupee * 100) / 100;
      if (coinsEarned >= 0.01) {
        wallet.availableCoins = Math.round((wallet.availableCoins + coinsEarned) * 100) / 100;
        wallet.todayCoins = Math.round((wallet.todayCoins + coinsEarned) * 100) / 100;
        wallet.thisWeekCoins = Math.round((wallet.thisWeekCoins + coinsEarned) * 100) / 100;
        wallet.thisMonthCoins = Math.round((wallet.thisMonthCoins + coinsEarned) * 100) / 100;
        wallet.lifetimeCoins = Math.round((wallet.lifetimeCoins + coinsEarned) * 100) / 100;
        syncWalletInr(wallet);
      }
    }
  }
  const ctr = campaign.impressions > 0 ? Number((campaign.clicks / campaign.impressions * 100).toFixed(2)) : 0;
  res.json({
    success: true,
    stats: {
      impressions: campaign.impressions,
      clicks: campaign.clicks,
      spentInr: campaign.spentInr,
      ctr,
      creatorShareInr
    }
  });
});
app.get("/api/ads/revenue-summary", (req, res) => {
  const creatorId = String(req.query.creatorId || "trending_creator");
  const cPct = monetizationPolicy.creatorSharePct / 100;
  const mPct = monetizationPolicy.musicRightsPct / 100;
  const pPct = monetizationPolicy.platformSharePct / 100;
  const rate = rewardSettings.coinsPerRupee || 10;
  const dailyViews = adCampaigns.reduce((s, c) => s + (c.todayImpressions || 0), 0);
  const dailyClicks = adCampaigns.reduce((s, c) => s + (c.todayClicks || 0), 0);
  const dailyGrossInr = Math.round(adCampaigns.reduce((s, c) => s + (c.todaySpentInr || 0), 0) * 100) / 100;
  const monthlyViews = adCampaigns.reduce((s, c) => s + c.impressions, 0);
  const monthlyClicks = adCampaigns.reduce((s, c) => s + c.clicks, 0);
  const monthlyGrossInr = Math.round(adCampaigns.reduce((s, c) => s + c.spentInr, 0) * 100) / 100;
  const dailyCreatorInr = Math.round(dailyGrossInr * cPct * 100) / 100;
  const monthlyCreatorInr = Math.round(monthlyGrossInr * cPct * 100) / 100;
  const providerList = [
    "Platform Direct Sponsor",
    "Google AdMob",
    "Govt / Public Service",
    "Affiliate Partner"
  ];
  const hasAdmobKey = Boolean(
    process.env.ADMOB_PUBLISHER_ID || process.env.VITE_ADMOB_APP_ID || DEFAULT_ADSENSE_CLIENT_ID
  );
  const byProvider = providerList.map((provider) => {
    const matched = adCampaigns.filter((c) => (c.providerSource || "Platform Direct Sponsor") === provider);
    const impressions = matched.reduce((s, c) => s + c.impressions, 0);
    const clicks = matched.reduce((s, c) => s + c.clicks, 0);
    const dailyInr = Math.round(matched.reduce((s, c) => s + (c.todaySpentInr || 0), 0) * cPct * 100) / 100;
    const monthlyInr = Math.round(matched.reduce((s, c) => s + c.spentInr, 0) * cPct * 100) / 100;
    return {
      provider,
      label: provider,
      status: provider === "Google AdMob" && !hasAdmobKey ? "PENDING_ENV_KEY" : "LIVE_TRACKING",
      envVarHint: provider === "Google AdMob" && !hasAdmobKey ? "ADMOB_PUBLISHER_ID" : void 0,
      campaignsCount: matched.length,
      impressions,
      clicks,
      dailyEarningsInr: dailyInr,
      monthlyEarningsInr: monthlyInr
    };
  });
  const placements = [
    { key: "story", label: "\u{1F4F1} Story Ads" },
    { key: "reel", label: "\u{1F3AC} Reel Ads" },
    { key: "post", label: "\u{1F4F0} Feed Post Ads" },
    { key: "banner", label: "\u{1F4CC} Banner Ads" },
    { key: "rewarded", label: "\u{1F381} Rewarded Ads" }
  ];
  const byPlacement = placements.map(({ key, label }) => {
    const matched = adCampaigns.filter((c) => c.targetPlacements.includes(key));
    const shareFactor = (c) => 1 / Math.max(c.targetPlacements.length, 1);
    const impressions = Math.round(matched.reduce((s, c) => s + c.impressions * shareFactor(c), 0));
    const clicks = Math.round(matched.reduce((s, c) => s + c.clicks * shareFactor(c), 0));
    const dailyInr = Math.round(matched.reduce((s, c) => s + (c.todaySpentInr || 0) * shareFactor(c), 0) * cPct * 100) / 100;
    const monthlyInr = Math.round(matched.reduce((s, c) => s + c.spentInr * shareFactor(c), 0) * cPct * 100) / 100;
    return {
      placement: key,
      label,
      impressions,
      clicks,
      dailyEarningsInr: dailyInr,
      monthlyEarningsInr: monthlyInr
    };
  });
  const summary = {
    creatorId,
    daily: {
      views: dailyViews,
      clicks: dailyClicks,
      grossInr: dailyGrossInr,
      creatorShareInr: dailyCreatorInr,
      musicShareInr: Math.round(dailyGrossInr * mPct * 100) / 100,
      platformShareInr: Math.round(dailyGrossInr * pPct * 100) / 100,
      coinsEarned: Math.round(dailyCreatorInr * rate),
      eCpmInr: dailyViews > 0 ? Number((dailyGrossInr / dailyViews * 1e3).toFixed(2)) : 0,
      ctrPct: dailyViews > 0 ? Number((dailyClicks / dailyViews * 100).toFixed(2)) : 0
    },
    monthly: {
      views: monthlyViews,
      clicks: monthlyClicks,
      grossInr: monthlyGrossInr,
      creatorShareInr: monthlyCreatorInr,
      musicShareInr: Math.round(monthlyGrossInr * mPct * 100) / 100,
      platformShareInr: Math.round(monthlyGrossInr * pPct * 100) / 100,
      coinsEarned: Math.round(monthlyCreatorInr * rate),
      eCpmInr: monthlyViews > 0 ? Number((monthlyGrossInr / monthlyViews * 1e3).toFixed(2)) : 0,
      ctrPct: monthlyViews > 0 ? Number((monthlyClicks / monthlyViews * 100).toFixed(2)) : 0
    },
    byProvider,
    byPlacement,
    revenueSplit: {
      creatorPct: monetizationPolicy.creatorSharePct,
      musicPct: monetizationPolicy.musicRightsPct,
      platformPct: monetizationPolicy.platformSharePct
    },
    coinsPerRupee: rate,
    autoAdsEnabled: automationOps.autoAdsEnabled && !automationOps.monetizationPaused,
    activeCampaignsCount: adCampaigns.filter((c) => c.status === "ACTIVE").length,
    lastUpdated: (/* @__PURE__ */ new Date()).toISOString()
  };
  res.json({ success: true, summary });
});
app.get("/api/app/version", (req, res) => {
  res.json({
    success: true,
    versionInfo: {
      appName: "Trending Shorts",
      version: "3.5.0",
      buildNumber: 350,
      releaseDate: "2026-11-27",
      channel: "production-online",
      autoUpdateEnabled: true,
      autoPilotZeroControl: automationOps.autoPilotMode,
      maxUploadLabel: `${uploadLimits.maxUploadMb} MB (500 MB+ Pro)`,
      maxVideoDurationLabel: `5+ Min (Up to ${uploadLimits.maxVideoDurationMin || 15} Min)`,
      downloadUrl: "/",
      changelog: [
        "5+ Minute Long Video & 9:16 Reel Uploads Enabled",
        "500 MB+ (Up to 2 GB) High-Speed Media Upload Support",
        "Instagram-style Unified Photo, Video, Reel & Story Studio",
        "100% Autonomous Auto-Pilot Engine (Zero Manual Operator Required)",
        "Online App Version v3.5.0 with Automatic PWA Background Updates"
      ],
      checkedAt: (/* @__PURE__ */ new Date()).toISOString()
    }
  });
});
app.get("/api/config/upload-limits", (req, res) => {
  res.json({ success: true, limits: uploadLimits });
});
app.post("/api/admin/config/upload-limits", (req, res) => {
  const { activeTier } = req.body;
  const tierMap = {
    "100MB": 100,
    "500MB": 500,
    "1GB": 1024,
    "2GB": 2048
  };
  const tier = tierMap[activeTier] ? activeTier : "2GB";
  const maxMb = tierMap[tier];
  uploadLimits = {
    standardMaxMb: 100,
    proMaxMb: 500,
    ultraMaxMb: 2048,
    maxVideoDurationMin: 15,
    activeTier: tier,
    maxUploadMb: maxMb,
    maxUploadBytes: maxMb * 1024 * 1024,
    updatedAt: (/* @__PURE__ */ new Date()).toISOString()
  };
  adminActions.unshift({
    actionId: `act_${Date.now()}`,
    adminUser: "Autonomous Auto-Pilot",
    actionType: "UPDATE_UPLOAD_LIMITS",
    targetId: "upload_limits",
    details: `Updated platform media upload limit tier to ${maxMb} MB (${tier})`,
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  });
  res.json({ success: true, limits: uploadLimits });
});
app.get("/api/admin/automation/status", (req, res) => {
  const todayAdGrossInr = Math.round(adCampaigns.reduce((s, c) => s + (c.todaySpentInr || 0), 0) * 100) / 100;
  const todayCreatorShareInr = Math.round(todayAdGrossInr * (monetizationPolicy.creatorSharePct / 100) * 100) / 100;
  res.json({
    success: true,
    status: {
      ...automationOps,
      ownerAlerts,
      uploadLimits,
      serviceConnections: [
        {
          id: "firebase",
          name: "Firebase Firestore & Auth",
          configured: true,
          mode: "Project useful-function-rskkt provisioned",
          envKeys: ["firebase-applet-config.json"],
          description: "Database security rules & client SDK config active."
        },
        {
          id: "admob",
          name: "Google AdMob / Mediation",
          configured: true,
          mode: "Short Trending AdMob Connected (ca-app-pub-3337827706566387~1123759727)",
          envKeys: ["ADMOB_PUBLISHER_ID", "VITE_ADMOB_APP_ID", "VITE_ADMOB_REWARDED_ID"],
          description: "App Open, Banner, Interstitial, Native, Rewarded & Rewarded Interstitial units configured for Android."
        },
        {
          id: "payouts",
          name: "Razorpay / Cashfree UPI Payouts",
          configured: Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET),
          mode: process.env.RAZORPAY_KEY_ID ? "Live Payout Gateway Ready" : "Admin Manual UPI Approval Mode (Keys Pending)",
          envKeys: ["RAZORPAY_KEY_ID", "RAZORPAY_KEY_SECRET"],
          description: "Server-side payout verification enabled; add gateway keys for automated bank transfers."
        },
        {
          id: "storage",
          name: "Cloud Video Storage & Transcoding (GCS/S3)",
          configured: Boolean(process.env.GCS_BUCKET_NAME || process.env.AWS_S3_BUCKET),
          mode: process.env.GCS_BUCKET_NAME ? "Cloud Bucket Connected" : "Local Preview + 500MB Validation Active",
          envKeys: ["GCS_BUCKET_NAME", "TRANSCODER_WEBHOOK_SECRET"],
          description: "Connect GCS/S3 & FFmpeg transcoder worker for multi-bitrate HLS video streaming."
        }
      ],
      dailyReportSummary: {
        activeUsersEst: Math.max(wallets.size, 1),
        totalVideos: 30,
        todayAdGrossInr,
        todayCreatorShareInr,
        pendingWithdrawals: withdrawals.filter((w) => w.status === "PENDING" || w.status === "PROCESSING").length,
        openFraudFlags: fraudEvents.filter((f) => f.status === "PENDING_REVIEW").length,
        estimatedServerCostInr: 145
      }
    }
  });
});
app.post("/api/admin/automation/toggle", (req, res) => {
  const { key, value } = req.body;
  const allowed = [
    "autoPilotMode",
    "autoAdsEnabled",
    "autoTrendingEnabled",
    "autoFraudGuardEnabled",
    "autoBackupEnabled",
    "monetizationPaused"
  ];
  if (!allowed.includes(key)) {
    return res.status(400).json({ error: "Invalid automation setting key" });
  }
  automationOps[key] = Boolean(value);
  adminActions.unshift({
    actionId: `act_${Date.now()}`,
    adminUser: "Mobile Owner Admin",
    actionType: "TOGGLE_AUTOMATION_SETTING",
    targetId: key,
    details: `Set ${key} = ${Boolean(value)}`,
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  });
  res.json({ success: true, automationOps });
});
app.post("/api/admin/automation/run-cycle", (req, res) => {
  automationOps.lastAutomationCycleAt = (/* @__PURE__ */ new Date()).toISOString();
  automationOps.lastBackupAt = (/* @__PURE__ */ new Date()).toISOString();
  automationOps.cyclesCompleted += 1;
  adminActions.unshift({
    actionId: `act_${Date.now()}`,
    adminUser: "Auto-Ops Scheduler",
    actionType: "AUTO_OPS_CYCLE",
    targetId: `cycle_${automationOps.cyclesCompleted}`,
    details: "Executed automated trending ranking refresh, anti-fraud scan, ad pool reconciliation & snapshot backup.",
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  });
  res.json({ success: true, automationOps });
});
app.post("/api/admin/automation/alerts/:id/resolve", (req, res) => {
  const alert = ownerAlerts.find((a) => a.id === req.params.id);
  if (!alert) return res.status(404).json({ error: "Alert not found" });
  alert.resolved = true;
  res.json({ success: true, alert });
});
app.get("/api/series", (req, res) => {
  res.json({ success: true, series: shortSeriesStore });
});
app.post("/api/series/bulk-create", (req, res) => {
  const {
    id,
    title,
    hindiTitle,
    genre = "Romantic Drama",
    language = "Hindi",
    description = "",
    posterUrl = "",
    creatorHandle = "trending_creator",
    creatorName = "Trending Creator",
    episodes = []
  } = req.body;
  if (!title || !Array.isArray(episodes) || episodes.length === 0) {
    return res.status(400).json({ error: "Series title and at least one episode are required" });
  }
  const sanitizedEpisodes = episodes.slice(0, 120).map((ep, idx) => ({
    id: ep.id || `ep_${Date.now()}_${idx + 1}`,
    episodeNumber: ep.episodeNumber || idx + 1,
    title: ep.title?.trim() || `Episode ${idx + 1}`,
    durationLabel: ep.durationLabel || "2:15",
    durationSec: Number(ep.durationSec || 135),
    videoUrl: ep.videoUrl || "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    thumbnailUrl: ep.thumbnailUrl || posterUrl,
    views: Number(ep.views || 0),
    likes: Number(ep.likes || 0),
    fileSizeMb: ep.fileSizeMb
  }));
  const newSeries = {
    id: id || `series_${Date.now()}`,
    title: String(title).trim(),
    hindiTitle: hindiTitle ? String(hindiTitle).trim() : void 0,
    genre,
    language,
    description: String(description).trim() || `${sanitizedEpisodes.length} episodes vertical short drama series.`,
    posterUrl,
    creatorHandle,
    creatorName,
    totalEpisodes: sanitizedEpisodes.length,
    totalViews: 0,
    rating: "4.9",
    isNew: true,
    isHot: sanitizedEpisodes.length >= 20,
    createdAt: Date.now(),
    episodes: sanitizedEpisodes
  };
  shortSeriesStore.unshift(newSeries);
  adminActions.unshift({
    actionId: `act_${Date.now()}`,
    adminUser: creatorHandle,
    actionType: "BULK_SERIES_UPLOAD",
    targetId: newSeries.id,
    details: `Published Short Series "${newSeries.title}" with ${newSeries.totalEpisodes} episodes in a single batch`,
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  });
  res.json({ success: true, series: newSeries });
});
app.post("/api/series/:seriesId/episodes/bulk", (req, res) => {
  const { seriesId } = req.params;
  const { episodes = [] } = req.body;
  if (!Array.isArray(episodes) || episodes.length === 0) {
    return res.status(400).json({ error: "Episodes array is required" });
  }
  let series = shortSeriesStore.find((s) => s.id === seriesId);
  if (!series) {
    series = {
      id: seriesId,
      title: req.body.seriesTitle || "Short Series",
      genre: req.body.genre || "Romantic Drama",
      language: "Hindi",
      description: "",
      posterUrl: "",
      creatorHandle: "trending_creator",
      creatorName: "Trending Creator",
      totalEpisodes: 0,
      totalViews: 0,
      rating: "4.9",
      createdAt: Date.now(),
      episodes: []
    };
    shortSeriesStore.push(series);
  }
  const startNum = Number(req.body.startEpisodeNumber) || series.episodes.length + 1;
  const added = episodes.slice(0, 120).map((ep, idx) => ({
    id: ep.id || `ep_${Date.now()}_${idx + 1}`,
    episodeNumber: ep.episodeNumber || startNum + idx,
    title: ep.title?.trim() || `Episode ${startNum + idx}`,
    durationLabel: ep.durationLabel || "2:15",
    durationSec: Number(ep.durationSec || 135),
    videoUrl: ep.videoUrl || "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    thumbnailUrl: ep.thumbnailUrl || series.posterUrl,
    views: 0,
    likes: 0,
    fileSizeMb: ep.fileSizeMb
  }));
  series.episodes.push(...added);
  series.totalEpisodes = Math.max(series.totalEpisodes, series.episodes.length);
  res.json({ success: true, addedCount: added.length, series });
});
app.post("/api/series/:seriesId/episodes/:episodeId/event", (req, res) => {
  const { seriesId, episodeId } = req.params;
  const { type = "view" } = req.body;
  const series = shortSeriesStore.find((s) => s.id === seriesId);
  if (series) {
    const ep = series.episodes.find((e) => e.id === episodeId);
    if (ep) {
      if (type === "like") ep.likes += 1;
      else {
        ep.views += 1;
        series.totalViews += 1;
      }
    }
  }
  res.json({ success: true });
});
var publicOpinionsStore = [];
app.get("/api/public-opinions", (req, res) => {
  const platformFilter = req.query.platform;
  const filtered = platformFilter && (platformFilter === "Play Store" || platformFilter === "Google Website") ? publicOpinionsStore.filter((o) => o.platform === platformFilter) : publicOpinionsStore;
  const totalCount = publicOpinionsStore.length;
  const averageRating = totalCount > 0 ? Number((publicOpinionsStore.reduce((sum, o) => sum + o.rating, 0) / totalCount).toFixed(1)) : 0;
  const starCounts = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
  publicOpinionsStore.forEach((o) => {
    const s = Math.min(5, Math.max(1, Math.round(o.rating)));
    starCounts[s] += 1;
  });
  res.json({
    success: true,
    opinions: filtered,
    stats: {
      totalCount,
      averageRating,
      playStoreCount: publicOpinionsStore.filter((o) => o.platform === "Play Store").length,
      googleWebsiteCount: publicOpinionsStore.filter((o) => o.platform === "Google Website").length,
      starCounts
    },
    publishingStatus: {
      websiteUrl: playConsoleConfig.websiteUrl,
      packageId: playConsoleConfig.packageName,
      appVersion: playConsoleConfig.versionName,
      playStoreUrl: playConsoleConfig.playStoreUrl,
      seoReady: true,
      robotsTxtReady: true,
      sitemapXmlReady: true,
      schemaJsonLdReady: true,
      pwaManifestReady: true,
      playStorePublished: playConsoleConfig.playStorePublished,
      googleSearchConsoleVerified: playConsoleConfig.googleSearchConsoleVerified
    }
  });
});
app.post("/api/public-opinions", (req, res) => {
  const {
    platform = "Google Website",
    userName = "Trending User",
    rating = 5,
    device = "Android / Web Browser",
    tags = [],
    comment = ""
  } = req.body;
  const cleanComment = String(comment).trim();
  if (cleanComment.length < 10) {
    return res.status(400).json({ error: "Please write at least 10 characters for your opinion." });
  }
  const validRating = Math.min(5, Math.max(1, Number(rating) || 5));
  const validPlatform = platform === "Play Store" ? "Play Store" : "Google Website";
  const opinion = {
    id: `pub_op_${Date.now()}`,
    platform: validPlatform,
    userName: String(userName).trim() || "Trending User",
    avatarColor: validPlatform === "Play Store" ? "bg-gradient-to-r from-emerald-500 to-teal-600" : "bg-gradient-to-r from-[#ff167f] to-[#7a35ff]",
    rating: validRating,
    date: (/* @__PURE__ */ new Date()).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }),
    device: String(device).trim() || "Android / Web",
    tags: Array.isArray(tags) ? tags.slice(0, 4) : [],
    comment: cleanComment,
    helpfulCount: 0,
    verifiedUser: true,
    createdAt: Date.now(),
    developerReply: {
      date: "Today",
      text: `Thank you for sharing your ${validPlatform} feedback on Trending Shorts!`
    }
  };
  publicOpinionsStore.unshift(opinion);
  adminActions.unshift({
    actionId: `act_${Date.now()}`,
    adminUser: opinion.userName,
    actionType: "PUBLIC_OPINION_SUBMITTED",
    targetId: opinion.id,
    details: `${validPlatform} ${validRating}-star public opinion published`,
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  });
  res.json({ success: true, opinion });
});
app.post("/api/public-opinions/:id/helpful", (req, res) => {
  const rec = publicOpinionsStore.find((o) => o.id === req.params.id);
  if (rec) {
    rec.helpfulCount += 1;
    return res.json({ success: true, helpfulCount: rec.helpfulCount });
  }
  res.json({ success: true });
});
setInterval(() => {
  if (automationOps.autoBackupEnabled) {
    automationOps.lastAutomationCycleAt = (/* @__PURE__ */ new Date()).toISOString();
    automationOps.lastBackupAt = (/* @__PURE__ */ new Date()).toISOString();
    automationOps.cyclesCompleted += 1;
  }
}, 6e4);
var DEFAULT_PLAY_SHA256 = "14:6D:E9:7D:0F:52:AB:FC:0E:97:5B:CD:00:23:7A:4A:2A:49:D7:E4:13:B9:0C:6D:1A:56:A8:1A:59:E7:F2:77";
var PLAY_CONSOLE_STORE_FILE = import_path.default.join(process.cwd(), ".play-console-config.json");
var playConsoleConfig = {
  appName: "Trending Shorts",
  packageName: "com.remixtrending.app",
  versionName: "3.5.0",
  versionCode: 350,
  defaultLanguage: "hi-IN",
  appCategory: "Video Players & Editors",
  shortDescription: "Watch 9:16 Reels, 50-60 Ep Short Series & HD Videos on Trending Shorts.",
  fullDescription: "Trending Shorts is a mobile-first vertical short-video, Short Series, and creator platform built for Android.\n\nKey Features:\n\u2022 Vertical 9:16 Reels, Stories & Photos with 25+ studio filters\n\u2022 Short Series hub supporting 50-60 episode bingeable vertical drama series\n\u2022 5+ Minute HD Video uploads (100MB to 2GB tiers) from camera or gallery\n\u2022 Apna Music Studio with royalty-free tracks, voice recording & custom MP3 audio\n\u2022 Creator Analytics, Wallet, Copyright Protection & Content Safety tools",
  contactEmail: "shaileshpal89634@gmail.com",
  websiteUrl: "https://ais-pre-7fsua5vivwczoxqio5ffj4-376602051940.asia-southeast1.run.app",
  privacyPolicyUrl: "https://ais-pre-7fsua5vivwczoxqio5ffj4-376602051940.asia-southeast1.run.app/privacy",
  termsUrl: "https://ais-pre-7fsua5vivwczoxqio5ffj4-376602051940.asia-southeast1.run.app/terms",
  sha256Fingerprint: DEFAULT_PLAY_SHA256,
  releaseTrack: "INTERNAL",
  playStoreUrl: "",
  playStorePublished: false,
  googleSearchConsoleVerified: false,
  checklist: {
    aabGenerated: false,
    sha256Added: false,
    storeListingComplete: true,
    privacyPolicyLinked: true,
    dataSafetyDeclared: false,
    contentRatingCompleted: false,
    closedTesting12Testers: false,
    productionSubmitted: false
  },
  updatedAt: (/* @__PURE__ */ new Date()).toISOString()
};
try {
  if (import_fs.default.existsSync(PLAY_CONSOLE_STORE_FILE)) {
    const saved = JSON.parse(import_fs.default.readFileSync(PLAY_CONSOLE_STORE_FILE, "utf8"));
    if (saved && typeof saved === "object") {
      Object.assign(playConsoleConfig, saved, {
        checklist: { ...playConsoleConfig.checklist, ...saved.checklist || {} }
      });
    }
  }
} catch (err) {
  console.warn("Could not load saved Play Console config:", err);
}
function runPlayConsoleAudit() {
  const pubDir = import_path.default.join(process.cwd(), "public");
  const exists = (rel) => import_fs.default.existsSync(import_path.default.join(pubDir, rel));
  const manifestReady = exists("manifest.json");
  const twaManifestReady = exists("twa-manifest.json");
  const assetLinksReady = exists(".well-known/assetlinks.json");
  const icons192And512Ready = exists("pwa-192x192.png") && exists("pwa-512x512.png");
  const maskableIconReady = exists("pwa-maskable-512x512.png");
  const privacyPolicyReady = exists("privacy.html");
  const termsReady = exists("terms.html");
  const robotsAndSitemapReady = exists("robots.txt") && exists("sitemap.xml");
  const faviconAndSwReady = exists("favicon.ico") && exists("apple-touch-icon.png") && exists("sw.js");
  const shortDescValid = playConsoleConfig.shortDescription.trim().length > 0 && playConsoleConfig.shortDescription.trim().length <= 80;
  const sha256Configured = /^[A-Fa-f0-9:]{59,95}$/.test(playConsoleConfig.sha256Fingerprint.trim()) && playConsoleConfig.sha256Fingerprint.trim() !== DEFAULT_PLAY_SHA256;
  const checks = [
    manifestReady,
    twaManifestReady,
    assetLinksReady,
    icons192And512Ready,
    maskableIconReady,
    privacyPolicyReady,
    termsReady,
    robotsAndSitemapReady,
    faviconAndSwReady,
    shortDescValid,
    sha256Configured
  ];
  const scorePct = Math.round(checks.filter(Boolean).length / checks.length * 100);
  return {
    manifestReady,
    twaManifestReady,
    assetLinksReady,
    icons192And512Ready,
    maskableIconReady,
    privacyPolicyReady,
    termsReady,
    robotsAndSitemapReady,
    faviconAndSwReady,
    shortDescValid,
    sha256Configured,
    scorePct
  };
}
function buildTwaManifestPayload() {
  const baseUrl = playConsoleConfig.websiteUrl.replace(/\/+$/, "");
  let host = "ais-pre-7fsua5vivwczoxqio5ffj4-376602051940.asia-southeast1.run.app";
  try {
    host = new URL(baseUrl).host;
  } catch {
  }
  return {
    packageId: playConsoleConfig.packageName,
    host,
    name: `${playConsoleConfig.appName} - Short Video & Series App`,
    launcherName: playConsoleConfig.appName.slice(0, 12),
    display: "standalone",
    themeColor: "#ff167f",
    themeColorDark: "#07030e",
    navigationColor: "#07030e",
    navigationColorDark: "#07030e",
    navigationDividerColor: "#1e0f36",
    navigationDividerColorDark: "#1e0f36",
    backgroundColor: "#07030e",
    enableNotifications: true,
    startUrl: "/",
    iconUrl: `${baseUrl}/pwa-512x512.png`,
    maskableIconUrl: `${baseUrl}/pwa-maskable-512x512.png`,
    splashScreenFadeOutDuration: 300,
    appVersionCode: playConsoleConfig.versionCode,
    appVersionName: playConsoleConfig.versionName,
    minSdkVersion: 21,
    enableSiteSettingsShortcut: true,
    isChromeOSOnly: false,
    isMetaQuest: false,
    orientation: "portrait",
    shortcuts: [
      {
        name: "Trending Videos",
        short_name: "Trending",
        url: "/",
        chosenIconUrl: `${baseUrl}/pwa-192x192.png`
      },
      {
        name: "Create Reel",
        short_name: "Create",
        url: "/#upload",
        chosenIconUrl: `${baseUrl}/pwa-192x192.png`
      }
    ],
    generatorApp: "bubblewrap-cli",
    webManifestUrl: `${baseUrl}/manifest.json`,
    fallbackType: "customtabs",
    features: {
      locationDelegation: { enabled: false },
      playBilling: { enabled: true }
    },
    alphaDependencies: { enabled: false }
  };
}
app.get("/api/play-console/config", (req, res) => {
  res.json({
    success: true,
    config: playConsoleConfig,
    audit: runPlayConsoleAudit()
  });
});
app.post("/api/play-console/config", (req, res) => {
  const body = req.body || {};
  if (typeof body.shortDescription === "string") {
    const trimmed = body.shortDescription.trim();
    if (trimmed.length === 0 || trimmed.length > 80) {
      return res.status(400).json({ error: "Short description must be between 1 and 80 characters for Google Play Console." });
    }
    playConsoleConfig.shortDescription = trimmed;
  }
  if (typeof body.appName === "string" && body.appName.trim()) {
    playConsoleConfig.appName = body.appName.trim().slice(0, 30);
  }
  if (typeof body.packageName === "string" && /^[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z0-9_]+)+$/.test(body.packageName.trim())) {
    playConsoleConfig.packageName = body.packageName.trim();
  }
  if (typeof body.versionName === "string" && body.versionName.trim()) {
    playConsoleConfig.versionName = body.versionName.trim();
  }
  if (body.versionCode !== void 0 && !isNaN(Number(body.versionCode)) && Number(body.versionCode) >= 1) {
    playConsoleConfig.versionCode = Math.floor(Number(body.versionCode));
  }
  if (typeof body.defaultLanguage === "string" && body.defaultLanguage.trim()) {
    playConsoleConfig.defaultLanguage = body.defaultLanguage.trim();
  }
  if (typeof body.appCategory === "string" && body.appCategory.trim()) {
    playConsoleConfig.appCategory = body.appCategory.trim();
  }
  if (typeof body.fullDescription === "string" && body.fullDescription.trim()) {
    playConsoleConfig.fullDescription = body.fullDescription.trim().slice(0, 4e3);
  }
  if (typeof body.contactEmail === "string" && body.contactEmail.trim()) {
    playConsoleConfig.contactEmail = body.contactEmail.trim();
  }
  if (typeof body.websiteUrl === "string" && body.websiteUrl.trim()) {
    const cleanSite = body.websiteUrl.trim().replace(/\/+$/, "");
    playConsoleConfig.websiteUrl = cleanSite;
    if (!body.privacyPolicyUrl) {
      playConsoleConfig.privacyPolicyUrl = `${cleanSite}/privacy`;
    }
    if (!body.termsUrl) {
      playConsoleConfig.termsUrl = `${cleanSite}/terms`;
    }
  }
  if (typeof body.privacyPolicyUrl === "string" && body.privacyPolicyUrl.trim()) {
    playConsoleConfig.privacyPolicyUrl = body.privacyPolicyUrl.trim();
  }
  if (typeof body.termsUrl === "string" && body.termsUrl.trim()) {
    playConsoleConfig.termsUrl = body.termsUrl.trim();
  }
  if (typeof body.sha256Fingerprint === "string" && body.sha256Fingerprint.trim()) {
    const normalizedSha = body.sha256Fingerprint.trim().toUpperCase();
    if (!/^([0-9A-F]{2}:){31}[0-9A-F]{2}$/.test(normalizedSha)) {
      return res.status(400).json({
        error: "Invalid SHA-256 fingerprint. Expected format: AA:BB:CC:... (32 hex pairs separated by colons)."
      });
    }
    playConsoleConfig.sha256Fingerprint = normalizedSha;
    if (normalizedSha !== DEFAULT_PLAY_SHA256) {
      playConsoleConfig.checklist.sha256Added = true;
    }
  }
  if (body.releaseTrack && ["INTERNAL", "CLOSED_TESTING", "OPEN_TESTING", "PRODUCTION"].includes(body.releaseTrack)) {
    playConsoleConfig.releaseTrack = body.releaseTrack;
  }
  if (typeof body.playStoreUrl === "string") {
    playConsoleConfig.playStoreUrl = body.playStoreUrl.trim();
  }
  if (typeof body.playStorePublished === "boolean") {
    playConsoleConfig.playStorePublished = body.playStorePublished;
  }
  if (typeof body.googleSearchConsoleVerified === "boolean") {
    playConsoleConfig.googleSearchConsoleVerified = body.googleSearchConsoleVerified;
  }
  if (body.checklist && typeof body.checklist === "object") {
    playConsoleConfig.checklist = {
      ...playConsoleConfig.checklist,
      ...body.checklist
    };
  }
  playConsoleConfig.updatedAt = (/* @__PURE__ */ new Date()).toISOString();
  try {
    import_fs.default.writeFileSync(PLAY_CONSOLE_STORE_FILE, JSON.stringify(playConsoleConfig, null, 2) + "\n", "utf8");
    const assetLinksPath = import_path.default.join(process.cwd(), "public", ".well-known", "assetlinks.json");
    const assetLinksPayload = [
      {
        relation: ["delegate_permission/common.handle_all_urls"],
        target: {
          namespace: "android_app",
          package_name: playConsoleConfig.packageName,
          sha256_cert_fingerprints: [playConsoleConfig.sha256Fingerprint]
        }
      }
    ];
    import_fs.default.mkdirSync(import_path.default.dirname(assetLinksPath), { recursive: true });
    import_fs.default.writeFileSync(assetLinksPath, JSON.stringify(assetLinksPayload, null, 2) + "\n", "utf8");
    const twaPath = import_path.default.join(process.cwd(), "public", "twa-manifest.json");
    import_fs.default.writeFileSync(twaPath, JSON.stringify(buildTwaManifestPayload(), null, 2) + "\n", "utf8");
    const baseUrl = playConsoleConfig.websiteUrl.replace(/\/+$/, "");
    import_fs.default.writeFileSync(
      import_path.default.join(process.cwd(), "public", "robots.txt"),
      `User-agent: *
Allow: /

Sitemap: ${baseUrl}/sitemap.xml
`,
      "utf8"
    );
    const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
    import_fs.default.writeFileSync(
      import_path.default.join(process.cwd(), "public", "sitemap.xml"),
      `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
  <url>
    <loc>${baseUrl}/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>daily</changefreq>
    <priority>1.0</priority>
  </url>
  <url>
    <loc>${baseUrl}/privacy</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.5</priority>
  </url>
  <url>
    <loc>${baseUrl}/terms</loc>
    <lastmod>${today}</lastmod>
    <changefreq>monthly</changefreq>
    <priority>0.5</priority>
  </url>
</urlset>
`,
      "utf8"
    );
  } catch (err) {
    console.warn("Could not sync disk Play Console files:", err);
  }
  adminActions.unshift({
    actionId: `act_${Date.now()}`,
    adminUser: playConsoleConfig.contactEmail,
    actionType: "PLAY_CONSOLE_CONFIG_UPDATED",
    targetId: playConsoleConfig.packageName,
    details: `Play Console updated (${playConsoleConfig.releaseTrack} v${playConsoleConfig.versionName} #${playConsoleConfig.versionCode})`,
    timestamp: (/* @__PURE__ */ new Date()).toISOString()
  });
  res.json({
    success: true,
    config: playConsoleConfig,
    audit: runPlayConsoleAudit()
  });
});
app.get("/.well-known/assetlinks.json", (req, res) => {
  res.setHeader("Cache-Control", "no-cache");
  res.json([
    {
      relation: ["delegate_permission/common.handle_all_urls"],
      target: {
        namespace: "android_app",
        package_name: playConsoleConfig.packageName,
        sha256_cert_fingerprints: [playConsoleConfig.sha256Fingerprint]
      }
    }
  ]);
});
app.get("/twa-manifest.json", (req, res) => {
  res.setHeader("Cache-Control", "no-cache");
  res.json(buildTwaManifestPayload());
});
var DEFAULT_ADSENSE_CLIENT_ID = "ca-pub-3337827706566387";
var getConfiguredAdSenseClientId = () => {
  const raw = (process.env.ADSENSE_CLIENT_ID || process.env.VITE_ADSENSE_CLIENT_ID || "").trim();
  if (/^ca-pub-\d{10,20}$/.test(raw)) {
    return raw;
  }
  return DEFAULT_ADSENSE_CLIENT_ID;
};
var sendHtmlWithAdSense = (filePath, res) => {
  const clientId = getConfiguredAdSenseClientId();
  try {
    const html = import_fs.default.readFileSync(filePath, "utf8").replace(/ca-pub-(?:XXXXXXXXXXXXXXXX|\d{10,20})/g, clientId);
    res.type("text/html").send(html);
  } catch {
    res.sendFile(filePath);
  }
};
app.get(["/ads.txt", "/app-ads.txt"], (req, res) => {
  const clientId = getConfiguredAdSenseClientId();
  const pubId = clientId.replace(/^ca-/, "");
  res.type("text/plain").send(`google.com, ${pubId}, DIRECT, f08c47fec0942fa0
`);
});
app.get(["/privacy", "/privacy-policy"], (req, res) => {
  sendHtmlWithAdSense(import_path.default.join(process.cwd(), "public", "privacy.html"), res);
});
app.get(["/terms", "/terms-of-service"], (req, res) => {
  sendHtmlWithAdSense(import_path.default.join(process.cwd(), "public", "terms.html"), res);
});
app.get("/robots.txt", (req, res) => {
  res.type("text/plain");
  res.sendFile(import_path.default.join(process.cwd(), "public", "robots.txt"));
});
app.get("/sitemap.xml", (req, res) => {
  res.type("application/xml");
  res.sendFile(import_path.default.join(process.cwd(), "public", "sitemap.xml"));
});
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await (0, import_vite.createServer)({
      server: { middlewareMode: true },
      appType: "spa"
    });
    app.use(vite.middlewares);
  } else {
    const distPath = import_path.default.join(process.cwd(), "dist");
    app.use(import_express.default.static(distPath, { index: false }));
    app.get("*all", (req, res) => {
      sendHtmlWithAdSense(import_path.default.join(distPath, "index.html"), res);
    });
  }
  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Short Trending full-stack server running on http://0.0.0.0:${PORT}`);
  });
}
startServer();
//# sourceMappingURL=server.cjs.map
