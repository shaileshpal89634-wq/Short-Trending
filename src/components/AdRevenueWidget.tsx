import React, { useState, useEffect } from 'react';
import {
  Megaphone,
  TrendingUp,
  Eye,
  MousePointerClick,
  RefreshCw,
  Calendar,
  Sparkles,
  CheckCircle2,
  AlertCircle,
  IndianRupee,
  Layers,
} from 'lucide-react';
import { AdRevenueSummary } from '../types/ads';
import { WalletApiService } from '../services/walletApi';

interface AdRevenueWidgetProps {
  creatorId: string;
  onOpenAdStudio?: () => void;
}

export const AdRevenueWidget: React.FC<AdRevenueWidgetProps> = ({
  creatorId,
  onOpenAdStudio,
}) => {
  const [segment, setSegment] = useState<'daily' | 'monthly'>('daily');
  const [summary, setSummary] = useState<AdRevenueSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const fetchSummary = async (showSpin = false) => {
    if (showSpin) setRefreshing(true);
    try {
      const data = await WalletApiService.getAdRevenueSummary(creatorId);
      if (data) setSummary(data);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchSummary();
    const timer = setInterval(() => {
      fetchSummary(false);
    }, 10000);
    return () => clearInterval(timer);
  }, [creatorId]);

  const activeStats = summary ? (segment === 'daily' ? summary.daily : summary.monthly) : null;

  return (
    <div className="rounded-3xl bg-gradient-to-br from-[#1f0c3a] via-[#130724] to-[#0a0414] border border-pink-500/35 p-4 sm:p-5 shadow-[0_0_28px_rgba(255,22,127,0.16)] space-y-4">
      {/* Header Row */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-[#ff167f] to-[#7a35ff] flex items-center justify-center text-white shadow-lg">
            <Megaphone className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm sm:text-base font-black text-white tracking-tight">
                Ad-Revenue
              </h3>
              <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-black border border-emerald-500/40 flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                LIVE
              </span>
            </div>
            <p className="text-[11px] text-purple-300">
              Real-time accumulated earnings from integrated ad providers
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          {/* Daily / Monthly Segmented Control */}
          <div className="flex items-center bg-black/50 border border-purple-800/50 rounded-xl p-0.5 text-[11px] font-bold">
            <button
              type="button"
              onClick={() => setSegment('daily')}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
                segment === 'daily'
                  ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white shadow-sm'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Calendar className="w-3 h-3" />
              <span>Daily</span>
            </button>
            <button
              type="button"
              onClick={() => setSegment('monthly')}
              className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer flex items-center gap-1 ${
                segment === 'monthly'
                  ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white shadow-sm'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <TrendingUp className="w-3 h-3" />
              <span>Monthly</span>
            </button>
          </div>

          <button
            type="button"
            onClick={() => fetchSummary(true)}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
            title="Refresh Ad-Revenue"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-pink-400' : ''}`} />
          </button>
        </div>
      </div>

      {loading && !summary ? (
        <div className="py-6 text-center text-xs text-zinc-400">
          Loading real-time ad-revenue metrics...
        </div>
      ) : summary && activeStats ? (
        <>
          {/* Primary Accumulated Earnings Highlight */}
          <div className="grid grid-cols-2 gap-2.5">
            <div className="p-3.5 rounded-2xl bg-black/45 border border-emerald-500/30 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-emerald-300 flex items-center gap-1">
                <IndianRupee className="w-3 h-3" />
                {segment === 'daily' ? 'Today Creator Ad Share' : 'Monthly Creator Ad Share'}
              </span>
              <div className="text-xl sm:text-2xl font-black text-white">
                ₹{activeStats.creatorShareInr.toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </div>
              <div className="text-[11px] font-bold text-amber-300">
                🪙 {activeStats.coinsEarned.toLocaleString('en-IN')} Coins ({summary.revenueSplit.creatorPct}% Share)
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-black/45 border border-purple-500/30 space-y-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-purple-300 flex items-center gap-1">
                <Eye className="w-3 h-3 text-pink-400" />
                {segment === 'daily' ? 'Daily Ad Views & Clicks' : 'Monthly Ad Views & Clicks'}
              </span>
              <div className="text-xl sm:text-2xl font-black text-white">
                {activeStats.views.toLocaleString('en-IN')}
              </div>
              <div className="text-[11px] text-zinc-300 flex items-center gap-2">
                <span className="text-pink-300 font-bold flex items-center gap-0.5">
                  <MousePointerClick className="w-3 h-3" />
                  {activeStats.clicks.toLocaleString('en-IN')} clicks
                </span>
                <span>•</span>
                <span className="text-emerald-300 font-bold">{activeStats.ctrPct}% CTR</span>
              </div>
            </div>
          </div>

          {/* Secondary Stats Strip: Gross Pool, eCPM, Split */}
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
              <span className="text-[10px] text-zinc-400 block">Gross Pool</span>
              <span className="text-xs sm:text-sm font-black text-white">
                ₹{activeStats.grossInr.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
              </span>
            </div>
            <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
              <span className="text-[10px] text-zinc-400 block">Avg eCPM</span>
              <span className="text-xs sm:text-sm font-black text-cyan-300">
                ₹{activeStats.eCpmInr.toFixed(2)}
              </span>
            </div>
            <div className="p-2.5 rounded-xl bg-white/5 border border-white/10">
              <span className="text-[10px] text-zinc-400 block">Policy Split</span>
              <span className="text-xs sm:text-sm font-black text-pink-300">
                {summary.revenueSplit.creatorPct}/{summary.revenueSplit.musicPct}/{summary.revenueSplit.platformPct}
              </span>
            </div>
          </div>

          {/* Integrated Advertising Providers Breakdown */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px] font-black text-white/80 uppercase tracking-wider">
              <span className="flex items-center gap-1.5">
                <Layers className="w-3.5 h-3.5 text-pink-400" />
                Integrated Ad Providers ({segment === 'daily' ? 'Daily' : 'Monthly'})
              </span>
              <span className="text-[10px] text-emerald-300 font-bold">
                {summary.activeCampaignsCount} Active Campaigns
              </span>
            </div>

            <div className="space-y-1.5">
              {summary.byProvider.map((item) => {
                const earned = segment === 'daily' ? item.dailyEarningsInr : item.monthlyEarningsInr;
                return (
                  <div
                    key={item.provider}
                    className="p-2.5 rounded-xl bg-black/40 border border-white/10 flex items-center justify-between gap-2 text-xs"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className="font-bold text-white truncate">{item.label}</span>
                        {item.status === 'LIVE_TRACKING' ? (
                          <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-bold border border-emerald-500/30 flex items-center gap-0.5">
                            <CheckCircle2 className="w-2.5 h-2.5" /> Tracked
                          </span>
                        ) : (
                          <span className="px-1.5 py-0.2 rounded bg-amber-500/20 text-amber-300 text-[9px] font-bold border border-amber-500/30 flex items-center gap-0.5">
                            <AlertCircle className="w-2.5 h-2.5" /> Key: {item.envVarHint}
                          </span>
                        )}
                      </div>
                      <span className="text-[10px] text-zinc-400">
                        {item.campaignsCount} campaign{item.campaignsCount !== 1 ? 's' : ''} • {item.impressions.toLocaleString('en-IN')} views • {item.clicks.toLocaleString('en-IN')} clicks
                      </span>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="font-black text-emerald-400 block">
                        ₹{earned.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                      </span>
                      <span className="text-[9px] text-zinc-400">
                        {segment === 'daily' ? 'today' : 'this month'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Placement Distribution + Ads Studio Trigger */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-purple-900/40">
            <div className="flex flex-wrap gap-1.5">
              {summary.byPlacement.slice(0, 3).map((pl) => {
                const amt = segment === 'daily' ? pl.dailyEarningsInr : pl.monthlyEarningsInr;
                return (
                  <span
                    key={pl.placement}
                    className="px-2 py-1 rounded-lg bg-purple-950/60 border border-purple-800/40 text-[10px] font-bold text-purple-200"
                  >
                    {pl.label}: <b className="text-emerald-300">₹{amt.toFixed(0)}</b>
                  </span>
                );
              })}
            </div>

            {onOpenAdStudio && (
              <button
                type="button"
                onClick={onOpenAdStudio}
                className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#ff167f] to-[#7a35ff] hover:brightness-110 text-white text-[11px] font-black flex items-center gap-1 shadow-md cursor-pointer active:scale-95 transition-all"
              >
                <Sparkles className="w-3 h-3" />
                <span>Ads Studio (विज्ञापन चलाएं)</span>
              </button>
            )}
          </div>
        </>
      ) : (
        <div className="p-4 rounded-2xl bg-black/40 border border-white/10 text-xs text-zinc-400 text-center">
          Ad-revenue tracker unavailable right now.
        </div>
      )}
    </div>
  );
};
