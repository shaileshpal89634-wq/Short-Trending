import React, { useState, useEffect } from 'react';
import {
  ShieldAlert,
  Sliders,
  Wallet,
  Users,
  Film,
  Eye,
  Heart,
  MessageCircle,
  Share2,
  CheckCircle2,
  XCircle,
  Clock,
  AlertTriangle,
  RotateCcw,
  Search,
  Plus,
  Minus,
  Save,
  RefreshCw,
  FileText,
  SlidersHorizontal,
  ChevronRight,
  ShieldCheck,
  ArrowDownToLine,
  ExternalLink,
  Percent,
  Gavel,
  Scale,
  Flag,
  Bot,
  Smartphone,
  Megaphone,
  HardDrive,
  Power,
  Play,
  Database,
  Activity,
} from 'lucide-react';
import {
  RewardSettings,
  AdminDashboardMetrics,
  WithdrawalRecord,
  FraudEvent,
  AdminActionLog,
  CreatorWallet,
  WalletTransaction,
} from '../types/wallet';
import {
  MonetizationPolicyConfig,
  ModerationReport,
  CopyrightDispute,
} from '../types';
import { AutomationOpsStatus } from '../types/ads';
import { WalletApiService } from '../services/walletApi';
import { GooglePlayConsolePanel } from './GooglePlayConsoleModal';

interface AdminRewardPanelProps {
  onClose?: () => void;
  onToast: (msg: string, type?: 'success' | 'error' | 'info' | 'coin') => void;
  onOpenAdStudio?: () => void;
}

