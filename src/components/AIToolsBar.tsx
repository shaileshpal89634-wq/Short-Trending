import React from 'react';
import {
  Sparkles,
  Wand2,
  Hash,
  Scissors,
  Zap,
  Flame,
  Star
} from 'lucide-react';

interface AIToolsBarProps {
  onGenerateCaption: () => void;
  onGenerateHashtags: () => void;
  onAutoEnhance: () => void;
  onRemoveBackground: () => void;
  onApplyAIEffect: (effectName: string) => void;
}

const AI_EFFECTS = ['Neon Outline', 'Cyber Glow', 'Star Sparkles', 'Retro Glitch'];

export const AIToolsBar: React.FC<AIToolsBarProps> = ({
  onGenerateCaption,
  onGenerateHashtags,
  onAutoEnhance,
  onRemoveBackground,
  onApplyAIEffect,
}) => {
  return (
    <div className="w-full rounded-3xl bg-[#120724] border border-purple-800/60 p-3 sm:p-4 space-y-2.5 shadow-xl">
      <div className="flex items-center justify-between border-b border-purple-900/40 pb-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-[#ff167f] to-[#7a35ff] flex items-center justify-center text-white text-sm shadow-md">
            ✨
          </div>
          <div>
            <h3 className="text-xs sm:text-sm font-black text-white flex items-center gap-1.5">
              <span>AI Magic Tools</span>
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-pink-500/20 text-pink-300 font-bold">
                1-Tap Smart
              </span>
            </h3>
            <p className="text-[10px] text-purple-300">Auto Caption, Tags, Enhance & Cutout</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 pt-1">
        {/* 1. AI Caption */}
        <button
          type="button"
          onClick={onGenerateCaption}
          className="p-2.5 rounded-2xl bg-purple-950/50 hover:bg-purple-900/80 border border-purple-800/50 text-left transition-all active:scale-[0.98] cursor-pointer group"
        >
          <div className="flex items-center gap-1.5 text-xs font-bold text-white group-hover:text-pink-300">
            <Sparkles className="w-3.5 h-3.5 text-[#ff167f]" />
            <span>AI Caption</span>
          </div>
          <p className="text-[10px] text-zinc-400 mt-0.5">Viral Hindi/Eng hook</p>
        </button>

        {/* 2. Auto Hashtags */}
        <button
          type="button"
          onClick={onGenerateHashtags}
          className="p-2.5 rounded-2xl bg-purple-950/50 hover:bg-purple-900/80 border border-purple-800/50 text-left transition-all active:scale-[0.98] cursor-pointer group"
        >
          <div className="flex items-center gap-1.5 text-xs font-bold text-white group-hover:text-cyan-300">
            <Hash className="w-3.5 h-3.5 text-cyan-400" />
            <span>Auto Hashtags</span>
          </div>
          <p className="text-[10px] text-zinc-400 mt-0.5">Trending tag boosts</p>
        </button>

        {/* 3. Auto Enhance */}
        <button
          type="button"
          onClick={onAutoEnhance}
          className="p-2.5 rounded-2xl bg-purple-950/50 hover:bg-purple-900/80 border border-purple-800/50 text-left transition-all active:scale-[0.98] cursor-pointer group"
        >
          <div className="flex items-center gap-1.5 text-xs font-bold text-white group-hover:text-amber-300">
            <Wand2 className="w-3.5 h-3.5 text-amber-400" />
            <span>Auto Enhance</span>
          </div>
          <p className="text-[10px] text-zinc-400 mt-0.5">Colors & contrast</p>
        </button>

        {/* 4. Remove Background */}
        <button
          type="button"
          onClick={onRemoveBackground}
          className="p-2.5 rounded-2xl bg-purple-950/50 hover:bg-purple-900/80 border border-purple-800/50 text-left transition-all active:scale-[0.98] cursor-pointer group"
        >
          <div className="flex items-center gap-1.5 text-xs font-bold text-white group-hover:text-emerald-300">
            <Scissors className="w-3.5 h-3.5 text-emerald-400" />
            <span>Cutout / BG</span>
          </div>
          <p className="text-[10px] text-zinc-400 mt-0.5">Isolate subject</p>
        </button>
      </div>

      {/* AI Effects Mini-Row */}
      <div className="pt-1 flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
        <span className="text-[10px] text-zinc-400 font-bold shrink-0">✨ AI Effects:</span>
        {AI_EFFECTS.map((eff) => (
          <button
            key={eff}
            type="button"
            onClick={() => onApplyAIEffect(eff)}
            className="px-2.5 py-1 rounded-xl bg-purple-950/40 hover:bg-purple-900 border border-purple-800/40 text-[10px] font-bold text-purple-200 hover:text-white shrink-0 transition-all cursor-pointer"
          >
            {eff}
          </button>
        ))}
      </div>
    </div>
  );
};
