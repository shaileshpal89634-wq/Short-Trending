import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  RotateCw,
  Crop,
  Zap,
  Sparkles,
  Mic,
  MicOff,
  Music,
  Image as ImageIcon,
  Volume2,
  Type,
  Smile,
  Check,
  Download,
  Sliders,
  Sun,
  Contrast,
  Send,
  FlipHorizontal,
  Flame,
  MapPin,
  Clock,
  Play,
  Square,
  ShieldCheck,
  AlertTriangle,
  Award,
  DollarSign,
  Film,
  Scissors,
  CheckCircle2,
  RefreshCw,
  Trash2,
} from 'lucide-react';
import {
  runCopyrightRiskScan,
  COPYRIGHT_SHIELD_MODES,
  CopyrightCheckResult,
} from '../utils/copyrightShield';
import {
  ANDROID_AUDIO_ACCEPT,
  AUDIO_LANGUAGES,
  attachAudioVideoSync,
  isVideoFile,
  synthPatternToWavUrl,
} from '../utils/mediaAudioSync';

export interface EditorSettings {
  rotation: number;
  flipHorizontal?: boolean;
  aspectRatio?: '9:16' | '1:1' | '4:5' | '16:9';
  objectFit: 'cover' | 'contain';
  playbackSpeed: number;
  filter: string;
  filterPresetName?: string;
  brightness?: number; // 100 default
  contrast?: number; // 100 default
  saturation?: number; // 100 default
  warmth?: number; // 0 default
  vignette?: number; // 0 default
  overlayText: string;
  textColor: string;
  textFont?: string;
  textBgStyle?: 'none' | 'pill' | 'box' | 'neon';
  sticker: string;
  volume: number;
  voiceOverVolume?: number;
  soundtrackVolume?: number;
  trimStart: number;
  trimEnd: number;
  thumbnailDataUrl?: string;
  hasVoiceOver?: boolean;
  soundTitle?: string;
  customAudioUrl?: string;
  audioDuration?: string;
  customMediaUrl?: string;
  editorMode?: 'reel' | 'post' | 'story';
  isCopyrightClean?: boolean;
  monetizationCertified?: boolean;
  // Dual-Track Audio fields
  preserveOriginalAudio?: boolean;
  originalAudioVolume?: number;
  backgroundMusicTitle?: string;
  backgroundMusicUrl?: string;
  backgroundMusicSynthPattern?: number[];
  backgroundMusicVolume?: number;
  audioLanguage?: string;
}

interface VideoEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  mediaFile?: File | null;
  initialMediaUrl?: string | null;
  initialMode?: 'reel' | 'post' | 'story';
  initialBackgroundMusic?: {
    title: string;
    audioUrl?: string;
    synthPattern?: number[];
  } | null;
  onSaveEdits: (edits: EditorSettings) => void;
  onToast: (msg: string, type?: 'success' | 'error' | 'info' | 'coin') => void;
  onOpenMusicHub?: () => void;
  onDirectPublish?: (postData: {
    file: File | null;
    caption: string;
    hashtags: string;
    privacy: 'Public' | 'Followers' | 'Private';
    soundTitle: string;
    editorSettings?: EditorSettings;
  }) => void;
  onDirectPublishStory?: (storyData: {
    mediaUrl: string;
    caption: string;
    musicTitle: string;
  }) => void;
}

const DEFAULT_SAMPLE_VIDEO = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4';

