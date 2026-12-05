import React, { useState, useMemo, useEffect } from 'react';
import { 
  Trophy, Music, Smile, Megaphone, Users, Hash, Search, 
  Flame, Sparkles, Play, Pause, TrendingUp, Filter, Share2, 
  Coins, ArrowUpRight, Zap, ChevronRight, CheckCircle2, Globe2
} from 'lucide-react';
import { RankingItem, RankingCategoryType, UserProfile } from '../types';
import { 
  TOP_50_GAANA, TOP_50_COMEDY, TOP_50_FUTURE_ADS, 
  TOP_50_CREATORS, TOP_50_CHALLENGES 
} from '../data/rankingsData';
import { audioPreviewEngine } from '../utils/audioPreview';
import { RankingDetailModal } from './RankingDetailModal';
import { ShareRankingCardModal } from './ShareRankingCardModal';

interface RankingsViewProps {
  user: UserProfile;
  onUpdateUser: (updated: Partial<UserProfile>) => void;
  onSelectSongOrTopicForReel: (item: RankingItem) => void;
  onToast: (msg: string, type?: 'success' | 'info' | 'coin') => void;
  onOpenCompetitions?: () => void;
  initialCategory?: RankingCategoryType;
}

export const RankingsView: React.FC<RankingsViewProps> = ({
  user,
  onUpdateUser,
  onSelectSongOrTopicForReel,
  onToast,
  onOpenCompetitions,
  initialCategory = 'gaana',
}) => {
  const [activeCategory, setActiveCategory] = useState<RankingCategoryType>(initialCategory);
  const [timeHorizon, setTimeHorizon] = useState<'today' | 'weekly' | 'future'>('today');
  const [languageFilter, setLanguageFilter] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  
  // Modals
  const [selectedDetailItem, setSelectedDetailItem] = useState<RankingItem | null>(null);
  const [selectedShareItem, setSelectedShareItem] = useState<RankingItem | null>(null);

  // Audio preview state
  const [playingAudioId, setPlayingAudioId] = useState<string | null>(null);

  useEffect(() => {
    const unsub = audioPreviewEngine.subscribe((id, isPlaying) => {
      setPlayingAudioId(isPlaying ? id : null);
    });
    return () => {
      unsub();
      audioPreviewEngine.stop();
    };
  }, []);

  // Category definitions
  const categories = [
    { id: 'gaana' as const, label: '🎵 Gaana Top 50', icon: Music, desc: 'Trending Reels Songs & Audio' },
    { id: 'comedy' as const, label: '😂 Comedy Top 50', icon: Smile, desc: 'Funniest Creators & Skits' },
    { id: 'future_ads' as const, label: '📢 Future Ads Top 50', icon: Megaphone, desc: 'Brand Sponsorships & Trends' },
    { id: 'creators' as const, label: '👑 Creators Top 50', icon: Users, desc: 'Top Influencer Power Index' },
    { id: 'challenges' as const, label: '⚡ Challenges Top 50', icon: Hash, desc: 'Viral Dance & Skit Trends' },
  ];

  // Base raw items per active category
  const rawItems = useMemo(() => {
    switch (activeCategory) {
      case 'gaana':
        return TOP_50_GAANA;
      case 'comedy':
        return TOP_50_COMEDY;
      case 'future_ads':
        return TOP_50_FUTURE_ADS;
      case 'creators':
        return TOP_50_CREATORS;
      case 'challenges':
        return TOP_50_CHALLENGES;
      default:
        return TOP_50_GAANA;
    }
  }, [activeCategory]);

  // Filtered & Sorted items
  const displayItems = useMemo(() => {
    let list = [...rawItems];

    // Language filter
    if (languageFilter !== 'All') {
      list = list.filter((it) => it.language === languageFilter);
    }

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (it) =>
          it.title.toLowerCase().includes(q) ||
          it.subtitle.toLowerCase().includes(q) ||
          (it.language && it.language.toLowerCase().includes(q))
      );
    }

    // Time horizon modification
    if (timeHorizon === 'future') {
      // Sort by predicted future rank / viral probability
      list = list.sort((a, b) => {
        const pA = a.futureForecast?.viralProbability || 50;
        const pB = b.futureForecast?.viralProbability || 50;
        return pB - pA;
      });
    } else if (timeHorizon === 'weekly') {
      list = list.sort((a, b) => b.reelsCount - a.reelsCount);
    }

    return list;
  }, [rawItems, languageFilter, searchQuery, timeHorizon]);

  // Handle Play / Pause audio
  const handleToggleAudio = (item: RankingItem, e: React.MouseEvent) => {
    e.stopPropagation();
    audioPreviewEngine.togglePlay(item.id, item.audioSynthPattern);
  };

  // Community Coin Boost handler
  const handleBoostItem = (item: RankingItem, amount: number) => {
    if (user.coins < amount) {
      onToast(`Need ${amount} 🪙 Creator Coins to boost! Watch or post reels to earn more.`, 'info');
      return;
    }

    item.boostVotes += amount;
    onUpdateUser({ coins: user.coins - amount });
    onToast(`Boosted #${item.rank} ${item.title} with +${amount} votes! 🚀`, 'coin');
  };

  const top3 = displayItems.slice(0, 3);
  const remainingList = displayItems.slice(3);

  return (
    <div className="w-full max-w-lg mx-auto pb-8 space-y-4 animate-in fade-in duration-200">
      {/* Hero Header Banner */}
      <div className="px-3 pt-2">
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#280d4d] via-[#1a0833] to-[#0d051c] border border-purple-800/50 p-4 sm:p-5 shadow-2xl space-y-3">
          <div className="absolute top-0 right-0 w-44 h-44 bg-[#ff167f]/20 rounded-full blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 w-44 h-44 bg-[#7a35ff]/20 rounded-full blur-3xl pointer-events-none" />

          <div className="relative z-10 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-amber-400 via-orange-500 to-[#ff167f] p-[2px] shadow-lg shadow-amber-500/20">
                <div className="w-full h-full bg-[#140628] rounded-[14px] flex items-center justify-center text-amber-300">
                  <Trophy className="w-5 h-5 stroke-[2.5]" />
                </div>
              </div>
              <div>
                <h1 className="text-base sm:text-lg font-extrabold text-white tracking-tight flex items-center gap-1.5">
                  Trending Top 50 Charts
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#ff167f]/20 border border-[#ff167f]/40 text-[#ff167f] font-bold">
                    LIVE
                  </span>
                </h1>
                <p className="text-[11px] text-purple-300">
                  Official Instagram & Reels Rank 1 to 50
                </p>
              </div>
            </div>

            <div className="text-right">
              <span className="text-[10px] text-zinc-400 block">Your Coins</span>
              <span className="text-xs font-extrabold text-amber-300 flex items-center gap-1">
                🪙 {user.coins.toLocaleString()}
              </span>
            </div>
          </div>

          {/* Quick All India Competitions Switcher Pill */}
          {onOpenCompetitions && (
            <button
              onClick={onOpenCompetitions}
              className="relative z-10 w-full py-2 px-3 rounded-2xl bg-gradient-to-r from-amber-500/20 via-pink-500/20 to-purple-500/20 hover:from-amber-500/30 border border-amber-400/40 text-amber-300 text-xs font-bold flex items-center justify-between transition-all active:scale-[0.99] cursor-pointer shadow-md group"
            >
              <div className="flex items-center gap-2">
                <span className="text-base">🏆</span>
                <span className="font-black text-white">
                  अखिल भारतीय टैलेंट प्रतियोगिता (26 Categories)
                </span>
              </div>
              <span className="px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-400 to-yellow-400 text-black text-[10px] font-black group-hover:scale-105 transition-transform">
                भाग लें व वोट करें →
              </span>
            </button>
          )}

          {/* Time Horizon Filter Switcher */}
          <div className="relative z-10 grid grid-cols-3 gap-1.5 p-1 bg-[#100522]/90 rounded-2xl border border-purple-900/40 text-xs">
            <button
              onClick={() => setTimeHorizon('today')}
              className={`py-1.5 rounded-xl font-bold transition-all flex items-center justify-center gap-1 cursor-pointer ${
                timeHorizon === 'today'
                  ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white shadow-md'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Flame className="w-3.5 h-3.5" /> Today Live
            </button>

            <button
              onClick={() => setTimeHorizon('weekly')}
              className={`py-1.5 rounded-xl font-bold transition-all flex items-center justify-center gap-1 cursor-pointer ${
                timeHorizon === 'weekly'
                  ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white shadow-md'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <TrendingUp className="w-3.5 h-3.5" /> Weekly 50
            </button>

            <button
              onClick={() => setTimeHorizon('future')}
              className={`py-1.5 rounded-xl font-bold transition-all flex items-center justify-center gap-1 cursor-pointer ${
                timeHorizon === 'future'
                  ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-[0_0_12px_rgba(6,182,212,0.4)]'
                  : 'text-cyan-300/80 hover:text-cyan-200'
              }`}
            >
              <Sparkles className="w-3.5 h-3.5 text-cyan-300" /> 🔮 AI Forecast
            </button>
          </div>
        </div>
      </div>

      {/* Main Categories Navigation Bar */}
      <div className="px-3">
        <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
          {categories.map((cat) => {
            const Icon = cat.icon;
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => {
                  setActiveCategory(cat.id);
                  audioPreviewEngine.stop();
                }}
                className={`px-3.5 py-2 rounded-2xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer shrink-0 ${
                  isActive
                    ? 'bg-gradient-to-r from-[#ff167f] to-[#8338ec] text-white shadow-[0_0_15px_rgba(255,22,127,0.4)] scale-[1.02]'
                    : 'bg-[#150a2b] border border-purple-900/40 text-zinc-300 hover:text-white hover:bg-[#201040]'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-purple-400'}`} />
                <span>{cat.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Language / Region & In-Chart Search Filters */}
      <div className="px-3 space-y-2">
        {/* Search inside chart */}
        <div className="relative">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-purple-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Search within ${categories.find((c) => c.id === activeCategory)?.label}...`}
            className="w-full bg-[#140b28] border border-purple-800/40 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#ff167f] shadow-inner"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-zinc-400 hover:text-white"
            >
              ✕
            </button>
          )}
        </div>

        {/* Language Filter Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar text-xs">
          <span className="text-[10px] text-zinc-400 font-semibold uppercase flex items-center gap-1 shrink-0 pl-1">
            <Globe2 className="w-3 h-3 text-purple-400" /> Filter:
          </span>
          {['All', 'Hindi', 'Punjabi', 'Bhojpuri', 'South', 'English'].map((lang) => (
            <button
              key={lang}
              onClick={() => setLanguageFilter(lang)}
              className={`px-2.5 py-1 rounded-xl text-[11px] font-semibold whitespace-nowrap transition-all cursor-pointer ${
                languageFilter === lang
                  ? 'bg-purple-700 text-white font-bold shadow-sm'
                  : 'bg-[#180d33]/80 border border-purple-900/30 text-zinc-400 hover:text-zinc-200'
              }`}
            >
              {lang === 'All' ? '🇮🇳 All Languages' : lang}
            </button>
          ))}
        </div>
      </div>

      {/* TOP 3 PODIUM HERO (Instagram Style Highlights) */}
      {!searchQuery && displayItems.length >= 3 && (
        <div className="px-3">
          <div className="p-3.5 rounded-3xl bg-gradient-to-b from-[#1c0b38] to-[#110722] border border-purple-800/40 shadow-xl space-y-3">
            <div className="flex items-center justify-between text-xs">
              <span className="font-extrabold text-amber-300 flex items-center gap-1">
                🏆 Top 3 Leaders (Current Champions)
              </span>
              <span className="text-[10px] text-purple-300">Tap to inspect</span>
            </div>

            {/* Podium grid: #2 (left), #1 (center, elevated), #3 (right) */}
            <div className="grid grid-cols-3 gap-2 items-end pt-2">
              {/* #2 Silver (Left) */}
              {top3[1] && (
                <div
                  onClick={() => setSelectedDetailItem(top3[1])}
                  className="group flex flex-col items-center text-center p-2 rounded-2xl bg-[#170a2f] border border-slate-400/40 hover:border-slate-300 transition-all cursor-pointer hover:scale-[1.03] shadow-md"
                >
                  <div className="relative mb-1.5">
                    <img
                      src={top3[1].avatarUrl || top3[1].coverUrl || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'}
                      alt={top3[1].title}
                      className="w-14 h-14 rounded-2xl object-cover ring-2 ring-slate-300 shadow-md"
                    />
                    <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-gradient-to-r from-slate-200 to-slate-400 text-black text-[10px] font-black shadow">
                      #2 🥈
                    </span>
                  </div>
                  <h3 className="text-xs font-bold text-white truncate w-full mt-1">
                    {top3[1].title}
                  </h3>
                  <p className="text-[10px] text-zinc-400 truncate w-full">
                    {(top3[1].reelsCount / 1000000).toFixed(1)}M reels
                  </p>
                </div>
              )}

              {/* #1 Gold (Center, Elevated) */}
              {top3[0] && (
                <div
                  onClick={() => setSelectedDetailItem(top3[0])}
                  className="group flex flex-col items-center text-center p-2.5 rounded-2xl bg-gradient-to-b from-[#2d1254] to-[#1c0b36] border-2 border-amber-400 hover:border-yellow-300 transition-all cursor-pointer hover:scale-[1.04] shadow-[0_0_20px_rgba(245,158,11,0.25)] relative -top-2"
                >
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                    <span className="text-base animate-bounce">👑</span>
                  </div>
                  <div className="relative mb-1.5 mt-1">
                    <img
                      src={top3[0].avatarUrl || top3[0].coverUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150'}
                      alt={top3[0].title}
                      className="w-16 h-16 rounded-2xl object-cover ring-2 ring-amber-400 shadow-lg"
                    />
                    <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-400 to-yellow-500 text-black text-[11px] font-black shadow-lg">
                      #1 🥇
                    </span>
                  </div>
                  <h3 className="text-xs font-extrabold text-amber-200 truncate w-full mt-1">
                    {top3[0].title}
                  </h3>
                  <p className="text-[10px] text-amber-300 font-semibold truncate w-full">
                    {(top3[0].reelsCount / 1000000).toFixed(1)}M reels
                  </p>
                </div>
              )}

              {/* #3 Bronze (Right) */}
              {top3[2] && (
                <div
                  onClick={() => setSelectedDetailItem(top3[2])}
                  className="group flex flex-col items-center text-center p-2 rounded-2xl bg-[#170a2f] border border-amber-700/40 hover:border-amber-600 transition-all cursor-pointer hover:scale-[1.03] shadow-md"
                >
                  <div className="relative mb-1.5">
                    <img
                      src={top3[2].avatarUrl || top3[2].coverUrl || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150'}
                      alt={top3[2].title}
                      className="w-14 h-14 rounded-2xl object-cover ring-2 ring-amber-700 shadow-md"
                    />
                    <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-600 to-orange-700 text-white text-[10px] font-black shadow">
                      #3 🥉
                    </span>
                  </div>
                  <h3 className="text-xs font-bold text-white truncate w-full mt-1">
                    {top3[2].title}
                  </h3>
                  <p className="text-[10px] text-zinc-400 truncate w-full">
                    {(top3[2].reelsCount / 1000000).toFixed(1)}M reels
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* FULL TOP 50 RANKINGS LIST */}
      <div className="px-3 space-y-2">
        <div className="flex items-center justify-between text-xs font-bold text-purple-200 px-1">
          <span>
            {timeHorizon === 'future' ? '🔮 AI Future Predictions' : 'Rankings (#1 to #50)'} ({displayItems.length} items)
          </span>
          <span className="text-[10px] text-zinc-400">
            {timeHorizon === 'future' ? 'Ranked by Viral Probability' : 'Updated Every Hour'}
          </span>
        </div>

        {displayItems.length === 0 ? (
          <div className="py-16 text-center text-zinc-400 text-xs space-y-1">
            <p>No rankings found matching "{searchQuery}" in {languageFilter}</p>
            <button
              onClick={() => {
                setSearchQuery('');
                setLanguageFilter('All');
              }}
              className="px-3 py-1.5 rounded-full bg-[#ff167f] text-white text-xs font-bold mt-2"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="space-y-2">
            {displayItems.map((item, idx) => {
              const isAudioActive = playingAudioId === item.id;
              const isTopThree = item.rank <= 3;
              const rankColor =
                item.rank === 1
                  ? 'bg-gradient-to-br from-amber-400 to-yellow-600 text-black font-black'
                  : item.rank === 2
                  ? 'bg-gradient-to-br from-slate-200 to-zinc-400 text-black font-black'
                  : item.rank === 3
                  ? 'bg-gradient-to-br from-amber-600 to-orange-700 text-white font-black'
                  : 'bg-purple-950/80 text-purple-300 font-bold border border-purple-800/50';

              return (
                <div
                  key={item.id}
                  onClick={() => setSelectedDetailItem(item)}
                  className={`group relative p-3 rounded-2xl bg-[#140a28]/90 hover:bg-[#1f103b] border transition-all cursor-pointer flex items-center justify-between gap-3 shadow-md ${
                    isTopThree 
                      ? 'border-amber-400/40 hover:border-amber-400 shadow-[0_0_12px_rgba(245,158,11,0.1)]' 
                      : 'border-purple-900/40 hover:border-purple-700/60'
                  }`}
                >
                  {/* Left: Numerical Rank & Trend Shift */}
                  <div className="flex flex-col items-center justify-center min-w-[34px] shrink-0">
                    <span className={`w-8 h-8 rounded-xl ${rankColor} flex items-center justify-center text-xs shadow`}>
                      #{item.rank}
                    </span>
                    
                    <div className="text-[10px] font-bold mt-1">
                      {item.trendDelta > 0 && (
                        <span className="text-emerald-400 flex items-center">
                          ▲+{item.trendDelta}
                        </span>
                      )}
                      {item.trendDelta < 0 && (
                        <span className="text-rose-400 flex items-center">
                          ▼{item.trendDelta}
                        </span>
                      )}
                      {item.trendDelta === 0 && (
                        <span className="text-zinc-500">-</span>
                      )}
                    </div>
                  </div>

                  {/* Thumbnail / Avatar with Audio Play overlay if Gaana */}
                  <div className="relative w-12 h-12 rounded-xl overflow-hidden shrink-0 border border-purple-700/30">
                    <img
                      src={item.coverUrl || item.avatarUrl || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=150'}
                      alt={item.title}
                      className="w-full h-full object-cover"
                    />
                    {item.category === 'gaana' && (
                      <button
                        onClick={(e) => handleToggleAudio(item, e)}
                        className={`absolute inset-0 flex items-center justify-center transition-all ${
                          isAudioActive 
                            ? 'bg-[#ff167f]/80 text-white animate-pulse' 
                            : 'bg-black/40 text-white hover:bg-black/60'
                        }`}
                        title={isAudioActive ? 'Stop' : 'Play Preview'}
                      >
                        {isAudioActive ? <Pause className="w-5 h-5 fill-white" /> : <Play className="w-5 h-5 fill-white ml-0.5" />}
                      </button>
                    )}
                  </div>

                  {/* Middle: Title, Subtitle, Forecast badge */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h4 className="text-xs sm:text-sm font-bold text-white truncate leading-tight group-hover:text-purple-200">
                        {item.title}
                      </h4>
                      {item.isHot && (
                        <span className="px-1.5 py-0.2 rounded bg-rose-950 text-[9px] font-bold text-rose-400 border border-rose-600/40">
                          🔥 HOT
                        </span>
                      )}
                    </div>

                    <p className="text-[11px] text-zinc-400 truncate">
                      {item.subtitle}
                    </p>

                    {/* Stats & Predictions Snippet */}
                    <div className="flex items-center gap-2 mt-1 text-[10px] text-zinc-400">
                      <span className="font-semibold text-purple-300">
                        🎬 {(item.reelsCount / 1000000).toFixed(1)}M reels
                      </span>
                      <span>•</span>
                      <span className="text-emerald-400 font-semibold">
                        📈 {item.metrics.growth7d}
                      </span>
                      {timeHorizon === 'future' && item.futureForecast && (
                        <>
                          <span>•</span>
                          <span className="text-cyan-300 font-bold flex items-center gap-0.5">
                            <Sparkles className="w-2.5 h-2.5" />
                            {item.futureForecast.viralProbability}% Prob
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Right: Actions */}
                  <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                    <button
                      onClick={() => setSelectedShareItem(item)}
                      className="w-8 h-8 rounded-xl bg-purple-950/70 hover:bg-purple-900 text-zinc-300 hover:text-white flex items-center justify-center transition-colors"
                      title="Share Instagram Card"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                    </button>

                    <button
                      onClick={() => setSelectedDetailItem(item)}
                      className="w-8 h-8 rounded-xl bg-[#1c0f33] hover:bg-[#2c1852] border border-purple-800/40 text-purple-300 hover:text-white flex items-center justify-center transition-colors"
                      title="Inspect Ranking & Analytics"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Item Detail Analytics & Actions Modal */}
      <RankingDetailModal
        isOpen={selectedDetailItem !== null}
        onClose={() => setSelectedDetailItem(null)}
        item={selectedDetailItem}
        userCoins={user.coins}
        onBoostWithCoins={handleBoostItem}
        onUseSoundOrTopic={(item) => {
          setSelectedDetailItem(null);
          onSelectSongOrTopicForReel(item);
        }}
        onOpenShareCard={(item) => {
          setSelectedDetailItem(null);
          setSelectedShareItem(item);
        }}
      />

      {/* Share Ranking Story Card Modal */}
      <ShareRankingCardModal
        isOpen={selectedShareItem !== null}
        onClose={() => setSelectedShareItem(null)}
        item={selectedShareItem}
        onToast={onToast}
      />
    </div>
  );
};
