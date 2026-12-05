import { UserStoryGroup, StoryItem } from '../types';

export const STORAGE_STORIES_KEY = 'trending_user_stories_v1';

export const INITIAL_STORY_GROUPS: UserStoryGroup[] = [
  {
    userId: 'u_riya',
    username: 'riya_143',
    name: 'Riya 💖',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    hasUnseen: true,
    stories: [
      {
        id: 'st_riya_1',
        userId: 'u_riya',
        username: 'riya_143',
        name: 'Riya 💖',
        userAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        mediaUrl: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=900&auto=format&fit=crop&q=80',
        mediaType: 'image',
        caption: 'Backstage vibes before our stage dance performance! ✨💃',
        timestamp: Date.now() - 3600000 * 2,
        timeAgo: '2h ago',
        likes: 1420,
        viewCount: 4890,
        musicTitle: 'Pawan Singh - Lahriya Luta A Raja',
        stickers: [
          { type: 'location', text: '📍 Mumbai Studio' },
          { type: 'music', text: '🎵 Lahriya Luta' },
        ],
      },
      {
        id: 'st_riya_2',
        userId: 'u_riya',
        username: 'riya_143',
        name: 'Riya 💖',
        userAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
        mediaUrl: 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=900&auto=format&fit=crop&q=80',
        mediaType: 'image',
        caption: 'Night lights and celebrations! Thank you for 29K likes ❤️',
        timestamp: Date.now() - 3600000 * 1,
        timeAgo: '1h ago',
        likes: 2190,
        viewCount: 6100,
        musicTitle: 'Kesariya Tera Ishq Hai Piya',
      },
    ],
  },
  {
    userId: 'u_sonu',
    username: 'official_sonu',
    name: 'Sonu Kumar',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    hasUnseen: true,
    stories: [
      {
        id: 'st_sonu_1',
        userId: 'u_sonu',
        username: 'official_sonu',
        name: 'Sonu Kumar',
        userAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
        mediaUrl: 'https://images.unsplash.com/photo-1598488035139-bdbb2231ce04?w=900&auto=format&fit=crop&q=80',
        mediaType: 'image',
        caption: 'Recording vocals for our new Bhojpuri romantic track 🎙️🔥',
        timestamp: Date.now() - 3600000 * 3,
        timeAgo: '3h ago',
        likes: 890,
        viewCount: 3200,
        musicTitle: 'Studio Mic Check 1 2',
        stickers: [{ type: 'tag', text: '#ApnaMusicStudio' }],
      },
    ],
  },
  {
    userId: 'u_payal',
    username: 'payal_dance',
    name: 'Payal Sharma',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
    hasUnseen: true,
    stories: [
      {
        id: 'st_payal_1',
        userId: 'u_payal',
        username: 'payal_dance',
        name: 'Payal Sharma',
        userAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
        mediaUrl: 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=900&auto=format&fit=crop&q=80',
        mediaType: 'image',
        caption: 'Bhojpuri Dance 2026 shoot complete! New reel dropping at 6 PM 🔥',
        timestamp: Date.now() - 3600000 * 4,
        timeAgo: '4h ago',
        likes: 3100,
        viewCount: 9400,
        musicTitle: 'Dhamaka Beat 2026',
        stickers: [{ type: 'poll', text: 'Excited for new reel?' }],
      },
    ],
  },
  {
    userId: 'u_vikas',
    username: 'vikas_bhai',
    name: 'Vikas Bhai',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    hasUnseen: true,
    stories: [
      {
        id: 'st_vikas_1',
        userId: 'u_vikas',
        username: 'vikas_bhai',
        name: 'Vikas Bhai',
        userAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
        mediaUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=900&auto=format&fit=crop&q=80',
        mediaType: 'image',
        caption: 'Zindagi ek safar hai suhana... Highway sunset ride 🏍️🌄',
        timestamp: Date.now() - 3600000 * 5,
        timeAgo: '5h ago',
        likes: 2450,
        viewCount: 7800,
        musicTitle: 'Patna to Varanasi Highway Track',
      },
    ],
  },
  {
    userId: 'u_rahul',
    username: 'rahul_artist',
    name: 'Rahul Sharma',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
    hasUnseen: true,
    stories: [
      {
        id: 'st_rahul_1',
        userId: 'u_rahul',
        username: 'rahul_artist',
        name: 'Rahul Sharma',
        userAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
        mediaUrl: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?w=900&auto=format&fit=crop&q=80',
        mediaType: 'image',
        caption: 'Rank #1 in All India Drawing Competition! Thank you all for 25K+ votes! 🏆🎨',
        timestamp: Date.now() - 3600000 * 6,
        timeAgo: '6h ago',
        likes: 4200,
        viewCount: 12500,
        musicTitle: 'Ram Siya Ram Devotional',
        stickers: [{ type: 'badge', text: '🥇 Winner 2026' }],
      },
    ],
  },
];

export class StoryService {
  static getStoryGroups(currentUser: { username: string; name: string; avatarUrl?: string }): UserStoryGroup[] {
    let userStories: StoryItem[] = [];
    try {
      const stored = localStorage.getItem(STORAGE_STORIES_KEY);
      if (stored) {
        userStories = JSON.parse(stored);
      }
    } catch {}

    const myGroup: UserStoryGroup = {
      userId: 'current_user',
      username: currentUser.username || 'shailesh_pal',
      name: currentUser.name || 'You',
      avatar: currentUser.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      isCurrentUser: true,
      hasUnseen: userStories.length > 0 && userStories.some((s) => !s.hasSeen),
      stories: userStories,
    };

    return [myGroup, ...INITIAL_STORY_GROUPS];
  }

  static addStory(
    currentUser: { username: string; name: string; avatarUrl?: string },
    mediaUrl: string,
    mediaType: 'image' | 'video' = 'image',
    caption: string = '',
    musicTitle?: string
  ): StoryItem {
    let existing: StoryItem[] = [];
    try {
      const stored = localStorage.getItem(STORAGE_STORIES_KEY);
      if (stored) existing = JSON.parse(stored);
    } catch {}

    const newStory: StoryItem = {
      id: `my_st_${Date.now()}`,
      userId: 'current_user',
      username: currentUser.username || 'shailesh_pal',
      name: currentUser.name || 'You',
      userAvatar: currentUser.avatarUrl || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      mediaUrl,
      mediaType,
      caption,
      timestamp: Date.now(),
      timeAgo: 'Just now',
      likes: 0,
      viewCount: 1,
      viewers: [
        {
          username: 'riya_143',
          name: 'Riya 💖',
          avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
          time: 'Just now',
        },
      ],
      musicTitle: musicTitle || 'Trending Audio',
      hasSeen: false,
    };

    existing.unshift(newStory);
    try {
      localStorage.setItem(STORAGE_STORIES_KEY, JSON.stringify(existing));
    } catch {}

    return newStory;
  }
}
