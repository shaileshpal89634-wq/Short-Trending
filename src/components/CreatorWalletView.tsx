import React, { useState, useEffect } from 'react';
import {
  Wallet,
  ArrowUpRight,
  TrendingUp,
  Eye,
  Heart,
  MessageCircle,
  Share2,
  Clock,
  ShieldCheck,
  Calendar,
  Sparkles,
  ChevronRight,
  RefreshCw,
  SlidersHorizontal,
  Info,
  CheckCircle2,
  AlertTriangle,
  Film,
  Calculator,
  Percent,
  Music2,
  Mic,
  X,
  Check,
  BarChart3,
  Activity,
  PlayCircle,
  FileCheck,
} from 'lucide-react';
import { CreatorWallet, WalletTransaction, RewardSettings, VideoEarningsSummary } from '../types/wallet';
import { PostItem, CreatorAnalyticsData, MusicRightsTrack } from '../types';
import { WalletApiService } from '../services/walletApi';
import { WithdrawModal } from './WithdrawModal';

interface CreatorWalletViewProps {
  creatorId: string;
  creatorVideos: PostItem[];
  onOpenAdminPanel?: () => void;
  onToast: (msg: string, type?: 'success' | 'error' | 'info' | 'coin') => void;
  onOpenCreateWithShield?: () => void;
}

