export interface GmailProfile {
  emailAddress: string;
  messagesTotal: number;
  threadsTotal: number;
  historyId: string;
}

export interface GmailMessageSummary {
  id: string;
  threadId: string;
}

export interface GmailMessageDetail {
  id: string;
  threadId: string;
  labelIds: string[];
  snippet: string;
  internalDate: string;
  subject: string;
  from: string;
  fromName: string;
  fromEmail: string;
  to: string;
  date: string;
  bodyText: string;
  bodyHtml?: string;
  isUnread: boolean;
  isStarred: boolean;
  isSent: boolean;
  isDraft: boolean;
  creatorTag?: 'Brand Deal' | 'Collab' | 'Music License' | 'Fan Mail' | 'General';
}

export interface SendEmailPayload {
  to: string;
  subject: string;
  body: string;
  inReplyTo?: string;
  references?: string;
  threadId?: string;
}

export interface CreatorEmailTemplate {
  id: string;
  title: string;
  icon: string;
  description: string;
  subject: string;
  body: string;
}

export const CREATOR_EMAIL_TEMPLATES: CreatorEmailTemplate[] = [
  {
    id: 'brand_pitch',
    title: 'Brand Sponsorship Pitch',
    icon: '💼',
    description: 'Pitch your short video reach to brands for paid collaborations',
    subject: 'Creator Partnership Proposal: [Your Channel Name] x [Brand Name]',
    body: `Hi [Brand Marketing Team],\n\nI hope you are doing great! I love [Brand Name] and frequently mention related themes to my short video audience.\n\nMy channel currently reaches over 125,000+ views and 1,400+ engaged followers with high viral engagement on Trending. I would love to collaborate with you on a dedicated reel / sponsored showcase.\n\nHere are some ideas:\n- 30-45s engaging storytelling integration\n- Custom hook & CTA directing users to your offer/page\n- Authentic product usage & link in bio\n\nPlease let me know if you would like to explore a partnership this month!\n\nBest regards,\n[Your Name]\nTrending Creator (@[Your Handle])`,
  },
  {
    id: 'collab_request',
    title: 'Creator Collaboration Request',
    icon: '🤝',
    description: 'Invite fellow creators for dance, comedy, or music duets',
    subject: 'Reel Collaboration Idea: [Your Name] x [Creator Name]',
    body: `Hey [Creator Name],\n\nI am a huge fan of your recent videos on Trending! Your timing and editing style are awesome.\n\nI had a fun concept for a collaborative reel/duet around [Concept/Song Title] that I think our combined audiences would love.\n\nWould you be open to collaborating on a quick shoot or remote split-screen reel this week?\n\nLooking forward to hearing your thoughts!\n\nCheers,\n[Your Name] (@[Your Handle])`,
  },
  {
    id: 'music_rights',
    title: 'Music / Audio License Clearance',
    icon: '🎵',
    description: 'Request clearance or usage rights from music labels and artists',
    subject: 'Audio Usage Inquiry: Permission for "[Track Name]" in Short Videos',
    body: `Dear [Artist / Label Team],\n\nI hope this email finds you well.\n\nI am reaching out to inquire about utilizing your track "[Track Name]" as background audio in upcoming short-form video productions on the Trending platform.\n\nAll proper credits and artist tags will be highlighted prominently in the video caption and audio tag.\n\nPlease let me know if there are specific licensing guidelines or promotional terms for creator reels.\n\nThank you for making incredible music!\n\nWarm regards,\n[Your Name]`,
  },
  {
    id: 'fan_thankyou',
    title: 'Fan / Community Appreciation',
    icon: '❤️',
    description: 'Send a heartfelt personal response to top community supporters',
    subject: 'Thank you for your incredible support on Trending! ❤️',
    body: `Hi [Supporter Name],\n\nI saw your lovely message and comments on my latest reels! It means the world to me that you enjoy the content.\n\nI am working on exciting new videos and challenges this week, so stay tuned! If there is any specific type of video you would like to see next, just let me know.\n\nKeep shining and supporting!\n\nWith love,\n[Your Name] (@[Your Handle])`,
  },
  {
    id: 'monetization_support',
    title: 'Creator Earnings & Payout Support',
    icon: '🪙',
    description: 'Inquire about monetization, bonus coins, or bank payouts',
    subject: 'Creator Monetization & Payout Support Request - @[Your Handle]',
    body: `Hello Support Team,\n\nI am writing to inquire regarding my creator account (@[Your Handle]) and the recent coin payout / monetization milestone status.\n\nAccount Details:\n- Username: @[Your Handle]\n- Current Coins Balance: [Coins]\n- Registered Email: [Your Email]\n\nPlease let me know if any additional KYC or verification details are needed.\n\nThank you,\n[Your Name]`,
  },
];

