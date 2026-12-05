import React, { useState, useEffect, useCallback } from 'react';
import {
  Mail,
  Search,
  RefreshCw,
  Plus,
  Star,
  Trash2,
  Sparkles,
  ExternalLink,
  ShieldCheck,
  LogOut,
  Send,
  Inbox,
  Briefcase,
  Users,
  AlertCircle,
  Clock,
  CheckCircle2,
} from 'lucide-react';
import {
  fetchGmailProfile,
  fetchGmailMessages,
  fetchGmailMessageDetail,
  sendGmailMessage,
  createGmailDraft,
  trashGmailMessage,
  toggleReadStatus,
  toggleStarStatus,
  GmailProfile,
  GmailMessageDetail,
  SendEmailPayload,
} from '../services/gmailApi';
import {
  googleSignIn,
  logoutGoogle,
  getAccessToken,
  initAuth,
  getCurrentGoogleUser,
} from '../services/googleAuth';
import { GoogleSignInButton } from './GoogleSignInButton';
import { GmailComposeModal } from './GmailComposeModal';
import { GmailEmailDetailModal } from './GmailEmailDetailModal';
import { User } from 'firebase/auth';

interface GmailInboxViewProps {
  onToast: (msg: string, type?: 'success' | 'error' | 'info' | 'coin') => void;
}

type FilterTab = 'all' | 'unread' | 'starred' | 'brand' | 'collab' | 'sent';

