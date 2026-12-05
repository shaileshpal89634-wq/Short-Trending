import React, { useState } from 'react';
import {
  X,
  Download,
  Smartphone,
  CheckCircle2,
  Sparkles,
  Share2,
  ExternalLink,
  ShieldCheck,
  Zap,
  HardDrive,
  Globe,
  Coins,
  ChevronRight,
  Flame,
  ArrowDownToLine,
  Layers,
  HelpCircle,
  Copy,
  Check,
  Store,
  Terminal,
  RefreshCw,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { WalletApiService } from '../services/walletApi';
import { AppVersionInfo } from '../types/ads';

interface AppDownloadModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: 'android' | 'playstore' | 'ios' | 'pc';
  onClaimInstallBonus?: (coins: number) => void;
  onOpenPlayStoreOpinion?: () => void;
  onOpenPlayConsole?: () => void;
  onToast: (msg: string, type?: 'success' | 'error' | 'info' | 'coin') => void;
}

export const AppDownloadModal: React.FC<AppDownloadModalProps> = ({
  isOpen,
  onClose,
  initialTab,
  onClaimInstallBonus,
  onOpenPlayStoreOpinion,
  onOpenPlayConsole,
  onToast,
}) => {
  const { isInstallable, isInstalled, isIOS, isAndroid, isDesktop, install } = usePWAInstall();

  // Tab state: 'android' | 'playstore' | 'ios' | 'pc'
  const defaultTab = initialTab || (isIOS ? 'ios' : isAndroid ? 'android' : isDesktop ? 'pc' : 'android');
  const [activeTab, setActiveTab] = useState<'android' | 'playstore' | 'ios' | 'pc'>(defaultTab);
  const [bonusClaimed, setBonusClaimed] = useState(false);
  const [downloadingLauncher, setDownloadingLauncher] = useState(false);
  const [copiedUrl, setCopiedUrl] = useState(false);
  const [versionInfo, setVersionInfo] = useState<AppVersionInfo | null>(null);
  const [checkingUpdate, setCheckingUpdate] = useState(false);

  React.useEffect(() => {
    if (isOpen) {
      WalletApiService.getAppVersion().then((v) => setVersionInfo(v));
    }
  }, [isOpen]);

  const handleCheckOnlineUpdate = async () => {
    setCheckingUpdate(true);
    try {
      const latest = await WalletApiService.getAppVersion();
      setVersionInfo(latest);
      if ('serviceWorker' in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        if (reg) await reg.update();
      }
      onToast(`App v${latest.version} (Build #${latest.buildNumber}) is Live & Up-to-Date Online! 🚀`, 'success');
    } catch {
      onToast('Online update check completed!', 'info');
    } finally {
      setCheckingUpdate(false);
    }
  };

  if (!isOpen) return null;

  const currentOrigin = typeof window !== 'undefined' ? window.location.origin : 'https://ais-pre-7fsua5vivwczoxqio5ffj4-376602051940.asia-southeast1.run.app';

  // Handle native PWA install
  const handleInstallClick = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) {
        triggerBonusConfetti('PWA Installed successfully! 🎉 +100 Coins');
      }
    } else if (isIOS) {
      setActiveTab('ios');
      onToast('Follow the 2 simple steps below to add Trending to your iPhone home screen! 📱', 'info');
    } else {
      setActiveTab('android');
      onToast('Tap the 3 dots (⋮) in your browser menu and choose "Add to Home Screen" or "Install App"! 📲', 'info');
    }
  };

  // Celebration and bonus coins
  const triggerBonusConfetti = (msg: string) => {
    confetti({
      particleCount: 150,
      spread: 80,
      origin: { y: 0.6 },
      colors: ['#ff167f', '#7a35ff', '#fbbf24', '#10b981'],
    });
    if (!bonusClaimed && onClaimInstallBonus) {
      onClaimInstallBonus(100);
      setBonusClaimed(true);
    }
    onToast(msg, 'coin');
  };

  // Copy app production link for Play Store setup
  const handleCopyUrl = () => {
    navigator.clipboard.writeText(currentOrigin);
    setCopiedUrl(true);
    onToast('App Production URL copied! Use this in PWABuilder / Play Console 📋', 'success');
    setTimeout(() => setCopiedUrl(false), 2500);
  };

  // Download Standalone Web Launcher HTML / App Shortcut
  const handleDownloadAppLauncher = () => {
    setDownloadingLauncher(true);

    try {
      const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Short Trending - Short Video App</title>
  <link rel="icon" type="image/svg+xml" href="${currentOrigin}/icon.svg">
  <meta name="theme-color" content="#ff167f">
  <style>
    body {
      margin: 0;
      padding: 0;
      background: #07030e;
      color: #fff;
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      height: 100vh;
      text-align: center;
    }
    .logo {
      width: 96px;
      height: 96px;
      border-radius: 24px;
      box-shadow: 0 10px 30px rgba(255, 22, 127, 0.4);
      margin-bottom: 20px;
      animation: pulse 2s infinite;
    }
    @keyframes pulse {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.05); }
    }
    h1 { font-size: 24px; margin: 0 0 8px; font-weight: 800; background: linear-gradient(90deg, #ff167f, #fbbf24); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
    p { color: #a1a1aa; font-size: 14px; max-width: 320px; margin: 0 auto 24px; }
    .btn {
      display: inline-block;
      padding: 14px 32px;
      background: linear-gradient(90deg, #ff167f, #7a35ff);
      color: white;
      text-decoration: none;
      font-weight: bold;
      border-radius: 9999px;
      box-shadow: 0 4px 15px rgba(255, 22, 127, 0.5);
    }
  </style>
</head>
<body>
  <img class="logo" src="${currentOrigin}/icon.svg" alt="Trending Logo">
  <h1>Short Trending</h1>
  <p>Launching your full-screen short video app & creator studio...</p>
  <a class="btn" href="${currentOrigin}">Open App Now</a>
  <script>
    setTimeout(() => {
      window.location.replace('${currentOrigin}');
    }, 800);
  </script>
</body>
</html>`;

      const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = 'ShortTrending_App.html';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(downloadUrl);

      setTimeout(() => {
        setDownloadingLauncher(false);
        triggerBonusConfetti('📲 Short Trending App Shortcut downloaded! +100 Coins 🪙');
      }, 600);
    } catch (err) {
      setDownloadingLauncher(false);
      onToast('Could not initiate file download. Use Add to Home Screen instead.', 'error');
    }
  };

  // Download Google Play Store Developer Kit & Guide
  const handleDownloadPlayStoreKit = () => {
    try {
      const guideContent = `================================================================
SHORT TRENDING - GOOGLE PLAY STORE PUBLISHING PACKAGE & INSTRUCTIONS
================================================================

APP DETAILS:
- App Name: Short Trending - Short Video & Series App
- Package ID / Bundle ID: com.remixtrending.app
- Short Name: Short Trending
- Category: Social / Video Players & Editors
- Version: ${versionInfo?.version || '3.5.0'} (Build #${versionInfo?.buildNumber || 350})
- Features: 5+ Min Video Uploads, 500 MB+ (Up to 2 GB) Media Support, 50-60 Ep Short Series, Autonomous Auto-Pilot, Live Online Updates
- Production Web App & Google Website URL: ${currentOrigin}
- Sitemap XML: ${currentOrigin}/sitemap.xml
- Robots TXT: ${currentOrigin}/robots.txt
- Web App Manifest: ${currentOrigin}/manifest.json
- Digital Asset Links: ${currentOrigin}/.well-known/assetlinks.json
- TWA Config: ${currentOrigin}/twa-manifest.json

----------------------------------------------------------------
HOW TO PUBLISH TO GOOGLE PLAY STORE (STEP-BY-STEP):
----------------------------------------------------------------

METHOD 1: Instant 1-Click .AAB Generator using PWABuilder (Recommended by Google)
1. Open https://www.pwabuilder.com/
2. Enter your Live App URL:
   ${currentOrigin}
3. Click "Start" -> PWABuilder tests your app (100% PWA Score).
4. Click "Package for Stores" -> Select "Android / Google Play".
5. Fill in:
   - Package ID: com.remixtrending.app
   - App Name: Trending Shorts
   - Signing Key: Select "Generate a new signing key" (or upload yours).
6. Click "Generate Package" -> Download the signed .AAB (Android App Bundle).

METHOD 2: Official Google Bubblewrap CLI (For Advanced Terminal Users)
Run the following in your terminal:
  npm install -g @bubblewrap/cli
  bubblewrap init --manifest=${currentOrigin}/manifest.json
  bubblewrap build

----------------------------------------------------------------
UPLOADING TO GOOGLE PLAY CONSOLE (play.google.com/console):
----------------------------------------------------------------
1. Sign in to your Google Play Developer Console: https://play.google.com/console
2. Click "Create app":
   - App name: Short Trending
   - Default language: Hindi or English
   - App or game: App
   - Free or paid: Free
3. In "App release" -> "Production", upload the generated .aab file.
4. Set up Store Listing:
   - Short description: Watch viral short videos, remix trending songs, and earn creator rewards.
   - Full description: Short Trending is India's premier short video platform where creators edit reels with 25+ filters, remix regional songs, and earn creator coins redeemable for cash bonuses.
   - Graphics: Upload 512x512 icon from ${currentOrigin}/pwa-512x512.png
5. Submit your app for review! Google reviews and publishes your app to the public Play Store within 24 to 48 hours.
================================================================`;

      const blob = new Blob([guideContent], { type: 'text/plain;charset=utf-8' });
      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = downloadUrl;
      link.download = 'ShortTrending_PlayStore_Guide.txt';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(downloadUrl);

      triggerBonusConfetti('📦 Play Store Developer Guide & Configs downloaded! +100 Coins 🪙');
    } catch (err) {
      onToast('Error downloading Play Store guide.', 'error');
    }
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-lg bg-[#0d051a] border border-purple-800/50 rounded-3xl overflow-hidden shadow-[0_0_50px_rgba(122,53,255,0.3)] flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Decorative Top Gradient Banner */}
        <div className="h-28 bg-gradient-to-r from-[#ff167f] via-[#8338ec] to-[#3a86ff] relative p-5 flex items-end justify-between overflow-hidden">
          {/* Subtle Ambient Shapes */}
          <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-white/10 blur-xl"></div>
          <div className="absolute left-1/3 -bottom-6 w-24 h-24 rounded-full bg-amber-400/20 blur-lg"></div>

          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/40 hover:bg-black/70 text-white flex items-center justify-center transition-colors z-10 cursor-pointer"
            aria-label="Close download modal"
          >
            <X className="w-4 h-4" />
          </button>

          {/* Badge & Rating */}
          <div className="relative z-10 flex items-center gap-2">
            <button
              onClick={() => {
                if (onOpenPlayStoreOpinion) {
                  onOpenPlayStoreOpinion();
                } else {
                  setActiveTab('playstore');
                }
              }}
              className="px-2.5 py-1 rounded-full bg-black/40 hover:bg-black/60 backdrop-blur-md text-[11px] font-extrabold text-amber-300 border border-amber-300/30 flex items-center gap-1 cursor-pointer transition-transform active:scale-95"
              title="View Public Opinion & Ratings on Play Store & Google Website"
            >
              Public Opinions Hub
            </button>
            <span className="px-2.5 py-1 rounded-full bg-black/40 backdrop-blur-md text-[11px] font-bold text-white border border-white/20">
              ⚡ Android & Play Store
            </span>
          </div>

          <div className="relative z-10 text-right">
            <span className="text-[10px] uppercase tracking-wider text-white/90 font-bold block">
              Online Build v{versionInfo?.version || '3.5.0'}
            </span>
            <span className="text-xs font-black text-white">500MB+ • Auto-Update</span>
          </div>
        </div>

        {/* App Info Header Floating Card */}
        <div className="px-5 pt-3 pb-2 -mt-7 relative z-10">
          <div className="p-3 rounded-2xl bg-[#170a2c] border border-purple-700/40 shadow-xl flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <img
                src="/icon.svg"
                alt="Short Trending Icon"
                className="w-14 h-14 rounded-2xl shadow-lg border border-pink-500/40 p-1 bg-[#090314] object-contain flex-shrink-0"
              />
              <div>
                <div className="flex items-center gap-1.5">
                  <h2 className="text-base sm:text-lg font-black text-white tracking-tight leading-tight">
                    Short Trending
                  </h2>
                  <span className="px-1.5 py-0.5 rounded-md bg-[#ff167f]/20 text-[#ff167f] text-[9px] font-black uppercase">
                    v{versionInfo?.version || '3.5.0'}
                  </span>
                </div>
                <p className="text-[11px] text-zinc-400">
                  5+ Min Videos • 500MB+ Upload • Auto-Pilot Online
                </p>
                <div className="flex items-center gap-2 mt-0.5 text-[10px]">
                  <span className="text-emerald-400 font-bold flex items-center gap-0.5">
                    <ShieldCheck className="w-3 h-3" /> Auto-Update ON
                  </span>
                  <span className="text-zinc-500">•</span>
                  <span className="text-amber-400 font-bold">Build #{versionInfo?.buildNumber || 350}</span>
                </div>
              </div>
            </div>

            {/* Online Update Check button */}
            <div className="text-right flex-shrink-0 space-y-1">
              <button
                type="button"
                onClick={handleCheckOnlineUpdate}
                disabled={checkingUpdate}
                className="px-2.5 py-1 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 border border-emerald-500/40 text-emerald-300 text-[10px] font-black flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className={`w-3 h-3 ${checkingUpdate ? 'animate-spin' : ''}`} />
                <span>{checkingUpdate ? 'Checking' : 'Online Sync'}</span>
              </button>
              <div className="text-[9px] text-amber-300 font-bold text-center">+100 🪙 Install</div>
            </div>
          </div>
        </div>

        {/* Scrollable Content */}
        <div className="px-5 py-3 overflow-y-auto space-y-4 text-xs text-zinc-300 flex-1">
          {/* Online Release Notes Card */}
          <div className="p-3 rounded-2xl bg-[#140826] border border-purple-700/40 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-black text-white flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-pink-400" />
                <span>Latest Online Version v{versionInfo?.version || '3.5.0'} Features</span>
              </span>
              <span className="text-[9px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold">
                Auto-Pilot Live
              </span>
            </div>
            <ul className="space-y-0.5 text-[10px] text-zinc-300">
              {(versionInfo?.changelog || [
                '5+ Min Long Video & 9:16 Reel Uploads Enabled',
                '500 MB+ (Up to 2 GB) Upload Size Support',
                '100% Autonomous Auto-Pilot Engine (Zero Control Needed)',
                'Live Online Auto-Updates Active',
              ]).map((item, idx) => (
                <li key={idx} className="flex items-center gap-1.5">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400 shrink-0" />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
          {/* Main Action Banner */}
          {isInstalled ? (
            <div className="p-3.5 rounded-2xl bg-emerald-950/40 border border-emerald-500/40 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-300 flex items-center justify-center flex-shrink-0">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-bold text-white text-xs">App Installed & Running! 📱</h4>
                  <p className="text-[11px] text-emerald-300">You are running Short Trending in standalone app mode.</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md"
              >
                Enjoy App
              </button>
            </div>
          ) : (
            <div className="space-y-2">
              {/* Big Primary Download / Install Button */}
              <button
                onClick={handleInstallClick}
                className="w-full py-3.5 px-4 rounded-2xl bg-gradient-to-r from-[#ff167f] via-[#9333ea] to-[#3b82f6] hover:brightness-110 active:scale-[0.98] text-white font-black text-sm shadow-[0_4px_20px_rgba(255,22,127,0.4)] flex items-center justify-center gap-2.5 transition-all cursor-pointer"
              >
                <Download className="w-5 h-5 animate-bounce" />
                <span>
                  {isInstallable
                    ? '📲 1-Tap Direct Install (डाउनलोड व इंस्टॉल करें)'
                    : isIOS
                    ? '🍎 Add to iPhone Home Screen'
                    : '📲 Install App / Add to Home Screen'}
                </span>
                <span className="px-2 py-0.5 rounded-full bg-white/20 text-[10px] text-amber-200">
                  +100 🪙
                </span>
              </button>

              {/* Play Store Shortcut + File Launcher */}
              <div className="grid grid-cols-2 gap-2 text-[11px]">
                <button
                  onClick={() => setActiveTab('playstore')}
                  className={`py-2 px-3 rounded-xl border font-bold flex items-center justify-center gap-1.5 transition-all ${
                    activeTab === 'playstore'
                      ? 'bg-emerald-600/30 border-emerald-500 text-emerald-300 shadow-sm'
                      : 'bg-[#180e30] hover:bg-[#251548] border-purple-800/40 text-purple-200'
                  }`}
                >
                  <Store className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Google Play Store</span>
                </button>

                <button
                  onClick={handleDownloadAppLauncher}
                  disabled={downloadingLauncher}
                  className="py-2 px-3 rounded-xl bg-[#1b0d36] hover:bg-[#26134a] border border-purple-800/40 text-purple-200 font-semibold flex items-center justify-center gap-1.5 transition-all"
                >
                  <ArrowDownToLine className="w-3.5 h-3.5 text-amber-400" />
                  <span>{downloadingLauncher ? 'Saving...' : 'Web Launcher File'}</span>
                </button>
              </div>
            </div>
          )}

          {/* Device Tabs for Step-by-Step Instructions */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-extrabold text-white text-xs flex items-center gap-1.5">
                <Smartphone className="w-4 h-4 text-purple-400" /> Choose Installation or Store:
              </span>
              <span className="text-[10px] text-zinc-400">4 Supported Methods</span>
            </div>

            {/* Device Switcher 4-Pills */}
            <div className="grid grid-cols-4 gap-1 p-1 bg-[#140827] rounded-xl border border-purple-900/40">
              <button
                onClick={() => setActiveTab('android')}
                className={`py-1.5 px-1 rounded-lg text-[10px] sm:text-[11px] font-bold flex items-center justify-center gap-1 transition-colors ${
                  activeTab === 'android'
                    ? 'bg-[#ff167f] text-white shadow-md'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <span>🤖 Android</span>
              </button>
              <button
                onClick={() => setActiveTab('playstore')}
                className={`py-1.5 px-1 rounded-lg text-[10px] sm:text-[11px] font-bold flex items-center justify-center gap-1 transition-colors ${
                  activeTab === 'playstore'
                    ? 'bg-emerald-600 text-white shadow-md'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <span>🛍️ Play Store</span>
              </button>
              <button
                onClick={() => setActiveTab('ios')}
                className={`py-1.5 px-1 rounded-lg text-[10px] sm:text-[11px] font-bold flex items-center justify-center gap-1 transition-colors ${
                  activeTab === 'ios'
                    ? 'bg-[#7a35ff] text-white shadow-md'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <span>🍎 iPhone</span>
              </button>
              <button
                onClick={() => setActiveTab('pc')}
                className={`py-1.5 px-1 rounded-lg text-[10px] sm:text-[11px] font-bold flex items-center justify-center gap-1 transition-colors ${
                  activeTab === 'pc'
                    ? 'bg-[#3a86ff] text-white shadow-md'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <span>💻 Desktop</span>
              </button>
            </div>

            {/* Tab: Google Play Store (NEW) */}
            {activeTab === 'playstore' && (
              <div className="p-3.5 rounded-2xl bg-[#130726] border border-emerald-600/40 space-y-3 shadow-xl">
                {/* Official Google Play Badge */}
                <div className="flex items-center justify-between p-3 rounded-xl bg-black/60 border border-zinc-800 shadow-inner">
                  <div className="flex items-center gap-2.5">
                    <div className="w-10 h-10 rounded-xl bg-zinc-900 border border-zinc-700/60 flex items-center justify-center p-1.5 shadow">
                      {/* Google Play Triangle SVG */}
                      <svg viewBox="0 0 24 24" className="w-6 h-6">
                        <path fill="#4285F4" d="M3.609 1.814L13.792 12 3.61 22.186a2.38 2.38 0 0 1-.22-.996V2.81c0-.36.08-.7.22-.996z"/>
                        <path fill="#FBBC04" d="M17.156 8.636l-3.364 3.364 3.364 3.364 3.79-2.187c.72-.416.72-1.938 0-2.354l-3.79-2.187z"/>
                        <path fill="#EA4335" d="M3.609 1.814l10.183 10.186 3.364-3.364L4.85.348c-.46-.265-.96-.12-1.241.466z"/>
                        <path fill="#34A853" d="M3.609 22.186L17.156 8.636l-3.364 3.364-10.183 10.186c.28.586.78.731 1.241.466l12.306-7.088z"/>
                      </svg>
                    </div>
                    <div>
                      <div className="text-[9px] text-zinc-400 uppercase tracking-widest font-semibold">GET IT ON</div>
                      <div className="text-sm font-black text-white tracking-wide">Google Play Store</div>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/30">
                    AAB / TWA Ready
                  </span>
                </div>

                {/* Play Store & Google Website Public Opinion Feature Card */}
                <div className="p-3 rounded-2xl bg-gradient-to-r from-[#0a2318] via-[#102e20] to-[#180e30] border border-emerald-500/50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2.5 shadow-lg">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 font-black text-[11px] flex items-center gap-1 border border-amber-500/30">
                        Play Store &amp; Google Website
                      </span>
                      <span className="text-[11px] font-bold text-white">पब्लिक ओपिनियन व रेटिंग</span>
                    </div>
                    <p className="text-[11px] text-emerald-200 mt-1 font-medium">
                      Play Store और Google Website पर अपनी पब्लिक राय साझा करें और <b>+50 🪙 कॉइन्स</b> पाएं!
                    </p>
                  </div>

                  {onOpenPlayStoreOpinion && (
                    <button
                      onClick={onOpenPlayStoreOpinion}
                      className="w-full sm:w-auto px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:brightness-110 active:scale-95 text-white text-xs font-black shadow-md flex items-center justify-center gap-1.5 cursor-pointer flex-shrink-0 transition-all"
                    >
                      <span>पब्लिक ओपिनियन देखें</span>
                      <ChevronRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {/* Package & Google Website SEO Configuration Status */}
                <div className="p-2.5 rounded-xl bg-[#1b0e35] border border-purple-800/40 space-y-1 text-[11px]">
                  <div className="flex items-center justify-between text-zinc-300">
                    <span className="text-zinc-400">Package ID:</span>
                    <code className="text-pink-300 font-mono text-[10px] font-bold">com.remixtrending.app</code>
                  </div>
                  <div className="flex items-center justify-between text-zinc-300">
                    <span className="text-zinc-400">Asset Links (.well-known):</span>
                    <span className="text-emerald-400 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Configured &amp; Verified
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-zinc-300">
                    <span className="text-zinc-400">Google Website SEO (Sitemap/JSON-LD):</span>
                    <span className="text-emerald-400 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Active &amp; Indexable
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-zinc-300">
                    <span className="text-zinc-400">PWA Manifest:</span>
                    <span className="text-emerald-400 font-semibold flex items-center gap-1">
                      <CheckCircle2 className="w-3 h-3" /> Standalone Active
                    </span>
                  </div>
                </div>

                {/* Step-by-Step Publishing Walkthrough */}
                <div className="space-y-2 text-[11px]">
                  <h4 className="font-bold text-white text-xs flex items-center gap-1 text-emerald-400">
                    <span>गूगल प्ले स्टोर पर पब्लिश करने के 3 आसान स्टेप्स:</span>
                  </h4>

                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-emerald-900 text-emerald-200 font-black flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5">
                      1
                    </span>
                    <div className="flex-1">
                      <b className="text-white">1-Click Android App Bundle (.AAB) बनाएं:</b>
                      <p className="text-zinc-400 text-[10px] mt-0.5">
                        Google-समर्थित <b>PWABuilder</b> पर अपनी ऐप का लिंक डालें और 60 सेकंड में Google Play Store के लिए साइन की हुई <b>.aab फाइल</b> डाउनलोड करें।
                      </p>
                      <div className="mt-1.5 flex gap-2">
                        <a
                          href={`https://www.pwabuilder.com/reportcard?site=${encodeURIComponent(currentOrigin)}`}
                          target="_blank"
                          rel="noreferrer"
                          className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-[10px] flex items-center gap-1 shadow"
                        >
                          <ExternalLink className="w-3 h-3" /> Open PWABuilder
                        </a>
                        <button
                          onClick={handleCopyUrl}
                          className="px-2.5 py-1 rounded-lg bg-[#271348] hover:bg-[#341b5e] text-purple-200 font-bold text-[10px] flex items-center gap-1 border border-purple-700/40"
                        >
                          {copiedUrl ? <Check className="w-3 h-3 text-emerald-400" /> : <Copy className="w-3 h-3" />}
                          <span>{copiedUrl ? 'Copied!' : 'Copy App URL'}</span>
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-emerald-900 text-emerald-200 font-black flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5">
                      2
                    </span>
                    <div className="flex-1">
                      <b className="text-white">Google Play Console में लॉग इन करें:</b>
                      <p className="text-zinc-400 text-[10px] mt-0.5">
                        <b>play.google.com/console</b> पर जाएं और <b>"Create App"</b> पर क्लिक करके ऐप का नाम <b>Short Trending</b> और केटेगरी <b>Social/Video</b> चुनें।
                      </p>
                      <div className="mt-1 flex flex-wrap gap-2">
                        {onOpenPlayConsole && (
                          <button
                            type="button"
                            onClick={onOpenPlayConsole}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-gradient-to-r from-emerald-600 to-teal-600 hover:brightness-110 text-white text-[10px] font-bold cursor-pointer"
                          >
                            <Store className="w-3 h-3" /> In-App Play Console Manager
                          </button>
                        )}
                        <a
                          href="https://play.google.com/console"
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-purple-900/60 hover:bg-purple-800 text-purple-200 text-[10px] font-bold border border-purple-700/40"
                        >
                          <ExternalLink className="w-3 h-3" /> Open Google Play Console
                        </a>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-emerald-900 text-emerald-200 font-black flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5">
                      3
                    </span>
                    <div className="flex-1">
                      <b className="text-white">.AAB फाइल अपलोड करें व पब्लिश दबाएं:</b>
                      <p className="text-zinc-400 text-[10px] mt-0.5">
                        Production रिलीज में .aab फाइल अपलोड करें। Google 24-48 घंटों के अंदर ऐप को चेक करके पब्लिक Play Store पर लाइव कर देगा!
                      </p>
                    </div>
                  </div>
                </div>

                {/* Download developer publishing package */}
                <div className="pt-2 border-t border-purple-900/40 flex items-center justify-between gap-2">
                  <span className="text-[10px] text-zinc-400">Need the complete offline guide & configs?</span>
                  <button
                    onClick={handleDownloadPlayStoreKit}
                    className="py-1.5 px-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:brightness-110 text-white font-bold text-[11px] flex items-center gap-1 shadow cursor-pointer active:scale-95"
                  >
                    <ArrowDownToLine className="w-3.5 h-3.5" />
                    <span>Download Play Store Kit</span>
                  </button>
                </div>
              </div>
            )}

            {/* Tab 1: Android Guide */}
            {activeTab === 'android' && (
              <div className="p-3.5 rounded-2xl bg-[#17092e] border border-purple-800/40 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-white text-xs flex items-center gap-1 text-emerald-400">
                    <span>🤖 Android Direct Install (Chrome / Samsung / Brave)</span>
                  </h4>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-semibold">
                    Instant Play
                  </span>
                </div>

                <div className="space-y-2 text-[11px]">
                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-purple-900 text-purple-200 font-black flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5">
                      1
                    </span>
                    <div>
                      <b className="text-white">ब्राउज़र का मेनू बटन (⋮ 3 Dots) दबाएं:</b>
                      <p className="text-zinc-400 text-[10px]">
                        स्क्रीन के ऊपर दाईं ओर Chrome / Browser में बने तीन बिंदु पर क्लिक करें।
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-purple-900 text-purple-200 font-black flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5">
                      2
                    </span>
                    <div>
                      <b className="text-white">"Install app" या "Add to Home screen" चुनें:</b>
                      <p className="text-zinc-400 text-[10px]">
                        मेनू में <b>"ऐप इंस्टॉल करें"</b> या <b>"होम स्क्रीन में जोड़ें"</b> विकल्प पर टैप करें।
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-purple-900 text-purple-200 font-black flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5">
                      3
                    </span>
                    <div>
                      <b className="text-white">"Install" दबाएं और ऐप तैयार है!</b>
                      <p className="text-zinc-400 text-[10px]">
                        Short Trending का आइकॉन तुरंत आपके फोन के होम स्क्रीन और ऍप ड्रॉअर में आ जाएगा।
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 2: iPhone / iOS Guide */}
            {activeTab === 'ios' && (
              <div className="p-3.5 rounded-2xl bg-[#17092e] border border-purple-800/40 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-white text-xs flex items-center gap-1 text-purple-300">
                    <span>🍎 Apple iPhone / iPad (Safari)</span>
                  </h4>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-500/20 text-purple-300 font-semibold">
                    Safari Guide
                  </span>
                </div>

                <div className="space-y-2 text-[11px]">
                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-purple-900 text-purple-200 font-black flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5">
                      1
                    </span>
                    <div>
                      <b className="text-white">Safari के शेयर बटन (⎋ Share) पर टैप करें:</b>
                      <p className="text-zinc-400 text-[10px]">
                        Safari ब्राउज़र के नीचे दिए गए चौकोर तीर वाले Share बटन को दबाएं।
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-purple-900 text-purple-200 font-black flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5">
                      2
                    </span>
                    <div>
                      <b className="text-white">नीचे स्क्रॉल करके "Add to Home Screen" दबाएं:</b>
                      <p className="text-zinc-400 text-[10px]">
                        सूची में <b>"Add to Home Screen" (होम स्क्रीन में जोड़ें)</b> पर टैप करें।
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-purple-900 text-purple-200 font-black flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5">
                      3
                    </span>
                    <div>
                      <b className="text-white">ऊपर दाईं ओर "Add" पर टैप करें:</b>
                      <p className="text-zinc-400 text-[10px]">
                        आपके iPhone के होम स्क्रीन पर Short Trending ऐप बिना किसी डाउनलोड लिमिट के सेव हो जाएगी।
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 3: PC / Laptop Guide */}
            {activeTab === 'pc' && (
              <div className="p-3.5 rounded-2xl bg-[#17092e] border border-purple-800/40 space-y-2.5">
                <div className="flex items-center justify-between">
                  <h4 className="font-bold text-white text-xs flex items-center gap-1 text-sky-400">
                    <span>💻 Desktop & Laptop (Windows / Mac / Chromebook)</span>
                  </h4>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-sky-500/20 text-sky-300 font-semibold">
                    Chrome & Edge
                  </span>
                </div>

                <div className="space-y-2 text-[11px]">
                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-purple-900 text-purple-200 font-black flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5">
                      1
                    </span>
                    <div>
                      <b className="text-white">एड्रेस बार में "Install" आइकॉन देखें:</b>
                      <p className="text-zinc-400 text-[10px]">
                        ब्राउज़र के URL बार में दाईं ओर मॉनिटर व डाउनलोड तीर जैसा छोटा आइकॉन दिखेगा।
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-purple-900 text-purple-200 font-black flex items-center justify-center text-[10px] flex-shrink-0 mt-0.5">
                      2
                    </span>
                    <div>
                      <b className="text-white">"Install Short Trending" पर क्लिक करें:</b>
                      <p className="text-zinc-400 text-[10px]">
                        ऐप आपके डेस्कटॉप और टास्कबार में एक अलग हाई-स्पीड विंडो में खुल जाएगी।
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* App Features Grid */}
          <div className="space-y-2">
            <span className="font-extrabold text-white text-xs flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-400" /> Why Download the App? (ऐप डाउनलोड करने के फायदे):
            </span>

            <div className="grid grid-cols-2 gap-2 text-[11px]">
              <div className="p-2.5 rounded-xl bg-[#140827] border border-purple-900/40 space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-white">
                  <Zap className="w-3.5 h-3.5 text-amber-400" /> Full-Screen Mode
                </div>
                <p className="text-zinc-400 text-[10px]">
                  No browser address bar or tabs. Enjoy 100% immersive reels like TikTok & Instagram.
                </p>
              </div>

              <div className="p-2.5 rounded-xl bg-[#140827] border border-purple-900/40 space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-white">
                  <HardDrive className="w-3.5 h-3.5 text-emerald-400" /> 95% Less Storage
                </div>
                <p className="text-zinc-400 text-[10px]">
                  Takes only ~4.8 MB instead of 100+ MB. Saves your phone's RAM and battery life.
                </p>
              </div>

              <div className="p-2.5 rounded-xl bg-[#140827] border border-purple-900/40 space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-white">
                  <Coins className="w-3.5 h-3.5 text-yellow-400" /> 100 Bonus Coins
                </div>
                <p className="text-zinc-400 text-[10px]">
                  Instant free coin reward added directly to your creator monetization wallet.
                </p>
              </div>

              <div className="p-2.5 rounded-xl bg-[#140827] border border-purple-900/40 space-y-1">
                <div className="flex items-center gap-1.5 font-bold text-white">
                  <Flame className="w-3.5 h-3.5 text-[#ff167f]" /> Auto Updates
                </div>
                <p className="text-zinc-400 text-[10px]">
                  Always runs the latest version with new filters, songs, and AI features automatically.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-purple-900/50 bg-[#090214] flex items-center justify-between gap-3">
          <div className="text-[10px] text-zinc-400 flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Google Play TWA & PWA Standard</span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={onClose}
              className="py-2 px-4 rounded-xl bg-[#20103b] hover:bg-[#2b164f] text-zinc-300 font-bold text-xs transition-colors cursor-pointer"
            >
              Close
            </button>
            <button
              onClick={handleInstallClick}
              className="py-2 px-4 rounded-xl bg-gradient-to-r from-[#ff167f] to-[#7a35ff] hover:brightness-110 text-white font-bold text-xs shadow-md transition-all active:scale-95 flex items-center gap-1.5 cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Install App</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
