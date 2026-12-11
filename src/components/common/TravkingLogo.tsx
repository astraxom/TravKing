import React from 'react';

interface TravkingLogoProps {
  variant?: 'light' | 'dark';
  showTagline?: boolean;
  size?: 'sm' | 'md';
}

export const TravkingLogo: React.FC<TravkingLogoProps> = ({
  variant = 'dark',
  showTagline = false,
  size = 'md',
}) => {
  const textColor = variant === 'light' ? 'text-[#f7f2e9]' : 'text-[#2a1210]';
  const accentColor = variant === 'light' ? 'text-[#e0b860]' : 'text-[#7a1c1a]';
  const subColor = variant === 'light' ? 'text-[#f7f2e9]/75' : 'text-[#6e5a52]';
  const iconSize = size === 'sm' ? 'h-8 w-8' : 'h-9 w-9';

  return (
    <div className="inline-flex items-center gap-2.5 select-none">
      <svg
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconSize} shrink-0`}
        aria-hidden="true"
      >
        <rect
          width="40"
          height="40"
          rx="12"
          fill={variant === 'light' ? '#7a1c1a' : '#7a1c1a'}
          stroke={variant === 'light' ? '#e0b860' : 'none'}
          strokeWidth="1.2"
        />
        {/* Original geometric crown-route emblem */}
        <path
          d="M9 26.5L13.5 14.5L20 20L26.5 13L31 26.5H9Z"
          fill="#e0b860"
        />
        <path
          d="M11 26.5L20 13.5L29 26.5"
          stroke="#f7f2e9"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="20" cy="10.5" r="2.2" fill="#e0b860" />
        <path
          d="M13 30.5H27"
          stroke="#c7483b"
          strokeWidth="2"
          strokeLinecap="round"
        />
      </svg>
      <div className="leading-tight">
        <div
          className={`font-display font-extrabold tracking-tight ${
            size === 'sm' ? 'text-xl' : 'text-2xl'
          } ${textColor}`}
        >
          Trav<span className={accentColor}>king</span>
        </div>
        {showTagline && (
          <div className={`text-[10.5px] font-medium ${subColor}`}>
            Your Journey, Your Rules
          </div>
        )}
      </div>
    </div>
  );
};