// Base64 URL encode helper (RFC 4648 §5)
export function base64UrlEncode(str: string): string {
  // Handles multi-byte UTF-8 strings
  const utf8Bytes = new TextEncoder().encode(str);
  let binary = '';
  for (let i = 0; i < utf8Bytes.length; i++) {
    binary += String.fromCharCode(utf8Bytes[i]);
  }
  return btoa(binary)
    .replace(/\+/g, '-')
    .replace(/\//g, '_')
    .replace(/=+$/, '');
}

// Base64 URL decode helper
export function base64UrlDecode(base64UrlStr: string): string {
  try {
    let base64 = base64UrlStr.replace(/-/g, '+').replace(/_/g, '/');
    while (base64.length % 4 !== 0) {
      base64 += '=';
    }
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder('utf-8').decode(bytes);
  } catch (e) {
    console.warn('Error decoding base64 data:', e);
    return '';
  }
}

// Extract header value from Gmail message headers
function getHeader(headers: Array<{ name: string; value: string }> | undefined, name: string): string {
  if (!headers) return '';
  const found = headers.find((h) => h.name.toLowerCase() === name.toLowerCase());
  return found ? found.value : '';
}

// Parse sender name and email from "Name <email@example.com>" or "email@example.com"
function parseSender(fromHeader: string): { name: string; email: string } {
  if (!fromHeader) return { name: 'Unknown', email: '' };
  const match = fromHeader.match(/^(.*?)\s*<(.+?)>$/);
  if (match) {
    return {
      name: match[1].replace(/^["']|["']$/g, '').trim() || match[2],
      email: match[2].trim(),
    };
  }
  return { name: fromHeader.split('@')[0] || fromHeader, email: fromHeader.trim() };
}

// Recursive payload text/html parser
function extractMessageBody(payload: any): { text: string; html?: string } {
  let text = '';
  let html = '';

  if (!payload) return { text, html };

  if (payload.mimeType === 'text/plain' && payload.body?.data) {
    text += base64UrlDecode(payload.body.data);
  } else if (payload.mimeType === 'text/html' && payload.body?.data) {
    html += base64UrlDecode(payload.body.data);
  }

  if (payload.parts && Array.isArray(payload.parts)) {
    for (const part of payload.parts) {
      const extracted = extractMessageBody(part);
      if (extracted.text) text += (text ? '\n' : '') + extracted.text;
      if (extracted.html) html += (html ? '\n' : '') + extracted.html;
    }
  }

  return { text, html };
}

// Tag creator classification
function classifyCreatorEmail(subject: string, snippet: string, from: string): GmailMessageDetail['creatorTag'] {
  const combined = `${subject} ${snippet} ${from}`.toLowerCase();
  if (combined.includes('sponsor') || combined.includes('brand') || combined.includes('deal') || combined.includes('partnership') || combined.includes('budget') || combined.includes('campaign')) {
    return 'Brand Deal';
  }
  if (combined.includes('collab') || combined.includes('duet') || combined.includes('feature') || combined.includes('video together')) {
    return 'Collab';
  }
  if (combined.includes('music') || combined.includes('audio') || combined.includes('track') || combined.includes('song') || combined.includes('license') || combined.includes('copyright')) {
    return 'Music License';
  }
  if (combined.includes('fan') || combined.includes('love your') || combined.includes('support') || combined.includes('big fan') || combined.includes('reel')) {
    return 'Fan Mail';
  }
  return 'General';
}

// 1. Fetch user's Gmail profile
export async function fetchGmailProfile(accessToken: string): Promise<GmailProfile> {
  const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/profile', {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Failed to fetch Gmail profile (${res.status}): ${errorText}`);
  }

  return res.json();
}

// 2. Fetch list of message IDs
export async function fetchGmailMessages(
  accessToken: string,
  options: {
    query?: string;
    labelIds?: string[];
    maxResults?: number;
    pageToken?: string;
  } = {}
): Promise<{ messages: GmailMessageSummary[]; nextPageToken?: string; resultSizeEstimate: number }> {
  const params = new URLSearchParams();
  if (options.maxResults) params.set('maxResults', options.maxResults.toString());
  else params.set('maxResults', '15');
  if (options.query) params.set('q', options.query);
  if (options.pageToken) params.set('pageToken', options.pageToken);
  if (options.labelIds && options.labelIds.length > 0) {
    options.labelIds.forEach((lbl) => params.append('labelIds', lbl));
  }

  const url = `https://gmail.googleapis.com/gmail/v1/users/me/messages?${params.toString()}`;
  const res = await fetch(url, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Failed to list Gmail messages (${res.status}): ${errorText}`);
  }

  const data = await res.json();
  return {
    messages: data.messages || [],
    nextPageToken: data.nextPageToken,
    resultSizeEstimate: data.resultSizeEstimate || 0,
  };
}

// 3. Fetch full message details
export async function fetchGmailMessageDetail(
  accessToken: string,
  messageId: string
): Promise<GmailMessageDetail> {
  const res = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${messageId}?format=full`, {
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Failed to fetch message details for ${messageId} (${res.status}): ${errorText}`);
  }

  const raw = await res.json();
  const headers = raw.payload?.headers || [];
  const subject = getHeader(headers, 'Subject') || '(No subject)';
  const from = getHeader(headers, 'From') || 'Unknown';
  const to = getHeader(headers, 'To') || '';
  const date = getHeader(headers, 'Date') || '';
  const { name: fromName, email: fromEmail } = parseSender(from);
  const { text: bodyText, html: bodyHtml } = extractMessageBody(raw.payload);
  const labelIds = raw.labelIds || [];

  return {
    id: raw.id,
    threadId: raw.threadId,
    labelIds,
    snippet: raw.snippet || '',
    internalDate: raw.internalDate || '',
    subject,
    from,
    fromName,
    fromEmail,
    to,
    date,
    bodyText: bodyText || raw.snippet || '',
    bodyHtml,
    isUnread: labelIds.includes('UNREAD'),
    isStarred: labelIds.includes('STARRED'),
    isSent: labelIds.includes('SENT'),
    isDraft: labelIds.includes('DRAFT'),
    creatorTag: classifyCreatorEmail(subject, raw.snippet || '', from),
  };
}

// 4. Send Gmail message (with RFC 822 builder)
export async function sendGmailMessage(
  accessToken: string,
  payload: SendEmailPayload
): Promise<{ id: string; threadId: string; labelIds: string[] }> {
  // Build RFC 822 formatted message
  const lines: string[] = [
    `To: ${payload.to}`,
    `Subject: =?utf-8?B?${btoa(unescape(encodeURIComponent(payload.subject)))}?=`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
  ];

  if (payload.inReplyTo) {
    lines.push(`In-Reply-To: ${payload.inReplyTo}`);
  }
  if (payload.references) {
    lines.push(`References: ${payload.references}`);
  }

  lines.push(''); // Empty line separating headers and body
  lines.push(payload.body);

  const rawMime = lines.join('\r\n');
  const encodedRaw = base64UrlEncode(rawMime);

  const requestBody: any = { raw: encodedRaw };
  if (payload.threadId) {
    requestBody.threadId = payload.threadId;
  }

  const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/messages/send', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(requestBody),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Failed to send email (${res.status}): ${errorText}`);
  }

  return res.json();
}

// 5. Create Draft
export async function createGmailDraft(
  accessToken: string,
  payload: SendEmailPayload
): Promise<any> {
  const lines = [
    `To: ${payload.to}`,
    `Subject: =?utf-8?B?${btoa(unescape(encodeURIComponent(payload.subject)))}?=`,
    'MIME-Version: 1.0',
    'Content-Type: text/plain; charset=UTF-8',
    '',
    payload.body,
  ];
  const rawMime = lines.join('\r\n');
  const encodedRaw = base64UrlEncode(rawMime);

  const res = await fetch('https://gmail.googleapis.com/gmail/v1/users/me/drafts', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      message: { raw: encodedRaw },
    }),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Failed to create draft (${res.status}): ${errorText}`);
  }

  return res.json();
}

// 6. Trash / Delete message
export async function trashGmailMessage(
  accessToken: string,
  messageId: string
): Promise<{ id: string; threadId: string }> {
  const res = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${messageId}/trash`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Failed to trash message ${messageId} (${res.status}): ${errorText}`);
  }

  return res.json();
}

// 7. Toggle Read / Unread
export async function toggleReadStatus(
  accessToken: string,
  messageId: string,
  markAsRead: boolean
): Promise<{ id: string; labelIds: string[] }> {
  const body = markAsRead
    ? { removeLabelIds: ['UNREAD'] }
    : { addLabelIds: ['UNREAD'] };

  const res = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${messageId}/modify`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Failed to update read state (${res.status}): ${errorText}`);
  }

  return res.json();
}

// 8. Toggle Starred status
export async function toggleStarStatus(
  accessToken: string,
  messageId: string,
  currentlyStarred: boolean
): Promise<{ id: string; labelIds: string[] }> {
  const body = currentlyStarred
    ? { removeLabelIds: ['STARRED'] }
    : { addLabelIds: ['STARRED'] };

  const res = await fetch(`https://gmail.googleapis.com/gmail/v1/users/me/messages/${messageId}/modify`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${accessToken}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify(body),
  });

  if (!res.ok) {
    const errorText = await res.text();
    throw new Error(`Failed to update star state (${res.status}): ${errorText}`);
  }

  return res.json();
}
