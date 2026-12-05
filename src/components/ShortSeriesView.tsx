import React, { useState, useRef, useEffect } from 'react';
import {
  Play,
  Plus,
  Search,
  Heart,
  Bookmark,
  Share2,
  ChevronLeft,
  ChevronRight,
  ListVideo,
  X,
  Volume2,
  VolumeX,
  Clapperboard,
  Check,
  SkipForward,
  Upload,
} from 'lucide-react';
import { ShortSeries, ShortSeriesEpisode, ShortSeriesGenre } from '../types';
import { WalletApiService } from '../services/walletApi';

interface ShortSeriesViewProps {
  seriesList: ShortSeries[];
  onOpenBulkUpload: (targetSeriesId?: string | null) => void;
  onShareSeries?: (series: ShortSeries, episode: ShortSeriesEpisode) => void;
  onToast: (msg: string, type?: 'success' | 'error' | 'info' | 'coin') => void;
}

const GENRE_FILTERS: ('All' | ShortSeriesGenre)[] = [
  'All',
  'Romantic Drama',
  'CEO & Billionaire',
  'Thriller & Crime',
  'Family & Sanskar',
  'Horror & Mystery',
  'Comedy',
];

function formatCompactCount(num: number): string {
  if (num >= 1000000) return `${(num / 1000000).toFixed(1)}M`;
  if (num >= 1000) return `${(num / 1000).toFixed(1)}K`;
  return String(num);
}

