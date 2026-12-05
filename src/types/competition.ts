export type EntryType = 'FREE' | 'PREMIUM' | 'SPONSORED';
export type CompetitionStatus = 'ACTIVE' | 'VOTING' | 'ENDED';
export type AgeCategoryType = '6-14 Kids' | '15-25 Youth' | '25+ Open' | 'Professional';

export interface CategoryInfo {
  id: string;
  label: string;
  hindi: string;
  icon: string;
  color: string;
}

export const COMPETITION_CATEGORIES: CategoryInfo[] = [
  { id: 'drawing', label: 'Drawing / Painting', hindi: 'चित्रकला / पेंटिंग', icon: '🎨', color: 'from-amber-500 to-rose-500' },
  { id: 'sketch', label: 'Sketch', hindi: 'स्केच / पेंसिल आर्ट', icon: '✏️', color: 'from-slate-400 to-zinc-600' },
  { id: 'craft', label: 'Art & Craft', hindi: 'कला और शिल्प', icon: '🖌️', color: 'from-purple-500 to-pink-500' },
  { id: 'photography', label: 'Photography', hindi: 'फोटोग्राफी', icon: '📸', color: 'from-blue-500 to-cyan-400' },
  { id: 'singing', label: 'Singing', hindi: 'गायन (सिंगिंग)', icon: '🎤', color: 'from-rose-500 to-amber-400' },
  { id: 'original_song', label: 'Original Song', hindi: 'ओरिजिनल सोंग', icon: '🎵', color: 'from-emerald-400 to-teal-600' },
  { id: 'dance', label: 'Dance', hindi: 'नृत्य (डांस)', icon: '💃', color: 'from-pink-500 to-yellow-400' },
  { id: 'acting', label: 'Acting', hindi: 'अभिनय (एक्टिंग)', icon: '🎭', color: 'from-violet-500 to-indigo-600' },
  { id: 'comedy', label: 'Comedy', hindi: 'कॉमेडी / हास्य', icon: '😂', color: 'from-amber-400 to-orange-500' },
  { id: 'shayari', label: 'Shayari / Poetry', hindi: 'शायरी / कविता', icon: '🎙️', color: 'from-red-500 to-pink-600' },
  { id: 'story', label: 'Story Writing', hindi: 'कहानी लेखन', icon: '✍️', color: 'from-blue-600 to-purple-600' },
  { id: 'short_video', label: 'Short Video', hindi: 'शॉर्ट वीडियो', icon: '🎬', color: 'from-rose-600 to-purple-700' },
  { id: 'rap', label: 'Rap', hindi: 'रैप म्यूजिक', icon: '🎧', color: 'from-yellow-400 to-red-600' },
  { id: 'digital_art', label: 'Digital Art', hindi: 'डिजिटल आर्ट', icon: '🧑‍🎨', color: 'from-cyan-400 to-blue-600' },
  { id: 'fashion', label: 'Fashion / Dress', hindi: 'फैशन / पहनावा', icon: '👗', color: 'from-fuchsia-500 to-pink-500' },
  { id: 'cooking', label: 'Cooking', hindi: 'कुकिंग / पाक कला', icon: '🍳', color: 'from-amber-500 to-orange-600' },
  { id: 'fitness', label: 'Fitness', hindi: 'फिटनेस / कसरत', icon: '💪', color: 'from-emerald-500 to-green-700' },
  { id: 'quiz', label: 'Quiz / GK', hindi: 'क्विज / सामान्य ज्ञान', icon: '🧠', color: 'from-indigo-500 to-blue-500' },
  { id: 'puzzle', label: 'Puzzle', hindi: 'पहेली / रिडल्स', icon: '🧩', color: 'from-teal-400 to-cyan-600' },
  { id: 'gaming', label: 'Gaming', hindi: 'गेमिंग', icon: '🎮', color: 'from-purple-600 to-violet-800' },
  { id: 'modification', label: 'Bike/Car Modification', hindi: 'बाइक/कार मॉडिफिकेशन', icon: '🏍️', color: 'from-orange-500 to-amber-600' },
  { id: 'home_decor', label: 'Home Decoration', hindi: 'गृह सज्जा / होम डेकोर', icon: '🏡', color: 'from-emerald-400 to-teal-500' },
  { id: 'gardening', label: 'Gardening', hindi: 'बागवानी', icon: '🌱', color: 'from-green-500 to-lime-500' },
  { id: 'pet_talent', label: 'Pet Talent', hindi: 'पालतू जानवर टैलेंट', icon: '🐕', color: 'from-yellow-500 to-amber-600' },
  { id: 'kids_talent', label: 'Kids Talent', hindi: 'किड्स टैलेंट', icon: '👶', color: 'from-pink-400 to-rose-400' },
  { id: 'deshbhakti', label: 'Deshbhakti Competition', hindi: 'देशभक्ति प्रतियोगिता 🇮🇳', icon: '🇮🇳', color: 'from-orange-500 via-rose-500 to-green-600' },
];

export interface PrizeBreakdown {
  rank: number;
  label: string;
  coins: number;
  inr: number;
  trophy: string;
}

export interface CompetitionItem {
  id: string;
  title: string;
  titleHindi?: string;
  category: string;
  theme: string;
  bannerUrl: string;
  entryType: EntryType;
  entryCoins: number;
  sponsorName?: string;
  sponsorLogo?: string;
  totalPrizeInr: number;
  totalPrizeCoins: number;
  prizeDistribution: PrizeBreakdown[];
  participantsCount: number;
  totalVotes: number;
  startDate: string;
  endDate: string;
  isDaily?: boolean;
  isWeekly?: boolean;
  isOfficial?: boolean;
  status: CompetitionStatus;
  rules: string[];
}

export interface ContestEntry {
  id: string;
  entryNumber: string;
  competitionId: string;
  competitionTitle: string;
  title: string;
  artistName: string;
  artistHandle: string;
  artistAvatar: string;
  ageCategory: AgeCategoryType;
  city: string;
  mediaUrl: string;
  mediaType: 'IMAGE' | 'VIDEO';
  description: string;
  votes: number;
  likes: number;
  commentsCount: number;
  sharesCount: number;
  rank: number;
  isPromoted?: boolean;
  isWinner?: boolean;
  winnerBadge?: 'FIRST' | 'SECOND' | 'THIRD';
  createdAt: number;
  hasUserVoted?: boolean;
  hasUserLiked?: boolean;
}

export interface ContestComment {
  id: string;
  entryId: string;
  userName: string;
  userHandle: string;
  userAvatar: string;
  text: string;
  time: string;
  likes: number;
  isLiked?: boolean;
}

export interface ArtistProfile {
  artistHandle: string;
  artistName: string;
  avatar: string;
  bio: string;
  city: string;
  ageCategory: AgeCategoryType;
  totalArtworks: number;
  totalLikes: number;
  totalVotes: number;
  competitionsWon: number;
  highestRank: string;
  followers: number;
  isFollowing?: boolean;
  trophies: {
    id: string;
    competitionTitle: string;
    rank: number;
    date: string;
    prize: string;
    icon: string;
  }[];
}
