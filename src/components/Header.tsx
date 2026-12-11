import React from 'react';
import { TrendingLogo } from './TrendingLogo';
import { Search, Clock, Gift, Clapperboard, PlusSquare, Megaphone, Download } from 'lucide-react';
import { UserProfile } from '../types';
import { TranslationStrings } from '../i18n/translations';
import { LANGUAGES } from '../i18n/languages';
import { TIME_BONUS_MILESTONES } from '../data/timeBonusData';

interface HeaderProps {
  user: UserProfile;
  activeTab: string;
  currentLang: string;
  t: TranslationStrings;
  usageSeconds?: number;
  unreadCount?: number;
  onOpenLanguageSelector: () => void;
  onOpenRewards: () => void;
  onOpenSearch: () => void;
  onOpenRankings?: () => void;
  onOpenCompetitions?: () => void;
  onOpenProfile: () => void;
  onOpenAuth: () => void;
  onOpenSeries?: () => void;
  onOpenStoryCreator?: () => void;
  onOpenMusicHub?: () => void;
  onOpenApnaMusic?: () => void;
  onOpenAppDownload?: () => void;
  onOpenAdStudio?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  user,
  activeTab,
  currentLang,
  t,
  usageSeconds = 0,
  onOpenLanguageSelector,
  onOpenRewards,
  onOpenSearch,
  onOpenRankings,
  onOpenCompetitions,
  onOpenProfile,
  onOpenAuth,
  onOpenSeries,
  onOpenStoryCreator,
  onOpenMusicHub,
  onOpenApnaMusic,
  onOpenAppDownload,
  onOpenAdStudio,
}) => {
  const currentLangObj = LANGUAGES.find((l) => l.code === currentLang) || LANGUAGES[1];
  
  const currentHours = usageSeconds / 3600;
  const claimedList = user.claimedTimeMilestones || [];
  const claimableCount = TIME_BONUS_MILESTONES.filter(
    (m) => currentHours >= m.hours && !claimedList.includes(m.hours)
  ).length;

  const usageMins = Math.floor(usageSeconds / 60);

  return (
    <header className="sticky top-0 z-30 min-h-16 pt-[env(safe-area-inset-top)] w-full max-w-lg mx-auto bg-[#0d0718]/90 backdrop-blur-xl border-b border-purple-900/30 px-2.5 sm:px-4 flex items-center justify-between gap-2 transition-colors">
      {/* Brand Logo */}
      <div
        className="cursor-pointer transition-transform active:scale-95 shrink-0"
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      >
        <TrendingLogo size="sm" showText={true} />
      </div>

      {/* Action shortcuts */}
      <div className="flex items-center gap-1.5 sm:gap-2 overflow-x-auto no-scrollbar py-1">
        {/* Time Bonus Pill / Live Usage Timer */}
        <button
          onClick={onOpenRewards}
          className={`flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-full border transition-all active:scale-95 cursor-pointer shadow-sm relative ${
            claimableCount > 0
              ? 'bg-gradient-to-r from-amber-500/30 via-rose-500/30 to-purple-500/30 border-amber-400 text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.4)] animate-pulse'
              : 'bg-[#1a0c2e] hover:bg-[#271345] border-purple-800/40 text-purple-200'
          }`}
          title="App Usage Time Bonus (समय पर बोनस)"
        >
          {claimableCount > 0 ? (
            <Gift className="w-3.5 h-3.5 text-amber-300 animate-bounce" />
          ) : (
            <Clock className="w-3.5 h-3.5 text-purple-300" />
          )}
          <span className="text-[11px] font-bold">
            {usageMins >= 60 ? `${(usageSeconds / 3600).toFixed(1)}h` : `${usageMins}m`}
          </span>
          {claimableCount > 0 && (
            <span className="hidden xs:inline text-[10px] font-black text-amber-300 uppercase">
              Claim!
            </span>
          )}
        </button>

        {/* Apna Music Studio shortcut */}
        {onOpenApnaMusic && (
          <button
            onClick={onOpenApnaMusic}
            className="flex items-center gap-1 px-2 sm:px-2.5 py-1.5 rounded-full bg-gradient-to-r from-emerald-500/25 via-teal-500/25 to-purple-500/25 hover:from-emerald-500/40 hover:to-purple-500/40 border border-emerald-400/50 text-emerald-300 text-xs font-bold transition-all active:scale-95 cursor-pointer shadow-[0_0_10px_rgba(16,185,129,0.2)]"
            title="अपना म्यूजिक स्टूडियो (Apna Music Studio - 5 से 8 मिनट ऑडियो)"
          >
            <span>🎙️</span>
            <span className="text-[11px] font-extrabold text-white">Apna Music</span>
          </button>
        )}

        {/* All-India Talent Competitions shortcut */}
        {onOpenCompetitions && (
          <button
            onClick={onOpenCompetitions}
            className={`flex items-center gap-1 px-2.5 py-1.5 rounded-full border text-xs font-bold transition-all active:scale-95 cursor-pointer shadow-sm ${
              activeTab === 'competitions'
                ? 'bg-gradient-to-r from-amber-400 to-yellow-400 text-black border-amber-300 font-black shadow-[0_0_12px_rgba(245,158,11,0.5)]'
                : 'bg-gradient-to-r from-amber-500/20 via-pink-500/20 to-purple-500/20 hover:from-amber-500/30 text-amber-300 border-amber-400/40'
            }`}
            title="All-India Talent Competitions (अखिल भारतीय टैलेंट प्रतियोगिता 🏆)"
          >
            <span>🏆</span>
            <span className="text-[11px] font-black">मुकाबला</span>
          </button>
        )}

        {/* Top 50 Quick Shortcut if not on rankings */}
        {activeTab !== 'rankings' && onOpenRankings && (
          <button
            onClick={onOpenRankings}
            className="flex items-center gap-1 px-2.5 py-1.5 rounded-full bg-gradient-to-r from-amber-500/20 via-rose-500/20 to-purple-500/20 hover:from-amber-500/30 hover:to-purple-500/30 border border-amber-400/40 text-amber-300 text-xs font-bold transition-all active:scale-95 cursor-pointer"
            title="Open Instagram Top 50 Rankings"
          >
            <span>🏆</span>
            <span className="hidden xs:inline text-[11px]">Top 50</span>
          </button>
        )}

        {/* Language Switcher Pill */}
        <button
          onClick={onOpenLanguageSelector}
          className="flex items-center gap-1 px-2 py-1.5 rounded-full bg-[#1c0f33] hover:bg-[#281549] border border-purple-800/40 text-xs font-semibold text-purple-200 hover:text-white transition-all active:scale-95 cursor-pointer shadow-sm"
          title="Change App Language / भाषा चुनें"
        >
          <span className="text-xs">{currentLangObj.flag}</span>
          <span className="font-bold text-[11px] uppercase tracking-wide">
            {currentLang.slice(0, 2).toUpperCase()}
          </span>
        </button>

        {/* Coins Badge */}
        <button
          onClick={onOpenRewards}
          className="group relative flex items-center gap-1 px-2.5 sm:px-3 py-1.5 rounded-full bg-gradient-to-r from-[#2a1344] to-[#1d0b33] border border-amber-400/40 hover:border-amber-400 text-amber-300 shadow-[0_0_12px_rgba(245,158,11,0.2)] hover:shadow-[0_0_18px_rgba(245,158,11,0.4)] transition-all active:scale-95 cursor-pointer"
          title="Creator Coins Balance"
        >
          <span className="text-sm sm:text-base animate-pulse">🪙</span>
          <b className="text-xs sm:text-sm font-bold tracking-tight text-white group-hover:text-amber-200">
            {user.coins.toLocaleString('en-IN', {
              minimumFractionDigits: Number.isInteger(user.coins) ? 0 : 2,
              maximumFractionDigits: 2,
            })}
          </b>
          <span className="hidden sm:inline text-[10px] uppercase font-semibold text-amber-400/90 tracking-wider">
            {t.coinsPill}
          </span>
          <span className="absolute -top-1 -right-1 flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
          </span>
        </button>

        {/* Instagram Create Story / Post Shortcut */}
        {onOpenStoryCreator && (
          <button
            onClick={onOpenStoryCreator}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#1e1333]/80 hover:bg-[#2d1b4d] border border-purple-800/40 flex items-center justify-center text-zinc-300 hover:text-white transition-all active:scale-90 cursor-pointer"
            title="Create Story / रील या स्टोरी बनाएं"
            aria-label="Create Story"
          >
            <PlusSquare className="w-4 h-4 text-pink-400" />
          </button>
        )}

        {/* App Download & Online Version v3.5.0 */}
        {onOpenAppDownload && (
          <button
            onClick={onOpenAppDownload}
            className="flex items-center gap-1 px-2 py-1.5 rounded-full bg-gradient-to-r from-emerald-500/20 to-cyan-500/20 hover:from-emerald-500/35 hover:to-cyan-500/35 border border-emerald-400/50 text-emerald-300 text-[11px] font-black transition-all active:scale-95 cursor-pointer"
            title="Download App v3.5.0 (Online Auto-Update)"
            aria-label="Download App"
          >
            <Download className="w-3.5 h-3.5 text-emerald-300" />
            <span className="hidden xs:inline">v3.5</span>
          </button>
        )}

        {/* Ads Studio / Promote Shortcut */}
        {onOpenAdStudio && (
          <button
            onClick={onOpenAdStudio}
            className="flex items-center gap-1 px-2 py-1.5 rounded-full bg-gradient-to-r from-amber-500/20 to-pink-500/20 hover:from-amber-500/35 hover:to-pink-500/35 border border-amber-400/50 text-amber-300 text-[11px] font-black transition-all active:scale-95 cursor-pointer"
            title="Ads Studio (Story, Reel & Post में विज्ञापन दें)"
            aria-label="Ads Studio"
          >
            <Megaphone className="w-3.5 h-3.5 text-amber-300" />
            <span className="hidden sm:inline">Ads</span>
          </button>
        )}

        {/* Short Series Hub Shortcut */}
        {onOpenSeries && (
          <button
            onClick={onOpenSeries}
            className={`flex items-center gap-1 px-2 py-1.5 rounded-full border text-[11px] font-black transition-all active:scale-95 cursor-pointer ${
              activeTab === 'series'
                ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white border-pink-400'
                : 'bg-[#1e1333]/80 hover:bg-[#2d1b4d] border-purple-800/40 text-pink-300'
            }`}
            title="Short Series (Kuku TV / Story TV Style)"
            aria-label="Short Series"
          >
            <Clapperboard className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Series</span>
          </button>
        )}

        {/* Quick Search trigger if not on search */}
        {activeTab !== 'search' && (
          <button
            onClick={onOpenSearch}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-[#1e1333]/80 hover:bg-[#2d1b4d] border border-purple-800/40 flex items-center justify-center text-zinc-300 hover:text-white transition-all active:scale-90"
            aria-label="Search"
          >
            <Search className="w-4 h-4" />
          </button>
        )}

        {/* Profile / Auth trigger */}
        {user.logged ? (
          <button
            onClick={onOpenProfile}
            className="w-8 h-8 sm:w-9 sm:h-9 rounded-full ring-2 ring-[#ff167f]/60 hover:ring-[#ff167f] overflow-hidden transition-all active:scale-90"
          >
            {user.avatarUrl ? (
              <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-gradient-to-tr from-[#ff167f] to-[#7a35ff] flex items-center justify-center text-white text-xs font-bold">
                {user.name.charAt(0)}
              </div>
            )}
          </button>
        ) : (
          <button
            onClick={onOpenAuth}
            className="px-2.5 py-1 text-xs font-medium text-white bg-gradient-to-r from-[#ff167f] to-[#7a35ff] rounded-full shadow hover:brightness-110 active:scale-95 transition-all"
          >
            {t.loginBtn}
          </button>
        )}
      </div>
    </header>
  );
};
