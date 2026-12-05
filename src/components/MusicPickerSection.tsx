import React, { useState, useEffect, useRef } from 'react';
import {
  Music,
  Play,
  Pause,
  Check,
  Upload,
  Volume2,
  Sparkles,
  Flame,
  Radio,
  Disc3,
  Clock,
  Mic,
  Scissors,
  ShieldCheck,
} from 'lucide-react';
import { MusicTrack } from '../types';
import { audioPreviewEngine } from '../utils/audioPreview';
import { getStoredApnaMusicTracks, saveApnaMusicTrack } from '../utils/apnaMusicStorage';
import { AudioTrimmerModal } from './AudioTrimmerModal';

export interface SoundTrack {
  id: string;
  title: string;
  artist: string;
  duration: string;
  durationSec?: number;
  category: 'Trending' | 'Bollywood' | 'Bhojpuri' | 'Remix' | 'Regional' | 'My Audio';
  notes?: number[];
  audioUrl?: string;
  file?: File;
  isCustom?: boolean;
}

export const SOUND_TRACKS: SoundTrack[] = [
  // Trending
  { id: 'm1', title: 'Kesariya (Unplugged Acoustic)', artist: 'Acoustic Soul India', duration: '0:45', category: 'Trending', notes: [523.25, 587.33, 659.25, 783.99, 659.25, 587.33] },
  { id: 'm2', title: 'Top 50 Viral Reels Beat 2026', artist: 'Trending Beats Mumbai', duration: '0:30', category: 'Trending', notes: [440, 440, 523.25, 659.25, 587.33, 523.25] },
  { id: 'm3', title: 'Desi Hip Hop Bass Drop', artist: 'Gully Beats', duration: '0:35', category: 'Trending', notes: [220, 246.94, 261.63, 329.63, 293.66, 261.63] },

  // Bollywood
  { id: 'm4', title: 'Chaleya Romantic Strings', artist: 'Anirudh & Arijit Vibe', duration: '0:42', category: 'Bollywood', notes: [587.33, 659.25, 698.46, 880, 783.99, 659.25] },
  { id: 'm5', title: 'Tum Hi Ho Soulful Piano', artist: 'Mithoon & Arijit', duration: '0:50', category: 'Bollywood', notes: [440, 493.88, 523.25, 587.33, 659.25, 523.25] },
  { id: 'm6', title: 'Jhoome Jo Pathaan Beat', artist: 'Vishal-Shekhar Energy', duration: '0:36', category: 'Bollywood', notes: [493.88, 523.25, 587.33, 659.25, 783.99] },

  // Bhojpuri
  { id: 'm7', title: 'Lollypop Lagelu Hard Bass 2026', artist: 'Pawan Singh x DJ Monu', duration: '0:38', category: 'Bhojpuri', notes: [659.25, 783.99, 880, 987.77, 880, 783.99] },
  { id: 'm8', title: 'Patna Se Pakistan Dhol Blast', artist: 'Khesari Lal Yadav Dhamaka', duration: '0:40', category: 'Bhojpuri', notes: [587.33, 659.25, 783.99, 659.25, 587.33] },
  { id: 'm9', title: 'Kamariya Bole Lapat Lapat', artist: 'Bhojpuri Superhit Star', duration: '0:32', category: 'Bhojpuri', notes: [523.25, 587.33, 659.25, 523.25, 440] },

  // Remix & 8D
  { id: 'm10', title: '8D Audio Surround Dholak x Flute', artist: 'Sonic Dimension India', duration: '0:45', category: 'Remix', notes: [349.23, 392, 440, 523.25, 440, 392] },
  { id: 'm11', title: 'Slowed + Reverb Nostalgia Chill', artist: 'Lo-Fi Chill Beats India', duration: '0:48', category: 'Remix', notes: [293.66, 329.63, 349.23, 440, 392, 349.23] },
  { id: 'm12', title: 'Electro Dhol Mashup 2026', artist: 'DJ Snake Style Desi', duration: '0:35', category: 'Remix', notes: [440, 523.25, 587.33, 659.25, 783.99] },

  // Regional
  { id: 'm13', title: 'Tauba Tauba x Punjabi Dhol', artist: 'Karan Aujla & DJ Amarinder', duration: '0:40', category: 'Regional', notes: [587.33, 659.25, 783.99, 880, 783.99] },
  { id: 'm14', title: '52 Gaj Ka Daman (DJ High Volt)', artist: 'Renuka Panwar & Aman', duration: '0:35', category: 'Regional', notes: [523.25, 587.33, 659.25, 783.99, 659.25] },
  { id: 'm15', title: 'South Kuthu Fire Beats', artist: 'Thaman S & Anirudh Vibe', duration: '0:30', category: 'Regional', notes: [659.25, 783.99, 880, 987.77] },
];

