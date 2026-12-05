import React, { useState } from 'react';
import {
  X,
  Trophy,
  Sparkles,
  Calendar,
  Gift,
  Coins,
  Palette,
  CheckCircle2,
} from 'lucide-react';
import { CompetitionItem, EntryType, COMPETITION_CATEGORIES } from '../types/competition';
import { CompetitionService } from '../services/competitionService';

interface CreateCompetitionModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCompetitionCreated: (comp: CompetitionItem) => void;
  onToast: (msg: string, type?: 'success' | 'coin' | 'info' | 'error') => void;
}

export const CreateCompetitionModal: React.FC<CreateCompetitionModalProps> = ({
  isOpen,
  onClose,
  onCompetitionCreated,
  onToast,
}) => {
  const [title, setTitle] = useState('');
  const [titleHindi, setTitleHindi] = useState('');
  const [category, setCategory] = useState('drawing');
  const [theme, setTheme] = useState('प्रकृति, भगवान, देशभक्ति व भारतीय संस्कृति');
  const [entryType, setEntryType] = useState<EntryType>('FREE');
  const [entryCoins, setEntryCoins] = useState(0);
  const [prizeInr, setPrizeInr] = useState(10000);
  const [isDaily, setIsDaily] = useState(false);
  const [isWeekly, setIsWeekly] = useState(true);
  const [sponsorName, setSponsorName] = useState('Trending Creator Foundation');

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      onToast('कृपया प्रतियोगिता का शीर्षक दर्ज करें!', 'error');
      return;
    }

    const prizeCoins = prizeInr * 10; // Rate: 10 coins = ₹1

    const newComp = CompetitionService.createCompetition({
      title: title.trim(),
      titleHindi: titleHindi.trim() || title.trim(),
      category,
      theme: theme.trim(),
      bannerUrl:
        'https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=1200&auto=format&fit=crop&q=80',
      entryType,
      entryCoins: entryType === 'PREMIUM' ? entryCoins : 0,
      sponsorName: sponsorName.trim(),
      sponsorLogo: '🏆',
      totalPrizeInr: prizeInr,
      totalPrizeCoins: prizeCoins,
      prizeDistribution: [
        { rank: 1, label: '🥇 1st Prize Winner', inr: Math.round(prizeInr * 0.5), coins: Math.round(prizeCoins * 0.5), trophy: '🏆 1st Winner Gold Trophy' },
        { rank: 2, label: '🥈 2nd Runner-up', inr: Math.round(prizeInr * 0.3), coins: Math.round(prizeCoins * 0.3), trophy: '🥈 2nd Silver Trophy' },
        { rank: 3, label: '🥉 3rd Place', inr: Math.round(prizeInr * 0.2), coins: Math.round(prizeCoins * 0.2), trophy: '🥉 3rd Bronze Trophy' },
      ],
      endDate: isDaily ? '2026-10-07' : '2026-10-25',
      isDaily,
      isWeekly,
      isOfficial: true,
      rules: [
        'सभी प्रतिभागी अपनी वास्तविक मौलिक कलाकृति ही सबमिट करें।',
        'पब्लिक वोटिंग और लाइक्स के आधार पर लाइव विनर चुना जाएगा।',
      ],
    });

    onToast('🎉 नई प्रतियोगिता लाइव हो गई! कलाकार अब भाग ले सकते हैं।', 'success');
    onCompetitionCreated(newComp);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-black/90 backdrop-blur-md animate-in fade-in duration-200">
      <div className="relative w-full max-w-lg max-h-[95vh] bg-[#0d0718] border border-purple-800/50 rounded-3xl shadow-2xl flex flex-col overflow-hidden">
        {/* Header */}
        <div className="p-4 bg-gradient-to-r from-purple-900/40 via-pink-900/30 to-amber-900/40 border-b border-purple-800/30 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-amber-400 to-yellow-500 flex items-center justify-center text-black shadow-md font-bold">
              <Trophy className="w-5 h-5 fill-black" />
            </div>
            <div>
              <h3 className="text-sm sm:text-base font-black text-white">
                प्रतियोगिता बनाएं (Create Competition) 🏆
              </h3>
              <p className="text-[11px] text-amber-300 font-semibold">
                दैनिक / साप्ताहिक ऑल-इंडिया मुकाबला होस्ट करें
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

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-4 space-y-3.5">
          <div>
            <label className="text-xs font-black text-white/90 block mb-1">
              प्रतियोगिता का नाम (Competition Title English) *
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="उदा. All India Drawing & Sketch Battle"
              className="w-full bg-[#150a29] border border-purple-800/50 rounded-2xl px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#ff167f]"
            />
          </div>

          <div>
            <label className="text-xs font-black text-white/90 block mb-1">
              हिंदी शीर्षक (Hindi Title)
            </label>
            <input
              type="text"
              value={titleHindi}
              onChange={(e) => setTitleHindi(e.target.value)}
              placeholder="उदा. अखिल भारतीय चित्रकला महामुकाबला 🎨"
              className="w-full bg-[#150a29] border border-purple-800/50 rounded-2xl px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#ff167f]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-black text-white/90 block mb-1">
                श्रेणी (Category)
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full bg-[#150a29] border border-purple-800/50 rounded-2xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-[#ff167f]"
              >
                {COMPETITION_CATEGORIES.map((cat) => (
                  <option key={cat.id} value={cat.id} className="bg-[#150a29] text-white">
                    {cat.icon} {cat.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="text-xs font-black text-white/90 block mb-1">
                प्रकार (Type)
              </label>
              <select
                value={isDaily ? 'daily' : 'weekly'}
                onChange={(e) => {
                  const val = e.target.value;
                  setIsDaily(val === 'daily');
                  setIsWeekly(val === 'weekly');
                }}
                className="w-full bg-[#150a29] border border-purple-800/50 rounded-2xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-[#ff167f]"
              >
                <option value="weekly">📅 साप्ताहिक (Weekly 7 Days)</option>
                <option value="daily">⚡ रोज़ का मुकाबला (Daily 24h)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-black text-white/90 block mb-1">
              थीम / विषय (Theme)
            </label>
            <input
              type="text"
              value={theme}
              onChange={(e) => setTheme(e.target.value)}
              placeholder="उदा. प्रकृति, भगवान, देशभक्ति, Portrait, Cartoon आदि"
              className="w-full bg-[#150a29] border border-purple-800/50 rounded-2xl px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#ff167f]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-black text-white/90 block mb-1">
                प्रवेश शुल्क (Entry Type)
              </label>
              <select
                value={entryType}
                onChange={(e) => setEntryType(e.target.value as EntryType)}
                className="w-full bg-[#150a29] border border-purple-800/50 rounded-2xl px-3 py-2.5 text-xs text-white focus:outline-none focus:border-[#ff167f]"
              >
                <option value="FREE">🟢 Free Entry (मुफ्त)</option>
                <option value="PREMIUM">⭐ Premium (Coins Entry)</option>
                <option value="SPONSORED">🏢 Sponsored (प्रायोजित)</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-black text-white/90 block mb-1">
                कुल इनाम (Total Prize INR)
              </label>
              <input
                type="number"
                value={prizeInr}
                onChange={(e) => setPrizeInr(Number(e.target.value))}
                className="w-full bg-[#150a29] border border-purple-800/50 rounded-2xl px-3.5 py-2.5 text-xs text-emerald-400 font-bold focus:outline-none focus:border-[#ff167f]"
              />
            </div>
          </div>

          {entryType === 'PREMIUM' && (
            <div>
              <label className="text-xs font-black text-amber-300 block mb-1">
                एंट्री फीस (Coins per participant)
              </label>
              <input
                type="number"
                value={entryCoins}
                onChange={(e) => setEntryCoins(Number(e.target.value))}
                placeholder="उदा. 50 Coins"
                className="w-full bg-[#150a29] border border-purple-800/50 rounded-2xl px-3.5 py-2.5 text-xs text-amber-300 font-bold focus:outline-none focus:border-[#ff167f]"
              />
            </div>
          )}

          <div>
            <label className="text-xs font-black text-white/90 block mb-1">
              प्रायोजक / स्पॉन्सर (Sponsor / Brand)
            </label>
            <input
              type="text"
              value={sponsorName}
              onChange={(e) => setSponsorName(e.target.value)}
              placeholder="उदा. Camlin Art / Boat Audio / Red Bull"
              className="w-full bg-[#150a29] border border-purple-800/50 rounded-2xl px-3.5 py-2.5 text-xs text-white placeholder-zinc-500 focus:outline-none focus:border-[#ff167f]"
            />
          </div>

          <button
            type="submit"
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 text-black font-black text-sm tracking-wide shadow-xl shadow-amber-500/25 hover:brightness-110 active:scale-[0.99] transition-all flex items-center justify-center gap-2 cursor-pointer mt-2"
          >
            <Trophy className="w-4 h-4 fill-black" />
            <span>प्रतियोगिता पब्लिश करें 🏆</span>
          </button>
        </form>
      </div>
    </div>
  );
};
