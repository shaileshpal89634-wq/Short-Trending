import React, { useState, useRef, useEffect } from 'react';
import { UserProfile, PostItem, MusicTrack } from '../types';
import { User, Edit3, Settings, Coins, Eye, Heart, Bookmark, Grid, LogOut, Check, Sparkles, Shield, Bell, HelpCircle, Globe, ChevronRight, Mail, Download, Store, Share2, Star, Camera, Image as ImageIcon, Trash2, X, Plus, Upload, Music, Play, Square, Clock, Mic } from 'lucide-react';
import { TranslationStrings } from '../i18n/translations';
import { LANGUAGES } from '../i18n/languages';
import { SettingsModal } from './SettingsModal';
import { audioPreviewEngine } from '../utils/audioPreview';
import { getStoredApnaMusicTracks, deleteApnaMusicTrack } from '../utils/apnaMusicStorage';

interface ProfileViewProps {
  user: UserProfile;
  userPosts: PostItem[];
  savedPosts: PostItem[];
  likedPosts: PostItem[];
  currentLang: string;
  t: TranslationStrings;
  onOpenLanguageSelector: () => void;
  onUpdateProfile: (updated: Partial<UserProfile>) => void;
  onOpenRewards: () => void;
  onOpenAppDownload?: () => void;
  onOpenShareAppDownload?: () => void;
  onOpenPlayStoreOpinion?: () => void;
  onOpenPlayConsole?: () => void;
  onOpenAuth: () => void;
  onLogout: () => void;
  onSelectPost: (post: PostItem) => void;
  onSharePost?: (post: PostItem) => void;
  onDownloadPost?: (post: PostItem) => void;
  onToast: (msg: string, type?: 'success' | 'error' | 'info' | 'coin') => void;
  onOpenAdminAuth?: () => void;
  onOpenCompetitions?: () => void;
  onOpenStoryCreator?: () => void;
  onOpenStoryViewer?: (groupIndex: number) => void;
  onOpenApnaMusicStudio?: (initialTab?: 'library' | 'upload' | 'record') => void;
  onSelectMusicTrackForReel?: (track: MusicTrack) => void;
}

