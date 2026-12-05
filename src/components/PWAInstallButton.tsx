import React, { useState } from 'react';
import { Download, Smartphone } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  onOpenDownloadModal?: () => void;
  className?: string;
  variant?: 'compact' | 'full';
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  onOpenDownloadModal,
  className = '',
  variant = 'compact',
}) => {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();

  // If already running in standalone PWA mode, don't show prompt
  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (onOpenDownloadModal) {
      onOpenDownloadModal();
      return;
    }
    if (isInstallable) {
      await install();
    }
  };

  if (variant === 'compact') {
    return (
      <button
        onClick={handleClick}
        className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-full bg-gradient-to-r from-[#ff167f] to-[#7a35ff] hover:brightness-110 text-white text-xs font-bold shadow-md shadow-pink-500/20 active:scale-95 transition-all cursor-pointer ${className}`}
        title="App Download / Install App (ऐप डाउनलोड करें)"
        aria-label="Download App"
      >
        <Download className="w-3.5 h-3.5 animate-bounce" />
        <span className="hidden xs:inline">App</span>
        <span className="hidden sm:inline">Download</span>
      </button>
    );
  }

  return (
    <button
      onClick={handleClick}
      className={`w-full py-3 px-4 rounded-xl bg-gradient-to-r from-[#ff167f] to-[#7a35ff] hover:brightness-110 text-white text-xs font-bold shadow-lg shadow-pink-500/30 flex items-center justify-center gap-2 active:scale-[0.98] transition-all cursor-pointer ${className}`}
    >
      <Download className="w-4 h-4" />
      <span>App Download (ऐप डाउनलोड करें)</span>
      <span className="px-1.5 py-0.5 rounded-md bg-white/20 text-[10px] text-amber-200">
        +100 🪙
      </span>
    </button>
  );
};
