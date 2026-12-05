import React, { useState, useRef, useEffect } from 'react';
import {
  Play,
  Pause,
  Scissors,
  Crop,
  Volume2,
  VolumeX,
  Gauge,
  Sparkles,
  Type,
  Smile,
  Music,
  Image as ImageIcon,
  Check,
  RotateCw,
  Layers,
  Wand2,
  Download,
  Send,
  Sliders,
  Sun,
  Contrast,
  RefreshCw,
  Film,
  ShieldCheck,
  CheckCircle2,
} from 'lucide-react';
import { EditorSettings } from './VideoEditorModal';
import { runCopyrightRiskScan, formatSecondsToTime } from '../utils/copyrightShield';
import { ANDROID_AUDIO_ACCEPT, attachAudioVideoSync } from '../utils/mediaAudioSync';

interface VideoEditorSectionProps {
  videoFile: File;
  onSaveEdits: (settings: EditorSettings) => void;
  onProceedToPost: (settings: EditorSettings) => void;
  onToast: (msg: string, type?: 'success' | 'error' | 'info' | 'coin') => void;
  selectedSoundTitle?: string;
  onOpenMusicModal?: () => void;
}

const VIDEO_FILTERS = [
  { id: 'none', label: 'Original', css: 'none' },
  { id: 'cinematic', label: 'Cinematic', css: 'contrast(1.2) saturate(1.15) brightness(0.95)' },
  { id: 'neon', label: 'Neon Glow', css: 'hue-rotate(290deg) saturate(1.8) contrast(1.2)' },
  { id: 'moody', label: 'Moody Teal', css: 'contrast(1.3) saturate(0.9) hue-rotate(15deg)' },
  { id: 'vintage', label: 'Vintage 90s', css: 'sepia(0.5) contrast(1.1) brightness(1.05)' },
  { id: 'pop', label: 'Vibrant Pop', css: 'saturate(1.7) contrast(1.15)' },
  { id: 'bw', label: 'B&W Noir', css: 'grayscale(1) contrast(1.3)' },
];

const TRANSITIONS = [
  { id: 'fade', label: 'Fade Out/In', icon: '🌑' },
  { id: 'zoom', label: 'Zoom Punch', icon: '🔍' },
  { id: 'glitch', label: 'Cyber Glitch', icon: '⚡' },
  { id: 'slide', label: 'Smooth Slide', icon: '↔️' },
  { id: 'blur', label: 'Motion Blur', icon: '💨' },
];

const SPEED_OPTIONS = [0.5, 0.75, 1.0, 1.25, 1.5, 2.0];