export const GmailInboxView: React.FC<GmailInboxViewProps> = ({ onToast }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [isAuthChecking, setIsAuthChecking] = useState<boolean>(true);
  const [isLoggingIn, setIsLoggingIn] = useState<boolean>(false);
  const [googleUser, setGoogleUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<GmailProfile | null>(null);

  // Messages state
  const [messages, setMessages] = useState<GmailMessageDetail[]>([]);
  const [isLoadingMessages, setIsLoadingMessages] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeFilter, setActiveFilter] = useState<FilterTab>('all');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Modals
  const [selectedMessage, setSelectedMessage] = useState<GmailMessageDetail | null>(null);
  const [composeOpen, setComposeOpen] = useState<boolean>(false);
  const [replyPayload, setReplyPayload] = useState<{
    to: string;
    subject: string;
    body: string;
    inReplyTo?: string;
    references?: string;
    threadId?: string;
  } | null>(null);

  // Init Auth Listener
  useEffect(() => {
    const unsubscribe = initAuth(
      async (user, token) => {
        setGoogleUser(user);
        setIsAuthenticated(true);
        setIsAuthChecking(false);
        loadProfileAndMessages(token);
      },
      () => {
        setIsAuthenticated(false);
        setGoogleUser(null);
        setProfile(null);
        setMessages([]);
        setIsAuthChecking(false);
      }
    );

    return () => {
      if (typeof unsubscribe === 'function') unsubscribe();
    };
  }, []);

  // Login handler
  const handleGoogleLogin = async () => {
    try {
      setIsLoggingIn(true);
      setErrorMsg(null);
      const res = await googleSignIn();
      if (res) {
        setGoogleUser(res.user);
        setIsAuthenticated(true);
        onToast('Connected to Google Gmail successfully! ✉️', 'success');
        await loadProfileAndMessages(res.accessToken);
      }
    } catch (err: any) {
      console.error(err);
      const msg = err.message || 'Google authentication failed';
      setErrorMsg(msg);
      onToast(msg, 'error');
    } finally {
      setIsLoggingIn(false);
    }
  };

  // Logout handler
  const handleGoogleLogout = async () => {
    try {
      await logoutGoogle();
      setIsAuthenticated(false);
      setGoogleUser(null);
      setProfile(null);
      setMessages([]);
      onToast('Disconnected Gmail session', 'info');
    } catch (err: any) {
      onToast(err.message || 'Error disconnecting', 'error');
    }
  };

  // Load profile and messages
  const loadProfileAndMessages = useCallback(
    async (tokenOverride?: string) => {
      const token = tokenOverride || (await getAccessToken());
      if (!token) {
        setIsAuthenticated(false);
        return;
      }

      try {
        setIsLoadingMessages(true);
        setErrorMsg(null);

        // 1. Fetch profile
        try {
          const prof = await fetchGmailProfile(token);
          setProfile(prof);
        } catch (e) {
          console.warn('Profile fetch warning:', e);
        }

        // 2. Determine search query / label filters
        let q = searchQuery.trim();
        const labelIds: string[] = [];

        if (activeFilter === 'unread') {
          q += ' is:unread';
        } else if (activeFilter === 'starred') {
          q += ' is:starred';
        } else if (activeFilter === 'brand') {
          q += ' (sponsor OR brand OR deal OR partnership OR collab)';
        } else if (activeFilter === 'collab') {
          q += ' (collab OR collaboration OR duet OR reel)';
        } else if (activeFilter === 'sent') {
          labelIds.push('SENT');
        } else {
          labelIds.push('INBOX');
        }

        const msgListRes = await fetchGmailMessages(token, {
          query: q.trim() || undefined,
          labelIds: labelIds.length > 0 ? labelIds : undefined,
          maxResults: 15,
        });

        if (!msgListRes.messages || msgListRes.messages.length === 0) {
          setMessages([]);
          return;
        }

        // 3. Fetch details for the first 12 messages in parallel
        const detailsPromises = msgListRes.messages.slice(0, 12).map((m) =>
          fetchGmailMessageDetail(token, m.id).catch((err) => {
            console.warn(`Failed to fetch message ${m.id}`, err);
            return null;
          })
        );

        const detailsResults = await Promise.all(detailsPromises);
        const validDetails = detailsResults.filter(
          (d): d is GmailMessageDetail => d !== null
        );

        setMessages(validDetails);
      } catch (err: any) {
        console.error('Error fetching Gmail data:', err);
        setErrorMsg(err.message || 'Failed to sync emails from Gmail');
      } finally {
        setIsLoadingMessages(false);
      }
    },
    [searchQuery, activeFilter]
  );

  // Trigger reload when filter or search changes
  useEffect(() => {
    if (isAuthenticated) {
      loadProfileAndMessages();
    }
  }, [activeFilter, isAuthenticated, loadProfileAndMessages]);

  // Send Email handler
  const handleSendEmail = async (payload: SendEmailPayload) => {
    const token = await getAccessToken();
    if (!token) throw new Error('Authentication expired. Please reconnect Google.');

    await sendGmailMessage(token, payload);
    onToast('Email sent successfully via Gmail! 🚀', 'success');
    loadProfileAndMessages(token);
  };

  // Draft handler
  const handleSaveDraft = async (payload: SendEmailPayload) => {
    const token = await getAccessToken();
    if (!token) throw new Error('Authentication expired. Please reconnect Google.');

    await createGmailDraft(token, payload);
  };

  // Toggle Star handler
  const handleToggleStar = async (messageId: string, currentStarred: boolean) => {
    const token = await getAccessToken();
    if (!token) throw new Error('Not authenticated');

    await toggleStarStatus(token, messageId, currentStarred);
    setMessages((prev) =>
      prev.map((m) =>
        m.id === messageId ? { ...m, isStarred: !currentStarred } : m
      )
    );
    if (selectedMessage && selectedMessage.id === messageId) {
      setSelectedMessage((prev) => (prev ? { ...prev, isStarred: !currentStarred } : null));
    }
  };

  // Toggle Read handler
  const handleToggleRead = async (messageId: string, currentRead: boolean) => {
    const token = await getAccessToken();
    if (!token) throw new Error('Not authenticated');

    await toggleReadStatus(token, messageId, !currentRead);
    setMessages((prev) =>
      prev.map((m) =>
        m.id === messageId ? { ...m, isUnread: currentRead } : m
      )
    );
    if (selectedMessage && selectedMessage.id === messageId) {
      setSelectedMessage((prev) => (prev ? { ...prev, isUnread: currentRead } : null));
    }
  };

  // Trash message handler
  const handleTrashMessage = async (messageId: string) => {
    const token = await getAccessToken();
    if (!token) throw new Error('Not authenticated');

    await trashGmailMessage(token, messageId);
    setMessages((prev) => prev.filter((m) => m.id !== messageId));
  };

  // Open Reply Modal
  const handleOpenReply = (msg: GmailMessageDetail) => {
    setReplyPayload({
      to: msg.fromEmail,
      subject: msg.subject.startsWith('Re:') ? msg.subject : `Re: ${msg.subject}`,
      body: `\n\n--- On ${msg.date}, ${msg.from} wrote:\n> ${msg.bodyText.slice(0, 300)}...`,
      inReplyTo: msg.id,
      threadId: msg.threadId,
    });
    setComposeOpen(true);
  };

  // Open Message Detail & mark as read
  const handleSelectMessage = (msg: GmailMessageDetail) => {
    setSelectedMessage(msg);
    if (msg.isUnread) {
      handleToggleRead(msg.id, false);
    }
  };

  // ================= 1. CONNECT STATE (NOT AUTHENTICATED) =================
  if (!isAuthenticated && !isAuthChecking) {
    return (
      <div className="space-y-4 animate-in fade-in duration-200">
        <div className="p-6 rounded-3xl bg-gradient-to-b from-[#1c0e35] to-[#120822] border border-purple-900/60 shadow-xl text-center space-y-4">
          <div className="w-16 h-16 rounded-3xl bg-gradient-to-tr from-[#ff167f] via-[#b5179e] to-[#7209b7] mx-auto flex items-center justify-center text-3xl shadow-[0_0_24px_rgba(255,22,127,0.4)]">
            ✉️
          </div>

          <div className="space-y-1 max-w-sm mx-auto">
            <h3 className="text-lg sm:text-xl font-black text-white tracking-tight">
              Creator Gmail Hub
            </h3>
            <p className="text-xs text-purple-200 leading-relaxed">
              Connect your Google account to manage brand sponsorships, collab inquiries, and creator emails directly from Trending.
            </p>
          </div>

          {/* Features bullet list */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-left pt-2">
            <div className="p-3 rounded-2xl bg-[#0f071a] border border-purple-900/40 flex items-start gap-2.5">
              <span className="text-base">💼</span>
              <div>
                <h4 className="text-xs font-bold text-white">Brand Collabs</h4>
                <p className="text-[10px] text-zinc-400">Receive and reply to sponsorships</p>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-[#0f071a] border border-purple-900/40 flex items-start gap-2.5">
              <span className="text-base">🤝</span>
              <div>
                <h4 className="text-xs font-bold text-white">Creator Duets</h4>
                <p className="text-[10px] text-zinc-400">Reach out for viral video collabs</p>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-[#0f071a] border border-purple-900/40 flex items-start gap-2.5">
              <span className="text-base">🎵</span>
              <div>
                <h4 className="text-xs font-bold text-white">Audio Clearances</h4>
                <p className="text-[10px] text-zinc-400">Request music licenses & credits</p>
              </div>
            </div>

            <div className="p-3 rounded-2xl bg-[#0f071a] border border-purple-900/40 flex items-start gap-2.5">
              <span className="text-base">🔒</span>
              <div>
                <h4 className="text-xs font-bold text-white">Secure Access</h4>
                <p className="text-[10px] text-zinc-400">Google OAuth with user confirmation</p>
              </div>
            </div>
          </div>

          {errorMsg && (
            <div className="p-3 rounded-xl bg-rose-950/60 border border-rose-800/60 text-xs text-rose-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Official Sign In with Google Button */}
          <div className="pt-2 max-w-xs mx-auto">
            <GoogleSignInButton
              onClick={handleGoogleLogin}
              isLoading={isLoggingIn}
              text="Connect Gmail with Google"
            />
          </div>

          <p className="text-[10px] text-zinc-500">
            Uses official Google Gmail APIs. You will be prompted to confirm all outgoing emails.
          </p>
        </div>
      </div>
    );
  }

  // ================= 2. CONNECTED GMAIL INBOX =================
  return (
    <div className="space-y-3.5 animate-in fade-in duration-200">
      {/* Account Bar & Action Header */}
      <div className="p-3 rounded-2xl bg-[#170d2c] border border-purple-900/50 flex items-center justify-between gap-3 shadow-md">
        <div className="flex items-center gap-2.5 truncate">
          <div className="w-9 h-9 rounded-full bg-gradient-to-tr from-[#ff167f] to-[#7a35ff] flex items-center justify-center text-white font-bold text-xs shadow-md shrink-0">
            {googleUser?.displayName ? googleUser.displayName.charAt(0).toUpperCase() : 'G'}
          </div>
          <div className="truncate">
            <div className="flex items-center gap-1.5">
              <h4 className="text-xs font-bold text-white truncate">
                {googleUser?.displayName || 'Google Account'}
              </h4>
              <span className="px-1.5 py-0.2 rounded text-[9px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shrink-0">
                Connected
              </span>
            </div>
            <p className="text-[10px] text-purple-300 truncate">
              {profile?.emailAddress || googleUser?.email}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <button
            onClick={() => {
              setReplyPayload(null);
              setComposeOpen(true);
            }}
            className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white text-xs font-bold shadow-md hover:brightness-110 active:scale-95 transition-all flex items-center gap-1 cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
            <span>Compose</span>
          </button>

          <button
            onClick={() => loadProfileAndMessages()}
            disabled={isLoadingMessages}
            className="w-8 h-8 rounded-xl bg-purple-950/80 hover:bg-purple-900 text-purple-200 flex items-center justify-center transition-colors disabled:opacity-50"
            title="Refresh emails"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoadingMessages ? 'animate-spin' : ''}`} />
          </button>

          <button
            onClick={handleGoogleLogout}
            className="w-8 h-8 rounded-xl bg-purple-950/80 hover:bg-rose-950 text-zinc-400 hover:text-rose-300 flex items-center justify-center transition-colors"
            title="Disconnect Google Account"
          >
            <LogOut className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* Search Bar */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          loadProfileAndMessages();
        }}
        className="relative"
      >
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-purple-400" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder="Search emails (e.g. brand, collab, sponsor)..."
          className="w-full bg-[#140a26] border border-purple-800/40 rounded-2xl pl-10 pr-10 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#ff167f]"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setTimeout(() => loadProfileAndMessages(), 50);
            }}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-white text-xs"
          >
            ✕
          </button>
        )}
      </form>

      {/* Filter Tabs */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
        {[
          { id: 'all', label: 'All Mail', icon: Inbox },
          { id: 'unread', label: 'Unread', icon: Mail },
          { id: 'starred', label: 'Starred', icon: Star },
          { id: 'brand', label: 'Brand Deals 💼' },
          { id: 'collab', label: 'Collabs 🤝' },
          { id: 'sent', label: 'Sent', icon: Send },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeFilter === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveFilter(tab.id as FilterTab)}
              className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all flex items-center gap-1.5 cursor-pointer ${
                isActive
                  ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white shadow-[0_0_10px_rgba(255,22,127,0.4)]'
                  : 'bg-[#180e2f] border border-purple-900/40 text-zinc-300 hover:text-white'
              }`}
            >
              {Icon && <Icon className="w-3 h-3" />}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Error display */}
      {errorMsg && (
        <div className="p-3 rounded-2xl bg-rose-950/40 border border-rose-800/40 text-xs text-rose-300 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMsg}</span>
          </div>
          <button
            onClick={() => loadProfileAndMessages()}
            className="px-2.5 py-1 rounded-lg bg-rose-900 hover:bg-rose-800 text-white text-[11px] font-bold shrink-0"
          >
            Retry
          </button>
        </div>
      )}

      {/* Message List */}
      <div className="space-y-2">
        {isLoadingMessages ? (
          <div className="space-y-2 py-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="p-3.5 rounded-2xl bg-[#140a26] border border-purple-900/30 animate-pulse space-y-2"
              >
                <div className="flex justify-between">
                  <div className="h-3 w-28 bg-purple-950 rounded" />
                  <div className="h-3 w-12 bg-purple-950 rounded" />
                </div>
                <div className="h-3 w-48 bg-purple-900/60 rounded" />
                <div className="h-2.5 w-full bg-purple-950/80 rounded" />
              </div>
            ))}
          </div>
        ) : messages.length === 0 ? (
          <div className="py-16 text-center text-zinc-400 text-xs space-y-2 bg-[#120822]/60 rounded-3xl border border-purple-900/30 p-6">
            <Mail className="w-8 h-8 text-purple-500/40 mx-auto" />
            <p className="font-semibold text-zinc-200">No emails found</p>
            <p className="text-zinc-500 max-w-xs mx-auto">
              {searchQuery
                ? `No emails match "${searchQuery}". Try a different keyword.`
                : 'Your Gmail inbox is clear in this category!'}
            </p>
            <button
              onClick={() => {
                setReplyPayload(null);
                setComposeOpen(true);
              }}
              className="mt-2 px-4 py-2 rounded-xl bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white text-xs font-bold shadow-md hover:brightness-110 transition-all inline-flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" /> Compose Email
            </button>
          </div>
        ) : (
          messages.map((msg) => (
            <div
              key={msg.id}
              onClick={() => handleSelectMessage(msg)}
              className={`p-3.5 rounded-2xl border transition-all cursor-pointer flex flex-col gap-1.5 shadow-md group ${
                msg.isUnread
                  ? 'bg-[#1a0c33] hover:bg-[#231145] border-purple-700/60 shadow-[0_0_12px_rgba(122,53,255,0.15)]'
                  : 'bg-[#130922] hover:bg-[#1c0e35] border-purple-900/40'
              }`}
            >
              {/* Header Row */}
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2 truncate">
                  {msg.isUnread && (
                    <span className="w-2 h-2 rounded-full bg-[#ff167f] shadow-[0_0_6px_#ff167f] shrink-0" />
                  )}
                  <span
                    className={`text-xs truncate ${
                      msg.isUnread ? 'font-bold text-white' : 'font-medium text-zinc-300'
                    }`}
                  >
                    {msg.fromName}
                  </span>
                  {msg.creatorTag && (
                    <span
                      className={`px-1.5 py-0.2 rounded text-[9px] font-bold border shrink-0 ${
                        msg.creatorTag === 'Brand Deal'
                          ? 'bg-amber-500/20 text-amber-300 border-amber-500/30'
                          : msg.creatorTag === 'Collab'
                          ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30'
                          : msg.creatorTag === 'Music License'
                          ? 'bg-purple-500/20 text-purple-300 border-purple-500/30'
                          : 'bg-[#ff167f]/20 text-[#ff167f] border-[#ff167f]/30'
                      }`}
                    >
                      {msg.creatorTag}
                    </span>
                  )}
                </div>

                <div className="flex items-center gap-1.5 shrink-0">
                  <span className="text-[10px] text-zinc-500">{msg.date}</span>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleToggleStar(msg.id, msg.isStarred);
                    }}
                    className="p-1 text-zinc-400 hover:text-amber-400 transition-colors"
                  >
                    <Star
                      className={`w-3.5 h-3.5 ${
                        msg.isStarred ? 'fill-amber-400 text-amber-400' : ''
                      }`}
                    />
                  </button>
                </div>
              </div>

              {/* Subject */}
              <h4
                className={`text-xs leading-snug line-clamp-1 ${
                  msg.isUnread ? 'font-bold text-white' : 'font-medium text-zinc-200'
                }`}
              >
                {msg.subject}
              </h4>

              {/* Snippet */}
              <p className="text-[11px] text-zinc-400 line-clamp-1 leading-normal">
                {msg.snippet}
              </p>
            </div>
          ))
        )}
      </div>

      {/* Detail Modal */}
      <GmailEmailDetailModal
        isOpen={selectedMessage !== null}
        onClose={() => setSelectedMessage(null)}
        message={selectedMessage}
        onReply={handleOpenReply}
        onToggleStar={handleToggleStar}
        onToggleRead={handleToggleRead}
        onTrashMessage={handleTrashMessage}
        onToast={onToast}
      />

      {/* Compose Modal */}
      <GmailComposeModal
        isOpen={composeOpen}
        onClose={() => {
          setComposeOpen(false);
          setReplyPayload(null);
        }}
        onSend={handleSendEmail}
        onSaveDraft={handleSaveDraft}
        initialTo={replyPayload?.to || ''}
        initialSubject={replyPayload?.subject || ''}
        initialBody={replyPayload?.body || ''}
        inReplyTo={replyPayload?.inReplyTo}
        references={replyPayload?.references}
        threadId={replyPayload?.threadId}
        userEmail={profile?.emailAddress || googleUser?.email || undefined}
        onToast={onToast}
      />
    </div>
  );
};
