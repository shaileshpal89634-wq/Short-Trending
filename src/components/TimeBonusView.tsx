import React from 'react';
import {
  Clock,
  Coins,
  Gift,
  CheckCircle2,
  Sparkles,
  Zap,
  TrendingUp,
  Award,
  Flame,
  ArrowRight,
  ShieldCheck,
  Play,
  RotateCcw,
} from 'lucide-react';
import { UserProfile } from '../types';
import { TIME_BONUS_MILESTONES } from '../data/timeBonusData';
import confetti from 'canvas-confetti';

interface TimeBonusViewProps {
  user: UserProfile;
  usageSeconds: number;
  onClaimMilestone: (hours: number, coins: number) => void;
  onAddUsageTime: (additionalSeconds: number) => void;
  onResetUsageTime?: () => void;
  onToast: (msg: string, type?: 'success' | 'error' | 'info' | 'coin') => void;
  onNavigateToWallet?: () => void;
}

export const TimeBonusView: React.FC<TimeBonusViewProps> = ({
  user,
  usageSeconds,
  onClaimMilestone,
  onAddUsageTime,
  onResetUsageTime,
  onToast,
  onNavigateToWallet,
}) => {
  const claimedList = user.claimedTimeMilestones || [];
  const currentHours = usageSeconds / 3600;

  // Format Coins with decimal support (e.g. 208.33, 1,041.67, 5,000)
  const formatCoins = (coins: number) =>
    Number(coins).toLocaleString('en-IN', {
      minimumFractionDigits: Number.isInteger(coins) ? 0 : 2,
      maximumFractionDigits: 2,
    });

  // Format HH:MM:SS
  const formatTime = (totalSec: number) => {
    const hrs = Math.floor(totalSec / 3600);
    const mins = Math.floor((totalSec % 3600) / 60);
    const secs = totalSec % 60;
    return `${hrs.toString().padStart(2, '0')}:${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Find next unclaimed milestone
  const nextMilestone = TIME_BONUS_MILESTONES.find(
    (m) => !claimedList.includes(m.hours) && currentHours < m.hours
  ) || TIME_BONUS_MILESTONES.find((m) => !claimedList.includes(m.hours));

  // Count unclaimed ready-to-claim milestones
  const claimableMilestones = TIME_BONUS_MILESTONES.filter(
    (m) => currentHours >= m.hours && !claimedList.includes(m.hours)
  );

  // Calculate next milestone progress
  const targetHours = nextMilestone ? nextMilestone.hours : 24;
  const progressPercent = Math.min(100, Math.round((currentHours / targetHours) * 100));

  // Remaining time to next milestone in seconds
  const remainingSeconds = nextMilestone
    ? Math.max(0, Math.round(nextMilestone.hours * 3600 - usageSeconds))
    : 0;
  const remainingMins = Math.ceil(remainingSeconds / 60);

  const handleClaim = (hours: number, coins: number, label: string) => {
    if (currentHours < hours) {
      onToast(`Need to use app for ${label} to unlock this bonus!`, 'error');
      return;
    }
    if (claimedList.includes(hours)) {
      onToast(`You have already claimed the ${label} bonus!`, 'info');
      return;
    }

    confetti({
      particleCount: 120,
      spread: 80,
      origin: { y: 0.6 },
      colors: ['#ff167f', '#fbbf24', '#7a35ff', '#10b981'],
    });

    onClaimMilestone(hours, coins);
    onToast(`🎉 +${formatCoins(coins)} Coins Claimed for ${label} usage! 🪙 (₹${(coins / 100).toFixed(2)})`, 'coin');
  };

  const handleClaimAll = () => {
    if (claimableMilestones.length === 0) return;
    
    let totalCoins = 0;
    claimableMilestones.forEach((m) => {
      totalCoins += m.coins;
      onClaimMilestone(m.hours, m.coins);
    });
    totalCoins = Math.round(totalCoins * 100) / 100;

    confetti({
      particleCount: 200,
      spread: 100,
      origin: { y: 0.5 },
      colors: ['#ff167f', '#fbbf24', '#7a35ff', '#10b981'],
    });

    onToast(`🎉 All claimable bonuses collected! +${formatCoins(totalCoins)} Coins added! 🪙`, 'coin');
  };

  return (
    <div className="space-y-4 animate-in fade-in duration-200">
      {/* ⏱️ Main Hero Card: Live Active Timer & Next Milestone */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#2c0f4f] via-[#1a0833] to-[#0d041c] p-5 sm:p-6 border border-amber-400/40 shadow-[0_0_30px_rgba(245,158,11,0.15)]">
        <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-br from-amber-400/15 via-[#ff167f]/15 to-transparent rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-500 to-rose-500 flex items-center justify-center text-white shadow-lg shadow-amber-500/30">
              <Clock className="w-5 h-5 animate-pulse" />
            </div>
            <div>
              <h3 className="text-base sm:text-lg font-black text-white flex items-center gap-1.5">
                <span>समय पर बोनस</span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-400/40 font-bold">
                  Time Bonus
                </span>
              </h3>
              <p className="text-[11px] text-purple-200">Watch & Use to Earn Real Cash Coins</p>
            </div>
          </div>

          <div className="text-right">
            <span className="text-[10px] text-zinc-400 uppercase tracking-wider block">Live Timer</span>
            <span className="font-mono font-black text-lg sm:text-xl text-amber-300 drop-shadow-[0_0_8px_rgba(245,158,11,0.6)]">
              {formatTime(usageSeconds)}
            </span>
          </div>
        </div>

        {/* Current Active Hours Summary */}
        <div className="mt-4 p-4 rounded-2xl bg-[#120624]/80 border border-purple-900/50 backdrop-blur-md space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="text-zinc-300 font-semibold flex items-center gap-1.5">
              <Flame className="w-4 h-4 text-[#ff167f]" />
              कुल उपयोग समय: <b className="text-white">{currentHours.toFixed(2)} घंटे ({Math.floor(usageSeconds / 60)} मिनट)</b>
            </span>
            {nextMilestone && (
              <span className="text-[11px] font-bold text-amber-300">
                अगला: {nextMilestone.labelHindi} (+{formatCoins(nextMilestone.coins)} 🪙)
              </span>
            )}
          </div>

          {/* Progress Bar */}
          <div className="w-full h-3 bg-black/60 rounded-full overflow-hidden p-0.5">
            <div
              className="h-full bg-gradient-to-r from-[#ff167f] via-amber-400 to-emerald-400 rounded-full transition-all duration-500 shadow-[0_0_10px_#fbbf24]"
              style={{ width: `${progressPercent}%` }}
            />
          </div>

          <div className="flex items-center justify-between text-[10px] text-zinc-400">
            <span>0 घंटे</span>
            <span>
              {remainingSeconds > 0
                ? `⏳ ${remainingMins} मिनट शेष (${nextMilestone?.labelHindi || ''} के लिए)`
                : '✅ सभी स्तर अनलॉक!'}
            </span>
            <span>24 घंटे (Max 10,000 🪙 = ₹100)</span>
          </div>
        </div>

        {/* Batch Claim Banner if available */}
        {claimableMilestones.length > 0 && (
          <div className="mt-4 p-3 rounded-2xl bg-gradient-to-r from-emerald-500/20 via-amber-500/20 to-purple-500/20 border border-emerald-400/50 flex items-center justify-between shadow-lg animate-bounce">
            <div className="flex items-center gap-2">
              <Gift className="w-5 h-5 text-amber-300 shrink-0" />
              <div>
                <h4 className="text-xs font-black text-white">
                  🎉 {claimableMilestones.length} बोनस रिवॉर्ड क्लेम के लिए तैयार!
                </h4>
                <p className="text-[10px] text-emerald-300">
                  +{formatCoins(Math.round(claimableMilestones.reduce((acc, curr) => acc + curr.coins, 0) * 100) / 100)} Coins तुरंत बैलेंस में जोड़ें
                </p>
              </div>
            </div>
            <button
              onClick={handleClaimAll}
              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 text-white text-xs font-black shadow-md cursor-pointer active:scale-95 transition-transform"
            >
              Claim All 🎁
            </button>
          </div>
        )}
      </div>

      {/* 📊 Official Time Bonus Milestone Table */}
      <div className="p-4 sm:p-5 rounded-3xl bg-[#140b26] border border-purple-900/50 space-y-3.5 shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-extrabold text-white text-sm sm:text-base flex items-center gap-2">
              <Coins className="w-4 h-4 text-amber-400" /> घंटा का समय यूज़ बोनस (Hourly Usage Bonus)
            </h3>
            <p className="text-[11px] text-zinc-400">प्रति घंटे लगभग 416.67 Coins • 24 घंटे = 10,000 Coins (₹100.00)</p>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-purple-900/40 text-purple-300 text-[10px] font-bold border border-purple-800/40">
            24 घंटे: 10,000 🪙 (₹100)
          </span>
        </div>

        {/* Milestone Rows */}
        <div className="space-y-2">
          {TIME_BONUS_MILESTONES.map((m) => {
            const isUnlocked = currentHours >= m.hours;
            const isClaimed = claimedList.includes(m.hours);
            const isNext = nextMilestone?.hours === m.hours && !isUnlocked;

            return (
              <div
                key={m.hours}
                className={`p-3 sm:p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-2 ${
                  isClaimed
                    ? 'bg-[#100920]/80 border-purple-900/30 opacity-75'
                    : isUnlocked
                    ? 'bg-gradient-to-r from-amber-950/40 via-purple-950/40 to-[#1b0a33] border-amber-400/60 shadow-[0_0_15px_rgba(245,158,11,0.2)]'
                    : isNext
                    ? 'bg-[#1a0f30] border-purple-600/50'
                    : 'bg-[#120724]/60 border-purple-950/40 opacity-60'
                }`}
              >
                {/* Left: Hours & Label */}
                <div className="flex items-center gap-2.5 sm:gap-3">
                  <div
                    className={`w-8 h-8 rounded-xl flex items-center justify-center font-bold text-xs shrink-0 ${
                      isClaimed
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : isUnlocked
                        ? 'bg-gradient-to-br from-amber-400 to-rose-500 text-black shadow-md'
                        : 'bg-[#20103b] text-purple-300 border border-purple-800/40'
                    }`}
                  >
                    {isClaimed ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    ) : (
                      <span>{m.hours}h</span>
                    )}
                  </div>

                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="font-extrabold text-xs sm:text-sm text-white">
                        {m.labelHindi}
                      </span>
                      <span className="text-[10px] text-zinc-400 font-medium">({m.labelEn})</span>
                    </div>
                    <div className="text-[10px] text-zinc-400 flex flex-wrap items-center gap-1.5 sm:gap-2 mt-0.5">
                      <span className="text-amber-400 font-bold">उस घंटे: +{formatCoins(m.coins)} 🪙</span>
                      <span>•</span>
                      <span className="text-purple-300 font-medium">कुल: {m.cumulativeCoins?.toLocaleString() || m.coins} 🪙</span>
                      <span>•</span>
                      <span className="text-emerald-400 font-semibold">₹{(m.cumulativeInr || m.inrValue).toFixed(2)} Cash</span>
                    </div>
                  </div>
                </div>

                {/* Right Action: Claim / Status Button */}
                <div>
                  {isClaimed ? (
                    <span className="px-3 py-1.5 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-300 text-xs font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> प्राप्त हुआ
                    </span>
                  ) : isUnlocked ? (
                    <button
                      onClick={() => handleClaim(m.hours, m.coins, m.labelHindi)}
                      className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 via-rose-500 to-[#ff167f] text-black hover:brightness-110 font-black text-xs shadow-[0_0_12px_rgba(245,158,11,0.5)] active:scale-95 transition-transform flex items-center gap-1 cursor-pointer"
                    >
                      <Gift className="w-3.5 h-3.5 text-black" /> क्लेम करें
                    </button>
                  ) : (
                    <div className="text-right">
                      <span className="px-2.5 py-1 rounded-xl bg-[#0e051c] border border-purple-900/40 text-zinc-500 text-[11px] font-semibold block">
                        🔒 लॉक
                      </span>
                      <span className="text-[9px] text-zinc-500 mt-0.5 block">
                        {Math.max(0, Math.ceil((m.hours * 3600 - usageSeconds) / 60))}m बाकी
                      </span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {/* Total Summary Footer */}
        <div className="p-3.5 rounded-2xl bg-gradient-to-r from-[#210c3d] via-[#1a0930] to-[#120624] border border-amber-500/30 flex items-center justify-between text-xs">
          <div>
            <span className="text-zinc-300 font-bold block">24 घंटे पूरा करने पर कुल बोनस</span>
            <span className="text-[10px] text-zinc-400">प्रतिदिन 24 घंटे उपयोग पर कुल 10,000 Coins (₹100.00) जीतें</span>
          </div>
          <div className="text-right">
            <span className="font-black text-sm text-amber-300">🪙 10,000 Coins</span>
            <span className="text-[11px] text-emerald-400 font-bold block">₹100.00 Cash</span>
          </div>
        </div>
      </div>

      {/* ⚡ Quick Simulation & Time Adjustment Tool (समय घटाना और बढ़ाना) */}
      <div className="p-4 rounded-3xl bg-[#100722] border border-purple-900/40 space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-purple-200 flex items-center gap-1.5">
            <Zap className="w-3.5 h-3.5 text-amber-400" />
            समय घटाना व बढ़ाना (Time Control & Simulator)
          </span>
          {onResetUsageTime && (
            <button
              onClick={onResetUsageTime}
              className="text-[11px] text-zinc-400 hover:text-rose-400 flex items-center gap-1 px-2 py-1 rounded-lg bg-[#1a0c2e] border border-purple-900/40"
            >
              <RotateCcw className="w-3 h-3" /> समय 0 पर रीसेट
            </button>
          )}
        </div>
        <p className="text-[10px] text-zinc-400">
          टेस्टिंग और समय एडजस्ट करने के लिए समय को सीधे घटाएं या बढ़ाएं:
        </p>

        {/* 🔻 समय घटाएं (Decrease Time) */}
        <div className="space-y-1.5">
          <div className="text-[10px] font-bold text-rose-300 flex items-center gap-1">
            <span>🔻 समय घटाएं (Decrease Time):</span>
          </div>
          <div className="grid grid-cols-4 gap-1.5">
            <button
              onClick={() => {
                onAddUsageTime(-1800);
                onToast('🔻 -30 मिनट समय घटाया गया', 'info');
              }}
              className="py-1.5 px-2 rounded-xl bg-rose-950/40 hover:bg-rose-900/50 text-[11px] font-bold text-rose-300 border border-rose-900/50 active:scale-95 transition-transform"
            >
              -30m
            </button>
            <button
              onClick={() => {
                onAddUsageTime(-3600);
                onToast('🔻 -1 घंटा समय घटाया गया', 'info');
              }}
              className="py-1.5 px-2 rounded-xl bg-rose-950/40 hover:bg-rose-900/50 text-[11px] font-bold text-rose-300 border border-rose-900/50 active:scale-95 transition-transform"
            >
              -1h
            </button>
            <button
              onClick={() => {
                onAddUsageTime(-3600 * 6);
                onToast('🔻 -6 घंटे समय घटाया गया', 'info');
              }}
              className="py-1.5 px-2 rounded-xl bg-rose-950/40 hover:bg-rose-900/50 text-[11px] font-bold text-rose-300 border border-rose-900/50 active:scale-95 transition-transform"
            >
              -6h
            </button>
            <button
              onClick={() => {
                onAddUsageTime(-3600 * 12);
                onToast('🔻 -12 घंटे समय घटाया गया', 'info');
              }}
              className="py-1.5 px-2 rounded-xl bg-rose-950/40 hover:bg-rose-900/50 text-[11px] font-bold text-rose-300 border border-rose-900/50 active:scale-95 transition-transform"
            >
              -12h
            </button>
          </div>
        </div>

        {/* 🔺 समय बढ़ाएं (Increase Time) - Matching all user tiers */}
        <div className="space-y-1.5">
          <div className="text-[10px] font-bold text-emerald-300 flex items-center justify-between">
            <span>🔺 समय बढ़ाएं (Quick Milestone Jump):</span>
            <span className="text-[10px] text-zinc-400">1h = ~416.67 🪙</span>
          </div>
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-1.5">
            {[
              { h: 1, label: '+1h', coins: '417' },
              { h: 2, label: '+2h', coins: '834' },
              { h: 3, label: '+3h', coins: '1,250' },
              { h: 4, label: '+4h', coins: '1,667' },
              { h: 5, label: '+5h', coins: '2,083' },
              { h: 6, label: '+6h', coins: '2,500' },
              { h: 12, label: '+12h', coins: '5,000' },
              { h: 18, label: '+18h', coins: '7,500' },
              { h: 24, label: '+24h', coins: '10,000' },
            ].map((item) => (
              <button
                key={item.h}
                onClick={() => {
                  onAddUsageTime(3600 * item.h);
                  onToast(`⚡ +${item.h} घंटा समय जोड़ा गया! (${item.coins} Coins Milestone)`, 'success');
                }}
                className={`py-1.5 px-1.5 rounded-xl text-[11px] font-bold border active:scale-95 transition-transform text-center flex flex-col items-center justify-center ${
                  item.h === 24
                    ? 'bg-gradient-to-r from-amber-500 to-rose-500 text-black font-black col-span-3 sm:col-span-1 shadow-md'
                    : 'bg-[#20103b] hover:bg-[#2e1754] text-amber-300 border-amber-500/30'
                }`}
              >
                <span>{item.label}</span>
                <span className="text-[9px] opacity-80">{item.coins} 🪙</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
