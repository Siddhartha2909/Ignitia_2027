import React, { useState } from 'react';
import { festivalConfig } from '../data/festivalData';

interface BrandLogoProps {
  className?: string;
  imgClassName?: string;
  showWordmark?: boolean;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  glow?: boolean;
}

const sizeMap = {
  sm: 'h-8 w-8',
  md: 'h-10 w-10',
  lg: 'h-16 w-16',
  xl: 'h-24 w-24 md:h-28 md:w-28',
};

/**
 * BrandLogo preserves the exact aspect ratio of the official IGNITIA logo
 * when placed at `public/ignitia-logo.png` (configured via festivalConfig.logoPath).
 * Falls back cleanly to a minimal golden flame emblem if the image file is not yet present.
 */
export const BrandLogo: React.FC<BrandLogoProps> = ({
  className = '',
  imgClassName = '',
  showWordmark = false,
  size = 'md',
  glow = true,
}) => {
  const [imageMissing, setImageMissing] = useState(false);

  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      <div className={`relative flex items-center justify-center shrink-0 ${sizeMap[size]}`}>
        {glow && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle,rgba(242,210,138,0.34)_0%,rgba(214,172,85,0.08)_55%,transparent_75%)] blur-md"
          />
        )}
        {!imageMissing ? (
          <img
            src={festivalConfig.logoPath}
            alt="IGNITIA Official Logo"
            onError={() => setImageMissing(true)}
            className={`relative z-10 h-full w-full object-contain ${imgClassName}`}
            draggable={false}
          />
        ) : (
          <svg
            viewBox="0 0 120 140"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            aria-label="IGNITIA Golden Flame Emblem"
            className={`relative z-10 h-full w-full object-contain drop-shadow-[0_0_14px_rgba(214,172,85,0.45)] ${imgClassName}`}
          >
            <defs>
              <linearGradient id="ignitiaGoldOuter" x1="20" y1="8" x2="100" y2="132" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFF2CE" />
                <stop offset="40%" stopColor="#F2D28A" />
                <stop offset="78%" stopColor="#D6AC55" />
                <stop offset="100%" stopColor="#8E6822" />
              </linearGradient>
              <linearGradient id="ignitiaGoldInner" x1="40" y1="45" x2="78" y2="120" gradientUnits="userSpaceOnUse">
                <stop offset="0%" stopColor="#FFFFFF" />
                <stop offset="45%" stopColor="#F2D28A" />
                <stop offset="100%" stopColor="#D6AC55" />
              </linearGradient>
            </defs>
            {/* Outer sculpted metallic flame silhouette */}
            <path
              d="M62 8C65 28 84 42 92 64C100 86 90 116 60 130C31 118 22 92 28 69C33 49 47 38 51 22C54 14 58 10 62 8Z"
              fill="url(#ignitiaGoldOuter)"
            />
            {/* Secondary inner cutout & crystalline core */}
            <path
              d="M60 44C68 58 76 70 76 86C76 102 68 114 60 120C50 113 44 101 44 87C44 72 52 59 60 44Z"
              fill="#08090D"
              fillOpacity="0.72"
            />
            <path
              d="M60 56C65 67 70 77 70 89C70 100 65 109 60 113C54 108 50 99 50 89C50 78 55 67 60 56Z"
              fill="url(#ignitiaGoldInner)"
            />
          </svg>
        )}
      </div>

      {showWordmark && (
        <div className="flex flex-col leading-none">
          <span className="font-display text-lg md:text-xl font-bold tracking-[0.22em] text-gold-gradient">
            IGNITIA
          </span>
          <span className="font-mono-tech text-[9px] tracking-[0.28em] text-[#F5F5F5]/55 mt-1">
            FESTIVAL
          </span>
        </div>
      )}
    </div>
  );
};
