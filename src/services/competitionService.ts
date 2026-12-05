import {
  CompetitionItem,
  ContestEntry,
  ContestComment,
  ArtistProfile,
  COMPETITION_CATEGORIES,
} from '../types/competition';

const STORAGE_KEY_COMPS = 'trending_competitions_v1';
const STORAGE_KEY_ENTRIES = 'trending_contest_entries_v1';
const STORAGE_KEY_COMMENTS = 'trending_contest_comments_v1';
const STORAGE_KEY_USER_VOTES = 'trending_user_voted_entries_v1';
const STORAGE_KEY_USER_LIKES = 'trending_user_liked_entries_v1';

// Initial realistic competition datasets
export const INITIAL_COMPETITIONS: CompetitionItem[] = [
  {
    id: 'comp_1',
    title: 'India Drawing & Painting Competition 2026',
    titleHindi: 'अखिल भारतीय चित्रकला व पेंटिंग महाकुंभ 🎨',
    category: 'drawing',
    theme: 'प्रकृति, भगवान व भारतीय धरोहर',
    bannerUrl: 'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=1200&auto=format&fit=crop&q=80',
    entryType: 'FREE',
    entryCoins: 0,
    sponsorName: 'Camlin Art & Trending Foundation',
    sponsorLogo: '🎨',
    totalPrizeInr: 25000,
    totalPrizeCoins: 250000,
    prizeDistribution: [
      { rank: 1, label: '🥇 1st Prize Winner', inr: 12500, coins: 125000, trophy: '🏆 National Gold Trophy + Cash ₹12,500' },
      { rank: 2, label: '🥈 2nd Prize Runner-up', inr: 7500, coins: 75000, trophy: '🥈 Silver Trophy + Cash ₹7,500' },
      { rank: 3, label: '🥉 3rd Prize Third Place', inr: 3000, coins: 30000, trophy: '🥉 Bronze Trophy + Cash ₹3,000' },
      { rank: 4, label: '🎖️ Top 10 Consolation', inr: 2000, coins: 20000, trophy: '📜 Star Artist Certificate + 20,000 Coins' },
    ],
    participantsCount: 50000,
    totalVotes: 348290,
    startDate: '2026-10-01',
    endDate: '2026-10-15',
    isWeekly: true,
    isOfficial: true,
    status: 'ACTIVE',
    rules: [
      'कलाकार अपना वास्तविक हाथ से बना (Handmade) या कैनवास चित्र ही अपलोड करें।',
      'नाम, आयु वर्ग (Kids/Youth/Open) और चित्र का शीर्षक अनिवार्य है।',
      'पब्लिक वोटिंग और लाइक्स के आधार पर लाइव नेशनल रैंकिंग तय होगी।',
      'विजेता को गोल्ड ट्रॉफी, डिजिटल प्रमाणपत्र और सीधे UPI/Paytm कैश रिवॉर्ड मिलेगा।',
    ],
  },
  {
    id: 'comp_2',
    title: 'Deshbhakti Bharat Mahotsav Competition',
    titleHindi: '🇮🇳 राष्ट्रीय देशभक्ति टैलेंट प्रतियोगिता',
    category: 'deshbhakti',
    theme: 'मेरा भारत महान, तिरंगा व वीर जवान',
    bannerUrl: 'https://images.unsplash.com/photo-1532375810709-75b1da00537c?w=1200&auto=format&fit=crop&q=80',
    entryType: 'FREE',
    entryCoins: 0,
    sponsorName: 'Bharat Vikas Parishad',
    sponsorLogo: '🇮🇳',
    totalPrizeInr: 50000,
    totalPrizeCoins: 500000,
    prizeDistribution: [
      { rank: 1, label: '🥇 Rashtriya Gaurav Award', inr: 25000, coins: 250000, trophy: '🏆 Bharat Gaurav Trophy + ₹25,000 Cash' },
      { rank: 2, label: '🥈 Tiranga Star Award', inr: 15000, coins: 150000, trophy: '🥈 Silver Shield + ₹15,000 Cash' },
      { rank: 3, label: '🥉 Yuva Deshbhakt Award', inr: 10000, coins: 100000, trophy: '🥉 Bronze Shield + ₹10,000 Cash' },
    ],
    participantsCount: 72400,
    totalVotes: 612800,
    startDate: '2026-10-01',
    endDate: '2026-10-20',
    isWeekly: true,
    isOfficial: true,
    status: 'ACTIVE',
    rules: [
      'देशभक्ति आधारित चित्रकला, कविता, गायन, या क्राफ्ट प्रस्तुत करें।',
      'सच्चे देशभक्त कलाकारों को पूरे भारत की पब्लिक लाइव वोट करेगी।',
      'विजेता को राष्ट्रीय गौरव ई-सर्टिफिकेट और नकद पुरस्कार दिया जाएगा।',
    ],
  },
  {
    id: 'comp_3',
    title: 'Daily Pencil Sketch Battle ✏️',
    titleHindi: 'दैनिक पेंसिल स्केच व शेडिंग मुकाबला',
    category: 'sketch',
    theme: 'Portrait / चेहरे की जीवंत अभिव्यक्ति',
    bannerUrl: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=1200&auto=format&fit=crop&q=80',
    entryType: 'FREE',
    entryCoins: 0,
    sponsorName: 'Graphite Club India',
    sponsorLogo: '✏️',
    totalPrizeInr: 5000,
    totalPrizeCoins: 50000,
    prizeDistribution: [
      { rank: 1, label: '🥇 Daily Sketch Champ', inr: 2500, coins: 25000, trophy: '🏆 Daily Champ Crown + 25,000 Coins' },
      { rank: 2, label: '🥈 2nd Place', inr: 1500, coins: 15000, trophy: '🥈 15,000 Coins' },
      { rank: 3, label: '🥉 3rd Place', inr: 1000, coins: 10000, trophy: '🥉 10,000 Coins' },
    ],
    participantsCount: 18500,
    totalVotes: 98400,
    startDate: '2026-10-06',
    endDate: '2026-10-07',
    isDaily: true,
    isOfficial: true,
    status: 'ACTIVE',
    rules: [
      'रोजाना 24 घंटे का मुकाबला।',
      'शाम 8 बजे सबसे ज्यादा वोट्स पाने वाला चित्र विजेता घोषित होगा।',
      'विजेता के खाते में तुरंत कॉइन्स क्रेडिट होंगे।',
    ],
  },
  {
    id: 'comp_4',
    title: 'Sur Sangam All-India Singing Star 🎤',
    titleHindi: 'सुर संगम अखिल भारतीय गायन प्रतियोगिता',
    category: 'singing',
    theme: 'लोकगीत, क्लासिकल व बॉलीवुड सुर',
    bannerUrl: 'https://images.unsplash.com/photo-1516280440614-37939bbacd81?w=1200&auto=format&fit=crop&q=80',
    entryType: 'PREMIUM',
    entryCoins: 50,
    sponsorName: 'Nirvana Audio Studio',
    sponsorLogo: '🎧',
    totalPrizeInr: 35000,
    totalPrizeCoins: 350000,
    prizeDistribution: [
      { rank: 1, label: '🥇 Voice of India', inr: 20000, coins: 200000, trophy: '🏆 Golden Mike Trophy + ₹20,000' },
      { rank: 2, label: '🥈 Silver Melody', inr: 10000, coins: 100000, trophy: '🥈 Silver Mike + ₹10,000' },
      { rank: 3, label: '🥉 Bronze Melody', inr: 5000, coins: 50000, trophy: '🥉 Bronze Mike + ₹5,000' },
    ],
    participantsCount: 31200,
    totalVotes: 245000,
    startDate: '2026-10-02',
    endDate: '2026-10-18',
    isWeekly: true,
    isOfficial: true,
    status: 'ACTIVE',
    rules: [
      'अपनी आवाज में रिकॉर्ड किया हुआ ऑडियो या वीडियो अपलोड करें।',
      'एंट्री फीस मात्र 50 कॉइन्स (प्रीमियम महा-मुकाबला)।',
      'टॉप 10 गायकों को ऑफिशियल म्यूजिक लेबल में फीचर किया जाएगा।',
    ],
  },
  {
    id: 'comp_5',
    title: 'India Street Dance & Hip-hop Championship 💃',
    titleHindi: 'इंडिया स्ट्रीट डांस व हिपहॉप चैम्पियनशिप',
    category: 'dance',
    theme: 'फ्रीस्टाइल, हुकस्टेप्स और ऊर्जावान डांस',
    bannerUrl: 'https://images.unsplash.com/photo-1547153760-18fc86324498?w=1200&auto=format&fit=crop&q=80',
    entryType: 'FREE',
    entryCoins: 0,
    sponsorName: 'Red Bull Dance Lab',
    sponsorLogo: '🔥',
    totalPrizeInr: 40000,
    totalPrizeCoins: 400000,
    prizeDistribution: [
      { rank: 1, label: '🥇 Best Dancer Trophy', inr: 22000, coins: 220000, trophy: '🏆 Golden Dance Shoes Trophy + ₹22,000' },
      { rank: 2, label: '🥈 Runner Up', inr: 12000, coins: 120000, trophy: '🥈 Silver Dance Trophy + ₹12,000' },
      { rank: 3, label: '🥉 3rd Place', inr: 6000, coins: 60000, trophy: '🥉 Bronze Dance Trophy + ₹6,000' },
    ],
    participantsCount: 42100,
    totalVotes: 389400,
    startDate: '2026-10-01',
    endDate: '2026-10-17',
    isWeekly: true,
    isOfficial: true,
    status: 'ACTIVE',
    rules: [
      '15 से 60 सेकंड का हाई एनर्जी डांस वीडियो क्लिप सबमिट करें।',
      'पब्लिक लाइक्स और वोट्स द्वारा रैंकिंग अपडेट होगी।',
    ],
  },
  {
    id: 'comp_6',
    title: 'Art & Craft DIY Handmade Wonders 🖌️',
    titleHindi: 'कला और शिल्प - हस्तनिर्मित अनोखी कला',
    category: 'craft',
    theme: 'रंगोली, क्ले मॉडलिंग व हैंडीक्राफ्ट',
    bannerUrl: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=1200&auto=format&fit=crop&q=80',
    entryType: 'FREE',
    entryCoins: 0,
    sponsorName: 'CraftVatika Heritage',
    sponsorLogo: '✂️',
    totalPrizeInr: 15000,
    totalPrizeCoins: 150000,
    prizeDistribution: [
      { rank: 1, label: '🥇 Master Crafter', inr: 8000, coins: 80000, trophy: '🏆 Master Crafter Shield + ₹8,000' },
      { rank: 2, label: '🥈 2nd Place', inr: 4500, coins: 45000, trophy: '🥈 Silver Crafter + ₹4,500' },
      { rank: 3, label: '🥉 3rd Place', inr: 2500, coins: 25000, trophy: '🥉 25,000 Coins' },
    ],
    participantsCount: 24000,
    totalVotes: 158900,
    startDate: '2026-10-03',
    endDate: '2026-10-16',
    isWeekly: true,
    isOfficial: true,
    status: 'ACTIVE',
    rules: [
      'घर पर हाथ से बनाई गई सुंदर कलाकृति या रंगोली का स्पष्ट फोटो पोस्ट करें।',
      'कलाकार अपनी उम्र और इस्तेमाल की गई सामग्री का विवरण दे सकता है।',
    ],
  },
];

