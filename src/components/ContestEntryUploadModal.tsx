import React, { useState, useRef } from 'react';
import {
  X,
  Upload,
  Camera,
  Sparkles,
  Trophy,
  Coins,
  CheckCircle2,
  Image as ImageIcon,
  MapPin,
  Palette,
  Info,
} from 'lucide-react';
import { CompetitionItem, AgeCategoryType, ContestEntry } from '../types/competition';
import { CompetitionService } from '../services/competitionService';

interface ContestEntryUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  competitions: CompetitionItem[];
  selectedCompetitionId?: string;
  currentUser: { username: string; name: string; avatar?: string; coins: number };
  onEntrySubmitted: (entry: ContestEntry) => void;
  onRewardCoins: (amount: number) => void;
  onToast: (msg: string, type?: 'success' | 'coin' | 'info' | 'error') => void;
}

const PRESET_ARTWORKS = [
  {
    title: 'श्री रामलला भव्य कैनवास',
    url: 'https://images.unsplash.com/photo-1579783902614-a3fb3927b675?w=900&auto=format&fit=crop&q=80',
    category: 'Drawing / Painting',
  },
  {
    title: 'गंगा आरती बनारस घाट',
    url: 'https://images.unsplash.com/photo-1578301978693-85fa9c0320b9?w=900&auto=format&fit=crop&q=80',
    category: 'Water Color',
  },
  {
    title: 'पेंसिल शेडिंग रियलिस्टिक स्केच',
    url: 'https://images.unsplash.com/photo-1513364776144-60967b0f800f?w=900&auto=format&fit=crop&q=80',
    category: 'Pencil Sketch',
  },
  {
    title: 'तिरंगा और राष्ट्रीय एकता 🇮🇳',
    url: 'https://images.unsplash.com/photo-1532375810709-75b1da00537c?w=900&auto=format&fit=crop&q=80',
    category: 'Deshbhakti',
  },
  {
    title: 'प्रकृति और शांत झील',
    url: 'https://images.unsplash.com/photo-1541701494587-cb58502866ab?w=900&auto=format&fit=crop&q=80',
    category: 'Nature Landscape',
  },
  {
    title: 'रंगोली व मांडणा पारंपरिक आर्ट',
    url: 'https://images.unsplash.com/photo-1513519245088-0e12902e5a38?w=900&auto=format&fit=crop&q=80',
    category: 'Art & Craft',
  },
];

