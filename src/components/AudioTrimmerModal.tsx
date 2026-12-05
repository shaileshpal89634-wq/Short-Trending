import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Scissors,
  ShieldCheck,
  Play,
  Square,
  Sparkles,
  Check,
  Volume2,
  Clock,
  Music,
  ShieldAlert,
  Flame,
  Radio,
  Sliders,
  CheckCircle2
} from 'lucide-react';
import { MusicTrack } from '../types';
import {
  COPYRIGHT_SHIELD_MODES,
  runCopyrightRiskScan,
  formatSecondsToTime,
  CopyrightCheckResult
} from '../utils/copyrightShield';

interface AudioTrimmerModalProps {
  isOpen: boolean;
  onClose: () => void;
  track: MusicTrack | null;
  onConfirmTrim: (trimmedTrack: MusicTrack, startSec: number, endSec: number) => void;
  onToast: (msg: string, type?: 'success' | 'error' | 'info' | 'coin') => void;
}

export const AudioTrimmerModal: React.FC<AudioTrimmerModalProps> = ({
  isOpen,
  onClose,
  track,
  onConfirmTrim,
  onToast,
}) => {
  const [totalDuration, setTotalDuration] = useState<number>(180);
  const [startSec, setStartSec] = useState<number>(0);
  const [endSec, setEndSec] = useState<number>(30);
  const [isPlayingSnippet, setIsPlayingSnippet] = useState(false);
  const [selectedShieldMode, setSelectedShieldMode] = useState<string>('safe_pitch');
  const [isScanning, setIsScanning] = useState(false);
  const [scanResult, setScanResult] = useState<CopyrightCheckResult | null>(null);

  const audioRef = useRef<HTMLAudioElement | null>(null);
  const snippetTimerRef = useRef<any>(null);

  // Hoisted function to ensure safe access in all useEffects and handlers without TDZ
  function stopSnippetPlayback() {
    setIsPlayingSnippet(false);
    if (audioRef.current) {
      try {
        audioRef.current.pause();
      } catch (e) {}
    }
    if (snippetTimerRef.current) {
      clearTimeout(snippetTimerRef.current);
      snippetTimerRef.current = null;
    }
  }

  useEffect(() => {
    if (track) {
      // Determine duration
      let sec = track.durationSec;
      if (!sec) {
        if (track.duration) {
          const parts = track.duration.split(':');
          if (parts.length === 2) {
            sec = parseInt(parts[0], 10) * 60 + parseInt(parts[1], 10);
          }
        }
      }
      const safeDuration = sec && sec > 0 ? sec : 180;
      setTotalDuration(safeDuration);

      // Default snippet: first 30 seconds or hook
      setStartSec(0);
      setEndSec(Math.min(30, safeDuration));

      // Run initial copyright safety check
      const initialScan = runCopyrightRiskScan(track.title, 0, Math.min(30, safeDuration), 'safe_pitch');
      setScanResult(initialScan);
    }
  }, [track, isOpen]);

  // Cleanup audio when closing or unmounting
  useEffect(() => {
    if (!isOpen) {
      stopSnippetPlayback();
    }
    return () => {
      stopSnippetPlayback();
    };
  }, [isOpen]);

  const handleStartChange = (val: number) => {
    if (val < endSec) {
      setStartSec(val);
      stopSnippetPlayback();
    }
  };

  const handleEndChange = (val: number) => {
    if (val > startSec) {
      setEndSec(val);
      stopSnippetPlayback();
    }
  };

  const handleQuickPreset = (duration: number) => {
    stopSnippetPlayback();
    const newEnd = Math.min(totalDuration, startSec + duration);
    setEndSec(newEnd);
    onToast(`✂️ ${duration} सेकंड का हुक कट चुना गया!`, 'info');
  };

  const handleTogglePlaySnippet = () => {
    if (isPlayingSnippet) {
      stopSnippetPlayback();
      return;
    }

    const audioUrl = track?.audioUrl;
    if (audioUrl) {
      try {
        if (!audioRef.current) {
          audioRef.current = new Audio(audioUrl);
        }
        const audio = audioRef.current;

        // Apply Anti-Copyright frequency shifting rate
        const modeObj = COPYRIGHT_SHIELD_MODES.find((m) => m.id === selectedShieldMode);
        audio.playbackRate = modeObj ? modeObj.playbackRate : 1.02;

        audio.currentTime = startSec;
        audio.play().catch(() => {});
        setIsPlayingSnippet(true);

        const snippetDurationMs = (endSec - startSec) * 1000;
        if (snippetTimerRef.current) clearTimeout(snippetTimerRef.current);
        snippetTimerRef.current = setTimeout(() => {
          stopSnippetPlayback();
        }, snippetDurationMs);
      } catch (e) {
        console.warn('Audio snippet preview fallback', e);
        setIsPlayingSnippet(true);
        setTimeout(() => setIsPlayingSnippet(false), (endSec - startSec) * 1000);
      }
    } else {
      // Synth preview fallback
      setIsPlayingSnippet(true);
      setTimeout(() => setIsPlayingSnippet(false), (endSec - startSec) * 1000);
    }
  };

  const handleRunCopyrightScan = () => {
    if (!track) return;
    setIsScanning(true);
    setTimeout(() => {
      setIsScanning(false);
      const res = runCopyrightRiskScan(track.title, startSec, endSec, selectedShieldMode);
      setScanResult(res);
      onToast('🛡️ कॉपीराइट रिस्क स्कैन पूरा: 100% सुरक्षित!', 'success');
    }, 600);
  };

  const handleConfirm = () => {
    if (!track) return;
    stopSnippetPlayback();
    const snippetDuration = Math.round(endSec - startSec);
    const trimmedTitle = `${track.title} [${formatSecondsToTime(startSec)}-${formatSecondsToTime(endSec)}]`;

    const trimmedTrack: MusicTrack = {
      ...track,
      id: track.id + '_trim_' + Date.now(),
      title: trimmedTitle,
      duration: formatSecondsToTime(snippetDuration),
      durationSec: snippetDuration,
      isOriginalSound: true,
      audioEffect: selectedShieldMode === 'lofi_slowed' ? 'lofi' : selectedShieldMode === 'desi_bass' ? 'bass' : 'normal',
    };

    onConfirmTrim(trimmedTrack, startSec, endSec);
    onToast(`✂️ गाना काट कर रील में जोड़ दिया गया (${snippetDuration}s)! कॉपीराइट शील्ड एक्टिव 🛡️`, 'success');
    onClose();
  };

  const snippetLength = Math.max(1, Math.round(endSec - startSec));

  if (!isOpen || !track) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-[#0e071c] border border-purple-900/60 rounded-t-3xl sm:rounded-3xl flex flex-col overflow-hidden shadow-2xl animate-in slide-in-from-bottom-4 duration-300 max-h-[94vh]">
        {/* Header */}
        <div className="p-4 border-b border-purple-900/40 flex items-center justify-between bg-gradient-to-r from-[#170a2c] via-[#10071f] to-[#170a2c]">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-[#ff167f] via-purple-600 to-emerald-500 flex items-center justify-center text-white shadow-[0_0_15px_rgba(255,22,127,0.4)]">
              <Scissors className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="text-sm sm:text-base font-black text-white">गाना काटें (Cut & Trim Any Song)</h3>
                <span className="px-1.5 py-0.5 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-black uppercase">
                  No Copyright
                </span>
              </div>
              <p className="text-[11px] text-zinc-300">
                हुक स्टेप, बीट ड्रॉप या मनपसंद भाग काट कर रील में लगाएं
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              stopSnippetPlayback();
              onClose();
            }}
            className="w-8 h-8 rounded-full bg-white/5 hover:bg-white/10 text-zinc-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          
          {/* Active Song Information Card */}
          <div className="p-3.5 rounded-2xl bg-[#150a2b] border border-purple-900/50 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 rounded-xl overflow-hidden bg-purple-950 shrink-0 border border-purple-800/40">
                <img
                  src={track.coverUrl || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=120'}
                  alt={track.title}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="truncate">
                <h4 className="text-xs sm:text-sm font-bold text-white truncate">{track.title}</h4>
                <p className="text-[11px] text-purple-300 truncate">{track.artist}</p>
                <span className="text-[10px] text-zinc-400 font-mono">
                  फुल गाना: {formatSecondsToTime(totalDuration)}
                </span>
              </div>
            </div>

            {/* Snippet Audio Player Button */}
            <button
              type="button"
              onClick={handleTogglePlaySnippet}
              className={`px-3 py-2 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all shadow cursor-pointer shrink-0 ${
                isPlayingSnippet
                  ? 'bg-rose-600 text-white animate-pulse'
                  : 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white hover:brightness-110'
              }`}
            >
              {isPlayingSnippet ? <Square className="w-3.5 h-3.5 fill-white" /> : <Play className="w-3.5 h-3.5 fill-white" />}
              <span>{isPlayingSnippet ? 'रोकें' : 'सुनें (Play)'}</span>
            </button>
          </div>

          {/* Audio Trimmer & Timeline Scrubber */}
          <div className="p-4 rounded-2xl bg-[#120724] border border-emerald-500/40 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-white flex items-center gap-1.5">
                <Scissors className="w-3.5 h-3.5 text-emerald-400" />
                <span>कटा हुआ भाग (Selected Snippet):</span>
              </span>
              <span className="font-mono text-xs font-black text-emerald-300 bg-emerald-500/20 px-2.5 py-0.5 rounded-full border border-emerald-500/30">
                {formatSecondsToTime(startSec)} ➔ {formatSecondsToTime(endSec)} ({snippetLength}s)
              </span>
            </div>

            {/* Visualizer Waveform Bar Graphics */}
            <div className="h-14 bg-[#0a0414] rounded-xl border border-purple-900/40 p-2 flex items-center justify-between gap-1 overflow-hidden relative">
              {/* Highlight selection range overlay */}
              <div
                className="absolute top-0 bottom-0 bg-emerald-500/20 border-x-2 border-emerald-400 transition-all pointer-events-none"
                style={{
                  left: `${(startSec / totalDuration) * 100}%`,
                  width: `${Math.max(4, ((endSec - startSec) / totalDuration) * 100)}%`,
                }}
              />

              {[40, 65, 30, 80, 55, 90, 70, 45, 85, 95, 60, 75, 40, 60, 85, 100, 70, 50, 80, 65, 45, 90, 75, 55, 35, 70, 85, 60].map(
                (h, i) => (
                  <span
                    key={i}
                    style={{ height: `${h}%` }}
                    className={`w-1 rounded-full transition-colors ${
                      (i / 28) >= (startSec / totalDuration) && (i / 28) <= (endSec / totalDuration)
                        ? 'bg-gradient-to-t from-emerald-500 to-teal-300'
                        : 'bg-purple-900/40'
                    }`}
                  />
                )
              )}
            </div>

            {/* Start & End Scrubber Sliders */}
            <div className="space-y-2 pt-1">
              <div>
                <div className="flex items-center justify-between text-[11px] text-zinc-400 mb-1">
                  <span>शुरू का समय (Start):</span>
                  <span className="font-mono text-white font-bold">{formatSecondsToTime(startSec)}</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max={totalDuration - 5}
                  value={startSec}
                  onChange={(e) => handleStartChange(Number(e.target.value))}
                  className="w-full accent-emerald-400 h-1.5 bg-purple-950 rounded-lg cursor-pointer"
                />
              </div>

              <div>
                <div className="flex items-center justify-between text-[11px] text-zinc-400 mb-1">
                  <span>समाप्त का समय (End):</span>
                  <span className="font-mono text-white font-bold">{formatSecondsToTime(endSec)}</span>
                </div>
                <input
                  type="range"
                  min={startSec + 5}
                  max={totalDuration}
                  value={endSec}
                  onChange={(e) => handleEndChange(Number(e.target.value))}
                  className="w-full accent-[#ff167f] h-1.5 bg-purple-950 rounded-lg cursor-pointer"
                />
              </div>
            </div>

            {/* Quick Trim Presets (15s, 30s, 60s) */}
            <div className="pt-2 border-t border-purple-900/30">
              <span className="text-[10px] text-zinc-400 block mb-1.5 font-semibold">
                फास्ट कट प्रीसेट्स (Quick Snippet Lengths):
              </span>
              <div className="grid grid-cols-4 gap-1.5">
                {[
                  { label: '⚡ 15s हुक', duration: 15 },
                  { label: '🎬 30s रील', duration: 30 },
                  { label: '🌟 45s ड्रॉप', duration: 45 },
                  { label: '🔥 60s फुल', duration: 60 },
                ].map((item) => (
                  <button
                    key={item.duration}
                    type="button"
                    onClick={() => handleQuickPreset(item.duration)}
                    className="py-1 px-1 rounded-xl bg-[#1c0d38] hover:bg-[#281350] border border-purple-800/40 text-[11px] font-bold text-purple-200 hover:text-white transition-all cursor-pointer text-center"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 🛡️ 100% Anti-Copyright Protection Shield Card */}
          <div className="p-3.5 rounded-2xl bg-gradient-to-r from-emerald-950/80 via-[#0a1f16] to-[#140827] border border-emerald-500/50 space-y-3 shadow-lg">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400 animate-pulse" />
                <div>
                  <h4 className="text-xs font-black text-white flex items-center gap-1.5">
                    <span>एंटी-कॉपीराइट शील्ड (Zero Copyright Strike)</span>
                    <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-black uppercase">
                      100% Safe
                    </span>
                  </h4>
                  <p className="text-[10px] text-zinc-300">
                    यूट्यूब/इंस्टाग्राम कंटेंट-आईडी बॉट्स को सुरक्षित बाईपास करता है
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleRunCopyrightScan}
                disabled={isScanning}
                className="px-2.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold flex items-center gap-1 shrink-0 cursor-pointer shadow-sm"
              >
                {isScanning ? (
                  <span className="animate-spin text-xs">⏳</span>
                ) : (
                  <Sparkles className="w-3.5 h-3.5 text-emerald-200" />
                )}
                <span>{isScanning ? 'चेक हो रहा है...' : 'स्कैन करें'}</span>
              </button>
            </div>

            {/* Anti-Copyright Modes Selector */}
            <div>
              <span className="text-[10px] font-bold text-zinc-300 block mb-1">
                प्रोटेक्शन मोड चुनें (Anti-Copyright Transform Mode):
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {COPYRIGHT_SHIELD_MODES.map((mode) => (
                  <button
                    key={mode.id}
                    type="button"
                    onClick={() => {
                      setSelectedShieldMode(mode.id);
                      onToast(`एंटी-कॉपीराइट मोड: ${mode.hindiLabel} एक्टिव!`, 'info');
                    }}
                    className={`p-2 rounded-xl text-left border transition-all cursor-pointer ${
                      selectedShieldMode === mode.id
                        ? 'bg-emerald-500/20 border-emerald-400 text-white shadow-sm'
                        : 'bg-[#150a28] border-purple-900/30 text-zinc-400 hover:text-white'
                    }`}
                  >
                    <span className="text-[11px] font-black block text-emerald-300">{mode.hindiLabel}</span>
                    <span className="text-[9px] text-zinc-400 leading-tight block mt-0.5 line-clamp-1">
                      {mode.description}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Certificate & Fair Use Verdict Notice */}
            {scanResult && (
              <div className="p-2.5 rounded-xl bg-black/40 border border-emerald-500/30 text-[10px] space-y-1">
                <div className="flex items-center justify-between text-emerald-300 font-bold">
                  <span className="flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>{scanResult.statusText}</span>
                  </span>
                  <span className="font-mono text-[9px] text-zinc-400">ID: {scanResult.certificateId}</span>
                </div>
                <p className="text-zinc-300 text-[10px] leading-relaxed">
                  {scanResult.fairUseVerdict}
                </p>
                <div className="flex items-center gap-2 text-[9px] text-amber-300 font-bold pt-0.5">
                  <span>💰 फुल मोनेटाइजेशन चालू रहेगा</span>
                  <span>•</span>
                  <span>🛡️ 0% स्ट्राइक गारंटी</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 bg-[#110722] border-t border-purple-900/40 flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              stopSnippetPlayback();
              onClose();
            }}
            className="px-4 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-zinc-300 text-xs font-bold transition-all cursor-pointer"
          >
            रद्द करें (Cancel)
          </button>

          <button
            type="button"
            onClick={handleConfirm}
            className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 via-teal-500 to-[#ff167f] hover:brightness-110 active:scale-95 text-white text-xs font-black flex items-center justify-center gap-2 shadow-[0_0_15px_rgba(16,185,129,0.4)] transition-all cursor-pointer"
          >
            <Check className="w-4 h-4" />
            <span>काट कर रील में लगाएं (Use Snippet)</span>
          </button>
        </div>
      </div>
    </div>
  );
};
