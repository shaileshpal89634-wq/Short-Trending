import React, { useState, useEffect, useRef } from 'react';
import { X, Search, Music, Play, Square, Check, Sparkles, Flame, Radio, Mic, Upload, Clock, Sliders } from 'lucide-react';
import { MusicTrack } from '../types';
import { CURATED_MUSIC_TRACKS } from '../data/musicTracks';
import { audioPreviewEngine } from '../utils/audioPreview';
import { getStoredApnaMusicTracks, saveApnaMusicTrack } from '../utils/apnaMusicStorage';

interface SpotifyMusicModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTrack: (track: MusicTrack) => void;
  onToast: (msg: string, type?: 'success' | 'error' | 'info' | 'coin') => void;
  initialCategory?: 'Hindi' | 'Bhojpuri' | 'Regional' | 'Remix' | 'Comedy' | 'Apna Music' | 'All';
  onOpenApnaMusicStudio?: () => void;
}

export const SpotifyMusicModal: React.FC<SpotifyMusicModalProps> = ({
  isOpen,
  onClose,
  onSelectTrack,
  onToast,
  initialCategory = 'All',
  onOpenApnaMusicStudio,
}) => {
  const [activeTab, setActiveTab] = useState<string>(initialCategory);
  const [searchQuery, setSearchQuery] = useState('');
  const [playingTrackId, setPlayingTrackId] = useState<string | null>(null);
  const [allTracks, setAllTracks] = useState<MusicTrack[]>(() => [
    ...getStoredApnaMusicTracks(),
    ...CURATED_MUSIC_TRACKS,
  ]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setAllTracks([...getStoredApnaMusicTracks(), ...CURATED_MUSIC_TRACKS]);
    const handleSync = () => {
      setAllTracks([...getStoredApnaMusicTracks(), ...CURATED_MUSIC_TRACKS]);
    };
    window.addEventListener('trending_apna_music_changed', handleSync);
    return () => {
      window.removeEventListener('trending_apna_music_changed', handleSync);
    };
  }, []);

  useEffect(() => {
    if (initialCategory) {
      setActiveTab(initialCategory);
    }
  }, [initialCategory]);

  // Subscribe to sound engine state
  useEffect(() => {
    const unsub = audioPreviewEngine.subscribe((id, isPlaying) => {
      setPlayingTrackId(isPlaying ? id : null);
    });
    return () => {
      unsub();
      audioPreviewEngine.stop();
    };
  }, []);

  if (!isOpen) return null;

  const handleCustomAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const audioUrl = URL.createObjectURL(file);

      const tempAudio = new Audio(audioUrl);
      tempAudio.addEventListener('loadedmetadata', () => {
        const totalSeconds = Math.round(tempAudio.duration) || 180;
        const mins = Math.floor(totalSeconds / 60);
        const secs = totalSeconds % 60;
        const formatted = `${mins}:${secs < 10 ? '0' : ''}${secs}`;

        const newTrack: MusicTrack = {
          id: 'custom_' + Date.now(),
          title: file.name.replace(/\.[^/.]+$/, ''),
          artist: 'Apna Music (Uploaded Song)',
          duration: formatted,
          durationSec: totalSeconds,
          category: 'Apna Music',
          audioUrl,
          coverUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=120',
          reelsCount: 'New',
          isCustomUpload: true,
          audioSynthPattern: [440, 523.25, 659.25, 783.99, 880],
        };

        saveApnaMusicTrack(newTrack);
        setActiveTab('Apna Music');
        onToast(`🎵 Apna Music Added: "${newTrack.title}" (${formatted})! 5 से 8 मिनट तक का वीडियो बना सकते हैं!`, 'success');
      });

      tempAudio.addEventListener('error', () => {
        const newTrack: MusicTrack = {
          id: 'custom_' + Date.now(),
          title: file.name.replace(/\.[^/.]+$/, ''),
          artist: 'Apna Music (Uploaded Song)',
          duration: '5:00',
          durationSec: 300,
          category: 'Apna Music',
          audioUrl,
          coverUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=120',
          reelsCount: 'New',
          isCustomUpload: true,
          audioSynthPattern: [440, 523.25, 659.25, 783.99, 880],
        };
        saveApnaMusicTrack(newTrack);
        setActiveTab('Apna Music');
        onToast(`🎵 Apna Music Added: "${newTrack.title}" (5:00)`, 'success');
      });
    }
  };

  const handleTogglePreview = (track: MusicTrack) => {
    if (playingTrackId === track.id) {
      audioPreviewEngine.stop();
      setPlayingTrackId(null);
    } else {
      audioPreviewEngine.togglePlay(track.id, track.audioSynthPattern, track.audioUrl);
      setPlayingTrackId(track.id);
    }
  };

  const handleSelect = (track: MusicTrack) => {
    audioPreviewEngine.stop();
    onSelectTrack(track);
    onToast(`Soundtrack selected: "${track.title}" 🎵 (+5 🪙)`, 'success');
    onClose();
  };

  const categories = [
    { id: 'All', label: 'All Sounds 🎵', icon: Music },
    { id: 'Apna Music', label: 'Apna Music 🎙️ (5-8 Min)', icon: Mic },
    { id: 'Hindi', label: 'Hindi Songs 🎶', icon: Music },
    { id: 'Bhojpuri', label: 'Bhojpuri Hits 🔊', icon: Flame },
    { id: 'Regional', label: 'Regional (Punjabi/South) 🥁', icon: Radio },
    { id: 'Remix', label: 'Remix & 8D Bass ⚡', icon: Sparkles },
    { id: 'Comedy', label: 'Comedy & Relatable 😂', icon: Sparkles },
  ];

  const filteredTracks = allTracks.filter((t) => {
    const matchesCategory = activeTab === 'All' || t.category === activeTab;
    const q = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !q ||
      t.title.toLowerCase().includes(q) ||
      t.artist.toLowerCase().includes(q) ||
      (t.subCategory && t.subCategory.toLowerCase().includes(q)) ||
      (t.language && t.language.toLowerCase().includes(q));
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full max-w-lg max-h-[92vh] h-full sm:h-auto bg-[#0d0718] border border-purple-900/60 rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden shadow-2xl animate-in slide-in-from-bottom-4 duration-300">
        {/* Header */}
        <div className="p-4 border-b border-purple-900/40 flex items-center justify-between bg-[#130a24]">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#ff167f] to-[#7a35ff] flex items-center justify-center text-white shadow-[0_0_15px_rgba(255,22,127,0.4)]">
              <Music className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-black text-white flex items-center gap-2">
                <span>Trending Sounds & Music Hub</span>
              </h3>
              <p className="text-[11px] text-zinc-400">
                Hindi, Bhojpuri, Apna Music (5-8 Min), Regional & Remix Soundtracks
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              audioPreviewEngine.stop();
              onClose();
            }}
            className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search Bar */}
        <div className="p-3 bg-[#110820] border-b border-purple-900/30">
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-purple-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Hindi, Bhojpuri, Apna Music, Punjabi, Remix or comedy sounds..."
              className="w-full pl-10 pr-4 py-2 bg-[#090412] border border-purple-800/40 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#ff167f]"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white text-xs cursor-pointer"
              >
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-1.5 px-3 py-2.5 overflow-x-auto no-scrollbar bg-[#0d0718] border-b border-purple-900/30">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveTab(cat.id)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-bold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
                activeTab === cat.id
                  ? cat.id === 'Apna Music'
                    ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white shadow-[0_0_12px_rgba(16,185,129,0.4)]'
                    : 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white shadow-[0_0_12px_rgba(255,22,127,0.4)]'
                  : 'bg-[#170e28] text-zinc-400 hover:text-white border border-purple-900/40'
              }`}
            >
              <span>{cat.label}</span>
            </button>
          ))}
        </div>

        {/* Apna Music Upload Studio Banner */}
        <div className="mx-3 mt-2.5 p-3 rounded-2xl bg-gradient-to-r from-emerald-950/80 via-[#0b1c15] to-purple-950/70 border border-emerald-500/40 flex flex-col gap-2 shadow-md">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-emerald-600 flex items-center justify-center text-white shrink-0 shadow-[0_0_10px_rgba(16,185,129,0.5)]">
                <Mic className="w-4 h-4" />
              </div>
              <div className="truncate">
                <div className="flex items-center gap-1.5">
                  <span className="text-xs font-bold text-white">अपना संगीत अपलोड करें (Apna Music)</span>
                  <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-black uppercase">5m - 8m</span>
                </div>
                <p className="text-[10px] text-zinc-300 truncate">5 मिनट, 6 मिनट या 8 मिनट तक का लंबा गाना लगाएं और वीडियो बनाएं</p>
              </div>
            </div>
          </div>

          <input
            ref={fileInputRef}
            type="file"
            accept="audio/*,.mp3,.wav,.m4a,.aac,.ogg"
            onChange={handleCustomAudioUpload}
            className="hidden"
          />
          <div className="flex gap-2">
            <button
              onClick={() => fileInputRef.current?.click()}
              className="flex-1 py-2 px-3 rounded-xl bg-emerald-600 hover:bg-emerald-500 active:scale-[0.98] text-white text-xs font-bold flex items-center justify-center gap-2 transition-all shadow cursor-pointer"
            >
              <Upload className="w-3.5 h-3.5 text-emerald-100" />
              <span>फ़ोन से गाना लगाएं (MP3)</span>
            </button>

            {onOpenApnaMusicStudio && (
              <button
                onClick={() => {
                  audioPreviewEngine.stop();
                  onClose();
                  onOpenApnaMusicStudio();
                }}
                className="py-2 px-3 rounded-xl bg-purple-700 hover:bg-purple-600 active:scale-[0.98] text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow cursor-pointer whitespace-nowrap"
              >
                <Sliders className="w-3.5 h-3.5" />
                <span>स्टूडियो खोलें</span>
              </button>
            )}
          </div>
        </div>

        {/* Track List */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2.5 max-h-[50vh]">
          {filteredTracks.length === 0 ? (
            <div className="p-8 text-center text-zinc-400 text-xs">
              <p>No tracks found matching "{searchQuery}"</p>
              <button
                onClick={() => {
                  setSearchQuery('');
                  setActiveTab('All');
                }}
                className="mt-2 text-[#ff167f] font-bold cursor-pointer"
              >
                Reset Search
              </button>
            </div>
          ) : (
            filteredTracks.map((track) => {
              const isPlaying = playingTrackId === track.id;
              return (
                <div
                  key={track.id}
                  className={`p-2.5 sm:p-3 rounded-2xl border transition-all flex items-center justify-between gap-2.5 ${
                    isPlaying
                      ? 'bg-[#220d3a] border-[#ff167f] shadow-[0_0_15px_rgba(255,22,127,0.3)]'
                      : 'bg-[#150a28] hover:bg-[#1c0f35] border-purple-900/40'
                  }`}
                >
                  {/* Left: Thumbnail & Play button */}
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-purple-950 shrink-0">
                      <img
                        src={track.coverUrl || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=120'}
                        alt={track.title}
                        className="w-full h-full object-cover"
                      />
                      <button
                        onClick={() => handleTogglePreview(track)}
                        className="absolute inset-0 bg-black/40 hover:bg-black/60 flex items-center justify-center text-white transition-colors cursor-pointer"
                        title={isPlaying ? 'Stop Preview' : 'Play Preview'}
                      >
                        {isPlaying ? (
                          <Square className="w-4 h-4 fill-white text-white animate-pulse" />
                        ) : (
                          <Play className="w-4 h-4 fill-white text-white ml-0.5" />
                        )}
                      </button>
                    </div>

                    {/* Metadata */}
                    <div className="truncate">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <h4 className="text-xs sm:text-sm font-bold text-white truncate">
                          {track.title}
                        </h4>
                        {track.isHot && (
                          <span className="px-1.5 py-0.2 rounded bg-[#ff167f]/20 text-[#ff167f] text-[9px] font-black uppercase">
                            🔥 Hot
                          </span>
                        )}
                        {track.isCustomUpload && (
                          <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-black">
                            Apna Music
                          </span>
                        )}
                      </div>

                      <p className="text-[11px] text-purple-300 truncate">{track.artist}</p>

                      <div className="flex items-center gap-2 mt-0.5 text-[10px] text-zinc-400">
                        <span className="font-semibold text-zinc-300">{track.language || track.category}</span>
                        <span>•</span>
                        <span className="font-mono text-emerald-400 font-bold flex items-center gap-0.5">
                          <Clock className="w-2.5 h-2.5" />
                          {track.duration}
                        </span>
                        {track.durationSec && track.durationSec >= 240 && (
                          <span className="text-[9px] text-yellow-300 font-semibold">
                            (5-8m Video)
                          </span>
                        )}
                        {track.reelsCount && (
                          <>
                            <span>•</span>
                            <span className="text-pink-400 font-semibold">{track.reelsCount} reels</span>
                          </>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Right: Actions */}
                  <div className="flex items-center gap-1.5 shrink-0">
                    {/* Audio wave indicator if playing */}
                    {isPlaying && (
                      <div className="hidden xs:flex items-center gap-0.5 px-2">
                        <span className="w-1 h-3 bg-[#ff167f] rounded-full animate-[bounce_0.8s_infinite]" />
                        <span className="w-1 h-5 bg-purple-400 rounded-full animate-[bounce_0.6s_infinite]" />
                        <span className="w-1 h-2 bg-pink-400 rounded-full animate-[bounce_0.9s_infinite]" />
                      </div>
                    )}

                    {/* Use Button */}
                    <button
                      onClick={() => handleSelect(track)}
                      className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#ff167f] to-[#7a35ff] hover:brightness-110 active:scale-95 text-white text-xs font-bold shadow-md flex items-center gap-1 transition-all cursor-pointer"
                    >
                      <Check className="w-3.5 h-3.5" />
                      <span>Use</span>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer */}
        <div className="p-3 bg-[#100820] border-t border-purple-900/40 flex items-center justify-between text-xs text-zinc-400">
          <span className="flex items-center gap-1.5 text-zinc-300">
            <Sparkles className="w-3.5 h-3.5 text-[#ff167f]" />
            Free sounds & Apna Music (5-8 Min) for all creators (+5 🪙)
          </span>
          <button
            onClick={() => {
              audioPreviewEngine.stop();
              onClose();
            }}
            className="px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white font-medium text-[11px] cursor-pointer"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
};
