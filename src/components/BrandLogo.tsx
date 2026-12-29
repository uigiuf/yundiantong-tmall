import React from 'react';

interface BrandLogoProps {
  size?: 'sm' | 'md' | 'lg';
  showSubtitle?: boolean;
  light?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  size = 'md',
  showSubtitle = false,
  light = false,
}) => {
  const iconSize = size === 'sm' ? 32 : size === 'lg' ? 44 : 36;
  const titleClass =
    size === 'sm'
      ? 'text-[15px] font-bold tracking-tight'
      : size === 'lg'
        ? 'text-[22px] font-bold tracking-tight'
        : 'text-[17px] font-bold tracking-tight';

  return (
    <div className="flex items-center gap-2.5 select-none">
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0 shadow-sm rounded-[10px]"
      >
        <defs>
          <linearGradient id="ydtLogoGrad" x1="6" y1="6" x2="58" y2="58" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#2563EB" />
            <stop offset="100%" stopColor="#1D4ED8" />
          </linearGradient>
        </defs>
        <rect width="64" height="64" rx="16" fill="url(#ydtLogoGrad)" />
        <path
          d="M19 37.5C19 32.8 22.8 29 27.5 29H28.3C29.7 23.8 34.4 20 40 20C46.6 20 52 25.4 52 32C52 32.4 52 32.8 51.9 33.2C54.3 34.5 56 37 56 40C56 44.4 52.4 48 48 48H27.5C22.8 48 19 44.2 19 39.5V37.5Z"
          fill="white"
          fillOpacity="0.18"
        />
        <path
          d="M16 36.5C16 32.4 19.4 29 23.5 29H24.3C25.5 24.4 29.7 21 34.8 21C40.7 21 45.5 25.8 45.5 31.7C45.5 32.1 45.5 32.4 45.4 32.8C47.6 33.9 49 36.2 49 38.8C49 42.8 45.8 46 41.8 46H23.5C19.4 46 16 42.6 16 38.5V36.5Z"
          fill="white"
        />
        <rect x="25" y="34" width="15" height="3.2" rx="1.6" fill="#2563EB" />
        <rect x="25" y="39.5" width="9.5" height="3.2" rx="1.6" fill="#FF0036" />
      </svg>
      <div className="min-w-0 leading-tight">
        <div className={`${titleClass} ${light ? 'text-white' : 'text-slate-900'} truncate`}>
          云店通
          {showSubtitle && (
            <span className={`font-medium ml-1.5 ${light ? 'text-blue-200' : 'text-slate-400'}`}>
              ·
            </span>
          )}
        </div>
        {showSubtitle ? (
          <div className={`text-[11px] font-medium mt-0.5 truncate ${light ? 'text-blue-100/90' : 'text-slate-500'}`}>
            天猫多店运营中台
          </div>
        ) : (
          <div className={`text-[11px] font-medium mt-0.5 truncate ${light ? 'text-blue-100/80' : 'text-slate-500'}`}>
            天猫多店运营中台
          </div>
        )}
      </div>
    </div>
  );
};