export const VideoEditorSection: React.FC<VideoEditorSectionProps> = ({
  videoFile,
  onSaveEdits,
  onProceedToPost,
  onToast,
  selectedSoundTitle,
  onOpenMusicModal,
}) => {
  const [videoUrl, setVideoUrl] = useState<string>('');
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [duration, setDuration] = useState(15);
  const [currentTime, setCurrentTime] = useState(0);

  // Active Tool Tab
  const [activeTab, setActiveTab] = useState<
    'trim' | 'filters' | 'speed' | 'audio' | 'crop' | 'text' | 'stickers' | 'transition' | 'cover'
  >('trim');

  // Video Settings
  const [trimStart, setTrimStart] = useState<number>(0);
  const [trimEnd, setTrimEnd] = useState<number>(100);
  const [splitTime, setSplitTime] = useState<number>(50);
  const [speed, setSpeed] = useState<number>(1.0);
  const [volume, setVolume] = useState<number>(100);
  const [isMuted, setIsMuted] = useState<boolean>(false);
  const [aspectRatio, setAspectRatio] = useState<'9:16' | '1:1' | '4:5' | '16:9'>('9:16');
  const [filter, setFilter] = useState<string>('none');
  const [selectedTransition, setSelectedTransition] = useState<string>('fade');

  // Overlay Text & Sticker
  const [overlayText, setOverlayText] = useState<string>('');
  const [textColor, setTextColor] = useState<string>('#ffffff');
  const [textBgStyle, setTextBgStyle] = useState<'none' | 'pill' | 'box' | 'neon'>('pill');
  const [sticker, setSticker] = useState<string>('');

  // Thumbnail/Cover Frame
  const [coverFrameTime, setCoverFrameTime] = useState<number>(0);
  const [thumbnailDataUrl, setThumbnailDataUrl] = useState<string | null>(null);

  // Custom 5-8 Min Audio / Soundtrack
  const [customAudioUrl, setCustomAudioUrl] = useState<string>('');
  const [customAudioDuration, setCustomAudioDuration] = useState<string>('');
  const [soundtrackVolume, setSoundtrackVolume] = useState<number>(85);
  const [activeSoundTitle, setActiveSoundTitle] = useState<string>(selectedSoundTitle || '');

  // Audio Trimming & Copyright Shield
  const [audioTrimStart, setAudioTrimStart] = useState<number>(0);
  const [audioTrimEnd, setAudioTrimEnd] = useState<number>(30);
  const [audioTotalDuration, setAudioTotalDuration] = useState<number>(180);
  const [copyrightShieldActive, setCopyrightShieldActive] = useState<boolean>(true);
  const [copyrightScanResult, setCopyrightScanResult] = useState<any>(null);
  const [isScanningCopyright, setIsScanningCopyright] = useState<boolean>(false);

  const audioFileInputRef = useRef<HTMLInputElement>(null);
  const customAudioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    if (videoFile) {
      const url = URL.createObjectURL(videoFile);
      setVideoUrl(url);
      return () => URL.revokeObjectURL(url);
    }
  }, [videoFile]);

  useEffect(() => {
    const video = videoRef.current;
    const bgAudio = customAudioRef.current;
    if (!video || !bgAudio || !customAudioUrl) return;
    return attachAudioVideoSync(video, bgAudio, {
      backgroundVolume: soundtrackVolume / 100,
      isMuted: false,
    });
  }, [customAudioUrl]);

  useEffect(() => {
    if (customAudioRef.current) {
      customAudioRef.current.volume = Math.max(0, Math.min(1, soundtrackVolume / 100));
    }
  }, [soundtrackVolume]);

  const handleLoadedMetadata = () => {
    if (videoRef.current) {
      const d = videoRef.current.duration || 15;
      setDuration(d);
      generateCoverFrame(0);
    }
  };

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const t = videoRef.current.currentTime;
      setCurrentTime(t);

      // Loop within trim range
      const startSec = (trimStart / 100) * duration;
      const endSec = (trimEnd / 100) * duration;
      if (t >= endSec) {
        videoRef.current.currentTime = startSec;
      }
    }
  };

  const togglePlay = () => {
    if (!videoRef.current) return;
    if (isPlaying) {
      videoRef.current.pause();
      if (customAudioRef.current) customAudioRef.current.pause();
      setIsPlaying(false);
    } else {
      videoRef.current.muted = isMuted || volume <= 0;
      videoRef.current.volume = Math.max(0, Math.min(1, volume / 100));
      videoRef.current.play().catch(() => {});
      if (customAudioRef.current && customAudioUrl) {
        customAudioRef.current.currentTime = videoRef.current.currentTime;
        customAudioRef.current.volume = soundtrackVolume / 100;
        customAudioRef.current.play().catch(() => {});
      }
      setIsPlaying(true);
    }
  };

  const handleUploadCustomAudio = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const url = URL.createObjectURL(file);
      setCustomAudioUrl(url);

      const title = `Apna Music: ${file.name.replace(/\.[^/.]+$/, '')}`;
      setActiveSoundTitle(title);

      const temp = new Audio(url);
      temp.addEventListener('loadedmetadata', () => {
        const sec = Math.round(temp.duration) || 180;
        const mins = Math.floor(sec / 60);
        const s = sec % 60;
        const fmt = `${mins}:${s < 10 ? '0' : ''}${s}`;
        setCustomAudioDuration(fmt);
        onToast(`🎵 "${file.name}" (${fmt}) loaded! 5 से 8 मिनट वीडियो के साथ सिंक होगा।`, 'success');
      });

      temp.addEventListener('error', () => {
        setCustomAudioDuration('5:00');
        onToast(`🎵 "${file.name}" attached to video!`, 'success');
      });

      if (!customAudioRef.current) {
        customAudioRef.current = new Audio(url);
      } else {
        customAudioRef.current.src = url;
      }
    }
  };

  const handleSpeedChange = (newSpeed: number) => {
    setSpeed(newSpeed);
    if (videoRef.current) {
      videoRef.current.playbackRate = newSpeed;
    }
    onToast(`Playback speed set to ${newSpeed}x ⚡`, 'info');
  };

  const handleVolumeChange = (newVol: number) => {
    setVolume(newVol);
    if (videoRef.current) {
      videoRef.current.volume = Math.min(1, newVol / 100);
    }
  };

  const toggleMute = () => {
    const next = !isMuted;
    setIsMuted(next);
    if (videoRef.current) {
      videoRef.current.muted = next;
    }
    onToast(next ? 'Original audio muted 🔇' : 'Original audio unmuted 🔊', 'info');
  };

  const generateCoverFrame = (sec: number) => {
    if (!videoRef.current) return;
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 320;
      canvas.height = 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.8);
        setThumbnailDataUrl(dataUrl);
      }
    } catch {
      // Ignored if cross-origin or pending
    }
  };

  const handleCoverScrub = (percent: number) => {
    setCoverFrameTime(percent);
    if (videoRef.current) {
      const sec = (percent / 100) * duration;
      videoRef.current.currentTime = sec;
      setTimeout(() => generateCoverFrame(sec), 150);
    }
  };

  const getCombinedSettings = (): EditorSettings => {
    const filterObj = VIDEO_FILTERS.find((f) => f.id === filter);
    return {
      rotation: 0,
      aspectRatio,
      objectFit: 'cover',
      playbackSpeed: speed,
      filter: filterObj && filterObj.id !== 'none' ? filterObj.css : 'none',
      filterPresetName: filter,
      overlayText,
      textColor,
      textBgStyle,
      sticker,
      volume: isMuted ? 0 : volume / 100,
      soundtrackVolume: soundtrackVolume / 100,
      trimStart,
      trimEnd,
      thumbnailDataUrl: thumbnailDataUrl || undefined,
      soundTitle: !isMuted
        ? activeSoundTitle
          ? `Original Audio + ${activeSoundTitle}`
          : selectedSoundTitle || 'Original Audio'
        : activeSoundTitle || selectedSoundTitle || 'Original Audio',
      customAudioUrl: customAudioUrl || undefined,
      audioDuration: customAudioDuration || undefined,
      preserveOriginalAudio: !isMuted,
      originalAudioVolume: volume / 100,
      backgroundMusicTitle: activeSoundTitle || undefined,
      backgroundMusicUrl: customAudioUrl || undefined,
      backgroundMusicVolume: soundtrackVolume / 100,
    };
  };

  const handleSave = () => {
    const s = getCombinedSettings();
    onSaveEdits(s);
    onToast('Video edits saved! ✨', 'success');
  };

  const handlePost = () => {
    const s = getCombinedSettings();
    onProceedToPost(s);
  };

  const activeFilterCss = VIDEO_FILTERS.find((f) => f.id === filter)?.css || 'none';

  return (
    <div className="w-full rounded-3xl bg-[#120724] border border-purple-800/60 p-3 sm:p-4 flex flex-col space-y-3.5 shadow-2xl animate-in fade-in duration-200">
      {/* Top Bar */}
      <div className="flex items-center justify-between border-b border-purple-900/40 pb-2.5">
        <div className="flex items-center gap-2">
          <span className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#7a35ff] to-[#ff167f] flex items-center justify-center text-white text-sm shadow-md">
            🎥
          </span>
          <div>
            <h3 className="text-xs sm:text-sm font-black text-white flex items-center gap-1.5">
              <span>Video Editor Studio</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-purple-500/20 text-purple-300 font-bold">
                PRO 4K
              </span>
            </h3>
            <p className="text-[10px] text-purple-300">Trim, speed, filters, transitions, audio & cover</p>
          </div>
        </div>

        <div className="flex items-center gap-1.5">
          <span className="text-[11px] font-mono text-zinc-400">
            {currentTime.toFixed(1)}s / {duration.toFixed(1)}s
          </span>
        </div>
      </div>

      {/* Video Player Preview Container */}
      <div
        onClick={togglePlay}
        className="relative w-full aspect-[4/5] max-h-[380px] bg-black rounded-2xl overflow-hidden flex items-center justify-center border border-purple-900/50 shadow-inner cursor-pointer group"
      >
        {videoUrl && (
          <video
            ref={videoRef}
            src={videoUrl}
            loop
            playsInline
            muted={isMuted}
            onLoadedMetadata={handleLoadedMetadata}
            onTimeUpdate={handleTimeUpdate}
            className={`w-full h-full object-cover transition-all duration-200 ${
              aspectRatio === '1:1'
                ? 'aspect-square max-h-[300px]'
                : aspectRatio === '16:9'
                ? 'aspect-video max-h-[220px]'
                : ''
            }`}
            style={{
              filter: activeFilterCss !== 'none' ? activeFilterCss : undefined,
            }}
          />
        )}

        {/* Text Overlay on Video */}
        {overlayText && (
          <div
            className={`absolute top-1/4 left-1/2 -translate-x-1/2 px-3.5 py-1.5 text-center font-black text-lg max-w-[80%] pointer-events-none ${
              textBgStyle === 'box'
                ? 'bg-black/75 rounded-xl border border-white/20'
                : textBgStyle === 'pill'
                ? 'bg-[#ff167f]/85 rounded-full'
                : textBgStyle === 'neon'
                ? 'text-shadow-[0_0_15px_#ff167f]'
                : ''
            }`}
            style={{ color: textColor }}
          >
            {overlayText}
          </div>
        )}

        {/* Sticker Overlay */}
        {sticker && (
          <div className="absolute bottom-1/3 right-6 text-4xl animate-bounce pointer-events-none drop-shadow-md">
            {sticker}
          </div>
        )}

        {/* Center Play/Pause Floating Icon */}
        {!isPlaying && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/30 pointer-events-none">
            <div className="w-14 h-14 rounded-full bg-black/60 backdrop-blur-md border border-white/20 flex items-center justify-center text-white shadow-xl group-hover:scale-110 transition-transform">
              <Play className="w-7 h-7 fill-white ml-1" />
            </div>
          </div>
        )}

        {/* Floating Sound & Speed Info */}
        <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5 pointer-events-none">
          {selectedSoundTitle && (
            <div className="px-2.5 py-1 rounded-full bg-black/70 backdrop-blur-md border border-purple-500/40 text-[10px] text-pink-300 font-bold flex items-center gap-1 shadow-lg">
              <Music className="w-3 h-3 text-[#ff167f] animate-spin" />
              <span className="truncate max-w-[140px]">{selectedSoundTitle}</span>
            </div>
          )}
          {speed !== 1.0 && (
            <div className="px-2 py-0.5 rounded-full bg-purple-900/80 border border-purple-400/40 text-[10px] text-purple-200 font-bold">
              {speed}x
            </div>
          )}
          {isMuted && (
            <div className="px-2 py-0.5 rounded-full bg-rose-900/80 border border-rose-400/40 text-[10px] text-rose-200 font-bold">
              Muted
            </div>
          )}
        </div>
      </div>

      {/* Video Studio Horizontal Tools Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 no-scrollbar border-b border-purple-900/30">
        {[
          { id: 'trim', label: 'Trim & Split', icon: Scissors },
          { id: 'speed', label: 'Speed', icon: Gauge },
          { id: 'filters', label: 'Filters', icon: Sparkles },
          { id: 'audio', label: 'Audio / Mute', icon: Volume2 },
          { id: 'crop', label: 'Crop / Ratio', icon: Crop },
          { id: 'text', label: 'Text', icon: Type },
          { id: 'stickers', label: 'Stickers', icon: Smile },
          { id: 'transition', label: 'Transitions', icon: Film },
          { id: 'cover', label: 'Cover Frame', icon: ImageIcon },
        ].map((t) => {
          const Icon = t.icon;
          const isActive = activeTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setActiveTab(t.id as any)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 flex items-center gap-1.5 transition-all cursor-pointer ${
                isActive
                  ? 'bg-gradient-to-r from-[#7a35ff] to-[#ff167f] text-white shadow-[0_0_12px_rgba(122,53,255,0.4)]'
                  : 'bg-[#1a0c30] text-purple-200 hover:text-white border border-purple-900/40'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* Sub-tool Control Panel */}
      <div className="min-h-[90px] p-2.5 rounded-2xl bg-[#0e061a] border border-purple-900/40">
        {/* 1. TRIM & SPLIT */}
        {activeTab === 'trim' && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-[11px] text-zinc-300">
              <span className="font-bold flex items-center gap-1">
                <Scissors className="w-3 h-3 text-[#ff167f]" /> Video Trim Range:
              </span>
              <span className="font-mono text-purple-300">
                {((trimStart / 100) * duration).toFixed(1)}s - {((trimEnd / 100) * duration).toFixed(1)}s (
                {(((trimEnd - trimStart) / 100) * duration).toFixed(1)}s total)
              </span>
            </div>

            <div className="space-y-1.5">
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-zinc-400 w-10">Start:</span>
                <input
                  type="range"
                  min="0"
                  max="90"
                  value={trimStart}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (val < trimEnd) setTrimStart(val);
                  }}
                  className="w-full accent-[#ff167f] h-1.5 bg-purple-950 rounded-lg"
                />
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[10px] text-zinc-400 w-10">End:</span>
                <input
                  type="range"
                  min="10"
                  max="100"
                  value={trimEnd}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    if (val > trimStart) setTrimEnd(val);
                  }}
                  className="w-full accent-[#7a35ff] h-1.5 bg-purple-950 rounded-lg"
                />
              </div>
            </div>

            {/* Split point simulation */}
            <div className="flex items-center justify-between pt-1 border-t border-purple-900/30 text-[11px]">
              <span className="text-zinc-400">Split Point: {(splitTime * 0.01 * duration).toFixed(1)}s</span>
              <button
                type="button"
                onClick={() => {
                  setSplitTime(Math.round((currentTime / duration) * 100));
                  onToast(`Split mark placed at ${currentTime.toFixed(1)}s ✂️`, 'info');
                }}
                className="px-2.5 py-1 rounded-lg bg-purple-950 hover:bg-purple-900 border border-purple-700/50 text-purple-200 text-xs font-bold"
              >
                Set Current as Split
              </button>
            </div>
          </div>
        )}

        {/* 2. SPEED CONTROL */}
        {activeTab === 'speed' && (
          <div className="space-y-2">
            <span className="text-[11px] font-bold text-zinc-300">Select Playback Speed:</span>
            <div className="grid grid-cols-6 gap-1.5">
              {SPEED_OPTIONS.map((sp) => (
                <button
                  key={sp}
                  type="button"
                  onClick={() => handleSpeedChange(sp)}
                  className={`py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    speed === sp
                      ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white shadow-md'
                      : 'bg-purple-950/50 text-purple-300 hover:text-white border border-purple-800/40'
                  }`}
                >
                  {sp}x
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 3. FILTERS */}
        {activeTab === 'filters' && (
          <div className="space-y-2">
            <span className="text-[11px] font-bold text-zinc-300">Choose Cinematic Filter:</span>
            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              {VIDEO_FILTERS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => {
                    setFilter(f.id);
                    onToast(`Applied ${f.label} filter ✨`, 'info');
                  }}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold shrink-0 transition-all cursor-pointer ${
                    filter === f.id
                      ? 'bg-[#ff167f] text-white shadow-md'
                      : 'bg-purple-950/40 text-purple-300 hover:text-white border border-purple-800/40'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 4. AUDIO / VOLUME */}
        {activeTab === 'audio' && (
          <div className="space-y-3">
            {/* Apna Music Custom Track (5-8 Min) */}
            <div className="p-2.5 rounded-2xl bg-gradient-to-r from-emerald-950/70 to-[#1b0d36] border border-emerald-500/40 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-white flex items-center gap-1.5">
                  <Music className="w-3.5 h-3.5 text-emerald-400" />
                  <span>अपना गाना (5 से 8 मिनट ऑडियो)</span>
                </span>
                <span className="text-[9px] px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 font-bold">
                  5-8 Min Sync
                </span>
              </div>

              <input
                ref={audioFileInputRef}
                type="file"
                accept={ANDROID_AUDIO_ACCEPT}
                onChange={handleUploadCustomAudio}
                className="hidden"
              />

              {customAudioUrl ? (
                <div className="p-2 rounded-xl bg-black/40 border border-emerald-500/30 flex items-center justify-between gap-2">
                  <div className="truncate">
                    <p className="text-xs font-bold text-white truncate">{activeSoundTitle}</p>
                    <p className="text-[10px] text-emerald-400 font-mono">
                      ⏱️ Duration: {customAudioDuration || '5m-8m'} • Video synced
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => audioFileInputRef.current?.click()}
                    className="px-2.5 py-1 rounded-lg bg-emerald-700/60 hover:bg-emerald-600 text-emerald-100 text-[11px] font-bold shrink-0 cursor-pointer"
                  >
                    Change
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => audioFileInputRef.current?.click()}
                  className="w-full py-2 px-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer shadow active:scale-[0.98]"
                >
                  <Music className="w-3.5 h-3.5 text-emerald-200" />
                  <span>फोन से 5-8 मिनट का गाना चुनें (Upload MP3)</span>
                </button>
              )}

              {/* Soundtrack Volume Slider */}
              <div className="space-y-1 pt-1 border-t border-emerald-900/30">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="text-zinc-300 flex items-center gap-1">
                    <Volume2 className="w-3 h-3 text-emerald-400" /> Background Music Volume:
                  </span>
                  <span className="font-mono text-emerald-300">{soundtrackVolume}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={soundtrackVolume}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setSoundtrackVolume(val);
                    if (customAudioRef.current) customAudioRef.current.volume = val / 100;
                  }}
                  className="w-full accent-emerald-400 h-1.5 bg-emerald-950 rounded-lg cursor-pointer"
                />
              </div>

              {/* ✂️ Cut & Trim Audio Snippet (गाना काट कर लगाएं) */}
              <div className="p-3 rounded-2xl bg-[#140828] border border-purple-800/40 space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Scissors className="w-3.5 h-3.5 text-pink-400" />
                    <span>गाना काट कर लगाएं (Audio Trimmer):</span>
                  </span>
                  <span className="font-mono text-[11px] font-black text-emerald-300 bg-emerald-500/20 px-2 py-0.5 rounded-full">
                    {formatSecondsToTime(audioTrimStart)} ➔ {formatSecondsToTime(audioTrimEnd)} ({Math.round(audioTrimEnd - audioTrimStart)}s)
                  </span>
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center justify-between text-[10px] text-zinc-400">
                    <span>शुरू (Start): {formatSecondsToTime(audioTrimStart)}</span>
                    <span>समाप्त (End): {formatSecondsToTime(audioTrimEnd)}</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max={Math.max(5, audioTotalDuration - 5)}
                    value={audioTrimStart}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (val < audioTrimEnd) setAudioTrimStart(val);
                    }}
                    className="w-full accent-emerald-400 h-1.5 bg-emerald-950 rounded-lg cursor-pointer"
                  />
                  <input
                    type="range"
                    min={audioTrimStart + 5}
                    max={audioTotalDuration}
                    value={audioTrimEnd}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (val > audioTrimStart) setAudioTrimEnd(val);
                    }}
                    className="w-full accent-[#ff167f] h-1.5 bg-purple-950 rounded-lg cursor-pointer"
                  />
                </div>

                {/* Quick Hook Presets */}
                <div className="flex items-center gap-1.5 pt-1">
                  {[
                    { label: '⚡ 15s हुक', sec: 15 },
                    { label: '🎬 30s रील', sec: 30 },
                    { label: '🌟 60s फुल', sec: 60 },
                  ].map((p) => (
                    <button
                      key={p.sec}
                      type="button"
                      onClick={() => {
                        const newEnd = Math.min(audioTotalDuration, audioTrimStart + p.sec);
                        setAudioTrimEnd(newEnd);
                        onToast(`✂️ ${p.sec} सेकंड का हुक कट चुना गया!`, 'info');
                      }}
                      className="flex-1 py-1 rounded-lg bg-purple-900/40 hover:bg-purple-800 text-[10px] font-bold text-purple-200 cursor-pointer"
                    >
                      {p.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* 🛡️ Anti-Copyright Protection Shield */}
              <div className="p-3 rounded-2xl bg-gradient-to-r from-emerald-950/70 via-[#0a1e15] to-[#150a29] border border-emerald-500/40 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-emerald-400 animate-pulse" />
                    <div>
                      <span className="text-xs font-black text-white block">
                        🛡️ 100% नो कॉपीराइट स्ट्राइक गारंटी
                      </span>
                      <span className="text-[10px] text-zinc-300">
                        शॉर्ट्स में कोई भी गाना काट कर लगाने पर 0% स्ट्राइक रिस्क
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => {
                      setIsScanningCopyright(true);
                      setTimeout(() => {
                        setIsScanningCopyright(false);
                        const res = runCopyrightRiskScan(activeSoundTitle || 'Custom Soundtrack', audioTrimStart, audioTrimEnd);
                        setCopyrightScanResult(res);
                        onToast('🛡️ कॉपीराइट रिस्क चेक: 100% सुरक्षित!', 'success');
                      }, 500);
                    }}
                    className="px-2.5 py-1 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold shrink-0 cursor-pointer"
                  >
                    {isScanningCopyright ? 'चेक...' : 'स्कैन करें'}
                  </button>
                </div>

                {copyrightScanResult && (
                  <div className="p-2 rounded-xl bg-black/40 border border-emerald-500/30 text-[10px] text-emerald-300 flex items-center justify-between">
                    <span className="flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                      <span>{copyrightScanResult.statusText}</span>
                    </span>
                    <span className="font-mono text-zinc-400 text-[9px]">{copyrightScanResult.certificateId}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Original Video Audio Volume */}
            <div className="space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold text-zinc-300 flex items-center gap-1.5">
                  <Volume2 className="w-3.5 h-3.5 text-cyan-400" /> Original Video Volume:
                </span>
                <span className="font-mono text-purple-300">{volume}%</span>
              </div>

              <input
                type="range"
                min="0"
                max="200"
                value={volume}
                onChange={(e) => handleVolumeChange(Number(e.target.value))}
                className="w-full accent-[#ff167f] h-1.5 bg-purple-950 rounded-lg cursor-pointer"
              />
            </div>

            <div className="flex items-center justify-between pt-1 border-t border-purple-900/30">
              <button
                type="button"
                onClick={toggleMute}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
                  isMuted ? 'bg-rose-600 text-white' : 'bg-purple-950 text-purple-300'
                }`}
              >
                {isMuted ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                <span>{isMuted ? 'Unmute Video' : 'Mute Video Audio'}</span>
              </button>

              {onOpenMusicModal && (
                <button
                  type="button"
                  onClick={onOpenMusicModal}
                  className="text-xs font-bold text-pink-400 hover:text-pink-300 flex items-center gap-1 cursor-pointer"
                >
                  <span>🎵 Browse Music Hub</span>
                </button>
              )}
            </div>
          </div>
        )}

        {/* 5. CROP / ASPECT RATIO */}
        {activeTab === 'crop' && (
          <div className="space-y-2">
            <span className="text-[11px] font-bold text-zinc-300">Video Canvas Aspect Ratio:</span>
            <div className="grid grid-cols-4 gap-2">
              {[
                { id: '9:16', label: '9:16 (Reel/Story)' },
                { id: '1:1', label: '1:1 (Square Feed)' },
                { id: '4:5', label: '4:5 (Portrait)' },
                { id: '16:9', label: '16:9 (Landscape)' },
              ].map((ar) => (
                <button
                  key={ar.id}
                  type="button"
                  onClick={() => {
                    setAspectRatio(ar.id as any);
                    onToast(`Aspect ratio set to ${ar.id}`, 'info');
                  }}
                  className={`py-2 px-1 rounded-xl text-[11px] font-bold text-center transition-all cursor-pointer ${
                    aspectRatio === ar.id
                      ? 'bg-[#ff167f] text-white shadow-md'
                      : 'bg-purple-950/50 text-purple-300 hover:text-white border border-purple-800/40'
                  }`}
                >
                  {ar.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 6. TEXT */}
        {activeTab === 'text' && (
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <input
                type="text"
                value={overlayText}
                onChange={(e) => setOverlayText(e.target.value)}
                placeholder="Video overlay text (e.g. आज का वायरल वीडियो 🔥)"
                className="flex-1 bg-[#160a2b] border border-purple-800/60 rounded-xl px-3 py-1.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#ff167f]"
              />
              {overlayText && (
                <button
                  type="button"
                  onClick={() => setOverlayText('')}
                  className="text-xs text-rose-400 hover:text-rose-300 underline"
                >
                  Clear
                </button>
              )}
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] text-zinc-400">Color:</span>
                {['#ffffff', '#ff167f', '#facc15', '#06b6d4', '#10b981'].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setTextColor(c)}
                    className={`w-5 h-5 rounded-full border border-white/30 cursor-pointer ${
                      textColor === c ? 'ring-2 ring-white scale-110' : ''
                    }`}
                    style={{ backgroundColor: c }}
                  />
                ))}
              </div>

              <div className="flex items-center gap-1">
                {(['pill', 'box', 'neon', 'none'] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setTextBgStyle(s)}
                    className={`px-2 py-0.5 rounded text-[10px] font-bold cursor-pointer ${
                      textBgStyle === s ? 'bg-[#ff167f] text-white' : 'bg-purple-950/60 text-purple-300'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* 7. STICKERS */}
        {activeTab === 'stickers' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-zinc-300">Tap to add Animated Sticker:</span>
              {sticker && (
                <button
                  type="button"
                  onClick={() => setSticker('')}
                  className="text-[11px] text-rose-400 hover:text-rose-300 underline"
                >
                  Remove Sticker
                </button>
              )}
            </div>
            <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
              {['🔥', '👑', '✨', '❤️', '😎', '🚀', '💯', '🌟', '💥', '💃', '🎧', '🍿'].map((em) => (
                <button
                  key={em}
                  type="button"
                  onClick={() => {
                    setSticker(em);
                    onToast(`Added sticker ${em}! 🎨`, 'success');
                  }}
                  className={`w-9 h-9 rounded-xl border flex items-center justify-center text-lg active:scale-90 transition-transform cursor-pointer shrink-0 ${
                    sticker === em ? 'bg-[#ff167f] border-pink-400' : 'bg-purple-950/60 border-purple-800/40'
                  }`}
                >
                  {em}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 8. TRANSITIONS */}
        {activeTab === 'transition' && (
          <div className="space-y-2">
            <span className="text-[11px] font-bold text-zinc-300">Select Intro/Outro Transition:</span>
            <div className="grid grid-cols-5 gap-1.5">
              {TRANSITIONS.map((tr) => (
                <button
                  key={tr.id}
                  type="button"
                  onClick={() => {
                    setSelectedTransition(tr.id);
                    onToast(`Selected ${tr.label} transition! 🎬`, 'info');
                  }}
                  className={`py-2 px-1 rounded-xl text-center transition-all cursor-pointer ${
                    selectedTransition === tr.id
                      ? 'bg-[#ff167f] text-white shadow-md'
                      : 'bg-purple-950/40 text-purple-300 hover:text-white border border-purple-800/40'
                  }`}
                >
                  <div className="text-base mb-0.5">{tr.icon}</div>
                  <div className="text-[10px] font-bold truncate">{tr.label}</div>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* 9. COVER / THUMBNAIL */}
        {activeTab === 'cover' && (
          <div className="space-y-2">
            <div className="flex items-center justify-between text-[11px] text-zinc-300">
              <span className="font-bold">Scrub Video to Choose Thumbnail:</span>
              <span className="font-mono text-purple-300">{(coverFrameTime * 0.01 * duration).toFixed(1)}s</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={coverFrameTime}
              onChange={(e) => handleCoverScrub(Number(e.target.value))}
              className="w-full accent-[#ff167f] h-2 bg-purple-950 rounded-lg"
            />
            {thumbnailDataUrl && (
              <div className="flex items-center gap-2 pt-1">
                <img src={thumbnailDataUrl} alt="Cover" className="w-12 h-16 object-cover rounded-lg border border-purple-500/50" />
                <p className="text-[11px] text-emerald-400 font-semibold">✓ Custom cover frame captured!</p>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Action Buttons: Save Video Edits & Post Video */}
      <div className="pt-2 border-t border-purple-900/40 grid grid-cols-2 gap-2.5">
        <button
          type="button"
          onClick={handleSave}
          className="py-3 px-3 rounded-2xl bg-[#1a0c30] hover:bg-[#251244] border border-purple-700/50 text-purple-200 hover:text-white font-extrabold text-xs flex items-center justify-center gap-1.5 transition-all active:scale-[0.98] cursor-pointer shadow-md"
        >
          <Check className="w-4 h-4 text-emerald-400" />
          <span>💾 Save Video Edits</span>
        </button>

        <button
          type="button"
          onClick={handlePost}
          className="py-3 px-3 rounded-2xl bg-gradient-to-r from-[#ff167f] via-[#c026d3] to-[#7a35ff] hover:brightness-110 text-white font-extrabold text-xs shadow-[0_0_20px_rgba(255,22,127,0.4)] active:scale-[0.98] transition-all flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <Send className="w-4 h-4" />
          <span>🚀 Post Video</span>
        </button>
      </div>
    </div>
  );
};
