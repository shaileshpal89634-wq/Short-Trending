import React, { useState, useEffect } from 'react';
import {
  Coins,
  ArrowDownToLine,
  CheckCircle2,
  Clock,
  ShieldCheck,
  Wallet,
  Sparkles,
  TrendingUp,
  Award,
  Users,
  Eye,
  Check,
  AlertCircle,
  Zap,
  Calculator,
  ChevronRight,
  Flame,
  Gift,
} from 'lucide-react';
import { UserProfile, WithdrawalRequest, PostItem } from '../types';
import { TimeBonusView } from './TimeBonusView';
import { TIME_BONUS_MILESTONES } from '../data/timeBonusData';
import { CreatorWalletView } from './CreatorWalletView';
import { AdminRewardPanel } from './AdminRewardPanel';
import { AdminAuthModal } from './AdminAuthModal';
import { AdRevenueWidget } from './AdRevenueWidget';
import confetti from 'canvas-confetti';

interface RewardsViewProps {
  user: UserProfile;
  withdrawals: WithdrawalRequest[];
  creatorVideos?: PostItem[];
  onWithdraw: (amountInr: number, method: 'UPI' | 'Bank Account', payTo: string) => boolean;
  onUpdateProfile?: (updated: Partial<UserProfile>) => void;
  onToast: (msg: string, type?: 'success' | 'error' | 'info' | 'coin') => void;
  usageSeconds: number;
  onClaimMilestone: (hours: number, coins: number) => void;
  onAddUsageTime: (additionalSeconds: number) => void;
  onResetUsageTime?: () => void;
  onOpenAdStudio?: () => void;
  initialTab?: 'creatorWallet' | 'wallet' | 'timeBonus' | 'monetization' | 'calculator' | 'admin';
}

