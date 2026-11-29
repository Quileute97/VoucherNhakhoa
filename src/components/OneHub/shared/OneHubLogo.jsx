import React from 'react';

/**
 * ONE HUB Geometric Brand Mark
 * Concept: 1 central touchpoint ("Một điểm chạm") connected to 5 orbital ecosystem nodes
 * inside a precision minimalist ring. Sharp from 16px favicon to large display sizes.
 */
export default function OneHubLogo({
  variant = 'dark', // 'dark' (black tile on white bg) | 'light' (white tile on dark bg)
  size = 36,
  className = '',
}) {
  const isLightTile = variant === 'light';
  const tileFill = isLightTile ? '#FFFFFF' : '#09090B';
  const strokeColor = isLightTile ? '#09090B' : '#FFFFFF';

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
      <rect width="64" height="64" rx="16" fill={tileFill} />
      <circle
        cx="32"
        cy="32"
        r="19"
        stroke={strokeColor}
        strokeWidth="2.75"
        strokeOpacity="0.92"
      />
      <line x1="32" y1="32" x2="32" y2="13" stroke={strokeColor} strokeWidth="2" strokeLinecap="round" strokeOpacity="0.5" />
      <line x1="32" y1="32" x2="50.07" y2="26.13" stroke={strokeColor} strokeWidth="2" strokeLinecap="round" strokeOpacity="0.5" />
      <line x1="32" y1="32" x2="43.17" y2="47.37" stroke={strokeColor} strokeWidth="2" strokeLinecap="round" strokeOpacity="0.5" />
      <line x1="32" y1="32" x2="20.83" y2="47.37" stroke={strokeColor} strokeWidth="2" strokeLinecap="round" strokeOpacity="0.5" />
      <line x1="32" y1="32" x2="13.93" y2="26.13" stroke={strokeColor} strokeWidth="2" strokeLinecap="round" strokeOpacity="0.5" />
      <circle cx="32" cy="13" r="3.4" fill={strokeColor} />
      <circle cx="50.07" cy="26.13" r="3.4" fill={strokeColor} />
      <circle cx="43.17" cy="47.37" r="3.4" fill={strokeColor} />
      <circle cx="20.83" cy="47.37" r="3.4" fill={strokeColor} />
      <circle cx="13.93" cy="26.13" r="3.4" fill={strokeColor} />
      <circle cx="32" cy="32" r="6.5" fill={tileFill} stroke={strokeColor} strokeWidth="3" />
      <circle cx="32" cy="32" r="2.6" fill={strokeColor} />
    </svg>
  );
}
