import React, { useState, useEffect, useMemo } from 'react';
import {
  Trophy,
  Award,
  Vote,
  Heart,
  MessageCircle,
  Share2,
  Sparkles,
  Upload,
  Plus,
  Flame,
  Search,
  Filter,
  Users,
  Coins,
  ChevronRight,
  Clock,
  CheckCircle2,
  MapPin,
  ExternalLink,
  ShieldCheck,
  Star,
  Gift,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import {
  CompetitionItem,
  ContestEntry,
  ArtistProfile,
  COMPETITION_CATEGORIES,
} from '../types/competition';
import { CompetitionService } from '../services/competitionService';
import { ContestDetailModal } from './ContestDetailModal';
import { ArtistProfileModal } from './ArtistProfileModal';
import { ContestEntryUploadModal } from './ContestEntryUploadModal';
import { CreateCompetitionModal } from './CreateCompetitionModal';

interface CompetitionArenaViewProps {
  currentUser: { username: string; name: string; avatar?: string; coins: number };
  onRewardCoins: (amount: number) => void;
  onOpenWallet?: () => void;
  onToast: (msg: string, type?: 'success' | 'coin' | 'info' | 'error') => void;
}

export const CompetitionArenaView: React.FC<CompetitionArenaViewProps> = ({
  currentUser,
  onRewardCoins,
  onOpenWallet,
  onToast,
}) => {
  // Data state
  const [competitions, setCompetitions] = useState<CompetitionItem[]>([]);
  const [entries, setEntries] = useState<ContestEntry[]>([]);
  const [selectedCompId, setSelectedCompId] = useState<string>('comp_1');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');

  // Active view tab inside Arena
  const [arenaTab, setArenaTab] = useState<'rankings' | 'gallery' | 'competitions' | 'winners'>('rankings');

  // Modals
  const [detailModalEntry, setDetailModalEntry] = useState<ContestEntry | null>(null);
  const [artistModalProfile, setArtistModalProfile] = useState<ArtistProfile | null>(null);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [createCompModalOpen, setCreateCompModalOpen] = useState(false);

  // Load initial data
  useEffect(() => {
    const loadedComps = CompetitionService.getCompetitions();
    setCompetitions(loadedComps);
    if (loadedComps.length > 0 && !selectedCompId) {
      setSelectedCompId(loadedComps[0].id);
    }
    const loadedEntries = CompetitionService.getEntries();
    setEntries(loadedEntries);
  }, []);

  const activeCompetition = useMemo(() => {
    return competitions.find((c) => c.id === selectedCompId) || competitions[0];
  }, [competitions, selectedCompId]);

  // Filtered entries for current competition
  const currentCompEntries = useMemo(() => {
    let list = entries.filter((e) => e.competitionId === selectedCompId);
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (e) =>
          e.title.toLowerCase().includes(q) ||
          e.artistName.toLowerCase().includes(q) ||
          e.entryNumber.toLowerCase().includes(q) ||
          e.city.toLowerCase().includes(q)
      );
    }
    return CompetitionService.sortAndRank(list);
  }, [entries, selectedCompId, searchQuery]);

  // Handlers for voting and likes
  const handleVote = (entryId: string) => {
    const res = CompetitionService.voteForEntry(entryId);
    if (res.alreadyVoted) {
      onToast('आप इस प्रविष्टि को पहले ही वोट दे चुके हैं! 🗳️', 'info');
      return;
    }
    if (res.success) {
      setEntries((prev) =>
        CompetitionService.sortAndRank(
          prev.map((e) => (e.id === entryId ? { ...e, votes: res.newVotes, hasUserVoted: true } : e))
        )
      );
      if (detailModalEntry?.id === entryId) {
        setDetailModalEntry((prev) => (prev ? { ...prev, votes: res.newVotes, hasUserVoted: true } : null));
      }
      // Give user 1 coin bonus for participating in voting
      onRewardCoins(1);
      onToast('🎉 आपका वोट सफलतापूर्वक दर्ज हुआ! (+1 🪙 बोनस कॉइन)', 'coin');
    }
  };

  const handleLike = (entryId: string) => {
    const res = CompetitionService.toggleLikeEntry(entryId);
    setEntries((prev) =>
      prev.map((e) => (e.id === entryId ? { ...e, likes: res.newLikes, hasUserLiked: res.isLiked } : e))
    );
    if (detailModalEntry?.id === entryId) {
      setDetailModalEntry((prev) => (prev ? { ...prev, likes: res.newLikes, hasUserLiked: res.isLiked } : null));
    }
  };

  const handleShare = (entryId: string) => {
    CompetitionService.shareEntry(entryId);
    setEntries((prev) =>
      CompetitionService.sortAndRank(
        prev.map((e) => (e.id === entryId ? { ...e, votes: e.votes + 3, sharesCount: (e.sharesCount || 0) + 1 } : e))
      )
    );
    if (detailModalEntry?.id === entryId) {
      setDetailModalEntry((prev) =>
        prev ? { ...prev, votes: prev.votes + 3, sharesCount: (prev.sharesCount || 0) + 1 } : null
      );
    }

    if (navigator.share) {
      navigator.share({
        title: 'Trending All India Talent Competition',
        text: `🔥 Check out this incredible artwork on Trending! Vote & Support now!`,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard?.writeText(window.location.href);
      onToast('प्रविष्टि का लिंक कॉपी हो गया! दोस्तों को शेयर कर +3 वोट्स दिलाएं 🚀', 'success');
    }
  };

  const handleOpenArtist = (handle: string, name: string) => {
    const prof = CompetitionService.getArtistProfile(handle, name);
    setArtistModalProfile(prof);
  };

  const handleEntrySubmitted = (newEntry: ContestEntry) => {
    setEntries((prev) => CompetitionService.sortAndRank([newEntry, ...prev]));
    setSelectedCompId(newEntry.competitionId);
    setArenaTab('gallery');
  };

  const handleCompetitionCreated = (newComp: CompetitionItem) => {
    setCompetitions((prev) => [newComp, ...prev]);
    setSelectedCompId(newComp.id);
  };

  // Top 3 Podium for Rankings
  const top1 = currentCompEntries[0];
  const top2 = currentCompEntries[1];
  const top3 = currentCompEntries[2];
  const restEntries = currentCompEntries.slice(3);

  return (
    <div className="w-full flex flex-col space-y-4 pb-14 animate-in fade-in duration-200">
      {/* 1. Header Banner Card */}
      <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-br from-[#2b0e4a] via-[#16072b] to-[#0a0314] border border-purple-800/40 shadow-2xl relative overflow-hidden">
        {/* Glow accents */}
        <div className="absolute -top-16 -right-16 w-52 h-52 bg-[#ff167f]/20 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-52 h-52 bg-[#7a35ff]/20 rounded-full blur-3xl pointer-events-none" />

        <div className="flex items-center justify-between relative z-10 mb-2">
          <div className="flex items-center gap-2">
            <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-amber-400 to-yellow-500 text-black text-[10px] font-black uppercase tracking-wider flex items-center gap-1 shadow-md">
              <Trophy className="w-3 h-3 fill-black" />
              ALL-INDIA TALENT ARENA
            </span>
            <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[10px] font-bold">
              LIVE VOTING 🗳️
            </span>
          </div>

          <button
            onClick={() => setCreateCompModalOpen(true)}
            className="px-2.5 py-1 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 text-purple-200 border border-purple-500/30 text-[11px] font-bold flex items-center gap-1 transition-all active:scale-95 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>मुकाबला बनाएं</span>
          </button>
        </div>

        <h1 className="text-xl sm:text-2xl font-black text-white relative z-10 flex items-center gap-2">
          <span>🏆 राष्ट्रीय टैलेंट व आर्ट प्रतियोगिता</span>
        </h1>
        <p className="text-xs text-purple-200/80 mt-1 relative z-10">
          Contest → Upload → Public Voting → Ranking → Winner 🏆 (10 Coins = ₹1)
        </p>

        {/* Quick Top CTA Buttons */}
        <div className="flex items-center gap-2 mt-4 relative z-10">
          <button
            onClick={() => setUploadModalOpen(true)}
            className="flex-1 py-3 px-4 rounded-2xl bg-gradient-to-r from-[#ff167f] via-[#c026d3] to-[#7a35ff] text-white font-black text-xs sm:text-sm tracking-wide shadow-xl shadow-pink-500/25 hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-2 cursor-pointer"
          >
            <Upload className="w-4 h-4 stroke-[2.5]" />
            <span>अपना चित्र / टैलेंट Upload करें 🖼️</span>
          </button>

          {onOpenWallet && (
            <button
              onClick={onOpenWallet}
              className="py-3 px-3.5 rounded-2xl bg-black/40 border border-amber-500/30 hover:border-amber-400 text-amber-300 font-bold text-xs flex items-center gap-1.5 transition-all cursor-pointer shadow-md"
            >
              <Coins className="w-4 h-4" />
              <span>{currentUser.coins.toLocaleString()} 🪙</span>
            </button>
          )}
        </div>
      </div>

      {/* 2. Horizontal 26 Categories Pill Bar */}
      <div>
        <div className="flex items-center justify-between px-1 mb-1.5">
          <span className="text-[11px] font-black text-white/70 uppercase tracking-wider flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-pink-400" />
            26 टैलेंट श्रेणियां (Talent Categories)
          </span>
          <span className="text-[10px] text-white/40">स्वाइप करें →</span>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
          <button
            onClick={() => setSelectedCategory('all')}
            className={`shrink-0 px-3.5 py-2 rounded-2xl text-xs font-black transition-all flex items-center gap-1.5 cursor-pointer shadow-md ${
              selectedCategory === 'all'
                ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white ring-2 ring-pink-500/40'
                : 'bg-[#150a29] text-white/70 hover:text-white border border-purple-800/30'
            }`}
          >
            <span>🌟</span>
            <span>सभी (All 26)</span>
          </button>

          {COMPETITION_CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => {
                setSelectedCategory(cat.id);
                // If a competition matches this category, pick it
                const matched = competitions.find((c) => c.category === cat.id);
                if (matched) setSelectedCompId(matched.id);
              }}
              className={`shrink-0 px-3 py-2 rounded-2xl text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-md ${
                selectedCategory === cat.id
                  ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white ring-2 ring-pink-500/40'
                  : 'bg-[#150a29] text-white/70 hover:text-white border border-purple-800/30'
              }`}
            >
              <span>{cat.icon}</span>
              <span>{cat.label}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 3. Active Competition Spotlight Hero Card */}
      {activeCompetition && (
        <div className="relative rounded-3xl overflow-hidden bg-gradient-to-br from-[#1d0b36] via-[#120722] to-[#0c0417] border border-amber-500/30 shadow-xl">
          <div className="relative h-44 sm:h-52 w-full overflow-hidden">
            <img
              src={activeCompetition.bannerUrl}
              alt={activeCompetition.title}
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#120722] via-[#120722]/50 to-transparent" />

            {/* Badges on Banner */}
            <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
              <span className="px-2.5 py-0.5 rounded-full bg-black/70 backdrop-blur-md text-[10px] font-black text-amber-300 border border-amber-500/40 flex items-center gap-1">
                <Trophy className="w-3 h-3 text-amber-400" />
                इनाम: ₹{activeCompetition.totalPrizeInr.toLocaleString()}
              </span>

              {activeCompetition.entryType === 'FREE' ? (
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/80 backdrop-blur-md text-[10px] font-black text-black">
                  FREE ENTRY 🟢
                </span>
              ) : (
                <span className="px-2.5 py-0.5 rounded-full bg-amber-500/80 backdrop-blur-md text-[10px] font-black text-black flex items-center gap-0.5">
                  ⭐ PREMIUM ({activeCompetition.entryCoins} 🪙)
                </span>
              )}
            </div>

            <div className="absolute top-3 right-3 px-2.5 py-0.5 rounded-full bg-black/70 backdrop-blur-md text-[10px] font-bold text-white/80 border border-white/10 flex items-center gap-1">
              <Clock className="w-3 h-3 text-pink-400" />
              <span>Ends: {activeCompetition.endDate}</span>
            </div>

            {/* Title & Theme Overlay */}
            <div className="absolute bottom-3 left-4 right-4">
              <span className="text-[10px] font-bold text-amber-300 uppercase tracking-widest block">
                {activeCompetition.sponsorName && `Sponsored by ${activeCompetition.sponsorName}`}
              </span>
              <h2 className="text-base sm:text-xl font-black text-white leading-tight mt-0.5">
                {activeCompetition.titleHindi || activeCompetition.title}
              </h2>
              <div className="flex items-center gap-3 text-[11px] text-white/70 mt-1">
                <span className="text-pink-300 font-semibold">थीम: {activeCompetition.theme}</span>
                <span>•</span>
                <span className="text-amber-300 font-bold flex items-center gap-0.5">
                  <Users className="w-3 h-3" />
                  {activeCompetition.participantsCount.toLocaleString()} Participants
                </span>
              </div>
            </div>
          </div>

          {/* Quick Selection Dropdown & Prize Breakdown Pill */}
          <div className="p-3.5 bg-black/40 border-t border-purple-800/30 flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-white/60">प्रतियोगिता बदलें:</span>
              <select
                value={selectedCompId}
                onChange={(e) => setSelectedCompId(e.target.value)}
                className="bg-[#180b30] border border-purple-700/50 rounded-xl px-2.5 py-1 text-xs font-bold text-white focus:outline-none"
              >
                {competitions.map((c) => (
                  <option key={c.id} value={c.id} className="bg-[#180b30] text-white">
                    {c.titleHindi || c.title}
                  </option>
                ))}
              </select>
            </div>

            <button
              onClick={() => setUploadModalOpen(true)}
              className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-500 text-black text-xs font-black shadow-md hover:brightness-110 active:scale-95 transition-all flex items-center gap-1 cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 stroke-[2.5]" />
              <span>चित्र भेजें (Submit Entry)</span>
            </button>
          </div>
        </div>
      )}

      {/* 4. Sub-Navigation Tabs Inside Arena */}
      <div className="flex border-b border-purple-800/40 bg-[#120722] rounded-2xl p-1 gap-1">
        <button
          onClick={() => setArenaTab('rankings')}
          className={`flex-1 py-2 px-2 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            arenaTab === 'rankings'
              ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white shadow-md'
              : 'text-zinc-400 hover:text-white'
          }`}
        >
          <Trophy className="w-3.5 h-3.5 text-amber-300" />
          <span>लाइव रैंकिंग (Top 100)</span>
        </button>

        <button
          onClick={() => setArenaTab('gallery')}
          className={`flex-1 py-2 px-2 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            arenaTab === 'gallery'
              ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white shadow-md'
              : 'text-zinc-400 hover:text-white'
          }`}
        >
          <Vote className="w-3.5 h-3.5 text-pink-300" />
          <span>वोटिंग गैलरी ({currentCompEntries.length})</span>
        </button>

        <button
          onClick={() => setArenaTab('winners')}
          className={`flex-1 py-2 px-2 rounded-xl text-xs font-black transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
            arenaTab === 'winners'
              ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white shadow-md'
              : 'text-zinc-400 hover:text-white'
          }`}
        >
          <Award className="w-3.5 h-3.5 text-yellow-300" />
          <span>विजेता व इनाम (Prizes)</span>
        </button>
      </div>

      {/* Search Bar */}
      <div className="relative">
        <Search className="absolute left-3.5 top-3 w-4 h-4 text-purple-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="कलाकार, चित्र का नाम या Entry # खोजें (Search)..."
          className="w-full bg-[#120722] border border-purple-800/40 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#ff167f]"
        />
      </div>

      {/* 5. TAB: LIVE RANKINGS & LEADERBOARD (Top 10 / Top 100 System as specified) */}
      {arenaTab === 'rankings' && (
        <div className="space-y-4">
          {/* Top 3 Visual Podium as requested in prompt */}
          {top1 && (
            <div className="p-4 rounded-3xl bg-gradient-to-b from-[#251042] via-[#140826] to-[#0b0316] border border-amber-500/30 shadow-xl">
              <div className="text-center mb-3">
                <span className="text-[10px] font-black uppercase tracking-widest text-amber-300 block">
                  ★ ALL-INDIA TOP 3 LEADERBOARD ★
                </span>
                <h3 className="text-sm font-extrabold text-white">वर्तमान लीडर्स व सार्वजनिक वोट संख्या</h3>
              </div>

              <div className="grid grid-cols-3 gap-2 items-end pt-2">
                {/* 🥈 #2 Runner-up */}
                {top2 ? (
                  <div
                    onClick={() => setDetailModalEntry(top2)}
                    className="flex flex-col items-center p-2 rounded-2xl bg-black/40 border border-slate-400/30 hover:border-slate-300 transition-all cursor-pointer group"
                  >
                    <div className="relative mb-1.5">
                      <img
                        src={top2.mediaUrl}
                        alt={top2.title}
                        className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover ring-2 ring-slate-300 shadow-md group-hover:scale-105 transition-transform"
                      />
                      <span className="absolute -top-2 -right-1 px-1.5 py-0.5 rounded-full bg-slate-300 text-black text-[9px] font-black">
                        🥈 #2
                      </span>
                    </div>
                    <span className="text-xs font-black text-white truncate max-w-full text-center">
                      {top2.artistName}
                    </span>
                    <span className="text-[10px] font-extrabold text-slate-300 mt-0.5">
                      {top2.votes.toLocaleString()} Votes
                    </span>
                    <span className="text-[9px] text-white/50">{top2.likes.toLocaleString()} ❤️</span>
                  </div>
                ) : (
                  <div />
                )}

                {/* 🥇 #1 Winner (Center Tall) */}
                <div
                  onClick={() => setDetailModalEntry(top1)}
                  className="flex flex-col items-center p-2.5 rounded-2xl bg-gradient-to-b from-amber-500/20 to-black/60 border-2 border-amber-400 shadow-xl shadow-amber-500/20 hover:scale-[1.02] transition-all cursor-pointer group"
                >
                  <div className="relative mb-1.5">
                    <img
                      src={top1.mediaUrl}
                      alt={top1.title}
                      className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl object-cover ring-4 ring-amber-400 shadow-xl group-hover:scale-105 transition-transform"
                    />
                    <span className="absolute -top-3 -right-2 px-2 py-0.5 rounded-full bg-gradient-to-r from-amber-400 to-yellow-400 text-black text-[10px] font-black shadow-md flex items-center gap-0.5">
                      <Trophy className="w-3 h-3 fill-black" />
                      🥇 #1
                    </span>
                  </div>
                  <span className="text-xs sm:text-sm font-black text-amber-300 truncate max-w-full text-center">
                    {top1.artistName}
                  </span>
                  <span className="text-xs font-black text-emerald-400 mt-0.5">
                    {top1.votes.toLocaleString()} Votes
                  </span>
                  <span className="text-[10px] text-rose-300 font-bold">{top1.likes.toLocaleString()} ❤️</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleVote(top1.id);
                    }}
                    className="mt-2 w-full py-1 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-400 text-black text-[10px] font-black active:scale-95 transition-all"
                  >
                    वोट दें 🗳️
                  </button>
                </div>

                {/* 🥉 #3 3rd Place */}
                {top3 ? (
                  <div
                    onClick={() => setDetailModalEntry(top3)}
                    className="flex flex-col items-center p-2 rounded-2xl bg-black/40 border border-amber-700/30 hover:border-amber-600 transition-all cursor-pointer group"
                  >
                    <div className="relative mb-1.5">
                      <img
                        src={top3.mediaUrl}
                        alt={top3.title}
                        className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover ring-2 ring-amber-700 shadow-md group-hover:scale-105 transition-transform"
                      />
                      <span className="absolute -top-2 -right-1 px-1.5 py-0.5 rounded-full bg-amber-700 text-white text-[9px] font-black">
                        🥉 #3
                      </span>
                    </div>
                    <span className="text-xs font-black text-white truncate max-w-full text-center">
                      {top3.artistName}
                    </span>
                    <span className="text-[10px] font-extrabold text-amber-500 mt-0.5">
                      {top3.votes.toLocaleString()} Votes
                    </span>
                    <span className="text-[9px] text-white/50">{top3.likes.toLocaleString()} ❤️</span>
                  </div>
                ) : (
                  <div />
                )}
              </div>
            </div>
          )}

          {/* Full Top 10 / Top 100 Ranking Table */}
          <div className="rounded-3xl bg-[#120722] border border-purple-800/40 overflow-hidden shadow-xl">
            <div className="p-3.5 bg-black/40 border-b border-purple-800/30 flex items-center justify-between">
              <span className="text-xs font-black text-white flex items-center gap-1.5">
                <Trophy className="w-4 h-4 text-amber-400" />
                सम्पूर्ण रैंकिंग लिस्ट (National Leaderboard)
              </span>
              <span className="text-[11px] text-purple-300 font-semibold">
                कुल {currentCompEntries.length} प्रविष्टियां
              </span>
            </div>

            <div className="divide-y divide-purple-900/30">
              {currentCompEntries.map((item) => (
                <div
                  key={item.id}
                  onClick={() => setDetailModalEntry(item)}
                  className="p-3 sm:p-3.5 hover:bg-white/5 transition-colors flex items-center justify-between gap-3 cursor-pointer group"
                >
                  {/* Left: Rank Badge + Thumbnail */}
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-7 text-center shrink-0">
                      {item.rank === 1 ? (
                        <span className="text-base">🥇</span>
                      ) : item.rank === 2 ? (
                        <span className="text-base">🥈</span>
                      ) : item.rank === 3 ? (
                        <span className="text-base">🥉</span>
                      ) : (
                        <span className="text-xs font-black text-white/60">#{item.rank}</span>
                      )}
                    </div>

                    <img
                      src={item.mediaUrl}
                      alt={item.title}
                      className="w-12 h-12 rounded-xl object-cover ring-1 ring-white/10 group-hover:ring-pink-500 transition-all shrink-0"
                    />

                    <div className="min-w-0">
                      <h4 className="text-xs sm:text-sm font-black text-white truncate group-hover:text-pink-300 transition-colors">
                        {item.title}
                      </h4>
                      <div className="flex items-center gap-1.5 text-[11px] text-white/60 mt-0.5">
                        <span
                          onClick={(e) => {
                            e.stopPropagation();
                            handleOpenArtist(item.artistHandle, item.artistName);
                          }}
                          className="font-semibold text-purple-200 hover:underline"
                        >
                          {item.artistName}
                        </span>
                        <span>•</span>
                        <span className="text-[10px] text-white/40">{item.city}</span>
                      </div>
                    </div>
                  </div>

                  {/* Right: Votes & Quick Vote Button */}
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <div className="text-xs sm:text-sm font-black text-amber-300">
                        {item.votes.toLocaleString()}
                      </div>
                      <div className="text-[9px] text-white/50 uppercase font-bold">Votes</div>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleVote(item.id);
                      }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-black transition-all active:scale-95 cursor-pointer ${
                        item.hasUserVoted
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                          : 'bg-gradient-to-r from-amber-400 to-yellow-400 text-black hover:brightness-110 shadow-md'
                      }`}
                    >
                      {item.hasUserVoted ? '✓ Voted' : 'Vote 🗳️'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 6. TAB: VOTING GALLERY (Feed of all artworks as requested) */}
      {arenaTab === 'gallery' && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {currentCompEntries.map((item) => (
              <div
                key={item.id}
                className="rounded-3xl bg-[#120722] border border-purple-800/40 overflow-hidden shadow-xl flex flex-col group hover:border-pink-500/40 transition-all"
              >
                {/* Image Showcase */}
                <div
                  onClick={() => setDetailModalEntry(item)}
                  className="relative h-56 bg-black overflow-hidden cursor-pointer"
                >
                  <img
                    src={item.mediaUrl}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />

                  {/* Rank badge */}
                  <div className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-black/75 backdrop-blur-md text-[10px] font-black text-amber-300 border border-white/10 flex items-center gap-1 shadow-lg">
                    <Trophy className="w-3 h-3 text-amber-400" />
                    <span>Rank #{item.rank}</span>
                  </div>

                  {/* Entry Number */}
                  <div className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-black/60 text-[9px] text-white/70 font-mono">
                    {item.entryNumber}
                  </div>
                </div>

                {/* Info Card */}
                <div className="p-3.5 flex-1 flex flex-col justify-between">
                  <div>
                    <h3
                      onClick={() => setDetailModalEntry(item)}
                      className="text-sm font-black text-white hover:text-pink-300 transition-colors cursor-pointer"
                    >
                      {item.title}
                    </h3>

                    {/* Artist Pill */}
                    <div
                      onClick={() => handleOpenArtist(item.artistHandle, item.artistName)}
                      className="flex items-center gap-2 mt-2 cursor-pointer hover:opacity-80 transition-opacity"
                    >
                      <img
                        src={item.artistAvatar}
                        alt={item.artistName}
                        className="w-6 h-6 rounded-full object-cover ring-1 ring-purple-500"
                      />
                      <span className="text-xs font-bold text-purple-200">{item.artistName}</span>
                      <span className="text-[10px] text-white/40">({item.city})</span>
                    </div>

                    <p className="text-[11px] text-white/70 mt-2 line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                  </div>

                  {/* Actions Bar */}
                  <div className="mt-3 pt-3 border-t border-purple-900/30 flex items-center justify-between gap-2">
                    <button
                      onClick={() => handleVote(item.id)}
                      className={`flex-1 py-2 px-3 rounded-xl font-black text-xs flex items-center justify-center gap-1.5 transition-all active:scale-95 cursor-pointer shadow-md ${
                        item.hasUserVoted
                          ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                          : 'bg-gradient-to-r from-amber-400 to-yellow-400 text-black hover:brightness-110'
                      }`}
                    >
                      <Vote className="w-3.5 h-3.5" />
                      <span>{item.hasUserVoted ? 'Voted' : 'Vote दें'}</span>
                      <span className="px-1.5 py-0.2 rounded bg-black/20 text-[10px]">
                        {item.votes.toLocaleString()}
                      </span>
                    </button>

                    <button
                      onClick={() => handleLike(item.id)}
                      className={`p-2 rounded-xl text-xs font-bold border flex items-center gap-1 transition-all active:scale-95 cursor-pointer ${
                        item.hasUserLiked
                          ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                          : 'bg-white/5 text-white/70 border-white/10 hover:bg-white/10'
                      }`}
                    >
                      <Heart className={`w-3.5 h-3.5 ${item.hasUserLiked ? 'fill-rose-500 text-rose-500' : ''}`} />
                      <span>{item.likes}</span>
                    </button>

                    <button
                      onClick={() => handleShare(item.id)}
                      className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 border border-white/10 transition-all active:scale-95 cursor-pointer"
                      title="Share (+3 Votes Boost)"
                    >
                      <Share2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 7. TAB: WINNERS & PRIZES (इनाम व कमाई का सिस्टम) */}
      {arenaTab === 'winners' && (
        <div className="space-y-4">
          {/* Prize Pool Distribution Banner */}
          <div className="p-4 rounded-3xl bg-gradient-to-br from-[#260f3d] via-[#150726] to-[#090212] border border-amber-500/30 shadow-xl">
            <div className="flex items-center justify-between mb-3">
              <div>
                <span className="text-[10px] font-black uppercase text-amber-300 tracking-wider block">
                  CASH PRIZE POOL • सीधे बैंक/वॉलेट ट्रांसफर
                </span>
                <h3 className="text-base font-black text-white mt-0.5">
                  कुल पुरस्कार राशि: ₹{activeCompetition.totalPrizeInr.toLocaleString()} (
                  {(activeCompetition.totalPrizeCoins || activeCompetition.totalPrizeInr * 10).toLocaleString()} Coins)
                </h3>
              </div>
              <div className="w-12 h-12 rounded-2xl bg-amber-400/20 border border-amber-400/40 flex items-center justify-center text-2xl">
                🏆
              </div>
            </div>

            <div className="space-y-2 mt-3">
              {activeCompetition.prizeDistribution.map((p) => (
                <div
                  key={p.rank}
                  className="p-3 rounded-2xl bg-black/40 border border-white/10 flex items-center justify-between"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="text-lg">
                      {p.rank === 1 ? '🥇' : p.rank === 2 ? '🥈' : p.rank === 3 ? '🥉' : '🎖️'}
                    </span>
                    <div>
                      <h4 className="text-xs font-black text-white">{p.label}</h4>
                      <p className="text-[10px] text-white/60">{p.trophy}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-xs font-black text-emerald-400 block">₹{p.inr.toLocaleString()}</span>
                    <span className="text-[10px] text-amber-300 font-bold">{p.coins.toLocaleString()} Coins</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Rules reminder */}
            <div className="mt-4 p-3 rounded-2xl bg-purple-900/20 border border-purple-800/40 text-[11px] text-purple-200 leading-relaxed">
              <span className="font-bold text-white block mb-1">प्रतियोगिता नियम व शर्तें:</span>
              <ul className="list-disc list-inside space-y-1 text-white/80">
                {activeCompetition.rules.map((rule, idx) => (
                  <li key={idx}>{rule}</li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      )}

      {/* Modals */}
      <ContestDetailModal
        isOpen={!!detailModalEntry}
        onClose={() => setDetailModalEntry(null)}
        entry={detailModalEntry}
        currentUser={currentUser}
        onVote={handleVote}
        onLike={handleLike}
        onShare={handleShare}
        onOpenArtistProfile={handleOpenArtist}
        onToast={onToast}
      />

      <ArtistProfileModal
        isOpen={!!artistModalProfile}
        onClose={() => setArtistModalProfile(null)}
        profile={artistModalProfile}
        entries={entries}
        onSelectEntry={(e) => {
          setArtistModalProfile(null);
          setDetailModalEntry(e);
        }}
        onToast={onToast}
      />

      <ContestEntryUploadModal
        isOpen={uploadModalOpen}
        onClose={() => setUploadModalOpen(false)}
        competitions={competitions}
        selectedCompetitionId={selectedCompId}
        currentUser={currentUser}
        onEntrySubmitted={handleEntrySubmitted}
        onRewardCoins={onRewardCoins}
        onToast={onToast}
      />

      <CreateCompetitionModal
        isOpen={createCompModalOpen}
        onClose={() => setCreateCompModalOpen(false)}
        onCompetitionCreated={handleCompetitionCreated}
        onToast={onToast}
      />
    </div>
  );
};
