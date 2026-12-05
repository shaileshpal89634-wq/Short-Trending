export type ActivityType = 'VIEW' | 'LIKE' | 'COMMENT' | 'SHARE' | 'WITHDRAWAL' | 'REVERSAL' | 'ADMIN_ADJUSTMENT';
export type TransactionStatus = 'CONFIRMED' | 'PENDING' | 'PENDING_REVIEW' | 'REVERSED' | 'COMPLETED';
export type WithdrawalStatus = 'PENDING' | 'PROCESSING' | 'PAID' | 'FAILED' | 'REJECTED';

export interface RewardSettings {
  viewsUnit: number; // default: 1000
  viewsCoins: number; // default: 100
  likesUnit: number; // default: 100
  likesCoins: number; // default: 50
  commentsUnit: number; // default: 10
  commentsCoins: number; // default: 50
  sharesUnit: number; // default: 10
  sharesCoins: number; // default: 100
  coinsPerRupee: number; // default: 10 (10 Coins = ₹1)
  minWithdrawalCoins: number; // default: 5000 (₹500)
  maxWithdrawalCoins?: number; // default: 100000000 (₹1 Crore / ₹1,00,00,000)
  updatedAt: string;
}

export interface CreatorWallet {
  walletId: string;
  creatorId: string;
  creatorName: string;
  creatorHandle: string;
  availableCoins: number;
  availableInr: number;
  pendingCoins: number;
  pendingInr: number;
  todayCoins: number;
  todayInr: number;
  thisWeekCoins: number;
  thisWeekInr: number;
  thisMonthCoins: number;
  thisMonthInr: number;
  lifetimeCoins: number;
  lifetimeInr: number;
  totalWithdrawnCoins: number;
  totalWithdrawnInr: number;
  totalViews: number;
  totalLikes: number;
  totalComments: number;
  totalShares: number;
  earningsSuspended?: boolean;
  isMonetized?: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface WalletTransaction {
  transactionId: string;
  creatorId: string;
  videoId?: string | number;
  videoTitle?: string;
  activityType: ActivityType;
  validActivityCount: number;
  coinsEarned: number; // can be negative for withdrawal or reversal
  rupeeValue: number;
  rewardRate: string;
  status: TransactionStatus;
  notes?: string;
  createdAt: string; // ISO string
  formattedDate?: string;
  formattedTime?: string;
}

export interface WithdrawalRecord {
  withdrawalId: string;
  creatorId: string;
  creatorName: string;
  creatorHandle: string;
  coins: number;
  amountInr: number;
  method: 'UPI' | 'Bank Account';
  payTo: string; // UPI ID or Account Number
  bankDetails?: {
    accountHolderName?: string;
    accountNumber?: string;
    ifscCode?: string;
    bankName?: string;
  };
  status: WithdrawalStatus;
  rejectionReason?: string;
  referenceId?: string;
  createdAt: string;
  processedAt?: string;
}

export interface FraudEvent {
  eventId: string;
  creatorId: string;
  creatorHandle: string;
  videoId?: string | number;
  activityType: ActivityType;
  suspiciousCount: number;
  reason: string;
  severity: 'LOW' | 'MEDIUM' | 'HIGH';
  status: 'PENDING_REVIEW' | 'RESOLVED_VALID' | 'RESOLVED_FRAUD_REVERSED';
  createdAt: string;
}

export interface AdminActionLog {
  actionId: string;
  adminUser: string;
  actionType: string;
  targetId: string;
  details: string;
  timestamp: string;
}

export interface VideoEarningsSummary {
  videoId: string | number;
  title: string;
  views: number;
  validViews: number;
  likes: number;
  validLikes: number;
  comments: number;
  validComments: number;
  shares: number;
  validShares: number;
  estimatedCoins: number;
  estimatedInr: number;
  breakdown: {
    viewsCoins: number;
    likesCoins: number;
    commentsCoins: number;
    sharesCoins: number;
  };
}

export interface AdminDashboardMetrics {
  totalCreators: number;
  totalVideos: number;
  totalViews: number;
  totalLikes: number;
  totalComments: number;
  totalShares: number;
  totalCoinsEarned: number;
  totalInrEarned: number;
  totalPendingCoins: number;
  totalPendingPayoutsInr: number;
  totalWithdrawalsCount: number;
  paidWithdrawalsCount: number;
  pendingWithdrawalsCount: number;
}
