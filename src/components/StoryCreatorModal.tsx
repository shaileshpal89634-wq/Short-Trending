import React, { useState, useRef, useEffect } from 'react';
import {
  X,
  Camera,
  RefreshCw,
  Sparkles,
  Type,
  Smile,
  Music,
  Download,
  Send,
  Check,
  Palette,
  Sliders,
  MapPin,
  Clock,
  HelpCircle,
  BarChart2,
  Image as ImageIcon,
  ChevronRight,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { StoryService } from '../data/sampleStories';
import { ANDROID_MEDIA_ACCEPT, isVideoFile } from '../utils/mediaAudioSync';
import confetti from 'canvas-confetti';

interface StoryCreatorModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentUser: { username: string; name: string; avatarUrl?: string };
  onStoryPublished: () => void;
  onToast: (msg: string, type?: 'success' | 'error' | 'info' | 'coin') => void;
  onSwitchToReel?: () => void;
}

const PRESET_STORY_IMAGES = [
  { label: 'Sunset Vibe', url: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=900&auto=format&fit=crop&q=80' },
  { label: 'Backstage', url: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=900&auto=format&fit=crop&q=80' },
  { label: 'Studio Mic', url: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=900&auto=format&fit=crop&q=80' },
  { label: 'Stage Lights', url: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=900&auto=format&fit=crop&q=80' },
];

export const StoryCreatorModal: React.FC<StoryCreatorModalProps> = ({
  isOpen,
  onClose,
  currentUser,
  onStoryPublished,
  onToast,
  onSwitchToReel,
}) => {
  const [mediaPreview, setMediaPreview] = useState<string | null>(PRESET_STORY_IMAGES[0].url);
  const [uploadedMediaType, setUploadedMediaType] = useState<'image' | 'video'>('image');
  const [fileSizeLabel, setFileSizeLabel] = useState<string | null>(null);
  const [activeTool, setActiveTool] = useState<'none' | 'text' | 'stickers' | 'filter'>('none');
  const [textOverlay, setTextOverlay] = useState('');
  const [textColor, setTextColor] = useState('#ffffff');
  const [activeFilter, setActiveFilter] = useState<'none' | 'vibrant' | 'warm' | 'cool' | 'retro'>('none');
  const [selectedSticker, setSelectedSticker] = useState<{ type: string; text: string } | null>(null);
  const [musicTitle, setMusicTitle] = useState('Original Audio');
  const [isMuted, setIsMuted] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const sizeMb = file.size / (1024 * 1024);
      if (sizeMb > 2048) {
        onToast(`स्टोरी फ़ाइल ${sizeMb.toFixed(1)} MB है! अधिकतम सीमा 2 GB (2048 MB) है।`, 'error');
        return;
      }
      const isVid = isVideoFile(file);
      const url = URL.createObjectURL(file);
      setMediaPreview(url);
      setUploadedMediaType(isVid ? 'video' : 'image');
      setFileSizeLabel(`${sizeMb.toFixed(1)} MB`);
      if (isVid) {
        setMusicTitle('Original Audio');
        setIsMuted(false);
      }
      onToast(`${isVid ? 'Video (Original Audio)' : 'Photo'} (${sizeMb.toFixed(1)} MB / 500MB+ Ready) loaded into Story Studio! ✨`, 'success');
    }
  };

  const handlePublishStory = () => {
    if (!mediaPreview) {
      onToast('Please take or select a photo or video for your story!', 'error');
      return;
    }

    StoryService.addStory(
      currentUser,
      mediaPreview,
      uploadedMediaType,
      textOverlay,
      musicTitle
    );

    confetti({
      particleCount: 80,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#ff167f', '#c026d3', '#fbbf24'],
    });

    onToast('Your Story has been published to Trending! ⭕✨', 'coin');
    onStoryPublished();
    onClose();
  };

  const filterClass = {
    none: '',
    vibrant: 'contrast-125 saturate-150',
    warm: 'sepia-25 hue-rotate-15 saturate-125',
    cool: 'hue-rotate-180 brightness-105',
    retro: 'grayscale-50 contrast-110 brightness-95',
  }[activeFilter];

  return (
    <div className="fixed inset-0 z-50 bg-black flex items-center justify-center select-none animate-in fade-in duration-200">
      <div className="relative w-full max-w-md h-full max-h-[100dvh] bg-[#0c0414] overflow-hidden flex flex-col justify-between">
        {/* Main Canvas Area */}
        <div className="relative flex-1 bg-black flex items-center justify-center overflow-hidden">
          {mediaPreview ? (
            uploadedMediaType === 'video' ? (
              <video
                src={mediaPreview}
                autoPlay
                loop
                muted={isMuted}
                playsInline
                className={`w-full h-full object-cover transition-all ${filterClass}`}
              />
            ) : (
              <img
                src={mediaPreview}
                alt="Story Preview"
                className={`w-full h-full object-cover transition-all ${filterClass}`}
              />
            )
          ) : (
            <div className="flex flex-col items-center justify-center text-white/50 space-y-3">
              <Camera className="w-16 h-16 text-pink-500 animate-pulse" />
              <p className="text-xs font-bold text-white">Select photo or 5+ min video (500MB+ / 2GB Max) below</p>
            </div>
          )}
          {fileSizeLabel && (
            <div className="absolute top-16 left-4 z-20 px-2.5 py-1 rounded-full bg-black/70 border border-emerald-400/40 text-[10px] font-bold text-emerald-300">
              {fileSizeLabel} • 500MB+ Ready
            </div>
          )}

          {/* Vignette gradients */}
          <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-black/80 to-transparent pointer-events-none" />
          <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-black/90 to-transparent pointer-events-none" />

          {/* Floating Text Overlay */}
          {textOverlay && (
            <div className="absolute inset-x-6 top-1/3 flex items-center justify-center pointer-events-none">
              <span
                className="px-4 py-2 rounded-2xl bg-black/60 backdrop-blur-md font-black text-center text-lg sm:text-xl shadow-2xl leading-snug"
                style={{ color: textColor }}
              >
                {textOverlay}
              </span>
            </div>
          )}

          {/* Sticker Overlay */}
          {selectedSticker && (
            <div className="absolute inset-x-6 bottom-32 flex items-center justify-center pointer-events-none">
              <div className="px-4 py-2 rounded-2xl bg-white text-black font-black text-sm shadow-2xl flex items-center gap-1.5 animate-bounce">
                <span>📍</span>
                <span>{selectedSticker.text}</span>
              </div>
            </div>
          )}

          {/* Top Tools Strip (Close, Music, Aa Text, Stickers, Filters) */}
          <div className="absolute top-4 inset-x-4 z-20 flex items-center justify-between">
            <button
              onClick={onClose}
              className="p-2 rounded-full bg-black/50 text-white hover:bg-black/80 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5 stroke-[2.5]" />
            </button>

            {/* "Add audio" pill matching Instagram reference */}
            <div className="flex items-center gap-1.5">
              <div className="px-3.5 py-1.5 rounded-full bg-black/50 backdrop-blur-md border border-white/20 text-white text-xs font-bold flex items-center gap-1.5 shadow-md">
                <Music className="w-3.5 h-3.5 text-pink-400" />
                <span>{uploadedMediaType === 'video' ? 'Original Audio' : 'Add audio'}</span>
              </div>
              {uploadedMediaType === 'video' && (
                <button
                  type="button"
                  onClick={() => setIsMuted((prev) => !prev)}
                  className="p-2 rounded-full bg-black/50 text-white hover:bg-black/80 cursor-pointer"
                  aria-label={isMuted ? 'Unmute story preview' : 'Mute story preview'}
                >
                  {isMuted ? <VolumeX className="w-4 h-4 text-rose-400" /> : <Volume2 className="w-4 h-4 text-emerald-400" />}
                </button>
              )}
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setActiveTool(activeTool === 'text' ? 'none' : 'text')}
                className={`p-2 rounded-full transition-colors cursor-pointer ${
                  activeTool === 'text' ? 'bg-[#ff167f] text-white' : 'bg-black/50 text-white'
                }`}
                title="Add Text"
              >
                <Type className="w-4 h-4" />
              </button>

              <button
                onClick={() => setActiveTool(activeTool === 'stickers' ? 'none' : 'stickers')}
                className={`p-2 rounded-full transition-colors cursor-pointer ${
                  activeTool === 'stickers' ? 'bg-[#ff167f] text-white' : 'bg-black/50 text-white'
                }`}
                title="Stickers"
              >
                <Smile className="w-4 h-4" />
              </button>

              <button
                onClick={() => setActiveTool(activeTool === 'filter' ? 'none' : 'filter')}
                className={`p-2 rounded-full transition-colors cursor-pointer ${
                  activeTool === 'filter' ? 'bg-[#ff167f] text-white' : 'bg-black/50 text-white'
                }`}
                title="Filters"
              >
                <Sparkles className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Tool drawers */}
          {activeTool === 'text' && (
            <div className="absolute top-16 inset-x-4 z-30 p-3 rounded-2xl bg-black/80 backdrop-blur-md border border-white/20 space-y-2">
              <input
                type="text"
                autoFocus
                value={textOverlay}
                onChange={(e) => setTextOverlay(e.target.value)}
                placeholder="Type your story text..."
                className="w-full bg-white/10 border border-white/20 rounded-xl px-3 py-2 text-sm text-white placeholder-white/50 focus:outline-none"
              />
              <div className="flex gap-2 justify-center">
                {['#ffffff', '#ff167f', '#fbbf24', '#10b981', '#3b82f6', '#000000'].map((color) => (
                  <button
                    key={color}
                    onClick={() => setTextColor(color)}
                    className={`w-6 h-6 rounded-full border-2 transition-transform ${
                      textColor === color ? 'scale-125 border-white' : 'border-transparent'
                    }`}
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
            </div>
          )}

          {activeTool === 'stickers' && (
            <div className="absolute top-16 inset-x-4 z-30 p-3 rounded-2xl bg-black/80 backdrop-blur-md border border-white/20">
              <span className="text-[10px] text-white/60 font-bold block mb-2">QUICK STICKERS</span>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { type: 'location', text: '📍 Patna, India' },
                  { type: 'location', text: '📍 Mumbai Studio' },
                  { type: 'poll', text: '🔥 Trending Vibe' },
                  { type: 'music', text: '🎵 Bhojpuri Beats' },
                ].map((stk, i) => (
                  <button
                    key={i}
                    onClick={() => {
                      setSelectedSticker(stk);
                      setActiveTool('none');
                    }}
                    className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <span>{stk.text}</span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {activeTool === 'filter' && (
            <div className="absolute top-16 inset-x-4 z-30 p-2.5 rounded-2xl bg-black/80 backdrop-blur-md border border-white/20 flex gap-2 overflow-x-auto">
              {(['none', 'vibrant', 'warm', 'cool', 'retro'] as const).map((f) => (
                <button
                  key={f}
                  onClick={() => setActiveFilter(f)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold capitalize transition-all ${
                    activeFilter === f
                      ? 'bg-[#ff167f] text-white shadow-md'
                      : 'bg-white/10 text-white/70 hover:text-white'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Bottom Drawer: Preset Photos + Gallery Button + Mode Switcher */}
        <div className="relative z-20 p-3.5 bg-[#0a0314] border-t border-purple-900/40 space-y-3">
          {/* Quick Preset Photos strip */}
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-none items-center">
            {/* Gallery Picker button */}
            <label className="shrink-0 w-16 h-16 rounded-xl border border-dashed border-purple-500/60 bg-purple-950/30 flex flex-col items-center justify-center text-white cursor-pointer hover:bg-purple-900/40 transition-colors">
              <input
                ref={fileInputRef}
                type="file"
                accept={ANDROID_MEDIA_ACCEPT}
                onChange={handleFileUpload}
                className="hidden"
              />
              <ImageIcon className="w-5 h-5 text-pink-400" />
              <span className="text-[8px] font-bold mt-0.5 text-center leading-tight">500MB+</span>
            </label>

            {PRESET_STORY_IMAGES.map((preset, idx) => (
              <button
                key={idx}
                onClick={() => {
                  setMediaPreview(preset.url);
                  setUploadedMediaType('image');
                  setFileSizeLabel(null);
                }}
                className={`shrink-0 w-16 h-16 rounded-xl overflow-hidden border-2 transition-all cursor-pointer relative ${
                  mediaPreview === preset.url
                    ? 'border-[#ff167f] scale-105 shadow-md shadow-pink-500/30'
                    : 'border-white/10 opacity-70 hover:opacity-100'
                }`}
              >
                <img src={preset.url} alt={preset.label} className="w-full h-full object-cover" />
                <span className="absolute bottom-0 inset-x-0 bg-black/75 text-[8px] text-white font-bold truncate px-1 text-center">
                  {preset.label}
                </span>
              </button>
            ))}
          </div>

          {/* Action Row: Your Story (Instagram style) & Send to */}
          <div className="flex items-center gap-2">
            <button
              onClick={handlePublishStory}
              className="flex-1 py-3 px-4 rounded-2xl bg-gradient-to-r from-[#ff167f] via-[#c026d3] to-[#7a35ff] hover:brightness-110 active:scale-95 text-white font-black text-xs sm:text-sm tracking-wide shadow-xl shadow-pink-500/30 flex items-center justify-center gap-2 transition-all cursor-pointer"
            >
              <div className="w-5 h-5 rounded-full border-2 border-white flex items-center justify-center text-[10px]">
                ⭕
              </div>
              <span>Your Story (स्टोरी में शेयर करें)</span>
            </button>

            <button
              onClick={handlePublishStory}
              className="py-3 px-3.5 rounded-2xl bg-white/10 hover:bg-white/20 text-white font-bold text-xs flex items-center gap-1 active:scale-95 transition-all cursor-pointer"
            >
              <span>Close Friends 💚</span>
            </button>
          </div>

          {/* Bottom Mode Switcher matching reference screenshots: STORY | REEL | TEMPLATES */}
          <div className="flex justify-center items-center gap-6 pt-1 text-xs font-black uppercase tracking-wider text-white/50">
            <button className="text-white border-b-2 border-[#ff167f] pb-0.5">
              STORY
            </button>
            <button
              onClick={() => {
                onClose();
                if (onSwitchToReel) onSwitchToReel();
              }}
              className="hover:text-white transition-colors cursor-pointer"
            >
              REEL
            </button>
            <button
              onClick={() => {
                onClose();
                if (onSwitchToReel) onSwitchToReel();
              }}
              className="hover:text-white transition-colors cursor-pointer"
            >
              POST
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
