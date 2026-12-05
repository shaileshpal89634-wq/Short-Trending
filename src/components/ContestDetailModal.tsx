import React, { useState, useEffect } from 'react';
import {
  X,
  Heart,
  Vote,
  Share2,
  MessageCircle,
  Trophy,
  MapPin,
  Send,
  Sparkles,
  Award,
  Flame,
  CheckCircle2,
} from 'lucide-react';
import { ContestEntry, ContestComment } from '../types/competition';
import { CompetitionService } from '../services/competitionService';

interface ContestDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  entry: ContestEntry | null;
  currentUser: { username: string; name: string; avatar?: string; coins: number };
  onVote: (entryId: string) => void;
  onLike: (entryId: string) => void;
  onShare: (entryId: string) => void;
  onOpenArtistProfile: (handle: string, name: string) => void;
  onToast: (msg: string, type?: 'success' | 'coin' | 'info' | 'error') => void;
}

export const ContestDetailModal: React.FC<ContestDetailModalProps> = ({
  isOpen,
  onClose,
  entry,
  currentUser,
  onVote,
  onLike,
  onShare,
  onOpenArtistProfile,
  onToast,
}) => {
  const [comments, setComments] = useState<ContestComment[]>([]);
  const [newCommentText, setNewCommentText] = useState('');
  const [showCommentsSheet, setShowCommentsSheet] = useState(false);

  useEffect(() => {
    if (entry) {
      setComments(CompetitionService.getComments(entry.id));
    }
  }, [entry?.id]);

  if (!isOpen || !entry) return null;

  const handlePostComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCommentText.trim()) return;

    const added = CompetitionService.addComment(
      entry.id,
      newCommentText.trim(),
      currentUser.name || 'You',
      currentUser.username || 'user',
      currentUser.avatar
    );
    setComments((prev) => [added, ...prev]);
    setNewCommentText('');
    onToast('Comment posted! +1 Creator Coin earned 🪙', 'coin');
  };

  const getRankBadge = (rank: number) => {
    if (rank === 1) return { icon: '🥇', label: '1st Winner', bg: 'from-amber-400 to-yellow-500 text-black ring-2 ring-amber-300' };
    if (rank === 2) return { icon: '🥈', label: '2nd Runner-up', bg: 'from-slate-200 to-zinc-400 text-black ring-2 ring-slate-300' };
    if (rank === 3) return { icon: '🥉', label: '3rd Place', bg: 'from-amber-700 to-orange-800 text-white ring-2 ring-amber-600' };
    return { icon: `#${rank}`, label: `Rank #${rank}`, bg: 'from-purple-900 to-zinc-900 text-purple-200' };
  };

  const rankInfo = getRankBadge(entry.rank);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg max-h-[95vh] bg-[#0d0718] border border-purple-800/50 rounded-3xl shadow-2xl flex flex-col overflow-hidden">
        {/* Top Header */}
        <div className="p-3.5 px-4 bg-black/50 border-b border-purple-900/40 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className={`px-2.5 py-0.5 rounded-full text-xs font-black bg-gradient-to-r ${rankInfo.bg} flex items-center gap-1 shadow-md`}>
              <span>{rankInfo.icon}</span>
              <span>{rankInfo.label}</span>
            </span>
            <span className="text-[10px] text-white/50 font-mono">{entry.entryNumber}</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => onShare(entry.id)}
              className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white/80 transition-colors"
              title="Share"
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

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto">
          {/* Main Artwork Media Showcase */}
          <div className="relative bg-black flex items-center justify-center max-h-[50vh] overflow-hidden">
            <img
              src={entry.mediaUrl}
              alt={entry.title}
              className="w-full max-h-[48vh] object-contain"
            />

            {/* Floating Live Vote Pill */}
            <div className="absolute bottom-3 right-3 px-3 py-1.5 rounded-2xl bg-black/75 backdrop-blur-md border border-amber-500/40 flex items-center gap-2 shadow-xl">
              <Vote className="w-4 h-4 text-amber-400" />
              <div>
                <div className="text-[10px] text-white/60 font-semibold uppercase leading-tight">Total Votes</div>
                <div className="text-sm font-black text-amber-300 leading-tight">
                  {entry.votes.toLocaleString()}
                </div>
              </div>
            </div>

            {/* Winner Watermark Banner if in Top 3 */}
            {entry.rank <= 3 && (
              <div className="absolute top-3 left-3 px-3 py-1 rounded-full bg-gradient-to-r from-amber-500/90 to-yellow-500/90 text-black text-xs font-black shadow-lg flex items-center gap-1.5">
                <Trophy className="w-3.5 h-3.5 fill-black" />
                <span>OFFICIAL TOP 3 LEADER</span>
              </div>
            )}
          </div>

          {/* Action Bar (Vote, Like, Comment, Share) */}
          <div className="p-4 bg-gradient-to-b from-[#170a2c] to-[#0f051c] border-b border-purple-900/40">
            <div className="flex items-center justify-between gap-2">
              {/* Primary Vote Button */}
              <button
                onClick={() => onVote(entry.id)}
                className={`flex-1 py-3 px-4 rounded-2xl font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition-all active:scale-95 cursor-pointer shadow-lg ${
                  entry.hasUserVoted
                    ? 'bg-amber-500/20 text-amber-300 border border-amber-500/40'
                    : 'bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 text-black shadow-amber-500/30 hover:brightness-110'
                }`}
              >
                <Vote className={`w-4 h-4 ${entry.hasUserVoted ? 'fill-amber-400' : 'fill-black'}`} />
                <span>{entry.hasUserVoted ? '✓ Voted (वोट दर्ज)' : 'VOTE (वोट दें)'}</span>
                <span className="px-2 py-0.5 rounded-lg bg-black/20 text-xs">
                  {entry.votes.toLocaleString()}
                </span>
              </button>

              {/* Like Button */}
              <button
                onClick={() => onLike(entry.id)}
                className={`py-3 px-4 rounded-2xl text-xs font-black flex items-center gap-1.5 border transition-all active:scale-95 cursor-pointer ${
                  entry.hasUserLiked
                    ? 'bg-rose-500/20 text-rose-300 border-rose-500/40'
                    : 'bg-white/5 text-white/80 border-white/10 hover:bg-white/10'
                }`}
              >
                <Heart className={`w-4 h-4 ${entry.hasUserLiked ? 'fill-rose-500 text-rose-500' : ''}`} />
                <span>{entry.likes.toLocaleString()}</span>
              </button>

              {/* Comment Button */}
              <button
                onClick={() => setShowCommentsSheet(!showCommentsSheet)}
                className="py-3 px-3.5 rounded-2xl bg-white/5 text-white/80 border border-white/10 hover:bg-white/10 text-xs font-black flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span>{entry.commentsCount || comments.length}</span>
              </button>

              {/* Share Button */}
              <button
                onClick={() => onShare(entry.id)}
                className="py-3 px-3.5 rounded-2xl bg-white/5 text-white/80 border border-white/10 hover:bg-white/10 text-xs font-black flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
              >
                <Share2 className="w-4 h-4" />
                <span>{entry.sharesCount || 0}</span>
              </button>
            </div>
          </div>

          {/* Details & Artist Card */}
          <div className="p-4 space-y-4">
            <div>
              <span className="text-[11px] font-bold text-pink-400 uppercase tracking-wide">
                {entry.competitionTitle}
              </span>
              <h2 className="text-base sm:text-lg font-black text-white mt-0.5">{entry.title}</h2>
              <p className="text-xs text-white/80 mt-2 leading-relaxed">{entry.description}</p>
            </div>

            {/* Artist Info Card */}
            <div
              onClick={() => onOpenArtistProfile(entry.artistHandle, entry.artistName)}
              className="p-3.5 rounded-2xl bg-[#180b30] border border-purple-800/40 hover:border-pink-500/50 transition-all flex items-center justify-between cursor-pointer group"
            >
              <div className="flex items-center gap-3">
                <img
                  src={entry.artistAvatar}
                  alt={entry.artistName}
                  className="w-12 h-12 rounded-xl object-cover ring-2 ring-purple-500/40 group-hover:ring-[#ff167f] transition-all"
                />
                <div>
                  <div className="flex items-center gap-1">
                    <span className="text-sm font-black text-white group-hover:text-pink-300 transition-colors">
                      {entry.artistName}
                    </span>
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#ff167f]" />
                  </div>
                  <p className="text-xs text-purple-300 font-semibold">@{entry.artistHandle}</p>
                  <div className="flex items-center gap-2 text-[10px] text-white/50 mt-0.5">
                    <span className="flex items-center gap-0.5">
                      <MapPin className="w-3 h-3 text-pink-400" /> {entry.city}
                    </span>
                    <span>•</span>
                    <span className="text-amber-300 font-bold">{entry.ageCategory}</span>
                  </div>
                </div>
              </div>

              <div className="text-right">
                <span className="text-[10px] font-bold text-purple-300 px-2.5 py-1 rounded-lg bg-purple-500/20 border border-purple-500/30 group-hover:bg-[#ff167f]/20 group-hover:text-pink-200 transition-all">
                  कलाकार प्रोफाइल →
                </span>
              </div>
            </div>

            {/* Comments List */}
            <div className="pt-2">
              <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center justify-between mb-3">
                <span>टिप्पणियां व पब्लिक रिव्यु ({comments.length})</span>
                <span className="text-[10px] text-purple-300 font-normal">Like & Support</span>
              </h3>

              <div className="space-y-2.5 max-h-48 overflow-y-auto pr-1">
                {comments.map((c) => (
                  <div key={c.id} className="p-2.5 rounded-xl bg-black/40 border border-white/5 text-xs">
                    <div className="flex items-center justify-between mb-1">
                      <div className="flex items-center gap-2">
                        <img
                          src={c.userAvatar}
                          alt={c.userName}
                          className="w-5 h-5 rounded-full object-cover"
                        />
                        <span className="font-bold text-white text-[11px]">{c.userName}</span>
                        <span className="text-[10px] text-white/40">{c.time}</span>
                      </div>
                      <span className="text-[10px] text-rose-400 font-bold flex items-center gap-0.5">
                        <Heart className="w-3 h-3 fill-rose-500" /> {c.likes}
                      </span>
                    </div>
                    <p className="text-white/80 text-[11px] leading-relaxed pl-7">{c.text}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Comment Form Input */}
        <form onSubmit={handlePostComment} className="p-3 bg-black/60 border-t border-purple-900/40 flex items-center gap-2">
          <input
            type="text"
            value={newCommentText}
            onChange={(e) => setNewCommentText(e.target.value)}
            placeholder="कलाकार के लिए प्रशंसा व वोट संदेश लिखें..."
            className="flex-1 bg-[#130726] border border-purple-800/40 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#ff167f]"
          />
          <button
            type="submit"
            disabled={!newCommentText.trim()}
            className="p-2.5 rounded-xl bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white disabled:opacity-40 transition-all cursor-pointer"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
