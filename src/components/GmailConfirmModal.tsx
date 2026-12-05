import React from 'react';
import { AlertTriangle, Send, Trash2, X } from 'lucide-react';

interface GmailConfirmModalProps {
  isOpen: boolean;
  type: 'send' | 'trash' | 'delete';
  title: string;
  description: string;
  details?: { label: string; value: string }[];
  confirmText?: string;
  cancelText?: string;
  isProcessing?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export const GmailConfirmModal: React.FC<GmailConfirmModalProps> = ({
  isOpen,
  type,
  title,
  description,
  details = [],
  confirmText,
  cancelText = 'Cancel',
  isProcessing = false,
  onConfirm,
  onCancel,
}) => {
  if (!isOpen) return null;

  const isSend = type === 'send';
  const defaultConfirmText = isSend ? 'Confirm & Send' : type === 'trash' ? 'Move to Trash' : 'Delete Permanently';

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-150">
      <div className="w-full max-w-sm bg-[#140b25] border border-purple-900/70 rounded-3xl p-5 space-y-4 shadow-2xl relative">
        <button
          onClick={onCancel}
          disabled={isProcessing}
          className="absolute top-4 right-4 w-7 h-7 rounded-full bg-purple-950/80 text-zinc-400 hover:text-white flex items-center justify-center transition-colors"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Header Icon */}
        <div className="flex items-center gap-3">
          <div
            className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
              isSend
                ? 'bg-gradient-to-tr from-[#ff167f] to-[#7a35ff] text-white shadow-[0_0_15px_rgba(255,22,127,0.4)]'
                : 'bg-rose-500/20 border border-rose-500/40 text-rose-400'
            }`}
          >
            {isSend ? <Send className="w-5 h-5" /> : <Trash2 className="w-5 h-5" />}
          </div>
          <div>
            <h3 className="text-sm font-bold text-white leading-snug">{title}</h3>
            <p className="text-[11px] text-purple-300">{description}</p>
          </div>
        </div>

        {/* Summary Details */}
        {details.length > 0 && (
          <div className="p-3 rounded-xl bg-[#0e071a] border border-purple-900/40 space-y-1.5 text-xs">
            {details.map((d, idx) => (
              <div key={idx} className="flex justify-between gap-2">
                <span className="text-zinc-400 shrink-0">{d.label}:</span>
                <span className="font-medium text-white truncate text-right">{d.value}</span>
              </div>
            ))}
          </div>
        )}

        {/* Warning notice */}
        <div className="flex items-start gap-2 p-2.5 rounded-xl bg-purple-950/40 border border-purple-800/30 text-[11px] text-purple-200">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0 mt-0.5" />
          <span>
            {isSend
              ? 'This email will be dispatched directly through your verified Gmail account.'
              : 'This action affects messages in your Google account.'}
          </span>
        </div>

        {/* Actions */}
        <div className="flex gap-2 pt-1">
          <button
            type="button"
            onClick={onCancel}
            disabled={isProcessing}
            className="flex-1 py-2.5 rounded-xl bg-[#22133e] hover:bg-[#2d1a52] text-zinc-300 text-xs font-semibold transition-colors disabled:opacity-50 cursor-pointer"
          >
            {cancelText}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isProcessing}
            className={`flex-1 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md active:scale-95 cursor-pointer disabled:opacity-50 flex items-center justify-center gap-1.5 ${
              isSend
                ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] hover:brightness-110 text-white shadow-[0_0_15px_rgba(255,22,127,0.3)]'
                : 'bg-rose-600 hover:bg-rose-500 text-white'
            }`}
          >
            {isProcessing ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              confirmText || defaultConfirmText
            )}
          </button>
        </div>
      </div>
    </div>
  );
};
