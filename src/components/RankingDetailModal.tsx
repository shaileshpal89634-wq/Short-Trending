import React, { useState, useEffect } from 'react';
import { 
  X, Play, Pause, TrendingUp, Sparkles, Flame, Eye, Film, 
  Share2, ArrowUpRight, Zap, CheckCircle2, Award, Calendar, 
  BarChart3, Coins, MessageSquare, Music
} from 'lucide-react';
import { RankingItem } from '../types';
import { audioPreviewEngine } from '../utils/audioPreview';
import confetti from 'canvas-confetti';

interface RankingDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: RankingItem | null;
  userCoins: number;
  onBoostWithCoins: (item: RankingItem, amount: number) => void;
  onUseSoundOrTopic: (item: RankingItem) => void;
  onOpenShareCard: (item: RankingItem) => void;
}

export const RankingDetailModal: React.FC<RankingDetailModalProps> = ({
  isOpen,
  onClose,
  item,
  userCoins,
  onBoostWithCoins,
  onUseSoundOrTopic,
  onOpenShareCard,
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [activeAudioId, setActiveAudioId] = useState<string | null>(null);
  const [boostSuccess, setBoostSuccess] = useState(false);

  useEffect(() => {
    const unsub = audioPreviewEngine.subscribe((id, playing) => {
      setActiveAudioId(id);
      setIsPlaying(playing && id === item?.id);
    });
    return () => unsub();
  }, [item]);

  if (!isOpen || !item) return null;

  const isAudioActive = isPlaying && activeAudioId === item.id;

  const handleToggleAudio = () => {
    audioPreviewEngine.togglePlay(item.id, item.audioSynthPattern);
  };

  const handleBoost = (coinsAmt: number) => {
    if (userCoins < coinsAmt) return;
    onBoostWithCoins(item, coinsAmt);
    setBoostSuccess(true);
    confetti({
      particleCount: 50,
      spread: 60,
      origin: { y: 0.7 },
      colors: ['#f59e0b', '#ff167f', '#a855f7'],
    });
    setTimeout(() => setBoostSuccess(false), 2200);
  };

  const rankBadgeColor =
    item.rank === 1
      ? 'from-amber-400 to-yellow-600 text-black shadow-amber-500/40'
      : item.rank === 2
      ? 'from-slate-200 to-zinc-400 text-black shadow-slate-400/40'
      : item.rank === 3
      ? 'from-amber-600 to-orange-700 text-white shadow-amber-700/40'
      : 'from-purple-900/80 to-purple-950/80 text-purple-200 border border-purple-700/40';

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/80 backdrop-blur-md animate-in fade-in duration-200 p-0 sm:p-4">
      <div 
        className="w-full max-w-lg max-h-[92vh] overflow-y-auto bg-[#0f071f] border-t sm:border border-purple-800/50 rounded-t-3xl sm:rounded-3xl shadow-2xl p-4 sm:p-6 space-y-5 text-white animate-in slide-in-from-bottom-6 duration-300 no-scrollbar"
      >
        {/* Header Bar */}
        <div className="flex items-center justify-between sticky top-0 bg-[#0f071f]/90 backdrop-blur-md py-1 z-10 border-b border-purple-900/30">
          <div className="flex items-center gap-2">
            <span className={`w-8 h-8 rounded-xl bg-gradient-to-br ${rankBadgeColor} flex items-center justify-center font-extrabold text-sm shadow-md`}>
              #{item.rank}
            </span>
            <div>
              <span className="text-[10px] uppercase font-bold tracking-widest text-purple-400">
                Instagram Top 50 Chart • {item.category.replace('_', ' ').toUpperCase()}
              </span>
              <div className="flex items-center gap-1.5 text-xs text-zinc-300">
                {item.trendDelta > 0 && (
                  <span className="text-emerald-400 font-bold flex items-center">
                    ▲ +{item.trendDelta} spots up
                  </span>
                )}
                {item.trendDelta < 0 && (
                  <span className="text-rose-400 font-bold flex items-center">
                    ▼ {item.trendDelta} spots
                  </span>
                )}
                {item.trendDelta === 0 && (
                  <span className="text-amber-400 font-bold flex items-center">
                    ★ Unchanged (#1 Strong)
                  </span>
                )}
              </div>
            </div>
          </div>

          <button
            onClick={() => {
              audioPreviewEngine.stop();
              onClose();
            }}
            className="w-8 h-8 rounded-full bg-purple-950/80 hover:bg-purple-900 flex items-center justify-center text-zinc-400 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Hero Card Visual */}
        <div className="relative rounded-2xl overflow-hidden bg-gradient-to-b from-purple-900/40 via-[#180c30] to-[#120824] border border-purple-800/40 p-4 space-y-3 shadow-lg">
          <div className="flex items-start gap-3.5">
            {item.coverUrl || item.avatarUrl ? (
              <div className="relative w-20 h-20 rounded-2xl overflow-hidden shrink-0 border border-purple-500/30 shadow-md">
                <img
                  src={item.coverUrl || item.avatarUrl}
                  alt={item.title}
                  className="w-full h-full object-cover"
                />
                {item.category === 'gaana' && (
                  <button
                    onClick={handleToggleAudio}
                    className="absolute inset-0 bg-black/40 flex items-center justify-center text-white hover:bg-black/60 transition-colors"
                    title={isAudioActive ? 'Stop preview' : 'Play audio snippet'}
                  >
                    {isAudioActive ? (
                      <Pause className="w-8 h-8 fill-white text-white animate-pulse" />
                    ) : (
                      <Play className="w-8 h-8 fill-white text-white ml-1" />
                    )}
                  </button>
                )}
              </div>
            ) : (
              <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-[#ff167f] to-[#7a35ff] flex items-center justify-center text-2xl font-bold shrink-0 shadow-lg">
                {item.category === 'gaana' ? '🎵' : item.category === 'comedy' ? '😂' : item.category === 'future_ads' ? '📢' : '👑'}
              </div>
            )}

            <div className="flex-1 min-w-0 space-y-1">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="px-2 py-0.5 rounded-md bg-purple-900/60 border border-purple-700/50 text-[10px] font-bold text-purple-200 uppercase">
                  {item.language || 'Trending'}
                </span>
                {item.isHot && (
                  <span className="px-2 py-0.5 rounded-md bg-rose-950/80 border border-rose-600/50 text-[10px] font-bold text-rose-300 flex items-center gap-0.5 animate-pulse">
                    <Flame className="w-3 h-3 text-rose-500 fill-rose-500" /> Hot Viral
                  </span>
                )}
                {item.isBreakout && (
                  <span className="px-2 py-0.5 rounded-md bg-amber-950/80 border border-amber-500/50 text-[10px] font-bold text-amber-300 flex items-center gap-0.5">
                    <Zap className="w-3 h-3 text-amber-400 fill-amber-400" /> Breakout +{item.trendDelta}
                  </span>
                )}
              </div>

              <h2 className="text-base sm:text-lg font-bold text-white leading-tight">
                {item.title}
              </h2>
              <p className="text-xs text-zinc-300 truncate">
                {item.subtitle}
              </p>
              {item.description && (
                <p className="text-[11px] text-zinc-400 line-clamp-2 leading-relaxed pt-1">
                  {item.description}
                </p>
              )}
            </div>
          </div>

          {/* Sound Previewer Bar if Gaana */}
          {item.category === 'gaana' && (
            <div className="pt-2 border-t border-purple-900/40 flex items-center justify-between bg-[#110722]/80 rounded-xl p-2.5">
              <div className="flex items-center gap-2">
                <button
                  onClick={handleToggleAudio}
                  className={`w-9 h-9 rounded-full flex items-center justify-center transition-all cursor-pointer ${
                    isAudioActive 
                      ? 'bg-[#ff167f] text-white shadow-[0_0_15px_#ff167f]' 
                      : 'bg-purple-900/60 hover:bg-purple-800 text-white'
                  }`}
                >
                  {isAudioActive ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4 ml-0.5" />}
                </button>
                <div>
                  <p className="text-xs font-bold text-white flex items-center gap-1">
                    {isAudioActive ? 'Playing 15s Audio Preview' : 'Preview Audio Snippet'}
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping" />
                  </p>
                  <p className="text-[10px] text-zinc-400">
                    High quality 44.1kHz dynamic synthesizer
                  </p>
                </div>
              </div>

              <button
                onClick={() => {
                  audioPreviewEngine.stop();
                  onUseSoundOrTopic(item);
                }}
                className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white text-xs font-bold shadow-md hover:brightness-110 active:scale-95 transition-all flex items-center gap-1 cursor-pointer"
              >
                <Music className="w-3.5 h-3.5" /> Use Audio
              </button>
            </div>
          )}
        </div>

        {/* 🔮 FUTURE PREDICTION / AI FORECAST MODULE */}
        {item.futureForecast && (
          <div className="p-4 rounded-2xl bg-gradient-to-r from-[#1f0d3d] via-[#241047] to-[#170a30] border border-cyan-500/40 shadow-[0_0_20px_rgba(6,182,212,0.15)] space-y-2.5 relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 rounded-full blur-2xl pointer-events-none" />
            
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5 text-cyan-300 font-bold text-xs">
                <Sparkles className="w-4 h-4 text-cyan-400 fill-cyan-400 animate-spin" style={{ animationDuration: '6s' }} />
                <span>AI Future Trend Forecast</span>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-cyan-950 border border-cyan-500/50 text-cyan-300 text-[10px] font-semibold">
                {item.futureForecast.forecastWindow}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <div className="p-2.5 rounded-xl bg-[#120726]/80 border border-purple-800/40 space-y-0.5">
                <p className="text-[10px] text-zinc-400">Predicted Next Rank</p>
                <p className="text-base font-extrabold text-cyan-300 flex items-center gap-1">
                  #{item.futureForecast.predictedRank}
                  <span className="text-[10px] font-normal text-emerald-400">
                    ({item.futureForecast.predictedRank <= item.rank ? 'Trending Up 🚀' : 'Stabilizing'})
                  </span>
                </p>
              </div>

              <div className="p-2.5 rounded-xl bg-[#120726]/80 border border-purple-800/40 space-y-0.5">
                <p className="text-[10px] text-zinc-400">Viral Probability</p>
                <p className="text-base font-extrabold text-amber-300">
                  {item.futureForecast.viralProbability}%
                  <span className="text-[10px] font-normal text-zinc-400 ml-1">
                    ({item.futureForecast.confidence} Confidence)
                  </span>
                </p>
              </div>
            </div>

            <p className="text-xs text-cyan-100/90 leading-relaxed bg-[#0c0419]/70 p-2.5 rounded-xl border border-cyan-800/30">
              💡 <span className="font-semibold">AI Insights:</span> {item.futureForecast.reason}
            </p>
          </div>
        )}

        {/* Real-time Key Performance Metrics */}
        <div className="space-y-2">
          <h3 className="text-xs font-bold text-purple-300 flex items-center gap-1.5 uppercase tracking-wider">
            <BarChart3 className="w-3.5 h-3.5 text-[#ff167f]" /> Performance & Monetization Stats
          </h3>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
            <div className="p-3 rounded-xl bg-[#160b2b] border border-purple-900/40 text-center">
              <p className="text-[10px] text-zinc-400">Reels Created</p>
              <p className="text-sm font-bold text-white mt-0.5">
                {(item.reelsCount / 1000000).toFixed(2)}M
              </p>
            </div>

            <div className="p-3 rounded-xl bg-[#160b2b] border border-purple-900/40 text-center">
              <p className="text-[10px] text-zinc-400">Total Views</p>
              <p className="text-sm font-bold text-white mt-0.5">
                {(item.viewsCount / 1000000).toFixed(0)}M+
              </p>
            </div>

            <div className="p-3 rounded-xl bg-[#160b2b] border border-purple-900/40 text-center">
              <p className="text-[10px] text-zinc-400">Engagement</p>
              <p className="text-sm font-bold text-emerald-400 mt-0.5">
                {item.metrics.engagementRate}
              </p>
            </div>

            <div className="p-3 rounded-xl bg-[#160b2b] border border-purple-900/40 text-center">
              <p className="text-[10px] text-zinc-400">7-Day Growth</p>
              <p className="text-sm font-bold text-cyan-300 mt-0.5">
                {item.metrics.growth7d}
              </p>
            </div>
          </div>

          {/* Ad & Sponsorship Data */}
          {(item.metrics.sponsorBudget || item.metrics.estimatedAdCPM) && (
            <div className="p-3 rounded-xl bg-gradient-to-r from-[#21113b] to-[#180b2c] border border-amber-500/30 flex items-center justify-between text-xs">
              <div className="space-y-0.5">
                <p className="text-[10px] text-amber-300 font-semibold uppercase tracking-wider">
                  {item.category === 'future_ads' ? 'Campaign Budget Pool' : 'Estimated Sponsor Value'}
                </p>
                <p className="text-sm font-extrabold text-white">
                  {item.metrics.sponsorBudget || `CPM ${item.metrics.estimatedAdCPM} (High Tier)`}
                </p>
              </div>
              <span className="px-2 py-1 rounded-lg bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-400/40">
                💰 Top Monetizer
              </span>
            </div>
          )}
        </div>

        {/* Creator Community Boost & Voting */}
        <div className="p-3.5 rounded-2xl bg-[#170a2f] border border-purple-800/40 space-y-2.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-white flex items-center gap-1.5">
              <Coins className="w-4 h-4 text-amber-400" />
              Community Upvotes: <b className="text-amber-300 font-extrabold">{item.boostVotes.toLocaleString()}</b>
            </span>
            <span className="text-[10px] text-zinc-400">
              Your Coins: <b className="text-amber-300">{userCoins}</b> 🪙
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => handleBoost(5)}
              disabled={userCoins < 5}
              className="flex-1 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-orange-600 hover:brightness-110 disabled:opacity-50 text-black font-extrabold text-xs shadow-md transition-all active:scale-95 flex items-center justify-center gap-1 cursor-pointer"
            >
              🪙 Boost +5 Votes
            </button>
            <button
              onClick={() => handleBoost(20)}
              disabled={userCoins < 20}
              className="flex-1 py-2 rounded-xl bg-gradient-to-r from-[#ff167f] to-[#7a35ff] hover:brightness-110 disabled:opacity-50 text-white font-bold text-xs shadow-md transition-all active:scale-95 flex items-center justify-center gap-1 cursor-pointer"
            >
              🚀 Mega Boost (+20)
            </button>
          </div>

          {boostSuccess && (
            <p className="text-center text-xs text-emerald-400 font-bold animate-pulse">
              🎉 Boost vote registered! Helped rank higher on chart!
            </p>
          )}
        </div>

        {/* Action Buttons */}
        <div className="pt-2 flex items-center gap-2">
          <button
            onClick={() => onOpenShareCard(item)}
            className="flex-1 py-3 rounded-2xl bg-[#1f113a] hover:bg-[#2c1852] border border-purple-700/50 text-zinc-200 hover:text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer shadow-md"
          >
            <Share2 className="w-4 h-4 text-[#ff167f]" />
            Share Instagram Card
          </button>

          <button
            onClick={() => {
              audioPreviewEngine.stop();
              onUseSoundOrTopic(item);
            }}
            className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-[#ff167f] via-[#c7178a] to-[#7a35ff] text-white text-xs font-bold flex items-center justify-center gap-1.5 shadow-lg shadow-[#ff167f]/30 hover:brightness-110 active:scale-95 transition-all cursor-pointer"
          >
            <Film className="w-4 h-4" />
            Create Reel With This
          </button>
        </div>
      </div>
    </div>
  );
};