interface MusicPickerSectionProps {
  selectedSoundTitle: string;
  onSelectSound: (track: SoundTrack) => void;
  onToast: (msg: string, type?: 'success' | 'error' | 'info' | 'coin') => void;
}

export const MusicPickerSection: React.FC<MusicPickerSectionProps> = ({
  selectedSoundTitle,
  onSelectSound,
  onToast,
}) => {
  const [activeCategory, setActiveCategory] = useState<
    'Trending' | 'Bollywood' | 'Bhojpuri' | 'Remix' | 'Regional' | 'My Audio'
  >('Trending');

  const [activePreviewId, setActivePreviewId] = useState<string | null>(null);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);
  
  const mapApnaToSoundTrack = (): SoundTrack[] => {
    return getStoredApnaMusicTracks().map((t) => ({
      id: t.id,
      title: t.title,
      artist: t.artist,
      duration: t.duration,
      durationSec: t.durationSec,
      category: 'My Audio',
      notes: t.audioSynthPattern || [440, 523.25, 659.25, 783.99, 880],
      audioUrl: t.audioUrl,
      isCustom: true,
    }));
  };

  const [customAudioTracks, setCustomAudioTracks] = useState<SoundTrack[]>(mapApnaToSoundTrack);
  const customAudioInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const handleSync = () => {
      setCustomAudioTracks(mapApnaToSoundTrack());
    };
    window.addEventListener('trending_apna_music_changed', handleSync);
    return () => {
      window.removeEventListener('trending_apna_music_changed', handleSync);
    };
  }, []);

  // Audio Trimmer Modal State
  const [trimmerTrack, setTrimmerTrack] = useState<MusicTrack | null>(null);
  const [isTrimmerOpen, setIsTrimmerOpen] = useState(false);

  const handleConfirmTrimmedAudio = (trimmedTrack: MusicTrack) => {
    const st: SoundTrack = {
      id: trimmedTrack.id,
      title: trimmedTrack.title,
      artist: trimmedTrack.artist,
      duration: trimmedTrack.duration,
      durationSec: trimmedTrack.durationSec,
      category: 'My Audio',
      notes: trimmedTrack.audioSynthPattern,
      audioUrl: trimmedTrack.audioUrl,
      isCustom: true,
    };
    saveApnaMusicTrack(trimmedTrack);
    handleChooseTrack(st);
  };

  // Subscribe to SoundPreviewEngine
  useEffect(() => {
    const unsub = audioPreviewEngine.subscribe((id, isPlaying) => {
      setActivePreviewId(id);
      setIsPlayingAudio(isPlaying);
    });
    return () => {
      unsub();
      audioPreviewEngine.stop();
    };
  }, []);

  const handleTogglePlay = (track: SoundTrack) => {
    audioPreviewEngine.togglePlay(track.id, track.notes, track.audioUrl);
  };

  const handleChooseTrack = (track: SoundTrack) => {
    onSelectSound(track);
    onToast(`Selected: "${track.title}" (${track.duration}) 🎵`, 'success');
  };

  const handleCustomAudioUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const audioUrl = URL.createObjectURL(file);

      // Extract duration from actual audio file
      const tempAudio = new Audio(audioUrl);
      tempAudio.addEventListener('loadedmetadata', () => {
        const totalSeconds = Math.round(tempAudio.duration) || 180;
        const minutes = Math.floor(totalSeconds / 60);
        const seconds = totalSeconds % 60;
        const formattedDuration = `${minutes}:${seconds < 10 ? '0' : ''}${seconds}`;

        const newTrack: SoundTrack = {
          id: 'custom_' + Date.now(),
          title: file.name.replace(/\.[^/.]+$/, ''),
          artist: 'Apna Music (Original)',
          duration: formattedDuration,
          durationSec: totalSeconds,
          category: 'My Audio',
          audioUrl,
          file,
          isCustom: true,
          notes: [440, 523.25, 659.25, 783.99, 880],
        };

        saveApnaMusicTrack({
          id: newTrack.id,
          title: newTrack.title,
          artist: newTrack.artist,
          duration: newTrack.duration,
          durationSec: newTrack.durationSec,
          category: 'Apna Music',
          audioUrl: newTrack.audioUrl,
          audioSynthPattern: newTrack.notes,
          isCustomUpload: true,
          isOriginalSound: true,
        });
        onSelectSound(newTrack);
        onToast(`🎵 Apna Music Added: "${newTrack.title}" (${formattedDuration})! 5 से 8 मिनट तक का वीडियो बना सकते हैं!`, 'success');
      });

      tempAudio.addEventListener('error', () => {
        // Fallback if metadata fails
        const newTrack: SoundTrack = {
          id: 'custom_' + Date.now(),
          title: file.name.replace(/\.[^/.]+$/, ''),
          artist: 'Apna Music (Original)',
          duration: '5:00',
          durationSec: 300,
          category: 'My Audio',
          audioUrl,
          file,
          isCustom: true,
          notes: [440, 523.25, 659.25, 783.99, 880],
        };
        saveApnaMusicTrack({
          id: newTrack.id,
          title: newTrack.title,
          artist: newTrack.artist,
          duration: newTrack.duration,
          durationSec: newTrack.durationSec,
          category: 'Apna Music',
          audioUrl: newTrack.audioUrl,
          audioSynthPattern: newTrack.notes,
          isCustomUpload: true,
          isOriginalSound: true,
        });
        onSelectSound(newTrack);
        onToast(`🎵 Apna Music Added: "${newTrack.title}" (5:00)`, 'success');
      });
    }
  };

  const currentTracks =
    activeCategory === 'My Audio'
      ? customAudioTracks
      : SOUND_TRACKS.filter((t) => t.category === activeCategory);

  return (
    <div className="w-full rounded-3xl bg-[#120724] border border-purple-800/60 p-3 sm:p-4 space-y-3 shadow-xl">
      {/* Title */}
      <div className="flex items-center justify-between border-b border-purple-900/40 pb-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#ff167f] to-[#7a35ff] flex items-center justify-center text-white text-sm shadow-md">
            🎵
          </div>
          <div>
            <h3 className="text-xs sm:text-sm font-black text-white flex items-center gap-1.5">
              <span>Add Music</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-pink-500/20 text-pink-300 font-bold">
                100% Free
              </span>
            </h3>
            <p className="text-[10px] text-purple-300">Sync viral audio or upload your own 5-8 min song</p>
          </div>
        </div>

        {selectedSoundTitle && (
          <div className="text-right">
            <span className="text-[10px] text-zinc-400 block">Active Track:</span>
            <span className="text-xs font-bold text-pink-400 truncate max-w-[130px] block">
              {selectedSoundTitle}
            </span>
          </div>
        )}
      </div>

      {/* 🛡️ 100% No Copyright Strike Guarantee Banner */}
      <div className="p-2 rounded-xl bg-gradient-to-r from-emerald-950/70 via-[#0a1f16] to-[#150a29] border border-emerald-500/40 flex items-center justify-between gap-2 shadow-sm">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0 animate-pulse" />
          <p className="text-[10px] text-zinc-300">
            <span className="font-extrabold text-white">100% नो कॉपीराइट स्ट्राइक गारंटी:</span> कोई भी गाना काट कर लगाएं, क्लेम नहीं आएगा।
          </p>
        </div>
      </div>

      {/* Categories Horizontal Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar">
        {/* Dedicated "Apna Music" button */}
        <button
          type="button"
          onClick={() => setActiveCategory('My Audio')}
          className={`px-3 py-1.5 rounded-xl text-xs font-black shrink-0 transition-all cursor-pointer flex items-center gap-1.5 ${
            activeCategory === 'My Audio'
              ? 'bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 text-white shadow-[0_0_12px_rgba(16,185,129,0.5)]'
              : 'bg-[#1a0c30] text-emerald-300 hover:text-white border border-emerald-500/40'
          }`}
          title="अपना गाना अपलोड करें (5 से 8 मिनट तक)"
        >
          <Mic className="w-3.5 h-3.5" />
          <span>Apna Music 🎙️ (5-8 Min)</span>
        </button>

        {(['Trending', 'Bollywood', 'Bhojpuri', 'Remix', 'Regional'] as const).map(
          (cat) => {
            const isActive = activeCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setActiveCategory(cat)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white shadow-[0_0_12px_rgba(255,22,127,0.4)]'
                    : 'bg-[#1a0c30] text-purple-200 hover:text-white border border-purple-900/40'
                }`}
              >
                {cat === 'Trending' && '🔥 '}
                {cat === 'Bollywood' && '🎬 '}
                {cat === 'Bhojpuri' && '💥 '}
                {cat === 'Remix' && '🎧 '}
                {cat === 'Regional' && '🥁 '}
                {cat}
              </button>
            );
          }
        )}
      </div>

      {/* Apna Music Custom Audio Banner */}
      {activeCategory === 'My Audio' && (
        <div className="p-3 rounded-2xl bg-gradient-to-r from-emerald-950/70 via-[#0a1e17] to-purple-950/60 border border-emerald-500/40 space-y-2 shadow-md">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-emerald-600 flex items-center justify-center text-white shrink-0 shadow">
                <Mic className="w-4 h-4" />
              </div>
              <div>
                <p className="text-xs font-bold text-white flex items-center gap-1.5">
                  <span>अपना संगीत (Apna Music Studio)</span>
                  <span className="text-[9px] px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 font-bold">5m-8m Video</span>
                </p>
                <p className="text-[10px] text-zinc-300">5 मिनट, 6 मिनट या 8 मिनट तक का गाना अपलोड करें और उसी हिसाब से वीडियो बनाएं</p>
              </div>
            </div>
          </div>
          
          <input
            ref={customAudioInputRef}
            type="file"
            accept="audio/*,.mp3,.wav,.m4a,.aac,.ogg"
            onChange={handleCustomAudioUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => customAudioInputRef.current?.click()}
            className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-[0.98] shadow-md"
          >
            <Upload className="w-4 h-4 text-emerald-200" />
            <span>फोन से अपना गाना चुनें (MP3, WAV, M4A - 5 से 8 Min)</span>
          </button>
        </div>
      )}

      {/* Tracks List */}
      <div className="space-y-2 max-h-[240px] overflow-y-auto pr-1 no-scrollbar">
        {currentTracks.length === 0 && activeCategory === 'My Audio' ? (
          <p className="text-center py-4 text-xs text-zinc-500">No custom audio uploaded yet</p>
        ) : (
          currentTracks.map((track) => {
            const isThisPlaying = isPlayingAudio && activePreviewId === track.id;
            const isSelected = selectedSoundTitle === track.title;

            return (
              <div
                key={track.id}
                className={`p-2.5 rounded-2xl border transition-all flex items-center justify-between gap-2.5 ${
                  isSelected
                    ? 'bg-gradient-to-r from-pink-950/40 to-purple-950/50 border-[#ff167f]/60'
                    : 'bg-[#15092a] hover:bg-[#1c0d38] border-purple-900/40'
                }`}
              >
                {/* Play / Preview Button */}
                <button
                  type="button"
                  onClick={() => handleTogglePlay(track)}
                  className={`w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0 transition-all cursor-pointer ${
                    isThisPlaying
                      ? 'bg-[#ff167f] shadow-[0_0_12px_rgba(255,22,127,0.6)] animate-pulse'
                      : 'bg-purple-900/60 hover:bg-purple-800'
                  }`}
                  title="Audio Preview (सुनें)"
                >
                  {isThisPlaying ? (
                    <Pause className="w-4 h-4 fill-white" />
                  ) : (
                    <Play className="w-4 h-4 fill-white ml-0.5" />
                  )}
                </button>

                {/* Track Details */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <p className="text-xs font-black text-white truncate">{track.title}</p>
                    {track.isCustom && (
                      <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-bold">
                        Apna Audio
                      </span>
                    )}
                    {isThisPlaying && (
                      <div className="flex items-center gap-0.5">
                        <span className="w-1 h-2.5 bg-[#ff167f] animate-pulse rounded-full" />
                        <span className="w-1 h-4 bg-purple-400 animate-pulse rounded-full delay-75" />
                        <span className="w-1 h-2 bg-cyan-400 animate-pulse rounded-full delay-150" />
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2 text-[10px] text-zinc-400">
                    <span className="truncate">{track.artist}</span>
                    <span>•</span>
                    <span className="font-mono text-emerald-400 font-bold flex items-center gap-0.5">
                      <Clock className="w-2.5 h-2.5" />
                      {track.duration}
                    </span>
                    {track.durationSec && track.durationSec >= 240 && (
                      <span className="text-[9px] text-yellow-300 font-semibold">
                        (5m+ Video Ready)
                      </span>
                    )}
                  </div>
                </div>

                {/* Actions: Cut & Select */}
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      const mt: MusicTrack = {
                        id: track.id,
                        title: track.title,
                        artist: track.artist,
                        duration: track.duration,
                        durationSec: track.durationSec,
                        category: 'Apna Music',
                        audioSynthPattern: track.notes,
                        audioUrl: track.audioUrl,
                        isCustomUpload: track.isCustom,
                      };
                      setTrimmerTrack(mt);
                      setIsTrimmerOpen(true);
                    }}
                    className="p-1.5 rounded-xl bg-purple-900/50 hover:bg-purple-800 text-purple-200 hover:text-white transition-all cursor-pointer"
                    title="गाना काटें (Trim Snippet)"
                  >
                    <Scissors className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleChooseTrack(track)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1 ${
                      isSelected
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : 'bg-[#ff167f] hover:bg-pink-600 text-white shadow-sm active:scale-95'
                    }`}
                  >
                    {isSelected ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span>Selected</span>
                      </>
                    ) : (
                      <span>Use Audio</span>
                    )}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* ✂️ Audio Trimmer & Anti-Copyright Shield Modal */}
      <AudioTrimmerModal
        isOpen={isTrimmerOpen}
        onClose={() => setIsTrimmerOpen(false)}
        track={trimmerTrack}
        onConfirmTrim={handleConfirmTrimmedAudio}
        onToast={onToast}
      />
    </div>
  );
};