export const RewardsView: React.FC<RewardsViewProps> = ({
  user,
  withdrawals,
  creatorVideos = [],
  onWithdraw,
  onUpdateProfile,
  onToast,
  usageSeconds,
  onClaimMilestone,
  onAddUsageTime,
  onResetUsageTime,
  onOpenAdStudio,
  initialTab = 'creatorWallet',
}) => {
  const [isAdminUnlocked, setIsAdminUnlocked] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('trending_admin_unlocked') === 'true';
    } catch {
      return false;
    }
  });
  const [showAdminAuthModal, setShowAdminAuthModal] = useState(false);

  const [activeTab, setActiveTab] = useState<'creatorWallet' | 'wallet' | 'timeBonus' | 'monetization' | 'calculator' | 'admin'>(initialTab);

  useEffect(() => {
    if (initialTab) {
      if (initialTab === 'admin' && !isAdminUnlocked) {
        setShowAdminAuthModal(true);
      } else {
        setActiveTab(initialTab);
      }
    }
  }, [initialTab, isAdminUnlocked]);
  const [method, setMethod] = useState<'UPI' | 'Bank Account'>('UPI');
  const [payTo, setPayTo] = useState('');
  const [amountInr, setAmountInr] = useState<number | ''>('');

  // Unclaimed time bonus count
  const currentHours = usageSeconds / 3600;
  const claimedList = user.claimedTimeMilestones || [];
  const claimableCount = TIME_BONUS_MILESTONES.filter(
    (m) => currentHours >= m.hours && !claimedList.includes(m.hours)
  ).length;

  // Calculator state
  const [calcViews, setCalcViews] = useState<number>(100000);

  // Monetization Target Constants
  const REQUIRED_COINS = 100000;
  const REQUIRED_VIEWS = 100000;
  const REQUIRED_FOLLOWERS = 5000;

  const currentViews = user.views || 0;
  const currentFollowers = user.followers || 0;
  const currentCoins = user.coins || 0;

  const coinsProgress = Math.min(100, Math.round((currentCoins / REQUIRED_COINS) * 100));
  const viewsProgress = Math.min(100, Math.round((currentViews / REQUIRED_VIEWS) * 100));
  const followersProgress = Math.min(100, Math.round((currentFollowers / REQUIRED_FOLLOWERS) * 100));

  const isCoinEligible = currentCoins >= REQUIRED_COINS;
  const isViewFollowerEligible = currentViews >= REQUIRED_VIEWS && currentFollowers >= REQUIRED_FOLLOWERS;
  const isEligible = isCoinEligible || isViewFollowerEligible;
  const isMonetized = user.isMonetized || false;

  const estimatedInr = (user.coins / 10).toFixed(2);

  const handleSubmitWithdraw = (e: React.FormEvent) => {
    e.preventDefault();
    const num = Number(amountInr);

    if (!num || num < 10) {
      onToast('Minimum withdrawal amount is ₹10 (100 Coins)', 'error');
      return;
    }

    // Rule: ₹100 से अधिक निकालने के लिए चैनल मोनेटाइज होना आवश्यक है
    if (num > 100 && !isMonetized) {
      onToast(
        '₹100 से अधिक निकालने के लिए चैनल मोनेटाइज होना आवश्यक है! (1,000 Coins या 5,000 फॉलोअर्स + 1,00,000 व्यूज)',
        'error'
      );
      return;
    }

    if (!payTo.trim()) {
      onToast(
        method === 'UPI'
          ? 'Please enter a valid UPI ID (e.g. name@okhdfcbank)'
          : 'Please enter Bank Account & IFSC details',
        'error'
      );
      return;
    }

    const coinsNeeded = num * 10;
    if (coinsNeeded > user.coins) {
      onToast(
        `Insufficient coins! You need ${coinsNeeded.toLocaleString()} Coins for ₹${num}. (Rate: 10 Coins = ₹1)`,
        'error'
      );
      return;
    }

    const success = onWithdraw(num, method, payTo.trim());
    if (success) {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#ff167f', '#7a35ff', '#fbbf24'],
      });
      setAmountInr('');
      setPayTo('');
      onToast(`₹${num} Withdrawal request placed! 💰`, 'coin');
    }
  };

  const handleApplyMonetization = () => {
    if (!isEligible) {
      onToast(
        `Monetization criteria not met: 1,00,000 Coins या (1,00,000 Views + 5,000 Followers) पूरा करें!`,
        'error'
      );
      return;
    }

    if (onUpdateProfile) {
      onUpdateProfile({
        isMonetized: true,
        monetizationApplied: true,
        coins: user.coins + 50000, // 50,000 bonus coins = ₹500
      });
    }

    confetti({
      particleCount: 180,
      spread: 90,
      origin: { y: 0.5 },
      colors: ['#ff167f', '#7a35ff', '#fbbf24', '#10b981'],
    });

    onToast(
      '🎉 बधाई हो! आपका चैनल सफलतापूर्वक Monetize हो गया है! अब आप ₹100 से अधिक की असीमित निकासी कर सकते हैं और +50,000 Coins (₹500.00) बोनस जुड़ गया है! 🪙',
      'coin'
    );
  };

  const handleBoostCoinsMonetize = () => {
    if (onUpdateProfile) {
      onUpdateProfile({
        coins: Math.max(user.coins, 100500),
      });
      onToast('⚡ Boosted to 100,500 Coins (Eligible for Option 1 Monetization)!', 'success');
    }
  };

  const handleBoostSampleMetrics = () => {
    if (onUpdateProfile) {
      onUpdateProfile({
        views: Math.max(user.views, 105400),
        followers: Math.max(user.followers, 5240),
      });
      onToast('⚡ Boosted profile to 105,400 Views & 5,240 Followers (Eligible for Option 2 Monetization)!', 'success');
    }
  };

  return (
    <div className="w-full max-w-lg mx-auto p-4 sm:p-5 space-y-4 animate-in fade-in duration-200">
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-white flex items-center gap-2">
            <span>🪙</span> Creator Rewards & Monetization
          </h2>
          <p className="text-xs text-purple-300">
            Official Creator Fund: <b>10 Coins = ₹1.00</b>
          </p>
        </div>
        <div className="px-3 py-1 bg-gradient-to-r from-amber-500/20 to-yellow-500/20 border border-amber-400/50 rounded-full text-xs font-black text-amber-300 shadow-[0_0_10px_rgba(245,158,11,0.2)]">
          10 🪙 = ₹1.00
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="flex flex-wrap p-1 bg-[#140b26] border border-purple-900/50 rounded-2xl gap-1">
        <button
          onClick={() => setActiveTab('creatorWallet')}
          className={`flex-1 min-w-[95px] py-2 px-1.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer ${
            activeTab === 'creatorWallet'
              ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white font-black shadow-lg'
              : 'text-zinc-400 hover:text-white'
          }`}
        >
          <Wallet className="w-3.5 h-3.5" />
          <span>Creator Wallet</span>
        </button>

        <button
          onClick={() => setActiveTab('timeBonus')}
          className={`flex-1 min-w-[85px] py-2 px-1 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1 relative cursor-pointer ${
            activeTab === 'timeBonus'
              ? 'bg-gradient-to-r from-amber-500 via-rose-500 to-[#ff167f] text-black font-black shadow-lg'
              : 'text-zinc-400 hover:text-white'
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          <span className="truncate">समय बोनस</span>
          {claimableCount > 0 && (
            <span className="absolute -top-1 -right-1 bg-amber-400 text-black text-[9px] font-black w-4 h-4 rounded-full flex items-center justify-center ring-2 ring-[#140b26] animate-pulse">
              {claimableCount}
            </span>
          )}
        </button>

        <button
          onClick={() => setActiveTab('monetization')}
          className={`flex-1 min-w-[75px] py-2 px-1 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer ${
            activeTab === 'monetization'
              ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white shadow-lg'
              : 'text-zinc-400 hover:text-white'
          }`}
        >
          <Award className="w-3.5 h-3.5" />
          <span className="truncate">Monetize</span>
        </button>

        <button
          onClick={() => setActiveTab('calculator')}
          className={`flex-1 min-w-[65px] py-2 px-1 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer ${
            activeTab === 'calculator'
              ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white shadow-lg'
              : 'text-zinc-400 hover:text-white'
          }`}
        >
          <Calculator className="w-3.5 h-3.5" />
          <span className="truncate">Calc</span>
        </button>

        {/* Admin Tab: ONLY visible when authenticated as admin */}
        {isAdminUnlocked && (
          <button
            onClick={() => setActiveTab('admin')}
            className={`py-2 px-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1 cursor-pointer ${
              activeTab === 'admin'
                ? 'bg-gradient-to-r from-purple-600 to-pink-600 text-white font-black shadow-lg'
                : 'text-purple-400 hover:text-purple-200 bg-purple-500/10'
            }`}
            title="Admin Settings & Controls"
          >
            <ShieldCheck className="w-3.5 h-3.5" />
            <span>Admin</span>
          </button>
        )}
      </div>

      {/* ================= TAB 0: CREATOR WALLET & LIVE AD-REVENUE WIDGET ================= */}
      {activeTab === 'creatorWallet' && (
        <div className="space-y-4">
          <AdRevenueWidget
            creatorId={user.username || 'trending_creator'}
            onOpenAdStudio={onOpenAdStudio}
          />
          <CreatorWalletView
            creatorId={user.username || 'trending_creator'}
            creatorVideos={creatorVideos}
            onOpenAdminPanel={() => {
              if (isAdminUnlocked) {
                setActiveTab('admin');
              } else {
                setShowAdminAuthModal(true);
              }
            }}
            onToast={onToast}
          />
        </div>
      )}

      {/* ================= TAB ADMIN: ADMIN CONTROLS & REWARD SETTINGS ================= */}
      {activeTab === 'admin' && isAdminUnlocked && (
        <div className="space-y-3">
          <div className="flex items-center justify-between px-2">
            <span className="text-xs text-purple-300 font-bold flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-pink-400" /> Admin Control Room Active
            </span>
            <button
              type="button"
              onClick={() => {
                setIsAdminUnlocked(false);
                try { sessionStorage.removeItem('trending_admin_unlocked'); } catch {}
                setActiveTab('creatorWallet');
                onToast('Admin session locked securely 🔒', 'info');
              }}
              className="px-3 py-1 rounded-xl bg-purple-900/60 hover:bg-rose-900/80 text-rose-300 border border-purple-700/50 text-[11px] font-bold transition-all cursor-pointer"
            >
              Lock Admin Session 🔒
            </button>
          </div>
          <AdminRewardPanel
            onClose={() => setActiveTab('creatorWallet')}
            onOpenAdStudio={onOpenAdStudio}
            onToast={onToast}
          />
        </div>
      )}

      {/* ================= TAB 0: TIME BONUS (समय पर बोनस) ================= */}
      {activeTab === 'timeBonus' && (
        <TimeBonusView
          user={user}
          usageSeconds={usageSeconds}
          onClaimMilestone={onClaimMilestone}
          onAddUsageTime={onAddUsageTime}
          onResetUsageTime={onResetUsageTime}
          onToast={onToast}
          onNavigateToWallet={() => setActiveTab('wallet')}
        />
      )}

      {/* ================= TAB 1: WALLET & PAYOUTS ================= */}
      {activeTab === 'wallet' && (
        <div className="space-y-4">
          {/* Balance Card */}
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#260f42] via-[#17092b] to-[#0c0517] p-5 sm:p-6 border border-amber-400/30 shadow-[0_0_25px_rgba(245,158,11,0.15)]">
            <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-amber-400/10 to-[#ff167f]/10 rounded-full blur-3xl pointer-events-none" />

            <div className="flex items-center justify-between text-xs text-zinc-400 font-semibold mb-2">
              <span className="flex items-center gap-1.5 text-amber-300 font-bold">
                <Wallet className="w-4 h-4" /> Available Coin Balance
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-extrabold border border-emerald-500/30">
                10 Coins = ₹1
              </span>
            </div>

            <div className="flex items-baseline gap-3 my-2">
              <span className="text-3xl sm:text-4xl font-black text-white tracking-tight">
                🪙{' '}
                {user.coins.toLocaleString('en-IN', {
                  minimumFractionDigits: Number.isInteger(user.coins) ? 0 : 2,
                  maximumFractionDigits: 2,
                })}
              </span>
              <span className="text-lg sm:text-xl font-black text-emerald-400">
                ≈ ₹{estimatedInr}
              </span>
            </div>

            {/* Quick Monetization Status Banner */}
            <div className="mt-4 pt-3 border-t border-purple-900/40 flex items-center justify-between text-xs text-zinc-300">
              <div className="flex items-center gap-1.5">
                <span className="text-amber-400 font-bold">Status:</span>
                {isMonetized ? (
                  <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/30 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> Monetized Partner 👑 (Unlimited Payouts)
                  </span>
                ) : (
                  <span className="text-amber-300 text-[11px] font-semibold flex items-center gap-1">
                    <span>⚠️ Unmonetized (Max ₹100 Payout)</span>
                  </span>
                )}
              </div>
              <button
                onClick={() => setActiveTab('monetization')}
                className="text-[11px] text-[#ff167f] hover:underline font-bold flex items-center gap-0.5"
              >
                Monetize Now →
              </button>
            </div>
          </div>

          {/* Withdrawal Rule Notice */}
          {!isMonetized ? (
            <div className="p-3.5 rounded-2xl bg-amber-950/40 border border-amber-500/40 flex items-start gap-2.5 text-xs text-amber-200">
              <AlertCircle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
              <div>
                <span className="font-bold text-white block">₹100 से अधिक निकालने के लिए चैनल Monetize करना होगा:</span>
                <p className="text-[11px] text-amber-300/90 mt-0.5 leading-relaxed">
                  बिना मोनेटाइजेशन के आप ₹10 से ₹100 तक निकाल सकते हैं। ₹100 से अधिक (जैसे ₹500, ₹1000) निकालने के लिए <b>1,00,000 Coins</b> या <b>5,000 फॉलोअर्स + 1,00,000 व्यूज</b> से चैनल मोनेटाइज करें।
                </p>
              </div>
            </div>
          ) : (
            <div className="p-3 rounded-2xl bg-emerald-950/40 border border-emerald-500/40 flex items-center gap-2 text-xs text-emerald-300">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
              <span><b>मोनेटाइज्ड पार्टनर:</b> आप ₹100 से अधिक की कोई भी राशि सीधे बैंक या UPI में निकाल सकते हैं!</span>
            </div>
          )}

          {/* Withdrawal Form */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#140b26] border border-purple-900/50 space-y-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="font-bold text-white text-sm sm:text-base flex items-center gap-2">
                <ArrowDownToLine className="w-4 h-4 text-[#ff167f]" /> Request Instant Payout
              </h3>
              <span className="text-[11px] text-amber-300 font-bold">
                {isMonetized ? 'Unlimited Limit' : 'Max ₹100 (Unmonetized)'}
              </span>
            </div>

            <form onSubmit={handleSubmitWithdraw} className="space-y-3.5">
              {/* Method Selector */}
              <div>
                <label className="text-xs font-medium text-zinc-300 block mb-1.5">
                  Select Payout Method
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setMethod('UPI')}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition-all ${
                      method === 'UPI'
                        ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] border-transparent text-white shadow-md'
                        : 'bg-[#1b0f33] border-purple-900/60 text-zinc-400 hover:text-white'
                    }`}
                  >
                    ⚡ UPI (GPay / PhonePe / Paytm)
                  </button>
                  <button
                    type="button"
                    onClick={() => setMethod('Bank Account')}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition-all ${
                      method === 'Bank Account'
                        ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] border-transparent text-white shadow-md'
                        : 'bg-[#1b0f33] border-purple-900/60 text-zinc-400 hover:text-white'
                    }`}
                  >
                    🏦 Bank Account Transfer
                  </button>
                </div>
              </div>

              {/* Payee Info */}
              <div>
                <label className="text-xs font-medium text-zinc-300 block mb-1">
                  {method === 'UPI' ? 'UPI ID (VPA)' : 'Bank Account No. & IFSC Code'}
                </label>
                <input
                  type="text"
                  value={payTo}
                  onChange={(e) => setPayTo(e.target.value)}
                  placeholder={
                    method === 'UPI'
                      ? 'e.g. yourname@oksbi or 9876543210@paytm'
                      : 'A/C: 501002349876 / IFSC: SBIN0001234'
                  }
                  className="w-full bg-[#0d0718] border border-purple-800/50 rounded-xl px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#ff167f]"
                />
              </div>

              {/* Amount In INR */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-medium text-zinc-300">
                    Withdrawal Amount (₹ INR)
                  </label>
                  {typeof amountInr === 'number' && amountInr > 0 && (
                    <span className="text-[11px] text-amber-300 font-bold">
                      Coins Required: {(amountInr * 10).toLocaleString()} 🪙
                    </span>
                  )}
                </div>
                <div className="relative">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400 font-bold text-sm">
                    ₹
                  </span>
                  <input
                    type="number"
                    min="10"
                    step="1"
                    value={amountInr}
                    onChange={(e) => setAmountInr(e.target.value ? Number(e.target.value) : '')}
                    placeholder={isMonetized ? "Enter amount (min ₹10)" : "Enter amount (min ₹10, max ₹100)"}
                    className="w-full bg-[#0d0718] border border-purple-800/50 rounded-xl pl-8 pr-3.5 py-2.5 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#ff167f]"
                  />
                </div>
                {!isMonetized && typeof amountInr === 'number' && amountInr > 100 && (
                  <p className="text-[11px] text-rose-400 font-bold mt-1">
                    ⚠️ ₹100 से अधिक निकालने के लिए चैनल Monetize होना चाहिए!
                  </p>
                )}
              </div>

              {/* Quick Amount Pills */}
              <div className="flex flex-wrap gap-2">
                {[
                  { inr: 10, coins: 100, label: '₹10', needsMonetize: false },
                  { inr: 50, coins: 500, label: '₹50', needsMonetize: false },
                  { inr: 100, coins: 1000, label: '₹100 (Max Non-Monetized)', needsMonetize: false },
                  { inr: 500, coins: 5000, label: '₹500 (Monetize Required)', needsMonetize: true },
                  { inr: 1000, coins: 10000, label: '₹1,000 (Monetize Required)', needsMonetize: true },
                ].map((item) => {
                  const isLocked = item.needsMonetize && !isMonetized;
                  return (
                    <button
                      key={item.inr}
                      type="button"
                      onClick={() => {
                        if (isLocked) {
                          onToast('₹100 से अधिक निकालने के लिए चैनल Monetize करना होगा!', 'info');
                          setActiveTab('monetization');
                        } else {
                          setAmountInr(item.inr);
                        }
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer ${
                        amountInr === item.inr
                          ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white shadow-md'
                          : isLocked
                          ? 'bg-[#180d2b] text-zinc-500 border border-purple-900/40 hover:text-amber-300'
                          : item.inr === 100
                          ? 'bg-purple-900/40 text-purple-200 border border-purple-700/50 hover:bg-purple-800/50'
                          : 'bg-[#20133b] hover:bg-[#2e1c52] text-purple-200 border border-purple-800/30'
                      }`}
                    >
                      <span>{item.label}</span>
                      {isLocked && <span className="text-[10px]">🔒</span>}
                    </button>
                  );
                })}
              </div>

              {/* Submit Button */}
              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-gradient-to-r from-[#ff167f] via-[#c026d3] to-[#7a35ff] hover:brightness-110 text-white font-black text-sm shadow-[0_0_20px_rgba(255,22,127,0.4)] active:scale-[0.98] transition-all flex items-center justify-center gap-2 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" /> Transfer to {method}
              </button>
            </form>
          </div>

          {/* Withdrawal History */}
          <div className="p-4 sm:p-5 rounded-2xl bg-[#140b26] border border-purple-900/50 space-y-3">
            <h3 className="font-bold text-white text-sm sm:text-base flex items-center gap-2">
              <Clock className="w-4 h-4 text-purple-400" /> Payout History
            </h3>

            {withdrawals.length === 0 ? (
              <div className="py-6 text-center text-xs text-zinc-500">
                No withdrawal requests yet. Earn coins and redeem your earnings!
              </div>
            ) : (
              <div className="space-y-2.5">
                {withdrawals.map((w) => (
                  <div
                    key={w.id}
                    className="p-3 rounded-xl bg-[#1b0f33] border border-purple-900/30 flex items-center justify-between text-xs"
                  >
                    <div>
                      <div className="font-bold text-white flex items-center gap-1.5">
                        <span>₹{w.amountInr}</span>
                        <span className="text-[10px] text-zinc-400 font-normal">
                          via {w.method} ({w.payTo})
                        </span>
                      </div>
                      <div className="text-[10px] text-zinc-400 mt-0.5">
                        🪙 {w.coinsDeducted} Coins • {w.date}
                      </div>
                    </div>

                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        w.status === 'Completed'
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-500/40'
                          : 'bg-amber-950 text-amber-300 border border-amber-500/40'
                      }`}
                    >
                      {w.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* ================= TAB 2: MONETIZATION ELIGIBILITY CRITERIA ================= */}
      {activeTab === 'monetization' && (
        <div className="space-y-4">
          {/* Main Criteria Box */}
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#2a0e4d] via-[#1a0833] to-[#0d041c] p-5 sm:p-6 border border-purple-700/60 shadow-2xl space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Award className="w-6 h-6 text-amber-400" />
                <div>
                  <h3 className="text-base sm:text-lg font-black text-white">
                    Creator Monetization Program
                  </h3>
                  <p className="text-[11px] text-amber-300">₹100 से अधिक निकासी के लिए मोनेटाइज अनिवार्य</p>
                </div>
              </div>
              {isMonetized ? (
                <span className="px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold border border-emerald-500/40 flex items-center gap-1">
                  <Check className="w-3.5 h-3.5" /> Monetized 👑
                </span>
              ) : (
                <span className="px-3 py-1 rounded-full bg-amber-500/20 text-amber-300 text-xs font-bold border border-amber-500/40">
                  {isEligible ? '✅ Eligible to Apply!' : '2 आसान रास्ते'}
                </span>
              )}
            </div>

            <p className="text-xs text-zinc-300 leading-relaxed">
              चैनल को मोनेटाइज करने के लिए आप नीचे दिए गए <b>दो विकल्पों (Option 1 या Option 2)</b> में से कोई भी एक पूरा कर सकते हैं। मोनेटाइज होते ही आप <b>₹100 से अधिक की असीमित निकासी</b> कर सकेंगे और <b>+50,000 Coins (₹500)</b> बोनस पाएंगे!
            </p>

            {/* OPTION 1: 100,000 Coins */}
            <div className={`p-4 rounded-2xl border transition-all ${
              isCoinEligible
                ? 'bg-amber-950/40 border-amber-400/60 shadow-lg'
                : 'bg-[#150a2b] border-purple-900/50'
            }`}>
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="font-extrabold text-amber-300 flex items-center gap-2">
                  <span className="w-5 h-5 rounded-full bg-amber-500/20 flex items-center justify-center text-amber-300 font-black text-[10px] border border-amber-500/40">1</span>
                  <span>विकल्प A: 1,00,000 Coins बैलेंस</span>
                </span>
                <span className="font-black text-amber-400">
                  {currentCoins.toLocaleString()} / {REQUIRED_COINS.toLocaleString()} 🪙 ({coinsProgress}%)
                </span>
              </div>
              {/* Progress Bar */}
              <div className="w-full h-2.5 bg-black/60 rounded-full overflow-hidden p-0.5 mb-1.5">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-300 rounded-full transition-all duration-500 shadow-[0_0_8px_#f59e0b]"
                  style={{ width: `${coinsProgress}%` }}
                />
              </div>
              <p className="text-[10px] text-zinc-400">
                {isCoinEligible
                  ? '✅ 1,00,000 Coins पूरा हुआ! (Option 1 Unlock)'
                  : `Option 1 पूरा करने के लिए ${(REQUIRED_COINS - currentCoins).toLocaleString()} और Coins चाहिए।`}
              </p>
            </div>

            {/* OR DIVIDER */}
            <div className="flex items-center gap-3 my-1">
              <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-purple-700 to-transparent" />
              <span className="px-3 py-0.5 rounded-full bg-purple-900/60 border border-purple-600/50 text-[11px] font-black text-purple-200 tracking-wider">
                अथवा (OR)
              </span>
              <div className="h-[1px] flex-1 bg-gradient-to-r from-transparent via-purple-700 to-transparent" />
            </div>

            {/* OPTION 2: 5,000 Followers + 100,000 Views */}
            <div className={`p-4 rounded-2xl border transition-all space-y-3 ${
              isViewFollowerEligible
                ? 'bg-emerald-950/40 border-emerald-400/60 shadow-lg'
                : 'bg-[#150a2b] border-purple-900/50'
            }`}>
              <div className="text-xs font-extrabold text-purple-200 flex items-center gap-2">
                <span className="w-5 h-5 rounded-full bg-purple-500/20 flex items-center justify-center text-purple-300 font-black text-[10px] border border-purple-500/40">2</span>
                <span>विकल्प B: 5,000 फॉलोअर्स + 1,00,000 वीडियो व्यूज</span>
              </div>

              {/* Views */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-zinc-300 flex items-center gap-1.5">
                    <Eye className="w-3.5 h-3.5 text-cyan-400" /> वीडियो व्यूज (100,000 Views)
                  </span>
                  <span className="font-black text-cyan-300">
                    {currentViews.toLocaleString()} / {REQUIRED_VIEWS.toLocaleString()} ({viewsProgress}%)
                  </span>
                </div>
                <div className="w-full h-2 bg-black/60 rounded-full overflow-hidden p-0.5">
                  <div
                    className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 rounded-full transition-all duration-500"
                    style={{ width: `${viewsProgress}%` }}
                  />
                </div>
              </div>

              {/* Followers */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-xs">
                  <span className="font-bold text-zinc-300 flex items-center gap-1.5">
                    <Users className="w-3.5 h-3.5 text-[#ff167f]" /> फॉलोअर्स (5,000 Followers)
                  </span>
                  <span className="font-black text-[#ff167f]">
                    {currentFollowers.toLocaleString()} / {REQUIRED_FOLLOWERS.toLocaleString()} ({followersProgress}%)
                  </span>
                </div>
                <div className="w-full h-2 bg-black/60 rounded-full overflow-hidden p-0.5">
                  <div
                    className="h-full bg-gradient-to-r from-[#ff167f] to-purple-600 rounded-full transition-all duration-500"
                    style={{ width: `${followersProgress}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Monetization Reward Guarantee */}
            <div className="p-3.5 rounded-2xl bg-gradient-to-r from-amber-950/60 via-purple-950/60 to-[#1e0a38] border border-amber-400/50 flex items-center justify-between text-xs text-amber-200 shadow-md">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-500 to-rose-500 flex items-center justify-center text-black font-black shrink-0 shadow-lg">
                  🪙
                </div>
                <div>
                  <h4 className="font-extrabold text-white text-xs sm:text-sm flex items-center gap-1.5">
                    <span>मोनेटाइजेशन रिवॉर्ड और अनलिमिटेड निकासी</span>
                  </h4>
                  <p className="text-[11px] text-amber-300/90 mt-0.5">
                    मोनेटाइज होने पर सीधे <b>+50,000 Coins (₹500 Cash)</b> बोनस और <b>₹100 से अधिक</b> की निकासी अनलॉक होगी।
                  </p>
                </div>
              </div>
              <div className="text-right shrink-0">
                <span className="px-2.5 py-1 bg-amber-500/30 border border-amber-400/50 rounded-xl text-xs font-black text-amber-300 block">
                  +50k 🪙
                </span>
                <span className="text-[11px] text-emerald-400 font-bold mt-0.5 block">
                  = ₹500.00
                </span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="pt-2 space-y-2">
              {isMonetized ? (
                <div className="p-3 bg-emerald-950/60 border border-emerald-500/50 rounded-2xl text-center text-xs text-emerald-300 font-bold flex items-center justify-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  आपका चैनल सफलतापूर्वक Monetized है! आप ₹100 से अधिक की असीमित निकासी कर सकते हैं।
                </div>
              ) : (
                <button
                  onClick={handleApplyMonetization}
                  disabled={!isEligible}
                  className={`w-full py-3.5 rounded-2xl font-black text-sm transition-all flex items-center justify-center gap-2 shadow-lg cursor-pointer ${
                    isEligible
                      ? 'bg-gradient-to-r from-amber-400 via-rose-500 to-[#ff167f] text-black font-black shadow-[0_0_20px_rgba(245,158,11,0.5)] active:scale-95 hover:brightness-110'
                      : 'bg-[#211138] text-zinc-500 border border-purple-900/40 cursor-not-allowed'
                  }`}
                >
                  <Award className="w-4 h-4" />
                  {isEligible
                    ? '🎉 Apply Now & Unlock > ₹100 Payouts (+50k Coins Bonus)'
                    : '1,00,000 Coins अथवा (5k Followers + 100k Views) पर मोनेटाइज करें'}
                </button>
              )}

              {/* Demo Helper Buttons to Test Instant Eligibility */}
              {!isMonetized && !isEligible && (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    onClick={handleBoostCoinsMonetize}
                    className="py-2 px-2.5 rounded-xl bg-amber-950/40 hover:bg-amber-900/60 border border-amber-800/40 text-amber-300 text-[10px] sm:text-[11px] font-bold flex items-center justify-center gap-1 transition-colors"
                  >
                    <Zap className="w-3 h-3 text-amber-400" />
                    Test 1: +100k Coins
                  </button>
                  <button
                    onClick={handleBoostSampleMetrics}
                    className="py-2 px-2.5 rounded-xl bg-purple-950/60 hover:bg-purple-900/80 border border-purple-800/40 text-purple-300 text-[10px] sm:text-[11px] font-bold flex items-center justify-center gap-1 transition-colors"
                  >
                    <Zap className="w-3 h-3 text-purple-400" />
                    Test 2: +5k Follow & 100k Views
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ================= TAB 3: EARNINGS ESTIMATOR CALCULATOR ================= */}
      {activeTab === 'calculator' && (
        <div className="p-5 rounded-3xl bg-[#140b26] border border-purple-900/50 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <h3 className="font-bold text-white text-sm sm:text-base flex items-center gap-2">
              <Calculator className="w-4 h-4 text-[#ff167f]" /> Monetization Calculator (100🪙 = ₹1)
            </h3>
            <span className="text-[10px] text-zinc-400">Live Estimates</span>
          </div>

          <p className="text-xs text-zinc-400">
            Coins और Views के अनुसार अपनी कमाई (INR) कैलकुलेट करें:
          </p>

          {/* Quick Preset Buttons */}
          <div className="flex flex-wrap gap-1.5">
            {[
              { val: 10000, label: '10k (₹100)' },
              { val: 50000, label: '50k (₹500 Monetize ⭐)', highlight: true },
              { val: 100000, label: '100k (₹1,000)' },
              { val: 500000, label: '500k (₹5,000)' },
              { val: 1000000, label: '1M (₹10,000)' },
            ].map((p) => (
              <button
                key={p.val}
                type="button"
                onClick={() => setCalcViews(p.val)}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-all active:scale-95 ${
                  calcViews === p.val
                    ? 'bg-[#ff167f] text-white shadow-md'
                    : p.highlight
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-400/50 font-black'
                    : 'bg-[#20103b] text-purple-200 border border-purple-800/30'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-bold">
              <span className="text-zinc-300">Video Views / Coins:</span>
              <span className="text-lg font-black text-cyan-400">
                {calcViews.toLocaleString()} Views / Coins
              </span>
            </div>

            <input
              type="range"
              min="10000"
              max="1000000"
              step="10000"
              value={calcViews}
              onChange={(e) => setCalcViews(Number(e.target.value))}
              className="w-full accent-[#ff167f] cursor-pointer"
            />

            <div className="flex justify-between text-[10px] text-zinc-500">
              <span>10K Views</span>
              <span className="text-amber-300 font-bold">50K (₹500)</span>
              <span>100K Views</span>
              <span>1M Views</span>
            </div>
          </div>

          {/* Calculated Output Card */}
          <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-[#1d0f38] border border-purple-800/40">
            <div>
              <span className="text-[10px] text-zinc-400 uppercase tracking-wider block">
                Estimated Coins
              </span>
              <span className="text-lg sm:text-xl font-black text-amber-400">
                🪙 {calcViews.toLocaleString()}
              </span>
            </div>

            <div>
              <span className="text-[10px] text-zinc-400 uppercase tracking-wider block">
                Cash Payout (INR)
              </span>
              <span className="text-lg sm:text-xl font-black text-emerald-400">
                ₹{(calcViews / 10).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>
          </div>

          <div className="p-3 bg-[#0d0718] rounded-xl border border-purple-900/30 text-[11px] text-zinc-400 space-y-1">
            <p className="font-bold text-white flex items-center gap-1">
              <Flame className="w-3.5 h-3.5 text-[#ff167f]" /> 5,000 Coins = ₹500.00 Monetization Milestone:
            </p>
            <p>
              जब आपके पास <b>5,000 Coins</b> होते हैं, तो आपको <b>₹500.00 Cash</b> सीधे UPI (Google Pay, PhonePe, Paytm) या Bank Account में मिल जाता है।
            </p>
          </div>
        </div>
      )}

      {/* Secure Admin Authentication Modal */}
      <AdminAuthModal
        isOpen={showAdminAuthModal}
        onClose={() => setShowAdminAuthModal(false)}
        user={user}
        onAdminAuthenticated={() => {
          setIsAdminUnlocked(true);
          try {
            sessionStorage.setItem('trending_admin_unlocked', 'true');
          } catch {}
          setActiveTab('admin');
        }}
        onToast={onToast}
      />
    </div>
  );
};