export const ContestEntryUploadModal: React.FC<ContestEntryUploadModalProps> = ({
  isOpen,
  onClose,
  competitions,
  selectedCompetitionId,
  currentUser,
  onEntrySubmitted,
  onRewardCoins,
  onToast,
}) => {
  const [compId, setCompId] = useState<string>(selectedCompetitionId || competitions[0]?.id || 'comp_1');
  const [title, setTitle] = useState('');
  const [artistName, setArtistName] = useState(currentUser.name || 'Creative Artist');
  const [ageCategory, setAgeCategory] = useState<AgeCategoryType>('15-25 Youth');
  const [city, setCity] = useState('New Delhi');
  const [description, setDescription] = useState('');
  const [mediaUrl, setMediaUrl] = useState<string>(PRESET_ARTWORKS[0].url);
  const [mediaPreview, setMediaPreview] = useState<string | null>(PRESET_ARTWORKS[0].url);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  const targetCompetition = competitions.find((c) => c.id === compId) || competitions[0];

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const sizeMb = file.size / (1024 * 1024);
      if (sizeMb > 2048) {
        onToast(`फ़ाइल का आकार ${sizeMb.toFixed(1)} MB है! अधिकतम सीमा 2 GB (500MB+) है।`, 'error');
        return;
      }
      const url = URL.createObjectURL(file);
      setMediaUrl(url);
      setMediaPreview(url);
      onToast(`Art photo uploaded (${sizeMb.toFixed(1)} MB / 500MB+ Ready)! 🖼️`, 'success');
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      onToast('कृपया चित्र या प्रविष्टि का शीर्षक (Title) दर्ज करें!', 'error');
      return;
    }

    if (!mediaUrl) {
      onToast('कृपया अपनी कलाकृति या फोटो अपलोड करें!', 'error');
      return;
    }

    // Check entry coins if premium
    if (targetCompetition?.entryType === 'PREMIUM' && targetCompetition.entryCoins > 0) {
      if (currentUser.coins < targetCompetition.entryCoins) {
        onToast(
          `इस प्रीमियम प्रतियोगिता के लिए ${targetCompetition.entryCoins} कॉइन्स चाहिए। आपके पास ${currentUser.coins} कॉइन्स हैं।`,
          'error'
        );
        return;
      }
      onRewardCoins(-targetCompetition.entryCoins);
    }

    setIsSubmitting(true);

    const created = CompetitionService.submitEntry({
      competitionId: compId,
      competitionTitle: targetCompetition?.title || 'India Drawing Competition 2026',
      title: title.trim(),
      artistName: artistName.trim(),
      artistHandle: currentUser.username || 'artist_user',
      artistAvatar:
        currentUser.avatar ||
        'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150&auto=format&fit=crop&q=80',
      ageCategory,
      city: city.trim(),
      mediaUrl,
      mediaType: 'IMAGE',
      description: description.trim() || 'प्रतियोगिता में समर्पित मेरी मौलिक कलाकृति।',
    });

    // Reward creator +10 coins for participation
    onRewardCoins(10);
    onToast(`🎉 प्रविष्टि सफलतापूर्वक दर्ज! ${created.entryNumber} जनरेट हुआ (+10 🪙 बोनस!)`, 'coin');

    setIsSubmitting(false);
    onEntrySubmitted(created);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg max-h-[95vh] bg-[#0d0718] border border-purple-800/50 rounded-3xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-4 bg-gradient-to-r from-purple-900/40 via-pink-900/30 to-amber-900/40 border-b border-purple-800/30 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-[#ff167f] to-[#7a35ff] flex items-center justify-center text-white shadow-md">
              <Palette className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-black text-white">
                अपना चित्र / टैलेंट Upload करें 🖼️
              </h3>
              <p className="text-[11px] text-pink-300 font-semibold">
                All-India Public Voting व Ranking में भाग लें
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-full bg-white/10 hover:bg-white/20 text-white/80 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Form */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 space-y-4">
          {/* 1. Select Competition */}
          <div>
            <label className="text-xs font-black text-white/90 block mb-1.5 flex items-center justify-between">
              <span>प्रतियोगिता चुनें (Select Competition)</span>
              {targetCompetition?.entryType === 'PREMIUM' ? (
                <span className="text-[10px] text-amber-300 font-bold px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/30">
                  प्रीमियम: {targetCompetition.entryCoins} 🪙 Coins
                </span>
              ) : (
                <span className="text-[10px] text-emerald-300 font-bold px-2 py-0.5 rounded-full bg-emerald-500/20 border border-emerald-500/30">
                  FREE ENTRY (निःशुल्क)
                </span>
              )}
            </label>
            <select
              value={compId}
              onChange={(e) => setCompId(e.target.value)}
              className="w-full bg-[#150a29] border border-purple-800/50 rounded-2xl px-3.5 py-2.5 text-xs font-semibold text-white focus:outline-none focus:border-[#ff167f]"
            >
              {competitions.map((c) => (
                <option key={c.id} value={c.id} className="bg-[#150a29] text-white">
                  {c.titleHindi || c.title} (इनाम: ₹{c.totalPrizeInr.toLocaleString()})
                </option>
              ))}
            </select>
          </div>

          {/* 2. Artwork Upload / Media Selection */}
          <div>
            <label className="text-xs font-black text-white/90 block mb-1.5">
              चित्र या कलाकृति की फोटो (Upload Artwork Photo)
            </label>

            {/* Media Preview Box */}
            <div className="relative rounded-2xl overflow-hidden border-2 border-dashed border-purple-700/60 bg-black/40 p-2 text-center group">
              {mediaPreview ? (
                <div className="relative">
                  <img
                    src={mediaPreview}
                    alt="Preview"
                    className="w-full h-44 object-contain rounded-xl bg-black"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="absolute bottom-2 right-2 px-3 py-1.5 rounded-xl bg-black/75 backdrop-blur-md text-white text-[11px] font-bold border border-white/20 hover:bg-black transition-all flex items-center gap-1 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5" />
                    बदलें (Change Photo)
                  </button>
                </div>
              ) : (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="py-10 flex flex-col items-center justify-center cursor-pointer hover:bg-white/5 transition-colors rounded-xl"
                >
                  <Upload className="w-8 h-8 text-pink-400 mb-2" />
                  <span className="text-xs font-bold text-white">गैलरी या कैमरे से फोटो चुनें</span>
                  <span className="text-[10px] text-white/50 mt-0.5">JPG, PNG, WEBP (500MB+ / 2GB Max)</span>
                </div>
              )}

              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                className="hidden"
              />
            </div>

            {/* Quick Demo Art Presets */}
            <div className="mt-2.5">
              <span className="text-[10px] text-white/60 font-semibold block mb-1.5">
                या तुरंत डेमो पेंटिंग चुनें (Quick Demo Artworks):
              </span>
              <div className="flex gap-2 overflow-x-auto pb-1.5 scrollbar-none">
                {PRESET_ARTWORKS.map((preset, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => {
                      setMediaUrl(preset.url);
                      setMediaPreview(preset.url);
                      if (!title) setTitle(preset.title);
                    }}
                    className={`shrink-0 w-20 rounded-xl overflow-hidden border-2 transition-all cursor-pointer relative ${
                      mediaUrl === preset.url
                        ? 'border-[#ff167f] scale-105 shadow-md shadow-pink-500/30'
                        : 'border-white/10 opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={preset.url} alt={preset.title} className="w-full h-14 object-cover" />
                    <div className="p-1 bg-black/80 text-[8px] text-white font-bold truncate text-center">
                      {preset.category}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* 3. Title */}
          <div>
            <label className="text-xs font-black text-white/90 block mb-1">
              चित्र का शीर्षक (Artwork Title) *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="उदा. अयोध्या धाम - श्रीराम कैनवास पेंटिंग"
              className="w-full bg-[#150a29] border border-purple-800/50 rounded-2xl px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#ff167f]"
            />
          </div>

          {/* 4. Artist Name, Age Category & City */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-black text-white/90 block mb-1">
                कलाकार का नाम (Artist Name)
              </label>
              <input
                type="text"
                required
                value={artistName}
                onChange={(e) => setArtistName(e.target.value)}
                placeholder="आपका नाम"
                className="w-full bg-[#150a29] border border-purple-800/50 rounded-2xl px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#ff167f]"
              />
            </div>

            <div>
              <label className="text-xs font-black text-white/90 block mb-1">
                उम्र / श्रेणी (Age Category)
              </label>
              <select
                value={ageCategory}
                onChange={(e) => setAgeCategory(e.target.value as AgeCategoryType)}
                className="w-full bg-[#150a29] border border-purple-800/50 rounded-2xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-[#ff167f]"
              >
                <option value="6-14 Kids">👶 6-14 Kids (बच्चे)</option>
                <option value="15-25 Youth">🧑 15-25 Youth (युवा)</option>
                <option value="25+ Open">🎨 25+ Open (ओपन)</option>
                <option value="Professional">🏆 Professional (वरिष्ठ)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-black text-white/90 block mb-1">
              शहर व राज्य (City / State)
            </label>
            <div className="relative">
              <MapPin className="absolute left-3 top-3 w-3.5 h-3.5 text-pink-400" />
              <input
                type="text"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                placeholder="उदा. Varanasi, UP या Mumbai"
                className="w-full bg-[#150a29] border border-purple-800/50 rounded-2xl pl-8 pr-3 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#ff167f]"
              />
            </div>
          </div>

          {/* 5. Description */}
          <div>
            <label className="text-xs font-black text-white/90 block mb-1">
              चित्र का विवरण या संदेश (Description / Story)
            </label>
            <textarea
              rows={2}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="इस कलाकृति को बनाने की प्रेरणा या इस्तेमाल किए गए रंग..."
              className="w-full bg-[#150a29] border border-purple-800/50 rounded-2xl px-3.5 py-2 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#ff167f]"
            />
          </div>

          {/* Bonus coins badge */}
          <div className="p-3 rounded-2xl bg-gradient-to-r from-amber-500/10 via-yellow-500/10 to-transparent border border-amber-500/20 flex items-center justify-between text-xs">
            <div className="flex items-center gap-2">
              <Coins className="w-4 h-4 text-amber-400" />
              <span className="font-bold text-white">भाग लेने पर तुरंत इनाम:</span>
            </div>
            <span className="font-black text-amber-300">+10 🪙 Creator Coins</span>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-[#ff167f] via-[#c026d3] to-[#7a35ff] text-white font-black text-sm tracking-wide shadow-xl shadow-pink-500/30 hover:brightness-110 active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            <Sparkles className="w-4 h-4" />
            <span>चित्र पब्लिश करें और वोट्स पाएं 🚀</span>
          </button>
        </form>
      </div>
    </div>
  );
};
