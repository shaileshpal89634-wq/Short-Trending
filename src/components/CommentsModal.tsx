import React, { useState } from 'react';
import { X, Send, Heart, MessageSquare } from 'lucide-react';
import { CommentItem, UserProfile } from '../types';

interface CommentsModalProps {
  isOpen: boolean;
  onClose: () => void;
  postId: string | number | null;
  comments: CommentItem[];
  user: UserProfile;
  onAddComment: (postId: string | number, text: string) => void;
  onLikeComment: (commentId: string) => void;
}

export const CommentsModal: React.FC<CommentsModalProps> = ({
  isOpen,
  onClose,
  postId,
  comments,
  user,
  onAddComment,
  onLikeComment,
}) => {
  const [inputText, setInputText] = useState('');

  if (!isOpen || postId === null) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;
    onAddComment(postId, inputText.trim());
    setInputText('');
  };

  const handleQuickEmoji = (emoji: string) => {
    setInputText((prev) => prev + emoji);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-end justify-center animate-in fade-in duration-200">
      <div className="w-full max-w-lg bg-[#120822] border-t border-purple-900/60 rounded-t-3xl max-h-[78vh] flex flex-col shadow-2xl overflow-hidden animate-in slide-in-from-bottom duration-300">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-purple-900/40 bg-[#160b29]">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-[#ff167f]" />
            <h3 className="font-bold text-white text-sm sm:text-base">
              Comments ({comments.length})
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-purple-950/80 hover:bg-purple-900 text-zinc-300 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Comments List */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3.5 divide-y divide-purple-900/20">
          {comments.length === 0 ? (
            <div className="py-12 text-center text-zinc-400 text-sm">
              <p>No comments yet. Be the first to comment! 💬</p>
            </div>
          ) : (
            comments.map((c) => (
              <div key={c.id} className="pt-3 first:pt-0 flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#ff167f] to-[#7a35ff] p-[1.5px] shrink-0">
                    <img
                      src={c.avatar || `https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=80&auto=format&fit=crop&q=80`}
                      alt={c.user}
                      className="w-full h-full rounded-full object-cover"
                    />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-zinc-200">@{c.user}</span>
                      <span className="text-[10px] text-zinc-500">{c.time}</span>
                    </div>
                    <p className="text-xs sm:text-sm text-zinc-100 mt-0.5 leading-snug">{c.text}</p>
                  </div>
                </div>

                {/* Like comment */}
                <button
                  onClick={() => onLikeComment(c.id)}
                  className="flex flex-col items-center gap-0.5 text-zinc-400 hover:text-[#ff167f] transition-colors p-1"
                >
                  <Heart
                    className={`w-3.5 h-3.5 ${
                      c.isLiked ? 'fill-[#ff167f] text-[#ff167f]' : ''
                    }`}
                  />
                  <span className="text-[9px]">{c.likes || 0}</span>
                </button>
              </div>
            ))
          )}
        </div>

        {/* Quick Emoji Bar */}
        <div className="px-4 py-1.5 bg-[#170e2b] border-t border-purple-900/30 flex items-center justify-between text-lg">
          {['❤️', '🔥', '👏', '😂', '🙌', '💯', '👑', '✨'].map((emoji) => (
            <button
              key={emoji}
              type="button"
              onClick={() => handleQuickEmoji(emoji)}
              className="hover:scale-125 active:scale-95 transition-transform"
            >
              {emoji}
            </button>
          ))}
        </div>

        {/* Input Bar */}
        <form onSubmit={handleSubmit} className="p-3 bg-[#11071f] border-t border-purple-900/40 flex items-center gap-2">
          <div className="w-8 h-8 rounded-full overflow-hidden shrink-0 border border-purple-500/40">
            {user.avatarUrl ? (
              <img src={user.avatarUrl} alt={user.name} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full bg-[#ff167f] flex items-center justify-center text-white text-xs font-bold">
                {user.name.charAt(0)}
              </div>
            )}
          </div>
          <input
            type="text"
            value={inputText}
            onChange={(e) => setInputText(e.target.value)}
            placeholder="Add a comment as @trending..."
            className="flex-1 bg-[#1a0f30] border border-purple-800/40 rounded-full px-4 py-2 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#ff167f]"
          />
          <button
            type="submit"
            disabled={!inputText.trim()}
            className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#ff167f] to-[#7a35ff] disabled:opacity-40 disabled:cursor-not-allowed text-white flex items-center justify-center shadow-lg transition-transform active:scale-95"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
