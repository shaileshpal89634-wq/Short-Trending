import React, { useState, useEffect } from 'react';
import { X, Send, Sparkles, FileText, ChevronDown, Check } from 'lucide-react';
import {
  CREATOR_EMAIL_TEMPLATES,
  CreatorEmailTemplate,
  SendEmailPayload,
} from '../services/gmailApi';
import { GmailConfirmModal } from './GmailConfirmModal';

interface GmailComposeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSend: (payload: SendEmailPayload) => Promise<void>;
  onSaveDraft?: (payload: SendEmailPayload) => Promise<void>;
  initialTo?: string;
  initialSubject?: string;
  initialBody?: string;
  inReplyTo?: string;
  references?: string;
  threadId?: string;
  userEmail?: string;
  onToast: (msg: string, type?: 'success' | 'error' | 'info' | 'coin') => void;
}

export const GmailComposeModal: React.FC<GmailComposeModalProps> = ({
  isOpen,
  onClose,
  onSend,
  onSaveDraft,
  initialTo = '',
  initialSubject = '',
  initialBody = '',
  inReplyTo,
  references,
  threadId,
  userEmail,
  onToast,
}) => {
  const [to, setTo] = useState(initialTo);
  const [subject, setSubject] = useState(initialSubject);
  const [body, setBody] = useState(initialBody);
  const [showTemplates, setShowTemplates] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSavingDraft, setIsSavingDraft] = useState(false);

  useEffect(() => {
    setTo(initialTo);
    setSubject(initialSubject);
    setBody(initialBody);
  }, [initialTo, initialSubject, initialBody, isOpen]);

  if (!isOpen) return null;

  const handleApplyTemplate = (tpl: CreatorEmailTemplate) => {
    setSubject(tpl.subject);
    setBody(tpl.body);
    setShowTemplates(false);
    onToast(`Applied template: "${tpl.title}" ✨`, 'info');
  };

  const handleInitiateSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!to.trim()) {
      onToast('Please provide a recipient email address', 'error');
      return;
    }
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(to.trim())) {
      onToast('Invalid recipient email format', 'error');
      return;
    }
    if (!subject.trim()) {
      onToast('Please enter a subject', 'error');
      return;
    }
    if (!body.trim()) {
      onToast('Email body cannot be empty', 'error');
      return;
    }

    // Open confirmation dialog before actual mutation
    setShowConfirm(true);
  };

  const handleConfirmSend = async () => {
    try {
      setIsSubmitting(true);
      await onSend({
        to: to.trim(),
        subject: subject.trim(),
        body: body.trim(),
        inReplyTo,
        references,
        threadId,
      });
      setShowConfirm(false);
      onClose();
    } catch (err: any) {
      console.error(err);
      onToast(err.message || 'Failed to send email', 'error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSaveAsDraft = async () => {
    if (!to.trim() && !subject.trim() && !body.trim()) {
      onToast('Nothing to save as draft', 'error');
      return;
    }
    if (!onSaveDraft) return;

    try {
      setIsSavingDraft(true);
      await onSaveDraft({
        to: to.trim(),
        subject: subject.trim(),
        body: body.trim(),
      });
      onToast('Draft saved to your Gmail account! 💾', 'success');
      onClose();
    } catch (err: any) {
      console.error(err);
      onToast(err.message || 'Failed to save draft', 'error');
    } finally {
      setIsSavingDraft(false);
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150">
        <div className="w-full max-w-lg bg-[#120822] border border-purple-900/70 rounded-3xl flex flex-col max-h-[90vh] shadow-2xl overflow-hidden">
          {/* Modal Header */}
          <div className="p-4 bg-[#180d2d] border-b border-purple-900/40 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#ff167f] to-[#7a35ff] flex items-center justify-center text-white text-sm shadow-md">
                ✉️
              </div>
              <div>
                <h3 className="text-sm font-bold text-white leading-tight">
                  {inReplyTo ? 'Reply to Email' : 'Compose Creator Email'}
                </h3>
                {userEmail && (
                  <p className="text-[10px] text-purple-300">From: {userEmail}</p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1.5">
              {/* Creator Templates button */}
              {!inReplyTo && (
                <button
                  type="button"
                  onClick={() => setShowTemplates(!showTemplates)}
                  className="px-2.5 py-1.5 rounded-lg bg-purple-950/80 hover:bg-purple-900 border border-purple-800/40 text-purple-200 text-xs font-semibold flex items-center gap-1 transition-colors"
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#ff167f]" />
                  <span>Templates</span>
                  <ChevronDown className="w-3 h-3" />
                </button>
              )}

              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-purple-950/80 text-zinc-400 hover:text-white flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Templates Drawer */}
          {showTemplates && (
            <div className="p-3 bg-[#1c0e35] border-b border-purple-900/50 space-y-2 animate-in slide-in-from-top-2 duration-150 max-h-48 overflow-y-auto">
              <div className="flex items-center justify-between text-[11px] font-bold text-purple-200 px-1">
                <span>Select a Creator Preset:</span>
                <button
                  onClick={() => setShowTemplates(false)}
                  className="text-purple-400 hover:text-white"
                >
                  Close
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {CREATOR_EMAIL_TEMPLATES.map((tpl) => (
                  <button
                    key={tpl.id}
                    type="button"
                    onClick={() => handleApplyTemplate(tpl)}
                    className="p-2 rounded-xl bg-[#120822] hover:bg-[#281347] border border-purple-900/40 hover:border-[#ff167f]/50 text-left transition-all group"
                  >
                    <div className="flex items-center gap-1.5">
                      <span className="text-sm">{tpl.icon}</span>
                      <span className="text-xs font-bold text-white group-hover:text-[#ff167f] transition-colors truncate">
                        {tpl.title}
                      </span>
                    </div>
                    <p className="text-[10px] text-zinc-400 line-clamp-1 mt-0.5">
                      {tpl.description}
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Form Body */}
          <form onSubmit={handleInitiateSend} className="flex-1 flex flex-col p-4 space-y-3 overflow-y-auto">
            {/* Recipient */}
            <div>
              <label className="text-[11px] text-zinc-300 font-semibold block mb-1">
                To (Recipient Email):
              </label>
              <input
                type="email"
                required
                value={to}
                onChange={(e) => setTo(e.target.value)}
                placeholder="partner@brand.com or creator@example.com"
                className="w-full bg-[#0d0718] border border-purple-800/50 rounded-xl px-3.5 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#ff167f]"
              />
            </div>

            {/* Subject */}
            <div>
              <label className="text-[11px] text-zinc-300 font-semibold block mb-1">
                Subject:
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g. Brand Sponsorship Collaboration Proposal"
                className="w-full bg-[#0d0718] border border-purple-800/50 rounded-xl px-3.5 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#ff167f]"
              />
            </div>

            {/* Body */}
            <div className="flex-1 flex flex-col min-h-[160px]">
              <label className="text-[11px] text-zinc-300 font-semibold block mb-1">
                Message Body:
              </label>
              <textarea
                required
                value={body}
                onChange={(e) => setBody(e.target.value)}
                placeholder="Write your email here..."
                rows={8}
                className="w-full flex-1 bg-[#0d0718] border border-purple-800/50 rounded-xl p-3.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#ff167f] resize-none leading-relaxed"
              />
            </div>

            {/* Footer Buttons */}
            <div className="pt-2 border-t border-purple-900/40 flex items-center justify-between gap-2">
              {onSaveDraft && !inReplyTo ? (
                <button
                  type="button"
                  onClick={handleSaveAsDraft}
                  disabled={isSavingDraft}
                  className="py-2.5 px-3 rounded-xl bg-[#22133e] hover:bg-[#2e1954] text-zinc-300 text-xs font-semibold flex items-center gap-1.5 transition-colors disabled:opacity-50"
                >
                  <FileText className="w-3.5 h-3.5 text-purple-300" />
                  <span>{isSavingDraft ? 'Saving...' : 'Save Draft'}</span>
                </button>
              ) : (
                <div />
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="py-2.5 px-4 rounded-xl bg-[#22133e] hover:bg-[#2d1a52] text-zinc-300 text-xs font-semibold transition-colors"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="py-2.5 px-5 rounded-xl bg-gradient-to-r from-[#ff167f] to-[#7a35ff] hover:brightness-110 text-white text-xs font-bold shadow-[0_0_15px_rgba(255,22,127,0.3)] active:scale-95 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Review & Send</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* Mandatory User Confirmation Dialog before sending */}
      <GmailConfirmModal
        isOpen={showConfirm}
        type="send"
        title="Send this email via Gmail?"
        description="Please verify the email details before sending."
        details={[
          { label: 'Recipient', value: to },
          { label: 'Subject', value: subject },
          { label: 'Sender', value: userEmail || 'Connected Google Account' },
        ]}
        confirmText="Yes, Send Now"
        isProcessing={isSubmitting}
        onConfirm={handleConfirmSend}
        onCancel={() => setShowConfirm(false)}
      />
    </>
  );
};
