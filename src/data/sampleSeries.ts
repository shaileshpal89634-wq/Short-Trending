import { PostItem, ShortSeries, ShortSeriesEpisode } from '../types';

const SAMPLE_VIDEO_POOL = [
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerJoy.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerMeltdowns.mp4',
  'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/WeAreGoingOnBullrun.mp4',
];

function buildEpisodes(
  seriesId: string,
  count: number,
  posterUrl: string,
  chapterTitles: string[]
): ShortSeriesEpisode[] {
  return Array.from({ length: count }, (_, idx) => {
    const epNum = idx + 1;
    const durSec = 95 + ((idx * 17) % 110); // 1:35 to 3:25 vertical micro-episodes
    const mins = Math.floor(durSec / 60);
    const secs = durSec % 60;
    const baseTitle = chapterTitles[idx % chapterTitles.length];
    return {
      id: `${seriesId}_ep_${epNum}`,
      episodeNumber: epNum,
      title: epNum <= chapterTitles.length ? baseTitle : `${baseTitle} (Part ${Math.ceil(epNum / chapterTitles.length)})`,
      durationLabel: `${mins}:${secs < 10 ? '0' : ''}${secs}`,
      durationSec: durSec,
      videoUrl: SAMPLE_VIDEO_POOL[idx % SAMPLE_VIDEO_POOL.length],
      thumbnailUrl: posterUrl,
      views: Math.max(1200, Math.round(145000 / (1 + idx * 0.14))),
      likes: Math.max(180, Math.round(16800 / (1 + idx * 0.16))),
    };
  });
}

const POSTER_BILLIONAIRE = '/src/assets/images/series_billionaire_secret_1795789472646.jpg';
const POSTER_CRIME = '/src/assets/images/series_crime_thriller_1795789473086.jpg';
const POSTER_FAMILY = '/src/assets/images/series_royal_family_1795789474042.jpg';
const POSTER_HORROR = '/src/assets/images/series_midnight_horror_1795789473369.jpg';

export const INITIAL_SHORT_SERIES: ShortSeries[] = [
  {
    id: 'series_billionaire_secret',
    title: 'The Secret Billionaire Husband',
    hindiTitle: 'करोड़पति पति का अनजाना सच',
    genre: 'CEO & Billionaire',
    language: 'Hindi',
    description:
      'एक साधारण सी लड़की की शादी गलती से शहर के सबसे बड़े अरबपति CEO से हो जाती है। क्या सच सामने आने पर रिश्ता टिक पाएगा?',
    posterUrl: POSTER_BILLIONAIRE,
    creatorHandle: 'kukudrama_originals',
    creatorName: 'Kuku Drama Studio',
    totalEpisodes: 60,
    totalViews: 4850000,
    rating: '4.9',
    isNew: true,
    isHot: true,
    createdAt: Date.now() - 1000 * 60 * 60 * 4,
    episodes: buildEpisodes('series_billionaire_secret', 60, POSTER_BILLIONAIRE, [
      'अधूरा कॉन्ट्रैक्ट और पहली मुलाकात',
      'ऑफिस में सबके सामने बेइज्जती',
      'बारिश की रात और बड़ा राज़',
      'असली मालिक की एंट्री',
      'दुश्मन की नई चाल',
      'डिनर पार्टी में चौंकाने वाला खुलासा',
      'माँ का कंगन और पुराना वादा',
      'चेयरमैन का आखिरी फैसला',
      'एयरपोर्ट पर आखिरी रोक',
      'सच्चे प्यार की जीत',
    ]),
  },
  {
    id: 'series_crime_thriller',
    title: 'Mumbai Midnight File 404',
    hindiTitle: 'मुंबई मिडनाइट फाइल 404',
    genre: 'Thriller & Crime',
    language: 'Hindi',
    description:
      'अंधेरी बारिश की रात और एक लापता गवाह। इंस्पेक्टर विक्रम के पास सच खोजने के लिए सिर्फ 60 घंटे बचे हैं।',
    posterUrl: POSTER_CRIME,
    creatorHandle: 'noir_story_tv',
    creatorName: 'Story Noir Originals',
    totalEpisodes: 55,
    totalViews: 3290000,
    rating: '4.8',
    isHot: true,
    createdAt: Date.now() - 1000 * 60 * 60 * 14,
    episodes: buildEpisodes('series_crime_thriller', 55, POSTER_CRIME, [
      'बंद गोदाम में पहला सुराग',
      'कैमरे में कैद रहस्यमयी चेहरा',
      'आधी रात की अनजान कॉल',
      'अंडरवर्ल्ड का नया सिंडिकेट',
      'फर्जी पासपोर्ट का जाल',
      'गवाह की आखिरी डायरी',
      'सस्पेंशन और सीक्रेट मिशन',
      'डबल क्रॉस का खेल',
      'बंदरगाह पर फाइनल एनकाउंटर',
      'असली मास्टरमाइंड की गिरफ्तारी',
    ]),
  },
  {
    id: 'series_royal_family',
    title: 'Rajmahal Ki Bahu',
    hindiTitle: 'राजमहल की बहू',
    genre: 'Family & Sanskar',
    language: 'Hindi',
    description:
      'जयपुर की ऐतिहासिक हवेली, परंपरा और स्वाभिमान की जंग। मीरा कैसे बचाएगी अपने परिवार की इज़्ज़त और प्यार?',
    posterUrl: POSTER_FAMILY,
    creatorHandle: 'sanskar_reels',
    creatorName: 'Royal Haveli Studios',
    totalEpisodes: 52,
    totalViews: 2640000,
    rating: '4.9',
    isNew: true,
    createdAt: Date.now() - 1000 * 60 * 60 * 24,
    episodes: buildEpisodes('series_royal_family', 52, POSTER_FAMILY, [
      'हवेली में नई दुल्हन का स्वागत',
      'तिजोरी की चाबी और बड़ी परीक्षा',
      'दादी सा का सख्त नियम',
      'त्यौहार की रस्म में साज़िश',
      'पुराने वसीयत के कागज',
      'बेटे का कठिन फैसला',
      'गाँव के मंदिर में मन्नत',
      'परिवार का बंटवारा या एकता',
      'हवेली की असली वारिस',
      'नई सुबह और खुशियों की वापसी',
    ]),
  },
  {
    id: 'series_midnight_horror',
    title: 'Bhangarh Gate No. 7',
    hindiTitle: 'भानगढ़ गेट नंबर 7',
    genre: 'Horror & Mystery',
    language: 'Hindi',
    description:
      'सूरज ढलते ही बंद होने वाला शापित दरवाज़ा। चार दोस्तों की व्लॉगिंग ट्रिप कैसे बनी खौफनाक पहेली?',
    posterUrl: POSTER_HORROR,
    creatorHandle: 'raaz_series_in',
    creatorName: 'Raaz Drama Club',
    totalEpisodes: 50,
    totalViews: 1980000,
    rating: '4.7',
    createdAt: Date.now() - 1000 * 60 * 60 * 36,
    episodes: buildEpisodes('series_midnight_horror', 50, POSTER_HORROR, [
      'रात 12 बजे लालटेन की रोशनी',
      'बंद हवेली से आती पायल की आवाज़',
      'कैमरे में दिखी अनजान परछाई',
      'चौकीदार की अधूरी चेतावनी',
      'तहखाने का बंद ताला',
      '100 साल पुरानी तस्वीर का राज़',
      'बिना नेटवर्क का सन्नाटा',
      'अमावस्या की आखिरी रात',
      'शाप से मुक्ति का रास्ता',
      'भोर की पहली किरण',
    ]),
  },
];

