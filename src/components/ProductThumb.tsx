import React from 'react';
import { ProductArtType } from '../types';

interface ProductThumbProps {
  artType: ProductArtType;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const ART_STYLES: Record<ProductArtType, { bg: string; accent: string; secondary: string }> = {
  table: { bg: '#F6EFE6', accent: '#9A6B42', secondary: '#C59A6F' },
  chair: { bg: '#F4F1EA', accent: '#7C5A3C', secondary: '#B79370' },
  lamp: { bg: '#FEF7E7', accent: '#D97706', secondary: '#FBBF24' },
  sofa: { bg: '#EEF2F6', accent: '#52657A', secondary: '#8EA1B5' },
  tea: { bg: '#F2ECE4', accent: '#6B4C35', secondary: '#A98467' },
  mug: { bg: '#F0F5F4', accent: '#3D6B66', secondary: '#7FA8A3' },
  pot: { bg: '#F5F2EE', accent: '#475569', secondary: '#94A3B8' },
  plate: { bg: '#F7F5F2', accent: '#64748B', secondary: '#CBD5E1' },
  charger: { bg: '#EFF6FF', accent: '#2563EB', secondary: '#60A5FA' },
  keyboard: { bg: '#F1F5F9', accent: '#334155', secondary: '#64748B' },
  hub: { bg: '#EEF2FF', accent: '#4F46E5', secondary: '#818CF8' },
  stand: { bg: '#F1F5F9', accent: '#475569', secondary: '#94A3B8' },
  candle: { bg: '#FDF2F8', accent: '#BE185D', secondary: '#F472B6' },
  diffuser: { bg: '#F5F3FF', accent: '#7C3AED', secondary: '#A78BFA' },
  silk: { bg: '#FFF1F2', accent: '#E11D48', secondary: '#FDA4AF' },
  vase: { bg: '#ECFDF5', accent: '#059669', secondary: '#6EE7B7' },
};

export const ProductThumb: React.FC<ProductThumbProps> = ({
  artType,
  size = 'md',
  className = '',
}) => {
  const palette = ART_STYLES[artType] || ART_STYLES.table;
  const dim = size === 'sm' ? 'w-10 h-10' : size === 'lg' ? 'w-14 h-14' : 'w-11 h-11';

  return (
    <div
      className={`${dim} rounded-lg border border-slate-200/80 overflow-hidden shrink-0 flex items-center justify-center ${className}`}
      style={{ backgroundColor: palette.bg }}
    >
      <svg viewBox="0 0 48 48" className="w-full h-full" fill="none" xmlns="http://www.w3.org/2000/svg">
        <circle cx="38" cy="10" r="10" fill={palette.secondary} fillOpacity="0.18" />
        {artType === 'table' && (
          <>
            <rect x="8" y="18" width="32" height="5" rx="2" fill={palette.accent} />
            <rect x="12" y="23" width="3.5" height="15" rx="1" fill={palette.secondary} />
            <rect x="32.5" y="23" width="3.5" height="15" rx="1" fill={palette.secondary} />
            <rect x="15" y="25" width="18" height="2" fill={palette.accent} fillOpacity="0.5" />
          </>
        )}
        {artType === 'chair' && (
          <>
            <path d="M16 12C16 10.9 16.9 10 18 10H30C31.1 10 32 10.9 32 12V24H16V12Z" fill={palette.secondary} />
            <rect x="14" y="24" width="20" height="4.5" rx="2" fill={palette.accent} />
            <rect x="16" y="28.5" width="3" height="11" rx="1" fill={palette.accent} />
            <rect x="29" y="28.5" width="3" height="11" rx="1" fill={palette.accent} />
          </>
        )}
        {artType === 'lamp' && (
          <>
            <path d="M16 20L20 11H28L32 20H16Z" fill={palette.secondary} />
            <rect x="22.8" y="20" width="2.4" height="15" fill={palette.accent} />
            <rect x="17" y="35" width="14" height="3" rx="1.5" fill={palette.accent} />
          </>
        )}
        {artType === 'sofa' && (
          <>
            <rect x="11" y="17" width="26" height="11" rx="4" fill={palette.secondary} />
            <rect x="8" y="23" width="32" height="9" rx="3" fill={palette.accent} />
            <rect x="12" y="32" width="3" height="4" rx="1" fill="#334155" />
            <rect x="33" y="32" width="3" height="4" rx="1" fill="#334155" />
          </>
        )}
        {artType === 'tea' && (
          <>
            <rect x="10" y="26" width="28" height="7" rx="2.5" fill={palette.accent} />
            <rect x="13" y="23" width="22" height="3" rx="1" fill={palette.secondary} />
            <circle cx="20" cy="19" r="3" fill={palette.secondary} />
            <circle cx="29" cy="19.5" r="2.2" fill={palette.accent} />
          </>
        )}
        {artType === 'mug' && (
          <>
            <rect x="14" y="16" width="16" height="19" rx="3" fill={palette.accent} />
            <path d="M30 20H33C34.7 20 36 21.3 36 23V26C36 27.7 34.7 29 33 29H30" stroke={palette.accent} strokeWidth="2.8" />
            <path d="M19 12C19 10.5 21 10.5 21 12M24 12C24 10.5 26 10.5 26 12" stroke={palette.secondary} strokeWidth="2" strokeLinecap="round" />
          </>
        )}
        {artType === 'pot' && (
          <>
            <path d="M16 17H30L32 34H14L16 17Z" fill={palette.accent} />
            <path d="M14 21L10 18" stroke={palette.secondary} strokeWidth="2.5" strokeLinecap="round" />
            <path d="M31 20H34C35.7 20 37 21.3 37 23V27C37 28.7 35.7 30 34 30H31" stroke={palette.accent} strokeWidth="2.5" />
            <rect x="19" y="13.5" width="8" height="3" rx="1.5" fill={palette.secondary} />
          </>
        )}
        {artType === 'plate' && (
          <>
            <circle cx="24" cy="24" r="13" fill="white" stroke={palette.accent} strokeWidth="2.5" />
            <circle cx="24" cy="24" r="8" fill={palette.secondary} fillOpacity="0.35" />
          </>
        )}
        {artType === 'charger' && (
          <>
            <rect x="15" y="14" width="18" height="20" rx="4" fill={palette.accent} />
            <rect x="19" y="19" width="10" height="3" rx="1.5" fill="white" />
            <rect x="19" y="25" width="6" height="2.5" rx="1.2" fill={palette.secondary} />
            <rect x="20" y="34" width="2.5" height="5" rx="1" fill="#64748B" />
            <rect x="25.5" y="34" width="2.5" height="5" rx="1" fill="#64748B" />
          </>
        )}
        {artType === 'keyboard' && (
          <>
            <rect x="8" y="17" width="32" height="16" rx="3" fill={palette.accent} />
            <rect x="11" y="20" width="4" height="3" rx="0.8" fill="white" />
            <rect x="16.5" y="20" width="4" height="3" rx="0.8" fill="white" />
            <rect x="22" y="20" width="4" height="3" rx="0.8" fill="white" />
            <rect x="27.5" y="20" width="4" height="3" rx="0.8" fill="white" />
            <rect x="33" y="20" width="4" height="3" rx="0.8" fill={palette.secondary} />
            <rect x="15" y="26" width="18" height="3.5" rx="1" fill="white" />
          </>
        )}
        {artType === 'hub' && (
          <>
            <rect x="9" y="19" width="30" height="11" rx="3" fill={palette.accent} />
            <rect x="13" y="23" width="5" height="3" rx="1" fill="white" />
            <rect x="20" y="23" width="5" height="3" rx="1" fill="white" />
            <rect x="27" y="23" width="7" height="3" rx="1" fill={palette.secondary} />
          </>
        )}
        {artType === 'stand' && (
          <>
            <path d="M14 14L27 28H35" stroke={palette.accent} strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" />
            <rect x="13" y="32" width="22" height="3.5" rx="1.7" fill={palette.secondary} />
          </>
        )}
        {artType === 'candle' && (
          <>
            <rect x="16" y="20" width="16" height="17" rx="3" fill={palette.accent} />
            <rect x="19" y="25" width="10" height="6" rx="1.5" fill="white" fillOpacity="0.9" />
            <path d="M24 11C24 11 27 14.5 27 16.5C27 18.2 25.7 19.5 24 19.5C22.3 19.5 21 18.2 21 16.5C21 14.5 24 11 24 11Z" fill="#F59E0B" />
          </>
        )}
        {artType === 'diffuser' && (
          <>
            <path d="M18 22H30L32 36H16L18 22Z" fill={palette.accent} />
            <rect x="21" y="18" width="6" height="4" rx="1" fill={palette.secondary} />
            <path d="M22 18L19 10M24 18V9M26 18L29 10" stroke={palette.secondary} strokeWidth="1.8" strokeLinecap="round" />
          </>
        )}
        {artType === 'silk' && (
          <>
            <path d="M11 21C11 18 14 16 19 16C21.5 16 23 17.5 24 18.5C25 17.5 26.5 16 29 16C34 16 37 18 37 21V26C37 30 33 32 28.5 32C26.5 32 25 30.8 24 29.5C23 30.8 21.5 32 19.5 32C15 32 11 30 11 26V21Z" fill={palette.accent} />
            <circle cx="18" cy="24" r="2.2" fill={palette.secondary} />
            <circle cx="30" cy="24" r="2.2" fill={palette.secondary} />
          </>
        )}
        {artType === 'vase' && (
          <>
            <path d="M20 13H28L26.5 19C30 22 31 28 29 35H19C17 28 18 22 21.5 19L20 13Z" fill={palette.accent} />
            <path d="M24 13V8M24 10L28 7" stroke={palette.secondary} strokeWidth="2" strokeLinecap="round" />
          </>
        )}
      </svg>
    </div>
  );
};
