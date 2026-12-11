import React from 'react';
import { Home, Trophy, Plus, Clapperboard, User } from 'lucide-react';
import { motion } from 'motion/react';
import { TranslationStrings } from '../i18n/translations';

interface BottomNavProps {
  activeTab: string;
  onChangeTab: (tab: string) => void;
  t: TranslationStrings;
  unreadCount?: number;
}

interface TabItem {
  id: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  isAction?: boolean;
  isHot?: boolean;
  badge?: number;
}

export const BottomNav: React.FC<BottomNavProps> = ({
  activeTab,
  onChangeTab,
  t,
}) => {
  const tabs: TabItem[] = [
    { id: 'home', label: t.navHome, icon: Home },
    { id: 'competitions', label: 'मुकाबला 🏆', icon: Trophy, isHot: true },
    { id: 'upload', label: t.navCreate, icon: Plus, isAction: true },
    { id: 'series', label: 'Short Series', icon: Clapperboard },
    { id: 'profile', label: t.navProfile, icon: User },
  ];

  return (
    <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 w-full max-w-lg min-h-[70px] pb-[env(safe-area-inset-bottom)] bg-[#0c0717]/95 backdrop-blur-2xl border-t border-purple-900/40 z-40 px-2 flex items-center justify-around select-none">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;

        if (tab.isAction) {
          return (
            <button
              key={tab.id}
              onClick={() => onChangeTab(tab.id)}
              className="relative -top-2 flex flex-col items-center justify-center group active:scale-90 transition-transform cursor-pointer"
              aria-label={tab.label}
            >
              <div className="w-12 h-10 rounded-xl bg-gradient-to-tr from-[#ff167f] via-[#b5179e] to-[#7209b7] p-[2px] shadow-[0_0_16px_rgba(255,22,127,0.5)] group-hover:shadow-[0_0_24px_rgba(255,22,127,0.8)] transition-all">
                <div className="w-full h-full bg-[#110920] group-hover:bg-transparent rounded-[10px] flex items-center justify-center text-white transition-colors">
                  <Plus className="w-6 h-6 stroke-[2.5]" />
                </div>
              </div>
              <span className="text-[10px] font-semibold text-zinc-300 mt-0.5 max-w-[50px] truncate text-center">
                {tab.label}
              </span>
            </button>
          );
        }

        return (
          <button
            key={tab.id}
            onClick={() => onChangeTab(tab.id)}
            className={`relative flex flex-col items-center justify-center flex-1 py-1 transition-colors cursor-pointer ${
              isActive ? 'text-[#ff167f]' : 'text-zinc-400 hover:text-zinc-200'
            }`}
          >
            <div className="relative">
              <Icon
                className={`w-5 h-5 transition-transform ${
                  isActive ? 'scale-110 stroke-[2.4] text-[#ff167f]' : 'scale-100'
                }`}
              />
              
              {tab.badge && tab.badge > 0 && !isActive && (
                <span className="absolute -top-1 -right-2 bg-[#ff167f] text-white text-[9px] font-bold w-4 h-4 rounded-full flex items-center justify-center ring-2 ring-[#0c0717]">
                  {tab.badge}
                </span>
              )}

              {tab.isHot && !isActive && (
                <span className="absolute -top-1 -right-2 bg-gradient-to-r from-amber-400 to-rose-500 text-black text-[8px] font-black px-1 rounded-full shadow-sm">
                  50
                </span>
              )}
            </div>

            <span className={`text-[11px] mt-1 font-medium transition-all max-w-[60px] truncate text-center ${
              isActive ? 'font-bold text-white drop-shadow-[0_0_8px_rgba(255,22,127,0.8)]' : ''
            }`}>
              {tab.label}
            </span>

            {isActive && (
              <motion.div
                layoutId="activeNavIndicator"
                className="absolute bottom-1 w-1 h-1 rounded-full bg-[#ff167f] shadow-[0_0_8px_#ff167f]"
              />
            )}
          </button>
        );
      })}
    </nav>
  );
};