export const AdminRewardPanel: React.FC<AdminRewardPanelProps> = ({ onClose, onToast, onOpenAdStudio }) => {
  const [activeTab, setActiveTab] = useState<'metrics' | 'automation' | 'play_console' | 'policy' | 'moderation' | 'music_disputes' | 'settings' | 'withdrawals' | 'fraud' | 'creators' | 'audit'>('metrics');
  const [automationStatus, setAutomationStatus] = useState<AutomationOpsStatus | null>(null);
  const [runningCycle, setRunningCycle] = useState(false);
  const [metrics, setMetrics] = useState<AdminDashboardMetrics | null>(null);
  const [settings, setSettings] = useState<RewardSettings | null>(null);
  const [withdrawals, setWithdrawals] = useState<WithdrawalRecord[]>([]);
  const [fraudEvents, setFraudEvents] = useState<FraudEvent[]>([]);
  const [creators, setCreators] = useState<CreatorWallet[]>([]);
  const [auditLogs, setAuditLogs] = useState<AdminActionLog[]>([]);
  const [policy, setPolicy] = useState<MonetizationPolicyConfig | null>(null);
  const [policyDraft, setPolicyDraft] = useState<MonetizationPolicyConfig>({
    creatorSharePct: 50,
    musicRightsPct: 30,
    platformSharePct: 20,
    minimumWatchSec: 3,
    minimumCompletionRate: 0.35,
    requireAdminApproval: true,
    totalAdRevenuePoolInr: 125000,
    eligibleMonetizedViews: 1890000,
    updatedAt: '',
  });
  const [moderationQueue, setModerationQueue] = useState<ModerationReport[]>([]);
  const [disputes, setDisputes] = useState<CopyrightDispute[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Search filter
  const [searchQuery, setSearchQuery] = useState('');

  // Editable settings draft
  const [settingsDraft, setSettingsDraft] = useState<RewardSettings>({
    viewsUnit: 1000,
    viewsCoins: 100,
    likesUnit: 100,
    likesCoins: 50,
    commentsUnit: 10,
    commentsCoins: 50,
    sharesUnit: 10,
    sharesCoins: 100,
    coinsPerRupee: 10,
    minWithdrawalCoins: 5000, // ₹500
    maxWithdrawalCoins: 100000000, // ₹1,00,00,000 (1 Crore)
    updatedAt: '',
  });

  // Manual Adjustment Modal / Form State
  const [selectedCreatorId, setSelectedCreatorId] = useState<string>('');
  const [adjustCoins, setAdjustCoins] = useState<number>(100);
  const [adjustReason, setAdjustReason] = useState<string>('');

  const loadAll = async () => {
    setIsLoading(true);
    try {
      const [m, s, w, f, c, a, p, mod, disp, auto] = await Promise.all([
        WalletApiService.getAdminDashboard(),
        WalletApiService.getRewardSettings(),
        WalletApiService.getAdminWithdrawals(),
        WalletApiService.getFraudEvents(),
        WalletApiService.getAdminCreators(),
        WalletApiService.getAdminAuditLogs(),
        WalletApiService.getMonetizationPolicy(),
        WalletApiService.getModerationQueue(),
        WalletApiService.getCopyrightDisputes(),
        WalletApiService.getAutomationStatus(),
      ]);
      setMetrics(m);
      setSettings(s);
      setSettingsDraft(s);
      setWithdrawals(w);
      setFraudEvents(f);
      setCreators(c);
      setAuditLogs(a);
      setPolicy(p);
      setPolicyDraft(p);
      setModerationQueue(mod);
      setDisputes(disp);
      setAutomationStatus(auto);
      if (c.length > 0 && !selectedCreatorId) {
        setSelectedCreatorId(c[0].creatorId);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleAutomation = async (
    key: 'autoPilotMode' | 'autoAdsEnabled' | 'autoTrendingEnabled' | 'autoFraudGuardEnabled' | 'autoBackupEnabled' | 'monetizationPaused',
    value: boolean
  ) => {
    const res = await WalletApiService.toggleAutomationSetting(key, value);
    if (res.success) {
      onToast(`${key} ${value ? 'Enabled' : 'Disabled'}`, 'success');
      loadAll();
    } else {
      onToast('Failed to update automation setting', 'error');
    }
  };

  const handleChangeUploadLimitTier = async (tier: '100MB' | '500MB' | '1GB' | '2GB') => {
    const res = await WalletApiService.updateUploadLimits(tier);
    if (res.success) {
      onToast(`Upload size tier set to ${tier} (${tier === '2GB' ? '500 MB+ Pro' : tier})!`, 'success');
      loadAll();
    } else {
      onToast('Failed to update upload limit tier', 'error');
    }
  };

  const handleRunAutomationCycle = async () => {
    setRunningCycle(true);
    const res = await WalletApiService.runAutomationCycle();
    setRunningCycle(false);
    if (res.success) {
      onToast('🤖 Automation cycle (Trending + Fraud Scan + Backup) completed!', 'success');
      loadAll();
    } else {
      onToast('Automation cycle failed', 'error');
    }
  };

  const handleResolveOwnerAlert = async (alertId: string) => {
    const res = await WalletApiService.resolveOwnerAlert(alertId);
    if (res.success) {
      onToast('Alert marked resolved!', 'success');
      loadAll();
    }
  };

  const handleSavePolicy = async () => {
    const sum = Number(policyDraft.creatorSharePct) + Number(policyDraft.musicRightsPct) + Number(policyDraft.platformSharePct);
    if (sum !== 100) {
      onToast(`Revenue split percentages must sum exactly to 100%. Current sum: ${sum}%`, 'error');
      return;
    }
    const res = await WalletApiService.updateMonetizationPolicy(policyDraft);
    if (res.success && res.policy) {
      setPolicy(res.policy);
      onToast('Revenue-sharing policy updated successfully! 💰', 'success');
      loadAll();
    } else {
      onToast(res.error || 'Failed to update policy', 'error');
    }
  };

  const handleResolveDispute = async (id: string, status: 'RESOLVED_FAIR_USE' | 'UPHELD') => {
    const notes = window.prompt(
      'Enter resolution notes for copyright dispute:',
      status === 'RESOLVED_FAIR_USE'
        ? 'Verified transformative Fair Use compliance under Indian Copyright Act Section 52.'
        : 'Claim upheld: commercial audio match confirmed.'
    );
    if (!notes) return;
    const res = await WalletApiService.resolveCopyrightDispute(id, status, notes);
    if (res.success) {
      onToast(`Dispute marked as ${status}!`, 'success');
      loadAll();
    } else {
      onToast('Failed to resolve dispute', 'error');
    }
  };

  const handleModerationAction = async (reportId: string, action: 'WARNING' | 'TAKEDOWN' | 'DEMONETIZED' | 'DISMISSED') => {
    const notes = window.prompt(`Enter moderation notes for action ${action}:`, 'Violation confirmed by admin');
    const res = await WalletApiService.actionModeration(reportId, action, notes || undefined);
    if (res.success) {
      onToast(`Moderation action applied: ${action}!`, 'success');
      loadAll();
    } else {
      onToast('Action failed', 'error');
    }
  };

  useEffect(() => {
    loadAll();
  }, []);

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const updated = await WalletApiService.updateRewardSettings(settingsDraft);
      setSettings(updated);
      onToast('Reward rates & settings updated! Applies to all future earnings.', 'success');
      loadAll();
    } catch (e) {
      onToast('Failed to update reward settings', 'error');
    }
  };

  const handleApproveWithdrawal = async (id: string) => {
    const res = await WalletApiService.updateWithdrawalStatus(id, 'PAID');
    if (res.success) {
      onToast(`Withdrawal ${id} approved & marked PAID!`, 'success');
      loadAll();
    } else {
      onToast('Action failed', 'error');
    }
  };

  const handleRejectWithdrawal = async (id: string) => {
    const reason = window.prompt('Enter rejection reason for creator notification:', 'Bank account mismatch');
    if (!reason) return;
    const res = await WalletApiService.updateWithdrawalStatus(id, 'REJECTED', reason);
    if (res.success) {
      onToast(`Withdrawal rejected. Coins refunded to creator available balance.`, 'info');
      loadAll();
    } else {
      onToast('Action failed', 'error');
    }
  };

  const handleReverseFraud = async (eventId: string) => {
    const coins = window.prompt('Enter coins to reverse/deduct from creator:', '100');
    if (!coins || isNaN(Number(coins))) return;
    const reason = window.prompt('Enter reason for reversal:', 'Confirmed artificial engagement');
    if (!reason) return;

    const res = await WalletApiService.reverseFraudEvent(eventId, Number(coins), reason);
    if (res.success) {
      onToast(`Reversed ${coins} Coins with official audit transaction!`, 'success');
      loadAll();
    } else {
      onToast('Failed to reverse fraud event', 'error');
    }
  };

  const handleToggleSuspend = async (creatorId: string, currentStatus?: boolean) => {
    const nextStatus = !currentStatus;
    const reason = window.prompt(
      `Enter reason for ${nextStatus ? 'suspending' : 'resuming'} creator earnings:`,
      nextStatus ? 'Suspicious engagement patterns under investigation' : 'Creator cleared'
    );
    if (!reason) return;

    const res = await WalletApiService.setCreatorEarningsStatus(creatorId, nextStatus, reason);
    if (res.success) {
      onToast(`Creator earnings ${nextStatus ? 'suspended' : 'resumed'}!`, 'info');
      loadAll();
    }
  };

  const handleManualAdjustmentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedCreatorId) {
      onToast('Please select a creator', 'error');
      return;
    }
    if (!adjustCoins) {
      onToast('Please specify coin adjustment amount', 'error');
      return;
    }
    const res = await WalletApiService.manualAdjustWallet(selectedCreatorId, adjustCoins, adjustReason);
    if (res.success) {
      onToast(`Adjusted wallet by ${adjustCoins > 0 ? '+' : ''}${adjustCoins} Coins with audit transaction!`, 'success');
      setAdjustReason('');
      loadAll();
    }
  };

  // Filtered withdrawals & creators based on search query
  const q = searchQuery.toLowerCase().trim();
  const filteredWithdrawals = withdrawals.filter((w) => {
    if (!q) return true;
    return (
      w.withdrawalId.toLowerCase().includes(q) ||
      w.creatorId.toLowerCase().includes(q) ||
      w.creatorHandle.toLowerCase().includes(q) ||
      w.payTo.toLowerCase().includes(q) ||
      w.createdAt.toLowerCase().includes(q)
    );
  });

  const filteredCreators = creators.filter((c) => {
    if (!q) return true;
    return (
      c.creatorId.toLowerCase().includes(q) ||
      c.creatorHandle.toLowerCase().includes(q) ||
      c.creatorName.toLowerCase().includes(q)
    );
  });

  return (
    <div className="w-full flex flex-col space-y-4 pb-16 animate-in fade-in duration-200">
      {/* Top Banner */}
      <div className="p-4 rounded-3xl bg-gradient-to-r from-[#1c082e] via-[#2a0d42] to-[#120520] border border-purple-500/30 shadow-2xl flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-purple-600 to-pink-600 flex items-center justify-center text-white shadow-lg">
            <ShieldAlert className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base font-black text-white">ADMIN WALLET & REWARDS PANEL</h1>
              <span className="px-2 py-0.5 rounded-full bg-pink-500/20 text-pink-300 text-[10px] font-black border border-pink-500/40">
                SUPERUSER
              </span>
            </div>
            <p className="text-[11px] text-white/60">Monetization Control, Reward Rates & Anti-Fraud Ledger</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={loadAll}
            className="p-2 rounded-xl bg-white/10 hover:bg-white/20 text-white transition-all cursor-pointer"
            title="Refresh Admin Data"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-pink-400' : ''}`} />
          </button>
          {onClose && (
            <button
              onClick={onClose}
              className="px-3 py-1.5 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold transition-all cursor-pointer"
            >
              Exit Admin
            </button>
          )}
        </div>
      </div>

      {/* Global Search Bar (Creator ID, Creator Name, Video ID, Transaction ID, Date) */}
      <div className="relative">
        <Search className="w-4 h-4 text-white/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search by Creator ID, Creator Name, Video ID, Transaction ID, Date..."
          className="w-full bg-[#130922] border border-white/15 rounded-2xl py-2.5 pl-10 pr-4 text-white text-xs placeholder:text-white/40 focus:outline-none focus:border-pink-500 transition-all"
        />
        {searchQuery && (
          <button
            onClick={() => setSearchQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-white/50 hover:text-white text-xs font-bold"
          >
            Clear
          </button>
        )}
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex flex-wrap gap-1.5 p-1 rounded-2xl bg-black/40 border border-white/10">
        {[
          { id: 'metrics', label: '📊 Dashboard' },
          { id: 'automation', label: '🤖 Auto-Ops & Mobile' },
          { id: 'play_console', label: '📱 Play Console' },
          { id: 'policy', label: '💰 Revenue Policy (50/30/20)' },
          { id: 'moderation', label: `🚨 Moderation (${moderationQueue.filter((m) => m.status === 'OPEN').length})` },
          { id: 'music_disputes', label: `⚖️ Disputes (${disputes.filter((d) => d.status === 'PENDING_REVIEW').length})` },
          { id: 'settings', label: '⚙️ Reward Settings' },
          { id: 'withdrawals', label: `💳 Withdrawals (${withdrawals.length})` },
          { id: 'fraud', label: `🛡️ Anti-Fraud (${fraudEvents.length})` },
          { id: 'creators', label: `👤 Creators (${creators.length})` },
          { id: 'audit', label: `📜 Audit Logs (${auditLogs.length})` },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id as any)}
            className={`flex-1 min-w-[110px] py-2 px-2.5 rounded-xl text-xs font-black transition-all cursor-pointer ${
              activeTab === tab.id
                ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white shadow-md'
                : 'text-white/60 hover:text-white hover:bg-white/5'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* MOBILE SOLO OWNER AUTO-OPS TAB */}
      {activeTab === 'automation' && automationStatus && (
        <div className="space-y-3.5">
          {/* Header & Quick Actions */}
          <div className="p-4 rounded-3xl bg-gradient-to-r from-indigo-950/80 via-[#1b0d34] to-pink-950/60 border border-purple-500/40 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-2xl bg-gradient-to-tr from-[#ff167f] to-[#7a35ff] flex items-center justify-center text-white">
                  <Smartphone className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="text-sm font-black text-white flex items-center gap-1.5">
                    <span>Solo Mobile Owner Control Center</span>
                    <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[9px] font-black border border-emerald-500/40">
                      AUTO-CYCLE #{automationStatus.cyclesCompleted}
                    </span>
                  </h2>
                  <p className="text-[11px] text-white/60">
                    Last Run: {new Date(automationStatus.lastAutomationCycleAt).toLocaleTimeString()} • Backup:{' '}
                    {new Date(automationStatus.lastBackupAt).toLocaleTimeString()}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {onOpenAdStudio && (
                  <button
                    type="button"
                    onClick={onOpenAdStudio}
                    className="px-3 py-2 rounded-xl bg-gradient-to-r from-amber-500 to-pink-600 text-white text-xs font-black flex items-center gap-1.5 shadow-lg hover:brightness-110 cursor-pointer"
                  >
                    <Megaphone className="w-3.5 h-3.5" />
                    <span>Ads Studio</span>
                  </button>
                )}
                <button
                  type="button"
                  disabled={runningCycle}
                  onClick={handleRunAutomationCycle}
                  className="px-3 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-black flex items-center gap-1.5 shadow-lg cursor-pointer disabled:opacity-50"
                >
                  <Play className={`w-3.5 h-3.5 ${runningCycle ? 'animate-spin' : ''}`} />
                  <span>{runningCycle ? 'Running...' : 'Run Auto Cycle'}</span>
                </button>
              </div>
            </div>

            {/* Daily Business Report Summary */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-2 border-t border-white/10">
              <div className="p-2.5 rounded-2xl bg-black/40 border border-white/10">
                <span className="text-[9px] text-white/50 uppercase font-bold block">Active Creators / Users</span>
                <span className="text-sm font-black text-white">
                  {automationStatus.dailyReportSummary.activeUsersEst.toLocaleString()}
                </span>
                <span className="text-[10px] text-purple-300 block">
                  {automationStatus.dailyReportSummary.totalVideos} Videos
                </span>
              </div>
              <div className="p-2.5 rounded-2xl bg-black/40 border border-emerald-500/30">
                <span className="text-[9px] text-white/50 uppercase font-bold block">Today Ad Gross</span>
                <span className="text-sm font-black text-emerald-400">
                  ₹{automationStatus.dailyReportSummary.todayAdGrossInr.toFixed(2)}
                </span>
                <span className="text-[10px] text-amber-300 block">
                  Creator: ₹{automationStatus.dailyReportSummary.todayCreatorShareInr.toFixed(2)}
                </span>
              </div>
              <div className="p-2.5 rounded-2xl bg-black/40 border border-amber-500/30">
                <span className="text-[9px] text-white/50 uppercase font-bold block">Pending Payouts</span>
                <span className="text-sm font-black text-amber-300">
                  {automationStatus.dailyReportSummary.pendingWithdrawals} Requests
                </span>
                <span className="text-[10px] text-rose-300 block">
                  Fraud Flags: {automationStatus.dailyReportSummary.openFraudFlags}
                </span>
              </div>
              <div className="p-2.5 rounded-2xl bg-black/40 border border-cyan-500/30">
                <span className="text-[9px] text-white/50 uppercase font-bold block">Est. Server Cost</span>
                <span className="text-sm font-black text-cyan-300">
                  ₹{automationStatus.dailyReportSummary.estimatedServerCostInr.toFixed(2)}/day
                </span>
                <span className="text-[10px] text-white/50 block">Zero Office Overhead</span>
              </div>
            </div>
          </div>

          {/* 1-Tap Mobile Automation Switches + Upload Limit Selector */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {[
              {
                key: 'autoPilotMode' as const,
                title: 'Autonomous Zero-Control Auto-Pilot',
                desc: '100% Automatic operation — runs feeds, ads, payouts & updates with zero operator',
                val: automationStatus.autoPilotMode,
                danger: false,
              },
              {
                key: 'autoAdsEnabled' as const,
                title: 'Automatic Ads Serving (Stories, Reels & Feed)',
                desc: 'Automatically runs all active ad categories & credits creators',
                val: automationStatus.autoAdsEnabled,
                danger: false,
              },
              {
                key: 'autoTrendingEnabled' as const,
                title: 'Auto-Trending & Recommendation Engine',
                desc: 'Ranks feeds via completion, replays, shares & freshness decay',
                val: automationStatus.autoTrendingEnabled,
                danger: false,
              },
              {
                key: 'autoFraudGuardEnabled' as const,
                title: 'Auto Bot & Self-View Fraud Guard',
                desc: 'Blocks repeated self-views, burst spam & duplicate payouts',
                val: automationStatus.autoFraudGuardEnabled,
                danger: false,
              },
              {
                key: 'autoBackupEnabled' as const,
                title: 'Automatic Ledger & Snapshot Backups',
                desc: 'Periodic server-side state verification & audit logging',
                val: automationStatus.autoBackupEnabled,
                danger: false,
              },
              {
                key: 'monetizationPaused' as const,
                title: 'Emergency Pause All Monetization',
                desc: 'Immediately freezes new ad/reward credits across app',
                val: automationStatus.monetizationPaused,
                danger: true,
              },
            ].map((item) => (
              <div
                key={item.key}
                className={`p-3 rounded-2xl border flex items-center justify-between gap-3 ${
                  item.danger && item.val
                    ? 'bg-rose-950/40 border-rose-500/50'
                    : 'bg-[#140b24] border-white/10'
                }`}
              >
                <div>
                  <div className="text-xs font-black text-white">{item.title}</div>
                  <div className="text-[10px] text-white/50 mt-0.5">{item.desc}</div>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleAutomation(item.key, !item.val)}
                  className={`px-3 py-1.5 rounded-xl text-[11px] font-black transition-all cursor-pointer shrink-0 flex items-center gap-1 ${
                    item.val
                      ? item.danger
                        ? 'bg-rose-600 text-white'
                        : 'bg-emerald-600 text-white'
                      : 'bg-white/10 text-white/60 hover:text-white'
                  }`}
                >
                  <Power className="w-3 h-3" />
                  <span>{item.val ? 'ON' : 'OFF'}</span>
                </button>
              </div>
            ))}

            {/* Upload Limit Tier Control (100 MB / 500 MB+ up to 2 GB) */}
            <div className="p-3 rounded-2xl bg-[#140b24] border border-purple-500/30 flex items-center justify-between gap-3 sm:col-span-2">
              <div>
                <div className="text-xs font-black text-white flex items-center gap-1.5">
                  <HardDrive className="w-3.5 h-3.5 text-pink-400" />
                  <span>Max Media Upload Limit (500 MB+ & 5+ Min Video)</span>
                </div>
                <div className="text-[10px] text-white/50 mt-0.5">
                  Active: {automationStatus.uploadLimits.maxUploadMb} MB ({automationStatus.uploadLimits.activeTier}) • Max Video: {automationStatus.uploadLimits.maxVideoDurationMin || 15} Min
                </div>
              </div>
              <div className="flex items-center gap-1 bg-black/50 p-1 rounded-xl border border-white/10">
                {(['100MB', '500MB', '1GB', '2GB'] as const).map((tier) => (
                  <button
                    key={tier}
                    type="button"
                    onClick={() => handleChangeUploadLimitTier(tier)}
                    className={`px-2 py-1 rounded-lg text-[10px] font-black cursor-pointer ${
                      automationStatus.uploadLimits.activeTier === tier
                        ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white'
                        : 'text-white/50 hover:text-white'
                    }`}
                  >
                    {tier === '2GB' ? '2GB (500MB+)' : tier}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Owner Serious Alerts */}
          <div className="p-3.5 rounded-2xl bg-[#140b24] border border-white/10 space-y-2">
            <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
              <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
              <span>Owner Critical Alerts ({automationStatus.ownerAlerts.filter((a) => !a.resolved).length} Open)</span>
            </h3>
            <div className="space-y-2">
              {automationStatus.ownerAlerts.map((al) => (
                <div
                  key={al.id}
                  className={`p-2.5 rounded-xl border flex items-center justify-between gap-2 text-xs ${
                    al.resolved
                      ? 'bg-black/20 border-white/5 opacity-60'
                      : al.severity === 'CRITICAL'
                      ? 'bg-rose-950/30 border-rose-500/40'
                      : 'bg-amber-950/20 border-amber-500/30'
                  }`}
                >
                  <div>
                    <div className="font-bold text-white flex items-center gap-1.5">
                      <span className="text-[10px] px-1.5 py-0.5 rounded bg-black/50 text-amber-300">
                        {al.severity}
                      </span>
                      <span>{al.title}</span>
                    </div>
                    <p className="text-[11px] text-white/60 mt-0.5">{al.message}</p>
                  </div>
                  {!al.resolved ? (
                    <button
                      type="button"
                      onClick={() => handleResolveOwnerAlert(al.id)}
                      className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-[10px] font-bold shrink-0 cursor-pointer"
                    >
                      Resolve
                    </button>
                  ) : (
                    <span className="text-[10px] text-emerald-400 font-bold shrink-0">Resolved</span>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* External Service Integration Status (Honest Env Check) */}
          <div className="p-3.5 rounded-2xl bg-[#140b24] border border-white/10 space-y-2">
            <h3 className="text-xs font-black text-white uppercase tracking-wider flex items-center gap-1.5">
              <Database className="w-3.5 h-3.5 text-cyan-400" />
              <span>External Backend Services & Setup Status</span>
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {automationStatus.serviceConnections.map((svc) => (
                <div
                  key={svc.id}
                  className="p-2.5 rounded-xl bg-black/40 border border-white/10 space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-black text-white">{svc.name}</span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[9px] font-black ${
                        svc.configured
                          ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                      }`}
                    >
                      {svc.mode}
                    </span>
                  </div>
                  <p className="text-[10px] text-white/60">{svc.description}</p>
                  {svc.envKeys.length > 0 && (
                    <div className="text-[9px] font-mono text-pink-300/90">
                      ENV: {svc.envKeys.join(', ')}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* 1. DASHBOARD METRICS */}
      {activeTab === 'metrics' && metrics && (
        <div className="space-y-3">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
            {/* Total Earnings */}
            <div className="p-3.5 rounded-2xl bg-[#140b24] border border-amber-500/30">
              <span className="text-[10px] font-bold text-white/50 uppercase">Total Coins Earned</span>
              <div className="text-lg font-black text-amber-300 mt-0.5">
                {metrics.totalCoinsEarned.toLocaleString()} Coins
              </div>
              <span className="text-xs font-extrabold text-emerald-400">
                ≈ ₹{metrics.totalInrEarned.toFixed(2)}
              </span>
            </div>

            {/* Total Pending Payouts */}
            <div className="p-3.5 rounded-2xl bg-[#140b24] border border-purple-500/30">
              <span className="text-[10px] font-bold text-white/50 uppercase">Pending Payouts</span>
              <div className="text-lg font-black text-purple-300 mt-0.5">
                {metrics.totalPendingCoins.toLocaleString()} Coins
              </div>
              <span className="text-xs font-extrabold text-purple-300/80">
                ≈ ₹{metrics.totalPendingPayoutsInr.toFixed(2)}
              </span>
            </div>

            {/* Withdrawals Count */}
            <div className="p-3.5 rounded-2xl bg-[#140b24] border border-white/10">
              <span className="text-[10px] font-bold text-white/50 uppercase">Withdrawals</span>
              <div className="text-lg font-black text-white mt-0.5">
                {metrics.totalWithdrawalsCount} Total
              </div>
              <div className="text-[10px] text-white/60 font-semibold flex items-center gap-2 mt-0.5">
                <span className="text-emerald-400 font-bold">{metrics.paidWithdrawalsCount} Paid</span>
                <span>•</span>
                <span className="text-amber-400 font-bold">{metrics.pendingWithdrawalsCount} Pending</span>
              </div>
            </div>

            {/* Creators & Videos */}
            <div className="p-3.5 rounded-2xl bg-[#140b24] border border-white/10">
              <span className="text-[10px] font-bold text-white/50 uppercase">Creators & Videos</span>
              <div className="text-base font-black text-white mt-0.5">
                {metrics.totalCreators} Creators • {metrics.totalVideos} Videos
              </div>
              <span className="text-[10px] text-white/50">Active Monetization</span>
            </div>

            {/* Engagement views & likes */}
            <div className="p-3.5 rounded-2xl bg-[#140b24] border border-white/10">
              <span className="text-[10px] font-bold text-white/50 uppercase">Views & Likes</span>
              <div className="text-base font-black text-white mt-0.5">
                {metrics.totalViews.toLocaleString()} Views
              </div>
              <span className="text-[10px] text-pink-300 font-bold">
                {metrics.totalLikes.toLocaleString()} Likes
              </span>
            </div>

            {/* Comments & Shares */}
            <div className="p-3.5 rounded-2xl bg-[#140b24] border border-white/10">
              <span className="text-[10px] font-bold text-white/50 uppercase">Comments & Shares</span>
              <div className="text-base font-black text-white mt-0.5">
                {metrics.totalComments.toLocaleString()} Comments
              </div>
              <span className="text-[10px] text-emerald-300 font-bold">
                {metrics.totalShares.toLocaleString()} Shares
              </span>
            </div>
          </div>
        </div>
      )}

      {/* 2. CREATOR REWARDS SETTINGS */}
      {activeTab === 'settings' && (
        <form onSubmit={handleSaveSettings} className="p-4 rounded-3xl bg-[#140b24] border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-black text-white">Creator Reward Rate Configuration</h2>
              <p className="text-[11px] text-white/50">Stored in database. Changes apply to future earnings.</p>
            </div>
            <button
              type="submit"
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-[#ff167f] to-[#7a35ff] hover:brightness-110 text-white font-extrabold text-xs flex items-center gap-1.5 shadow-lg cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Changes</span>
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            {/* 1. Views Rate */}
            <div className="p-3 rounded-2xl bg-black/30 border border-white/10 space-y-1.5">
              <label className="font-extrabold text-blue-400 block">1. Views Reward Rate</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={settingsDraft.viewsUnit}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, viewsUnit: Number(e.target.value) })}
                  className="w-24 bg-black/50 border border-white/20 rounded-lg p-2 text-white font-bold"
                />
                <span className="text-white/60">Views =</span>
                <input
                  type="number"
                  value={settingsDraft.viewsCoins}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, viewsCoins: Number(e.target.value) })}
                  className="w-20 bg-black/50 border border-white/20 rounded-lg p-2 text-amber-300 font-bold"
                />
                <span className="text-white/60">Coins</span>
              </div>
              <span className="text-[10px] text-white/40 block">Default: 1,000 Views = 1,000 Coins (₹10.00)</span>
            </div>

            {/* 2. Likes Rate */}
            <div className="p-3 rounded-2xl bg-black/30 border border-white/10 space-y-1.5">
              <label className="font-extrabold text-[#ff167f] block">2. Likes Reward Rate</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={settingsDraft.likesUnit}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, likesUnit: Number(e.target.value) })}
                  className="w-24 bg-black/50 border border-white/20 rounded-lg p-2 text-white font-bold"
                />
                <span className="text-white/60">Likes =</span>
                <input
                  type="number"
                  value={settingsDraft.likesCoins}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, likesCoins: Number(e.target.value) })}
                  className="w-20 bg-black/50 border border-white/20 rounded-lg p-2 text-amber-300 font-bold"
                />
                <span className="text-white/60">Coins</span>
              </div>
              <span className="text-[10px] text-white/40 block">Default: 100 Likes = 100 Coins (₹1.00)</span>
            </div>

            {/* 3. Comments Rate */}
            <div className="p-3 rounded-2xl bg-black/30 border border-white/10 space-y-1.5">
              <label className="font-extrabold text-cyan-400 block">3. Comments Reward Rate</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={settingsDraft.commentsUnit}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, commentsUnit: Number(e.target.value) })}
                  className="w-24 bg-black/50 border border-white/20 rounded-lg p-2 text-white font-bold"
                />
                <span className="text-white/60">Comments =</span>
                <input
                  type="number"
                  value={settingsDraft.commentsCoins}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, commentsCoins: Number(e.target.value) })}
                  className="w-20 bg-black/50 border border-white/20 rounded-lg p-2 text-amber-300 font-bold"
                />
                <span className="text-white/60">Coins</span>
              </div>
              <span className="text-[10px] text-white/40 block">Default: 10 Comments = 50 Coins (₹0.50)</span>
            </div>

            {/* 4. Shares Rate */}
            <div className="p-3 rounded-2xl bg-black/30 border border-white/10 space-y-1.5">
              <label className="font-extrabold text-emerald-400 block">4. Shares Reward Rate</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={settingsDraft.sharesUnit}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, sharesUnit: Number(e.target.value) })}
                  className="w-24 bg-black/50 border border-white/20 rounded-lg p-2 text-white font-bold"
                />
                <span className="text-white/60">Shares =</span>
                <input
                  type="number"
                  value={settingsDraft.sharesCoins}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, sharesCoins: Number(e.target.value) })}
                  className="w-20 bg-black/50 border border-white/20 rounded-lg p-2 text-amber-300 font-bold"
                />
                <span className="text-white/60">Coins</span>
              </div>
              <span className="text-[10px] text-white/40 block">Default: 10 Shares = 100 Coins (₹1.00)</span>
            </div>

            {/* Currency Rule Conversion Rate */}
            <div className="p-3 rounded-2xl bg-black/30 border border-white/10 space-y-1.5">
              <label className="font-extrabold text-amber-300 block">Conversion Rate (Coins per ₹1)</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={settingsDraft.coinsPerRupee}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, coinsPerRupee: Number(e.target.value) })}
                  className="w-24 bg-black/50 border border-white/20 rounded-lg p-2 text-white font-bold"
                />
                <span className="text-white/60">Coins = ₹1 INR</span>
              </div>
              <span className="text-[10px] text-white/40 block">10 Coins = ₹1 (Fixed Currency Standard)</span>
            </div>

            {/* Minimum Withdrawal */}
            <div className="p-3 rounded-2xl bg-black/30 border border-white/10 space-y-1.5">
              <label className="font-extrabold text-purple-300 block">Minimum Withdrawal (Coins)</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={settingsDraft.minWithdrawalCoins}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, minWithdrawalCoins: Number(e.target.value) })}
                  className="w-28 bg-black/50 border border-white/20 rounded-lg p-2 text-white font-bold"
                />
                <span className="text-emerald-400 font-extrabold">
                  = ₹{(settingsDraft.minWithdrawalCoins / settingsDraft.coinsPerRupee).toFixed(0)}
                </span>
              </div>
              <span className="text-[10px] text-white/40 block">Standard: 5,000 Coins = ₹500</span>
            </div>

            {/* Maximum Withdrawal */}
            <div className="p-3 rounded-2xl bg-black/30 border border-white/10 space-y-1.5">
              <label className="font-extrabold text-pink-300 block">Maximum Withdrawal Limit (Coins)</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  value={settingsDraft.maxWithdrawalCoins || 100000000}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, maxWithdrawalCoins: Number(e.target.value) })}
                  className="w-36 bg-black/50 border border-white/20 rounded-lg p-2 text-white font-bold"
                />
                <span className="text-emerald-400 font-extrabold">
                  = ₹{(((settingsDraft.maxWithdrawalCoins || 100000000) / settingsDraft.coinsPerRupee)).toLocaleString('en-IN')} (₹1 Crore)
                </span>
              </div>
              <span className="text-[10px] text-white/40 block">Max Limit: 10,00,00,000 Coins = ₹1,00,00,000</span>
            </div>
          </div>
        </form>
      )}

      {/* REVENUE-SHARING POLICY & AD POOL CONFIGURATION */}
      {activeTab === 'policy' && policy && (
        <div className="p-4 rounded-3xl bg-[#140b24] border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-black text-white flex items-center gap-2">
                <span>Configurable Revenue-Sharing Policy</span>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30">
                  Production Standard
                </span>
              </h2>
              <p className="text-[11px] text-white/50">
                Adjustable platform revenue split, ad pool tracking & fraud-safe payout rules.
              </p>
            </div>
            <button
              type="button"
              onClick={handleSavePolicy}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-[#ff167f] to-[#7a35ff] hover:brightness-110 text-white font-black text-xs flex items-center gap-1.5 shadow-lg active:scale-95 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Policy</span>
            </button>
          </div>

          {/* Revenue Split Configuration Card */}
          <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-3">
            <h3 className="text-xs font-black text-pink-300 uppercase tracking-wider flex items-center gap-1.5">
              <Percent className="w-3.5 h-3.5 text-pink-400" />
              <span>Net Eligible Ad Revenue Split (Must Equal 100%)</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              {/* 1. Creator Share */}
              <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/30 space-y-1">
                <label className="font-extrabold text-emerald-300 block">1. Video Creator Share</label>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={policyDraft.creatorSharePct}
                    onChange={(e) => setPolicyDraft({ ...policyDraft, creatorSharePct: Number(e.target.value) })}
                    className="w-20 bg-black/60 border border-emerald-500/40 rounded-lg p-2 text-white font-black text-sm"
                  />
                  <span className="text-emerald-300 font-black text-base">%</span>
                </div>
                <span className="text-[10px] text-zinc-400 block">Standard config: 50%</span>
              </div>

              {/* 2. Music Rights Owner Share */}
              <div className="p-3 rounded-xl bg-pink-950/40 border border-pink-500/30 space-y-1">
                <label className="font-extrabold text-pink-300 block">2. Music Rights Owner</label>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={policyDraft.musicRightsPct}
                    onChange={(e) => setPolicyDraft({ ...policyDraft, musicRightsPct: Number(e.target.value) })}
                    className="w-20 bg-black/60 border border-pink-500/40 rounded-lg p-2 text-white font-black text-sm"
                  />
                  <span className="text-pink-300 font-black text-base">%</span>
                </div>
                <span className="text-[10px] text-zinc-400 block">Standard config: 30%</span>
              </div>

              {/* 3. Platform Share */}
              <div className="p-3 rounded-xl bg-purple-950/40 border border-purple-500/30 space-y-1">
                <label className="font-extrabold text-purple-300 block">3. Platform Share</label>
                <div className="flex items-center gap-1">
                  <input
                    type="number"
                    min={0}
                    max={100}
                    value={policyDraft.platformSharePct}
                    onChange={(e) => setPolicyDraft({ ...policyDraft, platformSharePct: Number(e.target.value) })}
                    className="w-20 bg-black/60 border border-purple-500/40 rounded-lg p-2 text-white font-black text-sm"
                  />
                  <span className="text-purple-300 font-black text-base">%</span>
                </div>
                <span className="text-[10px] text-zinc-400 block">Standard config: 20%</span>
              </div>
            </div>

            {/* Split Sum Indicator */}
            {(() => {
              const total = Number(policyDraft.creatorSharePct) + Number(policyDraft.musicRightsPct) + Number(policyDraft.platformSharePct);
              const isValid = total === 100;
              return (
                <div className={`p-2.5 rounded-xl border flex items-center justify-between text-xs font-bold ${
                  isValid ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-rose-500/10 border-rose-500/30 text-rose-300'
                }`}>
                  <span>Current Split Total: {total}%</span>
                  <span>{isValid ? '✅ Split is Balanced (100%)' : `⚠️ Must total 100% (Diff: ${100 - total}%)`}</span>
                </div>
              );
            })()}
          </div>

          {/* Quality & Anti-Fraud Thresholds */}
          <div className="p-4 rounded-2xl bg-black/40 border border-white/10 space-y-3">
            <h3 className="text-xs font-black text-cyan-300 uppercase tracking-wider flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
              <span>Eligible View Thresholds (Never Count on Mere Upload)</span>
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                <label className="font-bold text-white/80 block mb-1">Min Watch Duration (Sec)</label>
                <input
                  type="number"
                  min={1}
                  value={policyDraft.minimumWatchSec}
                  onChange={(e) => setPolicyDraft({ ...policyDraft, minimumWatchSec: Number(e.target.value) })}
                  className="w-full bg-black/50 border border-white/20 rounded-lg p-2 text-white font-bold"
                />
                <span className="text-[10px] text-white/40 block mt-1">Default: 3s</span>
              </div>

              <div className="p-3 rounded-xl bg-white/5 border border-white/10">
                <label className="font-bold text-white/80 block mb-1">Min Completion Rate</label>
                <input
                  type="number"
                  step="0.05"
                  min={0.1}
                  max={1.0}
                  value={policyDraft.minimumCompletionRate}
                  onChange={(e) => setPolicyDraft({ ...policyDraft, minimumCompletionRate: Number(e.target.value) })}
                  className="w-full bg-black/50 border border-white/20 rounded-lg p-2 text-white font-bold"
                />
                <span className="text-[10px] text-white/40 block mt-1">Default: 0.35 (35%)</span>
              </div>

              <div className="p-3 rounded-xl bg-white/5 border border-white/10 flex flex-col justify-between">
                <label className="font-bold text-white/80 block mb-1">Admin Approval for Payout</label>
                <div className="flex items-center gap-2 mt-1">
                  <input
                    type="checkbox"
                    id="reqAdmin"
                    checked={policyDraft.requireAdminApproval}
                    onChange={(e) => setPolicyDraft({ ...policyDraft, requireAdminApproval: e.target.checked })}
                    className="w-4 h-4 accent-[#ff167f] cursor-pointer"
                  />
                  <label htmlFor="reqAdmin" className="text-white text-xs font-semibold cursor-pointer">
                    Enforce manual admin sign-off
                  </label>
                </div>
                <span className="text-[10px] text-white/40 block mt-1">Protects against bot drainage</span>
              </div>
            </div>
          </div>

          {/* Ad Revenue Pool Statistics */}
          <div className="p-4 rounded-2xl bg-gradient-to-r from-purple-900/30 to-pink-900/30 border border-purple-500/30 space-y-2">
            <h3 className="text-xs font-black text-amber-300 uppercase tracking-wider">
              Live Verified Ad Pool Ledger
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
              <div className="p-2.5 rounded-xl bg-black/40">
                <span className="text-[10px] text-white/50 block font-semibold">Total Ad Pool</span>
                <span className="text-sm font-black text-emerald-400">₹{policyDraft.totalAdRevenuePoolInr.toLocaleString()}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-black/40">
                <span className="text-[10px] text-white/50 block font-semibold">Eligible Monetized Views</span>
                <span className="text-sm font-black text-white">{policyDraft.eligibleMonetizedViews.toLocaleString()}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-black/40">
                <span className="text-[10px] text-white/50 block font-semibold">Creator Pool ({policyDraft.creatorSharePct}%)</span>
                <span className="text-sm font-black text-pink-300">
                  ₹{((policyDraft.totalAdRevenuePoolInr * policyDraft.creatorSharePct) / 100).toLocaleString()}
                </span>
              </div>
              <div className="p-2.5 rounded-xl bg-black/40">
                <span className="text-[10px] text-white/50 block font-semibold">Music Rights ({policyDraft.musicRightsPct}%)</span>
                <span className="text-sm font-black text-amber-300">
                  ₹{((policyDraft.totalAdRevenuePoolInr * policyDraft.musicRightsPct) / 100).toLocaleString()}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CONTENT MODERATION & REPORTS QUEUE */}
      {activeTab === 'moderation' && (
        <div className="p-4 rounded-3xl bg-[#140b24] border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-black text-white flex items-center gap-2">
                <Flag className="w-4 h-4 text-rose-400" />
                <span>Content Moderation & Safety Queue</span>
              </h2>
              <p className="text-[11px] text-white/50">
                Review flagged user reports, safety violations, and take down illicit content.
              </p>
            </div>
            <button
              onClick={loadAll}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 hover:text-white border border-white/10 transition-all cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>

          {moderationQueue.length === 0 ? (
            <div className="p-8 text-center rounded-2xl bg-black/40 border border-white/10 text-white/50 text-xs">
              ✅ Moderation queue is clean! No open safety flags or reports.
            </div>
          ) : (
            <div className="space-y-3">
              {moderationQueue.map((rep) => (
                <div
                  key={rep.reportId}
                  className="p-3.5 rounded-2xl bg-black/40 border border-white/10 space-y-2.5 hover:border-white/20 transition-all"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-md bg-rose-500/20 text-rose-300 border border-rose-500/30 text-[10px] font-black">
                          {rep.reason}
                        </span>
                        <span className="text-xs font-bold text-white">
                          {rep.targetType} #{rep.targetId} {rep.targetTitle ? `— ${rep.targetTitle}` : ''}
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-300 mt-1">
                        {rep.details}
                      </p>
                      <span className="text-[10px] text-white/40 block mt-0.5">
                        Reported by: @{rep.reportedBy} • {new Date(rep.createdAt).toLocaleString()}
                      </span>
                    </div>

                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-black ${
                      rep.status === 'OPEN' ? 'bg-amber-500/20 text-amber-300 border border-amber-500/30' : 'bg-emerald-500/20 text-emerald-300'
                    }`}>
                      {rep.status}
                    </span>
                  </div>

                  {rep.status === 'OPEN' && (
                    <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-white/10">
                      <button
                        onClick={() => handleModerationAction(rep.reportId, 'WARNING')}
                        className="px-2.5 py-1 rounded-xl bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 text-[11px] font-bold cursor-pointer"
                      >
                        ⚠️ Issue Warning
                      </button>
                      <button
                        onClick={() => handleModerationAction(rep.reportId, 'DEMONETIZED')}
                        className="px-2.5 py-1 rounded-xl bg-pink-500/20 hover:bg-pink-500/30 text-pink-300 border border-pink-500/30 text-[11px] font-bold cursor-pointer"
                      >
                        💸 Demonetize
                      </button>
                      <button
                        onClick={() => handleModerationAction(rep.reportId, 'TAKEDOWN')}
                        className="px-2.5 py-1 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 text-[11px] font-bold cursor-pointer"
                      >
                        🚫 Take Down
                      </button>
                      <button
                        onClick={() => handleModerationAction(rep.reportId, 'DISMISSED')}
                        className="px-2.5 py-1 rounded-xl bg-white/10 hover:bg-white/15 text-white/70 hover:text-white text-[11px] font-bold cursor-pointer"
                      >
                        Dismiss
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* COPYRIGHT DISPUTES & FAIR-USE WORKFLOW */}
      {activeTab === 'music_disputes' && (
        <div className="p-4 rounded-3xl bg-[#140b24] border border-white/10 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-black text-white flex items-center gap-2">
                <Scale className="w-4 h-4 text-purple-400" />
                <span>Copyright Disputes & Fair-Use Desk (Section 52)</span>
              </h2>
              <p className="text-[11px] text-white/50">
                Review automated audio claims, counter-notices, and certify transformative remixes.
              </p>
            </div>
            <button
              onClick={loadAll}
              className="p-2 rounded-xl bg-white/5 hover:bg-white/10 text-white/70 hover:text-white border border-white/10 transition-all cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
            </button>
          </div>

          {disputes.length === 0 ? (
            <div className="p-8 text-center rounded-2xl bg-black/40 border border-white/10 text-white/50 text-xs">
              ⚖️ No active copyright disputes. All music usage is licensed or verified under Fair Use!
            </div>
          ) : (
            <div className="space-y-3">
              {disputes.map((disp) => (
                <div
                  key={disp.disputeId}
                  className="p-3.5 rounded-2xl bg-black/40 border border-white/10 space-y-2.5 hover:border-white/20 transition-all"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black text-white">
                          Video #{disp.videoId}: {disp.videoTitle}
                        </span>
                        <span className="text-[10px] text-white/40 font-mono">
                          ({disp.disputeId})
                        </span>
                      </div>
                      <p className="text-[11px] text-pink-300 font-semibold mt-0.5">
                        Claimed by: {disp.claimant} ({disp.claimantEmail})
                      </p>
                      <p className="text-[10px] text-zinc-400">
                        Reason: {disp.reason}
                      </p>
                    </div>

                    <span className={`px-2 py-0.5 rounded-md text-[10px] font-black ${
                      disp.status === 'RESOLVED_FAIR_USE'
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                        : disp.status === 'UPHELD'
                        ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                        : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                    }`}>
                      {disp.status}
                    </span>
                  </div>

                  {disp.counterNoticeText && (
                    <div className="p-2.5 rounded-xl bg-purple-950/40 border border-purple-500/30 text-[11px] text-purple-200">
                      <span className="font-bold text-white block mb-0.5">Creator Counter-Notice Statement:</span>
                      <span>"{disp.counterNoticeText}"</span>
                    </div>
                  )}

                  {disp.adminNotes && (
                    <div className="p-2 rounded-xl bg-white/5 text-[10px] text-zinc-300">
                      <strong className="text-white">Admin Resolution:</strong> {disp.adminNotes}
                    </div>
                  )}

                  {disp.status === 'PENDING_REVIEW' && (
                    <div className="flex items-center gap-2 pt-2 border-t border-white/10">
                      <button
                        onClick={() => handleResolveDispute(disp.disputeId, 'RESOLVED_FAIR_USE')}
                        className="px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/30 text-[11px] font-bold flex items-center gap-1 cursor-pointer"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Approve Section 52 Fair-Use (Clean Money)</span>
                      </button>
                      <button
                        onClick={() => handleResolveDispute(disp.disputeId, 'UPHELD')}
                        className="px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 text-[11px] font-bold cursor-pointer"
                      >
                        Uphold Label Claim (50% Split)
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 3. WITHDRAWALS APPROVAL & REJECTION */}
      {activeTab === 'withdrawals' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-black text-white/80 uppercase tracking-wider">
              Creator Withdrawal Payout Requests
            </h3>
            <span className="text-[10px] text-white/40">UPI & Bank Transfer Validation</span>
          </div>

          {filteredWithdrawals.length === 0 ? (
            <div className="p-8 text-center rounded-2xl bg-white/5 border border-white/10 text-white/50 text-xs">
              No withdrawal requests match current filter.
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredWithdrawals.map((w) => (
                <div
                  key={w.withdrawalId}
                  className="p-3.5 rounded-2xl bg-[#140b24] border border-white/10 hover:border-purple-500/30 transition-all space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black text-white">
                          @{w.creatorHandle} ({w.creatorName})
                        </span>
                        <span
                          className={`px-2 py-0.5 rounded text-[10px] font-black ${
                            w.status === 'PAID'
                              ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                              : w.status === 'REJECTED'
                              ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                              : 'bg-amber-500/20 text-amber-300 border border-amber-500/30'
                          }`}
                        >
                          {w.status}
                        </span>
                      </div>
                      <div className="text-[11px] text-white/60 mt-0.5">
                        Payout via <span className="font-bold text-white">{w.method}</span> • To:{' '}
                        <span className="font-mono text-pink-300 font-bold">{w.payTo}</span>
                      </div>
                      {w.bankDetails && (
                        <div className="text-[10px] text-white/40">
                          A/C: {w.bankDetails.accountHolderName} | IFSC: {w.bankDetails.ifscCode}
                        </div>
                      )}
                      <span className="text-[10px] text-white/40 block mt-0.5">
                        Requested: {new Date(w.createdAt).toLocaleString()}
                      </span>
                    </div>

                    <div className="text-right shrink-0">
                      <div className="text-base font-black text-emerald-400">
                        ₹{w.amountInr.toFixed(2)}
                      </div>
                      <div className="text-[10px] font-bold text-amber-300">
                        {w.coins.toLocaleString()} Coins
                      </div>
                    </div>
                  </div>

                  {/* Actions for PENDING / PROCESSING */}
                  {(w.status === 'PENDING' || w.status === 'PROCESSING') && (
                    <div className="flex items-center justify-end gap-2 pt-2 border-t border-white/5">
                      <button
                        onClick={() => handleRejectWithdrawal(w.withdrawalId)}
                        className="px-3 py-1.5 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30 text-xs font-bold transition-all cursor-pointer"
                      >
                        Reject & Refund
                      </button>
                      <button
                        onClick={() => handleApproveWithdrawal(w.withdrawalId)}
                        className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:brightness-110 text-white text-xs font-black shadow-md transition-all cursor-pointer flex items-center gap-1"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Approve & Disburse (Mark PAID)</span>
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 4. ANTI-FRAUD INCIDENTS & REVERSALS */}
      {activeTab === 'fraud' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-black text-white/80 uppercase tracking-wider">
              Anti-Fraud Detection & Reversals
            </h3>
            <span className="text-[10px] text-rose-400 font-semibold">Bot / Spam / Burst Prevention</span>
          </div>

          {fraudEvents.length === 0 ? (
            <div className="p-8 text-center rounded-2xl bg-white/5 border border-white/10 text-white/50 text-xs">
              No fraudulent incidents flagged. Anti-fraud heuristics active on all views, likes, comments, and shares.
            </div>
          ) : (
            <div className="space-y-2.5">
              {fraudEvents.map((f) => (
                <div
                  key={f.eventId}
                  className="p-3.5 rounded-2xl bg-[#15091a] border border-rose-500/30 hover:border-rose-500/50 transition-all space-y-2"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-black text-white">
                          @{f.creatorHandle} (Activity: {f.activityType})
                        </span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-black bg-rose-500/20 text-rose-300 border border-rose-500/30">
                          {f.severity} SEVERITY
                        </span>
                        <span className="px-2 py-0.5 rounded text-[10px] font-black bg-amber-500/20 text-amber-300">
                          {f.status}
                        </span>
                      </div>
                      <p className="text-xs text-rose-200 mt-1 font-medium">{f.reason}</p>
                      <span className="text-[10px] text-white/40 block mt-0.5">
                        Logged: {new Date(f.createdAt).toLocaleString()}
                      </span>
                    </div>

                    {f.status === 'PENDING_REVIEW' && (
                      <button
                        onClick={() => handleReverseFraud(f.eventId)}
                        className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white text-xs font-black shadow-lg transition-all cursor-pointer shrink-0 flex items-center gap-1"
                      >
                        <RotateCcw className="w-3.5 h-3.5" />
                        <span>Reverse Fraud</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* 5. CREATOR ACCOUNTS & MANUAL ADJUSTMENT */}
      {activeTab === 'creators' && (
        <div className="space-y-3">
          {/* Manual Adjustment Card */}
          <form onSubmit={handleManualAdjustmentSubmit} className="p-3.5 rounded-2xl bg-[#140b24] border border-white/10 space-y-2.5">
            <h4 className="text-xs font-black text-purple-300 uppercase tracking-wider flex items-center gap-1.5">
              <SlidersHorizontal className="w-3.5 h-3.5 text-pink-400" />
              <span>Manual Wallet Balance Adjustment (Creates Immutable Audit Log)</span>
            </h4>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-xs">
              <div>
                <label className="text-[10px] text-white/60 block mb-1">Select Creator</label>
                <select
                  value={selectedCreatorId}
                  onChange={(e) => setSelectedCreatorId(e.target.value)}
                  className="w-full bg-black/40 border border-white/20 rounded-xl p-2 text-white text-xs"
                >
                  {creators.map((c) => (
                    <option key={c.creatorId} value={c.creatorId}>
                      @{c.creatorHandle} ({c.creatorName})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-[10px] text-white/60 block mb-1">Coins Delta (+ or -)</label>
                <input
                  type="number"
                  value={adjustCoins}
                  onChange={(e) => setAdjustCoins(Number(e.target.value))}
                  className="w-full bg-black/40 border border-white/20 rounded-xl p-2 text-amber-300 font-bold text-xs"
                  placeholder="+500 or -200"
                />
              </div>

              <div>
                <label className="text-[10px] text-white/60 block mb-1">Reason for Audit Log</label>
                <input
                  type="text"
                  value={adjustReason}
                  onChange={(e) => setAdjustReason(e.target.value)}
                  className="w-full bg-black/40 border border-white/20 rounded-xl p-2 text-white text-xs"
                  placeholder="e.g. Creator promotional grant"
                />
              </div>
            </div>

            <button
              type="submit"
              className="py-2 px-4 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs shadow-md transition-all cursor-pointer"
            >
              Apply Adjustment
            </button>
          </form>

          {/* Creators List */}
          <div className="space-y-2">
            {filteredCreators.map((c) => (
              <div
                key={c.creatorId}
                className="p-3.5 rounded-2xl bg-[#140b24] border border-white/10 hover:border-purple-500/30 transition-all flex items-center justify-between gap-3"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-black text-white">
                      @{c.creatorHandle} ({c.creatorName})
                    </span>
                    {c.earningsSuspended ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-black bg-rose-500/20 text-rose-300 border border-rose-500/30">
                        SUSPENDED
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded text-[10px] font-black bg-emerald-500/20 text-emerald-300">
                        ACTIVE
                      </span>
                    )}
                  </div>

                  <div className="text-[11px] text-white/60 mt-1 flex items-center gap-3">
                    <span>Available: <strong className="text-amber-300">{c.availableCoins.toLocaleString()}c</strong> (₹{c.availableInr.toFixed(2)})</span>
                    <span>Pending: <strong className="text-purple-300">{c.pendingCoins.toLocaleString()}c</strong></span>
                    <span>Lifetime: <strong className="text-white">{c.lifetimeCoins.toLocaleString()}c</strong></span>
                  </div>
                </div>

                <button
                  onClick={() => handleToggleSuspend(c.creatorId, c.earningsSuspended)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    c.earningsSuspended
                      ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                      : 'bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/30'
                  }`}
                >
                  {c.earningsSuspended ? 'Resume Earnings' : 'Suspend Earnings'}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. AUDIT LOGS */}
      {activeTab === 'audit' && (
        <div className="space-y-2">
          <div className="flex items-center justify-between px-1">
            <h3 className="text-xs font-black text-white/80 uppercase tracking-wider">
              Immutable Admin Action Audit Trail
            </h3>
            <span className="text-[10px] text-white/40">Tamper-evident logs</span>
          </div>

          {auditLogs.length === 0 ? (
            <div className="p-8 text-center rounded-2xl bg-white/5 border border-white/10 text-white/50 text-xs">
              No audit logs recorded yet.
            </div>
          ) : (
            <div className="space-y-2">
              {auditLogs.map((log) => (
                <div
                  key={log.actionId}
                  className="p-3 rounded-2xl bg-[#140b24] border border-white/10 text-xs space-y-1"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-extrabold text-pink-300 font-mono">
                      {log.actionType}
                    </span>
                    <span className="text-[10px] text-white/40">
                      {new Date(log.timestamp).toLocaleString()}
                    </span>
                  </div>
                  <p className="text-white/80">{log.details}</p>
                  <div className="text-[10px] text-white/40">
                    Admin: <strong className="text-white/70">{log.adminUser}</strong> • Target: {log.targetId}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* GOOGLE PLAY CONSOLE RELEASE MANAGER */}
      {activeTab === 'play_console' && (
        <GooglePlayConsolePanel onToast={onToast} />
      )}
    </div>
  );
};