// Initial realistic entries for comp_1 and comp_2 matching the exact user specification:
// 🥇 #1 Rahul — 25,430 Votes
// 🥈 #2 Aman — 23,810 Votes
// 🥉 #3 Ravi — 21,500 Votes
// 4 Priya — 18,920 Votes
export const INITIAL_ENTRIES: ContestEntry[] = [
  {
    id: 'entry_1',
    entryNumber: '#IND-DRAW-25430',
    competitionId: 'comp_1',
    competitionTitle: 'India Drawing & Painting Competition 2026',
    title: 'श्री राम दरबार - दिव्य जलरंग व सोने की आभा',
    artistName: 'Rahul Sharma',
    artistHandle: 'rahul_artist',
    artistAvatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
    ageCategory: '15-25 Youth',
    city: 'Ayodhya, UP',
    mediaUrl: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?w=900&auto=format&fit=crop&q=80',
    mediaType: 'IMAGE',
    description: 'कैनवास पर जलरंग और प्राकृतिक रंगों से 14 दिनों की कड़ी मेहनत से तैयार की गई श्रीराम दरबार की पावन पेंटिंग।',
    votes: 25430,
    likes: 12500,
    commentsCount: 1420,
    sharesCount: 3890,
    rank: 1,
    isWinner: true,
    winnerBadge: 'FIRST',
    createdAt: Date.now() - 86400000 * 5,
  },
  {
    id: 'entry_2',
    entryNumber: '#IND-DRAW-23810',
    competitionId: 'comp_1',
    competitionTitle: 'India Drawing & Painting Competition 2026',
    title: 'बनारस अस्सी घाट सुबह की छटा',
    artistName: 'Aman Verma',
    artistHandle: 'aman_sketches',
    artistAvatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80',
    ageCategory: '15-25 Youth',
    city: 'Varanasi, UP',
    mediaUrl: 'https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?w=900&auto=format&fit=crop&q=80',
    mediaType: 'IMAGE',
    description: 'गंगा आरती और सुबह की सुनहरी धूप के रंगों का जीवंत चित्रण। सभी कला प्रेमियों का बहुत-बहुत धन्यवाद!',
    votes: 23810,
    likes: 10800,
    commentsCount: 980,
    sharesCount: 2650,
    rank: 2,
    isWinner: true,
    winnerBadge: 'SECOND',
    createdAt: Date.now() - 86400000 * 4,
  },
  {
    id: 'entry_3',
    entryNumber: '#IND-DRAW-21500',
    competitionId: 'comp_1',
    competitionTitle: 'India Drawing & Painting Competition 2026',
    title: 'हिमालय की शांत वादियां व प्रकृति',
    artistName: 'Ravi Kumar',
    artistHandle: 'ravi_arts_in',
    artistAvatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    ageCategory: '25+ Open',
    city: 'Dehradun, UK',
    mediaUrl: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=900&auto=format&fit=crop&q=80',
    mediaType: 'IMAGE',
    description: 'पहाड़ों की सुंदरता, बहती नदी और देवदार के पेड़ों का प्राकृतिक ऑयल पेंटिंग दृश्य।',
    votes: 21500,
    likes: 9600,
    commentsCount: 760,
    sharesCount: 1840,
    rank: 3,
    isWinner: true,
    winnerBadge: 'THIRD',
    createdAt: Date.now() - 86400000 * 4,
  },
  {
    id: 'entry_4',
    entryNumber: '#IND-DRAW-18920',
    competitionId: 'comp_1',
    competitionTitle: 'India Drawing & Painting Competition 2026',
    title: 'राजस्थानी संस्कृति और नारी सौंदर्य',
    artistName: 'Priya Singh',
    artistHandle: 'priya_finearts',
    artistAvatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    ageCategory: '15-25 Youth',
    city: 'Jaipur, RJ',
    mediaUrl: 'https://images.unsplash.com/photo-1579783901586-d88db74b4fe4?w=900&auto=format&fit=crop&q=80',
    mediaType: 'IMAGE',
    description: 'रंग-बिरंगी चुनरी, पारंपरिक आभूषण और मांडणा कला का मनमोहक रूप। कृपया वोट और लाइक करें!',
    votes: 18920,
    likes: 8900,
    commentsCount: 650,
    sharesCount: 1420,
    rank: 4,
    createdAt: Date.now() - 86400000 * 3,
  },
  {
    id: 'entry_5',
    entryNumber: '#IND-DRAW-16400',
    competitionId: 'comp_1',
    competitionTitle: 'India Drawing & Painting Competition 2026',
    title: 'वर्षा ऋतु और मयूर नृत्य (वाटरकलर)',
    artistName: 'Aarav Patel',
    artistHandle: 'aarav_creative',
    artistAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    ageCategory: '6-14 Kids',
    city: 'Ahmedabad, GJ',
    mediaUrl: 'https://images.unsplash.com/photo-1579783928621-7a13d66a62d1?w=900&auto=format&fit=crop&q=80',
    mediaType: 'IMAGE',
    description: 'उम्र 12 वर्ष। बारिश के मौसम में नाचते हुए मोर का पानी के रंगों से बनाया गया चित्र।',
    votes: 16400,
    likes: 7200,
    commentsCount: 510,
    sharesCount: 1100,
    rank: 5,
    createdAt: Date.now() - 86400000 * 3,
  },
  {
    id: 'entry_6',
    entryNumber: '#IND-DRAW-14250',
    competitionId: 'comp_1',
    competitionTitle: 'India Drawing & Painting Competition 2026',
    title: 'गणपति बप्पा मोरया - ऐक्रेलिक कैनवास आर्ट',
    artistName: 'Sneha Deshmukh',
    artistHandle: 'sneha_canvas',
    artistAvatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
    ageCategory: '15-25 Youth',
    city: 'Pune, MH',
    mediaUrl: 'https://images.unsplash.com/photo-1582561424760-0321d75e81fa?w=900&auto=format&fit=crop&q=80',
    mediaType: 'IMAGE',
    description: 'विघ्नहर्ता भगवान गणेश जी का ऐक्रेलिक रंगों से भक्तिमय रूप। आपके सभी वोटों के लिए आभार।',
    votes: 14250,
    likes: 6800,
    commentsCount: 420,
    sharesCount: 950,
    rank: 6,
    createdAt: Date.now() - 86400000 * 2,
  },
  {
    id: 'entry_7',
    entryNumber: '#IND-DESH-38400',
    competitionId: 'comp_2',
    competitionTitle: 'Deshbhakti Bharat Mahotsav Competition',
    title: 'माँ भारती और तिरंगे की शान 🇮🇳',
    artistName: 'Captain Ankit Verma',
    artistHandle: 'ankit_patriot',
    artistAvatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80',
    ageCategory: '15-25 Youth',
    city: 'Lucknow, UP',
    mediaUrl: 'https://images.unsplash.com/photo-1532375810709-75b1da00537c?w=900&auto=format&fit=crop&q=80',
    mediaType: 'IMAGE',
    description: 'सरहदों पर तैनात हमारे वीर जवानों और तिरंगे के गौरव को समर्पित अद्भुत कलाकृति। जय हिन्द!',
    votes: 38400,
    likes: 21900,
    commentsCount: 2840,
    sharesCount: 6500,
    rank: 1,
    isWinner: true,
    winnerBadge: 'FIRST',
    createdAt: Date.now() - 86400000 * 4,
  },
  {
    id: 'entry_8',
    entryNumber: '#IND-SKT-15200',
    competitionId: 'comp_3',
    competitionTitle: 'Daily Pencil Sketch Battle ✏️',
    title: 'बुजुर्ग किसान के चेहरे की झुर्रियां व मुस्कान',
    artistName: 'Mohit Soni',
    artistHandle: 'mohit_sketches',
    artistAvatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80',
    ageCategory: '15-25 Youth',
    city: 'Bhopal, MP',
    mediaUrl: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=900&auto=format&fit=crop&q=80',
    mediaType: 'IMAGE',
    description: '8B व 2B पेंसिल से बनाया गया रियलिस्टिक शेडिंग पोर्ट्रेट। एक अन्नदाता की तपस्या।',
    votes: 15200,
    likes: 8100,
    commentsCount: 610,
    sharesCount: 1340,
    rank: 1,
    isWinner: true,
    winnerBadge: 'FIRST',
    createdAt: Date.now() - 3600000 * 12,
  },
];