export const CreatorWalletView: React.FC<CreatorWalletViewProps> = ({
  creatorId,
  creatorVideos,
  onOpenAdminPanel,
  onToast,
  onOpenCreateWithShield,
}) => {
  const [wallet, setWallet] = useState<CreatorWallet | null>(null);
  const [transactions, setTransactions] = useState<WalletTransaction[]>([]);
  const [settings, setSettings] = useState<RewardSettings | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [withdrawModalOpen, setWithdrawModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'overview' | 'calculator' | 'analytics' | 'history' | 'videos'>('overview');

  // Calculator Interactive State
  const [calcViews, setCalcViews] = useState<number>(10000);
  const [calcAudioType, setCalcAudioType] = useState<'original' | 'copyright'>('original');
  const [calcLikes, setCalcLikes] = useState<number>(1000);
  const [calcShares, setCalcShares] = useState<number>(100);
  const [showSplitPolicyModal, setShowSplitPolicyModal] = useState<boolean>(false);

  // Analytics & Music Rights State
  const [analytics, setAnalytics] = useState<CreatorAnalyticsData | null>(null);
  const [musicCatalog, setMusicCatalog] = useState<MusicRightsTrack[]>([]);
  const [showDisputeModal, setShowDisputeModal] = useState<boolean>(false);
  const [disputeVideoId, setDisputeVideoId] = useState<string | number>('');
  const [disputeVideoTitle, setDisputeVideoTitle] = useState<string>('');
  const [disputeClaimant, setDisputeClaimant] = useState<string>('Music Rights Content-ID');
  const [disputeReason, setDisputeReason] = useState<string>('Audio match claimed on remix');
  const [disputeCounterNotice, setDisputeCounterNotice] = useState<string>(
    'Transformative creative short remix certified under Section 52 (Indian Copyright Act) Fair-Use exemption.'
  );

  // Load real-time wallet data
  const loadData = async () => {
    setIsRefreshing(true);
    try {
      const [w, txs, s, a, mc] = await Promise.all([
        WalletApiService.getWallet(creatorId),
        WalletApiService.getTransactions(creatorId),
        WalletApiService.getRewardSettings(),
        WalletApiService.getCreatorAnalytics(creatorId),
        WalletApiService.getMusicRightsCatalog(),
      ]);
      setWallet(w);
      setTransactions(txs);
      setSettings(s);
      if (a) setAnalytics(a);
      if (mc) setMusicCatalog(mc);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
    // Auto polling for real-time wallet updates every 8 seconds
    const interval = setInterval(() => {
      WalletApiService.getWallet(creatorId).then((w) => {
        setWallet(w);
      });
      WalletApiService.getTransactions(creatorId).then((txs) => {
        setTransactions(txs);
      });
    }, 8000);
    return () => clearInterval(interval);
  }, [creatorId]);

  const handleWithdrawSubmit = async (data: {
    coins: number;
    method: 'UPI' | 'Bank Account';
    payTo: string;
    bankDetails?: any;
  }) => {
    const res = await WalletApiService.requestWithdrawal(creatorId, data);
    if (res.success && res.wallet) {
      setWallet(res.wallet);
      loadData();
    }
    return res;
  };

  const handleDisputeSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await WalletApiService.fileCopyrightDispute({
      videoId: disputeVideoId || 1,
      videoTitle: disputeVideoTitle || 'Short Trending Reel',
      creatorId,
      claimant: disputeClaimant,
      reason: disputeReason,
      counterNoticeText: disputeCounterNotice,
    });
    if (res.success) {
      onToast('Copyright dispute & Section 52 Fair-Use counter-notice submitted! ⚖️', 'success');
      setShowDisputeModal(false);
    } else {
      onToast(res.message || 'Submission failed', 'error');
    }
  };

  if (isLoading || !wallet) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8 text-center min-h-[450px]">
        <div className="w-12 h-12 border-4 border-[#ff167f]/30 border-t-[#ff167f] rounded-full animate-spin mb-3" />
        <p className="text-white/70 text-sm font-bold">Loading Creator Wallet...</p>
        <p className="text-xs text-white/40 mt-1">Fetching real-time balances & ledger</p>
      </div>
    );
  }

  const currentSettings: RewardSettings = settings || {
    viewsUnit: 1000,
    viewsCoins: 1000,
    likesUnit: 100,
    likesCoins: 100,
    commentsUnit: 10,
    commentsCoins: 50,
    sharesUnit: 10,
    sharesCoins: 100,
    coinsPerRupee: 10,
    minWithdrawalCoins: 5000, // ₹500
    maxWithdrawalCoins: 100000000, // ₹1,00,00,000 (1 Crore)
    updatedAt: '',
  };

  return (
    <div className="w-full flex flex-col space-y-4 pb-12 animate-in fade-in duration-200">
      {/* Top Header Card */}
      <div className="p-4 rounded-3xl bg-gradient-to-br from-[#230f3d] via-[#160a28] to-[#0d0517] border border-white/10 shadow-2xl relative overflow-hidden">
        {/* Decorative background glow */}
        <div className="absolute -top-16 -right-16 w-48 h-48 bg-[#ff167f]/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-48 h-48 bg-[#7a35ff]/20 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-center justify-between relative z-10 mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#ff167f] to-[#7a35ff] flex items-center justify-center text-white shadow-lg shadow-pink-500/25">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-lg font-black text-white tracking-wide">CREATOR WALLET</h1>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[10px] font-black">
                  LIVE
                </span>
              </div>
              <p className="text-[11px] text-white/50 font-medium">Automatic Creator Monetization Ledger</p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setShowSplitPolicyModal(true)}
              className="px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-pink-500/20 to-purple-500/20 hover:from-pink-500/30 hover:to-purple-500/30 text-pink-200 border border-pink-500/40 text-[11px] font-black flex items-center gap-1 transition-all active:scale-95 cursor-pointer shadow-sm"
              title="50-50 Revenue Share Policy"
            >
              <Percent className="w-3.5 h-3.5 text-pink-400" />
              <span>50/50 Model</span>
            </button>
            <button
              onClick={loadData}
              disabled={isRefreshing}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 hover:text-white border border-white/10 transition-all active:scale-95 cursor-pointer"
              title="Refresh Wallet"
            >
              <RefreshCw className={`w-4 h-4 ${isRefreshing ? 'animate-spin text-pink-400' : ''}`} />
            </button>
            {onOpenAdminPanel && (
              <button
                onClick={onOpenAdminPanel}
                className="px-2.5 py-1.5 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 text-purple-200 border border-purple-500/40 text-[11px] font-bold flex items-center gap-1 transition-all active:scale-95 cursor-pointer"
                title="Admin Settings"
              >
                <SlidersHorizontal className="w-3.5 h-3.5" />
                <span>Admin</span>
              </button>
            )}
          </div>
        </div>

        {/* Currency Rule Reminder Pill */}
        <div className="mb-4 py-1 px-3 rounded-xl bg-black/40 border border-white/10 flex items-center justify-between text-[11px] font-semibold text-white/80">
          <span>Currency Rule: 10 Coins = ₹1</span>
          <span className="text-pink-300 font-bold">100c = ₹10 • 1,000c = ₹100</span>
        </div>

        {/* Primary Balances Display (Available vs Pending vs Lifetime) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 relative z-10 mb-4">
          {/* Available */}
          <div className="p-3.5 rounded-2xl bg-black/40 border border-amber-500/30 shadow-inner">
            <div className="text-[10px] font-extrabold text-white/60 uppercase tracking-wider mb-1">
              Available Balance
            </div>
            <div className="text-xl font-black text-amber-300 leading-tight">
              {wallet.availableCoins.toLocaleString()} Coins
            </div>
            <div className="text-sm font-black text-emerald-400 mt-0.5">
              ₹{wallet.availableInr.toFixed(2)}
            </div>
          </div>

          {/* Pending */}
          <div className="p-3.5 rounded-2xl bg-black/40 border border-purple-500/30 shadow-inner">
            <div className="text-[10px] font-extrabold text-white/60 uppercase tracking-wider mb-1">
              Pending
            </div>
            <div className="text-xl font-black text-purple-300 leading-tight">
              {wallet.pendingCoins.toLocaleString()} Coins
            </div>
            <div className="text-sm font-black text-purple-300/80 mt-0.5">
              ₹{wallet.pendingInr.toFixed(2)}
            </div>
          </div>

          {/* Lifetime */}
          <div className="col-span-2 sm:col-span-1 p-3.5 rounded-2xl bg-black/40 border border-white/10 shadow-inner flex flex-row sm:flex-col justify-between items-center sm:items-start">
            <div>
              <div className="text-[10px] font-extrabold text-white/60 uppercase tracking-wider mb-1">
                Lifetime Earnings
              </div>
              <div className="text-lg sm:text-xl font-black text-white leading-tight">
                {wallet.lifetimeCoins.toLocaleString()} Coins
              </div>
              <div className="text-sm font-black text-white/70 mt-0.5">
                ₹{wallet.lifetimeInr.toFixed(2)}
              </div>
            </div>
            <div className="text-right sm:text-left sm:mt-2">
              <span className="text-[10px] text-white/40 block">Total Withdrawn:</span>
              <span className="text-xs font-bold text-white/80">₹{wallet.totalWithdrawnInr.toFixed(2)}</span>
            </div>
          </div>
        </div>

        {/* Prominent [ WITHDRAW ] Button */}
        <button
          onClick={() => setWithdrawModalOpen(true)}
          disabled={wallet.availableCoins < (currentSettings.minWithdrawalCoins || 5000)}
          className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#ff167f] via-[#c026d3] to-[#7a35ff] hover:brightness-110 active:scale-[0.99] text-white font-black text-sm tracking-wide shadow-xl shadow-pink-500/25 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ArrowUpRight className="w-5 h-5 stroke-[2.5]" />
          <span>WITHDRAW (पैसे निकालें)</span>
          <span className="px-2 py-0.5 rounded-md bg-black/30 text-xs font-bold text-pink-200">
            ₹{(currentSettings.minWithdrawalCoins / currentSettings.coinsPerRupee).toFixed(0)} से ₹1 करोड़
          </span>
        </button>

        {/* Time-Based Earnings Grid: Today's, This Week's, This Month's */}
        <div className="grid grid-cols-3 gap-2 mt-4 pt-3 border-t border-white/10 text-center">
          <div className="p-2 rounded-xl bg-white/5">
            <span className="text-[10px] font-bold text-white/50 block">Today's Earnings</span>
            <span className="text-xs font-black text-amber-300 block mt-0.5">
              {wallet.todayCoins.toLocaleString()} Coins
            </span>
            <span className="text-[11px] font-extrabold text-emerald-400">
              ₹{wallet.todayInr.toFixed(2)}
            </span>
          </div>

          <div className="p-2 rounded-xl bg-white/5">
            <span className="text-[10px] font-bold text-white/50 block">This Week</span>
            <span className="text-xs font-black text-white/90 block mt-0.5">
              {wallet.thisWeekCoins.toLocaleString()} Coins
            </span>
            <span className="text-[11px] font-extrabold text-emerald-400">
              ₹{wallet.thisWeekInr.toFixed(2)}
            </span>
          </div>

          <div className="p-2 rounded-xl bg-white/5">
            <span className="text-[10px] font-bold text-white/50 block">This Month</span>
            <span className="text-xs font-black text-white/90 block mt-0.5">
              {wallet.thisMonthCoins.toLocaleString()} Coins
            </span>
            <span className="text-[11px] font-extrabold text-emerald-400">
              ₹{wallet.thisMonthInr.toFixed(2)}
            </span>
          </div>
        </div>
      </div>

      {/* Engagement Statistics Row (Views, Likes, Comments, Shares) */}
      <div className="space-y-2">
        <h3 className="text-xs font-extrabold text-white/70 uppercase tracking-wider px-1">
          Engagement Statistics & Automatic Reward Rates
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {/* Views */}
          <div className="p-3 rounded-2xl bg-[#140b24] border border-white/10">
            <div className="flex items-center justify-between text-blue-400 mb-1">
              <Eye className="w-4 h-4" />
              <span className="text-[9px] font-black text-blue-300 px-1.5 py-0.5 rounded bg-blue-500/10">
                1k = 100c (₹1)
              </span>
            </div>
            <div className="text-base font-black text-white">
              {wallet.totalViews.toLocaleString()}
            </div>
            <div className="text-[10px] font-bold text-white/50">Total Views</div>
          </div>

          {/* Likes */}
          <div className="p-3 rounded-2xl bg-[#140b24] border border-white/10">
            <div className="flex items-center justify-between text-[#ff167f] mb-1">
              <Heart className="w-4 h-4" />
              <span className="text-[9px] font-black text-pink-300 px-1.5 py-0.5 rounded bg-pink-500/10">
                100 = 50c (₹0.50)
              </span>
            </div>
            <div className="text-base font-black text-white">
              {wallet.totalLikes.toLocaleString()}
            </div>
            <div className="text-[10px] font-bold text-white/50">Total Likes</div>
          </div>

          {/* Comments */}
          <div className="p-3 rounded-2xl bg-[#140b24] border border-white/10">
            <div className="flex items-center justify-between text-cyan-400 mb-1">
              <MessageCircle className="w-4 h-4" />
              <span className="text-[9px] font-black text-cyan-300 px-1.5 py-0.5 rounded bg-cyan-500/10">
                10 = 50c (₹0.50)
              </span>
            </div>
            <div className="text-base font-black text-white">
              {wallet.totalComments.toLocaleString()}
            </div>
            <div className="text-[10px] font-bold text-white/50">Total Comments</div>
          </div>

          {/* Shares */}
          <div className="p-3 rounded-2xl bg-[#140b24] border border-white/10">
            <div className="flex items-center justify-between text-emerald-400 mb-1">
              <Share2 className="w-4 h-4" />
              <span className="text-[9px] font-black text-emerald-300 px-1.5 py-0.5 rounded bg-emerald-500/10">
                10 = 100c (₹1)
              </span>
            </div>
            <div className="text-base font-black text-white">
              {wallet.totalShares.toLocaleString()}
            </div>
            <div className="text-[10px] font-bold text-white/50">Total Shares</div>
          </div>
        </div>
      </div>

      {/* Tabs Switcher: Overview, Calculator, Analytics, History, Video Earnings */}
      <div className="grid grid-cols-5 rounded-2xl bg-black/40 border border-white/10 p-1 gap-1">
        <button
          onClick={() => setActiveTab('overview')}
          className={`py-2 rounded-xl text-[10px] sm:text-xs font-extrabold transition-all cursor-pointer text-center ${
            activeTab === 'overview'
              ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white shadow-md'
              : 'text-white/60 hover:text-white'
          }`}
        >
          Overview
        </button>
        <button
          onClick={() => setActiveTab('calculator')}
          className={`py-2 rounded-xl text-[10px] sm:text-xs font-extrabold transition-all cursor-pointer text-center flex items-center justify-center gap-0.5 ${
            activeTab === 'calculator'
              ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white shadow-md'
              : 'text-white/60 hover:text-white'
          }`}
        >
          <Calculator className="w-3 h-3 text-amber-300" />
          <span>कैलकुलेटर</span>
        </button>
        <button
          onClick={() => setActiveTab('analytics')}
          className={`py-2 rounded-xl text-[10px] sm:text-xs font-extrabold transition-all cursor-pointer text-center flex items-center justify-center gap-0.5 ${
            activeTab === 'analytics'
              ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white shadow-md'
              : 'text-white/60 hover:text-white'
          }`}
        >
          <BarChart3 className="w-3 h-3 text-cyan-300" />
          <span>Analytics</span>
        </button>
        <button
          onClick={() => setActiveTab('history')}
          className={`py-2 rounded-xl text-[10px] sm:text-xs font-extrabold transition-all cursor-pointer text-center ${
            activeTab === 'history'
              ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white shadow-md'
              : 'text-white/60 hover:text-white'
          }`}
        >
          Ledger ({transactions.length})
        </button>
        <button
          onClick={() => setActiveTab('videos')}
          className={`py-2 rounded-xl text-[10px] sm:text-xs font-extrabold transition-all cursor-pointer text-center ${
            activeTab === 'videos'
              ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white shadow-md'
              : 'text-white/60 hover:text-white'
          }`}
        >
          Videos ({creatorVideos.length})
        </button>
      </div>

      {/* TAB 1: OVERVIEW & 50-50 REVENUE MODEL */}
      {activeTab === 'overview' && (
        <div className="space-y-3">
          {/* 50-50 Revenue Split Policy Card */}
          <div className="p-4 rounded-2xl bg-gradient-to-br from-[#1b0c36] via-[#120824] to-[#0a1a14] border border-pink-500/30 space-y-3 shadow-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#ff167f] to-[#7a35ff] flex items-center justify-center text-white shadow">
                  <Percent className="w-4 h-4" />
                </div>
                <div>
                  <h4 className="text-xs font-black text-white flex items-center gap-1.5">
                    <span>50% - 50% रेवेन्यू शेयरिंग सिस्टम</span>
                    <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30">
                      Clean Paisa
                    </span>
                  </h4>
                  <p className="text-[10px] text-white/50">प्रति 1,000 व्यूज ₹1.00 का सटीक विभाजन</p>
                </div>
              </div>
              <button
                onClick={() => setShowSplitPolicyModal(true)}
                className="text-[10px] text-pink-300 font-bold hover:underline flex items-center gap-0.5 cursor-pointer"
              >
                विस्तार से देखें &gt;
              </button>
            </div>

            {/* Matrix Table */}
            <div className="overflow-x-auto rounded-xl border border-white/10 bg-black/40">
              <table className="w-full text-left text-[11px]">
                <thead>
                  <tr className="border-b border-white/10 bg-white/5 text-white/60 font-semibold text-[10px]">
                    <th className="py-2 px-2.5">Views (व्यूज)</th>
                    <th className="py-2 px-2">कुल बजट</th>
                    <th className="py-2 px-2 text-emerald-300">ओरिजिनल ऑडियो (100%)</th>
                    <th className="py-2 px-2 text-pink-300">कॉपीराइट म्यूजिक (50%)</th>
                    <th className="py-2 px-2 text-amber-300">म्यूजिक ओनर (50%)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-white/90">
                  <tr className="hover:bg-white/5 transition-colors">
                    <td className="py-2 px-2.5 font-bold">1,000</td>
                    <td className="py-2 px-2 text-white/60">₹1.00</td>
                    <td className="py-2 px-2 font-black text-emerald-400">₹1.00 (पूरा पैसा)</td>
                    <td className="py-2 px-2 font-bold text-pink-300">₹0.50 (50%)</td>
                    <td className="py-2 px-2 text-amber-300/80">₹0.50</td>
                  </tr>
                  <tr className="hover:bg-white/5 transition-colors">
                    <td className="py-2 px-2.5 font-bold">10,000</td>
                    <td className="py-2 px-2 text-white/60">₹10.00</td>
                    <td className="py-2 px-2 font-black text-emerald-400">₹10.00</td>
                    <td className="py-2 px-2 font-bold text-pink-300">₹5.00</td>
                    <td className="py-2 px-2 text-amber-300/80">₹5.00</td>
                  </tr>
                  <tr className="hover:bg-white/5 transition-colors">
                    <td className="py-2 px-2.5 font-bold">1,00,000 (1 लाख)</td>
                    <td className="py-2 px-2 text-white/60">₹100.00</td>
                    <td className="py-2 px-2 font-black text-emerald-400">₹100.00</td>
                    <td className="py-2 px-2 font-bold text-pink-300">₹50.00</td>
                    <td className="py-2 px-2 text-amber-300/80">₹50.00</td>
                  </tr>
                  <tr className="hover:bg-white/5 transition-colors">
                    <td className="py-2 px-2.5 font-bold">10,00,000 (10 लाख/1M)</td>
                    <td className="py-2 px-2 text-white/60">₹1,000.00</td>
                    <td className="py-2 px-2 font-black text-emerald-400">₹1,000.00</td>
                    <td className="py-2 px-2 font-bold text-pink-300">₹500.00</td>
                    <td className="py-2 px-2 text-amber-300/80">₹500.00</td>
                  </tr>
                  <tr className="hover:bg-white/5 transition-colors bg-white/5">
                    <td className="py-2 px-2.5 font-black text-amber-300">1,00,00,000 (1 करोड़)</td>
                    <td className="py-2 px-2 text-white/80 font-bold">₹10,000.00</td>
                    <td className="py-2 px-2 font-black text-emerald-400">₹10,000.00</td>
                    <td className="py-2 px-2 font-black text-pink-300">₹5,000.00</td>
                    <td className="py-2 px-2 text-amber-300 font-bold">₹5,000.00</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Anti-Copyright Shield Highlight */}
            <div className="p-3 rounded-xl bg-emerald-950/60 border border-emerald-500/30 flex items-start gap-2.5">
              <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div className="text-[11px] leading-relaxed text-zinc-200">
                <span className="font-bold text-emerald-300 block mb-0.5">
                  🛡️ 100% क्लीन पैसा कैसे प्राप्त करें?
                </span>
                <span>
                  जब आप रील या वीडियो बनाते समय <strong className="text-white">एंटी-कॉपीराइट शील्ड</strong> ऑन रखते हैं या <strong className="text-white">ApnaMusic (रॉयल्टी-फ्री)</strong> चुनते हैं, तो Content-ID बॉट से क्लेम ब्लॉक हो जाता है। आपका वीडियो 100% मोनेटाइज रहता है और पूरी कमाई (₹1/1k views) सीधे आपके वॉलेट में मिलती है!
                </span>
              </div>
            </div>
          </div>

          {/* Automatic Reward Formula & Calculations */}
          <div className="p-4 rounded-2xl bg-[#130922] border border-white/10 space-y-3">
            <h4 className="text-xs font-black text-pink-300 uppercase tracking-wider flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-[#ff167f]" />
              <span>Engagement Rewards & Coin Value (10 Coins = ₹1)</span>
            </h4>

            <div className="space-y-2 text-xs text-white/80">
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/5">
                <span className="font-semibold flex items-center gap-1.5">
                  <Eye className="w-3.5 h-3.5 text-blue-400" />
                  <span>1. Valid Views:</span>
                </span>
                <span className="font-extrabold text-amber-300">1,000 views = ₹1.00 (या ₹0.50 विद म्यूजिक)</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/5">
                <span className="font-semibold flex items-center gap-1.5">
                  <Heart className="w-3.5 h-3.5 text-pink-400" />
                  <span>2. Valid Likes:</span>
                </span>
                <span className="font-extrabold text-amber-300">100 likes = 50 Coins = ₹0.50</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/5">
                <span className="font-semibold flex items-center gap-1.5">
                  <MessageCircle className="w-3.5 h-3.5 text-cyan-400" />
                  <span>3. Valid Comments:</span>
                </span>
                <span className="font-extrabold text-amber-300">10 comments = 50 Coins = ₹0.50</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-xl bg-white/5">
                <span className="font-semibold flex items-center gap-1.5">
                  <Share2 className="w-3.5 h-3.5 text-emerald-400" />
                  <span>4. Valid Shares:</span>
                </span>
                <span className="font-extrabold text-amber-300">10 shares = 100 Coins = ₹1.00</span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-purple-500/10 border border-purple-500/20 text-[11px] text-purple-200 leading-relaxed">
              <span className="font-bold">24-48 घंटे में सीधा भुगतान:</span> न्यूनतम ₹{(currentSettings.minWithdrawalCoins / currentSettings.coinsPerRupee).toFixed(0)} से अधिकतम ₹1 करोड़ (₹1,00,00,000) तक की राशि UPI (Google Pay, PhonePe, Paytm) या सीधे बैंक खाते (IMPS/NEFT/RTGS) में सुरक्षित ट्रांसफर करें!
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: INTERACTIVE 50-50 EARNINGS CALCULATOR */}
      {activeTab === 'calculator' && (
        <div className="space-y-4 animate-in fade-in duration-200">
          <div className="p-4 rounded-3xl bg-gradient-to-br from-[#1f0b35] via-[#120824] to-[#0b171c] border border-pink-500/40 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-2xl bg-amber-400/20 border border-amber-400/40 flex items-center justify-center text-amber-300 shadow">
                  <Calculator className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-white">कमाई कैलकुलेटर (Live Earnings Estimator)</h3>
                  <p className="text-[10px] text-white/50">अपने व्यूज और ऑडियो टाइप चुनकर रियल कमाई देखें</p>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-pink-500/20 border border-pink-500/40 text-pink-300 text-[10px] font-black">
                1k Views = ₹1 Budget
              </span>
            </div>

            {/* 1. Audio Source Choice (50-50 vs 100%) */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-white/80 block">
                1. ऑडियो का प्रकार चुनें (Audio Type):
              </label>
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setCalcAudioType('original')}
                  className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                    calcAudioType === 'original'
                      ? 'bg-gradient-to-br from-emerald-900/60 to-emerald-950/80 border-emerald-400 ring-2 ring-emerald-500/40 text-white'
                      : 'bg-black/40 border-white/10 text-white/60 hover:text-white'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-black flex items-center gap-1.5 text-emerald-300">
                      <Mic className="w-3.5 h-3.5" /> ओरिजिनल / शील्ड
                    </span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-emerald-500/30 text-emerald-200 font-extrabold">
                      100% कमाई
                    </span>
                  </div>
                  <p className="text-[10px] text-zinc-300 leading-tight">
                    अपनी आवाज, ApnaMusic या शील्डेड ऑडियो (₹1.00 / 1k व्यूज)
                  </p>
                </button>

                <button
                  type="button"
                  onClick={() => setCalcAudioType('copyright')}
                  className={`p-3 rounded-2xl border text-left transition-all cursor-pointer ${
                    calcAudioType === 'copyright'
                      ? 'bg-gradient-to-br from-pink-900/60 to-purple-950/80 border-pink-400 ring-2 ring-pink-500/40 text-white'
                      : 'bg-black/40 border-white/10 text-white/60 hover:text-white'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-black flex items-center gap-1.5 text-pink-300">
                      <Music2 className="w-3.5 h-3.5" /> कमर्शियल म्यूजिक
                    </span>
                    <span className="text-[9px] px-1.5 py-0.5 rounded-full bg-pink-500/30 text-pink-200 font-extrabold">
                      50% - 50%
                    </span>
                  </div>
                  <p className="text-[10px] text-zinc-300 leading-tight">
                    बॉलीवुड / लेबल सॉन्ग (₹0.50 क्रिएटर + ₹0.50 म्यूजिक ओनर)
                  </p>
                </button>
              </div>
            </div>

            {/* 2. Expected Views Slider & Presets */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-bold text-white/80">
                  2. अनुमानित व्यूज (Expected Views):
                </label>
                <span className="text-sm font-black text-amber-300 font-mono">
                  {calcViews.toLocaleString()} Views
                </span>
              </div>

              <input
                type="range"
                min={1000}
                max={1000000}
                step={1000}
                value={calcViews}
                onChange={(e) => setCalcViews(Number(e.target.value))}
                className="w-full accent-[#ff167f] cursor-pointer"
              />

              {/* Quick Presets */}
              <div className="flex flex-wrap gap-1.5">
                {[1000, 10000, 50000, 100000, 500000, 1000000, 10000000].map((pv) => (
                  <button
                    key={pv}
                    type="button"
                    onClick={() => setCalcViews(pv)}
                    className={`px-2.5 py-1 rounded-xl text-[10px] font-bold transition-all cursor-pointer ${
                      calcViews === pv
                        ? 'bg-[#ff167f] text-white shadow-md'
                        : 'bg-white/5 hover:bg-white/10 text-white/70 border border-white/10'
                    }`}
                  >
                    {pv >= 10000000 ? '1 Cr' : pv >= 1000000 ? '10 Lakh (1M)' : pv >= 100000 ? '1 Lakh' : pv >= 1000 ? `${pv / 1000}k` : pv}
                  </button>
                ))}
              </div>
            </div>

            {/* Calculated Breakdown Display Box */}
            {(() => {
              // Rate: 1,000 views = ₹1 budget
              const totalBudget = (calcViews / 1000) * 1.0;
              const creatorViewsInr = calcAudioType === 'original' ? totalBudget : totalBudget * 0.5;
              const musicOwnerInr = calcAudioType === 'original' ? 0 : totalBudget * 0.5;
              
              // Bonus engagement: likes & shares
              const likesInr = (calcLikes / 100) * 0.5;
              const sharesInr = (calcShares / 10) * 1.0;
              const totalCreatorInr = creatorViewsInr + likesInr + sharesInr;
              const totalCreatorCoins = Math.round(totalCreatorInr * currentSettings.coinsPerRupee);

              return (
                <div className="p-4 rounded-2xl bg-black/60 border border-white/15 space-y-3">
                  <div className="flex items-center justify-between pb-2 border-b border-white/10">
                    <span className="text-xs font-bold text-white/70">आपकी अनुमानित कुल कमाई:</span>
                    <div className="text-right">
                      <span className="text-xl font-black text-emerald-400 block">
                        ₹{totalCreatorInr.toFixed(2)}
                      </span>
                      <span className="text-[10px] font-extrabold text-amber-300">
                        🪙 {totalCreatorCoins.toLocaleString()} Coins
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px]">
                    <div className="p-2 rounded-xl bg-white/5">
                      <span className="text-white/50 block text-[10px]">व्यूज से क्रिएटर हिस्सा:</span>
                      <span className="font-black text-white">₹{creatorViewsInr.toFixed(2)}</span>
                      <span className="text-[9px] text-white/40 block">
                        ({calcAudioType === 'original' ? '100% क्लीन पैसा' : '50% स्प्लिट'})
                      </span>
                    </div>

                    <div className="p-2 rounded-xl bg-white/5">
                      <span className="text-white/50 block text-[10px]">म्यूजिक रॉयल्टी शेयर:</span>
                      <span className="font-black text-pink-300">₹{musicOwnerInr.toFixed(2)}</span>
                      <span className="text-[9px] text-white/40 block">
                        ({calcAudioType === 'original' ? '₹0 (कोई डिडक्शन नहीं)' : '50% म्यूजिक ओनर'})
                      </span>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-between text-[11px]">
                    <div className="flex items-center gap-1.5 text-emerald-300">
                      <CheckCircle2 className="w-4 h-4 shrink-0" />
                      <span>बैंक / UPI निकासी हेतु पात्र:</span>
                    </div>
                    <span className="font-black text-emerald-400">
                      {totalCreatorCoins >= currentSettings.minWithdrawalCoins ? '✅ तुरंत निकालें' : `₹${(currentSettings.minWithdrawalCoins / currentSettings.coinsPerRupee).toFixed(0)} न्यूनतम`}
                    </span>
                  </div>
                </div>
              );
            })()}

            {/* Quick Action Button */}
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => setWithdrawModalOpen(true)}
                className="flex-1 py-3 rounded-2xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer"
              >
                <ArrowUpRight className="w-4 h-4" />
                <span>पैसे निकालें (Withdraw)</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  if (onOpenCreateWithShield) {
                    onOpenCreateWithShield();
                  } else {
                    onToast('Create Studio open karein aur 100% Clean Paisa kamayein! 🚀', 'coin');
                  }
                }}
                className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-[#ff167f] to-[#7a35ff] hover:brightness-110 text-white font-black text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-all shadow-lg shadow-pink-500/20 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                <span>रील बनाएं (Clean Paisa)</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: CREATOR ANALYTICS & WATCH TIME */}
      {activeTab === 'analytics' && (
        <div className="space-y-3 animate-in fade-in duration-200">
          {/* Main Reach & Watch Time Grid */}
          <div className="p-4 rounded-3xl bg-gradient-to-br from-[#1a0a2e] via-[#120822] to-[#09151c] border border-cyan-500/30 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-9 h-9 rounded-2xl bg-cyan-500/20 border border-cyan-400/40 flex items-center justify-center text-cyan-300 shadow">
                  <BarChart3 className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-white flex items-center gap-1.5">
                    <span>Creator Insights & Analytics</span>
                    <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-cyan-500/20 text-cyan-300 font-bold border border-cyan-500/30">
                      Real-Time
                    </span>
                  </h3>
                  <p className="text-[10px] text-white/50">Audience reach, completion rate & watch time signals</p>
                </div>
              </div>
              <button
                onClick={loadData}
                className="p-1.5 rounded-xl bg-white/5 hover:bg-white/10 text-white/60 hover:text-white transition-all cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5" />
              </button>
            </div>

            {/* Top 4 Metrics Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              <div className="p-3 rounded-2xl bg-black/40 border border-white/10 text-center">
                <span className="text-[10px] text-white/50 font-semibold block">Total Impressions</span>
                <span className="text-base font-black text-white block mt-0.5">
                  {(analytics?.impressions || 200000).toLocaleString()}
                </span>
                <span className="text-[9px] text-emerald-400 font-bold">1.6x View Velocity</span>
              </div>

              <div className="p-3 rounded-2xl bg-black/40 border border-white/10 text-center">
                <span className="text-[10px] text-white/50 font-semibold block">Unique Reach</span>
                <span className="text-base font-black text-white block mt-0.5">
                  {(analytics?.reach || 102500).toLocaleString()}
                </span>
                <span className="text-[9px] text-cyan-400 font-bold">82% Verified Users</span>
              </div>

              <div className="p-3 rounded-2xl bg-black/40 border border-white/10 text-center">
                <span className="text-[10px] text-white/50 font-semibold block">Avg Watch Duration</span>
                <span className="text-base font-black text-amber-300 block mt-0.5">
                  {analytics?.avgWatchDurationSec || 18.5}s
                </span>
                <span className="text-[9px] text-amber-300/80 font-bold">Strong Retention</span>
              </div>

              <div className="p-3 rounded-2xl bg-black/40 border border-white/10 text-center">
                <span className="text-[10px] text-white/50 font-semibold block">Avg Completion</span>
                <span className="text-base font-black text-emerald-400 block mt-0.5">
                  {analytics?.avgCompletionRate || 64.2}%
                </span>
                <span className="text-[9px] text-emerald-400 font-bold">Algorithmic Boost</span>
              </div>
            </div>

            {/* Traffic Sources Breakdown */}
            <div className="p-3.5 rounded-2xl bg-black/40 border border-white/10 space-y-2.5">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-black text-white/80 uppercase tracking-wider flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-pink-400" />
                  <span>Traffic Sources (कहाँ से व्यूज आ रहे हैं)</span>
                </h4>
                <span className="text-[10px] text-emerald-400 font-bold">Recommendation Powered</span>
              </div>

              <div className="space-y-2">
                {(analytics?.trafficSources || [
                  { name: 'For You Feed (सिफारिशें)', percentage: 68 },
                  { name: 'Trending Reels (ट्रेंडिंग)', percentage: 18 },
                  { name: 'Creator Profile & Audio Hub', percentage: 9 },
                  { name: 'Direct Shares & External', percentage: 5 },
                ]).map((src) => (
                  <div key={src.name} className="space-y-1">
                    <div className="flex items-center justify-between text-[11px] font-bold text-white/80">
                      <span>{src.name}</span>
                      <span className="text-pink-300">{src.percentage}%</span>
                    </div>
                    <div className="w-full h-1.5 rounded-full bg-white/10 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-[#ff167f] to-[#7a35ff]"
                        style={{ width: `${src.percentage}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Top Performing Videos */}
            <div className="p-3.5 rounded-2xl bg-black/40 border border-white/10 space-y-2">
              <h4 className="text-xs font-black text-white/80 uppercase tracking-wider flex items-center gap-1.5">
                <PlayCircle className="w-3.5 h-3.5 text-amber-300" />
                <span>Top Performing Shorts</span>
              </h4>

              <div className="divide-y divide-white/5">
                {(analytics?.topPerformingVideos || [
                  { id: 1, title: 'Desi Street Hip-Hop Mumbai Cypher', views: 42000, watchTime: '215 hrs', engagementRate: '12.4%' },
                  { id: 2, title: 'Bhojpuri Folk Dance Remix 2026', views: 36500, watchTime: '188 hrs', engagementRate: '10.8%' },
                  { id: 3, title: 'Comedy Dialogue Dub Sync', views: 24800, watchTime: '112 hrs', engagementRate: '9.2%' },
                ]).map((vid, idx) => (
                  <div key={vid.id} className="py-2 flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-white/10 text-[10px] font-black flex items-center justify-center text-white/70">
                        #{idx + 1}
                      </span>
                      <div>
                        <span className="font-bold text-white line-clamp-1 block">{vid.title}</span>
                        <span className="text-[10px] text-white/40 block">Watch time: {vid.watchTime}</span>
                      </div>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="font-black text-amber-300 block">{vid.views.toLocaleString()} views</span>
                      <span className="text-[10px] text-emerald-400 font-bold">{vid.engagementRate} eng</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Copyright & Fair Use License Protection Banner */}
            <div className="p-3 rounded-2xl bg-gradient-to-r from-emerald-950/60 to-purple-950/60 border border-emerald-500/40 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0" />
                <div>
                  <span className="text-xs font-black text-white block">Music Rights & Section 52 Shield</span>
                  <span className="text-[10px] text-emerald-300/90 block">
                    Zero Copyright Strikes • Clean Paisa Verified
                  </span>
                </div>
              </div>

              <button
                type="button"
                onClick={() => {
                  setDisputeVideoId(creatorVideos[0]?.id || 1);
                  setDisputeVideoTitle(creatorVideos[0]?.caption || 'Trending Short Reel');
                  setShowDisputeModal(true);
                }}
                className="px-3 py-1.5 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 text-purple-200 border border-purple-500/40 text-[10px] font-black shrink-0 transition-all cursor-pointer"
              >
                File Dispute &gt;
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: EARNINGS HISTORY */}
      {activeTab === 'history' && (
        <div className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-black text-white/80 uppercase tracking-wider">
              Recent Earnings Ledger
            </h3>
            <span className="text-[10px] text-white/40">Atomic ledger records</span>
          </div>

          {transactions.length === 0 ? (
            <div className="p-8 text-center rounded-2xl bg-white/5 border border-white/10 text-white/50 text-xs">
              No transactions recorded yet. Start sharing videos to automatically accumulate coins!
            </div>
          ) : (
            <div className="space-y-2">
              {transactions.map((tx) => {
                const isPositive = tx.coinsEarned >= 0;
                return (
                  <div
                    key={tx.transactionId}
                    className="p-3.5 rounded-2xl bg-[#140b24] border border-white/10 hover:border-white/20 transition-all flex items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3">
                      <div
                        className={`w-9 h-9 rounded-xl flex items-center justify-center text-white ${
                          tx.activityType === 'VIEW'
                            ? 'bg-blue-500/20 text-blue-400 border border-blue-500/30'
                            : tx.activityType === 'LIKE'
                            ? 'bg-pink-500/20 text-pink-400 border border-pink-500/30'
                            : tx.activityType === 'COMMENT'
                            ? 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30'
                            : tx.activityType === 'SHARE'
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30'
                            : tx.activityType === 'WITHDRAWAL'
                            ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30'
                            : 'bg-purple-500/20 text-purple-400 border border-purple-500/30'
                        }`}
                      >
                        {tx.activityType === 'VIEW' && <Eye className="w-4 h-4" />}
                        {tx.activityType === 'LIKE' && <Heart className="w-4 h-4" />}
                        {tx.activityType === 'COMMENT' && <MessageCircle className="w-4 h-4" />}
                        {tx.activityType === 'SHARE' && <Share2 className="w-4 h-4" />}
                        {tx.activityType === 'WITHDRAWAL' && <ArrowUpRight className="w-4 h-4" />}
                        {tx.activityType === 'REVERSAL' && <AlertTriangle className="w-4 h-4" />}
                        {tx.activityType === 'ADMIN_ADJUSTMENT' && <Sparkles className="w-4 h-4" />}
                      </div>

                      <div>
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black text-white">
                            {tx.activityType === 'VIEW' && `${tx.validActivityCount.toLocaleString()} Valid Views`}
                            {tx.activityType === 'LIKE' && `${tx.validActivityCount} Valid Like${tx.validActivityCount > 1 ? 's' : ''}`}
                            {tx.activityType === 'COMMENT' && `${tx.validActivityCount} Valid Comment${tx.validActivityCount > 1 ? 's' : ''}`}
                            {tx.activityType === 'SHARE' && `${tx.validActivityCount} Valid Share${tx.validActivityCount > 1 ? 's' : ''}`}
                            {tx.activityType === 'WITHDRAWAL' && `Withdrawal Request`}
                            {tx.activityType === 'REVERSAL' && `Fraud Reversal`}
                            {tx.activityType === 'ADMIN_ADJUSTMENT' && `Admin Balance Adjustment`}
                          </span>
                          <span
                            className={`px-1.5 py-0.2 rounded text-[9px] font-black ${
                              tx.status === 'CONFIRMED' || tx.status === 'COMPLETED'
                                ? 'bg-emerald-500/20 text-emerald-300'
                                : tx.status === 'PENDING'
                                ? 'bg-amber-500/20 text-amber-300'
                                : 'bg-rose-500/20 text-rose-300'
                            }`}
                          >
                            {tx.status}
                          </span>
                        </div>

                        <div className="text-[10px] text-white/50 flex items-center gap-2 mt-0.5">
                          {tx.videoTitle && <span className="truncate max-w-[140px]">{tx.videoTitle}</span>}
                          <span>•</span>
                          <span>{tx.formattedDate || new Date(tx.createdAt).toLocaleDateString()}</span>
                          <span>{tx.formattedTime || new Date(tx.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <div className={`text-xs font-black ${isPositive ? 'text-amber-300' : 'text-rose-400'}`}>
                        {isPositive ? '+' : ''}{tx.coinsEarned.toLocaleString()} Coins
                      </div>
                      <div className={`text-[11px] font-bold ${isPositive ? 'text-emerald-400' : 'text-rose-300'}`}>
                        {isPositive ? '+' : ''}₹{Math.abs(tx.rupeeValue).toFixed(2)}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 3: VIDEO-LEVEL EARNINGS */}
      {activeTab === 'videos' && (
        <div className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-black text-white/80 uppercase tracking-wider">
              Video Estimated Earnings Breakdown
            </h3>
            <span className="text-[10px] text-white/40">Verified Engagement</span>
          </div>

          {creatorVideos.length === 0 ? (
            <div className="p-8 text-center rounded-2xl bg-white/5 border border-white/10 text-white/50 text-xs">
              You haven't published any short videos yet. Upload from Create Studio!
            </div>
          ) : (
            <div className="space-y-2.5">
              {creatorVideos.map((video) => {
                // Calculate estimated earnings using current rates:
                // Views: 1000 = 100c (0.1c/view)
                // Likes: 100 = 50c (0.5c/like)
                // Comments: 10 = 50c (5c/comment)
                // Shares: 10 = 100c (10c/share)
                const vCoins = Math.round((video.views || 0) * (currentSettings.viewsCoins / currentSettings.viewsUnit) * 100) / 100;
                const lCoins = Math.round((video.likes || 0) * (currentSettings.likesCoins / currentSettings.likesUnit) * 100) / 100;
                const cCoins = Math.round((video.commentsCount || 0) * (currentSettings.commentsCoins / currentSettings.commentsUnit) * 100) / 100;
                const sCoins = Math.round((video.sharesCount || 0) * (currentSettings.sharesCoins / currentSettings.sharesUnit) * 100) / 100;
                const totalEstimatedCoins = Math.round((vCoins + lCoins + cCoins + sCoins) * 100) / 100;
                const estimatedInr = (totalEstimatedCoins / currentSettings.coinsPerRupee).toFixed(2);

                return (
                  <div
                    key={video.id}
                    className="p-3.5 rounded-2xl bg-[#140b24] border border-white/10 hover:border-pink-500/30 transition-all space-y-2.5"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-2.5">
                        <div className="w-10 h-14 rounded-lg bg-black/50 overflow-hidden border border-white/10 shrink-0">
                          {video.thumbnailUrl || video.imageUrl ? (
                            <img
                              src={video.thumbnailUrl || video.imageUrl || ''}
                              alt={video.caption}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-white/30">
                              <Film className="w-5 h-5" />
                            </div>
                          )}
                        </div>
                        <div>
                          <h4 className="text-xs font-bold text-white line-clamp-1">
                            {video.caption || 'Short Trending Reel'}
                          </h4>
                          <span className="text-[10px] text-white/40 block">
                            Category: {video.category || 'Trending'}
                          </span>
                        </div>
                      </div>

                      <div className="text-right shrink-0">
                        <span className="text-[10px] text-white/50 block font-semibold">Estimated Earnings</span>
                        <span className="text-xs font-black text-amber-300 block">
                          🪙 {totalEstimatedCoins.toLocaleString()} Coins
                        </span>
                        <span className="text-xs font-extrabold text-emerald-400">
                          ≈ ₹{estimatedInr}
                        </span>
                      </div>
                    </div>

                    {/* Engagement Counts Bar */}
                    <div className="grid grid-cols-4 gap-1.5 text-center pt-2 border-t border-white/5">
                      <div className="p-1.5 rounded-lg bg-white/5">
                        <span className="text-[11px] font-black text-white block">
                          {(video.views || 0).toLocaleString()}
                        </span>
                        <span className="text-[9px] text-white/50 flex items-center justify-center gap-0.5">
                          <Eye className="w-2.5 h-2.5" /> Views
                        </span>
                      </div>

                      <div className="p-1.5 rounded-lg bg-white/5">
                        <span className="text-[11px] font-black text-white block">
                          {(video.likes || 0).toLocaleString()}
                        </span>
                        <span className="text-[9px] text-white/50 flex items-center justify-center gap-0.5">
                          <Heart className="w-2.5 h-2.5 text-pink-400" /> Likes
                        </span>
                      </div>

                      <div className="p-1.5 rounded-lg bg-white/5">
                        <span className="text-[11px] font-black text-white block">
                          {(video.commentsCount || 0).toLocaleString()}
                        </span>
                        <span className="text-[9px] text-white/50 flex items-center justify-center gap-0.5">
                          <MessageCircle className="w-2.5 h-2.5 text-cyan-400" /> Comments
                        </span>
                      </div>

                      <div className="p-1.5 rounded-lg bg-white/5">
                        <span className="text-[11px] font-black text-white block">
                          {(video.sharesCount || 0).toLocaleString()}
                        </span>
                        <span className="text-[9px] text-white/50 flex items-center justify-center gap-0.5">
                          <Share2 className="w-2.5 h-2.5 text-emerald-400" /> Shares
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Withdrawal Modal */}
      <WithdrawModal
        isOpen={withdrawModalOpen}
        onClose={() => setWithdrawModalOpen(false)}
        wallet={wallet}
        settings={currentSettings}
        onSubmitWithdraw={handleWithdrawSubmit}
        onToast={onToast}
      />

      {/* 50-50 Revenue Split Policy Info Modal */}
      {showSplitPolicyModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <div className="w-full max-w-lg bg-[#140827] border border-pink-500/40 rounded-3xl p-5 sm:p-6 space-y-4 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            <button
              onClick={() => setShowSplitPolicyModal(false)}
              className="absolute top-4 right-4 p-2 rounded-full bg-white/10 text-white/70 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#ff167f] to-[#7a35ff] flex items-center justify-center text-white shadow-lg">
                <Percent className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-black text-white">50-50 रेवेन्यू शेयरिंग व क्लीन पैसा गाइड</h3>
                <p className="text-xs text-pink-300 font-semibold">कमाई कैसे होती है और पैसे कैसे मिलते हैं</p>
              </div>
            </div>

            {/* Core Principle Card */}
            <div className="p-3.5 rounded-2xl bg-white/5 border border-white/10 space-y-2 text-xs text-white/80 leading-relaxed">
              <div className="flex items-center justify-between pb-1.5 border-b border-white/10">
                <span className="font-bold text-white">बजट दर (Base Rate):</span>
                <span className="font-black text-amber-300">1,000 Views = ₹1.00 बजट</span>
              </div>
              <p>
                Trending Shorts में कमाई का स्पष्ट व पारदर्शी नियम है:
              </p>
              <ul className="space-y-1.5 list-disc pl-4 text-[11px] text-zinc-300">
                <li>
                  <strong className="text-emerald-300">ओरिजिनल आवाज / एंटी-कॉपीराइट शील्ड:</strong> 100% क्लीन पैसा क्रिएटर का होता है (₹1.00 प्रति 1,000 व्यूज)। कोई डिडक्शन नहीं!
                </li>
                <li>
                  <strong className="text-pink-300">कमर्शियल बॉलीवुड / लेबल म्यूजिक:</strong> 50% क्रिएटर (₹0.50) + 50% म्यूजिक राइट्स ओनर (₹0.50)। इससे वीडियो पर कोई स्ट्राइक नहीं आती और चैनल सुरक्षित रहता है।
                </li>
              </ul>
            </div>

            {/* Official Breakdown Table */}
            <div className="rounded-2xl border border-white/10 overflow-hidden bg-black/40">
              <div className="p-2.5 bg-white/5 border-b border-white/10 text-xs font-bold text-white">
                📊 रेवेन्यू डिस्ट्रीब्यूशन टेबल (Revenue Table)
              </div>
              <table className="w-full text-left text-[11px]">
                <thead>
                  <tr className="border-b border-white/10 text-white/50 text-[10px]">
                    <th className="py-2 px-2.5">Views</th>
                    <th className="py-2 px-2 text-emerald-300">ओरिजिनल (100%)</th>
                    <th className="py-2 px-2 text-pink-300">म्यूजिक (50%)</th>
                    <th className="py-2 px-2 text-amber-300">लेबल (50%)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-white/5 text-white/80">
                  <tr>
                    <td className="py-2 px-2.5 font-bold">1,000</td>
                    <td className="py-2 px-2 text-emerald-400 font-black">₹1.00</td>
                    <td className="py-2 px-2 text-pink-300 font-bold">₹0.50</td>
                    <td className="py-2 px-2 text-amber-300/70">₹0.50</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-2.5 font-bold">10,000</td>
                    <td className="py-2 px-2 text-emerald-400 font-black">₹10.00</td>
                    <td className="py-2 px-2 text-pink-300 font-bold">₹5.00</td>
                    <td className="py-2 px-2 text-amber-300/70">₹5.00</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-2.5 font-bold">1 Lakh</td>
                    <td className="py-2 px-2 text-emerald-400 font-black">₹100.00</td>
                    <td className="py-2 px-2 text-pink-300 font-bold">₹50.00</td>
                    <td className="py-2 px-2 text-amber-300/70">₹50.00</td>
                  </tr>
                  <tr>
                    <td className="py-2 px-2.5 font-bold">10 Lakh (1M)</td>
                    <td className="py-2 px-2 text-emerald-400 font-black">₹1,000.00</td>
                    <td className="py-2 px-2 text-pink-300 font-bold">₹500.00</td>
                    <td className="py-2 px-2 text-amber-300/70">₹500.00</td>
                  </tr>
                  <tr className="bg-white/5">
                    <td className="py-2 px-2.5 font-black text-amber-300">1 Crore</td>
                    <td className="py-2 px-2 text-emerald-400 font-black">₹10,000.00</td>
                    <td className="py-2 px-2 text-pink-300 font-black">₹5,000.00</td>
                    <td className="py-2 px-2 text-amber-300 font-bold">₹5,000.00</td>
                  </tr>
                </tbody>
              </table>
            </div>

            {/* Payout Information */}
            <div className="p-3 rounded-2xl bg-emerald-950/60 border border-emerald-500/30 flex items-start gap-2.5 text-xs text-zinc-300">
              <Check className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-emerald-300 block mb-0.5">UPI व बैंक से तुरंत निकासी (₹500 से ₹1 करोड़):</span>
                <span>
                  न्यूनतम राशि (₹{(currentSettings.minWithdrawalCoins / currentSettings.coinsPerRupee).toFixed(0)}) पूरी होते ही आप PhonePe, Google Pay, Paytm या बैंक खाते (IMPS/NEFT/RTGS) में ₹1 करोड़ (₹1,00,00,000) तक की राशि 24-48 घंटे में सीधे पा सकते हैं।
                </span>
              </div>
            </div>

            {/* Modal Footer Buttons */}
            <div className="flex items-center gap-2 pt-2">
              <button
                onClick={() => {
                  setShowSplitPolicyModal(false);
                  setActiveTab('calculator');
                }}
                className="flex-1 py-3 rounded-2xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs flex items-center justify-center gap-1.5 active:scale-95 transition-all cursor-pointer"
              >
                <Calculator className="w-4 h-4 text-amber-300" />
                <span>कैलकुलेटर में चेक करें</span>
              </button>

              <button
                onClick={() => setShowSplitPolicyModal(false)}
                className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-[#ff167f] to-[#7a35ff] hover:brightness-110 text-white font-black text-xs active:scale-95 transition-all cursor-pointer shadow-lg shadow-pink-500/20"
              >
                समझ आ गया (Got it)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Copyright Dispute & Section 52 Counter-Notice Modal */}
      {showDisputeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in duration-200">
          <form
            onSubmit={handleDisputeSubmit}
            className="w-full max-w-lg bg-[#140827] border border-purple-500/40 rounded-3xl p-5 sm:p-6 space-y-4 shadow-2xl relative max-h-[90vh] overflow-y-auto"
          >
            <button
              type="button"
              onClick={() => setShowDisputeModal(false)}
              className="absolute top-4 right-4 p-2 rounded-full bg-white/10 text-white/70 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#ff167f] to-[#7a35ff] flex items-center justify-center text-white shadow-lg">
                <FileCheck className="w-5 h-5" />
              </div>
              <div>
                <h3 className="text-base font-black text-white">File Copyright Dispute & Counter-Notice</h3>
                <p className="text-xs text-pink-300 font-semibold">Section 52 (Indian Copyright Act) Fair-Use Desk</p>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-purple-950/40 border border-purple-500/30 text-xs text-purple-200 leading-relaxed">
              If an automated bot or label has claimed your video/reel audio, you can file a formal counter-notice. Creative parody, transformative remixes, and educational commentary are legally protected under Section 52.
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-white/80 block mb-1">Video ID / Title *</label>
                <input
                  type="text"
                  required
                  value={disputeVideoTitle}
                  onChange={(e) => setDisputeVideoTitle(e.target.value)}
                  placeholder="e.g. Desi Hip-Hop Street Cypher"
                  className="w-full bg-black/50 border border-white/20 rounded-xl p-2.5 text-white font-bold"
                />
              </div>

              <div>
                <label className="font-bold text-white/80 block mb-1">Claimant / Rights Owner *</label>
                <input
                  type="text"
                  required
                  value={disputeClaimant}
                  onChange={(e) => setDisputeClaimant(e.target.value)}
                  placeholder="e.g. Sony Music / T-Series / Zee Music"
                  className="w-full bg-black/50 border border-white/20 rounded-xl p-2.5 text-white font-bold"
                />
              </div>

              <div>
                <label className="font-bold text-white/80 block mb-1">Reason for Dispute *</label>
                <input
                  type="text"
                  required
                  value={disputeReason}
                  onChange={(e) => setDisputeReason(e.target.value)}
                  placeholder="e.g. Creative remix covered under Fair Use"
                  className="w-full bg-black/50 border border-white/20 rounded-xl p-2.5 text-white font-bold"
                />
              </div>

              <div>
                <label className="font-bold text-white/80 block mb-1">
                  Counter-Notice Legal Statement *
                </label>
                <textarea
                  rows={3}
                  required
                  value={disputeCounterNotice}
                  onChange={(e) => setDisputeCounterNotice(e.target.value)}
                  className="w-full bg-black/50 border border-white/20 rounded-xl p-2.5 text-white text-xs leading-relaxed"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowDisputeModal(false)}
                className="w-1/3 py-3 rounded-2xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-[#ff167f] to-[#7a35ff] hover:brightness-110 text-white font-black text-xs shadow-lg shadow-pink-500/20 cursor-pointer"
              >
                Submit Dispute & Counter-Notice ⚖️
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
