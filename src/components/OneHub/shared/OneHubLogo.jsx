import React, { useId } from 'react';

/**
 * Toàn Mỹ Group Portal Brand Mark
 * Concept: Bold open geometric ecosystem ring + signature #FF5722 central touchpoint ("Một điểm chạm")
 * + #14B8A6 orbital accent spark on a dark-glass obsidian tile. Razor-sharp from 16px favicon to hero display.
 */
export default function OneHubLogo({
  variant = 'dark', // 'dark' (obsidian glass tile) | 'light' (obsidian glass tile tuned for dark navbar)
  size = 36,
  className = '',
}) {
  const uid = useId().replace(/:/g, '');
  const bgId = `oh-bg-${uid}`;
  const ringId = `oh-ring-${uid}`;
  const coreId = `oh-core-${uid}`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
    >
      <defs>
        <linearGradient id={bgId} x1="0" y1="0" x2="64" y2="64" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={variant === 'light' ? '#182235' : '#141C2B'} />
          <stop offset="100%" stopColor="#090D14" />
        </linearGradient>
        <linearGradient id={ringId} x1="12" y1="12" x2="52" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#CBD5E1" />
        </linearGradient>
        <linearGradient id={coreId} x1="25" y1="25" x2="39" y2="39" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FF7849" />
          <stop offset="100%" stopColor="#FF5722" />
        </linearGradient>
      </defs>

      <rect
        x="1"
        y="1"
        width="62"
        height="62"
        rx="16"
        fill={`url(#${bgId})`}
        stroke="#FFFFFF"
        strokeOpacity="0.18"
        strokeWidth="2"
      />
      <path
        d="M 48.2 26.8 A 17 17 0 1 1 37.2 15.8"
        stroke={`url(#${ringId})`}
        strokeWidth="6.5"
        strokeLinecap="round"
      />
      <circle cx="44.2" cy="19.8" r="4.2" fill="#14B8A6" />
      <circle cx="32" cy="32" r="7.2" fill={`url(#${coreId})`} />
    </svg>
  );
}
