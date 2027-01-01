import React, { useState } from 'react';
import { Scale } from 'lucide-react';

interface BrandLogoProps {
  logoUrl: string;
  firmName: string;
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  logoUrl,
  firmName,
  variant = 'light',
  size = 'md',
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const boxSize = size === 'sm' ? 'h-9 w-9' : size === 'lg' ? 'h-14 w-14' : 'h-10 w-10';
  const trimmed = firmName.trim();
  const isLong = trimmed.length > 18;
  const parts = trimmed.split(/\s+/);
  const firstLine = isLong && parts.length >= 3 ? parts.slice(0, 2).join(' ') : parts.length > 1 ? parts.slice(0, -1).join(' ') : trimmed;
  const secondLine = isLong && parts.length >= 3 ? parts.slice(2).join(' ') : parts.length > 1 ? parts[parts.length - 1] : '';

  const wordSize =
    size === 'sm'
      ? isLong
        ? 'text-[13px]'
        : 'text-base'
      : size === 'lg'
        ? isLong
          ? 'text-xl'
          : 'text-2xl'
        : isLong
          ? 'text-[15px]'
          : 'text-lg';

  return (
    <span className="inline-flex items-center gap-2.5 shrink-0 select-none max-w-full">
      {!imgFailed && logoUrl ? (
        <span
          className={`${boxSize} rounded-sm overflow-hidden flex items-center justify-center shrink-0 ${
            variant === 'dark'
              ? 'bg-white p-0.5 ring-1 ring-[var(--brand-accent)]/60 shadow-sm'
              : 'bg-white border border-[var(--surface-border)] p-0.5'
          }`}
        >
          <img
            src={logoUrl}
            alt={firmName}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-contain"
          />
        </span>
      ) : (
        <span
          className={`${boxSize} rounded-sm flex items-center justify-center shrink-0 bg-[var(--brand-primary)] text-[var(--brand-accent)]`}
        >
          <Scale className="w-5 h-5" />
        </span>
      )}
      {isLong && parts.length >= 3 ? (
        <span className="flex flex-col leading-tight min-w-0">
          <span
            className={`font-display ${wordSize} font-bold tracking-[0.04em] whitespace-nowrap ${
              variant === 'dark' ? 'text-white' : 'text-[var(--brand-primary)]'
            }`}
          >
            {firstLine}
          </span>
          <span
            className={`text-[9.5px] font-semibold tracking-[0.14em] uppercase whitespace-nowrap ${
              variant === 'dark' ? 'text-[var(--brand-accent)]' : 'text-[var(--brand-accent-hover)]'
            }`}
          >
            {secondLine}
          </span>
        </span>
      ) : (
        <span
          className={`font-display ${wordSize} font-bold tracking-[0.04em] leading-none whitespace-nowrap ${
            variant === 'dark' ? 'text-white' : 'text-[var(--brand-primary)]'
          }`}
        >
          {firstLine}
          {secondLine && <span className="text-[var(--brand-accent)]"> {secondLine}</span>}
        </span>
      )}
    </span>
  );
};