export const ShortSeriesView: React.FC<ShortSeriesViewProps> = ({
  seriesList,
  onOpenBulkUpload,
  onShareSeries,
  onToast,
}) => {
  const [selectedGenre, setSelectedGenre] = useState<'All' | ShortSeriesGenre>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [savedSeriesIds, setSavedSeriesIds] = useState<string[]>([]);

  // Active series detail / player state
  const [detailSeries, setDetailSeries] = useState<ShortSeries | null>(null);
  const [playerSeries, setPlayerSeries] = useState<ShortSeries | null>(null);
  const [activeEpisodeIdx, setActiveEpisodeIdx] = useState<number>(0);
  const [watchedMap, setWatchedMap] = useState<Record<string, number[]>>({});
  const [likedEpisodes, setLikedEpisodes] = useState<Record<string, boolean>>({});
  const [episodeRangeIdx, setEpisodeRangeIdx] = useState<number>(0);
  const [showEpisodeDrawer, setShowEpisodeDrawer] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [originalVolume, setOriginalVolume] = useState<number>(1);
  const [playbackRate, setPlaybackRate] = useState<1 | 1.25 | 1.5 | 2>(1);
  const [autoPlayCountdown, setAutoPlayCountdown] = useState<number | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);

  // Sync updated seriesList into open detail/player modals
  useEffect(() => {
    if (detailSeries) {
      const updated = seriesList.find((s) => s.id === detailSeries.id);
      if (updated) setDetailSeries(updated);
    }
    if (playerSeries) {
      const updated = seriesList.find((s) => s.id === playerSeries.id);
      if (updated) setPlayerSeries(updated);
    }
  }, [seriesList]);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.playbackRate = playbackRate;
    vid.muted = isMuted || originalVolume <= 0;
    vid.volume = Math.max(0, Math.min(1, originalVolume));
  }, [playbackRate, activeEpisodeIdx, playerSeries, isMuted, originalVolume]);

  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || !playerSeries) return;
    vid.muted = isMuted || originalVolume <= 0;
    vid.volume = Math.max(0, Math.min(1, originalVolume));
    vid.play().catch(() => {
      vid.muted = true;
      setIsMuted(true);
      vid.play().catch(() => {});
    });
  }, [activeEpisodeIdx, playerSeries]);

  // Countdown timer for seamless Kuku TV / Story TV Auto-Play Next Episode
  useEffect(() => {
    if (autoPlayCountdown === null) return;
    if (autoPlayCountdown <= 0) {
      setAutoPlayCountdown(null);
      handleNextEpisode();
      return;
    }
    const timer = setTimeout(() => setAutoPlayCountdown((c) => (c !== null ? c - 1 : null)), 1000);
    return () => clearTimeout(timer);
  }, [autoPlayCountdown]);

  const filteredSeries = seriesList.filter((s) => {
    const matchesGenre = selectedGenre === 'All' || s.genre === selectedGenre;
    const q = searchQuery.trim().toLowerCase();
    const matchesQuery =
      !q ||
      s.title.toLowerCase().includes(q) ||
      (s.hindiTitle || '').toLowerCase().includes(q) ||
      s.genre.toLowerCase().includes(q) ||
      s.language.toLowerCase().includes(q);
    return matchesGenre && matchesQuery;
  });

  const featuredSeries = filteredSeries[0] || seriesList[0];

  const startWatchingSeries = (series: ShortSeries, episodeIndex = 0) => {
    const safeIdx = Math.max(0, Math.min(episodeIndex, series.episodes.length - 1));
    setPlayerSeries(series);
    setActiveEpisodeIdx(safeIdx);
    setEpisodeRangeIdx(Math.floor(safeIdx / 20));
    setAutoPlayCountdown(null);
    setShowEpisodeDrawer(false);

    const ep = series.episodes[safeIdx];
    if (ep) {
      setWatchedMap((prev) => {
        const list = prev[series.id] || [];
        return list.includes(ep.episodeNumber) ? prev : { ...prev, [series.id]: [...list, ep.episodeNumber] };
      });
      WalletApiService.recordSeriesEpisodeEvent(series.id, ep.id, 'view');
    }
  };

  const handleNextEpisode = () => {
    if (!playerSeries) return;
    if (activeEpisodeIdx < playerSeries.episodes.length - 1) {
      startWatchingSeries(playerSeries, activeEpisodeIdx + 1);
    } else {
      onToast(`Season finale completed (${playerSeries.episodes.length} episodes)!`, 'success');
    }
  };

  const handlePrevEpisode = () => {
    if (!playerSeries) return;
    if (activeEpisodeIdx > 0) {
      startWatchingSeries(playerSeries, activeEpisodeIdx - 1);
    }
  };

  const toggleSaveSeries = (seriesId: string) => {
    setSavedSeriesIds((prev) => {
      const exists = prev.includes(seriesId);
      onToast(exists ? 'Removed from My List' : 'Saved to My Series List', 'info');
      return exists ? prev.filter((id) => id !== seriesId) : [...prev, seriesId];
    });
  };

  const toggleLikeEpisode = (series: ShortSeries, ep: ShortSeriesEpisode) => {
    setLikedEpisodes((prev) => {
      const next = !prev[ep.id];
      if (next) {
        WalletApiService.recordSeriesEpisodeEvent(series.id, ep.id, 'like');
      }
      return { ...prev, [ep.id]: next };
    });
  };

  const renderEpisodeGrid = (series: ShortSeries, currentEpIdx?: number) => {
    const chunkCount = Math.ceil(series.episodes.length / 20);
    const activeChunk = Math.min(episodeRangeIdx, Math.max(0, chunkCount - 1));
    const sliceStart = activeChunk * 20;
    const sliceEps = series.episodes.slice(sliceStart, sliceStart + 20);
    const watchedList = watchedMap[series.id] || [];

    return (
      <div className="space-y-3">
        {chunkCount > 1 && (
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {Array.from({ length: chunkCount }, (_, chunkIdx) => {
              const from = chunkIdx * 20 + 1;
              const to = Math.min((chunkIdx + 1) * 20, series.episodes.length);
              return (
                <button
                  key={chunkIdx}
                  type="button"
                  onClick={() => setEpisodeRangeIdx(chunkIdx)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                    activeChunk === chunkIdx
                      ? 'bg-[#ff167f] text-white'
                      : 'bg-white/10 text-zinc-300 hover:bg-white/15'
                  }`}
                >
                  Ep {from}–{to}
                </button>
              );
            })}
          </div>
        )}

        <div className="grid grid-cols-5 gap-2">
          {sliceEps.map((ep, idx) => {
            const globalIdx = sliceStart + idx;
            const isPlaying = currentEpIdx === globalIdx;
            const isWatched = watchedList.includes(ep.episodeNumber);
            return (
              <button
                key={ep.id}
                type="button"
                onClick={() => startWatchingSeries(series, globalIdx)}
                className={`min-h-[44px] rounded-xl text-xs font-bold tabular-nums flex flex-col items-center justify-center transition-all cursor-pointer border ${
                  isPlaying
                    ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white border-pink-400 shadow'
                    : isWatched
                    ? 'bg-[#251342] text-pink-200 border-purple-700/50'
                    : 'bg-[#170b2b] hover:bg-[#231240] text-zinc-200 border-purple-900/40'
                }`}
                title={ep.title}
              >
                <span>{ep.episodeNumber}</span>
                {isPlaying && <span className="text-[9px] font-normal">Playing</span>}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="w-full max-w-4xl mx-auto p-4 space-y-5 pb-24 animate-in fade-in duration-200">
      {/* Header Bar */}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-bold tracking-tight text-white truncate">Short Series</h1>
          <p className="text-xs text-zinc-400 truncate">
            Vertical Micro-Dramas · 50–60 Episodes per Show
          </p>
        </div>

        <button
          type="button"
          onClick={() => onOpenBulkUpload(null)}
          className="min-h-[44px] px-4 py-2 rounded-xl bg-gradient-to-r from-[#ff167f] to-[#7a35ff] hover:brightness-110 active:scale-95 text-white text-xs font-bold flex items-center gap-2 shrink-0 whitespace-nowrap shadow-lg cursor-pointer"
        >
          <Upload className="w-4 h-4" />
          <span>Upload 50–60 Videos</span>
        </button>
      </div>

      {/* Search + Genre Filter Tabs */}
      <div className="space-y-3">
        <div className="relative">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Short Series, drama, thriller, romance..."
            className="w-full bg-[#150a28] border border-purple-900/50 rounded-xl pl-10 pr-4 py-2.5 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#ff167f]"
          />
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
          {GENRE_FILTERS.map((g) => (
            <button
              key={g}
              type="button"
              onClick={() => setSelectedGenre(g)}
              className={`min-h-[40px] px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                selectedGenre === g
                  ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white shadow'
                  : 'bg-[#160b29] text-zinc-400 hover:text-white border border-purple-900/40'
              }`}
            >
              {g}
            </button>
          ))}
        </div>
      </div>

      {/* Featured Spotlight Hero */}
      {featuredSeries && !searchQuery && selectedGenre === 'All' && (
        <div className="relative rounded-2xl overflow-hidden bg-[#160b29] border border-purple-900/50">
          <div className="grid grid-cols-1 sm:grid-cols-12 items-stretch">
            <div className="sm:col-span-5 aspect-[3/4] sm:aspect-auto sm:h-72 relative bg-[#0c0618]">
              <img
                src={featuredSeries.posterUrl}
                alt={featuredSeries.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#110820] via-transparent to-transparent sm:bg-gradient-to-r sm:from-transparent sm:to-[#160b29]" />
            </div>

            <div className="sm:col-span-7 p-5 flex flex-col justify-between gap-4">
              <div className="space-y-2">
                <div className="text-xs text-pink-300 font-semibold">
                  Featured Drama · {featuredSeries.genre} · {featuredSeries.language}
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-white leading-tight [text-wrap:balance]">
                  {featuredSeries.hindiTitle || featuredSeries.title}
                </h2>
                <p className="text-xs text-zinc-300 line-clamp-3 leading-relaxed">
                  {featuredSeries.description}
                </p>
                <div className="text-xs text-zinc-400 tabular-nums pt-1">
                  {featuredSeries.episodes.length} Episodes
                  <span aria-hidden="true"> · </span>
                  {formatCompactCount(featuredSeries.totalViews)} Views
                  <span aria-hidden="true"> · </span>
                  Rating {featuredSeries.rating}
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => startWatchingSeries(featuredSeries, 0)}
                  className="flex-1 min-h-[44px] px-4 rounded-xl bg-gradient-to-r from-[#ff167f] to-[#7a35ff] hover:brightness-110 text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 cursor-pointer shadow-lg"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Watch Episode 1</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEpisodeRangeIdx(0);
                    setDetailSeries(featuredSeries);
                  }}
                  className="min-h-[44px] px-4 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <ListVideo className="w-4 h-4" />
                  <span>All {featuredSeries.episodes.length} Ep</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Series Poster Grid */}
      {filteredSeries.length === 0 ? (
        <div className="p-8 rounded-2xl bg-[#150a28] border border-purple-900/40 text-center space-y-3">
          <Clapperboard className="w-8 h-8 text-pink-400 mx-auto" />
          <p className="text-sm text-zinc-300">No Short Series matched your filter.</p>
          <button
            type="button"
            onClick={() => {
              setSelectedGenre('All');
              setSearchQuery('');
            }}
            className="min-h-[44px] px-4 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-white cursor-pointer"
          >
            Show All Series
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
          {filteredSeries.map((series) => {
            const isSaved = savedSeriesIds.includes(series.id);
            return (
              <div key={series.id} className="group flex flex-col space-y-2">
                <div
                  onClick={() => {
                    setEpisodeRangeIdx(0);
                    setDetailSeries(series);
                  }}
                  className="relative aspect-[3/4] rounded-2xl overflow-hidden bg-[#170b2b] border border-purple-900/40 cursor-pointer"
                >
                  {series.posterUrl ? (
                    <img
                      src={series.posterUrl}
                      alt={series.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#28124a] to-[#120722] flex flex-col items-center justify-center p-4 text-center">
                      <Clapperboard className="w-8 h-8 text-pink-400 mb-2" />
                      <span className="text-xs font-bold text-white">{series.title}</span>
                    </div>
                  )}

                  <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent" />

                  <div className="absolute bottom-2.5 left-2.5 right-2.5 flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-white tabular-nums">
                      {series.episodes.length} Ep
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        startWatchingSeries(series, 0);
                      }}
                      className="w-9 h-9 rounded-full bg-[#ff167f] text-white flex items-center justify-center shadow-lg hover:scale-105 transition-transform cursor-pointer"
                      aria-label={`Play ${series.title}`}
                    >
                      <Play className="w-4 h-4 fill-current ml-0.5" />
                    </button>
                  </div>
                </div>

                <div className="space-y-0.5 px-0.5">
                  <div className="flex items-start justify-between gap-1">
                    <h3
                      onClick={() => {
                        setEpisodeRangeIdx(0);
                        setDetailSeries(series);
                      }}
                      className="text-sm font-bold text-white leading-snug line-clamp-1 cursor-pointer hover:text-pink-300"
                    >
                      {series.hindiTitle || series.title}
                    </h3>
                    <button
                      type="button"
                      onClick={() => toggleSaveSeries(series.id)}
                      className="text-zinc-400 hover:text-pink-400 p-1 cursor-pointer shrink-0"
                      aria-label="Save series"
                    >
                      <Bookmark className={`w-4 h-4 ${isSaved ? 'fill-pink-500 text-pink-500' : ''}`} />
                    </button>
                  </div>
                  <div className="text-xs text-zinc-400 truncate tabular-nums">
                    {series.genre}
                    <span aria-hidden="true"> · </span>
                    {series.language}
                    <span aria-hidden="true"> · </span>
                    {formatCompactCount(series.totalViews)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Series Detail & Episode Picker Bottom Sheet */}
      {detailSeries && !playerSeries && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4">
          <div className="w-full max-w-xl bg-[#110820] border border-purple-800/60 rounded-t-3xl sm:rounded-3xl max-h-[88vh] flex flex-col overflow-hidden shadow-2xl">
            <div className="p-4 border-b border-purple-900/50 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <h2 className="text-base font-bold text-white truncate">
                  {detailSeries.hindiTitle || detailSeries.title}
                </h2>
                <div className="text-xs text-zinc-400 truncate tabular-nums">
                  {detailSeries.genre} · {detailSeries.language} · {detailSeries.episodes.length} Episodes
                </div>
              </div>
              <button
                type="button"
                onClick={() => setDetailSeries(null)}
                className="min-w-[44px] min-h-[44px] rounded-xl bg-white/10 text-zinc-200 flex items-center justify-center cursor-pointer"
                aria-label="Close series details"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              <div className="flex gap-3.5">
                <img
                  src={detailSeries.posterUrl}
                  alt={detailSeries.title}
                  referrerPolicy="no-referrer"
                  className="w-24 aspect-[3/4] rounded-xl object-cover shrink-0 border border-purple-800/40"
                />
                <div className="space-y-2 flex-1">
                  <p className="text-xs text-zinc-300 leading-relaxed">{detailSeries.description}</p>
                  <div className="text-xs text-zinc-400">
                    Creator: @{detailSeries.creatorHandle}
                  </div>
                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => startWatchingSeries(detailSeries, 0)}
                      className="min-h-[40px] px-4 rounded-xl bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" />
                      <span>Play Ep 1</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        const targetId = detailSeries.id;
                        setDetailSeries(null);
                        onOpenBulkUpload(targetId);
                      }}
                      className="min-h-[40px] px-3 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Add Episodes</span>
                    </button>
                  </div>
                </div>
              </div>

              <div className="space-y-2 pt-2 border-t border-purple-900/40">
                <div className="flex items-center justify-between text-xs font-bold text-white">
                  <span>All Episodes ({detailSeries.episodes.length})</span>
                  <span className="text-zinc-400 font-normal">Tap any number to play</span>
                </div>
                {renderEpisodeGrid(detailSeries)}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Full-Screen 9:16 Vertical Binge Player (Kuku TV / Story TV Experience) */}
      {playerSeries && (
        <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-center">
          <div className="relative w-full max-w-md h-full bg-black overflow-hidden flex flex-col justify-between">
            {/* Active Episode Video */}
            {(() => {
              const currentEp = playerSeries.episodes[activeEpisodeIdx] || playerSeries.episodes[0];
              if (!currentEp) return null;
              const isLiked = Boolean(likedEpisodes[currentEp.id]);

              return (
                <>
                  <video
                    ref={videoRef}
                    key={currentEp.id}
                    src={currentEp.videoUrl}
                    poster={currentEp.thumbnailUrl}
                    autoPlay
                    playsInline
                    controls={false}
                    muted={isMuted || originalVolume <= 0}
                    onClick={() => {
                      if (!videoRef.current) return;
                      if (isMuted) {
                        setIsMuted(false);
                        videoRef.current.muted = false;
                        videoRef.current.volume = Math.max(0, Math.min(1, originalVolume));
                        if (videoRef.current.paused) videoRef.current.play().catch(() => {});
                      } else if (videoRef.current.paused) {
                        videoRef.current.play().catch(() => {});
                      } else {
                        videoRef.current.pause();
                      }
                    }}
                    onEnded={() => {
                      if (activeEpisodeIdx < playerSeries.episodes.length - 1) {
                        setAutoPlayCountdown(3);
                      }
                    }}
                    className="absolute inset-0 w-full h-full object-cover"
                  />

                  {/* Top Contrast Scrim */}
                  <div className="relative z-10 p-4 bg-gradient-to-b from-black/85 via-black/40 to-transparent flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setPlayerSeries(null);
                        setAutoPlayCountdown(null);
                      }}
                      className="min-w-[44px] min-h-[44px] rounded-full bg-black/50 text-white flex items-center justify-center cursor-pointer"
                      aria-label="Close series player"
                    >
                      <ChevronLeft className="w-5 h-5" />
                    </button>

                    <div className="flex-1 min-w-0 text-center">
                      <div className="text-xs font-bold text-white truncate">
                        {playerSeries.hindiTitle || playerSeries.title}
                      </div>
                      <div className="text-[11px] text-pink-300 tabular-nums">
                        Episode {currentEp.episodeNumber} of {playerSeries.episodes.length} ·{' '}
                        {currentEp.durationLabel}
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        const speeds: (1 | 1.25 | 1.5 | 2)[] = [1, 1.25, 1.5, 2];
                        const next = speeds[(speeds.indexOf(playbackRate) + 1) % speeds.length];
                        setPlaybackRate(next);
                      }}
                      className="min-h-[40px] px-2.5 rounded-xl bg-black/55 text-xs font-bold text-white tabular-nums cursor-pointer"
                    >
                      {playbackRate}x
                    </button>
                  </div>

                  {/* Auto-Play Next Episode Overlay */}
                  {autoPlayCountdown !== null && (
                    <div className="relative z-20 mx-auto my-auto p-4 rounded-2xl bg-black/85 border border-purple-700/60 text-center space-y-3 w-64">
                      <p className="text-xs font-bold text-white tabular-nums">
                        Next Episode ({currentEp.episodeNumber + 1}) in {autoPlayCountdown}s
                      </p>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setAutoPlayCountdown(null)}
                          className="flex-1 py-2 rounded-xl bg-white/10 text-xs font-semibold text-white cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setAutoPlayCountdown(null);
                            handleNextEpisode();
                          }}
                          className="flex-1 py-2 rounded-xl bg-[#ff167f] text-xs font-bold text-white cursor-pointer"
                        >
                          Play Now
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Bottom Scrim & Controls */}
                  <div className="relative z-10 p-4 pt-12 bg-gradient-to-t from-black/95 via-black/60 to-transparent space-y-3">
                    <div className="flex items-end justify-between gap-3">
                      <div className="space-y-1 flex-1 min-w-0">
                        <div className="text-sm font-bold text-white truncate">
                          Ep {currentEp.episodeNumber}: {currentEp.title}
                        </div>
                        <div className="text-xs text-zinc-300 truncate">
                          @{playerSeries.creatorHandle} · {playerSeries.genre} · Free Ad-Supported
                        </div>
                      </div>

                      {/* Vertical Side Actions */}
                      <div className="flex flex-col items-center gap-3 shrink-0">
                        <button
                          type="button"
                          onClick={() => toggleLikeEpisode(playerSeries, currentEp)}
                          className="flex flex-col items-center gap-0.5 text-white cursor-pointer"
                        >
                          <Heart
                            className={`w-6 h-6 ${isLiked ? 'fill-[#ff167f] text-[#ff167f]' : ''}`}
                          />
                          <span className="text-[11px] tabular-nums">
                            {formatCompactCount(currentEp.likes + (isLiked ? 1 : 0))}
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setShowEpisodeDrawer((v) => !v)}
                          className="flex flex-col items-center gap-0.5 text-white cursor-pointer"
                        >
                          <ListVideo className="w-6 h-6 text-pink-300" />
                          <span className="text-[11px] tabular-nums">
                            {playerSeries.episodes.length} Ep
                          </span>
                        </button>

                        <button
                          type="button"
                          onClick={() => setIsMuted((m) => !m)}
                          className="flex flex-col items-center gap-0.5 text-white cursor-pointer"
                        >
                          {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
                          <span className="text-[10px]">{isMuted ? 'Muted' : 'Sound'}</span>
                        </button>

                        {onShareSeries && (
                          <button
                            type="button"
                            onClick={() => onShareSeries(playerSeries, currentEp)}
                            className="flex flex-col items-center gap-0.5 text-white cursor-pointer"
                          >
                            <Share2 className="w-5 h-5" />
                            <span className="text-[10px]">Share</span>
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Episode Navigation Bar */}
                    <div className="flex items-center gap-2 pt-1">
                      <button
                        type="button"
                        disabled={activeEpisodeIdx === 0}
                        onClick={handlePrevEpisode}
                        className="min-h-[44px] px-3 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-semibold text-white disabled:opacity-35 flex items-center gap-1 cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                        <span>Prev</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setShowEpisodeDrawer(true)}
                        className="flex-1 min-h-[44px] px-3 rounded-xl bg-white/15 hover:bg-white/20 text-xs font-bold text-white flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <ListVideo className="w-4 h-4 text-pink-300" />
                        <span>Episodes (1–{playerSeries.episodes.length})</span>
                      </button>

                      <button
                        type="button"
                        disabled={activeEpisodeIdx >= playerSeries.episodes.length - 1}
                        onClick={handleNextEpisode}
                        className="min-h-[44px] px-3.5 rounded-xl bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-xs font-bold text-white disabled:opacity-35 flex items-center gap-1 cursor-pointer"
                      >
                        <span>Next</span>
                        <SkipForward className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Episode Drawer Inside Player */}
                  {showEpisodeDrawer && (
                    <div className="absolute inset-x-0 bottom-0 z-30 bg-[#120822]/95 backdrop-blur-xl border-t border-purple-800/60 rounded-t-3xl p-4 max-h-[68vh] overflow-y-auto space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-bold text-white">
                          Select Episode (1–{playerSeries.episodes.length})
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              const id = playerSeries.id;
                              setShowEpisodeDrawer(false);
                              setPlayerSeries(null);
                              onOpenBulkUpload(id);
                            }}
                            className="px-3 py-1.5 rounded-lg bg-white/10 text-xs font-semibold text-pink-300 flex items-center gap-1 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            Add Ep
                          </button>
                          <button
                            type="button"
                            onClick={() => setShowEpisodeDrawer(false)}
                            className="p-2 rounded-lg bg-white/10 text-white cursor-pointer"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      {renderEpisodeGrid(playerSeries, activeEpisodeIdx)}
                    </div>
                  )}
                </>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
};
