import React, { useState } from 'react';
import {
  Bell,
  Heart,
  MessageCircle,
  UserPlus,
  Coins,
  Sparkles,
  CheckCheck,
  Send,
  ArrowLeft,
  Smile,
  Mic,
  Check,
  Flame,
  Radio,
  Mail,
} from 'lucide-react';
import { NotificationItem, UserProfile } from '../types';
import { CREATOR_CHATS, CreatorDM } from '../data/sampleVideos';
import { GmailInboxView } from './GmailInboxView';

interface InboxViewProps {
  notifications: NotificationItem[];
  user: UserProfile;
  initialTab?: 'chats' | 'gmail' | 'activity';
  onClearAll: () => void;
  onFollowBack: (notifId: string) => void;
  onToast: (msg: string, type?: 'success' | 'error' | 'info' | 'coin') => void;
}

export const InboxView: React.FC<InboxViewProps> = ({
  notifications,
  user,
  initialTab = 'chats',
  onClearAll,
  onFollowBack,
  onToast,
}) => {
  const [activeMainTab, setActiveMainTab] = useState<'chats' | 'gmail' | 'activity'>(initialTab);
  const [filter, setFilter] = useState<'all' | 'likes' | 'comments' | 'followers'>('all');
  const [creatorChats, setCreatorChats] = useState<CreatorDM[]>(CREATOR_CHATS);
  const [selectedChat, setSelectedChat] = useState<CreatorDM | null>(null);
  const [inputMessage, setInputMessage] = useState('');

  const filteredNotifs = notifications.filter((n) => {
    if (filter === 'likes') return n.type === 'like';
    if (filter === 'comments') return n.type === 'comment';
    if (filter === 'followers') return n.type === 'follow';
    return true;
  });

  const getIcon = (type: NotificationItem['type']) => {
    switch (type) {
      case 'like':
        return <Heart className="w-4 h-4 text-[#ff167f] fill-[#ff167f]" />;
      case 'comment':
        return <MessageCircle className="w-4 h-4 text-cyan-400" />;
      case 'follow':
        return <UserPlus className="w-4 h-4 text-purple-400" />;
      case 'reward':
      case 'system':
        return <Coins className="w-4 h-4 text-amber-400" />;
      default:
        return <Sparkles className="w-4 h-4 text-purple-400" />;
    }
  };

  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!selectedChat || !inputMessage.trim()) return;

    const userText = inputMessage.trim();
    const newMsg = {
      id: 'm_' + Date.now(),
      sender: 'user' as const,
      text: userText,
      time: 'Just now',
    };

    const updatedMessages = [...selectedChat.messages, newMsg];
    const updatedChat: CreatorDM = {
      ...selectedChat,
      messages: updatedMessages,
      lastMessage: userText,
      time: 'Just now',
    };

    setSelectedChat(updatedChat);
    setCreatorChats((prev) =>
      prev.map((c) => (c.id === selectedChat.id ? updatedChat : c))
    );
    setInputMessage('');

    // Automated Creator Instant Smart Reply
    setTimeout(() => {
      const replies = [
        `Shukriya dost! ❤️ Trending par aapka support dekh kar bohot khushi hui!`,
        `Wah! Agla content isi idea par banaunga 🔥 Stay tuned!`,
        `Bilkul bhai! Aapko naya reel kaisa laga? Emojis drop karo 🚀`,
        `Aise hi support karte raho bhaiya, agli video aur bhi dhamakedar hogi! 🎉`,
      ];
      const autoReplyText = replies[Math.floor(Math.random() * replies.length)];
      const autoMsg = {
        id: 'm_auto_' + Date.now(),
        sender: 'creator' as const,
        text: autoReplyText,
        time: 'Just now',
      };

      const withAutoReply: CreatorDM = {
        ...updatedChat,
        messages: [...updatedChat.messages, autoMsg],
        lastMessage: autoReplyText,
        time: 'Just now',
      };

      setSelectedChat((current) => (current?.id === selectedChat.id ? withAutoReply : current));
      setCreatorChats((prev) =>
        prev.map((c) => (c.id === selectedChat.id ? withAutoReply : c))
      );
      onToast(`New reply from @${selectedChat.creatorUser}! 💬`, 'info');
    }, 1200);
  };

  // IF USER IS IN A DIRECT CHAT ROOM
  if (selectedChat) {
    return (
      <div className="w-full max-w-lg mx-auto h-[80vh] flex flex-col bg-[#120822] rounded-3xl border border-purple-900/50 shadow-2xl overflow-hidden animate-in fade-in duration-200">
        {/* Chat Room Header */}
        <div className="p-3.5 bg-[#170c2d] border-b border-purple-900/40 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSelectedChat(null)}
              className="w-8 h-8 rounded-full bg-purple-950/80 hover:bg-purple-900 text-zinc-300 flex items-center justify-center transition-colors"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>

            <div className="relative">
              <img
                src={selectedChat.avatar}
                alt={selectedChat.creatorName}
                className="w-10 h-10 rounded-full object-cover border border-purple-500/50"
              />
              {selectedChat.isOnline && (
                <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-[#120822]" />
              )}
            </div>

            <div>
              <div className="flex items-center gap-1.5">
                <h3 className="text-xs sm:text-sm font-bold text-white leading-tight">
                  {selectedChat.creatorName}
                </h3>
                <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-[#ff167f]/20 text-[#ff167f] border border-[#ff167f]/30">
                  {selectedChat.category}
                </span>
              </div>
              <p className="text-[10px] text-purple-300">
                @{selectedChat.creatorUser} • {selectedChat.isOnline ? '🟢 Online' : 'Active 2h ago'}
              </p>
            </div>
          </div>

          <button
            onClick={() => onToast(`Calling @${selectedChat.creatorUser}... (Voice Live Simulator)`, 'info')}
            className="w-8 h-8 rounded-full bg-purple-900/50 text-purple-200 hover:text-white flex items-center justify-center text-xs"
            title="Audio Call"
          >
            📞
          </button>
        </div>

        {/* Chat Messages Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {/* Channel Welcome Notice */}
          <div className="text-center py-2">
            <span className="px-3 py-1 rounded-full bg-purple-950/60 text-[10px] text-purple-300 border border-purple-800/30">
              🔒 End-to-end encrypted direct chat with @{selectedChat.creatorUser}
            </span>
          </div>

          {selectedChat.messages.map((m) => (
            <div
              key={m.id}
              className={`flex flex-col ${
                m.sender === 'user' ? 'items-end' : 'items-start'
              }`}
            >
              <div
                className={`max-w-[80%] rounded-2xl px-3.5 py-2 text-xs sm:text-sm ${
                  m.sender === 'user'
                    ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white rounded-br-none shadow-[0_0_12px_rgba(255,22,127,0.3)]'
                    : 'bg-[#1e1038] text-zinc-100 border border-purple-800/40 rounded-bl-none'
                }`}
              >
                <p>{m.text}</p>
              </div>
              <span className="text-[9px] text-zinc-500 mt-1 px-1">{m.time}</span>
            </div>
          ))}
        </div>

        {/* Quick Suggestion Chips */}
        <div className="px-3 py-1.5 bg-[#170e2d] border-t border-purple-900/30 flex gap-2 overflow-x-auto no-scrollbar">
          {['Bhai full support! 🔥', 'Superb comedy! 😂', 'Naya gaana kab aayega? 🎵', 'Collab dance? 💃', 'Love your reels ❤️'].map(
            (chip) => (
              <button
                key={chip}
                onClick={() => setInputMessage(chip)}
                className="px-2.5 py-1 rounded-full bg-purple-950/70 hover:bg-purple-900 border border-purple-800/40 text-[10px] text-purple-200 whitespace-nowrap active:scale-95 transition-transform"
              >
                {chip}
              </button>
            )
          )}
        </div>

        {/* Chat Input Bar */}
        <form
          onSubmit={handleSendMessage}
          className="p-3 bg-[#130826] border-t border-purple-900/50 flex items-center gap-2"
        >
          <input
            type="text"
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            placeholder={`Message @${selectedChat.creatorUser}...`}
            className="flex-1 bg-[#1c0f35] border border-purple-800/40 rounded-full px-4 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#ff167f]"
          />
          <button
            type="submit"
            disabled={!inputMessage.trim()}
            className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#ff167f] to-[#7a35ff] text-white flex items-center justify-center disabled:opacity-40 disabled:cursor-not-allowed shadow-md active:scale-95 transition-transform"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    );
  }

  // MAIN INBOX / CHAT LIST
  return (
    <div className="w-full max-w-lg mx-auto p-4 space-y-4 animate-in fade-in duration-200">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-black text-white flex items-center gap-2">
          <span>💬</span> Chat & Inbox
        </h2>
        {activeMainTab === 'activity' && notifications.length > 0 && (
          <button
            onClick={onClearAll}
            className="text-xs text-purple-400 hover:text-white flex items-center gap-1 transition-colors"
          >
            <CheckCheck className="w-3.5 h-3.5" /> Mark all read
          </button>
        )}
      </div>

      {/* Main Switcher (Direct Chats vs Gmail vs Activity) */}
      <div className="grid grid-cols-3 p-1 bg-[#140b26] border border-purple-900/50 rounded-2xl gap-1">
        <button
          onClick={() => setActiveMainTab('chats')}
          className={`py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
            activeMainTab === 'chats'
              ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white shadow-lg'
              : 'text-zinc-400 hover:text-white'
          }`}
        >
          <MessageCircle className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">Chats</span>
        </button>

        <button
          onClick={() => setActiveMainTab('gmail')}
          className={`py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
            activeMainTab === 'gmail'
              ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white shadow-lg'
              : 'text-zinc-400 hover:text-white'
          }`}
        >
          <Mail className="w-3.5 h-3.5 shrink-0 text-[#ff167f]" />
          <span className="truncate">Gmail Hub</span>
        </button>

        <button
          onClick={() => setActiveMainTab('activity')}
          className={`py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
            activeMainTab === 'activity'
              ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white shadow-lg'
              : 'text-zinc-400 hover:text-white'
          }`}
        >
          <Bell className="w-3.5 h-3.5 shrink-0" />
          <span className="truncate">Activity</span>
        </button>
      </div>

      {/* ================= 1. DIRECT CREATOR CHATS TAB ================= */}
      {activeMainTab === 'chats' && (
        <div className="space-y-2.5">
          <div className="flex items-center justify-between text-xs text-purple-300 font-semibold px-1">
            <span>Creators by Category (अलग-अलग)</span>
            <span className="text-[10px] text-zinc-400">Tap to open live chat</span>
          </div>

          <div className="space-y-2">
            {creatorChats.map((chat) => (
              <div
                key={chat.id}
                onClick={() => setSelectedChat(chat)}
                className="p-3 rounded-2xl bg-[#140b26] hover:bg-[#1f103a] border border-purple-900/40 hover:border-[#ff167f]/60 cursor-pointer transition-all flex items-center justify-between gap-3 shadow-md group"
              >
                <div className="flex items-center gap-3">
                  <div className="relative shrink-0">
                    <img
                      src={chat.avatar}
                      alt={chat.creatorName}
                      className="w-11 h-11 rounded-full object-cover border border-purple-600/40 group-hover:scale-105 transition-transform"
                    />
                    {chat.isOnline && (
                      <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-emerald-500 border-2 border-[#140b26]" />
                    )}
                  </div>

                  <div className="truncate">
                    <div className="flex items-center gap-1.5">
                      <h4 className="text-xs sm:text-sm font-bold text-white truncate">
                        {chat.creatorName}
                      </h4>
                      <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-[#ff167f]/20 text-[#ff167f] border border-[#ff167f]/30 shrink-0">
                        {chat.category}
                      </span>
                    </div>
                    <p className="text-[11px] text-zinc-400 line-clamp-1 mt-0.5">
                      {chat.lastMessage}
                    </p>
                  </div>
                </div>

                <div className="flex flex-col items-end gap-1 shrink-0">
                  <span className="text-[10px] text-zinc-500">{chat.time}</span>
                  {chat.unreadCount > 0 && (
                    <span className="w-5 h-5 rounded-full bg-[#ff167f] text-white text-[10px] font-extrabold flex items-center justify-center shadow-[0_0_8px_#ff167f]">
                      {chat.unreadCount}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================= 2. GMAIL CREATOR HUB TAB ================= */}
      {activeMainTab === 'gmail' && (
        <GmailInboxView onToast={onToast} />
      )}

      {/* ================= 3. ACTIVITY NOTIFICATIONS TAB ================= */}
      {activeMainTab === 'activity' && (
        <div className="space-y-3">
          {/* Sub Filters */}
          <div className="flex gap-2">
            {[
              { id: 'all', label: 'All' },
              { id: 'likes', label: 'Likes ❤️' },
              { id: 'comments', label: 'Comments 💬' },
              { id: 'followers', label: 'Followers 👤' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => setFilter(t.id as any)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  filter === t.id
                    ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white shadow-[0_0_10px_rgba(255,22,127,0.4)]'
                    : 'bg-[#180e2f] border border-purple-900/40 text-zinc-400 hover:text-white'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <div className="space-y-2.5">
            {filteredNotifs.length === 0 ? (
              <div className="py-16 text-center text-zinc-400 text-xs space-y-1">
                <Bell className="w-8 h-8 text-purple-500/40 mx-auto mb-2" />
                <p className="font-semibold text-zinc-300">All caught up!</p>
                <p className="text-zinc-500">No new notifications in this filter.</p>
              </div>
            ) : (
              filteredNotifs.map((item) => (
                <div
                  key={item.id}
                  className={`p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 ${
                    !item.read
                      ? 'bg-[#1c0e35] border-purple-800/60 shadow-[0_0_15px_rgba(122,53,255,0.15)]'
                      : 'bg-[#130b22] border-purple-900/30'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-[#261347] border border-purple-700/40 flex items-center justify-center shrink-0">
                      {getIcon(item.type)}
                    </div>
                    <div>
                      <h4 className="text-xs sm:text-sm font-bold text-white leading-tight">
                        {item.title}
                      </h4>
                      <p className="text-[11px] text-zinc-400 mt-0.5">{item.desc}</p>
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-1 shrink-0">
                    <span className="text-[10px] text-zinc-500">{item.time}</span>
                    {item.type === 'follow' && (
                      <button
                        onClick={() => onFollowBack(item.id)}
                        className="px-2.5 py-1 rounded-full bg-[#ff167f] text-white text-[10px] font-bold shadow hover:brightness-110 active:scale-95 transition-all"
                      >
                        Follow Back
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
};
