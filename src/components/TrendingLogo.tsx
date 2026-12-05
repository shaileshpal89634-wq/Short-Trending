import React from 'react';

interface TrendingLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showText?: boolean;
  className?: string;
}

export const TrendingLogo: React.FC<TrendingLogoProps> = ({
  size = 'md',
  showText = true,
  className = '',
}) => {
  const iconDimensions = {
    sm: { w: 32, h: 32 },
    md: { w: 40, h: 40 },
    lg: { w: 72, h: 72 },
  }[size];

  return (
    <div className={`flex items-center gap-2 select-none ${className}`}>
      {/* Dynamic Stylized Neon Play "T" Icon */}
      <svg
        width={iconDimensions.w}
        height={iconDimensions.h}
        viewBox="0 0 200 200"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="drop-shadow-[0_0_12px_rgba(255,22,127,0.55)] transition-transform duration-300 hover:scale-105"
      >
        <defs>
          <linearGradient id="trendingGradient" x1="20" y1="20" x2="180" y2="180" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ff007a" />
            <stop offset="45%" stopColor="#d9008f" />
            <stop offset="80%" stopColor="#7a35ff" />
            <stop offset="100%" stopColor="#4f46e5" />
          </linearGradient>
          <linearGradient id="innerShine" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#ffffff" stopOpacity="0.4" />
            <stop offset="100%" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
          <filter id="neonGlow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="6" result="blur" />
            <feComposite in="SourceGraphic" in2="blur" operator="over" />
          </filter>
        </defs>

        {/* Triangle Outer Play Frame */}
        <path
          d="M 52 32 C 42 26 30 33 30 45 L 30 155 C 30 167 42 174 52 168 L 158 113 C 168 107 168 93 158 87 Z"
          fill="url(#trendingGradient)"
          stroke="#ff60b0"
          strokeWidth="3"
          strokeLinejoin="round"
        />

        {/* Inner triangular cutout shadow */}
        <path
          d="M 68 62 C 64 59 60 62 60 67 L 60 133 C 60 138 64 141 68 138 L 128 103 C 132 100 132 94 128 92 Z"
          fill="#130822"
          opacity="0.9"
        />

        {/* Speed streak bars on the left */}
        <rect x="8" y="70" width="22" height="7" rx="3.5" fill="#ff007a" opacity="0.9" />
        <rect x="2" y="84" width="26" height="7" rx="3.5" fill="#ff2a9d" />
        <rect x="10" y="98" width="18" height="7" rx="3.5" fill="#ff52b2" opacity="0.8" />

        {/* Stylized White "T" in the center */}
        <path
          d="M 58 68 L 132 68 C 137 68 140 73 138 78 L 128 98 C 126 102 122 104 117 104 L 102 104 L 78 152 C 76 156 71 158 67 158 L 52 158 C 47 158 44 153 46 148 L 74 92 L 60 92 C 55 92 51 88 53 83 L 56 74 C 57 70 60 68 64 68 Z"
          fill="#ffffff"
          filter="drop-shadow(0px 4px 6px rgba(0,0,0,0.6))"
        />
      </svg>

      {/* Brand Text */}
      {showText && (
        <div className="flex flex-col leading-none">
          <div className="flex items-center text-lg sm:text-xl font-black italic tracking-wider text-white">
            <span className="text-zinc-200">SHORT</span>
            <span className="ml-1 text-[#ff167f] drop-shadow-[0_0_8px_#ff167f]">TRENDING</span>
          </div>
          <div className="h-[2.5px] w-full bg-gradient-to-r from-[#ff167f] via-[#a855f7] to-transparent rounded-full mt-0.5" />
        </div>
      )}
    </div>
  );
};