export const INITIAL_ARTIST_PROFILES: Record<string, ArtistProfile> = {
  rahul_artist: {
    artistHandle: 'rahul_artist',
    artistName: 'Rahul Sharma',
    avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
    bio: '🎨 Fine Arts Gold Medalist • Canvas & Watercolor Specialist • Proud Indian Artist',
    city: 'Ayodhya, UP',
    ageCategory: '15-25 Youth',
    totalArtworks: 48,
    totalLikes: 145000,
    totalVotes: 320000,
    competitionsWon: 7,
    highestRank: '🥇 #1 All India Rank',
    followers: 68400,
    trophies: [
      { id: 'tr_1', competitionTitle: 'India Drawing & Painting 2026', rank: 1, date: 'Oct 2026', prize: '₹12,500 Cash', icon: '🏆' },
      { id: 'tr_2', competitionTitle: 'Ramotsav Canvas Festival', rank: 1, date: 'Aug 2026', prize: '₹20,000 Cash', icon: '🥇' },
      { id: 'tr_3', competitionTitle: 'National Youth Art Mela', rank: 2, date: 'May 2026', prize: '₹10,000 Cash', icon: '🥈' },
    ],
  },
  aman_sketches: {
    artistHandle: 'aman_sketches',
    artistName: 'Aman Verma',
    avatar: 'https://images.unsplash.com/photo-1570295999919-56ceb5ecca61?w=150&auto=format&fit=crop&q=80',
    bio: '🖌️ Banaras based Watercolorist • Heritage Lover • Daily Art Creator',
    city: 'Varanasi, UP',
    ageCategory: '15-25 Youth',
    totalArtworks: 34,
    totalLikes: 98000,
    totalVotes: 210000,
    competitionsWon: 4,
    highestRank: '🥈 #2 All India Rank',
    followers: 42100,
    trophies: [
      { id: 'tr_4', competitionTitle: 'Ganga Heritage Art Fest', rank: 1, date: 'Sep 2026', prize: '₹15,000 Cash', icon: '🏆' },
      { id: 'tr_5', competitionTitle: 'India Drawing 2026', rank: 2, date: 'Oct 2026', prize: '₹7,500 Cash', icon: '🥈' },
    ],
  },
  ravi_arts_in: {
    artistHandle: 'ravi_arts_in',
    artistName: 'Ravi Kumar',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    bio: '🏔️ Landscape & Mountain Painter • Nature Lover • Visual Storyteller',
    city: 'Dehradun, UK',
    ageCategory: '25+ Open',
    totalArtworks: 52,
    totalLikes: 112000,
    totalVotes: 245000,
    competitionsWon: 5,
    highestRank: '🥉 #3 All India Rank',
    followers: 51200,
    trophies: [
      { id: 'tr_6', competitionTitle: 'Pahadi Visual Arts Cup', rank: 1, date: 'Jul 2026', prize: '₹18,000 Cash', icon: '🏆' },
      { id: 'tr_7', competitionTitle: 'India Drawing 2026', rank: 3, date: 'Oct 2026', prize: '₹3,000 Cash', icon: '🥉' },
    ],
  },
};

