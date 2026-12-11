import React, { useState } from 'react';
import { X, Flag, ShieldBan, ShieldCheck, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { PostItem } from '../types';

interface ReportBlockModalProps {
  isOpen: boolean;
  post: PostItem | null;
  currentUsername: string;
  isBlocked: boolean;
  onClose: () => void;
  onSubmitReport: (payload: {
    post: PostItem;
    reason: string;
    details: string;
    hidePost: boolean;
  }) => Promise<void> | void;
  onBlockUser: (username: string) => Promise<void> | void;
  onUnblockUser: (username: string) => Promise<void> | void;
}

const REPORT_REASONS = [
  { id: 'Spam or misleading', label: 'Spam, Scam or Misleading (स्पैम या भ्रामक)' },
  { id: 'Harassment or bullying', label: 'Harassment or Bullying (उत्पीड़न या धमकी)' },
  { id: 'Hate speech or discrimination', label: 'Hate Speech or Abuse (नफ़रत या गाली-गलौज)' },
  { id: 'Nudity or sexual content', label: 'Nudity or Adult Content (अश्लील सामग्री)' },
  { id: 'Violence or dangerous acts', label: 'Violence or Dangerous Acts (हिंसा या खतरनाक स्टंट)' },
  { id: 'Child safety concern', label: 'Child Safety Concern (बाल सुरक्षा चिंता)' },
  { id: 'Copyright infringement', label: 'Copyright / Audio Rights Issue (कॉपीराइट उल्लंघन)' },
];

export const ReportBlockModal: React.FC<ReportBlockModalProps> = ({
  isOpen,
  post,
  currentUsername,
  isBlocked,
  onClose,
  onSubmitReport,
  onBlockUser,
  onUnblockUser,
}) => {
  const [selectedReason, setSelectedReason] = useState(REPORT_REASONS[0].id);
  const [details, setDetails] = useState('');
  const [hideAfterReport, setHideAfterReport] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (!isOpen || !post) return null;

  const isOwnPost = post.user.toLowerCase() === currentUsername.toLowerCase();

  const handleReportSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await onSubmitReport({
        post,
        reason: selectedReason,
        details: details.trim(),
        hidePost: hideAfterReport,
      });
      setSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  };

  const handleBlockToggle = async () => {
    setSubmitting(true);
    try {
      if (isBlocked) {
        await onUnblockUser(post.user);
      } else {
        await onBlockUser(post.user);
      }
      onClose();
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetAndClose = () => {
    setSubmitted(false);
    setDetails('');
    setSelectedReason(REPORT_REASONS[0].id);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[70] bg-black/80 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-150"
      onClick={handleResetAndClose}
    >
      <div
        className="w-full max-w-md bg-[#120722] border border-purple-800/50 rounded-t-3xl sm:rounded-3xl shadow-2xl overflow-hidden text-white max-h-[90dvh] flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-5 py-4 border-b border-purple-900/50 flex items-center justify-between bg-[#190b2e]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-rose-500/20 border border-rose-500/40 flex items-center justify-center">
              <Flag className="w-4 h-4 text-rose-400" />
            </div>
            <div>
              <h3 className="text-sm font-black text-white">Safety, Report &amp; Block</h3>
              <p className="text-[11px] text-zinc-400">@{post.user} • Short Trending Moderation</p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleResetAndClose}
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-zinc-300 cursor-pointer"
            aria-label="Close Safety Modal"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-5 space-y-4 overflow-y-auto">
          {submitted ? (
            <div className="py-6 text-center space-y-3">
              <div className="w-14 h-14 mx-auto rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8 text-emerald-400" />
              </div>
              <h4 className="text-base font-black text-white">Report Submitted</h4>
              <p className="text-xs text-zinc-300 leading-relaxed max-w-xs mx-auto">
                Thank you for helping keep Short Trending safe. Our moderation team reviews all flagged videos within 24 hours.
              </p>
              {!isOwnPost && !isBlocked && (
                <button
                  type="button"
                  onClick={handleBlockToggle}
                  className="w-full py-2.5 rounded-xl bg-rose-600/25 hover:bg-rose-600/40 border border-rose-500/50 text-rose-200 text-xs font-bold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShieldBan className="w-4 h-4" />
                  <span>Also Block @{post.user}</span>
                </button>
              )}
              <button
                type="button"
                onClick={handleResetAndClose}
                className="w-full py-2.5 rounded-xl bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white text-xs font-bold cursor-pointer"
              >
                Done
              </button>
            </div>
          ) : (
            <>
              {/* Quick Block User Action */}
              {!isOwnPost && (
                <div className="p-3.5 rounded-2xl bg-[#1c0c33] border border-rose-500/30 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white flex items-center gap-1.5">
                      <ShieldBan className="w-4 h-4 text-rose-400 shrink-0" />
                      <span>{isBlocked ? `Unblock @${post.user}` : `Block @${post.user}`}</span>
                    </p>
                    <p className="text-[11px] text-zinc-400 mt-0.5">
                      {isBlocked
                        ? 'Allow videos and comments from this creator again.'
                        : 'Hide all videos, reels, and comments from this creator immediately.'}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleBlockToggle}
                    className={`px-3 py-2 rounded-xl text-xs font-black shrink-0 cursor-pointer transition-all ${
                      isBlocked
                        ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40'
                        : 'bg-rose-600 hover:bg-rose-500 text-white shadow-md'
                    }`}
                  >
                    {isBlocked ? 'Unblock' : 'Block User'}
                  </button>
                </div>
              )}

              {/* Report Video Form */}
              <form onSubmit={handleReportSubmit} className="space-y-3">
                <div className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
                  <AlertTriangle className="w-4 h-4" />
                  <span>Report Video or Creator (वीडियो की शिकायत करें)</span>
                </div>

                <div className="space-y-1.5">
                  {REPORT_REASONS.map((r) => (
                    <label
                      key={r.id}
                      className={`flex items-center gap-2.5 p-2.5 rounded-xl border text-xs cursor-pointer transition-all ${
                        selectedReason === r.id
                          ? 'bg-rose-500/15 border-rose-500/60 text-white font-bold'
                          : 'bg-[#1a0b30] border-purple-900/40 text-zinc-300 hover:border-purple-700/60'
                      }`}
                    >
                      <input
                        type="radio"
                        name="reportReason"
                        value={r.id}
                        checked={selectedReason === r.id}
                        onChange={() => setSelectedReason(r.id)}
                        className="accent-[#ff167f]"
                      />
                      <span>{r.label}</span>
                    </label>
                  ))}
                </div>

                <div>
                  <label className="text-[11px] text-zinc-400 block mb-1">
                    Additional Details (Optional)
                  </label>
                  <textarea
                    value={details}
                    onChange={(e) => setDetails(e.target.value)}
                    maxLength={400}
                    rows={2}
                    placeholder="Explain why this video or user violates community safety..."
                    className="w-full bg-[#1a0b30] border border-purple-800/50 rounded-xl p-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#ff167f] resize-none"
                  />
                </div>

                <label className="flex items-center gap-2 text-xs text-zinc-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={hideAfterReport}
                    onChange={(e) => setHideAfterReport(e.target.checked)}
                    className="w-4 h-4 accent-[#ff167f]"
                  />
                  <span>Hide this video from my feed immediately</span>
                </label>

                <div className="flex items-center gap-2 pt-1">
                  <button
                    type="button"
                    onClick={handleResetAndClose}
                    className="flex-1 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 text-xs font-bold text-zinc-200 cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submitting}
                    className="flex-1 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-[#ff167f] hover:brightness-110 text-white text-xs font-black shadow-lg flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    <span>{submitting ? 'Submitting...' : 'Submit Report'}</span>
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
