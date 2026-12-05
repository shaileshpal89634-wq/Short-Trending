import React, { useState, useRef, useEffect } from 'react';
import {
  Camera,
  Film,
  Upload,
  Music,
  Radio,
  Sliders,
  Sparkles,
  Zap,
  CheckCircle2,
  Layers,
  MapPin,
  Share2,
  Eye,
  AlertCircle,
  X,
  Plus,
  ArrowRight,
  ArrowLeft,
  Hash,
  Download,
  ShieldCheck,
  Check,
  Tag,
  Clock,
  Image as ImageIcon,
  Scissors,
  DollarSign,
  AlertTriangle,
  Play,
  RotateCw,
  Volume2,
  VolumeX,
  Trash2,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { CameraStudioModal } from './CameraStudioModal';
import { StoryCreatorModal } from './StoryCreatorModal';
import { EditorSettings } from './VideoEditorModal';
import { DEFAULT_SOUNDS } from '../data/sampleVideos';
import { PostItem } from '../types';
import { runCopyrightRiskScan, CopyrightCheckResult } from '../utils/copyrightShield';
import { WalletApiService } from '../services/walletApi';
import {
  ANDROID_AUDIO_ACCEPT,
  ANDROID_MEDIA_ACCEPT,
  ANDROID_VIDEO_ACCEPT,
  AUDIO_LANGUAGES,
  isVideoFile,
} from '../utils/mediaAudioSync';

interface CreateViewProps {
  onOpenEditorWithFile: (file: File) => void;
  onOpenEditorWithMedia?: (file: File | null, url?: string, mode?: 'reel' | 'post' | 'story') => void;
  onOpenPlayStoreModal?: () => void;
  onPublish: (postData: {
    file: File | null;
    caption: string;
    hashtags: string;
    privacy: 'Public' | 'Followers' | 'Private';
    soundTitle: string;
    editorSettings?: EditorSettings;
  }) => void;
  onToast: (msg: string, type?: 'success' | 'error' | 'info' | 'coin') => void;
  initialSoundTitle?: string;
  initialBackgroundMusic?: {
    title: string;
    audioUrl?: string;
    synthPattern?: number[];
  } | null;
  initialEditorSettings?: EditorSettings | null;
  initialHashtags?: string;
  onOpenMusicModal?: () => void;
  onOpenApnaMusic?: () => void;
  onOpenCompetitions?: () => void;
  onOpenBulkSeriesUpload?: () => void;
  onViewFeed?: () => void;
  onOpenShareModal?: (post: Partial<PostItem>) => void;
  currentUser?: { username: string; name: string; avatarUrl?: string };
}

// Preset Recent Media
const RECENT_MEDIA_ITEMS = [
  {
    id: 'm1',
    thumb: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=500&auto=format&fit=crop&q=80',
    duration: '0:45',
    type: 'video',
    title: 'Bhojpuri Dance Set',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
  },
  {
    id: 'm2',
    thumb: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=500&auto=format&fit=crop&q=80',
    duration: '1:20',
    type: 'video',
    title: 'Sunset Highway Ride',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
  },
  {
    id: 'm3',
    thumb: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=500&auto=format&fit=crop&q=80',
    duration: '0:32',
    type: 'video',
    title: 'Studio Mic Check',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
  },
  {
    id: 'm4',
    thumb: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=500&auto=format&fit=crop&q=80',
    duration: '0:12',
    type: 'video',
    title: 'Dance Hookstep',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoy.mp4',
  },
  {
    id: 'm5',
    thumb: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=500&auto=format&fit=crop&q=80',
    duration: '0:36',
    type: 'video',
    title: 'Friends Backstage',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
  },
  {
    id: 'm6',
    thumb: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=500&auto=format&fit=crop&q=80',
    duration: '1:12',
    type: 'video',
    title: 'Concert Night',
    videoUrl: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
  },
];

export const CreateView: React.FC<CreateViewProps> = ({
  onOpenEditorWithFile,
  onOpenEditorWithMedia,
  onOpenPlayStoreModal,
  onPublish,
  onToast,
  initialSoundTitle,
  initialBackgroundMusic,
  initialEditorSettings,
  initialHashtags,
  onOpenMusicModal,
  onOpenApnaMusic,
  onOpenCompetitions,
  onOpenBulkSeriesUpload,
  onViewFeed,
  onOpenShareModal,
  currentUser = { username: 'shailesh_pal', name: 'Shailesh Pal' },
}) => {
  // Navigation step inside Create: 'select' -> 'details' -> 'success'
  const [step, setStep] = useState<'select' | 'details' | 'success'>('select');

  // Creation Mode: 'reel' | 'video' | 'post' | 'story'
  const [mode, setMode] = useState<'reel' | 'video' | 'post' | 'story'>('reel');

  // Media state
  const [selectedMediaIds, setSelectedMediaIds] = useState<string[]>(['m1']);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [customPreviewUrl, setCustomPreviewUrl] = useState<string | null>(null);
  const [detectedDurationSec, setDetectedDurationSec] = useState<number | null>(null);
  const [uploadSizeTier, setUploadSizeTier] = useState<'100MB' | '500MB' | '1GB' | '2GB'>('2GB');

  useEffect(() => {
    WalletApiService.getUploadLimits().then((limits) => {
      if (
        limits?.activeTier === '100MB' ||
        limits?.activeTier === '500MB' ||
        limits?.activeTier === '1GB' ||
        limits?.activeTier === '2GB'
      ) {
        setUploadSizeTier(limits.activeTier);
      }
    });
  }, []);

  const maxUploadMb =
    uploadSizeTier === '100MB' ? 100 : uploadSizeTier === '500MB' ? 500 : uploadSizeTier === '1GB' ? 1024 : 2048;

  const handleChangeUploadTier = async (tier: '100MB' | '500MB' | '1GB' | '2GB') => {
    setUploadSizeTier(tier);
    const maxMb = tier === '100MB' ? 100 : tier === '500MB' ? 500 : tier === '1GB' ? 1024 : 2048;
    await WalletApiService.updateUploadLimits(tier);
    onToast(`Upload Limit set to ${maxMb >= 1024 ? `${maxMb / 1024} GB` : `${maxMb} MB`} (${tier === '2GB' ? '500 MB+ Pro' : tier})`, 'success');
  };

  // Form Details (Screen 4)
  const [title, setTitle] = useState('मेरा नया भोजपुरी डांस वीडियो🔥');
  const [description, setDescription] = useState(
    'नमस्कार दोस्तो! हमारे Trending Shorts चैनल पर आपका स्वागत है। वीडियो पसंद आए तो Like, Share और Follow करें। #Trending #Bhojpuri #ViralShorts'
  );
  const [tagsList, setTagsList] = useState<string[]>([
    '#Trending',
    '#Bhojpuri',
    '#Viral',
    '#Dance',
    '#Shorts',
  ]);
  const [newTagInput, setNewTagInput] = useState('');
  const [keywords, setKeywords] = useState('Bhojpuri Dance, New Song, Viral Video');
  const [location, setLocation] = useState('Patna, Bihar, India');
  const [soundTitle, setSoundTitle] = useState(initialSoundTitle || 'Original Audio');
  const [preserveOriginalAudio, setPreserveOriginalAudio] = useState<boolean>(true);
  const [originalAudioVolume, setOriginalAudioVolume] = useState<number>(1);
  const [audioLanguage, setAudioLanguage] = useState<string>('Auto / All Languages');
  const [backgroundMusicTitle, setBackgroundMusicTitle] = useState<string>(initialBackgroundMusic?.title || '');
  const [backgroundMusicUrl, setBackgroundMusicUrl] = useState<string>(initialBackgroundMusic?.audioUrl || '');
  const [backgroundMusicSynthPattern, setBackgroundMusicSynthPattern] = useState<number[] | undefined>(
    initialBackgroundMusic?.synthPattern
  );
  const [backgroundMusicVolume, setBackgroundMusicVolume] = useState<number>(0.35);

  useEffect(() => {
    if (initialBackgroundMusic) {
      setBackgroundMusicTitle(initialBackgroundMusic.title || '');
      setBackgroundMusicUrl(initialBackgroundMusic.audioUrl || '');
      setBackgroundMusicSynthPattern(initialBackgroundMusic.synthPattern);
    }
  }, [initialBackgroundMusic]);

  useEffect(() => {
    if (initialEditorSettings) {
      if (typeof initialEditorSettings.preserveOriginalAudio === 'boolean') {
        setPreserveOriginalAudio(initialEditorSettings.preserveOriginalAudio);
      }
      if (typeof initialEditorSettings.originalAudioVolume === 'number') {
        setOriginalAudioVolume(initialEditorSettings.originalAudioVolume);
      }
      if (initialEditorSettings.audioLanguage) {
        setAudioLanguage(initialEditorSettings.audioLanguage);
      }
      if (initialEditorSettings.backgroundMusicTitle !== undefined) {
        setBackgroundMusicTitle(initialEditorSettings.backgroundMusicTitle || '');
      }
      if (initialEditorSettings.backgroundMusicUrl !== undefined) {
        setBackgroundMusicUrl(initialEditorSettings.backgroundMusicUrl || '');
      }
      if (typeof initialEditorSettings.backgroundMusicVolume === 'number') {
        setBackgroundMusicVolume(initialEditorSettings.backgroundMusicVolume);
      }
    }
  }, [initialEditorSettings]);

  // 🛡️ Real-time Copyright & Clean Money status
  const [copyrightResult, setCopyrightResult] = useState<CopyrightCheckResult>(() =>
    runCopyrightRiskScan(soundTitle, 0, 30, 'safe_pitch')
  );

  // Modals
  const [cameraModalOpen, setCameraModalOpen] = useState(false);
  const [storyCreatorOpen, setStoryCreatorOpen] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const bgAudioInputRef = useRef<HTMLInputElement>(null);

  // Active media item
  const activeMediaItem = RECENT_MEDIA_ITEMS.find((m) => m.id === selectedMediaIds[0]) || RECENT_MEDIA_ITEMS[0];
  const activeThumbnail = customPreviewUrl || activeMediaItem.thumb;
  const activeVideoUrl = customPreviewUrl || activeMediaItem.videoUrl;

  // Toggle selection
  const handleToggleSelectMedia = (id: string) => {
    setSelectedMediaIds((prev) => {
      if (prev.includes(id)) {
        if (prev.length === 1) return prev;
        return prev.filter((item) => item !== id);
      } else {
        return [...prev, id];
      }
    });
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const sizeMb = file.size / (1024 * 1024);
      if (sizeMb > maxUploadMb) {
        onToast(
          `फ़ाइल का आकार ${sizeMb.toFixed(1)} MB है! वर्तमान सीमा ${maxUploadMb} MB है (ऊपर 2GB / 500MB+ चुनें)।`,
          'error'
        );
        return;
      }
      setUploadedFile(file);
      const url = URL.createObjectURL(file);
      setCustomPreviewUrl(url);
      setDetectedDurationSec(null);

      if (isVideoFile(file)) {
        // Keep complete original video audio automatically on every upload
        setPreserveOriginalAudio(true);
        if (originalAudioVolume <= 0) setOriginalAudioVolume(1);
        setSoundTitle('Original Audio');

        const probe = document.createElement('video');
        probe.preload = 'metadata';
        probe.onloadedmetadata = () => {
          const secs = Math.round(probe.duration || 0);
          setDetectedDurationSec(secs);
          const mins = Math.floor(secs / 60);
          const rem = secs % 60;
          const durText = `${mins}:${rem < 10 ? '0' : ''}${rem}`;
          if (secs >= 300) {
            setMode('video');
            onToast(`5+ Min Long Video (${durText} • ${sizeMb.toFixed(1)} MB) Original Audio Ready! 🎬🔊`, 'success');
          } else {
            onToast(`Video loaded (${durText} • ${sizeMb.toFixed(1)} MB) with Full Original Audio! 🎬🔊`, 'success');
          }
        };
        probe.src = url;
      } else {
        setMode('post');
        onToast(`Photo loaded (${sizeMb.toFixed(1)} MB / ${maxUploadMb} MB Limit)! 📸`, 'success');
      }
    }
  };

  const handleBgMusicUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const cleanName = file.name.replace(/\.[^/.]+$/, '');
    setBackgroundMusicTitle(cleanName);
    setBackgroundMusicUrl(url);
    setBackgroundMusicSynthPattern(undefined);
    onToast(`Background music "${cleanName}" added separately (Original video audio preserved)! 🎵`, 'success');
  };

  // Launch the Full Video & Reel Editor Studio
  const handleOpenEditor = (targetMode?: 'reel' | 'post' | 'story') => {
    const selectedMode = targetMode || (mode === 'story' ? 'story' : mode === 'post' ? 'post' : 'reel');
    if (onOpenEditorWithMedia) {
      onOpenEditorWithMedia(uploadedFile, activeVideoUrl, selectedMode);
    } else if (uploadedFile) {
      onOpenEditorWithFile(uploadedFile);
    } else {
      onToast('Opening Video & Reel Editor Studio... 🎨✨', 'info');
    }
  };

  const handleRemoveTag = (tagToRemove: string) => {
    setTagsList((prev) => prev.filter((t) => t !== tagToRemove));
  };

  const handleAddTag = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTagInput.trim()) return;
    const formatted = newTagInput.startsWith('#') ? newTagInput.trim() : `#${newTagInput.trim()}`;
    if (!tagsList.includes(formatted)) {
      setTagsList((prev) => [...prev, formatted]);
    }
    setNewTagInput('');
  };

  const handlePublishSubmit = () => {
    setIsPublishing(true);

    const effectiveSoundTitle = preserveOriginalAudio
      ? backgroundMusicTitle
        ? `Original Audio + ${backgroundMusicTitle}`
        : soundTitle || 'Original Audio'
      : backgroundMusicTitle || soundTitle || 'Original Audio';

    const mergedEditorSettings: EditorSettings = {
      ...(initialEditorSettings || {
        rotation: 0,
        objectFit: 'cover',
        playbackSpeed: 1,
        filter: 'none',
        overlayText: '',
        textColor: '#ffffff',
        sticker: '',
        volume: originalAudioVolume,
        trimStart: 0,
        trimEnd: 100,
      }),
      volume: originalAudioVolume,
      soundtrackVolume: backgroundMusicVolume,
      soundTitle: effectiveSoundTitle,
      preserveOriginalAudio,
      originalAudioVolume,
      backgroundMusicTitle: backgroundMusicTitle || undefined,
      backgroundMusicUrl: backgroundMusicUrl || undefined,
      backgroundMusicSynthPattern,
      backgroundMusicVolume,
      audioLanguage,
    };

    setTimeout(() => {
      onPublish({
        file: uploadedFile,
        caption: `${title}\n\n${description}`,
        hashtags: tagsList.join(' '),
        privacy: 'Public',
        soundTitle: effectiveSoundTitle,
        editorSettings: mergedEditorSettings,
      });

      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.6 },
        colors: ['#ff167f', '#c026d3', '#fbbf24', '#10b981'],
      });

      setIsPublishing(false);
      setStep('success');
      onToast('🎉 Your post has been published with Clean Monetization Active! +5 🪙', 'coin');
    }, 800);
  };

  // =========================================================================
  // STEP 3: SUCCESS SCREEN
  // =========================================================================
  if (step === 'success') {
    return (
      <div className="w-full max-w-lg mx-auto p-4 sm:p-5 space-y-5 animate-in fade-in duration-200 text-center">
        <div className="py-8 flex flex-col items-center justify-center space-y-4">
          <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-[#ff167f] to-[#7a35ff] p-1 shadow-[0_0_30px_rgba(255,22,127,0.5)]">
            <div className="w-full h-full rounded-full bg-[#100720] flex items-center justify-center text-white">
              <Check className="w-10 h-10 stroke-[3] text-pink-400" />
            </div>
          </div>

          <div>
            <h2 className="text-xl sm:text-2xl font-black text-white">
              Your post has been published!
            </h2>
            <p className="text-xs text-zinc-400 mt-1">
              Your video is live on Trending Shorts with 100% Clean Monetization.
            </p>
          </div>

          {/* Clean Monetization Badge */}
          <div className="px-4 py-2 rounded-2xl bg-emerald-950/70 border border-emerald-500/50 flex items-center gap-2 max-w-xs mx-auto">
            <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
            <div className="text-left">
              <span className="text-[11px] font-bold text-emerald-300 block">
                100% Clean Paisa Certified
              </span>
              <span className="text-[9px] text-zinc-400">Zero Copyright Claim • Cash Payout Active</span>
            </div>
          </div>

          <div className="w-full space-y-2.5 max-w-xs pt-2">
            <button
              onClick={() => {
                if (onViewFeed) onViewFeed();
              }}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#ff167f] via-[#c026d3] to-[#7a35ff] text-white font-black text-sm shadow-xl shadow-pink-500/30 hover:brightness-110 active:scale-95 transition-all cursor-pointer"
            >
              View Post on Feed 🚀
            </button>

            <button
              onClick={() => {
                setStep('select');
                if (onViewFeed) onViewFeed();
              }}
              className="w-full py-3 rounded-2xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs active:scale-95 transition-all cursor-pointer"
            >
              Back to Home
            </button>
          </div>
        </div>

        {/* Similar Posts strip */}
        <div className="pt-4 border-t border-purple-900/30 text-left">
          <div className="flex items-center justify-between mb-3 px-1">
            <span className="text-xs font-black text-white">Similar Posts</span>
            <span className="text-[11px] text-pink-400 font-bold">See All &gt;</span>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {RECENT_MEDIA_ITEMS.slice(0, 3).map((item) => (
              <div
                key={item.id}
                className="relative rounded-2xl overflow-hidden aspect-[9/14] bg-black group cursor-pointer"
              >
                <img src={item.thumb} alt={item.title} className="w-full h-full object-cover" />
                <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded-md bg-black/75 text-[9px] font-bold text-white">
                  {item.duration}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // STEP 2: PUBLISH / ADD DETAILS PAGE
  // =========================================================================
  if (step === 'details') {
    return (
      <div className="w-full max-w-lg mx-auto p-4 sm:p-5 space-y-4 animate-in fade-in duration-200">
        {/* Top Header */}
        <div className="flex items-center justify-between pb-2 border-b border-purple-900/40">
          <button
            onClick={() => setStep('select')}
            className="flex items-center gap-1.5 text-xs font-bold text-white/80 hover:text-white transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Add Details</span>
          </button>
          <span className="text-[11px] font-bold text-pink-400">Step 2 of 2</span>
        </div>

        {/* Thumbnail Preview with Edit Video & Change Cover buttons */}
        <div className="relative rounded-2xl overflow-hidden bg-black/60 border border-purple-800/40 p-2.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="relative">
              <img
                src={activeThumbnail}
                alt="Thumbnail"
                className="w-20 h-16 rounded-xl object-cover ring-1 ring-white/10"
              />
              <span className="absolute bottom-1 right-1 px-1 py-0.2 bg-black/80 text-[8px] text-white font-bold rounded">
                Cover
              </span>
            </div>
            <div>
              <span className="text-[10px] text-white/50 block font-semibold uppercase">Cover Thumbnail</span>
              <span className="text-xs font-bold text-white truncate max-w-[150px] block">
                {title}
              </span>
              <span className="text-[10px] text-emerald-400 font-bold flex items-center gap-1 mt-0.5">
                <ShieldCheck className="w-3 h-3" /> Clean Monetization Ready
              </span>
            </div>
          </div>

          <div className="flex flex-col gap-1.5 shrink-0">
            {/* ✂️ Prominent Edit Video & Effects button! */}
            <button
              type="button"
              onClick={() => handleOpenEditor()}
              className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#ff167f] to-[#7a35ff] hover:brightness-110 text-white text-[11px] font-black flex items-center gap-1 shadow-md active:scale-95 cursor-pointer"
            >
              <Scissors className="w-3 h-3" />
              <span>एडिट करें (Edit)</span>
            </button>

            <label className="px-3 py-1 rounded-xl bg-purple-900/50 hover:bg-purple-900 border border-purple-600/50 text-white text-[10px] font-bold transition-all text-center active:scale-95 cursor-pointer">
              <input type="file" accept="image/*" onChange={handleFileUpload} className="hidden" />
              <span>Cover Photo</span>
            </label>
          </div>
        </div>

        {/* 🛡️ AUTOMATIC COPYRIGHT & CLEAN MONEY MONETIZATION CARD */}
        <div className="p-3 rounded-2xl bg-gradient-to-br from-emerald-950/70 via-[#0c1f15] to-[#160a2c] border border-emerald-500/50 space-y-2 shadow-lg">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-7 h-7 rounded-lg bg-emerald-500 text-white flex items-center justify-center shadow">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div>
                <span className="text-xs font-black text-white flex items-center gap-1.5">
                  ऑटो कॉपीराइट शील्ड (Zero Strike Risk)
                  <span className="text-[9px] px-1.5 py-0.2 rounded-full bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-400/30">
                    100% Clean
                  </span>
                </span>
                <p className="text-[10px] text-zinc-300">
                  {copyrightResult.statusText}
                </p>
              </div>
            </div>
          </div>

          <div className="p-2 rounded-xl bg-black/40 border border-emerald-500/30 flex items-center justify-between text-[11px]">
            <div>
              <span className="text-zinc-400 block text-[10px]">क्लीन मोनेटाइजेशन कमाई:</span>
              <span className="font-black text-emerald-300">
                {copyrightResult.monetizationEstimate.inrPer10kViews} / 10k views
              </span>
            </div>
            <div className="text-right">
              <span className="text-zinc-400 block text-[10px]">लीगल प्रोटेक्शन:</span>
              <span className="text-pink-300 font-bold text-[10px]">धारा 52 फेयर-यूज़ सर्टिफाइड</span>
            </div>
          </div>

          <div className="flex items-center justify-between pt-0.5">
            <span className="text-[10px] text-zinc-400 font-mono">
              Cert: {copyrightResult.certificateId}
            </span>
            <button
              type="button"
              onClick={() => handleOpenEditor('reel')}
              className="text-[10px] text-cyan-300 font-bold hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>ऑडियो ट्यून करें &gt;</span>
            </button>
          </div>
        </div>

        {/* Title Input */}
        <div>
          <div className="flex items-center justify-between text-xs font-bold text-white mb-1">
            <span>Title *</span>
            <span className="text-[10px] text-zinc-400">{title.length}/100</span>
          </div>
          <input
            type="text"
            required
            maxLength={100}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="वीडियो का शीर्षक लिखें..."
            className="w-full bg-[#140827] border border-purple-800/50 rounded-2xl px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#ff167f]"
          />
        </div>

        {/* Description Input */}
        <div>
          <div className="flex items-center justify-between text-xs font-bold text-white mb-1">
            <span>Description *</span>
            <span className="text-[10px] text-zinc-400">{description.length}/5000</span>
          </div>
          <textarea
            rows={3}
            maxLength={5000}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="वीडियो के बारे में लिखें..."
            className="w-full bg-[#140827] border border-purple-800/50 rounded-2xl px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#ff167f] resize-none"
          />
        </div>

        {/* Hashtags Chips */}
        <div>
          <span className="text-xs font-bold text-white block mb-1.5">Hashtags</span>
          <div className="flex flex-wrap gap-1.5 items-center">
            {tagsList.map((tag) => (
              <span
                key={tag}
                className="px-2.5 py-1 rounded-xl bg-[#261047] border border-purple-600/40 text-purple-200 text-xs font-bold flex items-center gap-1 shadow-sm"
              >
                <span>{tag}</span>
                <button
                  type="button"
                  onClick={() => handleRemoveTag(tag)}
                  className="hover:text-rose-400"
                >
                  <X className="w-3 h-3" />
                </button>
              </span>
            ))}

            <form onSubmit={handleAddTag} className="inline-flex items-center">
              <input
                type="text"
                value={newTagInput}
                onChange={(e) => setNewTagInput(e.target.value)}
                placeholder="+ Add"
                className="w-20 bg-[#120624] border border-dashed border-purple-700/60 rounded-xl px-2 py-1 text-xs text-white placeholder-zinc-500 focus:outline-none"
              />
            </form>
          </div>
        </div>

        {/* Location & Dual-Track Audio Controls */}
        <div className="p-3 rounded-2xl bg-[#140827] border border-purple-800/40 space-y-3 text-xs">
          <div className="flex items-center justify-between gap-2 pb-2 border-b border-purple-900/40">
            <div>
              <span className="text-[10px] text-white/50 block font-semibold">Location</span>
              <span className="text-white font-bold truncate block">{location}</span>
            </div>
            <div className="text-right">
              <span className="text-[10px] text-white/50 block font-semibold">Audio Language</span>
              <select
                value={audioLanguage}
                onChange={(e) => setAudioLanguage(e.target.value)}
                className="bg-[#1b0b33] border border-purple-700/50 rounded-lg px-2 py-1 text-[11px] text-white focus:outline-none"
              >
                {AUDIO_LANGUAGES.map((lang) => (
                  <option key={lang} value={lang}>
                    {lang}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* 1. Original Video Audio (Preserved & Volume Controlled) */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                {preserveOriginalAudio && originalAudioVolume > 0 ? (
                  <Volume2 className="w-3.5 h-3.5 text-emerald-400" />
                ) : (
                  <VolumeX className="w-3.5 h-3.5 text-rose-400" />
                )}
                <span>Original Video Audio (Full Sound Preserved)</span>
              </span>
              <button
                type="button"
                onClick={() => setPreserveOriginalAudio((p) => !p)}
                className={`px-2 py-0.5 rounded-full text-[10px] font-black cursor-pointer ${
                  preserveOriginalAudio
                    ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/40'
                    : 'bg-white/10 text-zinc-400'
                }`}
              >
                {preserveOriginalAudio ? 'ON' : 'OFF'}
              </button>
            </div>
            <div className="flex items-center gap-2">
              <input
                type="range"
                min="0"
                max="1"
                step="0.05"
                value={originalAudioVolume}
                onChange={(e) => {
                  const val = Number(e.target.value);
                  setOriginalAudioVolume(val);
                  if (val > 0 && !preserveOriginalAudio) setPreserveOriginalAudio(true);
                }}
                className="flex-1 accent-[#ff167f] h-1.5 bg-purple-950 rounded-lg cursor-pointer"
              />
              <span className="font-mono text-[11px] text-pink-300 font-bold w-9 text-right">
                {Math.round(originalAudioVolume * 100)}%
              </span>
            </div>
          </div>

          {/* 2. Optional Background Music (Separate Track - Never Replaces Original Audio) */}
          <div className="pt-2 border-t border-purple-900/40 space-y-2">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <span className="text-[10px] text-white/60 block font-semibold">
                  Optional Background Music (Separate Track)
                </span>
                <span className="text-pink-300 font-bold truncate block">
                  🎵 {backgroundMusicTitle || 'None (Original Video Audio Only)'}
                </span>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                {onOpenMusicModal && (
                  <button
                    type="button"
                    onClick={onOpenMusicModal}
                    className="px-2.5 py-1 rounded-lg bg-purple-700/70 hover:bg-purple-600 text-white text-[10px] font-bold cursor-pointer"
                  >
                    Music Hub
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => bgAudioInputRef.current?.click()}
                  className="px-2.5 py-1 rounded-lg bg-emerald-700/70 hover:bg-emerald-600 text-white text-[10px] font-bold cursor-pointer"
                >
                  Upload Audio
                </button>
                {backgroundMusicTitle && (
                  <button
                    type="button"
                    onClick={() => {
                      setBackgroundMusicTitle('');
                      setBackgroundMusicUrl('');
                      setBackgroundMusicSynthPattern(undefined);
                    }}
                    className="p-1 rounded-lg bg-rose-500/20 text-rose-300 hover:bg-rose-500/30 cursor-pointer"
                    title="Remove Background Music"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <input
              ref={bgAudioInputRef}
              type="file"
              accept={ANDROID_AUDIO_ACCEPT}
              onChange={handleBgMusicUpload}
              className="hidden"
            />

            {(backgroundMusicTitle || backgroundMusicUrl) && (
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-emerald-300 font-semibold shrink-0">BG Vol:</span>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.05"
                  value={backgroundMusicVolume}
                  onChange={(e) => setBackgroundMusicVolume(Number(e.target.value))}
                  className="flex-1 accent-emerald-400 h-1.5 bg-purple-950 rounded-lg cursor-pointer"
                />
                <span className="font-mono text-[11px] text-emerald-300 font-bold w-9 text-right">
                  {Math.round(backgroundMusicVolume * 100)}%
                </span>
              </div>
            )}
          </div>
        </div>

        {/* Bottom Buttons: Save Draft & Publish */}
        <div className="flex items-center gap-2 pt-2">
          <button
            type="button"
            onClick={() => {
              onToast('Saved to Drafts! 📑', 'info');
              setStep('select');
            }}
            className="w-1/3 py-3 rounded-2xl bg-white/10 hover:bg-white/15 text-white font-bold text-xs active:scale-95 transition-all cursor-pointer"
          >
            Save Draft
          </button>

          <button
            type="button"
            disabled={isPublishing}
            onClick={handlePublishSubmit}
            className="flex-1 py-3.5 rounded-2xl bg-gradient-to-r from-[#ff167f] via-[#c026d3] to-[#7a35ff] hover:brightness-110 active:scale-95 text-white font-black text-xs sm:text-sm shadow-xl shadow-pink-500/30 flex items-center justify-center gap-2 transition-all cursor-pointer disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4" />
            <span>{isPublishing ? 'Publishing...' : 'Publish with Clean Money 🚀'}</span>
          </button>
        </div>
      </div>
    );
  }

  // =========================================================================
  // STEP 1: CREATE / UPLOAD WORKSPACE
  // =========================================================================
  return (
    <div className="w-full max-w-lg mx-auto p-4 sm:p-5 space-y-4 animate-in fade-in duration-200">
      {/* Top Header */}
      <div className="flex items-center justify-between gap-2 pb-1">
        <div>
          <h1 className="text-base sm:text-lg font-black text-white flex items-center gap-1.5">
            <span>Instagram Upload Studio</span>
          </h1>
          <span className="text-[10px] text-emerald-300 font-bold">
            🤖 Auto-Pilot Active • 5+ Min Video & 500MB+ Ready
          </span>
        </div>
        <div className="flex items-center gap-1.5 shrink-0">
          {/* 100MB / 500MB / 1GB / 2GB (500MB+) Upload Size Selector */}
          <div className="flex items-center bg-[#150a29] border border-purple-700/50 rounded-full p-0.5 text-[9px] font-black">
            {(['500MB', '1GB', '2GB'] as const).map((tier) => (
              <button
                key={tier}
                type="button"
                onClick={() => handleChangeUploadTier(tier)}
                className={`px-1.5 py-1 rounded-full transition-all cursor-pointer ${
                  uploadSizeTier === tier
                    ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white shadow-sm'
                    : 'text-zinc-400 hover:text-white'
                }`}
                title={`${tier} Upload Limit`}
              >
                {tier === '2GB' ? '500MB+' : tier}
              </button>
            ))}
          </div>

          <button
            onClick={() => setCameraModalOpen(true)}
            className="px-2.5 py-1.5 rounded-full bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white text-xs font-bold flex items-center gap-1 shadow-md hover:brightness-110 active:scale-95 transition-all cursor-pointer"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>Camera</span>
          </button>
        </div>
      </div>

      {/* 4 Instagram Mode Cards: [Reel] [5+ Min Video] [Photo] [Story] */}
      <div className="grid grid-cols-4 gap-2">
        {/* 1. Reel */}
        <button
          onClick={() => {
            setMode('reel');
            onToast('Reel Mode (9:16 Full Screen • Auto-Music & Effects)', 'info');
          }}
          className={`p-2.5 rounded-2xl border flex flex-col items-center justify-center gap-1 transition-all active:scale-95 cursor-pointer shadow-md ${
            mode === 'reel'
              ? 'bg-gradient-to-br from-[#ff167f] to-[#b5179e] text-white border-pink-400 ring-2 ring-pink-500/40'
              : 'bg-[#150a29] hover:bg-[#200f3e] border-purple-800/40 text-purple-200'
          }`}
        >
          <Film className="w-5 h-5" />
          <span className="text-[11px] font-black">Reel</span>
          <span className="text-[8px] opacity-80">9:16 Short</span>
        </button>

        {/* 2. 5+ Min Long Video */}
        <button
          onClick={() => {
            setMode('video');
            onToast('5+ Min Long Video Mode (500 MB+ up to 2 GB Supported!)', 'info');
          }}
          className={`p-2.5 rounded-2xl border flex flex-col items-center justify-center gap-1 transition-all active:scale-95 cursor-pointer shadow-md ${
            mode === 'video'
              ? 'bg-gradient-to-br from-[#7a35ff] to-[#4c1d95] text-white border-purple-400 ring-2 ring-purple-500/40'
              : 'bg-[#150a29] hover:bg-[#200f3e] border-purple-800/40 text-purple-200'
          }`}
        >
          <Clock className="w-5 h-5 text-cyan-300" />
          <span className="text-[11px] font-black">Video 5m+</span>
          <span className="text-[8px] opacity-80">500MB+ HD</span>
        </button>

        {/* 3. Photo Upload */}
        <button
          onClick={() => {
            setMode('post');
            onToast('Instagram Photo Post Mode (1:1 / 4:5 HD)', 'info');
          }}
          className={`p-2.5 rounded-2xl border flex flex-col items-center justify-center gap-1 transition-all active:scale-95 cursor-pointer shadow-md ${
            mode === 'post'
              ? 'bg-gradient-to-br from-[#3b82f6] to-[#1d4ed8] text-white border-blue-400 ring-2 ring-blue-500/40'
              : 'bg-[#150a29] hover:bg-[#200f3e] border-purple-800/40 text-purple-200'
          }`}
        >
          <ImageIcon className="w-5 h-5" />
          <span className="text-[11px] font-black">Photo</span>
          <span className="text-[8px] opacity-80">Feed Post</span>
        </button>

        {/* 4. Story */}
        <button
          onClick={() => setStoryCreatorOpen(true)}
          className={`p-2.5 rounded-2xl border flex flex-col items-center justify-center gap-1 transition-all active:scale-95 cursor-pointer shadow-md ${
            mode === 'story'
              ? 'bg-gradient-to-br from-[#f59e0b] to-[#ea580c] text-white border-amber-400 ring-2 ring-amber-500/40'
              : 'bg-gradient-to-br from-[#f59e0b]/20 to-[#ff167f]/20 hover:from-[#f59e0b]/30 border-amber-400/40 text-amber-300'
          }`}
        >
          <div className="w-5 h-5 rounded-full border-2 border-amber-300 flex items-center justify-center text-[10px]">
            ⭕
          </div>
          <span className="text-[11px] font-black">Story 🌟</span>
          <span className="text-[8px] opacity-80">24h Status</span>
        </button>
      </div>

      {/* Instagram-style 1-Tap Upload Dropzone (Video 5+ Min / Photo / Reel / Story) */}
      <div
        onClick={() => fileInputRef.current?.click()}
        className="p-3.5 rounded-2xl border-2 border-dashed border-pink-500/50 bg-gradient-to-r from-[#1a0b30] via-[#140826] to-[#1c0929] hover:border-pink-400 transition-all cursor-pointer flex items-center justify-between gap-3"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#ff167f] to-[#7a35ff] flex items-center justify-center text-white shrink-0 shadow-lg">
            <Upload className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <div className="text-xs font-black text-white truncate">
              {mode === 'post'
                ? '📸 गैलरी से फोटो अपलोड करें (Photo Upload)'
                : mode === 'video'
                ? '🎬 5+ मिनट लंबा वीडियो अपलोड करें (500MB+ / 2GB)'
                : '📱 गैलरी से रील / वीडियो / फोटो चुनें'}
            </div>
            <div className="text-[10px] text-zinc-300">
              Limit: {maxUploadMb >= 1024 ? `${(maxUploadMb / 1024).toFixed(0)} GB (500MB+)` : `${maxUploadMb} MB`} • Auto Thumbnail, Auto Ads & Zero Control
            </div>
          </div>
        </div>
        <span className="px-2.5 py-1.5 rounded-xl bg-white/10 text-pink-300 text-[10px] font-black shrink-0">
          Choose File
        </span>
      </div>

      {/* 📺 Short Series 50-60 Video Bulk Uploader Launcher (Kuku TV / Story TV Style) */}
      {onOpenBulkSeriesUpload && (
        <div
          onClick={onOpenBulkSeriesUpload}
          className="p-3.5 rounded-2xl bg-[#180c2e] border border-purple-700/50 hover:border-[#ff167f] transition-all cursor-pointer flex items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#7a35ff] to-[#ff167f] flex items-center justify-center text-white shrink-0">
              <Layers className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="text-xs font-bold text-white truncate">
                Short Series · एक साथ 50–60 वीडियो डालें
              </div>
              <div className="text-[11px] text-zinc-400 truncate">
                Kuku TV & Story TV जैसा मल्टी-एपिसोड अपलोड (Batch 50–60 Videos)
              </div>
            </div>
          </div>
          <span className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white text-[11px] font-bold shrink-0 whitespace-nowrap">
            50–60 Ep Upload
          </span>
        </div>
      )}

      {/* 🎨 PROMINENT VIDEO & REEL EDITOR STUDIO ACTION BANNER */}
      <div className="p-3.5 rounded-2xl bg-gradient-to-r from-purple-900/60 via-[#220d3d] to-pink-900/50 border border-purple-700/60 shadow-xl space-y-2.5">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#ff167f] to-[#7a35ff] flex items-center justify-center text-white shadow-md">
              <Scissors className="w-4 h-4" />
            </div>
            <div>
              <span className="text-xs font-black text-white block">
                वीडियो & रील एडिटिंग स्टूडियो (Pro Editor)
              </span>
              <span className="text-[10px] text-pink-300 font-bold">
                ✂️ Trim • 🎨 Filters • ⚡ Speed • 🔤 Text • 🛡️ Zero Copyright
              </span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => handleOpenEditor()}
            className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#ff167f] to-[#c026d3] text-white text-xs font-black shadow-lg shadow-pink-500/30 hover:brightness-110 active:scale-95 transition-all cursor-pointer flex items-center gap-1"
          >
            <span>एडिटिंग खोलें</span>
            <ArrowRight className="w-3 h-3" />
          </button>
        </div>

        {/* 3 Quick Launch Presets */}
        <div className="grid grid-cols-3 gap-1.5 pt-1 border-t border-purple-800/40">
          <button
            type="button"
            onClick={() => handleOpenEditor('reel')}
            className="py-1.5 px-2 rounded-xl bg-black/40 hover:bg-black/60 border border-purple-700/40 text-[10px] font-bold text-white flex items-center justify-center gap-1 cursor-pointer transition-all"
          >
            <Film className="w-3 h-3 text-[#ff167f]" />
            <span>Reel Editor (9:16)</span>
          </button>

          <button
            type="button"
            onClick={() => handleOpenEditor('post')}
            className="py-1.5 px-2 rounded-xl bg-black/40 hover:bg-black/60 border border-purple-700/40 text-[10px] font-bold text-white flex items-center justify-center gap-1 cursor-pointer transition-all"
          >
            <ImageIcon className="w-3 h-3 text-cyan-400" />
            <span>Post Editor (1:1)</span>
          </button>

          <button
            type="button"
            onClick={() => setStoryCreatorOpen(true)}
            className="py-1.5 px-2 rounded-xl bg-black/40 hover:bg-black/60 border border-purple-700/40 text-[10px] font-bold text-amber-300 flex items-center justify-center gap-1 cursor-pointer transition-all"
          >
            <span>⭕ Story Studio</span>
          </button>
        </div>
      </div>

      {/* 🛡️ 100% Anti-Copyright Guarantee Strip */}
      <div className="p-2.5 rounded-2xl bg-gradient-to-r from-emerald-950/70 to-teal-950/50 border border-emerald-500/40 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
          <div>
            <span className="text-[11px] font-black text-emerald-300 block">
              ऑटो कॉपीराइट शील्ड & क्लीन पैसा एक्टिव
            </span>
            <span className="text-[9px] text-zinc-300">
              कोई कॉपीराइट स्ट्राइक नहीं • 100% क्लीन कैश पेआउट
            </span>
          </div>
        </div>
        <span className="text-[10px] font-black text-emerald-300 px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-400/30">
          ₹450 - ₹1,800 / 10k
        </span>
      </div>

      {/* Competition Arena Banner */}
      {onOpenCompetitions && (
        <div
          onClick={onOpenCompetitions}
          className="p-3 rounded-2xl bg-gradient-to-r from-amber-500/20 via-yellow-500/15 to-purple-900/30 border border-amber-400/40 hover:border-amber-300 transition-all flex items-center justify-between cursor-pointer shadow-lg active:scale-[0.99]"
        >
          <div className="flex items-center gap-2.5">
            <span className="text-xl">🏆</span>
            <div>
              <span className="text-xs font-black text-amber-300 block">
                All-India Talent Competitions (26 Categories)
              </span>
              <p className="text-[10px] text-white/70">
                Drawing, Singing, Dance में भाग लें व कैश इनाम जीतें
              </p>
            </div>
          </div>
          <span className="text-[10px] font-black text-amber-300 px-2.5 py-1 rounded-xl bg-black/40 border border-amber-400/30">
            भाग लें →
          </span>
        </div>
      )}

      {/* Recent Media Section */}
      <div className="space-y-2.5">
        <div className="flex items-center justify-between">
          <span className="text-xs font-black text-white">Recent Media</span>
          <label className="text-xs font-bold text-pink-400 hover:text-pink-300 cursor-pointer flex items-center gap-1">
            <input
              ref={fileInputRef}
              type="file"
              accept={mode === 'post' ? 'image/*' : mode === 'video' ? ANDROID_VIDEO_ACCEPT : ANDROID_MEDIA_ACCEPT}
              onChange={handleFileUpload}
              className="hidden"
            />
            <span>Gallery &gt;</span>
          </label>
        </div>

        {/* 6 Media Cards Grid with Duration badges & checkmarks */}
        <div className="grid grid-cols-3 gap-2">
          {RECENT_MEDIA_ITEMS.map((item) => {
            const isSelected = selectedMediaIds.includes(item.id);
            return (
              <div
                key={item.id}
                onClick={() => handleToggleSelectMedia(item.id)}
                className={`relative rounded-2xl overflow-hidden aspect-[9/13] bg-black cursor-pointer group transition-all ${
                  isSelected ? 'ring-3 ring-[#ff167f] scale-[0.98]' : 'opacity-85 hover:opacity-100'
                }`}
              >
                <img
                  src={item.thumb}
                  alt={item.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                />

                {/* Duration Badge */}
                <span className="absolute bottom-1.5 right-1.5 px-1.5 py-0.5 rounded-md bg-black/75 text-[9px] font-bold text-white backdrop-blur-sm">
                  {item.duration}
                </span>

                {/* Checkmark Circle */}
                <div
                  className={`absolute top-2 right-2 w-5 h-5 rounded-full flex items-center justify-center transition-all ${
                    isSelected
                      ? 'bg-[#ff167f] text-white shadow-md'
                      : 'border-2 border-white/70 bg-black/30'
                  }`}
                >
                  {isSelected && <Check className="w-3 h-3 stroke-[3]" />}
                </div>

                {/* Quick Edit icon on selected item */}
                {isSelected && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenEditor();
                    }}
                    className="absolute top-2 left-2 px-1.5 py-0.5 rounded-lg bg-black/70 hover:bg-[#ff167f] border border-white/20 text-[9px] font-bold text-white flex items-center gap-1 transition-all"
                  >
                    <Scissors className="w-2.5 h-2.5" />
                    <span>Edit</span>
                  </button>
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* Custom file preview if uploaded */}
      {customPreviewUrl && (
        <div className="p-3 rounded-2xl bg-black/40 border border-purple-800/40 flex items-center justify-between">
          <div className="flex items-center gap-2.5 min-w-0">
            {isVideoFile(uploadedFile) ? (
              <video
                src={customPreviewUrl}
                className="w-12 h-12 rounded-xl object-cover ring-1 ring-pink-500 bg-black shrink-0"
                playsInline
              />
            ) : (
              <img
                src={customPreviewUrl}
                alt="Custom file"
                className="w-12 h-12 rounded-xl object-cover ring-1 ring-pink-500 shrink-0"
              />
            )}
            <div className="min-w-0">
              <span className="text-xs font-bold text-white block">
                Custom File Selected ({maxUploadMb >= 1024 ? `${(maxUploadMb / 1024).toFixed(0)} GB` : `${maxUploadMb} MB`} Limit)
              </span>
              <span className="text-[10px] text-white/60 block truncate">
                {uploadedFile
                  ? `${uploadedFile.name} • ${(uploadedFile.size / (1024 * 1024)).toFixed(2)} MB${
                      detectedDurationSec !== null
                        ? ` • ${Math.floor(detectedDurationSec / 60)}:${
                            detectedDurationSec % 60 < 10 ? '0' : ''
                          }${detectedDurationSec % 60}${detectedDurationSec >= 300 ? ' (5+ Min Long Video ✓)' : ''}`
                        : ''
                    }`
                  : 'From device gallery'}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => handleOpenEditor()}
              className="px-2.5 py-1 rounded-xl bg-purple-700 hover:bg-purple-600 text-white text-[11px] font-bold flex items-center gap-1 cursor-pointer"
            >
              <Scissors className="w-3 h-3" />
              <span>Edit</span>
            </button>
            <button
              onClick={() => {
                setUploadedFile(null);
                setCustomPreviewUrl(null);
              }}
              className="p-1 rounded-full text-white/50 hover:text-white"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Play Store Publishing Guide Banner */}
      {onOpenPlayStoreModal && (
        <div
          onClick={onOpenPlayStoreModal}
          className="p-3 rounded-2xl bg-[#140b26] border border-purple-800/50 hover:border-pink-500/50 transition-all flex items-center justify-between cursor-pointer"
        >
          <div className="flex items-center gap-2">
            <span className="text-lg">🛍️</span>
            <div>
              <span className="text-xs font-bold text-white block">
                Google Play Store पर पब्लिश करें (.AAB & PWA Ready)
              </span>
              <p className="text-[10px] text-zinc-400">
                Play Console गाइड, TWA पैकेज व डाउनलोड किट देखें
              </p>
            </div>
          </div>
          <span className="text-[10px] font-bold text-pink-400">गाइड &gt;</span>
        </div>
      )}

      {/* Bottom Sticky Action Bar: Selected Count + Edit + Next Buttons */}
      <div className="flex items-center justify-between p-3.5 rounded-2xl bg-[#140827] border border-purple-800/50 shadow-xl gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <div className="flex -space-x-2 shrink-0">
            {selectedMediaIds.slice(0, 3).map((id) => {
              const item = RECENT_MEDIA_ITEMS.find((m) => m.id === id);
              return item ? (
                <img
                  key={id}
                  src={item.thumb}
                  alt="Thumb"
                  className="w-8 h-8 rounded-full object-cover ring-2 ring-[#ff167f]"
                />
              ) : null;
            })}
          </div>
          <span className="text-xs font-extrabold text-white truncate">
            {selectedMediaIds.length} Selected
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {/* ✂️ Direct Edit Selected Media Button */}
          <button
            type="button"
            onClick={() => handleOpenEditor()}
            className="px-3.5 py-2.5 rounded-xl bg-purple-900/60 hover:bg-purple-800 border border-purple-600/60 text-white font-black text-xs flex items-center gap-1 active:scale-95 transition-all cursor-pointer"
          >
            <Scissors className="w-3.5 h-3.5 text-pink-400" />
            <span>एडिटिंग (Edit)</span>
          </button>

          <button
            type="button"
            onClick={() => setStep('details')}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#ff167f] to-[#c026d3] hover:brightness-110 active:scale-95 text-white font-black text-xs shadow-lg shadow-pink-500/30 flex items-center gap-1.5 transition-all cursor-pointer"
          >
            <span>Next</span>
            <ArrowRight className="w-3.5 h-3.5 stroke-[2.5]" />
          </button>
        </div>
      </div>

      {/* Camera Studio Modal */}
      <CameraStudioModal
        isOpen={cameraModalOpen}
        onClose={() => setCameraModalOpen(false)}
        onCaptureMedia={(file) => {
          setUploadedFile(file);
          setCustomPreviewUrl(URL.createObjectURL(file));
          if (isVideoFile(file)) {
            setPreserveOriginalAudio(true);
            setOriginalAudioVolume(1);
            setSoundTitle('Original Audio');
          }
          setCameraModalOpen(false);
          setStep('details');
        }}
        onOpenMusicHub={onOpenMusicModal}
        selectedSoundTitle={soundTitle}
        onToast={onToast}
      />

      {/* Story Creator Modal */}
      <StoryCreatorModal
        isOpen={storyCreatorOpen}
        onClose={() => setStoryCreatorOpen(false)}
        currentUser={currentUser}
        onStoryPublished={() => {
          onToast('Story added to your top tray! ⭕', 'coin');
        }}
        onToast={onToast}
        onSwitchToReel={() => {
          setMode('reel');
          setCameraModalOpen(true);
        }}
      />
    </div>
  );
};
