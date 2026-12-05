import React, { useState } from 'react';
import {
  X,
  Trophy,
  Award,
  Heart,
  Vote,
  Sparkles,
  Share2,
  CheckCircle2,
  MapPin,
  Calendar,
  Download,
  Image as ImageIcon,
  UserPlus,
  UserCheck,
} from 'lucide-react';
import { ArtistProfile, ContestEntry } from '../types/competition';

interface ArtistProfileModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: ArtistProfile | null;
  entries?: ContestEntry[];
  onSelectEntry?: (entry: ContestEntry) => void;
  onToast: (msg: string, type?: 'success' | 'coin' | 'info' | 'error') => void;
}

export const ArtistProfileModal: React.FC<ArtistProfileModalProps> = ({
  isOpen,
  onClose,
  profile,
  entries = [],
  onSelectEntry,
  onToast,
}) => {
  const [isFollowing, setIsFollowing] = useState(false);
  const [activeTab, setActiveTab] = useState<'artworks' | 'trophies' | 'certificate'>('artworks');
  const [selectedCertificateTrophy, setSelectedCertificateTrophy] = useState<string | null>(null);

  if (!isOpen || !profile) return null;

  const handleFollow = () => {
    setIsFollowing((prev) => !prev);
    onToast(
      !isFollowing
        ? `You started following ${profile.artistName}! 🌟`
        : `Unfollowed ${profile.artistName}`,
      'info'
    );
  };

  const handleShareProfile = () => {
    if (navigator.share) {
      navigator.share({
        title: `${profile.artistName} on Trending Competitions`,
        text: `Check out ${profile.artistName}'s award-winning artwork & achievements on Trending! Highest Rank: ${profile.highestRank}`,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard?.writeText(window.location.href);
      onToast('Artist profile link copied to clipboard! 📋', 'success');
    }
  };

  const artistEntries = entries.filter((e) => e.artistHandle === profile.artistHandle);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg max-h-[92vh] bg-gradient-to-b from-[#1c0d38] via-[#100720] to-[#0a0414] border border-purple-800/50 rounded-3xl shadow-2xl flex flex-col overflow-hidden">
        {/* Top Header */}
        <div className="relative p-5 pb-3 bg-gradient-to-r from-purple-900/40 via-pink-900/30 to-amber-900/40 border-b border-purple-800/30">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1">
              <Sparkles className="w-3 h-3 text-amber-400" />
              Verified All-India Artist Profile
            </span>
            <div className="flex items-center gap-2">
              <button
                onClick={handleShareProfile}
                className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white/80 transition-colors"
                title="Share Profile"
              >
                <Share2 className="w-4 h-4" />
              </button>
              <button
                onClick={onClose}
                className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white/80 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Profile Card Header */}
          <div className="flex items-center gap-4 mt-4">
            <div className="relative">
              <img
                src={profile.avatar}
                alt={profile.artistName}
                className="w-18 h-18 sm:w-20 sm:h-20 rounded-2xl object-cover ring-3 ring-[#ff167f] shadow-lg shadow-pink-500/30"
              />
              <div className="absolute -bottom-1 -right-1 bg-gradient-to-r from-amber-400 to-yellow-500 text-black text-[10px] font-black px-1.5 py-0.5 rounded-full shadow-md flex items-center gap-0.5">
                <Trophy className="w-3 h-3 fill-black" />
                #1
              </div>
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-1.5">
                <h3 className="text-lg font-black text-white truncate">{profile.artistName}</h3>
                <CheckCircle2 className="w-4 h-4 text-[#ff167f] shrink-0" />
              </div>
              <p className="text-xs text-purple-300 font-semibold">@{profile.artistHandle}</p>
              <div className="flex items-center gap-2 text-[11px] text-white/60 mt-1">
                <span className="flex items-center gap-0.5">
                  <MapPin className="w-3 h-3 text-pink-400" /> {profile.city}
                </span>
                <span>•</span>
                <span className="text-amber-300 font-bold">{profile.ageCategory}</span>
              </div>
            </div>

            <button
              onClick={handleFollow}
              className={`px-3.5 py-2 rounded-xl text-xs font-black transition-all flex items-center gap-1 active:scale-95 cursor-pointer shadow-md ${
                isFollowing
                  ? 'bg-purple-900/50 border border-purple-500/40 text-purple-200'
                  : 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white shadow-pink-500/30 hover:brightness-110'
              }`}
            >
              {isFollowing ? (
                <>
                  <UserCheck className="w-3.5 h-3.5" />
                  <span>Following</span>
                </>
              ) : (
                <>
                  <UserPlus className="w-3.5 h-3.5" />
                  <span>Follow</span>
                </>
              )}
            </button>
          </div>

          <p className="text-xs text-white/80 mt-3 leading-relaxed">{profile.bio}</p>

          {/* Key Stats Bar - As specifically requested by user */}
          <div className="grid grid-cols-4 gap-2 mt-4 pt-3 border-t border-purple-800/30 text-center">
            <div className="p-2 rounded-xl bg-black/40 border border-white/5">
              <div className="text-xs sm:text-sm font-black text-white">{profile.totalArtworks}</div>
              <div className="text-[10px] text-white/50 font-medium">कुल चित्र</div>
            </div>
            <div className="p-2 rounded-xl bg-black/40 border border-white/5">
              <div className="text-xs sm:text-sm font-black text-rose-400">
                {profile.totalLikes > 1000 ? `${(profile.totalLikes / 1000).toFixed(1)}k` : profile.totalLikes}
              </div>
              <div className="text-[10px] text-white/50 font-medium">Total Likes</div>
            </div>
            <div className="p-2 rounded-xl bg-black/40 border border-white/5">
              <div className="text-xs sm:text-sm font-black text-amber-400">
                {profile.totalVotes > 1000 ? `${(profile.totalVotes / 1000).toFixed(1)}k` : profile.totalVotes}
              </div>
              <div className="text-[10px] text-white/50 font-medium">Public Votes</div>
            </div>
            <div className="p-2 rounded-xl bg-black/40 border border-white/5">
              <div className="text-xs sm:text-sm font-black text-emerald-400">{profile.competitionsWon} 🏆</div>
              <div className="text-[10px] text-white/50 font-medium">जीत चुके</div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex border-b border-purple-800/30 bg-[#120722] px-4 pt-2 gap-2">
          <button
            onClick={() => setActiveTab('artworks')}
            className={`pb-2.5 px-3 text-xs font-black transition-colors border-b-2 cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'artworks'
                ? 'border-[#ff167f] text-white'
                : 'border-transparent text-white/50 hover:text-white/80'
            }`}
          >
            <ImageIcon className="w-3.5 h-3.5" />
            <span>कलाकृतियां (Entries)</span>
          </button>
          <button
            onClick={() => setActiveTab('trophies')}
            className={`pb-2.5 px-3 text-xs font-black transition-colors border-b-2 cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'trophies'
                ? 'border-[#ff167f] text-white'
                : 'border-transparent text-white/50 hover:text-white/80'
            }`}
          >
            <Trophy className="w-3.5 h-3.5 text-amber-400" />
            <span>पुरस्कार व ट्रॉफियां ({profile.trophies.length})</span>
          </button>
          <button
            onClick={() => setActiveTab('certificate')}
            className={`pb-2.5 px-3 text-xs font-black transition-colors border-b-2 cursor-pointer flex items-center gap-1.5 ${
              activeTab === 'certificate'
                ? 'border-[#ff167f] text-white'
                : 'border-transparent text-white/50 hover:text-white/80'
            }`}
          >
            <Award className="w-3.5 h-3.5 text-yellow-400" />
            <span>प्रमाणपत्र (Certificate)</span>
          </button>
        </div>

        {/* Content Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {activeTab === 'artworks' && (
            <div>
              {artistEntries.length === 0 ? (
                <div className="text-center py-10 text-white/50 text-xs">
                  अभी तक कोई प्रविष्टि नहीं मिली।
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  {artistEntries.map((item) => (
                    <div
                      key={item.id}
                      onClick={() => onSelectEntry && onSelectEntry(item)}
                      className="group relative rounded-2xl overflow-hidden bg-black/40 border border-purple-800/30 hover:border-pink-500/50 transition-all cursor-pointer shadow-md"
                    >
                      <img
                        src={item.mediaUrl}
                        alt={item.title}
                        className="w-full h-36 object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      <div className="absolute top-2 left-2 px-2 py-0.5 rounded-full bg-black/60 backdrop-blur-md text-[10px] font-black text-amber-300 border border-white/10 flex items-center gap-1">
                        <Trophy className="w-2.5 h-2.5" />
                        Rank #{item.rank}
                      </div>
                      <div className="p-2.5">
                        <h4 className="text-xs font-bold text-white truncate">{item.title}</h4>
                        <div className="flex items-center justify-between text-[10px] text-white/60 mt-1">
                          <span className="flex items-center gap-1 text-rose-300">
                            <Heart className="w-3 h-3 fill-rose-500 text-rose-500" /> {item.likes.toLocaleString()}
                          </span>
                          <span className="flex items-center gap-1 text-amber-300 font-bold">
                            <Vote className="w-3 h-3" /> {item.votes.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {activeTab === 'trophies' && (
            <div className="space-y-2.5">
              <div className="p-3 rounded-2xl bg-gradient-to-r from-amber-500/10 via-yellow-500/10 to-transparent border border-amber-500/20 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-amber-300 font-bold uppercase tracking-wider block">
                    All India Highest Achievement
                  </span>
                  <div className="text-base font-black text-white flex items-center gap-2 mt-0.5">
                    <span>{profile.highestRank}</span>
                    <span className="px-2 py-0.5 rounded-full bg-amber-400 text-black text-[10px] font-black">
                      TOP 0.1%
                    </span>
                  </div>
                </div>
                <div className="text-3xl">🏆</div>
              </div>

              {profile.trophies.map((tr) => (
                <div
                  key={tr.id}
                  className="p-3.5 rounded-2xl bg-black/40 border border-purple-800/40 flex items-center justify-between hover:border-amber-400/40 transition-all"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-400/20 border border-amber-400/30 flex items-center justify-center text-xl">
                      {tr.icon}
                    </div>
                    <div>
                      <h4 className="text-xs font-black text-white">{tr.competitionTitle}</h4>
                      <div className="flex items-center gap-2 text-[10px] text-white/60 mt-0.5">
                        <span className="text-amber-300 font-bold">Rank #{tr.rank}</span>
                        <span>•</span>
                        <span className="text-emerald-400 font-semibold">{tr.prize}</span>
                        <span>•</span>
                        <span>{tr.date}</span>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={() => {
                      setSelectedCertificateTrophy(tr.competitionTitle);
                      setActiveTab('certificate');
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-purple-600/30 hover:bg-purple-600/50 text-purple-200 text-[10px] font-bold border border-purple-500/30 transition-all cursor-pointer"
                  >
                    सर्टिफिकेट देखें
                  </button>
                </div>
              ))}
            </div>
          )}

          {activeTab === 'certificate' && (
            <div className="space-y-4">
              {/* Official Digital Certificate Generator */}
              <div className="relative p-5 sm:p-6 rounded-3xl bg-gradient-to-br from-[#1a1005] via-[#2d1b09] to-[#120722] border-4 border-amber-500/60 shadow-2xl text-center overflow-hidden">
                <div className="absolute top-2 left-2 text-[9px] text-amber-300/40 tracking-widest uppercase font-mono">
                  REF: CERT-IND-2026-ART
                </div>
                <div className="absolute top-2 right-2 text-[9px] text-amber-300/40 tracking-widest uppercase font-mono">
                  GOVERNMENT OF TALENT
                </div>

                <div className="w-12 h-12 mx-auto rounded-full bg-gradient-to-tr from-amber-400 to-yellow-300 p-0.5 shadow-lg shadow-amber-500/40 mb-2">
                  <div className="w-full h-full rounded-full bg-black flex items-center justify-center text-xl">
                    🏆
                  </div>
                </div>

                <div className="text-[10px] tracking-widest uppercase font-black text-amber-400">
                  NATIONAL CERTIFICATE OF EXCELLENCE
                </div>
                <h3 className="text-lg sm:text-xl font-black text-white mt-1">
                  राष्ट्रीय कला एवं प्रतिभा गौरव सम्मान
                </h3>
                <p className="text-[11px] text-amber-200/80 mt-1">
                  यह प्रमाणित किया जाता है कि
                </p>

                <div className="my-3 py-1 border-b-2 border-amber-400/40 inline-block px-6">
                  <span className="text-xl sm:text-2xl font-black text-transparent bg-clip-text bg-gradient-to-r from-amber-200 via-yellow-100 to-amber-300">
                    {profile.artistName}
                  </span>
                </div>

                <p className="text-xs text-white/90 leading-relaxed max-w-sm mx-auto">
                  ने <b>{selectedCertificateTrophy || 'India Drawing & Painting Competition 2026'}</b> में
                  अभूतपूर्व कला और प्रतिभा का प्रदर्शन करते हुए <b>{profile.highestRank}</b> हासिल किया है।
                </p>

                <div className="mt-5 pt-4 border-t border-amber-500/30 flex items-center justify-between text-[10px] text-white/70">
                  <div className="text-left">
                    <span className="block text-white/40">दिनांक (Date)</span>
                    <span className="font-bold text-amber-300">October 2026</span>
                  </div>
                  <div className="px-3 py-1 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 font-black">
                    ★ OFFICIAL VERIFIED ★
                  </div>
                  <div className="text-right">
                    <span className="block text-white/40">प्राधिकरण (Director)</span>
                    <span className="font-bold text-white">Trending Jury</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => onToast('Certificate downloaded in High-Definition PDF/PNG! 📜', 'success')}
                  className="flex-1 py-3 rounded-2xl bg-gradient-to-r from-amber-500 to-yellow-500 text-black font-black text-xs shadow-lg shadow-amber-500/30 hover:brightness-110 active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-4 h-4 stroke-[2.5]" />
                  <span>प्रमाणपत्र डाउनलोड करें (HD Certificate)</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
