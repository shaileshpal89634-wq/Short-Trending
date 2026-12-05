import React, { useState, useMemo } from 'react';
import { X, Search, Check, Globe } from 'lucide-react';
import { LANGUAGES, LanguageOption } from '../i18n/languages';

interface LanguageSelectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentLang: string;
  onSelectLanguage: (code: string) => void;
}

export const LanguageSelectorModal: React.FC<LanguageSelectorModalProps> = ({
  isOpen,
  onClose,
  currentLang,
  onSelectLanguage,
}) => {
  const [activeTab, setActiveTab] = useState<'india' | 'international'>('india');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredLanguages = useMemo(() => {
    return LANGUAGES.filter((lang) => {
      const matchRegion = !searchQuery.trim() ? lang.region === activeTab : true;
      const matchQuery =
        !searchQuery.trim() ||
        lang.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lang.nativeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        lang.code.toLowerCase().includes(searchQuery.toLowerCase());

      return matchRegion && matchQuery;
    });
  }, [activeTab, searchQuery]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/85 backdrop-blur-md flex items-end sm:items-center justify-center p-0 sm:p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-md bg-[#120822] border border-purple-900/60 rounded-t-3xl sm:rounded-3xl max-h-[85vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-purple-900/40 bg-[#160b29]">
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-[#ff167f]" />
            <h2 className="text-base sm:text-lg font-bold text-white tracking-wide">
              Select App Language / भाषा चुनें
            </h2>
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-purple-950/80 hover:bg-purple-900 text-zinc-300 flex items-center justify-center transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Search & Region Tabs */}
        <div className="p-4 space-y-3 bg-[#140b26] border-b border-purple-900/30">
          {/* Search bar */}
          <div className="relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-purple-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search language (हिंदी, বাংলা, தமிழ், Spanish...)"
              className="w-full bg-[#0d0718] border border-purple-800/50 rounded-xl pl-10 pr-4 py-2.5 text-xs sm:text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-[#ff167f]"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-zinc-400 hover:text-white"
              >
                ✕
              </button>
            )}
          </div>

          {/* Region Tabs (if not searching) */}
          {!searchQuery.trim() && (
            <div className="grid grid-cols-2 gap-2 p-1 bg-[#0d0718] rounded-xl border border-purple-900/40">
              <button
                onClick={() => setActiveTab('india')}
                className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  activeTab === 'india'
                    ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white shadow-md'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <span>🇮🇳</span> Bharat (12 Languages)
              </button>
              <button
                onClick={() => setActiveTab('international')}
                className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                  activeTab === 'international'
                    ? 'bg-gradient-to-r from-[#ff167f] to-[#7a35ff] text-white shadow-md'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <span>🌎</span> Global (13 Languages)
              </button>
            </div>
          )}
        </div>

        {/* Language Grid / List */}
        <div className="p-4 overflow-y-auto max-h-96 space-y-2">
          {filteredLanguages.length === 0 ? (
            <div className="py-12 text-center text-xs text-zinc-400">
              No languages found matching "{searchQuery}"
            </div>
          ) : (
            filteredLanguages.map((lang) => {
              const isSelected = currentLang === lang.code;
              return (
                <button
                  key={lang.code}
                  onClick={() => {
                    onSelectLanguage(lang.code);
                    onClose();
                  }}
                  className={`w-full p-3 rounded-2xl border transition-all flex items-center justify-between group cursor-pointer ${
                    isSelected
                      ? 'bg-[#29134a] border-[#ff167f] shadow-[0_0_15px_rgba(255,22,127,0.3)]'
                      : 'bg-[#180e2f] border-purple-900/30 hover:bg-[#221442] hover:border-purple-700/50'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{lang.flag}</span>
                    <div className="text-left">
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-bold text-white tracking-wide">
                          {lang.nativeName}
                        </span>
                        {lang.popular && (
                          <span className="px-1.5 py-0.2 text-[9px] font-bold rounded bg-[#ff167f]/20 text-[#ff167f] border border-[#ff167f]/40">
                            Popular
                          </span>
                        )}
                      </div>
                      <span className="text-xs text-zinc-400">{lang.name}</span>
                    </div>
                  </div>

                  <div
                    className={`w-6 h-6 rounded-full flex items-center justify-center border transition-colors ${
                      isSelected
                        ? 'bg-[#ff167f] border-[#ff167f] text-white'
                        : 'border-purple-800/60 group-hover:border-purple-500'
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                  </div>
                </button>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
};