export class CompetitionService {
  // Load competitions
  static getCompetitions(): CompetitionItem[] {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_COMPS);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch {}
    localStorage.setItem(STORAGE_KEY_COMPS, JSON.stringify(INITIAL_COMPETITIONS));
    return INITIAL_COMPETITIONS;
  }

  // Save competitions
  static saveCompetitions(comps: CompetitionItem[]) {
    try {
      localStorage.setItem(STORAGE_KEY_COMPS, JSON.stringify(comps));
    } catch {}
  }

  // Load contest entries
  static getEntries(competitionId?: string): ContestEntry[] {
    let entries: ContestEntry[] = INITIAL_ENTRIES;
    try {
      const stored = localStorage.getItem(STORAGE_KEY_ENTRIES);
      if (stored) {
        entries = JSON.parse(stored);
      } else {
        localStorage.setItem(STORAGE_KEY_ENTRIES, JSON.stringify(INITIAL_ENTRIES));
      }
    } catch {}

    const userVotes = this.getUserVotedEntryIds();
    const userLikes = this.getUserLikedEntryIds();

    const mapped = entries.map((e) => ({
      ...e,
      hasUserVoted: userVotes.has(e.id),
      hasUserLiked: userLikes.has(e.id),
    }));

    if (competitionId) {
      return this.sortAndRank(mapped.filter((e) => e.competitionId === competitionId));
    }
    return this.sortAndRank(mapped);
  }

  // Sort and assign live rankings (1, 2, 3...)
  static sortAndRank(entries: ContestEntry[]): ContestEntry[] {
    const sorted = [...entries].sort((a, b) => b.votes - a.votes);
    return sorted.map((entry, idx) => {
      const rank = idx + 1;
      let winnerBadge: 'FIRST' | 'SECOND' | 'THIRD' | undefined = undefined;
      if (rank === 1) winnerBadge = 'FIRST';
      else if (rank === 2) winnerBadge = 'SECOND';
      else if (rank === 3) winnerBadge = 'THIRD';

      return {
        ...entry,
        rank,
        isWinner: rank <= 3,
        winnerBadge,
      };
    });
  }

  // Save entries
  static saveEntries(entries: ContestEntry[]) {
    try {
      localStorage.setItem(STORAGE_KEY_ENTRIES, JSON.stringify(entries));
    } catch {}
  }

  // User Voted Set
  static getUserVotedEntryIds(): Set<string> {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_USER_VOTES);
      if (stored) {
        return new Set(JSON.parse(stored));
      }
    } catch {}
    return new Set<string>();
  }

  // User Liked Set
  static getUserLikedEntryIds(): Set<string> {
    try {
      const stored = localStorage.getItem(STORAGE_KEY_USER_LIKES);
      if (stored) {
        return new Set(JSON.parse(stored));
      }
    } catch {}
    return new Set<string>();
  }

  // Vote for an entry
  static voteForEntry(entryId: string): { success: boolean; newVotes: number; alreadyVoted: boolean; entry?: ContestEntry } {
    const userVotes = this.getUserVotedEntryIds();
    if (userVotes.has(entryId)) {
      return { success: false, newVotes: 0, alreadyVoted: true };
    }

    const allEntries = this.getEntries();
    const target = allEntries.find((e) => e.id === entryId);
    if (!target) return { success: false, newVotes: 0, alreadyVoted: false };

    target.votes += 1;
    userVotes.add(entryId);
    try {
      localStorage.setItem(STORAGE_KEY_USER_VOTES, JSON.stringify(Array.from(userVotes)));
    } catch {}

    const reRanked = this.sortAndRank(allEntries);
    this.saveEntries(reRanked);

    const updatedEntry = reRanked.find((e) => e.id === entryId);
    return {
      success: true,
      newVotes: updatedEntry?.votes || target.votes,
      alreadyVoted: false,
      entry: updatedEntry,
    };
  }

  // Like an entry
  static toggleLikeEntry(entryId: string): { isLiked: boolean; newLikes: number } {
    const userLikes = this.getUserLikedEntryIds();
    const allEntries = this.getEntries();
    const target = allEntries.find((e) => e.id === entryId);
    if (!target) return { isLiked: false, newLikes: 0 };

    let isLiked = false;
    if (userLikes.has(entryId)) {
      userLikes.delete(entryId);
      target.likes = Math.max(0, target.likes - 1);
      isLiked = false;
    } else {
      userLikes.add(entryId);
      target.likes += 1;
      isLiked = true;
    }

    try {
      localStorage.setItem(STORAGE_KEY_USER_LIKES, JSON.stringify(Array.from(userLikes)));
    } catch {}

    this.saveEntries(allEntries);
    return { isLiked, newLikes: target.likes };
  }

  // Share an entry (+5 votes boost)
  static shareEntry(entryId: string): number {
    const allEntries = this.getEntries();
    const target = allEntries.find((e) => e.id === entryId);
    if (!target) return 0;

    target.sharesCount = (target.sharesCount || 0) + 1;
    target.votes += 3; // Sharing adds +3 public support votes!
    const reRanked = this.sortAndRank(allEntries);
    this.saveEntries(reRanked);
    return target.sharesCount;
  }

  // Submit new Contest Entry
  static submitEntry(entry: Omit<ContestEntry, 'id' | 'entryNumber' | 'votes' | 'likes' | 'commentsCount' | 'sharesCount' | 'rank' | 'createdAt'>): ContestEntry {
    const allEntries = this.getEntries();
    const randomNum = Math.floor(10000 + Math.random() * 90000);
    const newEntry: ContestEntry = {
      ...entry,
      id: `entry_${Date.now()}`,
      entryNumber: `#IND-${entry.competitionId.toUpperCase()}-${randomNum}`,
      votes: 1, // Author's first self-vote
      likes: 1,
      commentsCount: 0,
      sharesCount: 0,
      rank: allEntries.length + 1,
      createdAt: Date.now(),
      hasUserVoted: true,
      hasUserLiked: true,
    };

    allEntries.unshift(newEntry);
    const reRanked = this.sortAndRank(allEntries);
    this.saveEntries(reRanked);

    // Update competition participant count
    const comps = this.getCompetitions();
    const comp = comps.find((c) => c.id === entry.competitionId);
    if (comp) {
      comp.participantsCount += 1;
      this.saveCompetitions(comps);
    }

    return newEntry;
  }

  // Create new Competition
  static createCompetition(compData: Omit<CompetitionItem, 'id' | 'participantsCount' | 'totalVotes' | 'startDate' | 'status'>): CompetitionItem {
    const comps = this.getCompetitions();
    const newComp: CompetitionItem = {
      ...compData,
      id: `comp_${Date.now()}`,
      participantsCount: 1,
      totalVotes: 0,
      startDate: new Date().toISOString().split('T')[0],
      status: 'ACTIVE',
    };
    comps.unshift(newComp);
    this.saveCompetitions(comps);
    return newComp;
  }

  // Comments for Entry
  static getComments(entryId: string): ContestComment[] {
    try {
      const stored = localStorage.getItem(`${STORAGE_KEY_COMMENTS}_${entryId}`);
      if (stored) {
        return JSON.parse(stored);
      }
    } catch {}

    // Default sample comments
    const initialComments: ContestComment[] = [
      {
        id: 'c_1',
        entryId,
        userName: 'Pooja Sharma',
        userHandle: 'pooja_art',
        userAvatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
        text: 'अद्भुत चित्रकला! रंगों का संयोजन और शेडिंग बेहद मनमोहक है। मेरी तरफ से पक्का वोट! 🌟❤️',
        time: '15m ago',
        likes: 34,
      },
      {
        id: 'c_2',
        entryId,
        userName: 'Vikram Rajput',
        userHandle: 'vikram_raj',
        userAvatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
        text: 'National Level Winner बनने के पूरे लक्षण हैं इस पेंटिंग में। शानदार प्रतिभा! 👏🔥',
        time: '1h ago',
        likes: 19,
      },
    ];

    try {
      localStorage.setItem(`${STORAGE_KEY_COMMENTS}_${entryId}`, JSON.stringify(initialComments));
    } catch {}
    return initialComments;
  }

  static addComment(entryId: string, text: string, userName: string, userHandle: string, userAvatar?: string): ContestComment {
    const comments = this.getComments(entryId);
    const newComment: ContestComment = {
      id: `c_${Date.now()}`,
      entryId,
      userName,
      userHandle,
      userAvatar: userAvatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      text,
      time: 'Just now',
      likes: 0,
    };
    comments.unshift(newComment);
    try {
      localStorage.setItem(`${STORAGE_KEY_COMMENTS}_${entryId}`, JSON.stringify(comments));
    } catch {}

    // Update entry comment count
    const allEntries = this.getEntries();
    const target = allEntries.find((e) => e.id === entryId);
    if (target) {
      target.commentsCount = (target.commentsCount || 0) + 1;
      this.saveEntries(allEntries);
    }

    return newComment;
  }

  // Artist Profile
  static getArtistProfile(handle: string, fallbackName?: string): ArtistProfile {
    if (INITIAL_ARTIST_PROFILES[handle]) {
      return INITIAL_ARTIST_PROFILES[handle];
    }

    const allEntries = this.getEntries();
    const userEntries = allEntries.filter((e) => e.artistHandle === handle);
    const totalVotes = userEntries.reduce((sum, e) => sum + e.votes, 0);
    const totalLikes = userEntries.reduce((sum, e) => sum + e.likes, 0);
    const wins = userEntries.filter((e) => e.rank <= 3).length;
    const bestRank = userEntries.length > 0 ? Math.min(...userEntries.map((e) => e.rank)) : 0;

    return {
      artistHandle: handle,
      artistName: fallbackName || handle,
      avatar: userEntries[0]?.artistAvatar || 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      bio: '🎨 Creative Artist on Trending • Participating in All-India Competitions',
      city: userEntries[0]?.city || 'India',
      ageCategory: userEntries[0]?.ageCategory || '15-25 Youth',
      totalArtworks: userEntries.length || 1,
      totalLikes: totalLikes || 120,
      totalVotes: totalVotes || 350,
      competitionsWon: wins,
      highestRank: bestRank > 0 ? `#${bestRank} National Rank` : 'Rising Star',
      followers: 1250,
      trophies: userEntries
        .filter((e) => e.rank <= 3)
        .map((e, idx) => ({
          id: `tr_gen_${idx}`,
          competitionTitle: e.competitionTitle,
          rank: e.rank,
          date: '2026',
          prize: e.rank === 1 ? '1st Winner Trophy' : e.rank === 2 ? '2nd Runner-up' : '3rd Place',
          icon: e.rank === 1 ? '🏆' : e.rank === 2 ? '🥈' : '🥉',
        })),
    };
  }
}