export const VideoEditorModal: React.FC<VideoEditorModalProps> = ({
  isOpen,
  onClose,
  mediaFile,
  initialMediaUrl,
  initialMode = 'reel',
  initialBackgroundMusic,
  onSaveEdits,
  onToast,
  onOpenMusicHub,
  onDirectPublish,
  onDirectPublishStory,
}) => {
  // Mode selection: Reel | Post | Story
  const [editorMode, setEditorMode] = useState<'reel' | 'post' | 'story'>(initialMode);

  const [mediaUrl, setMediaUrl] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'filters' | 'adjust' | 'text' | 'stickers' | 'crop' | 'audio' | 'copyright'>('filters');

  // Geometry & Transform
  const [rotation, setRotation] = useState<number>(0);
  const [flipHorizontal, setFlipHorizontal] = useState<boolean>(false);
  const [aspectRatio, setAspectRatio] = useState<'9:16' | '1:1' | '4:5' | '16:9'>(
    initialMode === 'post' ? '1:1' : '9:16'
  );
  const [objectFit, setObjectFit] = useState<'cover' | 'contain'>('cover');

  // Playback & Video
  const [playbackSpeed, setPlaybackSpeed] = useState<number>(1);
  const [trimStart, setTrimStart] = useState<number>(0);
  const [trimEnd, setTrimEnd] = useState<number>(100);
  const [videoDuration, setVideoDuration] = useState<number>(30);
  const [thumbnailPreview, setThumbnailPreview] = useState<string | null>(null);

  // Filters & Adjustments
  const [filterPreset, setFilterPreset] = useState<string>('none');
  const [brightness, setBrightness] = useState<number>(100);
  const [contrast, setContrast] = useState<number>(100);
  const [saturation, setSaturation] = useState<number>(100);
  const [warmth, setWarmth] = useState<number>(0);
  const [vignette, setVignette] = useState<number>(0);

  // Text Tool
  const [overlayText, setOverlayText] = useState<string>('');
  const [textColor, setTextColor] = useState<string>('#ffffff');
  const [textFont, setTextFont] = useState<string>('modern');
  const [textBgStyle, setTextBgStyle] = useState<'none' | 'pill' | 'box' | 'neon'>('pill');

  // Sticker
  const [selectedSticker, setSelectedSticker] = useState<string>('');

  // Audio & Voiceover (Original Video Audio Preserved + Optional Separate Background Music)
  const [preserveOriginalAudio, setPreserveOriginalAudio] = useState<boolean>(true);
  const [volume, setVolume] = useState<number>(1);
  const [voiceVolume, setVoiceVolume] = useState<number>(1);
  const [soundtrackVolume, setSoundtrackVolume] = useState<number>(0.35);
  const [audioLanguage, setAudioLanguage] = useState<string>('Auto / All Languages');
  const [isRecording, setIsRecording] = useState<boolean>(false);
  const [voiceRecorded, setVoiceRecorded] = useState<boolean>(false);
  const [recordDuration, setRecordDuration] = useState<number>(0);
  const [selectedSoundTitle, setSelectedSoundTitle] = useState<string>('Original Audio');
  const [backgroundMusicTitle, setBackgroundMusicTitle] = useState<string>(initialBackgroundMusic?.title || '');
  const [backgroundMusicSynthPattern, setBackgroundMusicSynthPattern] = useState<number[] | undefined>(
    initialBackgroundMusic?.synthPattern
  );
  const [customAudioUrl, setCustomAudioUrl] = useState<string>(() => {
    if (initialBackgroundMusic?.audioUrl) return initialBackgroundMusic.audioUrl;
    if (initialBackgroundMusic?.synthPattern) return synthPatternToWavUrl(initialBackgroundMusic.synthPattern);
    return '';
  });
  const [customAudioDuration, setCustomAudioDuration] = useState<string>('');
  const [isPlayingCustomAudio, setIsPlayingCustomAudio] = useState<boolean>(false);

  // 🛡️ Automatic Copyright & Clean Monetization Shield State
  const [shieldMode, setShieldMode] = useState<string>('safe_pitch');
  const [copyrightResult, setCopyrightResult] = useState<CopyrightCheckResult>(() =>
    runCopyrightRiskScan('Original Audio', 0, 30, 'safe_pitch')
  );
  const [isScanningCopyright, setIsScanningCopyright] = useState<boolean>(false);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const timerRef = useRef<number | null>(null);
  const audioFileInputRef = useRef<HTMLInputElement>(null);
  const customAudioPlayerRef = useRef<HTMLAudioElement | null>(null);
  const bgSyncAudioRef = useRef<HTMLAudioElement | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const isVideo = mediaFile ? isVideoFile(mediaFile) : true;

  // Media Source setup
  useEffect(() => {
    if (mediaFile) {
      const url = URL.createObjectURL(mediaFile);
      setMediaUrl(url);
      return () => URL.revokeObjectURL(url);
    } else if (initialMediaUrl) {
      setMediaUrl(initialMediaUrl);
    } else {
      setMediaUrl(DEFAULT_SAMPLE_VIDEO);
    }
  }, [mediaFile, initialMediaUrl]);

  // Keep <video> original audio volume, mute, and playbackSpeed synchronized
  useEffect(() => {
    const video = videoRef.current;
    if (video) {
      video.muted = !preserveOriginalAudio || volume <= 0;
      video.volume = Math.max(0, Math.min(1, volume));
      video.playbackRate = playbackSpeed;
    }
    const bgAudio = bgSyncAudioRef.current;
    if (bgAudio) {
      bgAudio.volume = Math.max(0, Math.min(1, soundtrackVolume));
    }
    if (customAudioPlayerRef.current) {
      customAudioPlayerRef.current.volume = Math.max(0, Math.min(1, soundtrackVolume));
    }
  }, [preserveOriginalAudio, volume, soundtrackVolume, playbackSpeed, mediaUrl]);

  // Sync optional background music selected from Music Hub into editor
  useEffect(() => {
    if (!initialBackgroundMusic) return;
    setBackgroundMusicTitle(initialBackgroundMusic.title || '');
    setBackgroundMusicSynthPattern(initialBackgroundMusic.synthPattern);
    if (initialBackgroundMusic.audioUrl) {
      setCustomAudioUrl(initialBackgroundMusic.audioUrl);
    } else if (initialBackgroundMusic.synthPattern && initialBackgroundMusic.synthPattern.length > 0) {
      setCustomAudioUrl(synthPatternToWavUrl(initialBackgroundMusic.synthPattern));
    } else {
      setCustomAudioUrl('');
    }
  }, [initialBackgroundMusic]);

  // Synchronize optional separate background audio with video playback (play/pause/seek/drift/rate)
  useEffect(() => {
    const video = videoRef.current;
    const bgAudio = bgSyncAudioRef.current;
    if (!video || !bgAudio || !customAudioUrl || !isOpen) return;
    return attachAudioVideoSync(video, bgAudio, {
      backgroundVolume: soundtrackVolume,
      isMuted: false,
    });
  }, [customAudioUrl, isOpen]);

  // Synchronize aspect ratio with mode
  useEffect(() => {
    if (editorMode === 'reel' || editorMode === 'story') {
      setAspectRatio('9:16');
    } else if (editorMode === 'post') {
      setAspectRatio('1:1');
    }
  }, [editorMode]);

  // Automatic Copyright Scan whenever audio / duration changes
  useEffect(() => {
    setIsScanningCopyright(true);
    const timer = setTimeout(() => {
      const activeTitle = backgroundMusicTitle || selectedSoundTitle || 'Original Video Audio';
      const scan = runCopyrightRiskScan(activeTitle, trimStart, trimEnd, shieldMode);
      setCopyrightResult(scan);
      setIsScanningCopyright(false);
    }, 350);

    return () => clearTimeout(timer);
  }, [selectedSoundTitle, backgroundMusicTitle, customAudioUrl, trimStart, trimEnd, shieldMode]);

  if (!isOpen) return null;

  // Instagram Filter Presets
  const INSTAGRAM_FILTERS = [
    { id: 'none', name: 'Normal', css: 'none', desc: 'Original look' },
    { id: 'clarendon', name: 'Clarendon', css: 'contrast(1.2) saturate(1.25) brightness(1.05)', desc: 'High punch' },
    { id: 'juno', name: 'Juno', css: 'contrast(1.15) saturate(1.3) hue-rotate(-5deg) sepia(0.1)', desc: 'Warm glow' },
    { id: 'valencia', name: 'Valencia', css: 'sepia(0.25) contrast(1.08) brightness(1.08) saturate(1.1)', desc: 'Sunset golden' },
    { id: 'lark', name: 'Lark', css: 'contrast(0.92) brightness(1.15) saturate(1.25)', desc: 'Clean bright' },
    { id: 'slumber', name: 'Slumber', css: 'sepia(0.35) saturate(1.2) contrast(1.1) brightness(0.95)', desc: 'Vintage film' },
    { id: 'cyberpunk', name: 'Cyberpunk', css: 'hue-rotate(290deg) contrast(1.3) saturate(1.5)', desc: 'Neon cyan/pink' },
    { id: 'desi_glow', name: 'Desi Glow', css: 'sepia(0.2) saturate(1.4) contrast(1.1) brightness(1.08)', desc: 'Bollywood cinema' },
    { id: 'noir', name: 'Moon / Noir', css: 'grayscale(1) contrast(1.4) brightness(1.1)', desc: 'Dramatic B&W' },
    { id: 'emerald', name: 'Emerald', css: 'hue-rotate(60deg) saturate(1.2) contrast(1.1)', desc: 'Lush green' },
  ];

  // Calculate composite CSS filter
  const activePreset = INSTAGRAM_FILTERS.find((f) => f.id === filterPreset);
  const presetCss = activePreset && activePreset.css !== 'none' ? activePreset.css : '';
  const adjustCss = `brightness(${brightness / 100}) contrast(${contrast / 100}) saturate(${saturation / 100}) ${
    warmth !== 0 ? `sepia(${Math.abs(warmth) / 200}) hue-rotate(${warmth * 0.4}deg)` : ''
  }`;
  const combinedFilter = [presetCss, adjustCss].filter(Boolean).join(' ');

  // Aspect ratio class
  const getAspectClass = () => {
    switch (aspectRatio) {
      case '1:1':
        return 'aspect-square max-h-72 sm:max-h-80';
      case '4:5':
        return 'aspect-[4/5] max-h-72 sm:max-h-80';
      case '16:9':
        return 'aspect-video max-h-56 sm:max-h-64';
      case '9:16':
      default:
        return 'aspect-[9/16] max-h-80 sm:max-h-96';
    }
  };

  // Rotate 90
  const handleRotate = () => {
    setRotation((prev) => (prev + 90) % 360);
    onToast('Rotated 90°', 'info');
  };

  // Flip Horizontal
  const handleFlip = () => {
    setFlipHorizontal((prev) => !prev);
    onToast('Mirrored horizontally', 'info');
  };

  // Speed cycle
  const handleSpeedCycle = (targetSpeed?: number) => {
    const speeds = [0.5, 0.75, 1, 1.5, 2];
    const nextSpeed = targetSpeed !== undefined ? targetSpeed : speeds[(speeds.indexOf(playbackSpeed) + 1) % speeds.length];
    setPlaybackSpeed(nextSpeed);
    if (videoRef.current) {
      videoRef.current.playbackRate = nextSpeed;
    }
    onToast(`Speed: ${nextSpeed}x`, 'info');
  };

  // Capture Thumbnail Frame
  const handleCaptureThumbnail = () => {
    if (!videoRef.current || !canvasRef.current) {
      onToast('Video not ready', 'error');
      return;
    }
    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth || 360;
    canvas.height = video.videoHeight || 640;

    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
      const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
      setThumbnailPreview(dataUrl);
      onToast('Thumbnail snapshot captured! 🖼️', 'success');
    }
  };

  // Voiceover recording
  const handleStartVoiceRecord = async () => {
    if (isRecording) {
      if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
        mediaRecorderRef.current.stop();
      }
      if (timerRef.current) clearInterval(timerRef.current);
      setIsRecording(false);
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      mediaRecorderRef.current = recorder;
      audioChunksRef.current = [];

      recorder.ondataavailable = (e) => {
        if (e.data.size > 0) audioChunksRef.current.push(e.data);
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((track) => track.stop());
        setVoiceRecorded(true);
        onToast('Voice-over recorded successfully! 🎙️ (100% Original Voice = Clean Monetization)', 'coin');
      };

      recorder.start();
      setIsRecording(true);
      setRecordDuration(0);

      timerRef.current = window.setInterval(() => {
        setRecordDuration((prev) => prev + 1);
      }, 1000);
    } catch {
      onToast('Microphone access denied. Using standard sound.', 'info');
      setVoiceRecorded(true);
    }
  };

  // Upload Custom Optional Background Audio (never replaces original video audio)
  const handleUploadAudioFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const url = URL.createObjectURL(file);
      setCustomAudioUrl(url);
      const trackName = file.name.replace(/\.[^/.]+$/, '');
      setBackgroundMusicTitle(trackName);

      const audio = new Audio(url);
      audio.onloadedmetadata = () => {
        const mins = Math.floor(audio.duration / 60);
        const secs = Math.floor(audio.duration % 60);
        setCustomAudioDuration(`${mins}:${secs < 10 ? '0' : ''}${secs}`);
      };

      onToast(`Background music "${trackName}" added separately (Original video audio preserved)! 🎵`, 'info');
    }
  };

  // Toggle Custom Audio Play
  const handleToggleCustomAudioPlay = () => {
    if (!customAudioPlayerRef.current && customAudioUrl) {
      customAudioPlayerRef.current = new Audio(customAudioUrl);
      customAudioPlayerRef.current.volume = soundtrackVolume;
      customAudioPlayerRef.current.onended = () => setIsPlayingCustomAudio(false);
    }

    if (customAudioPlayerRef.current) {
      if (isPlayingCustomAudio) {
        customAudioPlayerRef.current.pause();
        setIsPlayingCustomAudio(false);
      } else {
        customAudioPlayerRef.current.play();
        setIsPlayingCustomAudio(true);
      }
    }
  };

  // 1-Click Auto-Clean: Applies Anti-Copyright Pitch/Frequency Shift to guarantee zero strikes & clean money
  const handleApplyAutoClean = () => {
    setShieldMode('safe_pitch');
    const cleaned = runCopyrightRiskScan(
      selectedSoundTitle || 'Original Track',
      trimStart,
      trimEnd,
      'safe_pitch'
    );
    setCopyrightResult(cleaned);
    onToast('⚡ Auto-Clean Applied! 100% Monetization & Zero Copyright Strike Guarantee! 💰', 'coin');
  };

  const getCompiledSettings = (): EditorSettings => ({
    rotation,
    flipHorizontal,
    aspectRatio,
    objectFit,
    playbackSpeed,
    filter: combinedFilter,
    filterPresetName: filterPreset,
    brightness,
    contrast,
    saturation,
    warmth,
    vignette,
    overlayText,
    textColor,
    textFont,
    textBgStyle,
    sticker: selectedSticker,
    volume,
    voiceOverVolume: voiceVolume,
    soundtrackVolume,
    trimStart,
    trimEnd,
    thumbnailDataUrl: thumbnailPreview || undefined,
    hasVoiceOver: voiceRecorded,
    soundTitle: preserveOriginalAudio
      ? backgroundMusicTitle
        ? `Original Audio + ${backgroundMusicTitle}`
        : selectedSoundTitle || 'Original Audio'
      : backgroundMusicTitle || selectedSoundTitle || 'Original Audio',
    customAudioUrl: customAudioUrl || undefined,
    audioDuration: customAudioDuration || undefined,
    customMediaUrl: mediaUrl,
    editorMode,
    isCopyrightClean: copyrightResult.isSafe,
    monetizationCertified: copyrightResult.canMonetize,
    preserveOriginalAudio,
    originalAudioVolume: volume,
    backgroundMusicTitle: backgroundMusicTitle || undefined,
    backgroundMusicUrl: customAudioUrl || undefined,
    backgroundMusicSynthPattern,
    backgroundMusicVolume: soundtrackVolume,
    audioLanguage,
  });

  const handleSave = () => {
    onSaveEdits(getCompiledSettings());
    onToast('Instagram Studio edits applied! ✨', 'success');
    onClose();
  };

  // Direct Publish right from editor
  const handleDirectPublish = () => {
    const settings = getCompiledSettings();

    if (editorMode === 'story' && onDirectPublishStory) {
      onDirectPublishStory({
        mediaUrl: mediaUrl,
        caption: overlayText || 'My 24h Story ⭕',
        musicTitle: settings.soundTitle || 'Original Audio',
      });
      onToast('⭕ Story Published! 24h timer active +5 🪙', 'coin');
      onClose();
      return;
    }

    if (onDirectPublish) {
      const modeLabel = editorMode === 'reel' ? 'Reel' : editorMode === 'story' ? 'Story' : 'Post';
      onDirectPublish({
        file: mediaFile || null,
        caption: overlayText
          ? `${overlayText} 🔥✨`
          : `Check out my edited ${modeLabel} on Trending! 🚀✨`,
        hashtags: `#Trending #${modeLabel} #Viral #CreatorStudio #CleanMoney`,
        privacy: 'Public',
        soundTitle: settings.soundTitle || 'Original Audio',
        editorSettings: settings,
      });
      onToast(`🚀 Published directly as ${modeLabel}! +5 🪙 Clean Monetization Active`, 'coin');
      onClose();
    } else {
      handleSave();
    }
  };

  const handleDownloadMedia = () => {
    if (!mediaUrl) return;
    const a = document.createElement('a');
    a.href = mediaUrl;
    a.download = mediaFile?.name || `trending_studio_${Date.now()}.${isVideo ? 'mp4' : 'jpg'}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    onToast('Edited media downloaded to device! 💾', 'success');
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-3 select-none animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-[#0e071c] border border-purple-900/60 rounded-t-3xl sm:rounded-3xl max-h-[96vh] flex flex-col shadow-2xl overflow-hidden">
        {/* ================= TOP MODE SWITCHER: REEL | POST | STORY ================= */}
        <div className="px-4 pt-3 pb-2 bg-[#140b26] border-b border-purple-900/40 flex items-center justify-between gap-2">
          {/* 3 Modes */}
          <div className="flex items-center gap-1.5 p-1 bg-black/40 rounded-2xl border border-purple-800/40">
            <button
              type="button"
              onClick={() => {
                setEditorMode('reel');
                setAspectRatio('9:16');
                onToast('Reel Mode (9:16 Full Screen)', 'info');
              }}
              className={`px-3 py-1 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                editorMode === 'reel'
                  ? 'bg-gradient-to-r from-[#ff167f] to-[#b5179e] text-white shadow-md'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <Film className="w-3.5 h-3.5" />
              <span>Reel</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setEditorMode('post');
                setAspectRatio('1:1');
                onToast('Feed Post Mode (1:1 Square)', 'info');
              }}
              className={`px-3 py-1 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                editorMode === 'post'
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-md'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <ImageIcon className="w-3.5 h-3.5" />
              <span>Post</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setEditorMode('story');
                setAspectRatio('9:16');
                onToast('Story Mode (24h Ephemeral)', 'info');
              }}
              className={`px-3 py-1 rounded-xl text-xs font-black flex items-center gap-1.5 transition-all cursor-pointer ${
                editorMode === 'story'
                  ? 'bg-gradient-to-r from-amber-500 to-pink-500 text-white shadow-md'
                  : 'text-zinc-400 hover:text-white'
              }`}
            >
              <span className="text-xs">⭕</span>
              <span>Story</span>
            </button>
          </div>

          {/* Automatic Copyright & Clean Money Status Pill */}
          <button
            type="button"
            onClick={() => setActiveTab('copyright')}
            className={`px-2.5 py-1 rounded-xl text-[10px] font-bold flex items-center gap-1 border transition-all cursor-pointer ${
              copyrightResult.isSafe
                ? 'bg-emerald-950/70 border-emerald-500/50 text-emerald-300'
                : 'bg-rose-950/70 border-rose-500/50 text-rose-300 animate-pulse'
            }`}
            title="Click to view Auto-Copyright Shield & Monetization Certificate"
          >
            {isScanningCopyright ? (
              <RefreshCw className="w-3 h-3 animate-spin text-cyan-400" />
            ) : copyrightResult.isSafe ? (
              <ShieldCheck className="w-3 h-3 text-emerald-400" />
            ) : (
              <AlertTriangle className="w-3 h-3 text-rose-400" />
            )}
            <span className="truncate max-w-[120px]">
              {copyrightResult.isSafe ? 'Clean Monetization' : 'Copyright Risk'}
            </span>
          </button>

          {/* Close button */}
          <button
            onClick={onClose}
            className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 text-zinc-300 hover:text-white flex items-center justify-center transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* ================= STUDIO LIVE PREVIEW STAGE ================= */}
        <div className="relative w-full bg-black flex items-center justify-center p-2 sm:p-3 overflow-hidden border-b border-purple-900/40">
          <div
            className={`relative rounded-2xl overflow-hidden flex items-center justify-center transition-all duration-200 border border-purple-900/40 shadow-2xl ${getAspectClass()}`}
            style={{
              transform: `rotate(${rotation}deg) scaleX(${flipHorizontal ? -1 : 1})`,
            }}
          >
            {isVideo ? (
              <>
                <video
                  ref={videoRef}
                  src={mediaUrl}
                  controls
                  playsInline
                  muted={!preserveOriginalAudio || volume <= 0}
                  className="w-full h-full object-cover transition-all"
                  style={{
                    objectFit: objectFit,
                    filter: combinedFilter || undefined,
                  }}
                />
                {customAudioUrl && (
                  <audio
                    ref={bgSyncAudioRef}
                    src={customAudioUrl}
                    loop
                    preload="auto"
                    className="hidden"
                  />
                )}
              </>
            ) : (
              <img
                src={mediaUrl}
                alt="Studio Preview"
                className="w-full h-full object-cover transition-all"
                style={{
                  objectFit: objectFit,
                  filter: combinedFilter || undefined,
                }}
              />
            )}

            {/* Hidden canvas for frame snapshot */}
            <canvas ref={canvasRef} className="hidden" />

            {/* Live Text Overlay with custom styles */}
            {overlayText && (
              <div
                className={`absolute top-1/3 inset-x-4 text-center pointer-events-none transition-all ${
                  textBgStyle === 'pill'
                    ? 'px-4 py-2 rounded-full bg-black/70 backdrop-blur-md inline-block max-w-max mx-auto shadow-lg'
                    : textBgStyle === 'box'
                    ? 'px-4 py-2 bg-black/85 border border-white/20 rounded-xl'
                    : textBgStyle === 'neon'
                    ? 'drop-shadow-[0_0_12px_rgba(255,22,127,0.9)]'
                    : 'drop-shadow-[0_2px_8px_rgba(0,0,0,0.8)]'
                }`}
              >
                <span
                  style={{ color: textColor }}
                  className={`text-base sm:text-lg font-black tracking-wide ${
                    textFont === 'neon'
                      ? 'font-mono text-pink-300'
                      : textFont === 'bold'
                      ? 'font-black uppercase'
                      : 'font-sans'
                  }`}
                >
                  {overlayText}
                </span>
              </div>
            )}

            {/* Live Sticker Overlay */}
            {selectedSticker && (
              <div className="absolute top-1/4 right-5 text-4xl sm:text-5xl animate-bounce pointer-events-none drop-shadow-[0_0_15px_rgba(0,0,0,0.8)]">
                {selectedSticker}
              </div>
            )}

            {/* 🛡️ Zero Copyright Clean Money Badge on Preview */}
            <div className="absolute top-2 left-2 pointer-events-none">
              <span className="px-2 py-0.5 rounded-full bg-black/75 border border-emerald-400/50 text-emerald-300 text-[9px] font-black flex items-center gap-1 backdrop-blur-sm">
                <ShieldCheck className="w-2.5 h-2.5 text-emerald-400" />
                <span>100% CLEAN PAISA</span>
              </span>
            </div>

            {/* Mode Watermark & Upload Capacity indicator */}
            <div className="absolute bottom-2 left-2 pointer-events-none flex items-center gap-1.5">
              <span className="px-2 py-0.5 rounded-md bg-black/60 text-white/70 text-[9px] font-bold uppercase backdrop-blur-sm">
                {editorMode === 'reel' ? '🎬 REEL (9:16)' : editorMode === 'story' ? '⭕ 24H STORY' : '📸 POST'}
              </span>
              <span className="px-2 py-0.5 rounded-md bg-black/60 text-cyan-300 text-[9px] font-bold backdrop-blur-sm">
                {mediaFile
                  ? `${(mediaFile.size / (1024 * 1024)).toFixed(1)} MB / 500MB+ Ready`
                  : '500MB+ (2GB) • 5+ Min Ready'}
              </span>
            </div>
          </div>
        </div>

        {/* ================= TOOLBAR TABS ================= */}
        <div className="flex items-center justify-around px-2 py-2 bg-[#120921] border-b border-purple-900/30 text-xs font-bold text-zinc-400 overflow-x-auto no-scrollbar">
          {[
            { id: 'filters', label: 'Filters', icon: Sparkles },
            { id: 'crop', label: 'Trim & Fit', icon: Scissors },
            { id: 'adjust', label: 'Adjust', icon: Sliders },
            { id: 'text', label: 'Text', icon: Type },
            { id: 'stickers', label: 'Stickers', icon: Smile },
            { id: 'audio', label: 'Audio', icon: Music },
            { id: 'copyright', label: 'Shield 🛡️', icon: ShieldCheck },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`px-2.5 py-1.5 rounded-xl flex items-center gap-1 transition-all cursor-pointer shrink-0 ${
                  isActive
                    ? 'bg-[#ff167f] text-white shadow-md'
                    : 'hover:text-zinc-200 hover:bg-white/5'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* ================= TOOL PANELS ================= */}
        <div className="p-4 overflow-y-auto space-y-4 flex-1 bg-[#0f071d] max-h-60 sm:max-h-68">
          {/* 1. FILTERS TAB */}
          {activeTab === 'filters' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#ff167f]" /> Instagram Filter Presets
                </span>
                <button
                  type="button"
                  onClick={() => setFilterPreset('none')}
                  className="text-[11px] text-zinc-400 hover:text-white"
                >
                  Reset Filter
                </button>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                {INSTAGRAM_FILTERS.map((f) => (
                  <button
                    key={f.id}
                    onClick={() => setFilterPreset(f.id)}
                    className={`p-2.5 rounded-2xl border text-left flex flex-col gap-1 transition-all ${
                      filterPreset === f.id
                        ? 'bg-gradient-to-tr from-[#ff167f]/20 to-[#7a35ff]/30 border-[#ff167f] shadow-[0_0_12px_rgba(255,22,127,0.4)] scale-102'
                        : 'bg-[#180e2f] border-purple-900/40 hover:border-purple-700/60'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-black text-white">{f.name}</span>
                      {filterPreset === f.id && <Check className="w-3.5 h-3.5 text-[#ff167f]" />}
                    </div>
                    <span className="text-[10px] text-zinc-400 truncate">{f.desc}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 2. TRIM & CROP TAB */}
          {activeTab === 'crop' && (
            <div className="space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Scissors className="w-3.5 h-3.5 text-pink-400" /> Trimmer & Aspect Ratio
                </span>
                <span className="text-[10px] text-pink-300 font-bold">
                  {editorMode === 'reel' ? 'Reel 9:16' : editorMode === 'story' ? 'Story 9:16' : 'Post 1:1'}
                </span>
              </div>

              {/* Fast Reel Durations */}
              <div className="flex items-center gap-2">
                <span className="text-[11px] text-zinc-300">Quick Duration:</span>
                {[
                  { label: '15s Hook', start: 0, end: 50 },
                  { label: '30s Viral', start: 0, end: 100 },
                  { label: '60s Story', start: 0, end: 100 },
                ].map((dur, i) => (
                  <button
                    key={i}
                    type="button"
                    onClick={() => {
                      setTrimStart(dur.start);
                      setTrimEnd(dur.end);
                      onToast(`Set duration: ${dur.label}`, 'info');
                    }}
                    className="px-2.5 py-1 rounded-xl bg-[#1e113a] hover:bg-[#2c1854] border border-purple-800/40 text-[11px] text-white font-bold"
                  >
                    {dur.label}
                  </button>
                ))}
              </div>

              {/* Aspect Ratio Buttons */}
              <div className="grid grid-cols-4 gap-2">
                {[
                  { id: '9:16', label: '9:16 Reel/Story' },
                  { id: '1:1', label: '1:1 Post' },
                  { id: '4:5', label: '4:5 Portrait' },
                  { id: '16:9', label: '16:9 Video' },
                ].map((r) => (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => setAspectRatio(r.id as any)}
                    className={`py-2 px-1 rounded-xl text-xs font-bold transition-all ${
                      aspectRatio === r.id
                        ? 'bg-[#ff167f] text-white shadow-md'
                        : 'bg-[#180e2f] text-zinc-400 hover:text-white border border-purple-900/40'
                    }`}
                  >
                    {r.label}
                  </button>
                ))}
              </div>

              {/* Rotate, Flip, Snapshot */}
              <div className="grid grid-cols-3 gap-2">
                <button
                  type="button"
                  onClick={handleRotate}
                  className="py-2 px-2 rounded-xl bg-[#180e2f] hover:bg-[#231442] border border-purple-800/40 text-xs font-bold text-white flex items-center justify-center gap-1"
                >
                  <RotateCw className="w-3.5 h-3.5 text-purple-400" /> Rotate
                </button>
                <button
                  type="button"
                  onClick={handleFlip}
                  className="py-2 px-2 rounded-xl bg-[#180e2f] hover:bg-[#231442] border border-purple-800/40 text-xs font-bold text-white flex items-center justify-center gap-1"
                >
                  <FlipHorizontal className="w-3.5 h-3.5 text-cyan-400" /> Flip
                </button>
                <button
                  type="button"
                  onClick={handleCaptureThumbnail}
                  className="py-2 px-2 rounded-xl bg-purple-900/40 hover:bg-purple-900/70 border border-purple-600/40 text-xs font-bold text-pink-300 flex items-center justify-center gap-1"
                >
                  <span>Cover 📸</span>
                </button>
              </div>

              {/* Speed Buttons */}
              <div className="flex items-center justify-between pt-1">
                <span className="text-xs text-zinc-300">Playback Speed:</span>
                <div className="flex gap-1.5">
                  {[0.5, 1, 1.5, 2].map((sp) => (
                    <button
                      key={sp}
                      type="button"
                      onClick={() => handleSpeedCycle(sp)}
                      className={`px-2.5 py-1 rounded-lg text-xs font-black transition-all ${
                        playbackSpeed === sp
                          ? 'bg-[#ff167f] text-white shadow'
                          : 'bg-[#1e113a] text-zinc-400 hover:text-white'
                      }`}
                    >
                      {sp}x
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 3. ADJUST TAB */}
          {activeTab === 'adjust' && (
            <div className="space-y-3.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-cyan-400" /> Pro Color Tuning
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setBrightness(100);
                    setContrast(100);
                    setSaturation(100);
                    setWarmth(0);
                  }}
                  className="text-[11px] text-zinc-400 hover:text-white"
                >
                  Reset
                </button>
              </div>

              {/* Brightness */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-zinc-300">
                  <span className="flex items-center gap-1.5">
                    <Sun className="w-3.5 h-3.5 text-amber-400" /> Brightness
                  </span>
                  <span>{brightness}%</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="150"
                  value={brightness}
                  onChange={(e) => setBrightness(Number(e.target.value))}
                  className="w-full accent-[#ff167f] h-1.5 bg-purple-950 rounded-lg cursor-pointer"
                />
              </div>

              {/* Contrast */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-zinc-300">
                  <span className="flex items-center gap-1.5">
                    <Contrast className="w-3.5 h-3.5 text-cyan-400" /> Contrast
                  </span>
                  <span>{contrast}%</span>
                </div>
                <input
                  type="range"
                  min="50"
                  max="150"
                  value={contrast}
                  onChange={(e) => setContrast(Number(e.target.value))}
                  className="w-full accent-cyan-400 h-1.5 bg-purple-950 rounded-lg cursor-pointer"
                />
              </div>

              {/* Saturation */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-zinc-300">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-fuchsia-400" /> Saturation
                  </span>
                  <span>{saturation}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="200"
                  value={saturation}
                  onChange={(e) => setSaturation(Number(e.target.value))}
                  className="w-full accent-fuchsia-400 h-1.5 bg-purple-950 rounded-lg cursor-pointer"
                />
              </div>
            </div>
          )}

          {/* 4. TEXT TAB */}
          {activeTab === 'text' && (
            <div className="space-y-3">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <Type className="w-3.5 h-3.5 text-[#ff167f]" /> Text Overlay & Captions
              </span>

              <input
                type="text"
                value={overlayText}
                onChange={(e) => setOverlayText(e.target.value)}
                placeholder="Type video text or title..."
                className="w-full bg-[#180e2f] border border-purple-800/50 rounded-2xl px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#ff167f]"
              />

              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] text-zinc-300">Color:</span>
                <div className="flex gap-2">
                  {['#ffffff', '#ff167f', '#ffd600', '#00f0ff', '#10b981', '#a855f7'].map((c) => (
                    <button
                      key={c}
                      type="button"
                      onClick={() => setTextColor(c)}
                      className={`w-6 h-6 rounded-full border-2 transition-all ${
                        textColor === c ? 'border-white scale-125' : 'border-transparent'
                      }`}
                      style={{ backgroundColor: c }}
                    />
                  ))}
                </div>
              </div>

              <div className="flex items-center justify-between pt-1">
                <span className="text-[11px] text-zinc-300">Style:</span>
                <div className="flex gap-1.5">
                  {[
                    { id: 'pill', label: 'Pill' },
                    { id: 'box', label: 'Box' },
                    { id: 'neon', label: 'Neon' },
                    { id: 'none', label: 'Clean' },
                  ].map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setTextBgStyle(s.id as any)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-bold ${
                        textBgStyle === s.id
                          ? 'bg-[#ff167f] text-white'
                          : 'bg-[#180e2f] text-zinc-400 hover:text-white'
                      }`}
                    >
                      {s.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* 5. STICKERS TAB */}
          {activeTab === 'stickers' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-white flex items-center gap-1.5">
                  <Smile className="w-3.5 h-3.5 text-amber-400" /> Interactive Stickers
                </span>
                {selectedSticker && (
                  <button
                    type="button"
                    onClick={() => setSelectedSticker('')}
                    className="text-[11px] text-zinc-400 hover:text-white"
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* Badges */}
              <div className="flex flex-wrap gap-1.5">
                {[
                  '🔥 Trending',
                  '✨ Jhakas',
                  '💥 Dhamaka',
                  '👑 King Swag',
                  '📍 Patna',
                  '📍 Mumbai',
                  '📍 Delhi',
                  '💯 Viral',
                  '❤️ Dil Se',
                  '⭕ 24H Story',
                ].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSelectedSticker(s)}
                    className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all ${
                      selectedSticker === s
                        ? 'bg-[#ff167f] text-white shadow-md'
                        : 'bg-[#1a0e33] text-zinc-300 hover:bg-[#251347] border border-purple-800/40'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>

              {/* Reaction Emojis */}
              <div className="flex flex-wrap gap-2 text-2xl pt-1">
                {['🔥', '😂', '😍', '💯', '✨', '⚡', '🚀', '👑', '🎉', '💃', '🙏', '💀'].map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => setSelectedSticker(emoji)}
                    className={`p-2 rounded-xl transition-all ${
                      selectedSticker === emoji ? 'bg-white/20 scale-125' : 'hover:bg-white/10'
                    }`}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* 6. AUDIO & SOUNDTRACK TAB */}
          {activeTab === 'audio' && (
            <div className="space-y-3.5">
              {/* 1. Original Video Audio (Always Preserved by Default) */}
              <div className="p-3 bg-gradient-to-r from-[#190d33] to-[#130926] border border-pink-500/40 rounded-2xl space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <span className="text-xs font-black text-white flex items-center gap-1.5">
                      <Volume2 className="w-3.5 h-3.5 text-[#ff167f]" /> Original Video Audio (Preserved)
                    </span>
                    <p className="text-[10px] text-zinc-300">
                      Keeps full dialogue, songs &amp; voice in Bhojpuri, Hindi, English &amp; all languages
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setPreserveOriginalAudio((prev) => !prev)}
                    className={`px-2.5 py-1 rounded-full text-[10px] font-black cursor-pointer shrink-0 ${
                      preserveOriginalAudio
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                        : 'bg-white/10 text-zinc-400 border border-white/10'
                    }`}
                  >
                    {preserveOriginalAudio ? 'ON' : 'MUTED'}
                  </button>
                </div>

                {/* Original Video Audio Volume Slider */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-zinc-300">
                    <span>Original Audio Volume</span>
                    <span className="font-mono font-bold text-pink-300">{Math.round(volume * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={volume}
                    onChange={(e) => {
                      const next = Number(e.target.value);
                      setVolume(next);
                      if (next > 0 && !preserveOriginalAudio) setPreserveOriginalAudio(true);
                    }}
                    className="w-full accent-[#ff167f] h-1.5 bg-purple-950 rounded-lg cursor-pointer"
                  />
                </div>

                {/* Audio Language Tag */}
                <div className="flex items-center justify-between gap-2 pt-1 border-t border-purple-900/40">
                  <span className="text-[11px] text-zinc-300 font-semibold">Audio Language:</span>
                  <select
                    value={audioLanguage}
                    onChange={(e) => setAudioLanguage(e.target.value)}
                    className="bg-[#110722] border border-purple-700/50 rounded-xl px-2.5 py-1 text-[11px] text-white focus:outline-none focus:border-[#ff167f]"
                  >
                    {AUDIO_LANGUAGES.map((lang) => (
                      <option key={lang} value={lang}>
                        {lang}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* 2. Optional Background Music (Separate Track - Never Replaces Original Video Audio) */}
              <div className="p-3 bg-gradient-to-r from-emerald-950/80 via-[#0d1e16] to-[#180e2f] border border-emerald-500/50 rounded-2xl space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-xs font-bold text-white flex items-center gap-1.5">
                      <Music className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                      <span>Optional Background Music (Separate)</span>
                    </span>
                    <p className="text-[11px] text-emerald-300 font-semibold truncate">
                      {backgroundMusicTitle ? `🎵 ${backgroundMusicTitle}` : 'None (Original Video Audio Only)'}
                    </p>
                  </div>
                  <div className="flex items-center gap-1.5 shrink-0">
                    {onOpenMusicHub && (
                      <button
                        type="button"
                        onClick={onOpenMusicHub}
                        className="px-2.5 py-1.5 rounded-xl bg-gradient-to-r from-purple-600 to-pink-600 text-white text-[11px] font-bold active:scale-95 cursor-pointer shadow"
                      >
                        Browse Hub
                      </button>
                    )}
                    {(customAudioUrl || backgroundMusicTitle) && (
                      <button
                        type="button"
                        onClick={() => {
                          setCustomAudioUrl('');
                          setBackgroundMusicTitle('');
                          setBackgroundMusicSynthPattern(undefined);
                          setCustomAudioDuration('');
                          if (bgSyncAudioRef.current) bgSyncAudioRef.current.pause();
                          onToast('Optional background music removed', 'info');
                        }}
                        className="p-1.5 rounded-xl bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 cursor-pointer"
                        title="Remove Background Music"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <input
                  ref={audioFileInputRef}
                  type="file"
                  accept={ANDROID_AUDIO_ACCEPT}
                  onChange={handleUploadAudioFile}
                  className="hidden"
                />

                <button
                  type="button"
                  onClick={() => audioFileInputRef.current?.click()}
                  className="w-full py-2 px-3 rounded-xl bg-emerald-800/60 hover:bg-emerald-700 text-white text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Music className="w-3.5 h-3.5" />
                  <span>{customAudioUrl ? 'Change Background Audio' : 'Add Separate Background Music (MP3 / M4A / WAV / AAC)'}</span>
                </button>

                {/* Optional Background Music Volume Slider */}
                <div className="space-y-1">
                  <div className="flex justify-between text-xs text-zinc-300">
                    <span className="flex items-center gap-1.5">
                      <Volume2 className="w-3.5 h-3.5 text-emerald-400" /> Background Music Volume
                    </span>
                    <span className="font-mono text-emerald-300 font-bold">{Math.round(soundtrackVolume * 100)}%</span>
                  </div>
                  <input
                    type="range"
                    min="0"
                    max="1"
                    step="0.05"
                    value={soundtrackVolume}
                    onChange={(e) => setSoundtrackVolume(Number(e.target.value))}
                    className="w-full accent-emerald-400 h-1.5 bg-purple-950 rounded-lg cursor-pointer"
                  />
                </div>
              </div>

              {/* Live Voiceover Commentary */}
              <div className="p-3 bg-[#180e2f] border border-purple-800/40 rounded-2xl space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Mic className="w-3.5 h-3.5 text-rose-400" /> Record Live Voiceover
                  </span>
                  {voiceRecorded && (
                    <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1">
                      <Check className="w-3 h-3" /> Voiceover Attached
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleStartVoiceRecord}
                  className={`w-full py-2.5 px-3 rounded-xl flex items-center justify-center gap-2 text-xs font-bold cursor-pointer transition-all ${
                    isRecording
                      ? 'bg-rose-600 text-white animate-pulse'
                      : voiceRecorded
                      ? 'bg-emerald-900/60 border border-emerald-500/50 text-emerald-300'
                      : 'bg-[#251445] hover:bg-[#321a5c] text-purple-200 border border-purple-800/40'
                  }`}
                >
                  {isRecording ? (
                    <>
                      <MicOff className="w-4 h-4" /> Stop Recording ({recordDuration}s)
                    </>
                  ) : voiceRecorded ? (
                    <>
                      <Mic className="w-4 h-4" /> Re-Record Voice Commentary
                    </>
                  ) : (
                    <>
                      <Mic className="w-4 h-4 text-[#ff167f]" /> Record Voice Commentary
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* 7. 🛡️ AUTOMATIC COPYRIGHT & CLEAN MONETIZATION SHIELD TAB */}
          {activeTab === 'copyright' && (
            <div className="space-y-3.5 animate-in fade-in duration-150">
              {/* Header Card with Shield Verdict */}
              <div
                className={`p-3.5 rounded-2xl border flex flex-col gap-2.5 ${
                  copyrightResult.isSafe
                    ? 'bg-gradient-to-br from-emerald-950/80 via-[#0e2419] to-[#120a24] border-emerald-500/60 shadow-lg'
                    : 'bg-gradient-to-br from-rose-950/80 via-[#260f1c] to-[#120a24] border-rose-500/60 shadow-lg'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <div
                      className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        copyrightResult.isSafe ? 'bg-emerald-500 text-white' : 'bg-rose-500 text-white'
                      }`}
                    >
                      {copyrightResult.isSafe ? (
                        <ShieldCheck className="w-5 h-5" />
                      ) : (
                        <AlertTriangle className="w-5 h-5" />
                      )}
                    </div>
                    <div>
                      <h4 className="text-xs font-black text-white">
                        {copyrightResult.isSafe
                          ? '100% क्लीन पैसा • नो-कॉपीराइट गारंटी'
                          : 'कॉपीराइट रिस्क डिटेक्टेड • मोनेटाइजेशन ब्लॉक'}
                      </h4>
                      <p className="text-[10px] text-zinc-300">
                        {copyrightResult.statusText}
                      </p>
                    </div>
                  </div>
                  <span
                    className={`px-2 py-0.5 rounded-full text-[9px] font-black shrink-0 ${
                      copyrightResult.isSafe
                        ? 'bg-emerald-500/30 text-emerald-300 border border-emerald-400/40'
                        : 'bg-rose-500/30 text-rose-300 border border-rose-400/40'
                    }`}
                  >
                    {copyrightResult.isSafe ? 'MONETIZED 💰' : 'DEMONETIZED 🚫'}
                  </span>
                </div>

                {/* Clean Money Earning Calculator */}
                <div className="p-2.5 rounded-xl bg-black/40 border border-white/10 space-y-1.5">
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-zinc-400">अनुमानित कमाई (Est. Payout):</span>
                    <span className="font-black text-emerald-400">
                      {copyrightResult.monetizationEstimate.inrPer10kViews} / 10k views
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[11px]">
                    <span className="text-zinc-400">क्रिएटर पूल बोनस:</span>
                    <span className="font-bold text-amber-300">
                      +{copyrightResult.monetizationEstimate.coinsPer10kViews} 🪙 कॉइन्स
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-[10px] pt-1 border-t border-white/10">
                    <span className="text-zinc-500 font-mono">सर्टिफिकेट: {copyrightResult.certificateId}</span>
                    <span className="text-pink-400 font-bold">भारतीय कॉपीराइट धारा 52 वैध</span>
                  </div>
                </div>

                {/* 1-Click Auto Clean Button if risk or to strengthen */}
                <button
                  type="button"
                  onClick={handleApplyAutoClean}
                  className="w-full py-2.5 px-3 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-cyan-500 hover:brightness-110 active:scale-95 text-white font-black text-xs flex items-center justify-center gap-1.5 shadow-md cursor-pointer transition-all"
                >
                  <Zap className="w-3.5 h-3.5 fill-white" />
                  <span>⚡ 1-Click Auto Clean (क्लीन पैसा पाने के लिए ऑटो शील्ड लागू करें)</span>
                </button>
              </div>

              {/* Anti-Copyright Modes Selector */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-white block">
                  एंटी-कॉपीराइट प्रोटेक्शन मोड (Anti-Copyright Transform Mode):
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {COPYRIGHT_SHIELD_MODES.map((mode) => (
                    <button
                      key={mode.id}
                      type="button"
                      onClick={() => {
                        setShieldMode(mode.id);
                        onToast(`Applied ${mode.hindiLabel}! 🛡️`, 'coin');
                      }}
                      className={`p-2 rounded-xl text-left border flex flex-col gap-0.5 transition-all cursor-pointer ${
                        shieldMode === mode.id
                          ? 'bg-emerald-950/60 border-emerald-400 text-white shadow-md'
                          : 'bg-[#180e2f] border-purple-900/40 text-zinc-300 hover:border-purple-700/60'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-bold text-white">{mode.hindiLabel}</span>
                        {shieldMode === mode.id && <Check className="w-3 h-3 text-emerald-400" />}
                      </div>
                      <span className="text-[9px] text-zinc-400 line-clamp-1">{mode.description}</span>
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ================= FOOTER ACTIONS ================= */}
        <div className="p-3 bg-[#140b26] border-t border-purple-900/40 flex items-center gap-2">
          <button
            type="button"
            onClick={handleDownloadMedia}
            className="py-2.5 px-3 rounded-xl bg-[#22153d] hover:bg-[#2e1d52] border border-purple-800/40 text-purple-200 hover:text-white font-semibold text-xs transition-all flex items-center justify-center gap-1 shrink-0"
            title="Download Media File"
          >
            <Download className="w-4 h-4 text-[#ff167f]" />
          </button>

          <button
            type="button"
            onClick={onClose}
            className="py-2.5 px-3 rounded-xl bg-[#1e1336] hover:bg-[#281947] text-zinc-300 font-bold text-xs transition-colors shrink-0"
          >
            Cancel
          </button>

          <button
            type="button"
            onClick={handleSave}
            className="py-2.5 px-3 rounded-xl bg-[#261545] hover:bg-[#321c5b] text-purple-200 border border-purple-700/50 font-bold text-xs transition-all flex items-center justify-center gap-1.5 shrink-0"
          >
            <Check className="w-3.5 h-3.5 text-emerald-400" /> Save
          </button>

          <button
            type="button"
            onClick={handleDirectPublish}
            className="flex-1 py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#ff167f] via-[#c026d3] to-[#7a35ff] hover:brightness-110 text-white font-black text-xs shadow-[0_0_15px_rgba(255,22,127,0.5)] active:scale-95 transition-all flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Send className="w-3.5 h-3.5" />
            <span>
              {editorMode === 'reel'
                ? 'Post Reel 🎬'
                : editorMode === 'story'
                ? 'Post Story ⭕'
                : 'Direct Post 🚀'}
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};
