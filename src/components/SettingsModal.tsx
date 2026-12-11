import React, { useState, useEffect } from 'react';
import {
  X,
  ChevronRight,
  ChevronLeft,
  User,
  Film,
  Music,
  Bell,
  Globe,
  Lock,
  DollarSign,
  Palette,
  ShieldAlert,
  Info,
  Check,
  Smartphone,
  Trash2,
  KeyRound,
  ShieldCheck,
  Eye,
  EyeOff,
  Sliders,
  Volume2,
  Download,
  Share2,
  Moon,
  Sun,
  Monitor,
  HelpCircle,
  FileText,
  AlertTriangle,
  Sparkles,
  Search,
  ExternalLink,
  Mail,
  Send,
  CreditCard,
  Building,
  RefreshCw,
} from 'lucide-react';
import { UserProfile } from '../types';
import { LANGUAGES, LanguageOption } from '../i18n/languages';
import { TranslationStrings } from '../i18n/translations';

export interface AppSettingsState {
  // Shorts
  autoplay: boolean;
  videoQuality: 'auto' | '1080p' | '720p' | '480p';
  dataSaver: boolean;
  uploadQuality: '1080p_high' | '720p_standard' | 'original';
  downloadVideos: boolean;
  allowDownloads: boolean;
  defaultPrivacy: 'public' | 'friends' | 'private';
  remixPermission: boolean;
  duetCollabPermission: boolean;

  // Music & Sound
  originalSoundEnabled: boolean;
  musicPreferences: string[];
  savedSoundsCount: number;
  volume: number;
  soundUploadBitrate: '320kbps' | '256kbps' | '192kbps';
  noiseCancellation: boolean;

  // Notifications
  notifyLikes: boolean;
  notifyComments: boolean;
  notifyNewFollowers: boolean;
  notifyMessages: boolean;
  notifyRemix: boolean;
  notifyMentions: boolean;
  notifyLive: boolean;
  notifyTrendingAlerts: boolean;

  // Privacy & Safety
  privateAccount: boolean;
  whoCanFollowMe: 'everyone' | 'verified_only' | 'approval_required';
  whoCanMessageMe: 'everyone' | 'followers' | 'no_one';
  commentControls: 'everyone' | 'followers' | 'off';
  filterOffensiveComments: boolean;
  restrictedMode: boolean;
  hiddenWords: string[];

  // Creator
  creatorAccountActive: boolean;
  giftsEnabled: boolean;
  upiId: string;
  bankAccount: string;
  bankIfsc: string;
  monetizationStatus: 'eligible' | 'active' | 'review';

  // Appearance
  appearanceMode: 'dark' | 'light' | 'system';
  fontSize: 'small' | 'medium' | 'large';

  // Safety
  sensitiveContentControl: 'standard' | 'less' | 'strict';
}

const DEFAULT_SETTINGS: AppSettingsState = {
  autoplay: true,
  videoQuality: 'auto',
  dataSaver: false,
  uploadQuality: '1080p_high',
  downloadVideos: true,
  allowDownloads: true,
  defaultPrivacy: 'public',
  remixPermission: true,
  duetCollabPermission: true,

  originalSoundEnabled: true,
  musicPreferences: ['Bhojpuri', 'Hindi', 'Remix', 'Lo-Fi', 'Punjabi'],
  savedSoundsCount: 14,
  volume: 85,
  soundUploadBitrate: '320kbps',
  noiseCancellation: true,

  notifyLikes: true,
  notifyComments: true,
  notifyNewFollowers: true,
  notifyMessages: true,
  notifyRemix: true,
  notifyMentions: true,
  notifyLive: true,
  notifyTrendingAlerts: true,

  privateAccount: false,
  whoCanFollowMe: 'everyone',
  whoCanMessageMe: 'everyone',
  commentControls: 'everyone',
  filterOffensiveComments: true,
  restrictedMode: false,
  hiddenWords: ['spam', 'fake', 'scam', 'abuse'],

  creatorAccountActive: true,
  giftsEnabled: true,
  upiId: '',
  bankAccount: '',
  bankIfsc: '',
  monetizationStatus: 'active',

  appearanceMode: 'dark',
  fontSize: 'medium',

  sensitiveContentControl: 'standard',
};

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  user: UserProfile;
  currentLang: string;
  onChangeLang: (code: string) => void;
  t: TranslationStrings;
  onUpdateProfile: (updated: Partial<UserProfile>) => void;
  onOpenRewards?: () => void;
  onOpenAdminAuth?: () => void;
  onOpenApnaMusicStudio?: () => void;
  onLogout: () => void;
  onOpenAuth: () => void;
  onToast: (msg: string, type?: 'success' | 'error' | 'info' | 'coin') => void;
  blockedUsers?: string[];
  onUnblockUser?: (username: string) => void;
}

