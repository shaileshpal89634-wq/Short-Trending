import React, { useState, useMemo } from 'react';
import { Search as SearchIcon, Flame, Hash, Music, Play, Eye, Users, ArrowUpRight, Trophy, Smile, Megaphone } from 'lucide-react';
import { PostItem, RankingCategoryType } from '../types';
import { TRENDING_TAGS, DEFAULT_SOUNDS } from '../data/sampleVideos';

interface SearchViewProps {
  posts: PostItem[];
  onSelectPost: (post: PostItem) => void;
  onSearchTag: (tag: string) => void;
  onOpenRankings?: (category?: RankingCategoryType) => void;
}

export const SearchView: React.FC<SearchViewProps> = ({
  posts,
  onSelectPost,
  onSearchTag,
  onOpenRankings,
}) => {
  const [query, setQuery] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('All');

  const categories = [
    { id: 'All', label: '🌟 All' },
    { id: 'Trending', label: '🔥 Trending' },
    { id: 'Comedy', label: '😂 Comedy' },
    { id: 'Songs', label: '🎵 Songs/Music' },
    { id: 'Dance', label: '💃 Dance' },
    { id: 'Tech', label: '⚡ Tech' },
    { id: 'Fitness', label: '💪 Fitness' },
    { id: 'Food', label: '🍛 Food' },
    { id: 'Shayari', label: '✍️ Shayari' },
  ];

  const filteredPosts = useMemo(() => {
    return posts.filter((p) => {
      const matchQuery =
        !query.trim() ||
        p.user.toLowerCase().includes(query.toLowerCase()) ||
        p.name.toLowerCase().includes(query.toLowerCase()) ||
        p.caption.toLowerCase().includes(query.toLowerCase()) ||
        p.tags.toLowerCase().includes(query.toLowerCase());

      const matchCategory =
        activeCategory === 'All' || p.category === activeCategory;

      return matchQuery && matchCategory;
    });
  }, [posts, query, activeCategory]);

  return (
    <div className="w-full max-w-lg mx-auto p-4 space-y-4 animate-in fade-in duration-200">
      {/* Search Input */}
      <div className="relative">
        <SearchIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-purple-400" />
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search creators, #hashtags, music, viral trends..."
          className="w-full bg-[#140b26] border border-purple-800/50 rounded-2xl pl-10 pr-4 py-3 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#ff167f] shadow-inner"
        />
        {query && (
          <button
            onClick={() => setQuery('')}
            className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-zinc-400 hover:text-white"
          >
            ✕
          </button>
        )}
      </div>

      {/* Categories Filter Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-1 no-scrollbar">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setActiveCategory(cat.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all ${
              activeCategory === cat.id
                ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white shadow-[0_0_12px_rgba(255,22,127,0.4)]'
                : 'bg-[#180e2f] border border-purple-900/40 text-zinc-400 hover:text-white'
            }`}
          >
            {cat.label}
          </button>
        ))}
      </div>

      {/* 🏆 Quick Top 50 Charts Access */}
      {onOpenRankings && (
        <div className="p-3.5 rounded-2xl bg-gradient-to-r from-[#200d3d] via-[#1a0b30] to-[#120724] border border-amber-500/30 space-y-2 shadow-lg">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-xs font-extrabold text-amber-300">
              <Trophy className="w-4 h-4 text-amber-400" />
              Instagram Top 50 Rankings & Charts
            </span>
            <button
              onClick={() => onOpenRankings('gaana')}
              className="text-[10px] text-purple-300 hover:text-white font-bold flex items-center"
            >
              View All 50 →
            </button>
          </div>

          <div className="grid grid-cols-3 gap-2">
            <button
              onClick={() => onOpenRankings('gaana')}
              className="p-2 rounded-xl bg-[#140624] hover:bg-[#200a38] border border-purple-800/40 text-left transition-all active:scale-95 cursor-pointer"
            >
              <div className="flex items-center gap-1 text-xs font-bold text-cyan-300">
                <Music className="w-3.5 h-3.5" /> Gaana 50
              </div>
              <p className="text-[9px] text-zinc-400 mt-0.5">Viral Songs</p>
            </button>

            <button
              onClick={() => onOpenRankings('comedy')}
              className="p-2 rounded-xl bg-[#140624] hover:bg-[#200a38] border border-purple-800/40 text-left transition-all active:scale-95 cursor-pointer"
            >
              <div className="flex items-center gap-1 text-xs font-bold text-amber-300">
                <Smile className="w-3.5 h-3.5" /> Comedy 50
              </div>
              <p className="text-[9px] text-zinc-400 mt-0.5">Top Skits</p>
            </button>

            <button
              onClick={() => onOpenRankings('future_ads')}
              className="p-2 rounded-xl bg-[#140624] hover:bg-[#200a38] border border-purple-800/40 text-left transition-all active:scale-95 cursor-pointer"
            >
              <div className="flex items-center gap-1 text-xs font-bold text-rose-300">
                <Megaphone className="w-3.5 h-3.5" /> Future Ads
              </div>
              <p className="text-[9px] text-zinc-400 mt-0.5">Brand Deals</p>
            </button>
          </div>
        </div>
      )}

      {/* 🔥 Hot Trending Hashtags */}
      <div className="p-3.5 rounded-2xl bg-[#140b26] border border-purple-900/50 space-y-2.5">
        <div className="flex items-center justify-between text-xs font-bold text-white">
          <span className="flex items-center gap-1.5 text-amber-300">
            <Flame className="w-4 h-4 text-rose-500 fill-rose-500" /> Hot Hashtags in India
          </span>
          <span className="text-[10px] text-purple-400 font-normal">Real-time stats</span>
        </div>

        <div className="flex flex-wrap gap-2">
          {TRENDING_TAGS.map((t) => (
            <button
              key={t.tag}
              onClick={() => {
                setQuery(t.tag);
                onSearchTag(t.tag);
              }}
              className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#1f1138] hover:bg-[#2b174d] border border-purple-800/40 text-xs text-zinc-200 hover:text-[#ff167f] transition-colors"
            >
              <Hash className="w-3 h-3 text-[#ff167f]" />
              <span className="font-semibold">{t.tag.replace('#', '')}</span>
              <span className="text-[10px] text-zinc-400">{t.count}</span>
            </button>
          ))}
        </div>
      </div>

      {/* 🎵 Featured Trending Music */}
      <div className="p-3.5 rounded-2xl bg-[#140b26] border border-purple-900/50 space-y-2">
        <div className="flex items-center justify-between text-xs font-bold text-white">
          <span className="flex items-center gap-1.5 text-cyan-300">
            <Music className="w-4 h-4 text-cyan-400" /> Viral Soundtracks
          </span>
          <span className="text-[10px] text-zinc-400">Tap to search reels</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {DEFAULT_SOUNDS.slice(0, 4).map((sound) => (
            <div
              key={sound.id}
              onClick={() => setQuery(sound.title)}
              className="p-2 rounded-xl bg-[#1c0f33] hover:bg-[#271447] border border-purple-900/40 flex items-center justify-between cursor-pointer transition-colors"
            >
              <div className="flex items-center gap-2 truncate">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-tr from-[#ff167f] to-[#7a35ff] flex items-center justify-center text-white text-xs shrink-0">
                  🎵
                </div>
                <div className="truncate">
                  <p className="text-xs font-semibold text-white truncate">{sound.title}</p>
                  <p className="text-[10px] text-zinc-400">{sound.artist}</p>
                </div>
              </div>
              <ArrowUpRight className="w-3.5 h-3.5 text-zinc-400 shrink-0 ml-1" />
            </div>
          ))}
        </div>
      </div>

      {/* Results Reels Grid */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs font-bold text-zinc-300">
          <span>{filteredPosts.length} Videos Found</span>
          {query && <span className="text-purple-400">Keyword: "{query}"</span>}
        </div>

        {filteredPosts.length === 0 ? (
          <div className="py-12 text-center text-zinc-400 text-xs space-y-1">
            <p>No reels found matching "{query}"</p>
            <p className="text-zinc-500">Try searching for other creators or tags</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            {filteredPosts.map((post) => (
              <div
                key={post.id}
                onClick={() => onSelectPost(post)}
                className="group relative aspect-[9/14] rounded-xl overflow-hidden bg-[#180e2b] cursor-pointer border border-purple-900/40 hover:border-[#ff167f] transition-all hover:scale-[1.02]"
              >
                {post.thumbnailUrl || post.imageUrl ? (
                  <img
                    src={post.thumbnailUrl || post.imageUrl || ''}
                    alt={post.caption}
                    className="w-full h-full object-cover"
                  />
                ) : post.videoUrl ? (
                  <video
                    src={post.videoUrl}
                    className="w-full h-full object-cover"
                    muted
                  />
                ) : (
                  <div className="w-full h-full bg-gradient-to-b from-[#2d1152] to-[#120824] flex items-center justify-center">
                    <Play className="w-6 h-6 text-white/60" />
                  </div>
                )}

                {/* Dark Bottom Vignette */}
                <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-black/80 pointer-events-none" />

                {/* Views count pill */}
                <div className="absolute bottom-1.5 left-1.5 right-1.5 flex items-center justify-between text-white text-[10px] font-bold drop-shadow">
                  <span className="flex items-center gap-0.5">
                    <Play className="w-2.5 h-2.5 fill-white text-white" />
                    {post.views ? `${(post.views / 1000).toFixed(0)}k` : '1.2k'}
                  </span>
                  <span className="text-[9px] text-zinc-300 font-normal truncate max-w-[50%]">
                    @{post.user}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