// Featured episodes surfaced inside the main Feed/Reels under the new "Short Series" category
export const INITIAL_SERIES_FEED_POSTS: PostItem[] = [
  {
    id: 'post-series-1',
    user: 'kukudrama_originals',
    name: 'Kuku Drama Studio',
    avatar: POSTER_BILLIONAIRE,
    caption:
      '📺 Short Series Ep 1 (60 Episodes): करोड़पति पति का अनजाना सच — अधूरा कॉन्ट्रैक्ट और बारिश की रात! सभी 60 एपिसोड Short Series में देखें 🔥',
    tags: '#ShortSeries #KukuTVStyle #MicroDrama #HindiSeries #Ep1',
    likes: 112400,
    commentsCount: 2340,
    sharesCount: 14200,
    views: 890000,
    videoUrl: SAMPLE_VIDEO_POOL[0],
    imageUrl: POSTER_BILLIONAIRE,
    thumbnailUrl: POSTER_BILLIONAIRE,
    soundTitle: 'Romantic Rain Drama OST — Original Series Score',
    category: 'Short Series',
    seriesId: 'series_billionaire_secret',
    seriesTitle: 'The Secret Billionaire Husband',
    episodeNumber: 1,
    createdAt: Date.now() - 1000 * 60 * 8,
  },
  {
    id: 'post-series-2',
    user: 'noir_story_tv',
    name: 'Story Noir Originals',
    avatar: POSTER_CRIME,
    caption:
      '🕵️‍♂️ Short Series Ep 1 (55 Episodes): मुंबई मिडनाइट फाइल 404 — बंद गोदाम में पहला सुराग! Full 55-episode thriller binge now.',
    tags: '#ShortSeries #StoryTVStyle #CrimeThriller #HindiDrama',
    likes: 86500,
    commentsCount: 1510,
    sharesCount: 8900,
    views: 640000,
    videoUrl: SAMPLE_VIDEO_POOL[1],
    imageUrl: POSTER_CRIME,
    thumbnailUrl: POSTER_CRIME,
    soundTitle: 'Mumbai Midnight Suspense Score',
    category: 'Short Series',
    seriesId: 'series_crime_thriller',
    seriesTitle: 'Mumbai Midnight File 404',
    episodeNumber: 1,
    createdAt: Date.now() - 1000 * 60 * 22,
  },
  {
    id: 'post-series-3',
    user: 'sanskar_reels',
    name: 'Royal Haveli Studios',
    avatar: POSTER_FAMILY,
    caption:
      '👑 Short Series Ep 1 (52 Episodes): राजमहल की बहू — हवेली में नई दुल्हन की पहली परीक्षा! 52 episodes ready to watch.',
    tags: '#ShortSeries #FamilyDrama #HindiWebSeries #StoryTV',
    likes: 73200,
    commentsCount: 1180,
    sharesCount: 7400,
    views: 510000,
    videoUrl: SAMPLE_VIDEO_POOL[3],
    imageUrl: POSTER_FAMILY,
    thumbnailUrl: POSTER_FAMILY,
    soundTitle: 'Royal Haveli Sitar Theme',
    category: 'Short Series',
    seriesId: 'series_royal_family',
    seriesTitle: 'Rajmahal Ki Bahu',
    episodeNumber: 1,
    createdAt: Date.now() - 1000 * 60 * 40,
  },
];