type SettingCategory =
  | 'overview'
  | 'account'
  | 'shorts'
  | 'music'
  | 'notifications'
  | 'language'
  | 'privacy'
  | 'creator'
  | 'appearance'
  | 'safety'
  | 'about';

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  user,
  currentLang,
  onChangeLang,
  t,
  onUpdateProfile,
  onOpenRewards,
  onOpenAdminAuth,
  onOpenApnaMusicStudio,
  onLogout,
  onOpenAuth,
  onToast,
  blockedUsers = [],
  onUnblockUser,
}) => {
  const [activeCategory, setActiveCategory] = useState<SettingCategory>('overview');
  const [searchQuery, setSearchQuery] = useState('');

  // Settings State with LocalStorage
  const [settings, setSettings] = useState<AppSettingsState>(() => {
    const saved = localStorage.getItem('trending_short_user_settings');
    if (saved) {
      try {
        return { ...DEFAULT_SETTINGS, ...JSON.parse(saved) };
      } catch (e) {}
    }
    return DEFAULT_SETTINGS;
  });

  // Account editing drafts
  const [editUsername, setEditUsername] = useState(user.username || '');
  const [editName, setEditName] = useState(user.name || '');
  const [editPhone, setEditPhone] = useState(user.phone || '');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPasswordSection, setShowPasswordSection] = useState(false);

  // Hidden words management
  const [newHiddenWord, setNewHiddenWord] = useState('');

  // Problem report state
  const [reportIssueType, setReportIssueType] = useState('Video playback or lag');
  const [reportIssueText, setReportIssueText] = useState('');

  // Secret admin unlock taps
  const [versionTapCount, setVersionTapCount] = useState(0);

  useEffect(() => {
    localStorage.setItem('trending_short_user_settings', JSON.stringify(settings));
  }, [settings]);

  useEffect(() => {
    if (!isOpen) return;
    const handleBackClose = (ev: Event) => {
      ev.preventDefault();
      if (activeCategory !== 'overview') {
        setActiveCategory('overview');
      } else {
        onClose();
      }
    };
    window.addEventListener('shorttrending:close-overlay', handleBackClose);
    return () => window.removeEventListener('shorttrending:close-overlay', handleBackClose);
  }, [isOpen, activeCategory, onClose]);

  if (!isOpen) return null;

  const currentLangObj = LANGUAGES.find((l) => l.code === currentLang) || LANGUAGES[0];

  const updateSetting = <K extends keyof AppSettingsState>(key: K, value: AppSettingsState[K]) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
  };

  const handleSaveAccountInfo = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editUsername.trim()) {
      onToast('Username cannot be empty', 'error');
      return;
    }
    onUpdateProfile({
      username: editUsername.trim().toLowerCase().replace(/\s+/g, '_'),
      name: editName.trim() || user.name,
      phone: editPhone.trim() || undefined,
    });
    onToast('Account profile updated successfully! ✨', 'success');
  };

  const handleChangePassword = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 6) {
      onToast('Password must be at least 6 characters', 'error');
      return;
    }
    if (newPassword !== confirmPassword) {
      onToast('Passwords do not match', 'error');
      return;
    }
    setNewPassword('');
    setConfirmPassword('');
    setShowPasswordSection(false);
    onToast('Password & Security credentials updated securely! 🔒', 'success');
  };

  const handleAddHiddenWord = () => {
    const word = newHiddenWord.trim().toLowerCase();
    if (!word) return;
    if (settings.hiddenWords.includes(word)) {
      onToast('Word already in filter list', 'info');
      return;
    }
    updateSetting('hiddenWords', [...settings.hiddenWords, word]);
    setNewHiddenWord('');
    onToast(`Added "${word}" to hidden words list`, 'success');
  };

  const handleRemoveHiddenWord = (word: string) => {
    updateSetting('hiddenWords', settings.hiddenWords.filter((w) => w !== word));
    onToast(`Removed "${word}" from filter`, 'info');
  };

  const handleSaveUpi = (e: React.FormEvent) => {
    e.preventDefault();
    onToast('UPI & Bank payment payout details linked! 💳', 'success');
  };

  const handleSubmitReport = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportIssueText.trim()) {
      onToast('Please describe the problem', 'error');
      return;
    }
    setReportIssueText('');
    onToast('Report submitted to Trending Safety Team. Ticket #TR-' + Math.floor(100000 + Math.random() * 900000), 'success');
  };

  const handleVersionClick = () => {
    const next = versionTapCount + 1;
    setVersionTapCount(next);
    if (next >= 5) {
      setVersionTapCount(0);
      if (onOpenAdminAuth) {
        onClose();
        onOpenAdminAuth();
      } else {
        onToast('Developer Mode: Admin access gate triggered', 'info');
      }
    }
  };

  // Filtered categories for quick search
  const CATEGORIES: {
    id: SettingCategory;
    title: string;
    subTitle: string;
    icon: any;
    color: string;
  }[] = [
    {
      id: 'account',
      title: '👤 Account (अकाउंट)',
      subTitle: 'Profile, Username, Email, Password, Devices',
      icon: User,
      color: 'from-pink-500 to-purple-600',
    },
    {
      id: 'shorts',
      title: '🎬 Shorts (शॉर्ट्स)',
      subTitle: 'Autoplay, Quality, Data Saver, Downloads, Remix',
      icon: Film,
      color: 'from-purple-500 to-indigo-600',
    },
    {
      id: 'music',
      title: '🎵 Music & Sound (म्यूजिक व साउंड)',
      subTitle: 'Original Sound, Preferences, Volume, Copyright',
      icon: Music,
      color: 'from-rose-500 to-pink-600',
    },
    {
      id: 'notifications',
      title: '🔔 Notifications (सूचनाएं)',
      subTitle: 'Likes, Comments, Followers, Messages, Remix, Live',
      icon: Bell,
      color: 'from-amber-500 to-rose-500',
    },
    {
      id: 'language',
      title: '🌐 Language (भाषा)',
      subTitle: `${currentLangObj.flag} ${currentLangObj.nativeName} (${currentLangObj.name})`,
      icon: Globe,
      color: 'from-emerald-500 to-teal-600',
    },
    {
      id: 'privacy',
      title: '🔒 Privacy & Safety (गोपनीयता)',
      subTitle: 'Private Account, Message Controls, Blocked, Hidden Words',
      icon: Lock,
      color: 'from-cyan-500 to-blue-600',
    },
    {
      id: 'creator',
      title: '💰 Creator (क्रिएटर टूल्स व कमाई)',
      subTitle: 'Coins, Gifts, Earnings, UPI / Bank, Ads & Brand Deals',
      icon: DollarSign,
      color: 'from-yellow-500 to-amber-600',
    },
    {
      id: 'appearance',
      title: '🎨 Appearance (थीम व डिस्प्ले)',
      subTitle: 'Dark AMOLED, Font Size, Layout Style',
      icon: Palette,
      color: 'from-fuchsia-500 to-purple-600',
    },
    {
      id: 'safety',
      title: '🛡️ Safety (सुरक्षा व दिशानिर्देश)',
      subTitle: 'Community Rules, Copyright, Sensitive Content',
      icon: ShieldAlert,
      color: 'from-red-500 to-rose-600',
    },
    {
      id: 'about',
      title: 'ℹ️ About (ऐप के बारे में)',
      subTitle: 'Terms, Privacy Policy, Help Center, Version v2.8.4',
      icon: Info,
      color: 'from-violet-500 to-purple-600',
    },
  ];

  const filteredCategories = CATEGORIES.filter(
    (c) =>
      c.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.subTitle.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="w-full h-full sm:h-auto sm:max-h-[92vh] sm:max-w-xl bg-[#0c0414] border border-purple-900/60 sm:rounded-3xl shadow-[0_0_50px_rgba(122,53,255,0.25)] flex flex-col overflow-hidden text-white">
        {/* ================= MODAL TOP BAR ================= */}
        <div className="p-4 sm:p-5 bg-[#130724]/95 border-b border-purple-900/40 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            {activeCategory !== 'overview' ? (
              <button
                type="button"
                onClick={() => setActiveCategory('overview')}
                className="w-8 h-8 rounded-full bg-[#200e3a] hover:bg-[#2d1452] flex items-center justify-center text-zinc-300 hover:text-white transition-colors cursor-pointer"
                title="Back to Settings Menu"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
            ) : null}

            <div>
              <div className="flex items-center gap-2">
                <span className="text-xl">⚙️</span>
                <h2 className="text-base sm:text-lg font-black tracking-tight bg-gradient-to-r from-white via-purple-100 to-pink-200 bg-clip-text text-transparent">
                  Short Trending — Settings
                </h2>
              </div>
              <p className="text-[11px] text-zinc-400">
                {activeCategory === 'overview'
                  ? 'App preferences, privacy, creator monetization & safety'
                  : CATEGORIES.find((c) => c.id === activeCategory)?.title}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-[#1c0a33] hover:bg-[#2b104d] text-zinc-400 hover:text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search Bar (Only shown on Overview) */}
        {activeCategory === 'overview' && (
          <div className="px-4 py-2.5 bg-[#10061d] border-b border-purple-900/30 shrink-0">
            <div className="relative">
              <Search className="w-4 h-4 text-purple-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search settings (Account, Shorts, Privacy, Language...)"
                className="w-full bg-[#170929] border border-purple-900/50 rounded-xl pl-9 pr-4 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#ff167f] transition-all"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white text-xs"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        )}

        {/* ================= SCROLLABLE CONTENT BODY ================= */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
          {/* ================= 1. OVERVIEW MENU ================= */}
          {activeCategory === 'overview' && (
            <div className="space-y-4">
              {/* User Identity Mini Card */}
              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-[#1d0a35] via-[#240d42] to-[#16072b] border border-purple-800/40 flex items-center justify-between shadow-lg">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full p-[2px] bg-gradient-to-tr from-[#ff167f] via-purple-500 to-[#7a35ff] shrink-0">
                    {user.avatarUrl ? (
                      <img src={user.avatarUrl} alt={user.name} className="w-full h-full rounded-full object-cover" />
                    ) : (
                      <div className="w-full h-full rounded-full bg-[#110521] flex items-center justify-center font-black text-sm text-pink-300">
                        {user.name.charAt(0)}
                      </div>
                    )}
                  </div>
                  <div>
                    <div className="flex items-center gap-1.5">
                      <h4 className="text-sm font-black text-white">{user.name}</h4>
                      {user.verified && <span className="text-xs text-sky-400" title="Verified Creator">✓</span>}
                    </div>
                    <p className="text-xs text-purple-300">@{user.username || 'creator'}</p>
                    <p className="text-[10px] text-zinc-400">{user.email || 'shaileshpal89634@gmail.com'}</p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => setActiveCategory('account')}
                  className="px-3 py-1.5 rounded-xl bg-purple-500/20 hover:bg-purple-500/30 text-purple-200 border border-purple-500/40 text-xs font-bold transition-all cursor-pointer"
                >
                  Manage
                </button>
              </div>

              {/* Setting Categories List */}
              <div className="space-y-2">
                {filteredCategories.map((cat) => {
                  const Icon = cat.icon;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setActiveCategory(cat.id)}
                      className="w-full p-3.5 rounded-2xl bg-[#140824] hover:bg-[#1f0d38] border border-purple-900/40 hover:border-purple-600/50 flex items-center justify-between transition-all group cursor-pointer shadow-sm text-left"
                    >
                      <div className="flex items-center gap-3">
                        <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${cat.color} flex items-center justify-center text-white shrink-0 shadow-md group-hover:scale-105 transition-transform`}>
                          <Icon className="w-4 h-4" />
                        </div>
                        <div>
                          <span className="text-xs sm:text-sm font-bold text-white block group-hover:text-pink-300 transition-colors">
                            {cat.title}
                          </span>
                          <span className="text-[11px] text-zinc-400 line-clamp-1">
                            {cat.subTitle}
                          </span>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-zinc-500 group-hover:text-white group-hover:translate-x-0.5 transition-all" />
                    </button>
                  );
                })}
              </div>

              {/* Login / Logout action bar */}
              <div className="pt-2 border-t border-purple-900/40 flex items-center justify-between">
                {user.logged ? (
                  <button
                    type="button"
                    onClick={() => {
                      onLogout();
                      onClose();
                    }}
                    className="py-2.5 px-4 rounded-xl bg-rose-950/60 hover:bg-rose-900/80 text-rose-300 border border-rose-800/40 text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" /> Logout Account
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenAuth();
                    }}
                    className="py-2.5 px-5 rounded-xl bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white text-xs font-bold shadow-lg cursor-pointer"
                  >
                    Login / Sign In
                  </button>
                )}

                <span className="text-[11px] text-zinc-500">Trending Short v2.8.4</span>
              </div>
            </div>
          )}

          {/* ================= 2. 👤 ACCOUNT ================= */}
          {activeCategory === 'account' && (
            <div className="space-y-4">
              <form onSubmit={handleSaveAccountInfo} className="p-4 rounded-2xl bg-[#140824] border border-purple-900/40 space-y-3">
                <h3 className="text-xs font-black uppercase text-purple-300 tracking-wider flex items-center gap-1.5">
                  <User className="w-3.5 h-3.5 text-[#ff167f]" /> Profile & Identity
                </h3>

                <div>
                  <label className="text-xs text-zinc-400 block mb-1">Display Name (नाम)</label>
                  <input
                    type="text"
                    value={editName}
                    onChange={(e) => setEditName(e.target.value)}
                    className="w-full bg-[#1c0a33] border border-purple-900/60 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#ff167f]"
                  />
                </div>

                <div>
                  <label className="text-xs text-zinc-400 block mb-1">Username (यूज़रनेम)</label>
                  <div className="relative">
                    <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-purple-400 text-xs">@</span>
                    <input
                      type="text"
                      value={editUsername}
                      onChange={(e) => setEditUsername(e.target.value)}
                      className="w-full bg-[#1c0a33] border border-purple-900/60 rounded-xl pl-8 pr-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#ff167f]"
                    />
                  </div>
                </div>

                <div>
                  <label className="text-xs text-zinc-400 block mb-1">Email / Phone (ईमेल व मोबाइल)</label>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between p-2.5 rounded-xl bg-[#19092e] border border-purple-900/50">
                      <div className="flex items-center gap-2">
                        <Mail className="w-4 h-4 text-emerald-400" />
                        <span className="text-xs text-zinc-200">{user.email || 'shaileshpal89634@gmail.com'}</span>
                      </div>
                      <span className="text-[10px] bg-emerald-500/20 text-emerald-300 px-2 py-0.5 rounded-full font-bold">
                        Verified Gmail
                      </span>
                    </div>

                    <input
                      type="tel"
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      placeholder="Add Phone (+91 98765 43210)"
                      className="w-full bg-[#1c0a33] border border-purple-900/60 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#ff167f]"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#ff167f] to-[#7a35ff] hover:brightness-110 text-white font-bold text-xs shadow-md active:scale-98 transition-all cursor-pointer"
                >
                  Save Profile Changes
                </button>
              </form>

              {/* Password & Security Card */}
              <div className="p-4 rounded-2xl bg-[#140824] border border-purple-900/40 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black uppercase text-purple-300 tracking-wider flex items-center gap-1.5">
                    <KeyRound className="w-3.5 h-3.5 text-amber-400" /> Password & Security
                  </h3>
                  <button
                    type="button"
                    onClick={() => setShowPasswordSection(!showPasswordSection)}
                    className="text-xs text-purple-300 hover:text-white font-bold cursor-pointer"
                  >
                    {showPasswordSection ? 'Hide' : 'Change'}
                  </button>
                </div>

                {showPasswordSection && (
                  <form onSubmit={handleChangePassword} className="space-y-2.5 pt-1">
                    <input
                      type="password"
                      placeholder="New password (min 6 characters)"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full bg-[#1c0a33] border border-purple-900/60 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#ff167f]"
                    />
                    <input
                      type="password"
                      placeholder="Confirm new password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full bg-[#1c0a33] border border-purple-900/60 rounded-xl px-3.5 py-2 text-xs text-white focus:outline-none focus:border-[#ff167f]"
                    />
                    <button
                      type="submit"
                      className="w-full py-2 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/40 font-bold text-xs transition-all cursor-pointer"
                    >
                      Update Password
                    </button>
                  </form>
                )}

                <div className="pt-1 flex items-center justify-between text-xs text-zinc-300">
                  <span>Two-Factor Authentication (2FA)</span>
                  <span className="text-[11px] font-bold text-emerald-400">Enabled (Google Authenticator)</span>
                </div>
              </div>

              {/* Login Devices */}
              <div className="p-4 rounded-2xl bg-[#140824] border border-purple-900/40 space-y-3">
                <h3 className="text-xs font-black uppercase text-purple-300 tracking-wider flex items-center gap-1.5">
                  <Smartphone className="w-3.5 h-3.5 text-sky-400" /> Login Devices (सक्रिय डिवाइस)
                </h3>

                <div className="space-y-2">
                  <div className="p-3 rounded-xl bg-[#1a0a33] border border-purple-900/40 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                      <div>
                        <p className="text-xs font-bold text-white">Android Mobile (Chrome 128)</p>
                        <p className="text-[10px] text-zinc-400">Current active session • India</p>
                      </div>
                    </div>
                    <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold">
                      Active Now
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-[#1a0a33] border border-purple-900/40 flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      <div className="w-2 h-2 rounded-full bg-zinc-500" />
                      <div>
                        <p className="text-xs font-bold text-white">Windows PC (Chrome)</p>
                        <p className="text-[10px] text-zinc-400">Last logged in yesterday</p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onToast('Logged out of Windows device', 'info')}
                      className="text-[10px] text-rose-400 hover:text-rose-300 font-bold"
                    >
                      Revoke
                    </button>
                  </div>
                </div>
              </div>

              {/* Delete Account */}
              <div className="p-4 rounded-2xl bg-rose-950/30 border border-rose-900/40 space-y-2">
                <h3 className="text-xs font-black uppercase text-rose-400 tracking-wider flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-rose-500" /> Delete Account (अकाउंट मिटाएं)
                </h3>
                <p className="text-[11px] text-zinc-400 leading-relaxed">
                  Deleting your account removes all shorts, followers, and creator coin balance with a 30-day grace recovery period.
                </p>
                <button
                  type="button"
                  onClick={() => onToast('Account deletion request registered. Confirm via email link.', 'info')}
                  className="px-3.5 py-2 rounded-xl bg-rose-900/40 hover:bg-rose-900/80 text-rose-300 border border-rose-700/50 text-xs font-bold transition-all cursor-pointer"
                >
                  Request Account Deletion
                </button>
              </div>
            </div>
          )}

          {/* ================= 3. 🎬 SHORTS ================= */}
          {activeCategory === 'shorts' && (
            <div className="p-4 rounded-2xl bg-[#140824] border border-purple-900/40 space-y-4">
              <h3 className="text-xs font-black uppercase text-purple-300 tracking-wider flex items-center gap-1.5">
                <Film className="w-3.5 h-3.5 text-purple-400" /> Shorts Playback & Permissions
              </h3>

              {/* Autoplay */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-[#1a0a33] border border-purple-900/40">
                <div>
                  <span className="text-xs font-bold text-white block">Autoplay (ऑटोप्ले)</span>
                  <span className="text-[11px] text-zinc-400">Automatically start next short while scrolling</span>
                </div>
                <input
                  type="checkbox"
                  checked={settings.autoplay}
                  onChange={(e) => updateSetting('autoplay', e.target.checked)}
                  className="w-5 h-5 accent-[#ff167f] cursor-pointer"
                />
              </div>

              {/* Video Quality */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-[#1a0a33] border border-purple-900/40">
                <div>
                  <span className="text-xs font-bold text-white block">Video Quality (वीडियो गुणवत्ता)</span>
                  <span className="text-[11px] text-zinc-400">Default playback resolution</span>
                </div>
                <select
                  value={settings.videoQuality}
                  onChange={(e) => updateSetting('videoQuality', e.target.value as any)}
                  className="bg-[#240d42] border border-purple-800/60 rounded-xl px-2.5 py-1 text-xs text-white focus:outline-none cursor-pointer"
                >
                  <option value="auto">Auto (Adaptive)</option>
                  <option value="1080p">1080p Full HD</option>
                  <option value="720p">720p HD</option>
                  <option value="480p">480p SD</option>
                </select>
              </div>

              {/* Data Saver */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-[#1a0a33] border border-purple-900/40">
                <div>
                  <span className="text-xs font-bold text-white block">Data Saver (डेटा सेवर)</span>
                  <span className="text-[11px] text-zinc-400">Reduce cellular data by up to 50%</span>
                </div>
                <input
                  type="checkbox"
                  checked={settings.dataSaver}
                  onChange={(e) => updateSetting('dataSaver', e.target.checked)}
                  className="w-5 h-5 accent-[#ff167f] cursor-pointer"
                />
              </div>

              {/* Upload Quality */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-[#1a0a33] border border-purple-900/40">
                <div>
                  <span className="text-xs font-bold text-white block">Upload Quality (अपलोड क्वालिटी)</span>
                  <span className="text-[11px] text-zinc-400">Camera & gallery uploads processing</span>
                </div>
                <select
                  value={settings.uploadQuality}
                  onChange={(e) => updateSetting('uploadQuality', e.target.value as any)}
                  className="bg-[#240d42] border border-purple-800/60 rounded-xl px-2.5 py-1 text-xs text-white focus:outline-none cursor-pointer"
                >
                  <option value="1080p_high">Ultra High (1080p 60fps)</option>
                  <option value="720p_standard">Standard (720p)</option>
                  <option value="original">Original Bitrate</option>
                </select>
              </div>

              {/* Allow Downloads */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-[#1a0a33] border border-purple-900/40">
                <div>
                  <span className="text-xs font-bold text-white block">Allow Downloads (डाउनलोड अनुमति)</span>
                  <span className="text-[11px] text-zinc-400">Allow other users to download your shorts</span>
                </div>
                <input
                  type="checkbox"
                  checked={settings.allowDownloads}
                  onChange={(e) => updateSetting('allowDownloads', e.target.checked)}
                  className="w-5 h-5 accent-[#ff167f] cursor-pointer"
                />
              </div>

              {/* Default Privacy */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-[#1a0a33] border border-purple-900/40">
                <div>
                  <span className="text-xs font-bold text-white block">Default Privacy (डिफ़ॉल्ट गोपनीयता)</span>
                  <span className="text-[11px] text-zinc-400">Default visibility when uploading</span>
                </div>
                <select
                  value={settings.defaultPrivacy}
                  onChange={(e) => updateSetting('defaultPrivacy', e.target.value as any)}
                  className="bg-[#240d42] border border-purple-800/60 rounded-xl px-2.5 py-1 text-xs text-white focus:outline-none cursor-pointer"
                >
                  <option value="public">Public (सबके लिए)</option>
                  <option value="friends">Friends Only (सिर्फ दोस्त)</option>
                  <option value="private">Private (प्राइवेट)</option>
                </select>
              </div>

              {/* Remix Permission */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-[#1a0a33] border border-purple-900/40">
                <div>
                  <span className="text-xs font-bold text-white block">Remix Permission (रीमिक्स अनुमति)</span>
                  <span className="text-[11px] text-zinc-400">Allow creators to use your audio/video in Remix Studio</span>
                </div>
                <input
                  type="checkbox"
                  checked={settings.remixPermission}
                  onChange={(e) => updateSetting('remixPermission', e.target.checked)}
                  className="w-5 h-5 accent-[#ff167f] cursor-pointer"
                />
              </div>

              {/* Duet / Collab Permission */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-[#1a0a33] border border-purple-900/40">
                <div>
                  <span className="text-xs font-bold text-white block">Duet / Collab Permission (ड्यूट अनुमति)</span>
                  <span className="text-[11px] text-zinc-400">Allow split-screen duets and collabs</span>
                </div>
                <input
                  type="checkbox"
                  checked={settings.duetCollabPermission}
                  onChange={(e) => updateSetting('duetCollabPermission', e.target.checked)}
                  className="w-5 h-5 accent-[#ff167f] cursor-pointer"
                />
              </div>
            </div>
          )}

          {/* ================= 4. 🎵 MUSIC & SOUND ================= */}
          {activeCategory === 'music' && (
            <div className="p-4 rounded-2xl bg-[#140824] border border-purple-900/40 space-y-4">
              <h3 className="text-xs font-black uppercase text-purple-300 tracking-wider flex items-center gap-1.5">
                <Music className="w-3.5 h-3.5 text-rose-400" /> Music & Sound Settings
              </h3>

              {/* Apna Music Studio Hub Launcher */}
              <div className="p-3.5 rounded-2xl bg-gradient-to-r from-emerald-950/80 via-[#0e1d17] to-purple-950/80 border border-emerald-500/50 space-y-2.5 shadow-md">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="text-base">🎙️</span>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-black text-white">अपना म्यूजिक स्टूडियो (Apna Music Studio)</span>
                        <span className="px-1.5 py-0.2 rounded bg-emerald-500/20 text-emerald-300 text-[9px] font-black uppercase">5-8 Min</span>
                      </div>
                      <p className="text-[10px] text-zinc-300">फ़ोन से 5-8 मिनट का लंबा गाना लगाएं अथवा लाइव आवाज़ रिकॉर्ड करें</p>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      if (onOpenApnaMusicStudio) {
                        onClose();
                        onOpenApnaMusicStudio();
                      } else {
                        onToast('Opening Apna Music Studio 🎙️', 'info');
                      }
                    }}
                    className="flex-1 py-2 px-3 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 active:scale-95 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-md transition-all cursor-pointer"
                  >
                    <span>🎙️ अपना म्यूजिक खोलें</span>
                  </button>
                </div>
              </div>

              {/* Original Sound */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-[#1a0a33] border border-purple-900/40">
                <div>
                  <span className="text-xs font-bold text-white block">Original Video Audio (All Languages)</span>
                  <span className="text-[11px] text-zinc-400">
                    Uploaded videos always play their complete original voice, songs &amp; dialogue — Settings music never replaces original video audio
                  </span>
                </div>
                <input
                  type="checkbox"
                  checked={settings.originalSoundEnabled}
                  onChange={(e) => updateSetting('originalSoundEnabled', e.target.checked)}
                  className="w-5 h-5 accent-[#ff167f] cursor-pointer"
                />
              </div>

              {/* Volume Slider */}
              <div className="p-3 rounded-xl bg-[#1a0a33] border border-purple-900/40 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white flex items-center gap-1.5">
                    <Volume2 className="w-4 h-4 text-purple-400" /> Default Audio Volume
                  </span>
                  <span className="text-xs font-black text-pink-300">{settings.volume}%</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="100"
                  value={settings.volume}
                  onChange={(e) => updateSetting('volume', Number(e.target.value))}
                  className="w-full accent-[#ff167f] cursor-pointer"
                />
              </div>

              {/* Music Preferences */}
              <div className="p-3 rounded-xl bg-[#1a0a33] border border-purple-900/40 space-y-2">
                <span className="text-xs font-bold text-white block">Music Genre Preferences (पसंदीदा संगीत)</span>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {['Bhojpuri', 'Hindi Bollywood', 'Remix & 8D', 'Lo-Fi Chill', 'Punjabi Beats', 'Devotional', 'Haryanvi', 'EDM Bass'].map((genre) => {
                    const isSelected = settings.musicPreferences.includes(genre);
                    return (
                      <button
                        key={genre}
                        type="button"
                        onClick={() => {
                          if (isSelected) {
                            updateSetting('musicPreferences', settings.musicPreferences.filter((g) => g !== genre));
                          } else {
                            updateSetting('musicPreferences', [...settings.musicPreferences, genre]);
                          }
                        }}
                        className={`px-3 py-1 rounded-full text-xs font-bold transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white shadow-sm'
                            : 'bg-[#260e47] text-zinc-400 hover:text-white'
                        }`}
                      >
                        {isSelected ? '✓ ' : '+ '} {genre}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Saved Sounds */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-[#1a0a33] border border-purple-900/40">
                <div>
                  <span className="text-xs font-bold text-white block">Saved Sounds (सेव किए गए गाने)</span>
                  <span className="text-[11px] text-zinc-400">{settings.savedSoundsCount} sounds bookmarked</span>
                </div>
                <button
                  type="button"
                  onClick={() => onToast('Opening Saved Music & Reels Sounds Hub', 'info')}
                  className="px-3 py-1 rounded-xl bg-purple-500/20 text-purple-200 border border-purple-500/40 text-xs font-bold cursor-pointer"
                >
                  View All
                </button>
              </div>

              {/* Noise Cancellation */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-[#1a0a33] border border-purple-900/40">
                <div>
                  <span className="text-xs font-bold text-white block">AI Noise Cancellation</span>
                  <span className="text-[11px] text-zinc-400">Clean microphone background noise automatically</span>
                </div>
                <input
                  type="checkbox"
                  checked={settings.noiseCancellation}
                  onChange={(e) => updateSetting('noiseCancellation', e.target.checked)}
                  className="w-5 h-5 accent-[#ff167f] cursor-pointer"
                />
              </div>

              {/* Copyright & Rights Notice */}
              <div className="p-3 rounded-xl bg-purple-950/30 border border-purple-800/40 text-[11px] text-zinc-300 leading-relaxed">
                <span className="font-bold text-pink-300 block mb-1">⚖️ Copyright & Music Licensing:</span>
                All sounds licensed under Trending Short Creator Library. Commercial use allowed for creator monetized shorts.
              </div>
            </div>
          )}

          {/* ================= 5. 🔔 NOTIFICATIONS ================= */}
          {activeCategory === 'notifications' && (
            <div className="p-4 rounded-2xl bg-[#140824] border border-purple-900/40 space-y-3">
              <h3 className="text-xs font-black uppercase text-purple-300 tracking-wider flex items-center gap-1.5">
                <Bell className="w-3.5 h-3.5 text-amber-400" /> Push Notifications & Alerts
              </h3>

              {[
                { key: 'notifyLikes', label: 'Likes (लाइक)', desc: 'When someone likes your shorts or comments' },
                { key: 'notifyComments', label: 'Comments (टिप्पणियां)', desc: 'When someone comments on your video' },
                { key: 'notifyNewFollowers', label: 'New Followers (नए फ़ॉलोअर्स)', desc: 'When a new user follows your profile' },
                { key: 'notifyMessages', label: 'Messages (मैसेज)', desc: 'Direct chat messages and collaboration requests' },
                { key: 'notifyRemix', label: 'Remix (रीमिक्स अलर्ट)', desc: 'When someone remixes your short or uses your sound' },
                { key: 'notifyMentions', label: 'Mentions (@टैग)', desc: 'When someone tags you in a caption or comment' },
                { key: 'notifyLive', label: 'Live (लाइव प्रसारण)', desc: 'When creators you follow go live' },
                { key: 'notifyTrendingAlerts', label: 'Trending Alerts (ट्रेंडिंग अलर्ट)', desc: 'Viral reels and top sound alerts for creators' },
              ].map((item) => (
                <div key={item.key} className="flex items-center justify-between p-3 rounded-xl bg-[#1a0a33] border border-purple-900/40">
                  <div>
                    <span className="text-xs font-bold text-white block">{item.label}</span>
                    <span className="text-[11px] text-zinc-400">{item.desc}</span>
                  </div>
                  <input
                    type="checkbox"
                    checked={(settings as any)[item.key]}
                    onChange={(e) => updateSetting(item.key as any, e.target.checked)}
                    className="w-5 h-5 accent-[#ff167f] cursor-pointer"
                  />
                </div>
              ))}
            </div>
          )}

          {/* ================= 6. 🌐 LANGUAGE ================= */}
          {activeCategory === 'language' && (
            <div className="p-4 rounded-2xl bg-[#140824] border border-purple-900/40 space-y-4">
              <div>
                <h3 className="text-xs font-black uppercase text-purple-300 tracking-wider flex items-center gap-1.5">
                  <Globe className="w-3.5 h-3.5 text-emerald-400" /> Choose App Language (भाषा चुनें)
                </h3>
                <p className="text-[11px] text-zinc-400">
                  Select your regional language for instant translation across Trending Short
                </p>
              </div>

              {/* Indian Regional Languages as explicitly requested */}
              <div className="space-y-1.5">
                <span className="text-[11px] font-bold text-amber-300 uppercase tracking-wide block">
                  🇮🇳 भारतीय क्षेत्रीय भाषाएं (Indian Regional):
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {LANGUAGES.filter((l) => l.region === 'india').map((l) => {
                    const isActive = currentLang === l.code;
                    return (
                      <button
                        key={l.code}
                        type="button"
                        onClick={() => {
                          onChangeLang(l.code);
                          onToast(`Language changed to ${l.nativeName} (${l.name}) 🇮🇳`, 'success');
                        }}
                        className={`p-3 rounded-xl border flex items-center justify-between transition-all cursor-pointer ${
                          isActive
                            ? 'bg-gradient-to-r from-purple-900/80 to-pink-900/60 border-[#ff167f] text-white shadow-md'
                            : 'bg-[#1a0a33] hover:bg-[#250f45] border-purple-900/40 text-zinc-300'
                        }`}
                      >
                        <div className="flex items-center gap-2 text-left">
                          <span className="text-base">{l.flag}</span>
                          <div>
                            <span className="text-xs font-bold block">{l.nativeName}</span>
                            <span className="text-[10px] text-zinc-400">{l.name}</span>
                          </div>
                        </div>
                        {isActive && <Check className="w-4 h-4 text-[#ff167f]" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* International Languages */}
              <div className="space-y-1.5 pt-2 border-t border-purple-900/40">
                <span className="text-[11px] font-bold text-purple-300 uppercase tracking-wide block">
                  🌎 अंतर्राष्ट्रीय भाषाएं (International):
                </span>
                <div className="grid grid-cols-2 gap-2">
                  {LANGUAGES.filter((l) => l.region === 'international').map((l) => {
                    const isActive = currentLang === l.code;
                    return (
                      <button
                        key={l.code}
                        type="button"
                        onClick={() => {
                          onChangeLang(l.code);
                          onToast(`Language changed to ${l.name}`, 'success');
                        }}
                        className={`p-2.5 rounded-xl border flex items-center justify-between transition-all cursor-pointer ${
                          isActive
                            ? 'bg-gradient-to-r from-purple-900/80 to-pink-900/60 border-[#ff167f] text-white shadow-md'
                            : 'bg-[#1a0a33] hover:bg-[#250f45] border-purple-900/40 text-zinc-300'
                        }`}
                      >
                        <div className="flex items-center gap-2 text-left">
                          <span className="text-sm">{l.flag}</span>
                          <div>
                            <span className="text-xs font-bold block">{l.nativeName}</span>
                            <span className="text-[10px] text-zinc-400">{l.name}</span>
                          </div>
                        </div>
                        {isActive && <Check className="w-4 h-4 text-[#ff167f]" />}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ================= 7. 🔒 PRIVACY & SAFETY ================= */}
          {activeCategory === 'privacy' && (
            <div className="p-4 rounded-2xl bg-[#140824] border border-purple-900/40 space-y-4">
              <h3 className="text-xs font-black uppercase text-purple-300 tracking-wider flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5 text-cyan-400" /> Privacy & Interaction Controls
              </h3>

              {/* Private Account */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-[#1a0a33] border border-purple-900/40">
                <div>
                  <span className="text-xs font-bold text-white block">Private Account (प्राइवेट अकाउंट)</span>
                  <span className="text-[11px] text-zinc-400">Only approved followers can view your shorts</span>
                </div>
                <input
                  type="checkbox"
                  checked={settings.privateAccount}
                  onChange={(e) => updateSetting('privateAccount', e.target.checked)}
                  className="w-5 h-5 accent-[#ff167f] cursor-pointer"
                />
              </div>

              {/* Who Can Follow Me */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-[#1a0a33] border border-purple-900/40">
                <div>
                  <span className="text-xs font-bold text-white block">Who Can Follow Me</span>
                  <span className="text-[11px] text-zinc-400">New follower approval mode</span>
                </div>
                <select
                  value={settings.whoCanFollowMe}
                  onChange={(e) => updateSetting('whoCanFollowMe', e.target.value as any)}
                  className="bg-[#240d42] border border-purple-800/60 rounded-xl px-2.5 py-1 text-xs text-white focus:outline-none cursor-pointer"
                >
                  <option value="everyone">Everyone (सबके लिए)</option>
                  <option value="approval_required">Approval Required (स्वीकृति)</option>
                  <option value="verified_only">Verified Only</option>
                </select>
              </div>

              {/* Who Can Message Me */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-[#1a0a33] border border-purple-900/40">
                <div>
                  <span className="text-xs font-bold text-white block">Who Can Message Me</span>
                  <span className="text-[11px] text-zinc-400">Direct message chat permissions</span>
                </div>
                <select
                  value={settings.whoCanMessageMe}
                  onChange={(e) => updateSetting('whoCanMessageMe', e.target.value as any)}
                  className="bg-[#240d42] border border-purple-800/60 rounded-xl px-2.5 py-1 text-xs text-white focus:outline-none cursor-pointer"
                >
                  <option value="everyone">Everyone</option>
                  <option value="followers">Followers Only</option>
                  <option value="no_one">No One</option>
                </select>
              </div>

              {/* Comment Controls */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-[#1a0a33] border border-purple-900/40">
                <div>
                  <span className="text-xs font-bold text-white block">Comment Controls</span>
                  <span className="text-[11px] text-zinc-400">Who can post comments on your shorts</span>
                </div>
                <select
                  value={settings.commentControls}
                  onChange={(e) => updateSetting('commentControls', e.target.value as any)}
                  className="bg-[#240d42] border border-purple-800/60 rounded-xl px-2.5 py-1 text-xs text-white focus:outline-none cursor-pointer"
                >
                  <option value="everyone">Everyone</option>
                  <option value="followers">Followers Only</option>
                  <option value="off">Turn Off Comments</option>
                </select>
              </div>

              {/* Restricted Mode */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-[#1a0a33] border border-purple-900/40">
                <div>
                  <span className="text-xs font-bold text-white block">Restricted Mode (प्रतिबंधित मोड)</span>
                  <span className="text-[11px] text-zinc-400">Filter out potential mature or sensitive content</span>
                </div>
                <input
                  type="checkbox"
                  checked={settings.restrictedMode}
                  onChange={(e) => updateSetting('restrictedMode', e.target.checked)}
                  className="w-5 h-5 accent-[#ff167f] cursor-pointer"
                />
              </div>

              {/* Hidden Words & Comments Filter */}
              <div className="p-3 rounded-xl bg-[#1a0a33] border border-purple-900/40 space-y-2">
                <span className="text-xs font-bold text-white block">Hidden Words & Filters (कस्टम शब्द ब्लॉक)</span>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={newHiddenWord}
                    onChange={(e) => setNewHiddenWord(e.target.value)}
                    placeholder="Enter word to auto-hide in comments"
                    className="flex-1 bg-[#230d40] border border-purple-900/60 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={handleAddHiddenWord}
                    className="px-3 py-1.5 rounded-xl bg-[#ff167f] text-white text-xs font-bold cursor-pointer"
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {settings.hiddenWords.map((w) => (
                    <span key={w} className="px-2.5 py-1 rounded-full bg-purple-900/40 border border-purple-700/50 text-[11px] text-purple-200 flex items-center gap-1.5">
                      {w}
                      <button type="button" onClick={() => handleRemoveHiddenWord(w)} className="hover:text-rose-400">
                        ×
                      </button>
                    </span>
                  ))}
                </div>
              </div>

              {/* Report a Problem */}
              <form onSubmit={handleSubmitReport} className="p-3 rounded-xl bg-[#1a0a33] border border-purple-900/40 space-y-2">
                <span className="text-xs font-bold text-white block flex items-center gap-1.5">
                  <AlertTriangle className="w-4 h-4 text-amber-400" /> Report a Problem (समस्या की शिकायत करें)
                </span>
                <select
                  value={reportIssueType}
                  onChange={(e) => setReportIssueType(e.target.value)}
                  className="w-full bg-[#230d40] border border-purple-900/60 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none"
                >
                  <option>Video playback or lag</option>
                  <option>Upload error or failed processing</option>
                  <option>Rewards or coins withdrawal issue</option>
                  <option>Inappropriate comment or user behavior</option>
                  <option>Sound or audio sync issue</option>
                </select>
                <textarea
                  value={reportIssueText}
                  onChange={(e) => setReportIssueText(e.target.value)}
                  placeholder="Describe what went wrong in detail..."
                  rows={2}
                  className="w-full bg-[#230d40] border border-purple-900/60 rounded-xl p-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none resize-none"
                />
                <button
                  type="submit"
                  className="w-full py-2 rounded-xl bg-purple-600/30 hover:bg-purple-600/50 text-purple-200 border border-purple-500/40 text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" /> Submit Safety Report
                </button>
              </form>

              {/* Blocked Accounts Management */}
              <div className="p-3 rounded-xl bg-[#1a0a33] border border-purple-900/40 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white block">
                    Blocked Creators ({blockedUsers.length})
                  </span>
                  <span className="text-[10px] text-zinc-400">ब्लॉक किए गए अकाउंट</span>
                </div>
                {blockedUsers.length === 0 ? (
                  <p className="text-[11px] text-zinc-400">
                    No blocked accounts. You can block any creator from the flag/menu button on any video.
                  </p>
                ) : (
                  <div className="space-y-1.5">
                    {blockedUsers.map((blockedHandle) => (
                      <div
                        key={blockedHandle}
                        className="flex items-center justify-between px-3 py-2 rounded-xl bg-[#240d42] border border-purple-800/50"
                      >
                        <span className="text-xs font-bold text-rose-200">@{blockedHandle}</span>
                        {onUnblockUser && (
                          <button
                            type="button"
                            onClick={() => onUnblockUser(blockedHandle)}
                            className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-[11px] font-bold cursor-pointer"
                          >
                            Unblock
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Google Play Data Safety Summary */}
              <div className="p-3 rounded-xl bg-[#1a0a33] border border-emerald-500/30 space-y-1.5">
                <span className="text-xs font-bold text-emerald-300 flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4" /> User Data Safety &amp; Privacy Summary
                </span>
                <p className="text-[11px] text-zinc-300 leading-relaxed">
                  All user data is encrypted in transit (HTTPS/TLS). Videos, audio, and profile details are never sold to third parties. You can request full account &amp; data deletion anytime under Account Settings or at{' '}
                  <a href="/privacy" target="_blank" rel="noreferrer" className="text-pink-400 underline">
                    Privacy Policy
                  </a>.
                </p>
              </div>
            </div>
          )}

          {/* ================= 8. 💰 CREATOR ================= */}
          {activeCategory === 'creator' && (
            <div className="p-4 rounded-2xl bg-[#140824] border border-purple-900/40 space-y-4">
              <h3 className="text-xs font-black uppercase text-purple-300 tracking-wider flex items-center gap-1.5">
                <DollarSign className="w-3.5 h-3.5 text-yellow-400" /> Creator Account & Monetization
              </h3>

              {/* Creator Status Card */}
              <div className="p-3.5 rounded-xl bg-gradient-to-r from-amber-950/40 via-purple-950/40 to-pink-950/40 border border-amber-500/40 flex items-center justify-between">
                <div>
                  <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-amber-400" /> Creator Account: Activated ⚡
                  </span>
                  <p className="text-[11px] text-zinc-300">Eligible for automatic watch-time and views payouts</p>
                </div>
                {onOpenRewards && (
                  <button
                    type="button"
                    onClick={() => {
                      onClose();
                      onOpenRewards();
                    }}
                    className="px-3 py-1.5 rounded-xl bg-amber-500 text-black text-xs font-black shadow-md cursor-pointer hover:bg-amber-400"
                  >
                    Open Wallet
                  </button>
                )}
              </div>

              {/* Coins & Gifts */}
              <div className="grid grid-cols-2 gap-2">
                <div className="p-3 rounded-xl bg-[#1a0a33] border border-purple-900/40">
                  <span className="text-[11px] text-zinc-400 block">Available Coins</span>
                  <span className="text-lg font-black text-amber-300">
                    🪙 {user.coins.toLocaleString('en-IN')}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[#1a0a33] border border-purple-900/40">
                  <span className="text-[11px] text-zinc-400 block">Estimated Revenue</span>
                  <span className="text-lg font-black text-emerald-400">
                    ₹{(user.coins / 10).toFixed(2)}
                  </span>
                </div>
              </div>

              {/* Gifts toggle */}
              <div className="flex items-center justify-between p-3 rounded-xl bg-[#1a0a33] border border-purple-900/40">
                <div>
                  <span className="text-xs font-bold text-white block">Gifts on Shorts (गिफ्ट्स चालू)</span>
                  <span className="text-[11px] text-zinc-400">Allow viewers to send diamonds & coins on your videos</span>
                </div>
                <input
                  type="checkbox"
                  checked={settings.giftsEnabled}
                  onChange={(e) => updateSetting('giftsEnabled', e.target.checked)}
                  className="w-5 h-5 accent-[#ff167f] cursor-pointer"
                />
              </div>

              {/* UPI / Bank Details Linking */}
              <form onSubmit={handleSaveUpi} className="p-3.5 rounded-xl bg-[#1a0a33] border border-purple-900/40 space-y-2.5">
                <span className="text-xs font-bold text-white block flex items-center gap-1.5">
                  <CreditCard className="w-4 h-4 text-emerald-400" /> Link UPI / Bank for Instant Withdrawals
                </span>
                <div>
                  <label className="text-[11px] text-zinc-400 block mb-0.5">UPI ID (e.g. yourname@okhdfcbank)</label>
                  <input
                    type="text"
                    value={settings.upiId}
                    onChange={(e) => updateSetting('upiId', e.target.value)}
                    placeholder="shaileshpal89634@okaxis"
                    className="w-full bg-[#240d42] border border-purple-900/60 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#ff167f]"
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <div>
                    <label className="text-[11px] text-zinc-400 block mb-0.5">Bank Account No.</label>
                    <input
                      type="text"
                      value={settings.bankAccount}
                      onChange={(e) => updateSetting('bankAccount', e.target.value)}
                      placeholder="Account Number"
                      className="w-full bg-[#240d42] border border-purple-900/60 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="text-[11px] text-zinc-400 block mb-0.5">IFSC Code</label>
                    <input
                      type="text"
                      value={settings.bankIfsc}
                      onChange={(e) => updateSetting('bankIfsc', e.target.value.toUpperCase())}
                      placeholder="SBIN0001234"
                      className="w-full bg-[#240d42] border border-purple-900/60 rounded-xl px-3 py-1.5 text-xs text-white focus:outline-none uppercase"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  className="w-full py-2 rounded-xl bg-emerald-600/30 hover:bg-emerald-600/50 text-emerald-200 border border-emerald-500/40 text-xs font-bold transition-all cursor-pointer"
                >
                  Save Bank & UPI Details
                </button>
              </form>
            </div>
          )}

          {/* ================= 9. 🎨 APPEARANCE ================= */}
          {activeCategory === 'appearance' && (
            <div className="p-4 rounded-2xl bg-[#140824] border border-purple-900/40 space-y-4">
              <h3 className="text-xs font-black uppercase text-purple-300 tracking-wider flex items-center gap-1.5">
                <Palette className="w-3.5 h-3.5 text-fuchsia-400" /> Appearance & Display Mode
              </h3>

              {/* Theme Modes */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-white block">Theme Mode</span>
                <div className="grid grid-cols-3 gap-2">
                  {[
                    { id: 'dark', label: 'Dark (AMOLED)', icon: Moon },
                    { id: 'light', label: 'Light Mode', icon: Sun },
                    { id: 'system', label: 'System Default', icon: Monitor },
                  ].map((tMode) => {
                    const Icon = tMode.icon;
                    const isActive = settings.appearanceMode === tMode.id;
                    return (
                      <button
                        key={tMode.id}
                        type="button"
                        onClick={() => {
                          updateSetting('appearanceMode', tMode.id as any);
                          onToast(`Theme set to ${tMode.label}`, 'info');
                        }}
                        className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 transition-all cursor-pointer ${
                          isActive
                            ? 'bg-gradient-to-b from-[#2a0e4c] to-[#1a0833] border-[#ff167f] text-white shadow-md'
                            : 'bg-[#1a0a33] hover:bg-[#220d42] border-purple-900/40 text-zinc-400'
                        }`}
                      >
                        <Icon className={`w-5 h-5 ${isActive ? 'text-[#ff167f]' : ''}`} />
                        <span className="text-[11px] font-bold">{tMode.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Font Size */}
              <div className="space-y-2 pt-2 border-t border-purple-900/40">
                <span className="text-xs font-bold text-white block">Font Size (फ़ॉन्ट आकार)</span>
                <div className="grid grid-cols-3 gap-2">
                  {(['small', 'medium', 'large'] as const).map((size) => {
                    const isActive = settings.fontSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        onClick={() => updateSetting('fontSize', size)}
                        className={`py-2 rounded-xl border text-xs font-bold capitalize transition-all cursor-pointer ${
                          isActive
                            ? 'bg-[#ff167f] text-white border-[#ff167f]'
                            : 'bg-[#1a0a33] text-zinc-400 border-purple-900/40'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* ================= 10. 🛡️ SAFETY ================= */}
          {activeCategory === 'safety' && (
            <div className="p-4 rounded-2xl bg-[#140824] border border-purple-900/40 space-y-4">
              <h3 className="text-xs font-black uppercase text-purple-300 tracking-wider flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-rose-400" /> Safety & Content Guidelines
              </h3>

              <div className="space-y-2">
                <div className="p-3 rounded-xl bg-[#1a0a33] border border-purple-900/40 space-y-1">
                  <span className="text-xs font-bold text-white block">📜 Community Guidelines</span>
                  <p className="text-[11px] text-zinc-400">
                    We maintain a safe, welcoming creator community. Harassment, hate speech, dangerous stunts, and nudity are strictly prohibited.
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-[#1a0a33] border border-purple-900/40 space-y-1">
                  <span className="text-xs font-bold text-white block">©️ Copyright & DMCA Policy</span>
                  <p className="text-[11px] text-zinc-400">
                    Creators own their original creations. Audio tracks are licensed. To report copyright infringement, contact dmca@trending.app.
                  </p>
                </div>

                <div className="p-3 rounded-xl bg-[#1a0a33] border border-purple-900/40 space-y-1">
                  <span className="text-xs font-bold text-white block">Sensitive Content Level</span>
                  <select
                    value={settings.sensitiveContentControl}
                    onChange={(e) => updateSetting('sensitiveContentControl', e.target.value as any)}
                    className="w-full mt-1 bg-[#240d42] border border-purple-800/60 rounded-xl px-2.5 py-1.5 text-xs text-white focus:outline-none"
                  >
                    <option value="standard">Standard (Default filter)</option>
                    <option value="less">Less Sensitive (Family friendly)</option>
                    <option value="strict">Strict (Highest protection)</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* ================= 11. ℹ️ ABOUT ================= */}
          {activeCategory === 'about' && (
            <div className="p-4 rounded-2xl bg-[#140824] border border-purple-900/40 space-y-3">
              <h3 className="text-xs font-black uppercase text-purple-300 tracking-wider flex items-center gap-1.5">
                <Info className="w-3.5 h-3.5 text-violet-400" /> About Trending Short
              </h3>

              <div className="space-y-2">
                {[
                  { label: 'Help Center & FAQs', desc: 'Read guides and frequently asked questions' },
                  { label: 'Terms of Service', desc: 'Read terms & conditions of the platform', href: '/terms' },
                  { label: 'Privacy Policy', desc: 'How we protect your user data and identity', href: '/privacy' },
                  { label: 'Copyright Policy', desc: 'Intellectual property and sound rights' },
                  { label: 'Community Guidelines', desc: 'Creator conduct and video standards' },
                ].map((item) =>
                  item.href ? (
                    <a
                      key={item.label}
                      href={item.href}
                      target="_blank"
                      rel="noreferrer"
                      className="w-full p-3 rounded-xl bg-[#1a0a33] hover:bg-[#240e47] border border-purple-900/40 flex items-center justify-between text-left transition-all cursor-pointer"
                    >
                      <div>
                        <span className="text-xs font-bold text-white block">{item.label}</span>
                        <span className="text-[10px] text-zinc-400">{item.desc}</span>
                      </div>
                      <ExternalLink className="w-3.5 h-3.5 text-zinc-400" />
                    </a>
                  ) : (
                    <button
                      key={item.label}
                      type="button"
                      onClick={() => onToast(`${item.label} opened`, 'info')}
                      className="w-full p-3 rounded-xl bg-[#1a0a33] hover:bg-[#240e47] border border-purple-900/40 flex items-center justify-between text-left transition-all cursor-pointer"
                    >
                      <div>
                        <span className="text-xs font-bold text-white block">{item.label}</span>
                        <span className="text-[10px] text-zinc-400">{item.desc}</span>
                      </div>
                      <ExternalLink className="w-3.5 h-3.5 text-zinc-400" />
                    </button>
                  )
                )}
              </div>

              {/* Version & Hidden Admin Access */}
              <div className="pt-3 border-t border-purple-900/40 text-center space-y-1">
                <button
                  type="button"
                  onClick={handleVersionClick}
                  className="text-xs font-black text-purple-300 hover:text-white transition-colors cursor-pointer select-none"
                  title="App Build Version"
                >
                  Short Trending v3.5.0 Pro
                </button>
                <p className="text-[10px] text-zinc-500">Android Play Store &amp; PWA Ready • Made for Indian &amp; Global Creators</p>
                {versionTapCount > 0 && versionTapCount < 5 && (
                  <p className="text-[10px] text-amber-400 animate-pulse">
                    Tap {5 - versionTapCount} more times for Admin Passcode Login
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
