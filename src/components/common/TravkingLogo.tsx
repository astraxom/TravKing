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
  const textColor = 'text-[#f5f4f7]';
  const accentColor = 'text-[#e7bd64]';
  const subColor = 'text-[#f5f4f7]/60';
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
        <defs>
          <linearGradient id="travkingGoldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#f4d898" />
            <stop offset="100%" stopColor="#c8913f" />
          </linearGradient>
        </defs>
        <rect
          width="40"
          height="40"
          rx="12"
          fill="#151210"
          stroke={variant === 'light' ? '#f7e6c4' : '#e7bd64'}
          strokeWidth="1.4"
        />
        {/* Original geometric crown-route emblem */}
        <path
          d="M9 26.5L13.5 14.5L20 20L26.5 13L31 26.5H9Z"
          fill="url(#travkingGoldGrad)"
        />
        <path
          d="M11 26.5L20 13.5L29 26.5"
          stroke="#f7e6c4"
          strokeWidth="2.1"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <circle cx="20" cy="10.5" r="2.2" fill="#f7e6c4" />
        <path
          d="M13 30.5H27"
          stroke="#a56e36"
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
