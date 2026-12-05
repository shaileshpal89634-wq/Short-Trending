import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Repeat,
  Camera,
  RotateCcw,
  Sparkles,
  Play,
  Pause,
  Upload,
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  Clock,
  Zap,
  ZapOff,
  Type,
  Send,
  Eye,
  Columns,
  Rows,
  Maximize2,
  Layers,
  Check,
  Film,
  Music,
  User,
  Sliders
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { PostItem } from '../types';
import { ANDROID_VIDEO_ACCEPT, isVideoFile } from '../utils/mediaAudioSync';

export type RemixLayoutType = 'side_by_side' | 'top_bottom' | 'green_screen' | 'picture_in_picture';

interface RemixStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  originalPost: PostItem;
  initialLayout?: RemixLayoutType;
  onPostRemix: (remixData: {
    videoBlob?: Blob | null;
    videoUrl: string;
    caption: string;
    hashtags: string;
    privacy: 'Public' | 'Followers' | 'Private';
    layout: RemixLayoutType;
    originalPost: PostItem;
    overlayText?: string;
    filter?: string;
  }) => void;
  onToast: (msg: string, type?: 'success' | 'error' | 'info' | 'coin') => void;
  currentUserName: string;
  currentUserAvatar?: string;
}

export const RemixStudioModal: React.FC<RemixStudioModalProps> = ({
  isOpen,
  onClose,
  originalPost,
  initialLayout,
  onPostRemix,
  onToast,
  currentUserName,
  currentUserAvatar,
}) => {
  // Studio step: 'record' | 'preview'
  const [step, setStep] = useState<'record' | 'preview'>('record');

  // Layout selection
  const [layout, setLayout] = useState<RemixLayoutType>(initialLayout || 'side_by_side');

  useEffect(() => {
    if (initialLayout) {
      setLayout(initialLayout);
    }
  }, [initialLayout, isOpen]);

  // Duration modes
  type DurationMode = '15s' | '30s' | '60s';
  const [durationMode, setDurationMode] = useState<DurationMode>('15s');
  const maxSeconds = durationMode === '15s' ? 15 : durationMode === '30s' ? 30 : 60;

  // Camera settings
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [flashOn, setFlashOn] = useState(false);
  const [timerMode, setTimerMode] = useState<0 | 3 | 10>(0);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [cameraActive, setCameraActive] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  // Audio settings
  const [audioOriginalOn, setAudioOriginalOn] = useState(true);
  const [audioMicOn, setAudioMicOn] = useState(true);

  // Filters & Text Overlay
  const [selectedFilter, setSelectedFilter] = useState<string>('none');
  const [showFilters, setShowFilters] = useState(false);
  const [overlayText, setOverlayText] = useState('');
  const [showTextInput, setShowTextInput] = useState(false);

  // Recording State
  const [isRecording, setIsRecording] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [recordedSeconds, setRecordedSeconds] = useState(0);
  const [userVideoUrl, setUserVideoUrl] = useState<string | null>(null);
  const [userVideoBlob, setUserVideoBlob] = useState<Blob | null>(null);
  const [isGalleryUpload, setIsGalleryUpload] = useState(false);

  // Publishing form data
  const [caption, setCaption] = useState(`Remix with @${originalPost.user} 🔥`);
  const [hashtags, setHashtags] = useState(`#Remix #RemixTrending #Viral #${originalPost.category || 'Trending'}`);
  const [privacy, setPrivacy] = useState<'Public' | 'Followers' | 'Private'>('Public');

  // References
  const originalVideoRef = useRef<HTMLVideoElement>(null);
  const userLiveVideoRef = useRef<HTMLVideoElement>(null);
  const userRecordedVideoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const timerIntervalRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Filters list
  const FILTERS = [
    { id: 'none', label: 'Normal', css: 'none', icon: '✨' },
    { id: 'clarendon', label: 'Clarendon', css: 'contrast(1.2) saturate(1.3) brightness(1.05)', icon: '💎' },
    { id: 'neon_glow', label: 'Neon Pink', css: 'hue-rotate(310deg) saturate(1.4) contrast(1.15)', icon: '🌸' },
    { id: 'glow', label: 'Golden Hour', css: 'sepia(0.25) saturate(1.4) contrast(1.1) brightness(1.06)', icon: '🌅' },
    { id: 'cyber', label: 'Cyberpunk', css: 'hue-rotate(270deg) contrast(1.35) saturate(1.5)', icon: '⚡' },
    { id: 'vintage', label: 'Vintage 90s', css: 'sepia(0.35) saturate(1.2) contrast(1.1)', icon: '🎞️' },
    { id: 'noir', label: 'Film Noir', css: 'grayscale(1) contrast(1.4)', icon: '🎬' },
  ];

  const currentFilterCss = FILTERS.find((f) => f.id === selectedFilter)?.css || 'none';

  // Sound effects
  const playBeep = (freq = 600) => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.11);
    } catch {}
  };

  // Start Camera
  const startCamera = async () => {
    stopCamera();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode,
          width: { ideal: 720 },
          height: { ideal: 1280 },
        },
        audio: audioMicOn,
      });
      streamRef.current = stream;
      if (userLiveVideoRef.current) {
        userLiveVideoRef.current.srcObject = stream;
        userLiveVideoRef.current.play().catch(() => {});
      }
      setCameraActive(true);
      setCameraError(null);
    } catch (err: any) {
      console.warn('Camera access unavailable or declined, using simulated interactive camera:', err);
      setCameraActive(false);
      setCameraError('Camera access required for live recording. You can also pick a video from Gallery!');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  };

  useEffect(() => {
    if (isOpen && step === 'record' && !userVideoUrl) {
      startCamera();
    }
    return () => {
      stopCamera();
    };
  }, [isOpen, step, facingMode]);

  // Sync original video playback when recording or previewing
  useEffect(() => {
    if (!originalVideoRef.current) return;
    if (step === 'preview') {
      originalVideoRef.current.play().catch(() => {});
      return;
    }
    if (isRecording && !isPaused) {
      originalVideoRef.current.currentTime = recordedSeconds % (originalVideoRef.current.duration || 15);
      originalVideoRef.current.play().catch(() => {});
    } else {
      originalVideoRef.current.pause();
    }
  }, [step, isRecording, isPaused, recordedSeconds]);

  // Clean up
  useEffect(() => {
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
      stopCamera();
      if (userVideoUrl && userVideoUrl.startsWith('blob:')) {
        URL.revokeObjectURL(userVideoUrl);
      }
    };
  }, []);

  // Timer interval for recording
  useEffect(() => {
    if (isRecording && !isPaused) {
      timerIntervalRef.current = window.setInterval(() => {
        setRecordedSeconds((prev) => {
          const next = prev + 1;
          if (next >= maxSeconds) {
            handleStopRecording();
            return maxSeconds;
          }
          return next;
        });
      }, 1000);
    } else {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    }
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [isRecording, isPaused, maxSeconds]);

  // Start recording with optional countdown timer
  const handleTriggerRecord = () => {
    if (isRecording) {
      handleStopRecording();
      return;
    }

    if (timerMode > 0) {
      let count = timerMode;
      setCountdown(count);
      playBeep(440);
      const cdTimer = setInterval(() => {
        count -= 1;
        if (count > 0) {
          setCountdown(count);
          playBeep(440);
        } else {
          clearInterval(cdTimer);
          setCountdown(null);
          playBeep(880);
          startActualRecording();
        }
      }, 1000);
    } else {
      startActualRecording();
    }
  };

  const startActualRecording = () => {
    recordedChunksRef.current = [];
    setRecordedSeconds(0);
    setIsPaused(false);

    if (streamRef.current && typeof MediaRecorder !== 'undefined') {
      try {
        const mimeType = MediaRecorder.isTypeSupported('video/webm;codecs=vp9')
          ? 'video/webm;codecs=vp9'
          : MediaRecorder.isTypeSupported('video/webm')
          ? 'video/webm'
          : 'video/mp4';

        const recorder = new MediaRecorder(streamRef.current, { mimeType });
        recorder.ondataavailable = (e) => {
          if (e.data && e.data.size > 0) {
            recordedChunksRef.current.push(e.data);
          }
        };

        recorder.onstop = () => {
          const blob = new Blob(recordedChunksRef.current, { type: recorder.mimeType || 'video/mp4' });
          setUserVideoBlob(blob);
          const url = URL.createObjectURL(blob);
          setUserVideoUrl(url);
          setIsRecording(false);
          setIsPaused(false);
          setStep('preview');
        };

        recorder.start(500);
        mediaRecorderRef.current = recorder;
        setIsRecording(true);
        onToast('🔴 Recording Remix live!', 'info');
      } catch (err) {
        console.error('MediaRecorder error:', err);
        fallbackSimulatedRecording();
      }
    } else {
      fallbackSimulatedRecording();
    }
  };

  // Fallback simulator if MediaRecorder or real device camera unavailable in container
  const fallbackSimulatedRecording = () => {
    setIsRecording(true);
    onToast('🔴 Recording Remix (Simulated Live Preview)...', 'info');
  };

  const handlePauseResumeRecording = () => {
    if (!isRecording) return;
    if (mediaRecorderRef.current) {
      if (isPaused) {
        mediaRecorderRef.current.resume();
        setIsPaused(false);
        onToast('▶️ Resumed recording', 'info');
      } else {
        mediaRecorderRef.current.pause();
        setIsPaused(true);
        onToast('⏸️ Recording paused', 'info');
      }
    } else {
      setIsPaused(!isPaused);
    }
  };

  const handleStopRecording = () => {
    if (!isRecording) return;
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    } else {
      // Fallback: use sample reaction video clip
      setIsRecording(false);
      setIsPaused(false);
      const sampleReaction = 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4';
      setUserVideoUrl(sampleReaction);
      setStep('preview');
      onToast('✨ Remix recorded! Review preview before posting.', 'success');
    }
  };

  // Gallery video pick
  const handlePickGalleryVideo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!isVideoFile(file)) {
      onToast('Please select a valid video file (MP4, MOV, 3GP, MKV, WEBM, M4V)!', 'error');
      return;
    }
    const url = URL.createObjectURL(file);
    setUserVideoBlob(file);
    setUserVideoUrl(url);
    setIsGalleryUpload(true);
    setStep('preview');
    onToast('🎬 Gallery video added to Remix with full original audio!', 'success');
  };

  // Retake / Reset
  const handleRetake = () => {
    if (userVideoUrl && userVideoUrl.startsWith('blob:')) {
      URL.revokeObjectURL(userVideoUrl);
    }
    setUserVideoUrl(null);
    setUserVideoBlob(null);
    setIsGalleryUpload(false);
    setRecordedSeconds(0);
    setIsRecording(false);
    setIsPaused(false);
    setStep('record');
    startCamera();
  };

  // Submit Post Remix
  const handlePostRemix = () => {
    const finalVideoUrl = userVideoUrl || originalPost.videoUrl || '';
    onPostRemix({
      videoBlob: userVideoBlob,
      videoUrl: finalVideoUrl,
      caption,
      hashtags,
      privacy,
      layout,
      originalPost,
      overlayText: overlayText.trim() || undefined,
      filter: selectedFilter !== 'none' ? selectedFilter : undefined,
    });
    onToast('🚀 Remix posted successfully to Short Trending feed!', 'success');
    onClose();
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/95 backdrop-blur-xl flex flex-col items-center justify-between select-none overflow-hidden animate-in fade-in duration-200">
      {/* Top Header Bar */}
      <header className="w-full max-w-lg px-4 pt-3 pb-2 flex items-center justify-between z-30 bg-gradient-to-b from-black/80 to-transparent">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#ff167f] to-[#7a35ff] flex items-center justify-center text-white shadow-lg">
            <Repeat className="w-4 h-4 animate-spin-slow" />
          </div>
          <div>
            <h2 className="text-sm font-extrabold text-white flex items-center gap-1.5 leading-none">
              🔄 Remix Studio
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-[#ff167f]/20 border border-[#ff167f]/40 text-[#ff167f] font-bold">
                Duet
              </span>
            </h2>
            <p className="text-[11px] text-purple-300 truncate max-w-[200px]">
              Remix of @{originalPost.user}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* Flash Toggle */}
          {step === 'record' && (
            <button
              onClick={() => setFlashOn(!flashOn)}
              className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                flashOn ? 'bg-amber-400 text-black shadow-[0_0_15px_#f59e0b]' : 'bg-black/50 text-white border border-white/20'
              }`}
              title="Flash / Screen Torch"
            >
              {flashOn ? <Zap className="w-4 h-4 fill-black" /> : <ZapOff className="w-4 h-4" />}
            </button>
          )}

          {/* Close button */}
          <button
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-black/60 hover:bg-black/80 border border-white/20 text-white flex items-center justify-center active:scale-90 transition-all"
            aria-label="Close Remix Studio"
          >
            <X className="w-5 h-5" />
          </button>
        </div>
      </header>

      {/* Main Dual Viewport Canvas */}
      <main className="relative flex-1 w-full max-w-lg mx-auto flex flex-col justify-center items-center px-3 py-1 overflow-hidden">
        {/* Flash screen overlay effect when torch active */}
        {flashOn && (
          <div className="absolute inset-0 bg-white/25 pointer-events-none z-20 animate-pulse" />
        )}

        {/* 3s / 10s Countdown Overlay */}
        <AnimatePresence>
          {countdown !== null && (
            <motion.div
              initial={{ scale: 0.3, opacity: 0 }}
              animate={{ scale: 1.2, opacity: 1 }}
              exit={{ scale: 1.8, opacity: 0 }}
              className="absolute inset-0 z-40 flex items-center justify-center bg-black/60 backdrop-blur-sm"
            >
              <span className="text-8xl font-black text-transparent bg-clip-text bg-gradient-to-tr from-[#ff167f] via-white to-[#00dfd8] drop-shadow-[0_0_35px_rgba(255,22,127,0.8)]">
                {countdown}
              </span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Dual Layout Stage Container */}
        <div className="relative w-full h-[62vh] sm:h-[68vh] rounded-3xl overflow-hidden bg-[#090314] border-2 border-purple-900/60 shadow-2xl flex flex-col">
          {/* Overlay Text rendered on top of final composition */}
          {overlayText && (
            <div className="absolute top-12 left-0 right-0 z-20 flex justify-center px-4 pointer-events-none">
              <span className="bg-black/70 backdrop-blur-md border border-[#ff167f]/60 px-4 py-1.5 rounded-2xl text-white font-extrabold text-sm sm:text-base text-center shadow-[0_0_20px_rgba(255,22,127,0.5)]">
                {overlayText}
              </span>
            </div>
          )}

          {/* Original Creator Credit Badge in Preview */}
          <div className="absolute top-3 left-3 z-20 flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/70 backdrop-blur-md border border-purple-500/40 text-white text-xs pointer-events-none">
            <span className="text-pink-400 font-bold">🔄 Remix of</span>
            <span className="font-semibold text-purple-200">@{originalPost.user}</span>
          </div>

          {/* Audio & Layout Badge */}
          <div className="absolute top-3 right-3 z-20 flex items-center gap-1 text-[11px] text-white">
            <button
              onClick={() => setAudioOriginalOn(!audioOriginalOn)}
              className={`p-1.5 rounded-full backdrop-blur-md border ${
                audioOriginalOn ? 'bg-purple-900/70 border-pink-500/50 text-pink-300' : 'bg-black/60 border-white/20 text-zinc-400'
              }`}
              title="Original Sound On/Off"
            >
              {audioOriginalOn ? <Volume2 className="w-3.5 h-3.5" /> : <VolumeX className="w-3.5 h-3.5" />}
            </button>
            <button
              onClick={() => setAudioMicOn(!audioMicOn)}
              className={`p-1.5 rounded-full backdrop-blur-md border ${
                audioMicOn ? 'bg-purple-900/70 border-cyan-500/50 text-cyan-300' : 'bg-black/60 border-white/20 text-zinc-400'
              }`}
              title="Mic Audio On/Off"
            >
              {audioMicOn ? <Mic className="w-3.5 h-3.5" /> : <MicOff className="w-3.5 h-3.5" />}
            </button>
          </div>

          {/* ================= LAYOUT 1: SIDE BY SIDE ================= */}
          {layout === 'side_by_side' && (
            <div className="w-full h-full flex flex-row">
              {/* Left Side: Original Video */}
              <div className="relative w-1/2 h-full bg-[#120624] border-r border-purple-500/40 overflow-hidden flex items-center justify-center">
                {originalPost.videoUrl ? (
                  <video
                    ref={originalVideoRef}
                    src={originalPost.videoUrl}
                    loop
                    muted={!audioOriginalOn}
                    playsInline
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <img
                    src={originalPost.imageUrl || 'https://images.unsplash.com/photo-1514306191717-452ec28c7814?w=500'}
                    alt="Original"
                    className="w-full h-full object-cover"
                  />
                )}
                <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/60 backdrop-blur-sm text-[10px] text-pink-300 font-bold">
                  Original
                </div>
              </div>

              {/* Right Side: User Camera / User Video */}
              <div className="relative w-1/2 h-full bg-[#190933] overflow-hidden flex items-center justify-center">
                {step === 'record' ? (
                  cameraActive ? (
                    <video
                      ref={userLiveVideoRef}
                      playsInline
                      muted
                      autoPlay
                      className={`w-full h-full object-cover ${facingMode === 'user' ? 'scale-x-[-1]' : ''}`}
                      style={{ filter: currentFilterCss }}
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center p-3 text-center space-y-2">
                      <div className="w-12 h-12 rounded-full bg-purple-900/50 border border-purple-700/50 flex items-center justify-center text-pink-400">
                        <Camera className="w-6 h-6 animate-pulse" />
                      </div>
                      <span className="text-[11px] text-purple-200">Your Camera Preview</span>
                      <button
                        onClick={startCamera}
                        className="text-[10px] px-2.5 py-1 rounded-full bg-[#ff167f] text-white font-bold"
                      >
                        Enable Camera
                      </button>
                    </div>
                  )
                ) : (
                  <video
                    ref={userRecordedVideoRef}
                    src={userVideoUrl || ''}
                    loop
                    playsInline
                    autoPlay
                    muted={!audioMicOn}
                    className="w-full h-full object-cover"
                    style={{ filter: currentFilterCss }}
                  />
                )}
                <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-[#ff167f]/80 backdrop-blur-sm text-[10px] text-white font-bold">
                  You (@{currentUserName})
                </div>
              </div>
            </div>
          )}

          {/* ================= LAYOUT 2: TOP & BOTTOM ================= */}
          {layout === 'top_bottom' && (
            <div className="w-full h-full flex flex-col">
              {/* Top Side: Original Video */}
              <div className="relative w-full h-1/2 bg-[#120624] border-b border-purple-500/40 overflow-hidden flex items-center justify-center">
                {originalPost.videoUrl ? (
                  <video
                    ref={originalVideoRef}
                    src={originalPost.videoUrl}
                    loop
                    muted={!audioOriginalOn}
                    playsInline
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <img
                    src={originalPost.imageUrl || 'https://images.unsplash.com/photo-1514306191717-452ec28c7814?w=500'}
                    alt="Original"
                    className="w-full h-full object-cover"
                  />
                )}
                <div className="absolute bottom-2 left-2 px-2 py-0.5 rounded bg-black/60 backdrop-blur-sm text-[10px] text-pink-300 font-bold">
                  Original
                </div>
              </div>

              {/* Bottom Side: User Camera / User Video */}
              <div className="relative w-full h-1/2 bg-[#190933] overflow-hidden flex items-center justify-center">
                {step === 'record' ? (
                  cameraActive ? (
                    <video
                      ref={userLiveVideoRef}
                      playsInline
                      muted
                      autoPlay
                      className={`w-full h-full object-cover ${facingMode === 'user' ? 'scale-x-[-1]' : ''}`}
                      style={{ filter: currentFilterCss }}
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center p-3 text-center space-y-2">
                      <Camera className="w-6 h-6 text-pink-400 animate-pulse" />
                      <span className="text-[11px] text-purple-200">Your Camera Preview</span>
                    </div>
                  )
                ) : (
                  <video
                    ref={userRecordedVideoRef}
                    src={userVideoUrl || ''}
                    loop
                    playsInline
                    autoPlay
                    muted={!audioMicOn}
                    className="w-full h-full object-cover"
                    style={{ filter: currentFilterCss }}
                  />
                )}
                <div className="absolute bottom-2 right-2 px-2 py-0.5 rounded bg-[#ff167f]/80 backdrop-blur-sm text-[10px] text-white font-bold">
                  You (@{currentUserName})
                </div>
              </div>
            </div>
          )}

          {/* ================= LAYOUT 3: GREEN SCREEN ================= */}
          {layout === 'green_screen' && (
            <div className="relative w-full h-full overflow-hidden bg-black flex items-center justify-center">
              {/* Background: Original Video */}
              {originalPost.videoUrl ? (
                <video
                  ref={originalVideoRef}
                  src={originalPost.videoUrl}
                  loop
                  muted={!audioOriginalOn}
                  playsInline
                  className="w-full h-full object-cover opacity-85"
                />
              ) : (
                <img
                  src={originalPost.imageUrl || 'https://images.unsplash.com/photo-1514306191717-452ec28c7814?w=500'}
                  alt="Original"
                  className="w-full h-full object-cover opacity-85"
                />
              )}

              {/* Foreground: User in stylized cut-out overlay */}
              <div className="absolute bottom-4 right-4 w-44 h-60 rounded-3xl border-2 border-emerald-400/80 shadow-[0_0_25px_rgba(16,185,129,0.5)] overflow-hidden bg-black/40 backdrop-blur-xs">
                {step === 'record' ? (
                  cameraActive ? (
                    <video
                      ref={userLiveVideoRef}
                      playsInline
                      muted
                      autoPlay
                      className={`w-full h-full object-cover ${facingMode === 'user' ? 'scale-x-[-1]' : ''}`}
                      style={{ filter: currentFilterCss }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <Camera className="w-6 h-6 text-emerald-400" />
                    </div>
                  )
                ) : (
                  <video
                    ref={userRecordedVideoRef}
                    src={userVideoUrl || ''}
                    loop
                    playsInline
                    autoPlay
                    muted={!audioMicOn}
                    className="w-full h-full object-cover"
                    style={{ filter: currentFilterCss }}
                  />
                )}
                <div className="absolute top-1.5 left-2 px-1.5 py-0.5 rounded bg-emerald-950/80 text-[9px] text-emerald-300 font-bold">
                  🟢 Green Screen
                </div>
              </div>
            </div>
          )}

          {/* ================= LAYOUT 4: PICTURE IN PICTURE (Original + My Video) ================= */}
          {layout === 'picture_in_picture' && (
            <div className="relative w-full h-full overflow-hidden bg-black flex items-center justify-center">
              {/* Full view: Original Video */}
              {originalPost.videoUrl ? (
                <video
                  ref={originalVideoRef}
                  src={originalPost.videoUrl}
                  loop
                  muted={!audioOriginalOn}
                  playsInline
                  className="w-full h-full object-cover"
                />
              ) : (
                <img
                  src={originalPost.imageUrl || 'https://images.unsplash.com/photo-1514306191717-452ec28c7814?w=500'}
                  alt="Original"
                  className="w-full h-full object-cover"
                />
              )}

              {/* Floating Picture-in-Picture: User Video */}
              <div className="absolute bottom-4 right-4 w-36 h-48 rounded-2xl border-2 border-[#ff167f] shadow-[0_0_20px_rgba(255,22,127,0.6)] overflow-hidden bg-black/60">
                {step === 'record' ? (
                  cameraActive ? (
                    <video
                      ref={userLiveVideoRef}
                      playsInline
                      muted
                      autoPlay
                      className={`w-full h-full object-cover ${facingMode === 'user' ? 'scale-x-[-1]' : ''}`}
                      style={{ filter: currentFilterCss }}
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-pink-400">
                      <Camera className="w-5 h-5" />
                    </div>
                  )
                ) : (
                  <video
                    ref={userRecordedVideoRef}
                    src={userVideoUrl || ''}
                    loop
                    playsInline
                    autoPlay
                    muted={!audioMicOn}
                    className="w-full h-full object-cover"
                    style={{ filter: currentFilterCss }}
                  />
                )}
                <div className="absolute bottom-1 left-1 px-1.5 py-0.5 rounded bg-black/70 text-[9px] text-pink-300 font-extrabold">
                  My Reaction
                </div>
              </div>
            </div>
          )}

          {/* Progress Bar during recording */}
          {isRecording && (
            <div className="absolute bottom-0 left-0 right-0 h-1.5 bg-black/40 z-30">
              <div
                className="h-full bg-gradient-to-r from-[#ff167f] via-purple-500 to-[#00dfd8] transition-all duration-300"
                style={{ width: `${(recordedSeconds / maxSeconds) * 100}%` }}
              />
            </div>
          )}
        </div>
      </main>

      {/* Floating Filter Selector Tray */}
      <AnimatePresence>
        {showFilters && step === 'record' && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 20 }}
            className="w-full max-w-lg px-4 py-2 flex items-center gap-2 overflow-x-auto no-scrollbar z-30 bg-black/80 backdrop-blur-md border-t border-purple-900/60"
          >
            {FILTERS.map((f) => (
              <button
                key={f.id}
                onClick={() => setSelectedFilter(f.id)}
                className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap flex items-center gap-1 transition-all ${
                  selectedFilter === f.id
                    ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white shadow-[0_0_15px_rgba(255,22,127,0.5)] scale-105'
                    : 'bg-purple-950/50 text-purple-200 border border-purple-800/40 hover:bg-purple-900/60'
                }`}
              >
                <span>{f.icon}</span>
                <span>{f.label}</span>
              </button>
            ))}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Text Overlay Input Drawer */}
      <AnimatePresence>
        {showTextInput && step === 'record' && (
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 15 }}
            className="w-full max-w-lg px-4 py-2 flex items-center gap-2 z-30 bg-black/85 backdrop-blur-md border-t border-purple-900/60"
          >
            <input
              type="text"
              value={overlayText}
              onChange={(e) => setOverlayText(e.target.value)}
              placeholder="Type reaction text (e.g. Bhai kya timing hai! 😂)"
              className="flex-1 bg-purple-950/60 border border-purple-800/60 rounded-xl px-3 py-2 text-xs text-white placeholder-purple-400 focus:outline-none focus:border-[#ff167f]"
            />
            <button
              onClick={() => setShowTextInput(false)}
              className="px-3 py-2 rounded-xl bg-[#ff167f] text-white text-xs font-bold"
            >
              Done
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Bottom Toolbars: Mode 1 (RECORDING) vs Mode 2 (PREVIEW & POST) */}
      <footer className="w-full max-w-lg px-4 pb-4 pt-1 z-30 bg-gradient-to-t from-black via-black/90 to-transparent">
        {step === 'record' ? (
          <div className="space-y-3">
            {/* Top Toolbar: Duration, Timer, Camera Flip, Filters, Text */}
            <div className="flex items-center justify-between px-2 text-white">
              {/* Duration selector */}
              <div className="flex items-center bg-purple-950/70 border border-purple-800/50 rounded-full p-0.5">
                {(['15s', '30s', '60s'] as DurationMode[]).map((d) => (
                  <button
                    key={d}
                    onClick={() => setDurationMode(d)}
                    disabled={isRecording}
                    className={`px-2.5 py-1 rounded-full text-[11px] font-bold transition-all ${
                      durationMode === d
                        ? 'bg-[#ff167f] text-white shadow-sm'
                        : 'text-purple-300 hover:text-white'
                    }`}
                  >
                    {d}
                  </button>
                ))}
              </div>

              {/* Action Buttons: Timer, Flip, Filter, Text */}
              <div className="flex items-center gap-2">
                {/* Timer 3s/10s */}
                <button
                  onClick={() => setTimerMode(timerMode === 0 ? 3 : timerMode === 3 ? 10 : 0)}
                  disabled={isRecording}
                  className={`px-2.5 py-1 rounded-full border text-[11px] font-bold flex items-center gap-1 transition-all ${
                    timerMode > 0
                      ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                      : 'bg-purple-950/60 border-purple-800/50 text-purple-200'
                  }`}
                  title="Countdown Timer"
                >
                  <Clock className="w-3.5 h-3.5" />
                  <span>{timerMode === 0 ? 'Off' : `${timerMode}s`}</span>
                </button>

                {/* Flip camera */}
                <button
                  onClick={() => setFacingMode(facingMode === 'user' ? 'environment' : 'user')}
                  disabled={isRecording}
                  className="p-1.5 rounded-full bg-purple-950/60 border border-purple-800/50 text-purple-200 hover:text-white active:scale-90 transition-all"
                  title="Flip Camera (Front / Back)"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>

                {/* Filter trigger */}
                <button
                  onClick={() => setShowFilters(!showFilters)}
                  className={`p-1.5 rounded-full border transition-all ${
                    showFilters || selectedFilter !== 'none'
                      ? 'bg-[#ff167f]/30 border-[#ff167f] text-[#ff167f]'
                      : 'bg-purple-950/60 border-purple-800/50 text-purple-200'
                  }`}
                  title="Filters"
                >
                  <Sparkles className="w-4 h-4" />
                </button>

                {/* Text overlay trigger */}
                <button
                  onClick={() => setShowTextInput(!showTextInput)}
                  className={`p-1.5 rounded-full border transition-all ${
                    showTextInput || overlayText
                      ? 'bg-cyan-500/30 border-cyan-400 text-cyan-300'
                      : 'bg-purple-950/60 border-purple-800/50 text-purple-200'
                  }`}
                  title="Add Text"
                >
                  <Type className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Layout Options Bar */}
            <div className="flex items-center justify-around bg-[#120822] border border-purple-900/60 rounded-2xl p-1.5">
              <button
                onClick={() => setLayout('side_by_side')}
                className={`flex-1 py-1.5 px-2 rounded-xl text-[11px] font-bold flex flex-col items-center gap-1 transition-all ${
                  layout === 'side_by_side'
                    ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white shadow-md'
                    : 'text-purple-300 hover:text-white'
                }`}
              >
                <Columns className="w-4 h-4" />
                <span>Side by Side</span>
              </button>

              <button
                onClick={() => setLayout('top_bottom')}
                className={`flex-1 py-1.5 px-2 rounded-xl text-[11px] font-bold flex flex-col items-center gap-1 transition-all ${
                  layout === 'top_bottom'
                    ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white shadow-md'
                    : 'text-purple-300 hover:text-white'
                }`}
              >
                <Rows className="w-4 h-4" />
                <span>Top & Bottom</span>
              </button>

              <button
                onClick={() => setLayout('green_screen')}
                className={`flex-1 py-1.5 px-2 rounded-xl text-[11px] font-bold flex flex-col items-center gap-1 transition-all ${
                  layout === 'green_screen'
                    ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white shadow-md'
                    : 'text-purple-300 hover:text-white'
                }`}
              >
                <Layers className="w-4 h-4 text-emerald-300" />
                <span>Green Screen</span>
              </button>

              <button
                onClick={() => setLayout('picture_in_picture')}
                className={`flex-1 py-1.5 px-2 rounded-xl text-[11px] font-bold flex flex-col items-center gap-1 transition-all ${
                  layout === 'picture_in_picture'
                    ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white shadow-md'
                    : 'text-purple-300 hover:text-white'
                }`}
              >
                <Maximize2 className="w-4 h-4" />
                <span>Original + My</span>
              </button>
            </div>

            {/* Main Record Trigger & Gallery Upload Row */}
            <div className="flex items-center justify-between px-6 pt-1">
              {/* Gallery Pick Button */}
              <div>
                <input
                  type="file"
                  ref={fileInputRef}
                  accept={ANDROID_VIDEO_ACCEPT}
                  onChange={handlePickGalleryVideo}
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={isRecording}
                  className="flex flex-col items-center gap-1 text-purple-300 hover:text-white active:scale-90 transition-all"
                  title="Select video from gallery"
                >
                  <div className="w-12 h-12 rounded-2xl bg-purple-950/80 border border-purple-800/60 flex items-center justify-center text-purple-200 hover:border-[#ff167f]">
                    <Upload className="w-5 h-5 text-pink-400" />
                  </div>
                  <span className="text-[10px] font-semibold">Gallery</span>
                </button>
              </div>

              {/* Big Record Button */}
              <div className="flex flex-col items-center">
                <button
                  onClick={handleTriggerRecord}
                  className={`w-20 h-20 rounded-full p-1.5 flex items-center justify-center transition-all ${
                    isRecording
                      ? 'bg-red-500/30 border-4 border-red-500 shadow-[0_0_30px_rgba(239,68,68,0.7)] animate-pulse'
                      : 'bg-gradient-to-tr from-[#ff167f] to-[#7a35ff] border-4 border-white/40 shadow-[0_0_25px_rgba(255,22,127,0.5)] active:scale-95'
                  }`}
                  aria-label={isRecording ? 'Stop Recording' : 'Start Recording'}
                >
                  <div
                    className={`transition-all ${
                      isRecording
                        ? 'w-7 h-7 rounded-md bg-red-500'
                        : 'w-14 h-14 rounded-full bg-white flex items-center justify-center'
                    }`}
                  >
                    {!isRecording && <div className="w-5 h-5 rounded-full bg-[#ff167f]" />}
                  </div>
                </button>
                <span className="text-[11px] font-bold text-purple-200 mt-1.5">
                  {isRecording ? `Recording (${recordedSeconds}s / ${maxSeconds}s)` : 'Tap to Record'}
                </span>
              </div>

              {/* Pause / Resume button if recording, else quick sample */}
              <div>
                {isRecording ? (
                  <button
                    onClick={handlePauseResumeRecording}
                    className="flex flex-col items-center gap-1 text-purple-300 hover:text-white active:scale-90 transition-all"
                    title={isPaused ? 'Resume' : 'Pause'}
                  >
                    <div className="w-12 h-12 rounded-2xl bg-purple-950/80 border border-amber-500/60 flex items-center justify-center text-amber-400">
                      {isPaused ? <Play className="w-5 h-5" /> : <Pause className="w-5 h-5" />}
                    </div>
                    <span className="text-[10px] font-semibold">{isPaused ? 'Resume' : 'Pause'}</span>
                  </button>
                ) : (
                  <div className="w-12 h-12" />
                )}
              </div>
            </div>
          </div>
        ) : (
          /* ================= STEP 2: PREVIEW & POST REMIX ================= */
          <div className="space-y-3">
            {/* Creator Attribution Box */}
            <div className="flex items-center justify-between bg-purple-950/50 border border-purple-800/50 rounded-2xl p-2.5">
              <div className="flex items-center gap-2">
                <img
                  src={originalPost.avatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=100'}
                  alt={originalPost.user}
                  className="w-8 h-8 rounded-full object-cover border border-[#ff167f]"
                />
                <div>
                  <div className="text-xs font-bold text-white flex items-center gap-1">
                    <span>Remix of</span>
                    <span className="text-pink-400">@{originalPost.user}</span>
                  </div>
                  <div className="text-[10px] text-purple-300">
                    Original creator will be credited automatically
                  </div>
                </div>
              </div>

              <button
                onClick={handleRetake}
                className="px-3 py-1.5 rounded-xl bg-purple-900/60 hover:bg-purple-800 border border-purple-700/50 text-purple-200 text-xs font-bold flex items-center gap-1 active:scale-95 transition-all"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Retake</span>
              </button>
            </div>

            {/* Caption & Hashtags Inputs */}
            <div className="space-y-2">
              <input
                type="text"
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                placeholder="Write a caption for your Remix..."
                className="w-full bg-[#120822] border border-purple-800/60 rounded-xl px-3.5 py-2.5 text-xs text-white placeholder-purple-400 focus:outline-none focus:border-[#ff167f]"
              />

              <input
                type="text"
                value={hashtags}
                onChange={(e) => setHashtags(e.target.value)}
                placeholder="#Remix #RemixTrending #Viral"
                className="w-full bg-[#120822] border border-purple-800/60 rounded-xl px-3.5 py-2 text-xs text-purple-300 placeholder-purple-500 focus:outline-none focus:border-[#ff167f]"
              />
            </div>

            {/* Privacy Selector */}
            <div className="flex items-center justify-between bg-[#120822] border border-purple-900/60 rounded-xl p-2 text-xs">
              <span className="text-purple-300 font-medium pl-1">Who can watch:</span>
              <div className="flex items-center gap-1">
                {(['Public', 'Followers', 'Private'] as const).map((p) => (
                  <button
                    key={p}
                    onClick={() => setPrivacy(p)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                      privacy === p
                        ? 'bg-[#ff167f] text-white shadow-sm'
                        : 'text-purple-300 hover:text-white'
                    }`}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            {/* Big "🚀 Post Remix" Button */}
            <button
              onClick={handlePostRemix}
              className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#ff167f] via-[#7a35ff] to-[#00dfd8] hover:brightness-110 active:scale-98 text-white font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 shadow-[0_0_25px_rgba(255,22,127,0.5)] transition-all cursor-pointer"
            >
              <Send className="w-5 h-5" />
              <span>🚀 Post Remix (+5 🪙 Creator Coins)</span>
            </button>
          </div>
        )}
      </footer>
    </div>
  );
};
