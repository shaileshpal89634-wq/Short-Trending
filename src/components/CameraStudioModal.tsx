import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Camera,
  RefreshCw,
  Zap,
  ZapOff,
  Music,
  Clock,
  Sparkles,
  Play,
  Square,
  Check,
  RotateCcw,
  Sliders,
  Send,
  Download,
  Film,
  Smile,
  Volume2
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface CameraStudioModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCaptureMedia: (file: File, isVideo: boolean, quickPublish?: boolean) => void;
  onOpenMusicHub?: () => void;
  selectedSoundTitle?: string;
  onToast: (msg: string, type?: 'success' | 'error' | 'info' | 'coin') => void;
  initialMode?: 'photo' | '15s' | '30s' | '60s' | '5m' | '10m';
}

export const CameraStudioModal: React.FC<CameraStudioModalProps> = ({
  isOpen,
  onClose,
  onCaptureMedia,
  onOpenMusicHub,
  selectedSoundTitle,
  onToast,
  initialMode = '5m',
}) => {
  // Capture modes
  type ModeType = 'photo' | '15s' | '30s' | '60s' | '5m' | '10m';
  const [mode, setMode] = useState<ModeType>(initialMode || '5m');

  useEffect(() => {
    if (initialMode && isOpen && !isRecording) {
      setMode(initialMode);
    }
  }, [initialMode, isOpen]);

  // Camera settings
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [flashOn, setFlashOn] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState<0 | 3 | 5>(0);
  const [countdownActive, setCountdownActive] = useState<number | null>(null);
  const [speed, setSpeed] = useState<0.5 | 1 | 2>(1);
  const [beautyMode, setBeautyMode] = useState(false);
  const [selectedFilter, setSelectedFilter] = useState<string>('none');
  const [showFiltersBar, setShowFiltersBar] = useState(false);
  const [showStickerOverlay, setShowStickerOverlay] = useState<string | null>(null);

  // Recording states
  const [isRecording, setIsRecording] = useState(false);
  const [recordedSeconds, setRecordedSeconds] = useState(0);
  const [capturedFile, setCapturedFile] = useState<File | null>(null);
  const [capturedPreviewUrl, setCapturedPreviewUrl] = useState<string | null>(null);
  const [isCapturedVideo, setIsCapturedVideo] = useState(false);

  // Media references
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const recordedChunksRef = useRef<Blob[]>([]);
  const timerIntervalRef = useRef<number | null>(null);

  // Filter presets
  const CAMERA_FILTERS = [
    { id: 'none', label: 'Normal', css: 'none', icon: '✨' },
    { id: 'clarendon', label: 'Clarendon', css: 'contrast(1.2) saturate(1.25) brightness(1.05)', icon: '💎' },
    { id: 'juno', label: 'Juno', css: 'contrast(1.15) saturate(1.3) sepia(0.1)', icon: '🔥' },
    { id: 'valencia', label: 'Valencia', css: 'sepia(0.25) contrast(1.08) brightness(1.08) saturate(1.1)', icon: '🌅' },
    { id: 'desi_glow', label: 'Desi Glow', css: 'sepia(0.2) saturate(1.4) contrast(1.1) brightness(1.08)', icon: '👑' },
    { id: 'cyberpunk', label: 'Cyberpunk', css: 'hue-rotate(290deg) contrast(1.3) saturate(1.5)', icon: '⚡' },
    { id: 'noir', label: 'B&W Film', css: 'grayscale(1) contrast(1.4) brightness(1.1)', icon: '🎬' },
    { id: 'vintage', label: 'Vintage 90s', css: 'sepia(0.4) saturate(1.2) contrast(1.1)', icon: '🎞️' },
  ];

  // Sound effects via Web Audio API
  const playCameraClick = () => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(800, ctx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.08);
      gain.gain.setValueAtTime(0.3, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.09);
    } catch {}
  };

  const playBeep = (freq = 440) => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);
      gain.gain.setValueAtTime(0.2, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.12);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + 0.13);
    } catch {}
  };

  // Start device camera
  const startCamera = async () => {
    stopCamera();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode,
          width: { ideal: 1080 },
          height: { ideal: 1920 },
        },
        audio: mode !== 'photo',
      });
      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play().catch(() => {});
      }
    } catch (e) {
      console.warn('Camera access error:', e);
      onToast('Camera permission denied or camera not available', 'error');
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
  };

  // Switch facing mode
  const handleFlipCamera = () => {
    setFacingMode((prev) => (prev === 'user' ? 'environment' : 'user'));
  };

  useEffect(() => {
    if (isOpen && !capturedFile) {
      startCamera();
    }
    return () => {
      stopCamera();
    };
  }, [isOpen, facingMode]);

  // Clean up captured URL
  useEffect(() => {
    return () => {
      if (capturedPreviewUrl) {
        URL.revokeObjectURL(capturedPreviewUrl);
      }
    };
  }, [capturedPreviewUrl]);

  // Capture Photo
  const handleSnapPhoto = () => {
    if (!videoRef.current || !canvasRef.current) return;
    playCameraClick();

    const video = videoRef.current;
    const canvas = canvasRef.current;
    canvas.width = video.videoWidth || 720;
    canvas.height = video.videoHeight || 1280;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Apply live filter to canvas context
    const currentFilterObj = CAMERA_FILTERS.find((f) => f.id === selectedFilter);
    const filterStr = currentFilterObj && currentFilterObj.css !== 'none' ? currentFilterObj.css : '';
    const beautyStr = beautyMode ? 'brightness(1.08) contrast(0.96) saturate(1.1)' : '';
    ctx.filter = [filterStr, beautyStr].filter(Boolean).join(' ') || 'none';

    // Flip horizontal if front camera
    if (facingMode === 'user') {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }

    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(
      (blob) => {
        if (!blob) return;
        const file = new File([blob], `snap_${Date.now()}.jpg`, { type: 'image/jpeg' });
        const preview = URL.createObjectURL(blob);
        setCapturedFile(file);
        setCapturedPreviewUrl(preview);
        setIsCapturedVideo(false);
        stopCamera();
        onToast('Photo snapped! Ready to post or edit 📸', 'success');
      },
      'image/jpeg',
      0.95
    );
  };

  // Trigger Action (Record or Snap) with Countdown Timer
  const handleTriggerCapture = () => {
    if (isRecording) {
      handleStopRecording();
      return;
    }

    if (timerSeconds > 0) {
      let count = timerSeconds;
      setCountdownActive(count);
      playBeep(600);
      const cdInterval = setInterval(() => {
        count -= 1;
        if (count > 0) {
          setCountdownActive(count);
          playBeep(600);
        } else {
          clearInterval(cdInterval);
          setCountdownActive(null);
          playBeep(900);
          if (mode === 'photo') {
            handleSnapPhoto();
          } else {
            startRecordingVideo();
          }
        }
      }, 1000);
    } else {
      if (mode === 'photo') {
        handleSnapPhoto();
      } else {
        startRecordingVideo();
      }
    }
  };

  // Start Video Recording
  const startRecordingVideo = () => {
    if (!streamRef.current) return;
    try {
      recordedChunksRef.current = [];
      const options: MediaRecorderOptions = { mimeType: 'video/webm;codecs=vp8,opus' };
      let recorder: MediaRecorder;
      try {
        recorder = new MediaRecorder(streamRef.current, options);
      } catch {
        recorder = new MediaRecorder(streamRef.current);
      }

      recorder.ondataavailable = (e) => {
        if (e.data && e.data.size > 0) {
          recordedChunksRef.current.push(e.data);
        }
      };

      const maxLimit =
        mode === '15s' ? 15 : mode === '30s' ? 30 : mode === '60s' ? 60 : mode === '5m' ? 360 : 600;

      recorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: 'video/mp4' });
        const file = new File([blob], `reel_${Date.now()}.mp4`, { type: 'video/mp4' });
        const url = URL.createObjectURL(blob);
        setCapturedFile(file);
        setCapturedPreviewUrl(url);
        setIsCapturedVideo(true);
        stopCamera();
        onToast('Reel recorded! Ready to post or edit 🎬', 'success');
      };

      recorder.start(500);
      mediaRecorderRef.current = recorder;
      setIsRecording(true);
      setRecordedSeconds(0);

      timerIntervalRef.current = window.setInterval(() => {
        setRecordedSeconds((prev) => {
          const next = prev + 1;
          if (next >= maxLimit) {
            handleStopRecording();
          }
          return next;
        });
      }, 1000);
    } catch (err) {
      console.warn('Recording error', err);
      onToast('Video recording could not start', 'error');
    }
  };

  const handleStopRecording = () => {
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
    }
    if (timerIntervalRef.current) {
      clearInterval(timerIntervalRef.current);
      timerIntervalRef.current = null;
    }
    setIsRecording(false);
  };

  // Retake / Discard
  const handleRetake = () => {
    if (capturedPreviewUrl) {
      URL.revokeObjectURL(capturedPreviewUrl);
    }
    setCapturedFile(null);
    setCapturedPreviewUrl(null);
    setIsCapturedVideo(false);
    startCamera();
  };

  // 1-Tap Direct Post
  const handleDirectPost = () => {
    if (!capturedFile) return;
    onCaptureMedia(capturedFile, isCapturedVideo, true);
    onToast('🚀 Direct Post published to Trending Feed! +5 🪙', 'coin');
    handleClose();
  };

  // Send to Full Instagram Editor
  const handleOpenInEditor = () => {
    if (!capturedFile) return;
    onCaptureMedia(capturedFile, isCapturedVideo, false);
    handleClose();
  };

  // Download raw capture
  const handleDownloadCapture = () => {
    if (!capturedPreviewUrl || !capturedFile) return;
    const a = document.createElement('a');
    a.href = capturedPreviewUrl;
    a.download = capturedFile.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    onToast('Media saved to device gallery! 💾', 'success');
  };

  const handleClose = () => {
    stopCamera();
    if (capturedPreviewUrl) {
      URL.revokeObjectURL(capturedPreviewUrl);
    }
    setCapturedFile(null);
    setCapturedPreviewUrl(null);
    onClose();
  };

  if (!isOpen) return null;

  const currentFilterObj = CAMERA_FILTERS.find((f) => f.id === selectedFilter);
  const activeCssFilter = [
    currentFilterObj && currentFilterObj.css !== 'none' ? currentFilterObj.css : '',
    beautyMode ? 'brightness(1.08) contrast(0.96) saturate(1.1)' : '',
  ]
    .filter(Boolean)
    .join(' ');

  const maxLimit =
    mode === '15s' ? 15 : mode === '30s' ? 30 : mode === '60s' ? 60 : mode === '5m' ? 360 : 600;
  const progressPercent = mode === 'photo' ? 0 : Math.min(100, (recordedSeconds / maxLimit) * 100);
  const formatRecClock = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m < 10 ? `0${m}` : m}:${s < 10 ? `0${s}` : s}`;
  };

  return (
    <div className="fixed inset-0 z-50 bg-black flex flex-col items-center justify-between select-none animate-in fade-in duration-200">
      {/* Hidden canvas for taking snapshot */}
      <canvas ref={canvasRef} className="hidden" />

      {/* Screen flash effect */}
      {flashOn && (
        <div className="absolute inset-0 bg-white z-50 pointer-events-none opacity-80 transition-opacity duration-300" />
      )}

      {/* BIG COUNTDOWN OVERLAY */}
      {countdownActive !== null && (
        <div className="absolute inset-0 z-40 bg-black/60 backdrop-blur-sm flex items-center justify-center pointer-events-none">
          <motion.span
            key={countdownActive}
            initial={{ scale: 0.2, opacity: 0 }}
            animate={{ scale: 1.2, opacity: 1 }}
            exit={{ scale: 2, opacity: 0 }}
            className="text-8xl sm:text-9xl font-black text-transparent bg-clip-text bg-gradient-to-tr from-[#ff167f] to-amber-300 drop-shadow-[0_0_40px_rgba(255,22,127,0.8)]"
          >
            {countdownActive}
          </motion.span>
        </div>
      )}

      {/* ================= TOP BAR HUD ================= */}
      <div className="w-full max-w-lg z-30 flex items-center justify-between p-3.5 bg-gradient-to-b from-black/80 via-black/40 to-transparent">
        {/* Close Button */}
        <button
          onClick={handleClose}
          className="w-9 h-9 rounded-full bg-black/40 backdrop-blur-md text-white flex items-center justify-center hover:bg-black/60 active:scale-95 transition-all"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Music Pill at Center (Instagram Style) */}
        <button
          onClick={() => {
            if (onOpenMusicHub) onOpenMusicHub();
          }}
          className="max-w-[200px] px-3.5 py-1.5 rounded-full bg-black/50 hover:bg-black/70 backdrop-blur-md border border-white/20 text-white text-xs font-bold flex items-center gap-1.5 shadow-lg active:scale-95 transition-all"
        >
          <Music className="w-3.5 h-3.5 text-[#ff167f] animate-pulse" />
          <span className="truncate">{selectedSoundTitle || 'Add Music / Sound'}</span>
        </button>

        {/* Right Action Icons: Flash & Flip */}
        <div className="flex items-center gap-2">
          {/* Flash Toggle */}
          <button
            onClick={() => {
              setFlashOn((prev) => !prev);
              onToast(flashOn ? 'Flash Off' : 'Screen Flash Ready', 'info');
            }}
            className={`w-9 h-9 rounded-full backdrop-blur-md flex items-center justify-center transition-all ${
              flashOn ? 'bg-amber-400 text-black shadow-[0_0_12px_rgba(251,191,36,0.8)]' : 'bg-black/40 text-white'
            }`}
          >
            {flashOn ? <Zap className="w-4 h-4 fill-current" /> : <ZapOff className="w-4 h-4" />}
          </button>

          {/* Flip Camera */}
          <button
            onClick={handleFlipCamera}
            className="w-9 h-9 rounded-full bg-black/40 backdrop-blur-md text-white flex items-center justify-center hover:bg-black/60 active:rotate-180 transition-transform duration-300"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* ================= MAIN CAMERA VIEWFINDER ================= */}
      <div className="relative flex-1 w-full max-w-lg bg-zinc-950 overflow-hidden flex items-center justify-center">
        {capturedPreviewUrl ? (
          /* PREVIEW OF RECORDED VIDEO OR PHOTO */
          <div className="relative w-full h-full flex items-center justify-center bg-black">
            {isCapturedVideo ? (
              <video
                src={capturedPreviewUrl}
                autoPlay
                loop
                playsInline
                className="w-full h-full object-cover"
                style={{ filter: activeCssFilter || undefined }}
              />
            ) : (
              <img
                src={capturedPreviewUrl}
                alt="Captured Snap"
                className="w-full h-full object-cover"
                style={{ filter: activeCssFilter || undefined }}
              />
            )}

            {/* Sticker overlay if selected */}
            {showStickerOverlay && (
              <div className="absolute top-1/4 right-8 text-6xl drop-shadow-2xl animate-bounce">
                {showStickerOverlay}
              </div>
            )}
          </div>
        ) : (
          /* LIVE CAMERA STREAM */
          <div className="relative w-full h-full flex items-center justify-center">
            <video
              ref={videoRef}
              playsInline
              autoPlay
              muted
              className={`w-full h-full object-cover ${facingMode === 'user' ? '-scale-x-100' : ''}`}
              style={{ filter: activeCssFilter || undefined }}
            />

            {/* Rule of Thirds subtle composition grid */}
            <div className="absolute inset-0 pointer-events-none grid grid-cols-3 grid-rows-3 opacity-15">
              <div className="border-r border-b border-white" />
              <div className="border-r border-b border-white" />
              <div className="border-b border-white" />
              <div className="border-r border-b border-white" />
              <div className="border-r border-b border-white" />
              <div className="border-b border-white" />
              <div className="border-r border-white" />
              <div className="border-r border-white" />
              <div />
            </div>

            {/* Live Recording Progress Indicator */}
            {isRecording && (
              <div className="absolute top-4 left-4 z-20 flex items-center gap-2 bg-rose-600/90 backdrop-blur-md px-3 py-1 rounded-full text-white text-xs font-black shadow-lg animate-pulse">
                <span className="w-2.5 h-2.5 rounded-full bg-white animate-ping" />
                <span>REC {formatRecClock(recordedSeconds)} / {formatRecClock(maxLimit)}</span>
              </div>
            )}

            {/* Selected Sticker preview */}
            {showStickerOverlay && (
              <div className="absolute top-1/4 right-8 text-6xl drop-shadow-2xl animate-bounce pointer-events-none">
                {showStickerOverlay}
              </div>
            )}

            {/* SIDE TOOLBAR (Instagram Style Vertical Controls) */}
            {!isRecording && (
              <div className="absolute right-3.5 top-1/2 -translate-y-1/2 z-20 flex flex-col items-center gap-3.5 bg-black/40 backdrop-blur-md p-2 rounded-2xl border border-white/15">
                {/* Filters Drawer Toggle */}
                <button
                  onClick={() => setShowFiltersBar((p) => !p)}
                  className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                    selectedFilter !== 'none' || showFiltersBar
                      ? 'bg-gradient-to-tr from-[#ff167f] to-[#7a35ff] text-white shadow-[0_0_12px_rgba(255,22,127,0.7)]'
                      : 'text-white hover:bg-white/10'
                  }`}
                  title="Instagram Filters"
                >
                  <Sliders className="w-4 h-4" />
                </button>

                {/* Beauty Glow Mode */}
                <button
                  onClick={() => {
                    setBeautyMode((p) => !p);
                    onToast(!beautyMode ? 'Beauty Glow Activated ✨' : 'Beauty Glow Off', 'info');
                  }}
                  className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                    beautyMode
                      ? 'bg-amber-400 text-black shadow-[0_0_12px_rgba(251,191,36,0.8)]'
                      : 'text-white hover:bg-white/10'
                  }`}
                  title="Beauty & Glow"
                >
                  <Sparkles className="w-4 h-4" />
                </button>

                {/* Countdown Timer */}
                <button
                  onClick={() => {
                    const next = timerSeconds === 0 ? 3 : timerSeconds === 3 ? 5 : 0;
                    setTimerSeconds(next);
                    onToast(next === 0 ? 'Timer Off' : `Timer set to ${next}s ⏳`, 'info');
                  }}
                  className={`w-9 h-9 rounded-full flex items-center justify-center transition-all text-xs font-black ${
                    timerSeconds > 0
                      ? 'bg-emerald-500 text-white shadow-[0_0_12px_rgba(16,185,129,0.7)]'
                      : 'text-white hover:bg-white/10'
                  }`}
                  title="Hands-free Timer"
                >
                  {timerSeconds > 0 ? `${timerSeconds}s` : <Clock className="w-4 h-4" />}
                </button>

                {/* Speed Toggle (for video) */}
                {mode !== 'photo' && (
                  <button
                    onClick={() => {
                      const next = speed === 1 ? 2 : speed === 2 ? 0.5 : 1;
                      setSpeed(next);
                      onToast(`Speed: ${next}x`, 'info');
                    }}
                    className={`w-9 h-9 rounded-full flex items-center justify-center transition-all text-xs font-black ${
                      speed !== 1 ? 'bg-cyan-400 text-black' : 'text-white hover:bg-white/10'
                    }`}
                    title="Playback Speed"
                  >
                    {speed}x
                  </button>
                )}

                {/* Fun Sticker Toggle */}
                <button
                  onClick={() => {
                    const stickers = ['🔥', '✨', '👑', '😎', '😍', '💃', null];
                    const nextIdx = (stickers.indexOf(showStickerOverlay) + 1) % stickers.length;
                    setShowStickerOverlay(stickers[nextIdx]);
                  }}
                  className={`w-9 h-9 rounded-full flex items-center justify-center transition-all ${
                    showStickerOverlay ? 'bg-[#ff167f] text-white' : 'text-white hover:bg-white/10'
                  }`}
                  title="Fun AR Badge"
                >
                  <Smile className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      {/* ================= LIVE FILTERS CAROUSEL ================= */}
      {showFiltersBar && !capturedPreviewUrl && (
        <div className="w-full max-w-lg z-30 px-3 py-2 bg-black/80 backdrop-blur-xl border-t border-white/10 overflow-x-auto flex items-center gap-3 no-scrollbar">
          {CAMERA_FILTERS.map((f) => (
            <button
              key={f.id}
              onClick={() => setSelectedFilter(f.id)}
              className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all ${
                selectedFilter === f.id
                  ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white shadow-md scale-105'
                  : 'bg-white/10 text-zinc-300 hover:bg-white/20'
              }`}
            >
              <span>{f.icon}</span>
              <span>{f.label}</span>
            </button>
          ))}
        </div>
      )}

      {/* ================= BOTTOM ACTION BAR ================= */}
      <div className="w-full max-w-lg z-30 p-4 bg-gradient-to-t from-black via-black/90 to-transparent flex flex-col items-center gap-4">
        {capturedPreviewUrl ? (
          /* ACTION SHEET AFTER RECORDING / SNAPPING */
          <div className="w-full flex flex-col gap-2.5 animate-in slide-in-from-bottom-5 duration-200">
            <div className="grid grid-cols-2 gap-2.5">
              {/* Retake */}
              <button
                onClick={handleRetake}
                className="py-3 px-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center justify-center gap-1.5 active:scale-95 transition-all"
              >
                <RotateCcw className="w-4 h-4 text-zinc-300" /> Retake
              </button>

              {/* Download */}
              <button
                onClick={handleDownloadCapture}
                className="py-3 px-3 rounded-2xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center justify-center gap-1.5 active:scale-95 transition-all"
              >
                <Download className="w-4 h-4 text-zinc-300" /> Save Device
              </button>
            </div>

            {/* Direct 1-Tap Post to Feed (User's primary request!) */}
            <button
              onClick={handleDirectPost}
              className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-[#ff167f] via-[#c026d3] to-[#7a35ff] hover:brightness-110 text-white text-sm font-black shadow-[0_0_25px_rgba(255,22,127,0.6)] flex items-center justify-center gap-2 active:scale-95 transition-all cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>🚀 Direct Post to Trending Feed (+5 🪙)</span>
            </button>

            {/* Open Full Instagram Studio Editor */}
            <button
              onClick={handleOpenInEditor}
              className="w-full py-2.5 px-4 rounded-xl bg-purple-950/80 hover:bg-purple-900 border border-purple-700/60 text-purple-200 text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-[#ff167f]" />
              <span>Open in Instagram Studio (Add Text, Music, Stickers)</span>
            </button>
          </div>
        ) : (
          /* SHUTTER & MODE SELECTOR */
          <>
            {/* Shutter Button with Live Circular Progress */}
            <div className="relative flex items-center justify-center">
              {/* Circular SVG Progress Ring */}
              {mode !== 'photo' && (
                <svg className="w-24 h-24 -rotate-90 pointer-events-none">
                  <circle
                    cx="48"
                    cy="48"
                    r="42"
                    stroke="rgba(255,255,255,0.2)"
                    strokeWidth="4"
                    fill="transparent"
                  />
                  <circle
                    cx="48"
                    cy="48"
                    r="42"
                    stroke="#ff167f"
                    strokeWidth="4"
                    fill="transparent"
                    strokeDasharray={264}
                    strokeDashoffset={264 - (264 * progressPercent) / 100}
                    strokeLinecap="round"
                    className="transition-all duration-300"
                  />
                </svg>
              )}

              {/* Shutter Center Button */}
              <button
                onClick={handleTriggerCapture}
                className={`absolute w-18 h-18 rounded-full border-4 border-white flex items-center justify-center active:scale-90 transition-transform ${
                  mode === 'photo'
                    ? 'bg-white shadow-[0_0_20px_rgba(255,255,255,0.7)]'
                    : isRecording
                    ? 'bg-rose-600 scale-105 animate-pulse shadow-[0_0_25px_rgba(225,29,72,0.8)]'
                    : 'bg-[#ff167f] shadow-[0_0_20px_rgba(255,22,127,0.7)]'
                }`}
              >
                {isRecording ? (
                  <Square className="w-6 h-6 fill-white text-white rounded-sm" />
                ) : mode === 'photo' ? (
                  <div className="w-14 h-14 rounded-full border border-black/20" />
                ) : (
                  <div className="w-6 h-6 rounded-full bg-white" />
                )}
              </button>
            </div>

            {/* Mode Switch Carousel (PHOTO, 15s, 30s, 60s, 5m+, 10m Long Video) */}
            <div className="flex items-center gap-3.5 sm:gap-5 text-xs font-bold overflow-x-auto max-w-full px-2 no-scrollbar">
              {[
                { id: 'photo', label: 'PHOTO' },
                { id: '15s', label: '15s' },
                { id: '30s', label: '30s' },
                { id: '60s', label: '60s' },
                { id: '5m', label: '5m+ VIDEO' },
                { id: '10m', label: '10m PRO' },
              ].map((m) => (
                <button
                  key={m.id}
                  onClick={() => {
                    if (isRecording) return;
                    setMode(m.id as ModeType);
                    setRecordedSeconds(0);
                  }}
                  className={`shrink-0 transition-all ${
                    mode === m.id
                      ? 'text-white scale-110 font-black border-b-2 border-[#ff167f] pb-0.5'
                      : 'text-zinc-500 hover:text-zinc-300'
                  }`}
                >
                  {m.label}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};
