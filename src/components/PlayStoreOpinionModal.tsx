import React, { useState, useEffect } from 'react';
import {
  X,
  Star,
  ShieldCheck,
  ThumbsUp,
  MessageSquare,
  Share2,
  ExternalLink,
  Smartphone,
  CheckCircle2,
  Search,
  Send,
  Globe,
  Copy,
  Check,
  Store,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  PlayStoreReview,
  OpinionPlatform,
  PublishingReadinessStatus,
  DEFAULT_PUBLISHING_STATUS,
} from '../data/playStoreOpinions';
import { UserProfile } from '../types';
import { WalletApiService } from '../services/walletApi';

interface PlayStoreOpinionModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  onRewardCoins?: (coins: number) => void;
  onOpenPlayConsole?: () => void;
  onToast: (msg: string, type?: 'success' | 'error' | 'info' | 'coin') => void;
}

const STORAGE_REVIEWS_KEY = 'shorttrending_public_opinions_v2';

export const PlayStoreOpinionModal: React.FC<PlayStoreOpinionModalProps> = ({
  isOpen,
  onClose,
  user,
  onRewardCoins,
  onOpenPlayConsole,
  onToast,
}) => {
  const [reviews, setReviews] = useState<PlayStoreReview[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_REVIEWS_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [pubStatus, setPubStatus] = useState<PublishingReadinessStatus>(DEFAULT_PUBLISHING_STATUS);
  const [platformTab, setPlatformTab] = useState<'all' | OpinionPlatform>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showWriteReview, setShowWriteReview] = useState(false);
  const [copiedWebUrl, setCopiedWebUrl] = useState(false);

  // Form State
  const [submitPlatform, setSubmitPlatform] = useState<OpinionPlatform>('Play Store');
  const [selectedRating, setSelectedRating] = useState<number>(5);
  const [hoverRating, setHoverRating] = useState<number>(0);
  const [deviceModel, setDeviceModel] = useState<string>('Android Phone / Chrome Web');
  const [reviewComment, setReviewComment] = useState<string>('');
  const [selectedTags, setSelectedTags] = useState<string[]>([
    'Short Series 50-60 Ep',
    'Google Website Fast',
  ]);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    WalletApiService.getPublicOpinions().then((data) => {
      if (data?.publishingStatus) {
        setPubStatus(data.publishingStatus);
      }
      if (Array.isArray(data?.opinions) && data.opinions.length > 0) {
        setReviews((prev) => {
          const merged = [...data.opinions];
          prev.forEach((localItem) => {
            if (!merged.some((m) => m.id === localItem.id)) {
              merged.push(localItem);
            }
          });
          return merged;
        });
      }
    });
  }, [isOpen]);

  if (!isOpen) return null;

  const currentOrigin =
    typeof window !== 'undefined' ? window.location.origin : pubStatus.websiteUrl;

  const totalCount = reviews.length;
  const averageRating =
    totalCount > 0
      ? (reviews.reduce((sum, r) => sum + r.rating, 0) / totalCount).toFixed(1)
      : '—';

  const playStoreCount = reviews.filter((r) => r.platform === 'Play Store').length;
  const websiteCount = reviews.filter((r) => r.platform === 'Google Website').length;

  const availableTags = [
    'Short Series 50-60 Ep',
    'Google Website Fast',
    'Play Store Ready',
    '5+ Min Video 500MB+',
    'Instant UPI Payout',
    'Clean UI & Dark Mode',
    'Auto-Pilot Ads',
  ];

  const toggleTag = (tag: string) => {
    if (selectedTags.includes(tag)) {
      setSelectedTags(selectedTags.filter((t) => t !== tag));
    } else if (selectedTags.length < 4) {
      setSelectedTags([...selectedTags, tag]);
    } else {
      onToast('You can select up to 4 highlight tags', 'info');
    }
  };

  const handleCopyWebsiteUrl = () => {
    navigator.clipboard.writeText(currentOrigin);
    setCopiedWebUrl(true);
    onToast('Google Website URL copied!', 'success');
    setTimeout(() => setCopiedWebUrl(false), 2000);
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim() || reviewComment.trim().length < 10) {
      onToast('कृपया कम से कम 10 अक्षरों की राय लिखें (Min 10 characters)', 'error');
      return;
    }

    setSubmitting(true);
    const displayName = `${user.name} (@${user.username})`;
    const res = await WalletApiService.submitPublicOpinion({
      platform: submitPlatform,
      userName: displayName,
      rating: selectedRating,
      device: deviceModel.trim() || 'Android / Web',
      tags: selectedTags,
      comment: reviewComment.trim(),
    });

    const createdOpinion: PlayStoreReview = res.opinion || {
      id: `pub_op_${Date.now()}`,
      platform: submitPlatform,
      userName: displayName,
      avatarColor:
        submitPlatform === 'Play Store'
          ? 'bg-gradient-to-r from-emerald-500 to-teal-600'
          : 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff]',
      rating: selectedRating,
      date: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
      device: deviceModel.trim() || 'Android / Web',
      tags: selectedTags,
      comment: reviewComment.trim(),
      helpfulCount: 0,
      verifiedUser: true,
      developerReply: {
        date: 'Today',
        text: `Thank you ${user.name} for reviewing Trending Shorts for ${submitPlatform}!`,
      },
    };

    const updated = [createdOpinion, ...reviews];
    setReviews(updated);
    try {
      localStorage.setItem(STORAGE_REVIEWS_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }

    setSubmitting(false);
    setShowWriteReview(false);
    setReviewComment('');

    confetti({
      particleCount: 120,
      spread: 75,
      origin: { y: 0.55 },
      colors: ['#ff167f', '#7a35ff', '#10b981', '#fbbf24'],
    });

    if (onRewardCoins) {
      onRewardCoins(50);
    }
    onToast(`${submitPlatform} Public Opinion posted! +50 Coins reward added`, 'coin');
  };

  const handleToggleHelpful = (reviewId: string) => {
    setReviews((prev) => {
      const next = prev.map((r) => {
        if (r.id === reviewId) {
          const clicked = !r.isHelpfulClicked;
          if (clicked) {
            WalletApiService.markPublicOpinionHelpful(reviewId);
          }
          return {
            ...r,
            isHelpfulClicked: clicked,
            helpfulCount: clicked ? r.helpfulCount + 1 : Math.max(0, r.helpfulCount - 1),
          };
        }
        return r;
      });
      try {
        localStorage.setItem(STORAGE_REVIEWS_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const handleSharePortal = () => {
    const shareText = `Trending Shorts – Short Video, 50-60 Episode Short Series & Creator Monetization\nOpen Website: ${currentOrigin}`;
    if (navigator.share) {
      navigator
        .share({
          title: 'Trending Shorts – Short Video & Series App',
          text: shareText,
          url: currentOrigin,
        })
        .catch(() => {});
    } else {
      navigator.clipboard.writeText(shareText);
      onToast('Public Website & Play Store link copied!', 'success');
    }
  };

  const filteredReviews = reviews.filter((r) => {
    if (platformTab !== 'all' && r.platform !== platformTab) return false;
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      return (
        r.userName.toLowerCase().includes(q) ||
        r.comment.toLowerCase().includes(q) ||
        r.device.toLowerCase().includes(q) ||
        r.tags.some((t) => t.toLowerCase().includes(q))
      );
    }
    return true;
  });

  return (
    <div className="fixed inset-0 z-[110] flex items-center justify-center p-2.5 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-xl bg-[#0e061c] border border-purple-800/60 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[94vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 sm:p-5 bg-gradient-to-r from-[#0c1d18] via-[#102226] to-[#140a29] border-b border-emerald-600/30 flex-shrink-0">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-black/50 border border-emerald-500/30 flex items-center justify-center shrink-0">
                <Globe className="w-5 h-5 text-emerald-400" />
              </div>
              <div className="min-w-0">
                <div className="text-[11px] font-bold text-emerald-400 truncate">
                  Google Play Store · Google Website Public Hub
                </div>
                <h2 className="text-base font-bold text-white truncate">
                  पब्लिक ओपिनियन (Play Store &amp; Google Website)
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={onClose}
              className="min-w-[40px] min-h-[40px] rounded-xl bg-black/40 hover:bg-black/70 text-white flex items-center justify-center cursor-pointer"
              aria-label="Close Public Opinion modal"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2 p-3 rounded-2xl bg-black/40 border border-emerald-500/20">
            <div className="flex items-center gap-3 min-w-0">
              <img
                src="/icon.svg"
                alt="Trending Shorts"
                className="w-11 h-11 rounded-xl border border-pink-500/40 p-1 bg-[#090314] object-contain shrink-0"
              />
              <div className="min-w-0">
                <div className="text-sm font-bold text-white truncate">Trending Shorts (v{pubStatus.appVersion})</div>
                <div className="text-[11px] text-zinc-400 truncate">
                  {pubStatus.packageId} · SEO &amp; PWA Ready
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setShowWriteReview((v) => !v)}
                className="min-h-[38px] px-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Star className="w-3.5 h-3.5 fill-current" />
                <span>{showWriteReview ? 'Close Form' : 'अपनी राय दें'}</span>
              </button>
              <button
                type="button"
                onClick={handleSharePortal}
                className="min-h-[38px] px-3 rounded-xl bg-white/10 hover:bg-white/15 text-white text-xs font-semibold flex items-center gap-1 cursor-pointer"
              >
                <Share2 className="w-3.5 h-3.5" />
                <span>Share</span>
              </button>
            </div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 text-xs text-zinc-300 flex-1">
          {/* Google Website & Play Store Public Readiness */}
          <div className="p-4 rounded-2xl bg-[#140b26] border border-purple-900/50 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-cyan-400" />
                Google Website &amp; Play Store Status
              </span>
              <button
                type="button"
                onClick={handleCopyWebsiteUrl}
                className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-semibold text-cyan-300 flex items-center gap-1 cursor-pointer"
              >
                {copiedWebUrl ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                <span>{copiedWebUrl ? 'Copied' : 'Copy Website Link'}</span>
              </button>
            </div>

            {/* Google Search Snippet Preview */}
            <div className="p-3 rounded-xl bg-[#0b0616] border border-purple-950 space-y-1">
              <div className="text-[11px] text-zinc-400 truncate">{currentOrigin}</div>
              <div className="text-sm font-semibold text-sky-400">
                Trending Shorts – Short Video &amp; Series App
              </div>
              <p className="text-[11px] text-zinc-300 leading-relaxed">
                Watch vertical short videos, 50-60 episode Short Series, 5+ min HD reels, and Stories on Trending Shorts with autonomous creator monetization.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="p-2.5 rounded-xl bg-[#1b0e35] border border-purple-800/30 space-y-0.5">
                <div className="text-zinc-400">Google Website SEO</div>
                <div className="text-emerald-400 font-bold flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Sitemap · Robots · JSON-LD Ready
                </div>
              </div>
              <div className="p-2.5 rounded-xl bg-[#1b0e35] border border-purple-800/30 space-y-0.5">
                <div className="text-zinc-400">Google Play Store Listing</div>
                <div className="text-amber-300 font-bold flex items-center gap-1">
                  <Store className="w-3.5 h-3.5" />
                  {pubStatus.playStorePublished ? 'Live on Play Store' : 'Ready for .AAB Upload'}
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-0.5">
              {onOpenPlayConsole && (
                <button
                  type="button"
                  onClick={onOpenPlayConsole}
                  className="px-3 py-1.5 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-[11px] font-bold inline-flex items-center gap-1 cursor-pointer"
                >
                  <Store className="w-3 h-3" /> Play Console Manager
                </button>
              )}
              {pubStatus.playStorePublished && pubStatus.playStoreUrl && (
                <a
                  href={pubStatus.playStoreUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-[11px] font-semibold inline-flex items-center gap-1"
                >
                  <ExternalLink className="w-3 h-3" /> Live Play Store App
                </a>
              )}
              <a
                href="https://search.google.com/search-console"
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/30 text-cyan-300 text-[11px] font-semibold inline-flex items-center gap-1"
              >
                <ExternalLink className="w-3 h-3" /> Google Search Console
              </a>
              <a
                href="https://play.google.com/console"
                target="_blank"
                rel="noreferrer"
                className="px-3 py-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/25 border border-emerald-500/30 text-emerald-300 text-[11px] font-semibold inline-flex items-center gap-1"
              >
                <ExternalLink className="w-3 h-3" /> Google Play Console
              </a>
            </div>
          </div>

          {/* Real Submitted Rating Summary */}
          <div className="p-4 rounded-2xl bg-[#140b26] border border-purple-900/50 flex items-center justify-between gap-4">
            <div>
              <div className="text-3xl font-black text-white tabular-nums flex items-center gap-1.5">
                <span>{averageRating}</span>
                <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
              </div>
              <div className="text-[11px] text-zinc-400 mt-0.5 tabular-nums">
                {totalCount} Verified Community {totalCount === 1 ? 'Opinion' : 'Opinions'}
              </div>
            </div>
            <div className="text-right space-y-1 text-[11px] tabular-nums">
              <div className="text-emerald-300 font-semibold">
                Play Store Opinions: {playStoreCount}
              </div>
              <div className="text-pink-300 font-semibold">
                Google Website Opinions: {websiteCount}
              </div>
            </div>
          </div>

          {/* Write Opinion Form */}
          {showWriteReview && (
            <form
              onSubmit={handleSubmitReview}
              className="p-4 rounded-2xl bg-[#180c2f] border border-emerald-500/50 space-y-3.5"
            >
              <div className="flex items-center justify-between">
                <h4 className="font-bold text-white text-sm">
                  Submit Public Opinion (+50 Coins)
                </h4>
                <div className="flex items-center gap-1 p-0.5 rounded-lg bg-black/40 border border-purple-800/40">
                  {(['Play Store', 'Google Website'] as const).map((plat) => (
                    <button
                      key={plat}
                      type="button"
                      onClick={() => setSubmitPlatform(plat)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-bold cursor-pointer ${
                        submitPlatform === plat
                          ? 'bg-emerald-600 text-white'
                          : 'text-zinc-400 hover:text-white'
                      }`}
                    >
                      {plat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    type="button"
                    key={star}
                    onClick={() => setSelectedRating(star)}
                    onMouseEnter={() => setHoverRating(star)}
                    onMouseLeave={() => setHoverRating(0)}
                    className="p-1 cursor-pointer"
                  >
                    <Star
                      className={`w-6 h-6 ${
                        star <= (hoverRating || selectedRating)
                          ? 'text-amber-400 fill-amber-400'
                          : 'text-zinc-600'
                      }`}
                    />
                  </button>
                ))}
                <span className="ml-2 text-xs font-bold text-amber-300 tabular-nums">
                  {selectedRating}/5 Stars
                </span>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-zinc-300 mb-1 flex items-center gap-1">
                  <Smartphone className="w-3.5 h-3.5 text-purple-400" />
                  Device / Browser
                </label>
                <input
                  type="text"
                  value={deviceModel}
                  onChange={(e) => setDeviceModel(e.target.value)}
                  placeholder="e.g. Android Phone / Chrome"
                  className="w-full p-2.5 rounded-xl bg-[#0d051a] border border-purple-800/60 text-white text-xs focus:outline-none focus:border-emerald-400"
                />
              </div>

              <div className="flex flex-wrap gap-1.5">
                {availableTags.map((tag) => {
                  const isSelected = selectedTags.includes(tag);
                  return (
                    <button
                      type="button"
                      key={tag}
                      onClick={() => toggleTag(tag)}
                      className={`py-1 px-2.5 rounded-lg text-[10px] font-bold cursor-pointer ${
                        isSelected
                          ? 'bg-emerald-600 text-white'
                          : 'bg-[#1e1038] text-zinc-300 border border-purple-900/40'
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}
              </div>

              <textarea
                rows={3}
                maxLength={500}
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                placeholder="Write your public feedback about Trending Shorts on Play Store or Google Website..."
                className="w-full p-3 rounded-xl bg-[#0d051a] border border-purple-800/60 text-white text-xs focus:outline-none focus:border-emerald-400 resize-none"
              />

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowWriteReview(false)}
                  className="py-2.5 px-4 rounded-xl bg-white/10 text-zinc-200 font-bold text-xs cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex-1 py-2.5 px-4 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>{submitting ? 'Publishing...' : `Post ${submitPlatform} Opinion (+50 Coins)`}</span>
                </button>
              </div>
            </form>
          )}

          {/* Platform Filter Tabs & Search */}
          <div className="space-y-2">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
              {(['all', 'Play Store', 'Google Website'] as const).map((tab) => (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setPlatformTab(tab)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap cursor-pointer ${
                    platformTab === tab
                      ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white'
                      : 'bg-[#15092a] text-zinc-400 hover:text-white border border-purple-900/40'
                  }`}
                >
                  {tab === 'all' ? `All (${reviews.length})` : tab}
                </button>
              ))}
            </div>

            <div className="relative">
              <Search className="w-3.5 h-3.5 text-zinc-500 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search public opinions..."
                className="w-full pl-9 pr-3 py-2 rounded-xl bg-[#140827] border border-purple-900/40 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500/60"
              />
            </div>
          </div>

          {/* Reviews List */}
          {filteredReviews.length === 0 ? (
            <div className="p-6 text-center rounded-2xl bg-[#140929] border border-purple-900/30 space-y-2.5">
              <MessageSquare className="w-7 h-7 text-emerald-400 mx-auto" />
              <p className="text-sm font-bold text-white">No public opinions posted yet</p>
              <p className="text-xs text-zinc-400">
                Be the first to share real feedback for Google Play Store or Google Website and earn +50 Coins.
              </p>
              <button
                type="button"
                onClick={() => setShowWriteReview(true)}
                className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold cursor-pointer"
              >
                Write First Public Opinion
              </button>
            </div>
          ) : (
            <div className="space-y-3">
              {filteredReviews.map((rev) => (
                <div
                  key={rev.id}
                  className="p-3.5 rounded-2xl bg-[#140828] border border-purple-900/40 space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div
                        className={`w-8 h-8 rounded-full ${rev.avatarColor} text-white font-bold text-xs flex items-center justify-center shrink-0`}
                      >
                        {rev.userName.slice(0, 2).toUpperCase()}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-white truncate">{rev.userName}</div>
                        <div className="text-[11px] text-zinc-400 truncate">
                          {rev.platform} · {rev.date} · {rev.device}
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-0.5 text-amber-400 shrink-0">
                      {[...Array(rev.rating)].map((_, i) => (
                        <Star key={i} className="w-3 h-3 fill-current" />
                      ))}
                    </div>
                  </div>

                  <p className="text-xs text-zinc-200 leading-relaxed">{rev.comment}</p>

                  {rev.tags.length > 0 && (
                    <div className="text-[11px] text-purple-300">
                      {rev.tags.join(' · ')}
                    </div>
                  )}

                  {rev.developerReply && (
                    <div className="p-2.5 rounded-xl bg-[#1b0d36] border border-purple-800/40 text-[11px] space-y-0.5">
                      <div className="font-bold text-pink-400">Trending Shorts Team</div>
                      <div className="text-zinc-300">{rev.developerReply.text}</div>
                    </div>
                  )}

                  <div className="flex items-center justify-between pt-1 text-[11px] text-zinc-400">
                    <button
                      type="button"
                      onClick={() => handleToggleHelpful(rev.id)}
                      className={`flex items-center gap-1 px-2.5 py-1 rounded-lg cursor-pointer ${
                        rev.isHelpfulClicked
                          ? 'bg-emerald-500/20 text-emerald-300 font-bold'
                          : 'hover:bg-white/5 text-zinc-400'
                      }`}
                    >
                      <ThumbsUp className="w-3 h-3" />
                      <span className="tabular-nums">Helpful ({rev.helpfulCount})</span>
                    </button>
                    <span className="text-[10px] text-emerald-400 flex items-center gap-1">
                      <ShieldCheck className="w-3 h-3" /> Verified Submission
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3.5 bg-[#0a0414] border-t border-purple-900/40 flex items-center justify-between gap-3 flex-shrink-0">
          <span className="text-[11px] text-zinc-400">
            Play Store &amp; Google Website Hub
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setShowWriteReview(true)}
              className="py-2 px-3.5 rounded-xl bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white font-bold text-xs cursor-pointer"
            >
              Write Opinion (+50 Coins)
            </button>
            <button
              type="button"
              onClick={onClose}
              className="py-2 px-3 rounded-xl bg-[#1e0f36] text-zinc-300 font-bold text-xs cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
