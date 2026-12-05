import React, { useEffect, useState } from 'react';
import {
  X,
  CheckCircle2,
  AlertTriangle,
  Copy,
  Check,
  ExternalLink,
  Save,
  RefreshCw,
  ShieldCheck,
  Smartphone,
  FileText,
  KeyRound,
  Rocket,
  Download,
  Terminal,
  Store,
  Globe,
} from 'lucide-react';
import {
  PlayConsoleAuditResult,
  PlayConsoleChecklist,
  PlayConsoleConfig,
  PlayReleaseTrack,
} from '../data/playStoreOpinions';
import { WalletApiService } from '../services/walletApi';

interface GooglePlayConsolePanelProps {
  onToast: (msg: string, type?: 'success' | 'error' | 'info' | 'coin') => void;
  onOpenOpinionModal?: () => void;
}

export const GooglePlayConsolePanel: React.FC<GooglePlayConsolePanelProps> = ({
  onToast,
  onOpenOpinionModal,
}) => {
  const [config, setConfig] = useState<PlayConsoleConfig | null>(null);
  const [audit, setAudit] = useState<PlayConsoleAuditResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [activeSubTab, setActiveSubTab] = useState<'overview' | 'listing' | 'signing' | 'policy' | 'release'>('overview');
  const [verifyingAssetLinks, setVerifyingAssetLinks] = useState(false);
  const [assetLinksStatus, setAssetLinksStatus] = useState<string | null>(null);

  const loadConfig = async () => {
    setLoading(true);
    const res = await WalletApiService.getPlayConsoleConfig();
    if (res.success && res.config) {
      setConfig(res.config);
      if (res.audit) setAudit(res.audit);
    }
    setLoading(false);
  };

  useEffect(() => {
    loadConfig();
  }, []);

  const copyText = (key: string, text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    onToast(`${label} copied!`, 'success');
    setTimeout(() => setCopiedKey(null), 2000);
  };

  const handleSave = async (override?: Partial<PlayConsoleConfig>) => {
    if (!config) return;
    const payload = override ? { ...config, ...override } : config;

    if (payload.shortDescription.trim().length === 0 || payload.shortDescription.trim().length > 80) {
      onToast('Short description must be 1–80 characters for Google Play Console.', 'error');
      return;
    }

    setSaving(true);
    const res = await WalletApiService.updatePlayConsoleConfig(payload);
    setSaving(false);
    if (res.success && res.config) {
      setConfig(res.config);
      if (res.audit) setAudit(res.audit);
      onToast('Google Play Console settings & assetlinks.json saved!', 'success');
    } else {
      onToast(res.error || 'Failed to save Play Console settings.', 'error');
    }
  };

  const handleToggleChecklist = (key: keyof PlayConsoleChecklist) => {
    if (!config) return;
    const updatedChecklist = {
      ...config.checklist,
      [key]: !config.checklist[key],
    };
    const nextConfig = { ...config, checklist: updatedChecklist };
    setConfig(nextConfig);
    handleSave({ checklist: updatedChecklist });
  };

  const handleDownloadPlayListingKit = () => {
    if (!config) return;
    const bundle = {
      generatedAt: new Date().toISOString(),
      googlePlayConsoleUrl: 'https://play.google.com/console',
      pwabuilderUrl: 'https://www.pwabuilder.com/',
      storeListing: {
        appName: config.appName,
        packageName: config.packageName,
        defaultLanguage: config.defaultLanguage,
        appCategory: config.appCategory,
        shortDescription: config.shortDescription,
        fullDescription: config.fullDescription,
        contactEmail: config.contactEmail,
        websiteUrl: config.websiteUrl,
        privacyPolicyUrl: config.privacyPolicyUrl,
        termsUrl: config.termsUrl,
      },
      release: {
        track: config.releaseTrack,
        versionName: config.versionName,
        versionCode: config.versionCode,
        playStoreUrl: config.playStoreUrl || null,
        playStorePublished: config.playStorePublished,
      },
      digitalAssetLinksEndpoint: `${config.websiteUrl}/.well-known/assetlinks.json`,
      twaManifestEndpoint: `${config.websiteUrl}/twa-manifest.json`,
      sha256Fingerprint: config.sha256Fingerprint,
      bubblewrapCommands: [
        'npm install -g @bubblewrap/cli',
        `bubblewrap init --manifest=${config.websiteUrl}/manifest.json`,
        'bubblewrap build',
      ],
    };

    const blob = new Blob([JSON.stringify(bundle, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'TrendingShorts_PlayConsole_Config.json';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onToast('Play Console metadata kit downloaded!', 'success');
  };

  if (loading || !config) {
    return (
      <div className="p-8 text-center text-xs text-zinc-400 space-y-2">
        <RefreshCw className="w-6 h-6 text-emerald-400 animate-spin mx-auto" />
        <p>Loading Google Play Console Workspace...</p>
      </div>
    );
  }

  const completedChecklistCount = Object.values(config.checklist).filter(Boolean).length;
  const totalChecklistCount = Object.keys(config.checklist).length;
  const currentOrigin = typeof window !== 'undefined' ? window.location.origin : config.websiteUrl;

  const auditItems = audit
    ? [
        { label: 'Web Manifest (/manifest.json)', ok: audit.manifestReady, url: `${currentOrigin}/manifest.json` },
        { label: 'TWA Config (/twa-manifest.json)', ok: audit.twaManifestReady, url: `${currentOrigin}/twa-manifest.json` },
        { label: 'App Icons (192px & 512px PNG)', ok: audit.icons192And512Ready, url: `${currentOrigin}/pwa-512x512.png` },
        { label: 'Maskable Icon (Safe Zone)', ok: audit.maskableIconReady, url: `${currentOrigin}/pwa-maskable-512x512.png` },
        { label: 'Privacy Policy URL (/privacy)', ok: audit.privacyPolicyReady, url: `${currentOrigin}/privacy` },
        { label: 'Terms of Service (/terms)', ok: audit.termsReady, url: `${currentOrigin}/terms` },
        { label: 'Robots & Sitemap XML', ok: audit.robotsAndSitemapReady, url: `${currentOrigin}/sitemap.xml` },
        { label: 'Favicon, Apple Icon & SW', ok: Boolean(audit.faviconAndSwReady), url: `${currentOrigin}/sw.js` },
        { label: 'Asset Links (.well-known)', ok: audit.assetLinksReady, url: `${currentOrigin}/.well-known/assetlinks.json` },
        { label: 'Short Desc <= 80 chars', ok: audit.shortDescValid },
        { label: 'Play App Signing SHA-256 Set', ok: audit.sha256Configured },
      ]
    : [];

  const pwaBuilderDirectUrl = `https://www.pwabuilder.com/reportcard?site=${encodeURIComponent(config.websiteUrl || currentOrigin)}`;

  const handleVerifyAssetLinksLive = async () => {
    setVerifyingAssetLinks(true);
    try {
      const res = await fetch('/.well-known/assetlinks.json', { cache: 'no-store' });
      if (!res.ok) {
        setAssetLinksStatus(`HTTP ${res.status} error fetching assetlinks.json`);
        onToast('Could not fetch /.well-known/assetlinks.json', 'error');
      } else {
        const json = await res.json();
        const fp = json?.[0]?.target?.sha256_cert_fingerprints?.[0] || '';
        const pkg = json?.[0]?.target?.package_name || '';
        const isPlaceholder = fp === '14:6D:E9:7D:0F:52:AB:FC:0E:97:5B:CD:00:23:7A:4A:2A:49:D7:E4:13:B9:0C:6D:1A:56:A8:1A:59:E7:F2:77';
        if (isPlaceholder) {
          setAssetLinksStatus(`HTTP 200 OK (${pkg}) — Placeholder SHA-256 active. Replace with your Play Console App Signing SHA-256.`);
          onToast('Endpoint live! Paste your real Play App Signing SHA-256 before production.', 'info');
        } else {
          setAssetLinksStatus(`HTTP 200 OK — Verified for ${pkg} (${fp.slice(0, 17)}...)`);
          onToast('Digital Asset Links verified and ready for Play Store TWA!', 'success');
        }
      }
    } catch {
      setAssetLinksStatus('Network error testing /.well-known/assetlinks.json');
      onToast('Verification check failed', 'error');
    } finally {
      setVerifyingAssetLinks(false);
    }
  };

  return (
    <div className="space-y-3.5 text-xs text-zinc-200">
      {/* Top Status & Quick Links Banner */}
      <div className="p-4 rounded-2xl bg-gradient-to-r from-[#0d2219] via-[#121e2b] to-[#1a0d30] border border-emerald-500/40 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-black/50 border border-emerald-500/40 flex items-center justify-center shrink-0">
              <Store className="w-5 h-5 text-emerald-400" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-sm font-black text-white">Google Play Console Manager</h3>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                    config.playStorePublished
                      ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40'
                      : 'bg-amber-500/15 text-amber-300 border-amber-500/40'
                  }`}
                >
                  {config.playStorePublished ? 'Live on Play Store' : `${config.releaseTrack.replace('_', ' ')}`}
                </span>
              </div>
              <p className="text-[11px] text-zinc-400 font-mono">
                {config.packageName} · v{config.versionName} (Code {config.versionCode})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <a
              href="https://play.google.com/console"
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold inline-flex items-center gap-1"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Play Console</span>
            </a>
            <a
              href={pwaBuilderDirectUrl}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1.5 rounded-xl bg-purple-700/60 hover:bg-purple-600/80 border border-purple-500/40 text-white text-[11px] font-bold inline-flex items-center gap-1"
            >
              <Rocket className="w-3.5 h-3.5" />
              <span>Generate .AAB</span>
            </a>
          </div>
        </div>

        {/* Readiness Progress Strip */}
        <div className="grid grid-cols-3 gap-2 pt-2 border-t border-white/10">
          <div className="p-2.5 rounded-xl bg-black/40 border border-white/10">
            <span className="text-[10px] text-zinc-400 block">Technical Audit</span>
            <span className="text-sm font-black text-emerald-400 tabular-nums">
              {audit?.scorePct ?? 0}% Ready
            </span>
          </div>
          <div className="p-2.5 rounded-xl bg-black/40 border border-white/10">
            <span className="text-[10px] text-zinc-400 block">Console Checklist</span>
            <span className="text-sm font-black text-amber-300 tabular-nums">
              {completedChecklistCount}/{totalChecklistCount} Done
            </span>
          </div>
          <div className="p-2.5 rounded-xl bg-black/40 border border-white/10">
            <span className="text-[10px] text-zinc-400 block">Release Track</span>
            <span className="text-xs font-black text-cyan-300 truncate block">
              {config.releaseTrack.replace('_', ' ')}
            </span>
          </div>
        </div>
      </div>

      {/* Sub-Navigation Tabs */}
      <div className="grid grid-cols-5 gap-1 p-1 rounded-xl bg-[#130824] border border-purple-900/50">
        {[
          { id: 'overview', label: 'Audit' },
          { id: 'listing', label: 'Listing' },
          { id: 'signing', label: 'SHA & AAB' },
          { id: 'policy', label: 'Data Safety' },
          { id: 'release', label: 'Release' },
        ].map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveSubTab(tab.id as any)}
            className={`py-2 px-1 rounded-lg text-[10px] sm:text-[11px] font-bold transition-colors cursor-pointer ${
              activeSubTab === tab.id
                ? 'bg-gradient-to-r from-emerald-600 to-teal-600 text-white shadow'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: AUDIT & SUBMISSION CHECKLIST */}
      {activeSubTab === 'overview' && (
        <div className="space-y-3">
          <div className="p-3.5 rounded-2xl bg-[#140b26] border border-purple-900/50 space-y-2">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-white flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                <span>Live Pre-Flight File & URL Verification</span>
              </h4>
              <button
                type="button"
                onClick={loadConfig}
                className="text-[11px] text-emerald-300 hover:text-emerald-200 flex items-center gap-1 cursor-pointer"
              >
                <RefreshCw className="w-3 h-3" /> Re-check
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
              {auditItems.map((item) => (
                <div
                  key={item.label}
                  className="p-2 rounded-xl bg-[#0b0616] border border-purple-950 flex items-center justify-between gap-2"
                >
                  <div className="flex items-center gap-1.5 min-w-0">
                    {item.ok ? (
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                    ) : (
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
                    )}
                    <span className={`text-[11px] truncate ${item.ok ? 'text-zinc-200' : 'text-amber-300'}`}>
                      {item.label}
                    </span>
                  </div>
                  {item.url && (
                    <button
                      type="button"
                      onClick={() => copyText(item.label, item.url!, item.label)}
                      className="px-2 py-0.5 rounded bg-white/10 hover:bg-white/15 text-[10px] text-zinc-300 shrink-0 cursor-pointer"
                    >
                      {copiedKey === item.label ? 'Copied' : 'Copy'}
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* 8-Step Play Console Submission Checklist */}
          <div className="p-3.5 rounded-2xl bg-[#140b26] border border-purple-900/50 space-y-2">
            <h4 className="font-bold text-white flex items-center gap-1.5">
              <Smartphone className="w-4 h-4 text-pink-400" />
              <span>Google Play Console Launch Checklist</span>
            </h4>
            <div className="space-y-1.5">
              {[
                { key: 'storeListingComplete' as const, label: '1. Store Listing (Name, Short/Full Desc, 512px Icon)' },
                { key: 'privacyPolicyLinked' as const, label: '2. Privacy Policy & Terms URLs Linked (/privacy, /terms)' },
                { key: 'aabGenerated' as const, label: '3. Signed Android App Bundle (.aab) Generated via PWABuilder/Bubblewrap' },
                { key: 'sha256Added' as const, label: '4. Play App Signing SHA-256 Added to assetlinks.json' },
                { key: 'dataSafetyDeclared' as const, label: '5. App Content -> Data Safety Form Completed in Play Console' },
                { key: 'contentRatingCompleted' as const, label: '6. Content Rating (IARC) & Target Audience Completed' },
                { key: 'closedTesting12Testers' as const, label: '7. Closed Testing Track (12+ Opted-in Testers for 14 Days)' },
                { key: 'productionSubmitted' as const, label: '8. Submitted for Production Review in Play Console' },
              ].map((step) => {
                const done = config.checklist[step.key];
                return (
                  <button
                    key={step.key}
                    type="button"
                    onClick={() => handleToggleChecklist(step.key)}
                    className={`w-full p-2.5 rounded-xl border text-left flex items-center justify-between gap-2 cursor-pointer transition-colors ${
                      done
                        ? 'bg-emerald-950/35 border-emerald-500/40 text-emerald-200'
                        : 'bg-[#0c0618] border-purple-950 text-zinc-300 hover:border-purple-700/60'
                    }`}
                  >
                    <span className="text-[11px] font-medium">{step.label}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold shrink-0 ${
                        done ? 'bg-emerald-500 text-black' : 'bg-white/10 text-zinc-400'
                      }`}
                    >
                      {done ? 'Done' : 'Mark Done'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* TAB 2: STORE LISTING METADATA */}
      {activeSubTab === 'listing' && (
        <div className="p-4 rounded-2xl bg-[#140b26] border border-purple-900/50 space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="font-bold text-white flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-cyan-400" />
              <span>Play Store Listing Details</span>
            </h4>
            <button
              type="button"
              onClick={handleDownloadPlayListingKit}
              className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[11px] font-semibold text-cyan-300 flex items-center gap-1 cursor-pointer"
            >
              <Download className="w-3 h-3" /> Export JSON
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="text-[11px] text-zinc-400 block mb-1">App Name (max 30 chars)</label>
              <input
                type="text"
                maxLength={30}
                value={config.appName}
                onChange={(e) => setConfig({ ...config, appName: e.target.value })}
                className="w-full p-2.5 rounded-xl bg-[#0b0616] border border-purple-800/50 text-white text-xs"
              />
            </div>
            <div>
              <label className="text-[11px] text-zinc-400 block mb-1">Package ID</label>
              <input
                type="text"
                value={config.packageName}
                onChange={(e) => setConfig({ ...config, packageName: e.target.value })}
                className="w-full p-2.5 rounded-xl bg-[#0b0616] border border-purple-800/50 text-pink-300 font-mono text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <div>
              <label className="text-[11px] text-zinc-400 block mb-1">Developer Support Email</label>
              <input
                type="email"
                value={config.contactEmail}
                onChange={(e) => setConfig({ ...config, contactEmail: e.target.value })}
                className="w-full p-2.5 rounded-xl bg-[#0b0616] border border-purple-800/50 text-white text-xs"
              />
            </div>
            <div>
              <label className="text-[11px] text-zinc-400 block mb-1">Category</label>
              <input
                type="text"
                value={config.appCategory}
                onChange={(e) => setConfig({ ...config, appCategory: e.target.value })}
                className="w-full p-2.5 rounded-xl bg-[#0b0616] border border-purple-800/50 text-white text-xs"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[11px] text-zinc-400">Short Description (Play Store limit: 80 chars)</label>
              <div className="flex items-center gap-2">
                <span
                  className={`text-[10px] font-bold tabular-nums ${
                    config.shortDescription.length > 80 ? 'text-rose-400' : 'text-emerald-400'
                  }`}
                >
                  {config.shortDescription.length}/80
                </span>
                <button
                  type="button"
                  onClick={() => copyText('shortDesc', config.shortDescription, 'Short description')}
                  className="text-[10px] text-cyan-300 hover:underline cursor-pointer"
                >
                  Copy
                </button>
              </div>
            </div>
            <input
              type="text"
              maxLength={80}
              value={config.shortDescription}
              onChange={(e) => setConfig({ ...config, shortDescription: e.target.value })}
              className="w-full p-2.5 rounded-xl bg-[#0b0616] border border-purple-800/50 text-white text-xs"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[11px] text-zinc-400">Full Description (limit: 4000 chars)</label>
              <button
                type="button"
                onClick={() => copyText('fullDesc', config.fullDescription, 'Full description')}
                className="text-[10px] text-cyan-300 hover:underline cursor-pointer"
              >
                Copy Full Description
              </button>
            </div>
            <textarea
              rows={5}
              maxLength={4000}
              value={config.fullDescription}
              onChange={(e) => setConfig({ ...config, fullDescription: e.target.value })}
              className="w-full p-2.5 rounded-xl bg-[#0b0616] border border-purple-800/50 text-white text-xs resize-y"
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="text-[11px] text-zinc-400">Production App Website URL (for TWA &amp; Play Store)</label>
              <button
                type="button"
                onClick={() =>
                  setConfig({
                    ...config,
                    websiteUrl: currentOrigin,
                    privacyPolicyUrl: `${currentOrigin}/privacy`,
                    termsUrl: `${currentOrigin}/terms`,
                  })
                }
                className="text-[10px] text-emerald-300 hover:underline cursor-pointer"
              >
                Use Current URL
              </button>
            </div>
            <input
              type="url"
              value={config.websiteUrl}
              onChange={(e) => setConfig({ ...config, websiteUrl: e.target.value })}
              className="w-full p-2.5 rounded-xl bg-[#0b0616] border border-purple-800/50 text-cyan-300 font-mono text-xs"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-[11px]">
            <div className="p-2.5 rounded-xl bg-[#0b0616] border border-purple-950 flex items-center justify-between gap-2">
              <span className="truncate text-zinc-300">Privacy: {config.privacyPolicyUrl}</span>
              <button
                type="button"
                onClick={() => copyText('priv', config.privacyPolicyUrl, 'Privacy Policy URL')}
                className="px-2 py-1 rounded bg-white/10 text-cyan-300 shrink-0 cursor-pointer"
              >
                {copiedKey === 'priv' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              </button>
            </div>
            <div className="p-2.5 rounded-xl bg-[#0b0616] border border-purple-950 flex items-center justify-between gap-2">
              <span className="truncate text-zinc-300">Terms: {config.termsUrl}</span>
              <button
                type="button"
                onClick={() => copyText('terms', config.termsUrl, 'Terms URL')}
                className="px-2 py-1 rounded bg-white/10 text-cyan-300 shrink-0 cursor-pointer"
              >
                {copiedKey === 'terms' ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
              </button>
            </div>
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={() => handleSave()}
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            <Save className="w-4 h-4" />
            <span>{saving ? 'Saving...' : 'Save Play Store Listing Details'}</span>
          </button>
        </div>
      )}

      {/* TAB 3: SHA-256 APP SIGNING & .AAB BUILDER */}
      {activeSubTab === 'signing' && (
        <div className="p-4 rounded-2xl bg-[#140b26] border border-purple-900/50 space-y-3">
          <h4 className="font-bold text-white flex items-center gap-1.5">
            <KeyRound className="w-4 h-4 text-amber-400" />
            <span>Play App Signing SHA-256 &amp; Digital Asset Links</span>
          </h4>
          <p className="text-[11px] text-zinc-400 leading-relaxed">
            In Google Play Console go to <b>Test and release &gt; Setup &gt; App integrity &gt; App signing</b>, copy the <b>SHA-256 certificate fingerprint</b>, and paste it below. Saving immediately updates{' '}
            <code className="text-pink-300">/.well-known/assetlinks.json</code> so your Android app opens full-screen without the Chrome URL bar.
          </p>

          <div>
            <label className="text-[11px] text-zinc-400 block mb-1">
              SHA-256 Certificate Fingerprint (32 colon-separated hex pairs)
            </label>
            <textarea
              rows={2}
              value={config.sha256Fingerprint}
              onChange={(e) => setConfig({ ...config, sha256Fingerprint: e.target.value })}
              className="w-full p-2.5 rounded-xl bg-[#0b0616] border border-purple-800/50 text-amber-300 font-mono text-[11px]"
              placeholder="AA:BB:CC:DD:..."
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave()}
              className="py-2.5 rounded-xl bg-gradient-to-r from-amber-500 to-orange-500 text-black font-black text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Updating...' : 'Save SHA-256 & Sync'}</span>
            </button>

            <button
              type="button"
              disabled={verifyingAssetLinks}
              onClick={handleVerifyAssetLinksLive}
              className="py-2.5 rounded-xl bg-[#22113e] hover:bg-[#2d1752] border border-emerald-500/40 text-emerald-300 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${verifyingAssetLinks ? 'animate-spin' : ''}`} />
              <span>{verifyingAssetLinks ? 'Checking...' : 'Verify assetlinks.json'}</span>
            </button>
          </div>

          {assetLinksStatus && (
            <div className="p-2.5 rounded-xl bg-[#0b0616] border border-emerald-500/30 text-[11px] text-emerald-200">
              {assetLinksStatus}
            </div>
          )}

          {/* 1-Click PWABuilder .AAB Launch */}
          <div className="p-3 rounded-xl bg-gradient-to-r from-emerald-950/60 to-purple-950/60 border border-emerald-500/40 flex flex-wrap items-center justify-between gap-2">
            <div className="min-w-0">
              <div className="text-[11px] font-bold text-white">1-Click PWABuilder Android (.AAB) Packager</div>
              <div className="text-[10px] text-zinc-300 truncate">{config.websiteUrl}</div>
            </div>
            <a
              href={pwaBuilderDirectUrl}
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[11px] font-bold inline-flex items-center gap-1 shrink-0"
            >
              <Rocket className="w-3.5 h-3.5" /> Build .AAB Now
            </a>
          </div>

          {/* Bubblewrap CLI + PWABuilder Commands */}
          <div className="p-3 rounded-xl bg-[#0b0616] border border-purple-950 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-bold text-white flex items-center gap-1.5">
                <Terminal className="w-3.5 h-3.5 text-emerald-400" />
                <span>Generate Signed .AAB Package Commands (Bubblewrap CLI)</span>
              </span>
              <button
                type="button"
                onClick={() =>
                  copyText(
                    'bw',
                    `npm install -g @bubblewrap/cli && bubblewrap init --manifest=${config.websiteUrl || currentOrigin}/manifest.json && bubblewrap build`,
                    'Bubblewrap CLI commands'
                  )
                }
                className="px-2 py-0.5 rounded bg-white/10 text-[10px] text-emerald-300 cursor-pointer"
              >
                {copiedKey === 'bw' ? 'Copied' : 'Copy Commands'}
              </button>
            </div>
            <pre className="text-[10px] text-zinc-300 font-mono overflow-x-auto leading-relaxed">
{`npm install -g @bubblewrap/cli
bubblewrap init --manifest=${config.websiteUrl || currentOrigin}/manifest.json
bubblewrap build`}
            </pre>
          </div>
        </div>
      )}

      {/* TAB 4: DATA SAFETY & PLAY CONSOLE POLICY DECLARATIONS */}
      {activeSubTab === 'policy' && (
        <div className="p-4 rounded-2xl bg-[#140b26] border border-purple-900/50 space-y-3">
          <h4 className="font-bold text-white flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <span>Play Console Data Safety &amp; App Content Declarations</span>
          </h4>
          <p className="text-[11px] text-zinc-400 leading-relaxed">
            Use these verified declaration answers in Google Play Console under <b>Policy and programs &gt; App content</b> so your build passes review smoothly.
          </p>

          <div className="space-y-2 text-[11px]">
            <div className="p-3 rounded-xl bg-[#0b0616] border border-purple-950 space-y-1">
              <div className="font-bold text-emerald-300">1. Data Safety Form</div>
              <ul className="text-zinc-300 space-y-0.5 text-[10px] list-disc pl-4">
                <li><b>Does your app collect or share required user data?</b> Yes (User profile, videos/audio, app interactions)</li>
                <li><b>Is all data encrypted in transit?</b> Yes (HTTPS/TLS enforced)</li>
                <li><b>Do you provide a way for users to request data deletion?</b> Yes — In-app Settings &amp; email <code className="text-pink-300">{config.contactEmail}</code></li>
                <li><b>Data types:</b> Photos &amp; Videos (user uploads), Audio (voice/music studio), Personal Info (name, email, username), App Activity (likes, views, comments)</li>
              </ul>
            </div>

            <div className="p-3 rounded-xl bg-[#0b0616] border border-purple-950 space-y-1">
              <div className="font-bold text-cyan-300">2. Ads, Content Rating &amp; Permissions</div>
              <ul className="text-zinc-300 space-y-0.5 text-[10px] list-disc pl-4">
                <li><b>Ads Declaration:</b> Yes, my app contains ads (Sponsored Story, Reel, and Feed placements)</li>
                <li><b>Target Audience:</b> 13+ / Teen &amp; Older (Do NOT select Under 13 unless Kids-only mode)</li>
                <li><b>Content Rating (IARC):</b> Teen / 12+ (User-generated short videos, social interaction, moderation reporting)</li>
                <li><b>Camera &amp; Microphone:</b> Used only when creator opens Camera Studio or Voice Recorder</li>
              </ul>
            </div>

            <div className="p-3 rounded-xl bg-[#0b0616] border border-purple-950 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <div className="font-bold text-amber-300">3. Account Deletion &amp; Privacy URLs</div>
                <div className="text-[10px] text-zinc-400 truncate">{config.privacyPolicyUrl}</div>
              </div>
              <a
                href="/privacy"
                target="_blank"
                rel="noreferrer"
                className="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-[10px] text-cyan-300 font-semibold shrink-0"
              >
                Preview Page
              </a>
            </div>
          </div>
        </div>
      )}

      {/* TAB 4: RELEASE TRACK & PUBLISHING STATUS */}
      {activeSubTab === 'release' && (
        <div className="p-4 rounded-2xl bg-[#140b26] border border-purple-900/50 space-y-3">
          <h4 className="font-bold text-white flex items-center gap-1.5">
            <Rocket className="w-4 h-4 text-emerald-400" />
            <span>Release Track, Version Code &amp; Live Status</span>
          </h4>

          <div className="grid grid-cols-2 gap-2">
            {(['INTERNAL', 'CLOSED_TESTING', 'OPEN_TESTING', 'PRODUCTION'] as PlayReleaseTrack[]).map((track) => (
              <button
                key={track}
                type="button"
                onClick={() => setConfig({ ...config, releaseTrack: track })}
                className={`p-2.5 rounded-xl border text-left cursor-pointer ${
                  config.releaseTrack === track
                    ? 'bg-emerald-950/50 border-emerald-500 text-white'
                    : 'bg-[#0b0616] border-purple-950 text-zinc-400 hover:text-white'
                }`}
              >
                <div className="text-[11px] font-bold">{track.replace('_', ' ')}</div>
                <div className="text-[10px] opacity-75">
                  {track === 'INTERNAL' && 'Quick test with up to 100 testers'}
                  {track === 'CLOSED_TESTING' && '12+ testers for 14 days (New accounts)'}
                  {track === 'OPEN_TESTING' && 'Public beta on Play Store'}
                  {track === 'PRODUCTION' && 'Global public Play Store release'}
                </div>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="text-[11px] text-zinc-400 block mb-1">Version Name</label>
              <input
                type="text"
                value={config.versionName}
                onChange={(e) => setConfig({ ...config, versionName: e.target.value })}
                className="w-full p-2.5 rounded-xl bg-[#0b0616] border border-purple-800/50 text-white text-xs"
              />
            </div>
            <div>
              <label className="text-[11px] text-zinc-400 block mb-1">Version Code (Integer)</label>
              <input
                type="number"
                min={1}
                value={config.versionCode}
                onChange={(e) => setConfig({ ...config, versionCode: Number(e.target.value) || 1 })}
                className="w-full p-2.5 rounded-xl bg-[#0b0616] border border-purple-800/50 text-white text-xs"
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] text-zinc-400 block mb-1">
              Live Google Play Store App URL (Paste once published)
            </label>
            <input
              type="url"
              value={config.playStoreUrl}
              onChange={(e) => setConfig({ ...config, playStoreUrl: e.target.value })}
              placeholder={`https://play.google.com/store/apps/details?id=${config.packageName}`}
              className="w-full p-2.5 rounded-xl bg-[#0b0616] border border-purple-800/50 text-white text-xs"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setConfig({ ...config, playStorePublished: !config.playStorePublished })}
              className={`p-3 rounded-xl border text-left flex items-center justify-between cursor-pointer ${
                config.playStorePublished
                  ? 'bg-emerald-950/40 border-emerald-500/50 text-emerald-300'
                  : 'bg-[#0b0616] border-purple-950 text-zinc-300'
              }`}
            >
              <span className="text-[11px] font-bold">Play Store Live</span>
              <span className="text-[10px] font-black">{config.playStorePublished ? 'ON' : 'OFF'}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                setConfig({
                  ...config,
                  googleSearchConsoleVerified: !config.googleSearchConsoleVerified,
                })
              }
              className={`p-3 rounded-xl border text-left flex items-center justify-between cursor-pointer ${
                config.googleSearchConsoleVerified
                  ? 'bg-cyan-950/40 border-cyan-500/50 text-cyan-300'
                  : 'bg-[#0b0616] border-purple-950 text-zinc-300'
              }`}
            >
              <span className="text-[11px] font-bold">Search Console Verified</span>
              <span className="text-[10px] font-black">
                {config.googleSearchConsoleVerified ? 'ON' : 'OFF'}
              </span>
            </button>
          </div>

          <div className="flex gap-2">
            <button
              type="button"
              disabled={saving}
              onClick={() => handleSave()}
              className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving...' : 'Save Release Status'}</span>
            </button>

            {onOpenOpinionModal && (
              <button
                type="button"
                onClick={onOpenOpinionModal}
                className="px-3.5 py-2.5 rounded-xl bg-[#22113e] hover:bg-[#2d1752] border border-purple-700/50 text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer"
              >
                <Globe className="w-4 h-4 text-cyan-400" />
                <span>Public Hub</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

interface GooglePlayConsoleModalProps {
  isOpen: boolean;
  onClose: () => void;
  onToast: (msg: string, type?: 'success' | 'error' | 'info' | 'coin') => void;
  onOpenOpinionModal?: () => void;
}

export const GooglePlayConsoleModal: React.FC<GooglePlayConsoleModalProps> = ({
  isOpen,
  onClose,
  onToast,
  onOpenOpinionModal,
}) => {
  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-[115] flex items-center justify-center p-2.5 sm:p-4 bg-black/85 backdrop-blur-md animate-in fade-in duration-200"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-xl bg-[#0d051a] border border-emerald-700/50 rounded-3xl overflow-hidden shadow-2xl flex flex-col max-h-[93vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-4 py-3.5 bg-[#0c1a15] border-b border-emerald-600/30 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Store className="w-5 h-5 text-emerald-400" />
            <div>
              <h2 className="text-sm font-black text-white">Google Play Console</h2>
              <p className="text-[11px] text-emerald-300/80">
                Android App Bundle, Store Listing, SHA-256 &amp; Release Manager
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="min-w-[38px] min-h-[38px] rounded-xl bg-black/40 hover:bg-black/70 text-white flex items-center justify-center cursor-pointer"
            aria-label="Close Google Play Console"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-4 overflow-y-auto flex-1">
          <GooglePlayConsolePanel
            onToast={onToast}
            onOpenOpinionModal={onOpenOpinionModal}
          />
        </div>
      </div>
    </div>
  );
};
