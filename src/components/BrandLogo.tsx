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
  const wordSize = size === 'sm' ? 'text-base' : size === 'lg' ? 'text-2xl' : 'text-lg';

  const parts = firmName.trim().split(/\s+/);
  const firstWord = parts.length > 1 ? parts.slice(0, -1).join(' ') : firmName.slice(0, 7);
  const secondWord = parts.length > 1 ? parts[parts.length - 1] : firmName.slice(7);

  return (
    <span className="inline-flex items-center gap-2.5 whitespace-nowrap shrink-0 select-none">
      {!imgFailed && logoUrl ? (
        <span
          className={`${boxSize} rounded-sm overflow-hidden flex items-center justify-center shrink-0 ${
            variant === 'dark' ? 'bg-white p-0.5' : 'bg-white border border-[var(--surface-border)] p-0.5'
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
      <span
        className={`font-display ${wordSize} font-bold tracking-[0.04em] leading-none whitespace-nowrap ${
          variant === 'dark' ? 'text-white' : 'text-[var(--brand-primary)]'
        }`}
      >
        {firstWord}
        {secondWord && <span className="text-[var(--brand-accent)]">{parts.length > 1 ? ` ${secondWord}` : secondWord}</span>}
      </span>
    </span>
  );
};