export const ProfileView: React.FC<ProfileViewProps> = ({
  user,
  userPosts,
  savedPosts,
  likedPosts,
  currentLang,
  t,
  onOpenLanguageSelector,
  onUpdateProfile,
  onOpenRewards,
  onOpenCompetitions,
  onOpenAppDownload,
  onOpenShareAppDownload,
  onOpenPlayStoreOpinion,
  onOpenPlayConsole,
  onOpenAuth,
  onLogout,
  onSelectPost,
  onSharePost,
  onDownloadPost,
  onToast,
  onOpenAdminAuth,
  onOpenStoryCreator,
  onOpenStoryViewer,
  onOpenApnaMusicStudio,
  onSelectMusicTrackForReel,
}) => {
  const [activeTab, setActiveTab] = useState<'posts' | 'saved' | 'liked' | 'music'>('posts');
  const [apnaMusicTracks, setApnaMusicTracks] = useState<MusicTrack[]>([]);
  const [playingTrackId, setPlayingTrackId] = useState<string | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showPhotoSheet, setShowPhotoSheet] = useState(false);

  // Sync Apna Music Tracks
  useEffect(() => {
    setApnaMusicTracks(getStoredApnaMusicTracks());
    const handleSync = () => {
      setApnaMusicTracks(getStoredApnaMusicTracks());
    };
    window.addEventListener('trending_apna_music_changed', handleSync);
    return () => {
      window.removeEventListener('trending_apna_music_changed', handleSync);
    };
  }, []);

  // Audio Preview Listener
  useEffect(() => {
    const unsub = audioPreviewEngine.subscribe((id, isPlaying) => {
      setPlayingTrackId(isPlaying ? id : null);
    });
    return () => {
      unsub();
      audioPreviewEngine.stop();
    };
  }, []);

  // Hidden inputs for Instagram-style gallery & camera picker
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  // Edit state
  const [editName, setEditName] = useState(user.name);
  const [editUsername, setEditUsername] = useState(user.username);
  const [editBio, setEditBio] = useState(user.bio);
  const [editAvatarUrl, setEditAvatarUrl] = useState(user.avatarUrl);

  const TRENDY_AVATARS = [
    { id: 'av1', label: 'Cyber Hero', url: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=300&h=300&fit=crop&crop=faces' },
    { id: 'av2', label: 'Gold VIP', url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=300&fit=crop&crop=faces' },
    { id: 'av3', label: 'Beats DJ', url: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=300&h=300&fit=crop&crop=faces' },
    { id: 'av4', label: 'Neon Star', url: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=300&h=300&fit=crop&crop=faces' },
    { id: 'av5', label: 'Anime Style', url: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=300&h=300&fit=crop&crop=faces' },
    { id: 'av6', label: 'Creator Boy', url: 'https://images.unsplash.com/photo-1539571696357-5a69c17a67c6?w=300&h=300&fit=crop&crop=faces' },
  ];

  // Process chosen photo file from Gallery or Camera
  const handleImageFile = (file: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      onToast('कृपया एक वैध फ़ोटो (JPG/PNG/WebP) चुनें', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        // High quality square center crop and canvas compression for smooth storage
        const canvas = document.createElement('canvas');
        const size = 360;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const minDim = Math.min(img.width, img.height);
          const sx = (img.width - minDim) / 2;
          const sy = (img.height - minDim) / 2;
          ctx.drawImage(img, sx, sy, minDim, minDim, 0, 0, size, size);
          const dataUrl = canvas.toDataURL('image/jpeg', 0.88);
          onUpdateProfile({ avatarUrl: dataUrl });
          setEditAvatarUrl(dataUrl);
          setShowPhotoSheet(false);
          onToast('📸 गैलरी से प्रोफ़ाइल फ़ोटो अपडेट हो गई! (Photo Updated)', 'success');
        } else {
          const rawData = event.target?.result as string;
          onUpdateProfile({ avatarUrl: rawData });
          setEditAvatarUrl(rawData);
          setShowPhotoSheet(false);
          onToast('📸 प्रोफ़ाइल फ़ोटो बदल दी गई!', 'success');
        }
      };
      img.onerror = () => {
        onToast('फ़ोटो लोड करने में त्रुटि हुई', 'error');
      };
      img.src = event.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleImageFile(file);
    }
    e.target.value = '';
  };

  const handleRemovePhoto = () => {
    onUpdateProfile({ avatarUrl: '' });
    setEditAvatarUrl('');
    setShowPhotoSheet(false);
    onToast('प्रोफ़ाइल फ़ोटो हटा दी गई', 'info');
  };

  const currentLangObj = LANGUAGES.find((l) => l.code === currentLang) || LANGUAGES[1];

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editName.trim()) {
      onToast('Name cannot be empty', 'error');
      return;
    }
    onUpdateProfile({
      name: editName.trim(),
      username: editUsername.trim().replace(/\s+/g, '_').toLowerCase(),
      bio: editBio.trim(),
      avatarUrl: editAvatarUrl.trim(),
    });
    setShowEditModal(false);
    onToast('Profile updated successfully! ✨', 'success');
  };

  const currentTabPosts =
    activeTab === 'posts' ? userPosts : activeTab === 'saved' ? savedPosts : likedPosts;

  return (
    <div className="w-full max-w-lg mx-auto p-4 space-y-4 animate-in fade-in duration-200">
      {/* Profile Header Card */}
      <div className="relative rounded-3xl bg-gradient-to-b from-[#1c0e35] to-[#120824] p-5 border border-purple-900/50 text-center shadow-xl">
        <div className="flex justify-between items-center mb-2">
          {/* Quick Language Pill on Profile */}
          <button
            onClick={onOpenLanguageSelector}
            className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#2a164d] hover:bg-[#381e66] text-zinc-200 text-xs font-semibold border border-purple-800/40"
          >
            <Globe className="w-3.5 h-3.5 text-[#ff167f]" />
            <span>{currentLangObj.flag} {currentLangObj.nativeName}</span>
          </button>

          <button
            onClick={() => setShowSettingsModal(true)}
            className="w-8 h-8 rounded-full bg-[#2a164d] text-zinc-300 hover:text-white flex items-center justify-center transition-colors"
            title={t.appSettings}
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>

        {/* Hidden Inputs for Instagram-style Gallery & Camera */}
        <input
          type="file"
          ref={galleryInputRef}
          accept="image/*"
          className="hidden"
          onChange={handleFileInputChange}
        />
        <input
          type="file"
          ref={cameraInputRef}
          accept="image/*"
          capture="user"
          className="hidden"
          onChange={handleFileInputChange}
        />

        {/* Instagram-style Avatar with Camera Badge */}
        <div className="relative inline-block mx-auto mb-2">
          <button
            type="button"
            onClick={() => setShowPhotoSheet(true)}
            className="group relative block rounded-full focus:outline-none focus:ring-4 focus:ring-[#ff167f]/40 cursor-pointer active:scale-95 transition-transform"
            title="प्रोफ़ाइल फ़ोटो बदलें (गैलरी खोलें)"
          >
            <div className="w-24 h-24 sm:w-28 sm:h-28 rounded-full p-[3px] bg-gradient-to-tr from-[#ff167f] via-[#c026d3] to-[#7a35ff] shadow-[0_0_20px_rgba(255,22,127,0.4)]">
              {user.avatarUrl ? (
                <img
                  src={user.avatarUrl}
                  alt={user.name}
                  className="w-full h-full rounded-full object-cover"
                />
              ) : (
                <div className="w-full h-full rounded-full bg-[#1b0d33] flex items-center justify-center text-3xl font-black text-white">
                  {user.name.charAt(0)}
                </div>
              )}
            </div>

            {/* Instagram Hover / Tap Overlay */}
            <div className="absolute inset-0 rounded-full bg-black/40 backdrop-blur-[1px] opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center text-white transition-opacity">
              <Camera className="w-6 h-6 text-white drop-shadow-md" />
              <span className="text-[10px] font-bold mt-0.5">बदलें</span>
            </div>

            {/* Instagram Camera Badge on bottom-right */}
            <span className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white flex items-center justify-center shadow-lg ring-2 ring-[#120824] group-hover:scale-110 active:scale-90 transition-transform">
              <Camera className="w-4 h-4" />
            </span>
          </button>
        </div>

        {/* Instagram-style "Change Photo" Action Button */}
        <div className="mb-2 flex items-center justify-center gap-2">
          <button
            type="button"
            onClick={() => setShowPhotoSheet(true)}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#261447]/90 hover:bg-[#341b61] border border-purple-700/50 text-[11px] font-bold text-[#ff7cb4] hover:text-white transition-colors cursor-pointer active:scale-95 shadow-sm"
          >
            <ImageIcon className="w-3.5 h-3.5 text-[#ff167f]" />
            <span>फ़ोटो बदलें (Open Gallery)</span>
          </button>
        </div>

        {/* Names & Bio */}
        <h2 className="text-xl font-black text-white tracking-tight flex items-center justify-center gap-1.5">
          {user.name}
        </h2>
        <p className="text-xs text-purple-300 font-semibold mt-0.5">
          @{user.username || 'trending_creator'}
        </p>

        {user.bio && (
          <p className="text-xs text-zinc-300 mt-2 max-w-xs mx-auto leading-relaxed">
            {user.bio}
          </p>
        )}

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-2 my-4 pt-3 border-t border-purple-900/40">
          <div className="p-2.5 rounded-2xl bg-[#1f103d]/80 border border-purple-900/30">
            <span className="block text-base sm:text-lg font-extrabold text-white">
              {user.followers.toLocaleString()}
            </span>
            <span className="text-[11px] text-zinc-400 font-medium">Followers</span>
          </div>
          <div className="p-2.5 rounded-2xl bg-[#1f103d]/80 border border-purple-900/30">
            <span className="block text-base sm:text-lg font-extrabold text-white">
              {user.following.toLocaleString()}
            </span>
            <span className="text-[11px] text-zinc-400 font-medium">Following</span>
          </div>
          <div className="p-2.5 rounded-2xl bg-[#1f103d]/80 border border-purple-900/30">
            <span className="block text-base sm:text-lg font-extrabold text-[#ff167f]">
              {user.likes.toLocaleString()}
            </span>
            <span className="text-[11px] text-zinc-400 font-medium">Likes</span>
          </div>
        </div>

        {/* Action Button */}
        <div className="flex gap-2">
          <button
            onClick={() => {
              setEditName(user.name);
              setEditUsername(user.username);
              setEditBio(user.bio);
              setEditAvatarUrl(user.avatarUrl);
              setShowEditModal(true);
            }}
            className="flex-1 py-2.5 rounded-xl bg-[#261447] hover:bg-[#341b61] text-white text-xs font-bold border border-purple-800/40 flex items-center justify-center gap-1.5 transition-all"
          >
            <Edit3 className="w-3.5 h-3.5 text-[#ff167f]" /> {t.editProfile}
          </button>

          <button
            onClick={onOpenRewards}
            className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-amber-500/90 to-yellow-500/90 hover:brightness-110 text-black text-xs font-extrabold shadow-[0_0_15px_rgba(245,158,11,0.3)] flex items-center justify-center gap-1.5 transition-all"
          >
            <span>🪙</span> {t.navRewards} (₹{(user.coins / 10).toFixed(1)})
          </button>
        </div>

        {/* All-India Talent Competitions Button */}
        {onOpenCompetitions && (
          <button
            onClick={onOpenCompetitions}
            className="w-full mt-2 py-2.5 px-3 rounded-2xl bg-gradient-to-r from-[#2a0e4a] via-[#1b0833] to-[#120524] hover:border-amber-400/50 border border-purple-800/50 text-white text-xs font-bold flex items-center justify-between transition-all active:scale-[0.99] cursor-pointer shadow-md group"
          >
            <div className="flex items-center gap-2">
              <span className="text-base">🏆</span>
              <div className="text-left">
                <span className="font-black text-amber-300 block leading-tight">
                  All-India Talent Competitions (प्रतियोगिता)
                </span>
                <span className="text-[10px] text-purple-300">
                  भाग लें, वोट्स पाएं व नकद इनाम जीतें
                </span>
              </div>
            </div>
            <span className="px-2 py-0.5 rounded-full bg-amber-400 text-black text-[10px] font-black group-hover:scale-105 transition-transform">
              OPEN ARENA →
            </span>
          </button>
        )}

        {/* Instagram Story Highlights */}
        <div className="pt-3 border-t border-purple-900/30">
          <div className="flex items-center justify-between mb-2 px-1">
            <span className="text-[11px] font-bold text-zinc-300">Story Highlights</span>
            <span className="text-[10px] text-zinc-500">Keep stories on profile</span>
          </div>

          <div className="flex items-center gap-3 overflow-x-auto no-scrollbar py-1">
            {/* 1. Add New Highlight */}
            <button
              onClick={() => {
                if (onOpenStoryCreator) onOpenStoryCreator();
                else onToast('Opening Story Studio...', 'info');
              }}
              className="flex flex-col items-center gap-1 shrink-0 group cursor-pointer focus:outline-none"
            >
              <div className="w-14 h-14 rounded-full border-2 border-dashed border-purple-500/50 bg-[#160a2b] flex items-center justify-center text-zinc-300 group-hover:border-pink-500 group-hover:text-pink-400 group-hover:scale-105 transition-all">
                <Plus className="w-5 h-5" />
              </div>
              <span className="text-[10px] font-semibold text-zinc-400 group-hover:text-white">
                New
              </span>
            </button>

            {/* Preset Highlights with Instagram gradient borders */}
            {[
              { id: 'h_art', name: '🎨 Art', count: 12, bg: 'from-amber-500 to-rose-600', icon: '🎨', groupIdx: 4 },
              { id: 'h_wins', name: '🏆 Winners', count: 8, bg: 'from-yellow-400 to-amber-600', icon: '🏆', groupIdx: 4 },
              { id: 'h_music', name: '🎤 Songs', count: 15, bg: 'from-purple-600 to-indigo-600', icon: '🎵', groupIdx: 1 },
              { id: 'h_dance', name: '💃 Dance', count: 24, bg: 'from-pink-500 to-rose-500', icon: '💃', groupIdx: 0 },
              { id: 'h_reels', name: '✨ Reels', count: 32, bg: 'from-cyan-500 to-blue-600', icon: '⚡', groupIdx: 2 },
            ].map((hl) => (
              <button
                key={hl.id}
                onClick={() => {
                  if (onOpenStoryViewer) {
                    onOpenStoryViewer(hl.groupIdx);
                  } else {
                    onToast(`Opening ${hl.name} stories ✨`, 'info');
                  }
                }}
                className="flex flex-col items-center gap-1 shrink-0 group cursor-pointer focus:outline-none"
              >
                <div className="p-[2px] rounded-full bg-gradient-to-tr from-purple-700/60 to-pink-600/60 group-hover:from-[#ff167f] group-hover:to-[#fbbf24] transition-all group-hover:scale-105">
                  <div className="w-14 h-14 rounded-full bg-[#120824] p-1 flex items-center justify-center">
                    <div className={`w-full h-full rounded-full bg-gradient-to-tr ${hl.bg} flex items-center justify-center text-xl shadow-inner`}>
                      {hl.icon}
                    </div>
                  </div>
                </div>
                <span className="text-[10px] font-semibold text-zinc-300 max-w-[58px] truncate group-hover:text-white">
                  {hl.name}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>


      {/* Creator Tools & Monetization Banner */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-[#170c2d] to-[#120824] border border-purple-900/50 space-y-3 shadow-md">
        <div className="flex items-center justify-between">
          <div>
            <div className="flex items-center gap-2">
              <h3 className="font-bold text-white text-xs sm:text-sm flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-[#ff167f]" /> {t.creatorDashboard}
              </h3>
              {user.isMonetized ? (
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-black border border-emerald-500/30">
                  Monetized 👑 (Unlimited Payouts)
                </span>
              ) : (
                <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px] font-bold border border-amber-500/30">
                  Max ₹100 Payout
                </span>
              )}
            </div>
            <p className="text-[11px] text-purple-300 mt-0.5">
              1,00,000 Coins अथवा (100k Views + 5k Followers) पर मोनेटाइज
            </p>
          </div>

          <button
            onClick={onOpenRewards}
            className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white text-xs font-bold shadow-md hover:brightness-110 transition-all flex items-center gap-1 cursor-pointer"
          >
            Monetize <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>

        {/* Progress Grid */}
        <div className="grid grid-cols-3 gap-1.5 pt-2 border-t border-purple-900/30 text-xs">
          <div className="p-2 rounded-xl bg-[#1d0e37] border border-amber-800/30">
            <span className="text-[9px] text-amber-300/80 block truncate">1. Coins (100k)</span>
            <div className="flex items-center justify-between mt-0.5">
              <span className="font-bold text-amber-300 text-[11px]">{(user.coins || 0).toLocaleString()}</span>
              <span className="text-[9px] font-black text-amber-400">{Math.min(100, Math.round(((user.coins || 0) / 100000) * 100))}%</span>
            </div>
          </div>

          <div className="p-2 rounded-xl bg-[#1d0e37] border border-cyan-800/30">
            <span className="text-[9px] text-cyan-300/80 block truncate">2. Views (100k)</span>
            <div className="flex items-center justify-between mt-0.5">
              <span className="font-bold text-cyan-300 text-[11px]">{(user.views || 0).toLocaleString()}</span>
              <span className="text-[9px] font-black text-cyan-400">{Math.min(100, Math.round(((user.views || 0) / 100000) * 100))}%</span>
            </div>
          </div>

          <div className="p-2 rounded-xl bg-[#1d0e37] border border-rose-800/30">
            <span className="text-[9px] text-rose-300/80 block truncate">3. Follow (5k)</span>
            <div className="flex items-center justify-between mt-0.5">
              <span className="font-bold text-[#ff167f] text-[11px]">{(user.followers || 0).toLocaleString()}</span>
              <span className="text-[9px] font-black text-[#ff167f]">{Math.min(100, Math.round(((user.followers || 0) / 5000) * 100))}%</span>
            </div>
          </div>
        </div>
      </div>

      {/* Play Store & Google Website Public Hub */}
      {(onOpenPlayStoreOpinion || onOpenAppDownload || onOpenPlayConsole) && (
        <div className="p-4 rounded-2xl bg-[#140b26] border border-emerald-500/35 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h3 className="text-xs sm:text-sm font-bold text-white flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-emerald-400" />
                <span>Play Store &amp; Google Website Public Hub</span>
              </h3>
              <p className="text-[11px] text-zinc-400 mt-0.5">
                Play Console publishing, public opinions, and Android/Web app download
              </p>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2">
            {onOpenPlayConsole && (
              <button
                type="button"
                onClick={onOpenPlayConsole}
                className="min-h-[42px] px-2.5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:brightness-110 text-white text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
              >
                <Store className="w-3.5 h-3.5" />
                <span>Play Console</span>
              </button>
            )}
            {onOpenPlayStoreOpinion && (
              <button
                type="button"
                onClick={onOpenPlayStoreOpinion}
                className="min-h-[42px] px-2.5 py-2 rounded-xl bg-[#22113e] hover:bg-[#2d1752] border border-emerald-500/40 text-emerald-300 text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
              >
                <Star className="w-3.5 h-3.5 fill-current" />
                <span>Opinions</span>
              </button>
            )}
            {onOpenAppDownload && (
              <button
                type="button"
                onClick={onOpenAppDownload}
                className="min-h-[42px] px-2.5 py-2 rounded-xl bg-[#22113e] hover:bg-[#2d1752] border border-purple-700/50 text-white text-[11px] font-bold flex items-center justify-center gap-1 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5 text-pink-400" />
                <span>Get App</span>
              </button>
            )}
          </div>
        </div>
      )}

      {/* Content Tabs */}
      <div className="flex border-b border-purple-900/40">
        {[
          { id: 'posts', label: t.myVideos, count: userPosts.length, icon: Grid },
          { id: 'music', label: 'Apna Music 🎙️', count: apnaMusicTracks.length, icon: Music },
          { id: 'saved', label: t.savedVideos, count: savedPosts.length, icon: Bookmark },
          { id: 'liked', label: t.likedVideos, count: likedPosts.length, icon: Heart },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex-1 py-3 flex items-center justify-center gap-1.5 text-xs font-bold transition-all relative ${
                activeTab === tab.id
                  ? 'text-[#ff167f]'
                  : 'text-zinc-400 hover:text-zinc-200'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
              <span className="text-[10px] text-zinc-500">({tab.count})</span>
              {activeTab === tab.id && (
                <div className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#ff167f] shadow-[0_0_8px_#ff167f]" />
              )}
            </button>
          );
        })}
      </div>

      {/* APNA MUSIC TAB VIEW */}
      {activeTab === 'music' ? (
        <div className="space-y-3 pt-2">
          {/* Quick Studio Launcher Card */}
          <div className="p-3.5 rounded-2xl bg-gradient-to-r from-emerald-950/70 via-[#101b17] to-purple-950/70 border border-emerald-500/40 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-lg">
            <div>
              <div className="flex items-center gap-2">
                <span className="text-xs sm:text-sm font-black text-white">
                  अपना म्यूजिक स्टूडियो (Apna Music Studio)
                </span>
                <span className="px-2 py-0.2 rounded-full bg-emerald-500/20 text-emerald-300 text-[9px] font-black uppercase">
                  5-8 Min
                </span>
              </div>
              <p className="text-[11px] text-zinc-300 mt-0.5">
                फ़ोन से पूरा गाना (MP3) अपलोड करें अथवा लाइव माइक से आवाज़/शायरी रिकॉर्ड करें।
              </p>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onOpenApnaMusicStudio && onOpenApnaMusicStudio('upload')}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold flex items-center gap-1.5 shadow-md active:scale-95 transition-all cursor-pointer"
              >
                <Upload className="w-3.5 h-3.5" />
                <span>गाना अपलोड करें</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenApnaMusicStudio && onOpenApnaMusicStudio('record')}
                className="px-3 py-1.5 rounded-xl bg-[#ff167f] hover:bg-[#e0146f] text-white text-xs font-bold flex items-center gap-1.5 shadow-md active:scale-95 transition-all cursor-pointer"
              >
                <Mic className="w-3.5 h-3.5" />
                <span>आवाज़ रिकॉर्ड करें</span>
              </button>
            </div>
          </div>

          {/* Tracks List */}
          {apnaMusicTracks.length === 0 ? (
            <div className="py-16 text-center text-xs text-zinc-400 space-y-2 bg-[#120724] rounded-2xl border border-purple-900/30 p-6">
              <div className="w-12 h-12 mx-auto rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center">
                <Music className="w-6 h-6" />
              </div>
              <p className="text-white font-bold">आपकी कोई कस्टम ऑडियो या गाना नहीं है</p>
              <p className="text-[11px] text-zinc-400">
                अपने फ़ोन से MP3 अपलोड करें या लाइव माइक से रिकॉर्ड करके ओरिजिनल साउंड बनाएं!
              </p>
              <button
                onClick={() => onOpenApnaMusicStudio && onOpenApnaMusicStudio('upload')}
                className="mt-2 px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold cursor-pointer"
              >
                गाना अपलोड करें 🎵
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {apnaMusicTracks.map((track) => {
                const isPlaying = playingTrackId === track.id;
                return (
                  <div
                    key={track.id}
                    className={`p-3 rounded-2xl border transition-all flex items-center justify-between gap-2.5 ${
                      isPlaying
                        ? 'bg-[#1b1535] border-emerald-400 shadow-[0_0_15px_rgba(16,185,129,0.3)]'
                        : 'bg-[#130926] hover:bg-[#1a0c33] border-purple-900/40'
                    }`}
                  >
                    {/* Cover & Play */}
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative w-12 h-12 rounded-xl overflow-hidden bg-purple-950 shrink-0">
                        <img
                          src={track.coverUrl || 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=120'}
                          alt={track.title}
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            if (isPlaying) {
                              audioPreviewEngine.stop();
                              setPlayingTrackId(null);
                            } else {
                              audioPreviewEngine.togglePlay(track.id, track.audioSynthPattern, track.audioUrl);
                              setPlayingTrackId(track.id);
                            }
                          }}
                          className="absolute inset-0 bg-black/45 hover:bg-black/65 flex items-center justify-center text-white transition-colors cursor-pointer"
                        >
                          {isPlaying ? (
                            <Square className="w-4 h-4 fill-white text-white animate-pulse" />
                          ) : (
                            <Play className="w-4 h-4 fill-white text-white ml-0.5" />
                          )}
                        </button>
                      </div>

                      {/* Details */}
                      <div className="truncate">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <h4 className="text-xs sm:text-sm font-bold text-white truncate">
                            {track.title}
                          </h4>
                          <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-black">
                            Apna Music
                          </span>
                          {track.isOriginalSound && (
                            <span className="px-1.5 py-0.2 rounded bg-purple-500/20 text-purple-300 text-[9px] font-bold">
                              Original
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
                              (5-8m Full Video)
                            </span>
                          )}
                          {track.reelsCount && (
                            <>
                              <span>•</span>
                              <span className="text-pink-400 font-medium">{track.reelsCount} reels</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1.5 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          audioPreviewEngine.stop();
                          if (onSelectMusicTrackForReel) {
                            onSelectMusicTrackForReel(track);
                          }
                        }}
                        className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 active:scale-95 text-white text-xs font-bold shadow-md flex items-center gap-1 transition-all cursor-pointer"
                        title="इस गाने से नई रील बनाएं"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        <span>रील बनाएं</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => {
                          deleteApnaMusicTrack(track.id);
                          onToast(`गाना "${track.title}" हटा दिया गया`, 'info');
                        }}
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
      ) : (
        /* Posts Grid */
        currentTabPosts.length === 0 ? (
          <div className="py-16 text-center text-xs text-zinc-500 space-y-1">
            <p>No videos in this section yet.</p>
            <p className="text-zinc-600">Create a reel to publish to your profile!</p>
          </div>
        ) : (
          <div className="grid grid-cols-3 gap-2">
            {currentTabPosts.map((post) => (
              <div
                key={post.id}
                onClick={() => onSelectPost(post)}
                className="group relative aspect-[9/14] rounded-xl overflow-hidden bg-[#180e2b] cursor-pointer border border-purple-900/40 hover:border-[#ff167f] transition-all"
              >
                {post.thumbnailUrl || post.imageUrl ? (
                  <img
                    src={post.thumbnailUrl || post.imageUrl || ''}
                    alt={post.caption}
                    className="w-full h-full object-cover"
                  />
                ) : post.videoUrl ? (
                  <video src={post.videoUrl} className="w-full h-full object-cover" muted />
                ) : (
                  <div className="w-full h-full bg-gradient-to-b from-[#2d1152] to-[#120824] flex items-center justify-center text-xs font-bold text-white p-2 text-center">
                    {post.caption.slice(0, 20)}...
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/80 pointer-events-none" />
                
                {/* Quick Share & Download actions */}
                <div className="absolute top-1.5 right-1.5 flex items-center gap-1 z-10">
                  {onSharePost && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSharePost(post);
                      }}
                      className="w-6 h-6 rounded-full bg-black/60 hover:bg-[#ff167f] text-white flex items-center justify-center transition-all shadow-md active:scale-90 cursor-pointer"
                      title="Share Video (वीडियो शेयर करें)"
                    >
                      <Share2 className="w-3 h-3" />
                    </button>
                  )}
                  {onDownloadPost && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onDownloadPost(post);
                      }}
                      className="w-6 h-6 rounded-full bg-black/60 hover:bg-emerald-600 text-white flex items-center justify-center transition-all shadow-md active:scale-90 cursor-pointer"
                      title="Download Video (Short Trending Watermark)"
                    >
                      <Download className="w-3 h-3" />
                    </button>
                  )}
                </div>

                <div className="absolute bottom-1.5 left-1.5 text-white text-[10px] font-bold flex items-center gap-1">
                  <Eye className="w-3 h-3 text-cyan-400" />
                  {post.views || 0}
                </div>
              </div>
            ))}
          </div>
        )
      )}

      {/* Edit Profile Modal */}
      {showEditModal && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md bg-[#130924] border border-purple-900/60 rounded-3xl p-5 space-y-4 shadow-2xl">
            <h3 className="text-lg font-bold text-white flex items-center gap-2">
              <Edit3 className="w-4 h-4 text-[#ff167f]" /> {t.editProfile}
            </h3>

            <form onSubmit={handleSaveProfile} className="space-y-3">
              {/* Instagram-style Avatar Editor inside Edit Profile */}
              <div className="flex flex-col items-center justify-center py-2 border-b border-purple-900/40 mb-2">
                <div
                  className="relative group cursor-pointer"
                  onClick={() => {
                    setShowPhotoSheet(true);
                  }}
                >
                  <div className="w-20 h-20 rounded-full p-[2.5px] bg-gradient-to-tr from-[#ff167f] via-purple-500 to-[#7a35ff] shadow-lg">
                    {editAvatarUrl ? (
                      <img
                        src={editAvatarUrl}
                        alt="Avatar"
                        className="w-full h-full rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full rounded-full bg-[#1b0d33] flex items-center justify-center text-2xl font-black text-white">
                        {editName.charAt(0) || user.name.charAt(0)}
                      </div>
                    )}
                  </div>
                  <div className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity">
                    <Camera className="w-5 h-5 text-white" />
                  </div>
                  <span className="absolute bottom-0 right-0 w-6 h-6 rounded-full bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white flex items-center justify-center text-xs shadow-md ring-2 ring-[#130924]">
                    <Camera className="w-3 h-3" />
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setShowPhotoSheet(true)}
                  className="mt-2 text-xs font-bold text-[#ff167f] hover:text-[#ff4097] flex items-center gap-1.5 transition-colors cursor-pointer"
                >
                  <ImageIcon className="w-3.5 h-3.5" /> फ़ोटो या अवतार बदलें (Open Gallery)
                </button>
              </div>

              <div>
                <label className="text-xs text-zinc-300 font-medium block mb-1">
                  Display Name
                </label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full bg-[#0d0718] border border-purple-800/50 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#ff167f]"
                />
              </div>

              <div>
                <label className="text-xs text-zinc-300 font-medium block mb-1">
                  Username (@handle)
                </label>
                <input
                  type="text"
                  value={editUsername}
                  onChange={(e) => setEditUsername(e.target.value)}
                  className="w-full bg-[#0d0718] border border-purple-800/50 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#ff167f]"
                />
              </div>

              <div>
                <label className="text-xs text-zinc-300 font-medium block mb-1">
                  Bio / Headline
                </label>
                <textarea
                  value={editBio}
                  onChange={(e) => setEditBio(e.target.value)}
                  rows={2}
                  className="w-full bg-[#0d0718] border border-purple-800/50 rounded-xl px-3 py-2 text-xs text-white focus:outline-none focus:border-[#ff167f]"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowEditModal(false)}
                  className="flex-1 py-2.5 rounded-xl bg-[#22133e] text-zinc-300 text-xs font-bold"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white text-xs font-bold shadow-lg"
                >
                  Save Profile
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Comprehensive Trending Short Settings Modal */}
      <SettingsModal
        isOpen={showSettingsModal}
        onClose={() => setShowSettingsModal(false)}
        user={user}
        currentLang={currentLang}
        onChangeLang={onOpenLanguageSelector}
        t={t}
        onUpdateProfile={onUpdateProfile}
        onOpenRewards={onOpenRewards}
        onOpenAdminAuth={onOpenAdminAuth}
        onOpenApnaMusicStudio={() => {
          setShowSettingsModal(false);
          if (onOpenApnaMusicStudio) onOpenApnaMusicStudio('library');
        }}
        onLogout={onLogout}
        onOpenAuth={onOpenAuth}
        onToast={onToast}
      />

      {/* Instagram-style Photo Change Action Sheet / Bottom Sheet */}
      {showPhotoSheet && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
          <div className="w-full max-w-sm bg-[#160c29] border border-purple-900/60 rounded-t-[32px] sm:rounded-3xl p-5 space-y-4 shadow-2xl animate-in slide-in-from-bottom duration-300">
            {/* Top Drag Handle Indicator for Mobile */}
            <div className="w-12 h-1.5 bg-zinc-600/60 rounded-full mx-auto sm:hidden mb-1" />

            {/* Sheet Header */}
            <div className="flex items-center justify-between pb-3 border-b border-purple-900/40">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-full p-[2px] bg-gradient-to-tr from-[#ff167f] via-purple-500 to-[#7a35ff]">
                  {user.avatarUrl ? (
                    <img
                      src={user.avatarUrl}
                      alt={user.name}
                      className="w-full h-full rounded-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full rounded-full bg-[#1b0d33] flex items-center justify-center text-sm font-bold text-white">
                      {user.name.charAt(0)}
                    </div>
                  )}
                </div>
                <div>
                  <h3 className="text-sm font-black text-white">प्रोफ़ाइल फ़ोटो बदलें</h3>
                  <p className="text-[11px] text-zinc-400">Change Profile Photo • @{user.username || 'trending'}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPhotoSheet(false)}
                className="w-8 h-8 rounded-full bg-[#261447] text-zinc-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Action Options (Instagram Style) */}
            <div className="space-y-2.5 pt-1">
              {/* 1. Choose from Gallery */}
              <button
                type="button"
                onClick={() => {
                  galleryInputRef.current?.click();
                }}
                className="w-full p-3.5 rounded-2xl bg-[#23123f] hover:bg-[#2e1853] active:scale-[0.98] text-left flex items-center justify-between border border-purple-800/40 transition-all cursor-pointer shadow-md group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-sky-500/20 to-blue-600/20 border border-sky-500/40 flex items-center justify-center text-sky-400 group-hover:scale-105 transition-transform shadow-inner">
                    <ImageIcon className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs font-black text-white block">
                      गैलरी से चुनें (Choose from Gallery)
                    </span>
                    <span className="text-[10px] text-zinc-400">
                      मोबाइल या कंप्यूटर की गैलरी तुरंत खोलें
                    </span>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-sky-500/20 text-sky-300 text-[10px] font-bold border border-sky-500/30">
                  Open Gallery
                </span>
              </button>

              {/* 2. Take Photo with Camera */}
              <button
                type="button"
                onClick={() => {
                  cameraInputRef.current?.click();
                }}
                className="w-full p-3.5 rounded-2xl bg-[#23123f] hover:bg-[#2e1853] active:scale-[0.98] text-left flex items-center justify-between border border-purple-800/40 transition-all cursor-pointer shadow-md group"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500/20 to-teal-600/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 group-hover:scale-105 transition-transform shadow-inner">
                    <Camera className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs font-black text-white block">
                      कैमरा से फोटो खींचें (Take Photo)
                    </span>
                    <span className="text-[10px] text-zinc-400">
                      तुरंत सेल्फ़ी या नया फोटो क्लिक करें
                    </span>
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/30">
                  Camera
                </span>
              </button>

              {/* 3. Preset Creator Avatars */}
              <div className="p-3 rounded-2xl bg-[#1c0e35] border border-purple-900/50 space-y-2">
                <div className="flex items-center justify-between text-[11px] font-bold text-purple-300">
                  <span className="flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-amber-400" /> स्टाइलिश अवतार (Trendy Creator Avatars):
                  </span>
                </div>
                <div className="grid grid-cols-6 gap-2 pt-0.5">
                  {TRENDY_AVATARS.map((av) => (
                    <button
                      key={av.id}
                      type="button"
                      onClick={() => {
                        onUpdateProfile({ avatarUrl: av.url });
                        setEditAvatarUrl(av.url);
                        setShowPhotoSheet(false);
                        onToast(`✨ ${av.label} अवतार लगाया गया!`, 'success');
                      }}
                      className="group relative rounded-full p-[1.5px] hover:scale-110 active:scale-95 transition-all focus:outline-none cursor-pointer"
                      title={av.label}
                    >
                      <img
                        src={av.url}
                        alt={av.label}
                        className="w-9 h-9 rounded-full object-cover border border-purple-500/50 group-hover:border-[#ff167f] shadow-sm"
                      />
                    </button>
                  ))}
                </div>
              </div>

              {/* 4. Remove current photo (only if avatarUrl exists) */}
              {Boolean(user.avatarUrl) && (
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  className="w-full p-3 rounded-2xl bg-rose-950/40 hover:bg-rose-950/70 active:scale-[0.98] text-left flex items-center gap-3 border border-rose-800/30 transition-all cursor-pointer"
                >
                  <div className="w-9 h-9 rounded-xl bg-rose-500/20 text-rose-400 flex items-center justify-center">
                    <Trash2 className="w-4 h-4" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-rose-300 block">
                      वर्तमान फ़ोटो हटाएं (Remove current picture)
                    </span>
                    <span className="text-[10px] text-rose-400/80">
                      डिफ़ॉल्ट नाम के पहले अक्षर पर वापस सेट करें
                    </span>
                  </div>
                </button>
              )}
            </div>

            {/* Cancel Button */}
            <div className="pt-2">
              <button
                type="button"
                onClick={() => setShowPhotoSheet(false)}
                className="w-full py-2.5 rounded-xl bg-[#23123f] hover:bg-[#2d1850] text-zinc-300 text-xs font-bold transition-colors cursor-pointer"
              >
                रद्द करें (Cancel)
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
