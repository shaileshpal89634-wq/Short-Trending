import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Mic,
  Upload,
  Play,
  Square,
  Sparkles,
  Music,
  Trash2,
  Download,
  Share2,
  Check,
  Clock,
  Flame,
  Volume2,
  Radio,
  Sliders,
  CheckCircle2,
  AlertCircle,
  Plus,
  Scissors,
  ShieldCheck,
} from 'lucide-react';
import { MusicTrack, UserProfile } from '../types';
import { audioPreviewEngine } from '../utils/audioPreview';
import { AudioTrimmerModal } from './AudioTrimmerModal';
import {
  getStoredApnaMusicTracks,
  saveApnaMusicTrack,
  deleteApnaMusicTrack,
} from '../utils/apnaMusicStorage';
import { ANDROID_AUDIO_ACCEPT } from '../utils/mediaAudioSync';

interface ApnaMusicModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSelectTrack: (track: MusicTrack) => void;
  onToast: (msg: string, type?: 'success' | 'error' | 'info' | 'coin') => void;
  user: UserProfile;
  initialTab?: 'library' | 'upload' | 'record' | 'trending';
}

export const ApnaMusicModal: React.FC<ApnaMusicModalProps> = ({
  isOpen,
  onClose,
  onSelectTrack,
  onToast,
  user,
  initialTab = 'library',
}) => {
  const [activeTab, setActiveTab] = useState<'library' | 'upload' | 'record' | 'trending'>(initialTab);
  const [tracks, setTracks] = useState<MusicTrack[]>([]);
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Upload Form State
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [uploadedAudioUrl, setUploadedAudioUrl] = useState<string | null>(null);
  const [songTitle, setSongTitle] = useState('');
  const [singerName, setSingerName] = useState(user.name || 'Apna Artist');
  const [songCategory, setSongCategory] = useState<string>('Bhojpuri');
  const [isOriginalSound, setIsOriginalSound] = useState(true);
  const [audioEffect, setAudioEffect] = useState<'normal' | 'bass' | 'reverb' | 'lofi'>('normal');
  const [detectedDuration, setDetectedDuration] = useState('3:45');
  const [detectedSeconds, setDetectedSeconds] = useState(225);
  const [allowRemix, setAllowRemix] = useState(true);

  // Recording State
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [recordedBlobUrl, setRecordedBlobUrl] = useState<string | null>(null);
  const [recordedTitle, setRecordedTitle] = useState('');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<any>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Stop recording cleanup defined as hoisted function to guarantee safe access across all hooks/renders
  function stopRecordingCleanup() {
    setIsRecording(false);
    if (timerRef.current) {
      clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (mediaRecorderRef.current) {
      try {
        if (mediaRecorderRef.current.state === 'recording') {
          mediaRecorderRef.current.stop();
        }
        mediaRecorderRef.current.stream?.getTracks().forEach((track) => track.stop());
      } catch (e) {}
    }
  }

  function handleSelect(track: MusicTrack) {
    audioPreviewEngine.stop();
    onSelectTrack(track);
    onToast(`🎵 "${track.title}" चुना गया! (+5 🪙)`, 'coin');
    onClose();
  }

  // Audio Trimmer Modal State
  const [trimmerTrack, setTrimmerTrack] = useState<MusicTrack | null>(null);
  const [isTrimmerOpen, setIsTrimmerOpen] = useState(false);

  const handleOpenTrimmer = (tr: MusicTrack) => {
    audioPreviewEngine.stop();
    setTrimmerTrack(tr);
    setIsTrimmerOpen(true);
  };

  const handleConfirmTrim = (trimmedTrack: MusicTrack) => {
    saveApnaMusicTrack(trimmedTrack);
    handleSelect(trimmedTrack);
  };

  // Load tracks on mount and keep synced
  useEffect(() => {
    setTracks(getStoredApnaMusicTracks());

    const handleStorageChange = () => {
      setTracks(getStoredApnaMusicTracks());
    };
    window.addEventListener('trending_apna_music_changed', handleStorageChange);
    return () => {
      window.removeEventListener('trending_apna_music_changed', handleStorageChange);
    };
  }, []);

  // Update initial tab if prop changes
  useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab, isOpen]);

  // Audio preview engine subscription
  useEffect(() => {
    const unsub = audioPreviewEngine.subscribe((id, isPlaying) => {
      setPlayingId(isPlaying ? id : null);
    });
    return () => {
      unsub();
      audioPreviewEngine.stop();
    };
  }, []);

  // Reset recording state when closing
  useEffect(() => {
    if (!isOpen) {
      stopRecordingCleanup();
      audioPreviewEngine.stop();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleTogglePlay = (track: MusicTrack) => {
    if (playingId === track.id) {
      audioPreviewEngine.stop();
      setPlayingId(null);
    } else {
      audioPreviewEngine.togglePlay(track.id, track.audioSynthPattern, track.audioUrl);
      setPlayingId(track.id);
    }
  };

  // Upload Handling
  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const sizeMb = file.size / (1024 * 1024);
      if (sizeMb > 2048) {
        onToast(`ऑडियो फ़ाइल ${sizeMb.toFixed(1)} MB है! अधिकतम सीमा 2 GB (500MB+) है।`, 'error');
        return;
      }
      setUploadedFile(file);
      const url = URL.createObjectURL(file);
      setUploadedAudioUrl(url);

      const baseName = file.name.replace(/\.[^/.]+$/, '');
      setSongTitle(baseName);

      // Extract duration
      const audio = new Audio(url);
      audio.addEventListener('loadedmetadata', () => {
        const totalSec = Math.round(audio.duration) || 180;
        setDetectedSeconds(totalSec);
        const mins = Math.floor(totalSec / 60);
        const secs = totalSec % 60;
        setDetectedDuration(`${mins}:${secs < 10 ? '0' : ''}${secs}`);
      });
      audio.addEventListener('error', () => {
        setDetectedSeconds(300);
        setDetectedDuration('5:00');
      });

      onToast(`ऑडियो चुना गया: "${file.name}" (${sizeMb.toFixed(1)} MB / 500MB+ Ready) 🎵`, 'info');
    }
  };

  const handleSaveUploadedTrack = () => {
    if (!songTitle.trim()) {
      onToast('कृपया गाने का नाम दर्ज करें', 'error');
      return;
    }

    const newTrack: MusicTrack = {
      id: 'apna_' + Date.now(),
      title: songTitle.trim(),
      artist: singerName.trim() || user.name || 'Apna Artist',
      duration: detectedDuration,
      durationSec: detectedSeconds,
      category: 'Apna Music',
      subCategory: songCategory,
      language: 'Hindi / Bhojpuri / Regional',
      coverUrl: 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=240&auto=format&fit=crop&q=80',
      audioUrl: uploadedAudioUrl || undefined,
      audioSynthPattern: [440, 523.25, 659.25, 783.99, 880, 783.99, 659.25, 523.25],
      reelsCount: 'New',
      bpm: 110,
      isCustomUpload: true,
      isOriginalSound: isOriginalSound,
      recordedBy: `@${user.username || 'creator'}`,
      createdAt: new Date().toISOString().split('T')[0],
      audioEffect: audioEffect,
      allowRemix: allowRemix,
    };

    saveApnaMusicTrack(newTrack);
    onToast(`✅ अपना गाना "${newTrack.title}" सफलतापूर्वक सेव हो गया! 🎶`, 'success');
    setActiveTab('library');
    setUploadedFile(null);
    setUploadedAudioUrl(null);
    setSongTitle('');
  };

  // Recording Implementation
  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      audioChunksRef.current = [];
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorder.onstop = () => {
        const audioBlob = new Blob(audioChunksRef.current, { type: 'audio/webm' });
        const audioUrl = URL.createObjectURL(audioBlob);
        setRecordedBlobUrl(audioUrl);
      };

      mediaRecorder.start();
      setIsRecording(true);
      setRecordingSeconds(0);

      timerRef.current = setInterval(() => {
        setRecordingSeconds((prev) => {
          if (prev >= 480) {
            // max 8 minutes
            stopRecording();
            return 480;
          }
          return prev + 1;
        });
      }, 1000);

      onToast('🎙️ रिकॉर्डिंग शुरू हो गई है... बोलें या गाएं!', 'info');
    } catch (err) {
      console.error('Microphone access denied:', err);
      onToast('माइक्रोफ़ोन एक्सेस की अनुमति नहीं मिली। कृपया ब्राउज़र सेटिंग्स चेक करें।', 'error');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach((track) => track.stop());
    }
    stopRecordingCleanup();
    onToast('🎙️ रिकॉर्डिंग पूरी हुई!', 'success');
  };

  const handleSaveRecording = () => {
    const mins = Math.floor(recordingSeconds / 60);
    const secs = recordingSeconds % 60;
    const durationFormatted = `${mins}:${secs < 10 ? '0' : ''}${secs}`;
    const title = recordedTitle.trim() || `My Voice Note ${new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}`;

    const newTrack: MusicTrack = {
      id: 'rec_' + Date.now(),
      title: title,
      artist: `Original Sound by @${user.username || 'creator'}`,
      duration: durationFormatted,
      durationSec: recordingSeconds,
      category: 'Apna Music',
      subCategory: 'Voice / Original Mic',
      coverUrl: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=240&auto=format&fit=crop&q=80',
      audioUrl: recordedBlobUrl || undefined,
      audioSynthPattern: [392, 440, 523.25, 659.25, 523.25, 440],
      reelsCount: '1',
      isCustomUpload: true,
      isOriginalSound: true,
      recordedBy: `@${user.username || 'creator'}`,
      createdAt: new Date().toISOString().split('T')[0],
      allowRemix: true,
    };

    saveApnaMusicTrack(newTrack);
    onToast(`✅ वॉइस रिकॉर्डिंग "${title}" सेव हो गई!`, 'success');
    setRecordedBlobUrl(null);
    setRecordedTitle('');
    setRecordingSeconds(0);
    setActiveTab('library');
  };

  const handleDelete = (id: string, title: string) => {
    deleteApnaMusicTrack(id);
    onToast(`गाना "${title}" हटा दिया गया`, 'info');
  };

  // Filtered tracks in library
  const filteredLibrary = tracks.filter((t) => {
    const q = searchQuery.toLowerCase().trim();
    return (
      !q ||
      t.title.toLowerCase().includes(q) ||
      t.artist.toLowerCase().includes(q) ||
      (t.subCategory && t.subCategory.toLowerCase().includes(q))
    );
  });

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4">
      <div className="w-full max-w-lg max-h-[94vh] h-full sm:h-auto bg-[#0d0718] border border-purple-900/60 rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden shadow-2xl animate-in slide-in-from-bottom-4 duration-300">
        
        {/* Header */}
        <div className="p-4 border-b border-purple-900/40 flex items-center justify-between bg-gradient-to-r from-[#170a2c] via-[#10071f] to-[#170a2c]">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500 via-teal-500 to-[#ff167f] flex items-center justify-center text-white shadow-[0_0_15px_rgba(16,185,129,0.4)]">
              <Mic className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-black text-white flex items-center gap-1.5">
                  <span>अपना म्यूजिक (Apna Music Studio)</span>
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[9px] font-black uppercase tracking-wider">
                  5 - 8 Min Audio
                </span>
              </div>
              <p className="text-[11px] text-zinc-300">
                फोन से गाना अपलोड करें, अपनी आवाज़ रिकॉर्ड करें और ओरिजिनल साउंड बनाएं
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

        {/* Studio Navigation Tabs */}
        <div className="grid grid-cols-4 p-2 bg-[#120822] border-b border-purple-900/30 text-xs">
          {[
            { id: 'library', label: 'मेरी लाइब्रेरी', sub: `(${tracks.length})`, icon: Music },
            { id: 'upload', label: 'गाना अपलोड', sub: '5-8m', icon: Upload },
            { id: 'record', label: 'माइक रिकॉर्ड', sub: 'लाइव', icon: Mic },
            { id: 'trending', label: 'ट्रेंडिंग ओरिजिनल', sub: 'हिट्स', icon: Flame },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => {
                  audioPreviewEngine.stop();
                  setActiveTab(tab.id as any);
                }}
                className={`py-2 px-1 rounded-xl font-bold flex flex-col items-center justify-center gap-0.5 transition-all cursor-pointer ${
                  isActive
                    ? 'bg-gradient-to-r from-emerald-500/90 to-teal-500/90 text-white shadow-[0_0_12px_rgba(16,185,129,0.35)]'
                    : 'text-zinc-400 hover:text-zinc-200 hover:bg-white/5'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-purple-300'}`} />
                <span className="text-[11px] leading-tight text-center">{tab.label}</span>
                <span className={`text-[9px] ${isActive ? 'text-emerald-100' : 'text-zinc-500'}`}>
                  {tab.sub}
                </span>
              </button>
            );
          })}
        </div>

        {/* TAB 1: MY LIBRARY */}
        {activeTab === 'library' && (
          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            {/* Quick Upload / Record CTA Bar */}
            <div className="p-3 rounded-2xl bg-gradient-to-r from-emerald-950/70 to-purple-950/70 border border-emerald-500/30 flex items-center justify-between gap-2 shadow-sm">
              <div className="text-xs">
                <span className="font-extrabold text-white block">नया गाना या आवाज़ जोड़ें</span>
                <span className="text-[10px] text-zinc-300">5 से 8 मिनट तक के लंबे गानों का पूरा सपोर्ट</span>
              </div>
              <div className="flex gap-1.5">
                <button
                  onClick={() => setActiveTab('upload')}
                  className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-all active:scale-95"
                >
                  <Upload className="w-3 h-3" />
                  <span>अपलोड</span>
                </button>
                <button
                  onClick={() => setActiveTab('record')}
                  className="px-2.5 py-1.5 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-all active:scale-95"
                >
                  <Mic className="w-3 h-3" />
                  <span>रिकॉर्ड</span>
                </button>
              </div>
            </div>

            {/* Search within Apna Music */}
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="अपने गानों में खोजें (Search your sounds)..."
              className="w-full px-3 py-2 bg-[#120724] border border-purple-900/40 rounded-xl text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-400"
            />

            {filteredLibrary.length === 0 ? (
              <div className="py-12 text-center text-zinc-400 text-xs space-y-2">
                <p>आपकी लाइब्रेरी में अभी कोई गाना नहीं मिला।</p>
                <button
                  onClick={() => setActiveTab('upload')}
                  className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold cursor-pointer"
                >
                  पहला गाना अपलोड करें 🎵
                </button>
              </div>
            ) : (
              <div className="space-y-2">
                {filteredLibrary.map((track) => {
                  const isPlaying = playingId === track.id;
                  return (
                    <div
                      key={track.id}
                      className={`p-3 rounded-2xl border transition-all flex items-center justify-between gap-2.5 ${
                        isPlaying
                          ? 'bg-[#1b1535] border-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.25)]'
                          : 'bg-[#130926] hover:bg-[#1a0c33] border-purple-900/40'
                      }`}
                    >
                      {/* Left: Artwork & Play */}
                      <div className="flex items-center gap-3 min-w-0">
                        <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-purple-950 shrink-0">
                          <img
                            src={track.coverUrl || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=120'}
                            alt={track.title}
                            className="w-full h-full object-cover"
                          />
                          <button
                            onClick={() => handleTogglePlay(track)}
                            className="absolute inset-0 bg-black/45 hover:bg-black/65 flex items-center justify-center text-white transition-colors cursor-pointer"
                            title={isPlaying ? 'Stop' : 'Play'}
                          >
                            {isPlaying ? (
                              <Square className="w-4 h-4 fill-white text-white animate-pulse" />
                            ) : (
                              <Play className="w-4 h-4 fill-white text-white ml-0.5" />
                            )}
                          </button>
                        </div>

                        {/* Info */}
                        <div className="truncate">
                          <div className="flex items-center gap-1.5 flex-wrap">
                            <h4 className="text-xs sm:text-sm font-bold text-white truncate">
                              {track.title}
                            </h4>
                            <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-black">
                              Apna Music
                            </span>
                            {track.isOriginalSound && (
                              <span className="px-1.5 py-0.2 rounded bg-purple-500/20 text-purple-300 text-[9px] font-semibold">
                                Original Sound
                              </span>
                            )}
                          </div>

                          <p className="text-[11px] text-zinc-300 truncate">{track.artist}</p>

                          <div className="flex items-center gap-2 mt-0.5 text-[10px] text-zinc-400">
                            <span className="font-mono text-emerald-400 font-bold flex items-center gap-0.5">
                              <Clock className="w-2.5 h-2.5" />
                              {track.duration}
                            </span>
                            {track.durationSec && track.durationSec >= 240 && (
                              <span className="text-[9px] text-amber-300 font-semibold">
                                (5-8m Video Ready)
                              </span>
                            )}
                            {track.subCategory && (
                              <>
                                <span>•</span>
                                <span className="text-purple-300">{track.subCategory}</span>
                              </>
                            )}
                            {track.reelsCount && (
                              <>
                                <span>•</span>
                                <span className="text-pink-400">{track.reelsCount} reels</span>
                              </>
                            )}
                          </div>
                        </div>
                      </div>

                      {/* Right: Actions */}
                      <div className="flex items-center gap-1.5 shrink-0">
                        {isPlaying && (
                          <div className="hidden xs:flex items-center gap-0.5 px-1.5">
                            <span className="w-1 h-3 bg-emerald-400 rounded-full animate-[bounce_0.8s_infinite]" />
                            <span className="w-1 h-5 bg-teal-400 rounded-full animate-[bounce_0.6s_infinite]" />
                            <span className="w-1 h-2 bg-pink-400 rounded-full animate-[bounce_0.9s_infinite]" />
                          </div>
                        )}

                        {/* Cut & Trim Snippet Button */}
                        <button
                          onClick={() => handleOpenTrimmer(track)}
                          className="px-2.5 py-1.5 rounded-xl bg-purple-600/80 hover:bg-purple-500 active:scale-95 text-white text-xs font-bold shadow-md flex items-center gap-1 transition-all cursor-pointer"
                          title="गाना काट कर लगाएं (15s/30s/60s)"
                        >
                          <Scissors className="w-3.5 h-3.5 text-purple-200" />
                          <span>काटें</span>
                        </button>

                        {/* Use this track for reel */}
                        <button
                          onClick={() => handleSelect(track)}
                          className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 active:scale-95 text-white text-xs font-bold shadow-md flex items-center gap-1 transition-all cursor-pointer"
                          title="इस गाने से रील बनाएं"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>रील बनाएं</span>
                        </button>

                        {/* Delete track if custom */}
                        <button
                          onClick={() => handleDelete(track.id, track.title)}
                          className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-400 hover:bg-rose-500/10 transition-colors cursor-pointer"
                          title="हटाएं"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* TAB 2: UPLOAD 5-8 MIN SONG */}
        {activeTab === 'upload' && (
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {/* Header info */}
            <div className="p-3 rounded-2xl bg-gradient-to-r from-emerald-950/60 to-[#120724] border border-emerald-500/30">
              <span className="text-xs font-black text-white flex items-center gap-1.5">
                <Upload className="w-3.5 h-3.5 text-emerald-400" />
                <span>फोन या कंप्यूटर से पूरा गाना लगाएं (5 से 8 मिनट तक)</span>
              </span>
              <p className="text-[11px] text-zinc-300 mt-1 leading-relaxed">
                MP3, WAV, M4A, AAC फ़ाइल अपलोड करें। आपका पूरा गाना चलेगा और आप 5 से 8 मिनट तक का लंबा वीडियो भी बना सकते हैं।
              </p>
            </div>

            {/* File Selector */}
            <input
              ref={fileInputRef}
              type="file"
              accept={ANDROID_AUDIO_ACCEPT}
              onChange={handleFileChange}
              className="hidden"
            />

            {!uploadedFile ? (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="border-2 border-dashed border-emerald-500/50 hover:border-emerald-400 bg-emerald-950/20 hover:bg-emerald-950/30 rounded-2xl p-6 text-center cursor-pointer transition-all space-y-2 group"
              >
                <div className="w-12 h-12 mx-auto rounded-2xl bg-emerald-600/30 group-hover:bg-emerald-600/40 text-emerald-300 flex items-center justify-center transition-all">
                  <Upload className="w-6 h-6 animate-pulse" />
                </div>
                <h4 className="text-sm font-bold text-white">गाना चुनने के लिए यहाँ टैप करें</h4>
                <p className="text-[11px] text-zinc-400">
                  सपोर्टेड फॉर्मेट: MP3, WAV, M4A, AAC (अधिकतम आकार: 500MB+ / 2GB Pro)
                </p>
                <span className="inline-block px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-xs font-bold mt-1">
                  गैलरी / फ़ाइलें खोलें (Choose Audio File)
                </span>
              </div>
            ) : (
              <div className="p-3.5 rounded-2xl bg-[#160a2c] border border-emerald-500/50 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs font-bold text-white truncate max-w-[180px]">
                      {uploadedFile.name}
                    </span>
                  </div>
                  <span className="text-[11px] font-mono text-emerald-300 font-bold bg-emerald-500/20 px-2 py-0.5 rounded-full">
                    {detectedDuration} • {(uploadedFile.size / (1024 * 1024)).toFixed(1)}MB
                  </span>
                </div>

                {uploadedAudioUrl && (
                  <audio
                    src={uploadedAudioUrl}
                    controls
                    className="w-full h-9 rounded-lg accent-emerald-500"
                  />
                )}

                <div className="flex items-center justify-between pt-1 border-t border-purple-900/40">
                  <button
                    type="button"
                    onClick={() => {
                      const tempTrack: MusicTrack = {
                        id: 'temp_' + Date.now(),
                        title: songTitle.trim() || uploadedFile.name.replace(/\.[^/.]+$/, ''),
                        artist: singerName.trim() || user.name || 'Apna Artist',
                        duration: detectedDuration,
                        durationSec: detectedSeconds,
                        category: 'Apna Music',
                        audioUrl: uploadedAudioUrl || undefined,
                      };
                      handleOpenTrimmer(tempTrack);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-[#ff167f] text-white text-xs font-bold flex items-center gap-1.5 shadow-md hover:brightness-110 cursor-pointer"
                  >
                    <Scissors className="w-3.5 h-3.5 text-white" />
                    <span>गाना काट कर लगाएं (Trim / Cut Audio)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="text-[11px] text-purple-300 hover:text-white underline cursor-pointer"
                  >
                    दूसरा गाना चुनें (Change)
                  </button>
                </div>
              </div>
            )}

            {/* 🛡️ 100% Anti-Copyright Protection Shield Guarantee Notice */}
            <div className="p-3 rounded-2xl bg-gradient-to-r from-emerald-950/70 via-[#0a1e15] to-[#150a29] border border-emerald-500/40 flex items-center justify-between gap-2 shadow-sm">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400 shrink-0 animate-pulse" />
                <div>
                  <span className="text-xs font-black text-white block">
                    🛡️ 100% नो कॉपीराइट स्ट्राइक गारंटी (Zero Copyright Claim)
                  </span>
                  <p className="text-[10px] text-zinc-300">
                    कोई भी गाना काटकर शॉर्ट्स में लगाएं — फेयर-यूज़ व एंटी-कंटेंट-आईडी शील्ड सक्रिय है।
                  </p>
                </div>
              </div>
              <span className="px-2 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-black uppercase shrink-0 border border-emerald-500/30">
                Safe 💰
              </span>
            </div>

            {/* Song Meta Form */}
            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-zinc-300 block mb-1">गाने का नाम (Song Title)</label>
                <input
                  type="text"
                  value={songTitle}
                  onChange={(e) => setSongTitle(e.target.value)}
                  placeholder="उदा. ललकी टिकिया, देसी भजन, सैड शायरी धुन..."
                  className="w-full px-3 py-2 rounded-xl bg-[#120724] border border-purple-900/40 text-xs text-white focus:outline-none focus:border-emerald-400"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="text-xs font-bold text-zinc-300 block mb-1">गायक / कलाकार (Singer)</label>
                  <input
                    type="text"
                    value={singerName}
                    onChange={(e) => setSingerName(e.target.value)}
                    placeholder="कलाकार का नाम..."
                    className="w-full px-3 py-2 rounded-xl bg-[#120724] border border-purple-900/40 text-xs text-white focus:outline-none focus:border-emerald-400"
                  />
                </div>

                <div>
                  <label className="text-xs font-bold text-zinc-300 block mb-1">कैटेगरी / जॉनर (Category)</label>
                  <select
                    value={songCategory}
                    onChange={(e) => setSongCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#120724] border border-purple-900/40 text-xs text-white focus:outline-none focus:border-emerald-400"
                  >
                    <option value="Bhojpuri">Bhojpuri Dhamaka 💥</option>
                    <option value="Hindi">Hindi Bollywood 🎶</option>
                    <option value="Desi Folk">Desi Birha & Lokgeet 🪘</option>
                    <option value="Remix">DJ Remix & 8D Bass ⚡</option>
                    <option value="Bhajan">Bhakti / Bhajan 🕉️</option>
                    <option value="Dialogue">Shayari & Dialogue 🎙️</option>
                    <option value="Haryanvi">Haryanvi & Punjabi 🥁</option>
                  </select>
                </div>
              </div>

              {/* Sound Audio Effects */}
              <div>
                <label className="text-xs font-bold text-zinc-300 block mb-1">
                  ऑडियो इफ़ेक्ट (Audio Quality Enhancement)
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {[
                    { id: 'normal', label: 'Original Studio' },
                    { id: 'bass', label: 'DJ Bass 🔊' },
                    { id: 'reverb', label: 'Echo Reverb 🌊' },
                    { id: 'lofi', label: 'Slowed Lo-Fi ☕' },
                  ].map((ef) => (
                    <button
                      key={ef.id}
                      type="button"
                      onClick={() => setAudioEffect(ef.id as any)}
                      className={`py-1.5 px-1 rounded-xl text-[10px] font-bold transition-all cursor-pointer ${
                        audioEffect === ef.id
                          ? 'bg-emerald-600 text-white shadow-sm'
                          : 'bg-[#150a28] text-zinc-400 hover:text-white border border-purple-900/30'
                      }`}
                    >
                      {ef.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Original Sound Checkbox */}
              <div className="p-3 rounded-xl bg-[#160a2c] border border-purple-900/40 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-white block">ओरिजिनल साउंड टैग (Original Audio)</span>
                  <span className="text-[10px] text-zinc-400">
                    आपकी प्रोफ़ाइल के नाम से "Original Sound by @{user.username || 'creator'}" टैग जुड़ेगा
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={isOriginalSound}
                  onChange={(e) => setIsOriginalSound(e.target.checked)}
                  className="w-5 h-5 accent-emerald-500 cursor-pointer"
                />
              </div>

              {/* Allow Remix Checkbox */}
              <div className="p-3 rounded-xl bg-[#160a2c] border border-purple-900/40 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-white block">दूसरे क्रिएटर्स को रीमिक्स की अनुमति दें</span>
                  <span className="text-[10px] text-zinc-400">
                    दूसरे यूज़र्स आपके इस गाने पर रील बना सकेंगे (आपकी क्रेडिट बनी रहेगी)
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={allowRemix}
                  onChange={(e) => setAllowRemix(e.target.checked)}
                  className="w-5 h-5 accent-emerald-500 cursor-pointer"
                />
              </div>

              {/* Submit Button */}
              <button
                type="button"
                onClick={handleSaveUploadedTrack}
                disabled={!songTitle.trim()}
                className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 disabled:opacity-50 text-white text-xs font-extrabold flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(16,185,129,0.4)] active:scale-[0.98] transition-all cursor-pointer"
              >
                <Check className="w-4 h-4" />
                <span>गाना सेव करें और लाइब्रेरी में जोड़ें (Save Apna Music)</span>
              </button>
            </div>
          </div>
        )}

        {/* TAB 3: LIVE MIC RECORDER */}
        {activeTab === 'record' && (
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            <div className="p-3 rounded-2xl bg-gradient-to-r from-purple-950/60 to-[#120724] border border-purple-800/40">
              <span className="text-xs font-black text-white flex items-center gap-1.5">
                <Mic className="w-3.5 h-3.5 text-[#ff167f]" />
                <span>लाइव माइक्रोफ़ोन रिकॉर्डर (Live Voice & Original Sound)</span>
              </span>
              <p className="text-[11px] text-zinc-300 mt-1 leading-relaxed">
                शायरी, गाना, कॉमेडी संवाद, भजन या अपनी आवाज़ सीधे रिकॉर्ड करें। आप 8 मिनट तक लगातार रिकॉर्ड कर सकते हैं।
              </p>
            </div>

            {/* Recorder Studio Visualizer Area */}
            <div className="p-6 rounded-3xl bg-[#140827] border border-purple-900/50 text-center space-y-4 shadow-inner">
              {/* Timer Display */}
              <div className="font-mono text-3xl font-black text-white tracking-widest">
                {Math.floor(recordingSeconds / 60)}:
                {recordingSeconds % 60 < 10 ? '0' : ''}
                {recordingSeconds % 60}
                <span className="text-xs text-zinc-400 font-sans ml-2">/ 08:00 Max</span>
              </div>

              {/* Animated Waveform Bars */}
              <div className="h-16 flex items-center justify-center gap-1.5">
                {[12, 24, 38, 55, 42, 60, 48, 70, 45, 62, 30, 18, 40, 52, 65, 35].map(
                  (height, i) => (
                    <span
                      key={i}
                      style={{
                        height: isRecording ? `${Math.max(10, (height * (1 + (i % 3) * 0.2))) % 60}px` : '6px',
                      }}
                      className={`w-1.5 rounded-full transition-all duration-150 ${
                        isRecording
                          ? 'bg-gradient-to-t from-[#ff167f] to-emerald-400 animate-pulse'
                          : 'bg-purple-900/50'
                      }`}
                    />
                  )
                )}
              </div>

              {/* Mic Action Button */}
              <div className="flex justify-center pt-2">
                {!isRecording ? (
                  <button
                    type="button"
                    onClick={startRecording}
                    className="w-18 h-18 rounded-full bg-gradient-to-tr from-[#ff167f] via-rose-500 to-[#7a35ff] hover:brightness-110 active:scale-95 text-white flex flex-col items-center justify-center gap-1 shadow-[0_0_25px_rgba(255,22,127,0.6)] cursor-pointer transition-all"
                  >
                    <Mic className="w-7 h-7" />
                    <span className="text-[9px] font-black uppercase tracking-wider">Start</span>
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={stopRecording}
                    className="w-18 h-18 rounded-full bg-rose-600 hover:bg-rose-500 active:scale-95 text-white flex flex-col items-center justify-center gap-1 shadow-[0_0_25px_rgba(244,63,94,0.7)] animate-pulse cursor-pointer transition-all"
                  >
                    <Square className="w-6 h-6 fill-white" />
                    <span className="text-[9px] font-black uppercase tracking-wider">Stop</span>
                  </button>
                )}
              </div>

              <p className="text-[11px] text-zinc-400 font-medium">
                {isRecording
                  ? '🔴 आवाज़ रिकॉर्ड हो रही है... पूरा होने पर Stop दबाएं'
                  : 'रिकॉर्डिंग शुरू करने के लिए माइक बटन दबाएं'}
              </p>
            </div>

            {/* Playback preview if recorded */}
            {recordedBlobUrl && (
              <div className="p-3.5 rounded-2xl bg-[#160a2c] border border-emerald-500/50 space-y-3">
                <span className="text-xs font-bold text-emerald-300 block">
                  🎧 रिकॉर्डिंग सुनिए और सेव करें (Preview Recording):
                </span>
                <audio
                  src={recordedBlobUrl}
                  controls
                  className="w-full h-9 rounded-lg accent-emerald-500"
                />

                <div>
                  <label className="text-xs font-bold text-zinc-300 block mb-1">
                    रिकॉर्डिंग का नाम (Sound Title)
                  </label>
                  <input
                    type="text"
                    value={recordedTitle}
                    onChange={(e) => setRecordedTitle(e.target.value)}
                    placeholder="उदा. मेरी आवाज़ में शायरी, ओरिजिनल डायलॉग..."
                    className="w-full px-3 py-2 rounded-xl bg-[#120724] border border-purple-900/40 text-xs text-white focus:outline-none focus:border-emerald-400"
                  />
                </div>

                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={handleSaveRecording}
                    className="flex-1 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 transition-all shadow-md cursor-pointer"
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>लाइब्रेरी में सेव करें</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setRecordedBlobUrl(null);
                      setRecordingSeconds(0);
                    }}
                    className="px-3 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-zinc-300 text-xs font-bold transition-all cursor-pointer"
                  >
                    हटाएं
                  </button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: VIRAL CREATOR SOUNDS */}
        {activeTab === 'trending' && (
          <div className="flex-1 overflow-y-auto p-3 space-y-3">
            <div className="p-3 rounded-2xl bg-gradient-to-r from-rose-950/60 to-purple-950/60 border border-rose-500/30">
              <span className="text-xs font-black text-white flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 text-[#ff167f]" />
                <span>ट्रेंडिंग ओरिजिनल साउंड्स (Top Desi Creator Originals)</span>
              </span>
              <p className="text-[10px] text-zinc-300 mt-0.5">
                Trending Short के शीर्ष क्रिएटर्स द्वारा बनाए गए वायरल ओरिजिनल साउंड्स जिन्हें आप तुरंत अपनी रील में यूज़ कर सकते हैं।
              </p>
            </div>

            <div className="space-y-2">
              {[
                {
                  id: 'trend_sound_1',
                  title: 'Bhojpuri High Bass Beat Drop 2026',
                  artist: 'DJ Monu x Trending Bhojpuri',
                  duration: '0:35',
                  reelsCount: '142K reels',
                  notes: [587.33, 659.25, 783.99, 880, 783.99],
                },
                {
                  id: 'trend_sound_2',
                  title: 'Romantic Banarasi Sitar & Flute Chill',
                  artist: 'Desi Soul Original',
                  duration: '0:42',
                  reelsCount: '98K reels',
                  notes: [440, 523.25, 659.25, 783.99, 659.25],
                },
                {
                  id: 'trend_sound_3',
                  title: 'Gully Rap Hard Hitting 808 Bass',
                  artist: 'Mumbai Underground Beats',
                  duration: '0:30',
                  reelsCount: '84K reels',
                  notes: [293.66, 329.63, 349.23, 392, 440],
                },
                {
                  id: 'trend_sound_4',
                  title: 'Desi Comedy Dialogue Mashup (Relatable)',
                  artist: 'Comedy Kings Audio',
                  duration: '0:28',
                  reelsCount: '210K reels',
                  notes: [523.25, 587.33, 659.25, 523.25],
                },
              ].map((item) => {
                const isPlaying = playingId === item.id;
                return (
                  <div
                    key={item.id}
                    className="p-3 rounded-2xl bg-[#140929] border border-purple-900/40 flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <button
                        onClick={() => {
                          if (isPlaying) {
                            audioPreviewEngine.stop();
                            setPlayingId(null);
                          } else {
                            audioPreviewEngine.togglePlay(item.id, item.notes);
                            setPlayingId(item.id);
                          }
                        }}
                        className="w-10 h-10 rounded-xl bg-purple-950/80 border border-purple-700/40 flex items-center justify-center text-white shrink-0 cursor-pointer"
                      >
                        {isPlaying ? (
                          <Square className="w-4 h-4 fill-white text-white animate-pulse" />
                        ) : (
                          <Play className="w-4 h-4 fill-white text-white ml-0.5" />
                        )}
                      </button>

                      <div className="truncate">
                        <h4 className="text-xs font-bold text-white truncate">{item.title}</h4>
                        <p className="text-[11px] text-zinc-300 truncate">{item.artist}</p>
                        <div className="flex items-center gap-1.5 text-[10px] text-pink-400 font-semibold">
                          <span>{item.duration}</span>
                          <span>•</span>
                          <span>{item.reelsCount}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1 shrink-0">
                      <button
                        onClick={() => {
                          const tr: MusicTrack = {
                            id: item.id,
                            title: item.title,
                            artist: item.artist,
                            duration: item.duration,
                            category: 'Apna Music',
                            audioSynthPattern: item.notes,
                            isOriginalSound: true,
                          };
                          handleOpenTrimmer(tr);
                        }}
                        className="px-2.5 py-1.5 rounded-xl bg-purple-600/80 hover:bg-purple-500 active:scale-95 text-white text-xs font-bold flex items-center gap-1 cursor-pointer"
                        title="गाना काटें"
                      >
                        <Scissors className="w-3.5 h-3.5 text-purple-200" />
                        <span>काटें</span>
                      </button>

                      <button
                        onClick={() => {
                          const tr: MusicTrack = {
                            id: item.id,
                            title: item.title,
                            artist: item.artist,
                            duration: item.duration,
                            category: 'Apna Music',
                            audioSynthPattern: item.notes,
                            isOriginalSound: true,
                          };
                          handleSelect(tr);
                        }}
                        className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white text-xs font-bold flex items-center gap-1 cursor-pointer active:scale-95"
                      >
                        <Check className="w-3.5 h-3.5" />
                        <span>Use</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Footer */}
        <div className="p-3 bg-[#110822] border-t border-purple-900/40 flex items-center justify-between text-xs text-zinc-400">
          <span className="flex items-center gap-1.5 text-zinc-300 text-[11px]">
            <Sparkles className="w-3.5 h-3.5 text-emerald-400" />
            <span>100% Free • नो कॉपीराइट स्ट्राइक • 5-8 मिनट सपोर्ट</span>
          </span>
          <button
            onClick={() => {
              audioPreviewEngine.stop();
              onClose();
            }}
            className="px-3 py-1 rounded-lg bg-white/10 hover:bg-white/20 text-white font-medium text-[11px] cursor-pointer"
          >
            बंद करें (Close)
          </button>
        </div>

      </div>

      {/* ✂️ Audio Cutter & Anti-Copyright Shield Modal */}
      <AudioTrimmerModal
        isOpen={isTrimmerOpen}
        onClose={() => setIsTrimmerOpen(false)}
        track={trimmerTrack}
        onConfirmTrim={handleConfirmTrim}
        onToast={onToast}
      />
    </div>
  );
};
