import React, { useState } from 'react';
import {
  X,
  Star,
  Trash2,
  Mail,
  Reply,
  ExternalLink,
  Tag,
  Clock,
  User,
  ShieldCheck,
} from 'lucide-react';
import { GmailMessageDetail } from '../services/gmailApi';
import { GmailConfirmModal } from './GmailConfirmModal';

interface GmailEmailDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  message: GmailMessageDetail | null;
  onReply: (message: GmailMessageDetail) => void;
  onToggleStar: (messageId: string, currentStarred: boolean) => Promise<void>;
  onToggleRead: (messageId: string, currentRead: boolean) => Promise<void>;
  onTrashMessage: (messageId: string) => Promise<void>;
  onToast: (msg: string, type?: 'success' | 'error' | 'info' | 'coin') => void;
}

export const GmailEmailDetailModal: React.FC<GmailEmailDetailModalProps> = ({
  isOpen,
  onClose,
  message,
  onReply,
  onToggleStar,
  onToggleRead,
  onTrashMessage,
  onToast,
}) => {
  const [showTrashConfirm, setShowTrashConfirm] = useState(false);
  const [isProcessingTrash, setIsProcessingTrash] = useState(false);
  const [isStarring, setIsStarring] = useState(false);

  if (!isOpen || !message) return null;

  const handleStarClick = async () => {
    try {
      setIsStarring(true);
      await onToggleStar(message.id, message.isStarred);
      onToast(message.isStarred ? 'Removed star' : 'Starred email ⭐', 'info');
    } catch (err: any) {
      onToast(err.message || 'Could not update star', 'error');
    } finally {
      setIsStarring(false);
    }
  };

  const handleTrashConfirm = async () => {
    try {
      setIsProcessingTrash(true);
      await onTrashMessage(message.id);
      setShowTrashConfirm(false);
      onClose();
      onToast('Email moved to trash 🗑️', 'info');
    } catch (err: any) {
      onToast(err.message || 'Could not move email to trash', 'error');
    } finally {
      setIsProcessingTrash(false);
    }
  };

  const getTagColor = (tag?: GmailMessageDetail['creatorTag']) => {
    switch (tag) {
      case 'Brand Deal':
        return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
      case 'Collab':
        return 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30';
      case 'Music License':
        return 'bg-purple-500/20 text-purple-300 border-purple-500/30';
      case 'Fan Mail':
        return 'bg-[#ff167f]/20 text-[#ff167f] border-[#ff167f]/30';
      default:
        return 'bg-zinc-800 text-zinc-300 border-zinc-700';
    }
  };

  return (
    <>
      <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-150">
        <div className="w-full max-w-lg bg-[#120822] border border-purple-900/70 rounded-3xl flex flex-col max-h-[90vh] shadow-2xl overflow-hidden">
          {/* Top Bar Action Controls */}
          <div className="p-3.5 bg-[#170d2c] border-b border-purple-900/40 flex items-center justify-between">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={handleStarClick}
                disabled={isStarring}
                className={`p-2 rounded-xl border transition-colors ${
                  message.isStarred
                    ? 'bg-amber-500/20 border-amber-500/40 text-amber-400'
                    : 'bg-purple-950/70 border-purple-800/40 text-zinc-400 hover:text-white'
                }`}
                title={message.isStarred ? 'Unstar' : 'Star'}
              >
                <Star
                  className={`w-4 h-4 ${
                    message.isStarred ? 'fill-amber-400 text-amber-400' : ''
                  }`}
                />
              </button>

              <button
                type="button"
                onClick={() => {
                  onToggleRead(message.id, true);
                  onToast('Marked as unread', 'info');
                  onClose();
                }}
                className="p-2 rounded-xl bg-purple-950/70 hover:bg-purple-900 border border-purple-800/40 text-zinc-300 hover:text-white transition-colors"
                title="Mark as unread"
              >
                <Mail className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setShowTrashConfirm(true)}
                className="p-2 rounded-xl bg-rose-950/40 hover:bg-rose-900/60 border border-rose-800/40 text-rose-300 hover:text-rose-200 transition-colors"
                title="Move to Trash"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onReply(message);
                }}
                className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white text-xs font-bold shadow-md hover:brightness-110 flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <Reply className="w-3.5 h-3.5" />
                <span>Reply</span>
              </button>

              <button
                type="button"
                onClick={onClose}
                className="w-8 h-8 rounded-full bg-purple-950/80 text-zinc-400 hover:text-white flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Email Content Container */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {/* Subject & Category Tag */}
            <div>
              <div className="flex items-start justify-between gap-2">
                <h2 className="text-base sm:text-lg font-bold text-white leading-snug">
                  {message.subject}
                </h2>
                {message.creatorTag && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${getTagColor(
                      message.creatorTag
                    )}`}
                  >
                    {message.creatorTag}
                  </span>
                )}
              </div>
            </div>

            {/* Sender / Recipient Card */}
            <div className="p-3 rounded-2xl bg-[#180e2f] border border-purple-900/40 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#7a35ff] to-[#ff167f] flex items-center justify-center text-white font-bold text-sm shadow-md shrink-0">
                  {message.fromName.charAt(0).toUpperCase()}
                </div>
                <div className="truncate">
                  <div className="flex items-center gap-1.5">
                    <h4 className="text-xs sm:text-sm font-bold text-white truncate">
                      {message.fromName}
                    </h4>
                  </div>
                  <p className="text-[11px] text-purple-300 truncate">
                    {message.fromEmail}
                  </p>
                </div>
              </div>

              <div className="text-right shrink-0">
                <span className="text-[10px] text-zinc-400 block">{message.date}</span>
                {message.to && (
                  <span className="text-[9px] text-zinc-500 block truncate max-w-[120px]">
                    To: {message.to.split('<')[0]}
                  </span>
                )}
              </div>
            </div>

            {/* Email Body */}
            <div className="p-4 rounded-2xl bg-[#0e071a] border border-purple-900/30 text-xs sm:text-sm text-zinc-200 leading-relaxed whitespace-pre-wrap font-sans break-words select-text">
              {message.bodyText ? (
                message.bodyText
              ) : message.bodyHtml ? (
                <div
                  className="prose prose-invert max-w-none text-xs"
                  dangerouslySetInnerHTML={{ __html: message.bodyHtml }}
                />
              ) : (
                <p className="text-zinc-500 italic">No content in message body.</p>
              )}
            </div>
          </div>

          {/* Bottom Action Footer */}
          <div className="p-3 bg-[#170d2c] border-t border-purple-900/40 flex items-center justify-between">
            <span className="text-[10px] text-purple-300 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              Synced via official Gmail API
            </span>

            <button
              type="button"
              onClick={() => {
                onClose();
                onReply(message);
              }}
              className="py-2 px-4 rounded-xl bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white text-xs font-bold shadow-md hover:brightness-110 flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Reply className="w-3.5 h-3.5" /> Reply to {message.fromName}
            </button>
          </div>
        </div>
      </div>

      {/* Confirmation Modal before Trashing */}
      <GmailConfirmModal
        isOpen={showTrashConfirm}
        type="trash"
        title="Move email to trash?"
        description="Are you sure you want to move this email to the Gmail trash?"
        details={[
          { label: 'Subject', value: message.subject },
          { label: 'From', value: message.from },
        ]}
        confirmText="Move to Trash"
        isProcessing={isProcessingTrash}
        onConfirm={handleTrashConfirm}
        onCancel={() => setShowTrashConfirm(false)}
      />
    </>
  );
};
