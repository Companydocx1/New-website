import React, { useState } from 'react';
import { Scale } from 'lucide-react';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  objectPosition?: string;
}

export const SafeImage: React.FC<SafeImageProps> = ({
  src,
  alt,
  className = 'w-full h-full object-cover',
  fallbackTitle,
  objectPosition,
}) => {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-[var(--brand-primary)] text-white/85 ${className}`}
        role="img"
        aria-label={alt}
      >
        <Scale className="w-8 h-8 text-[var(--brand-accent)] mb-2 opacity-90" strokeWidth={1.5} />
        {fallbackTitle && (
          <span className="text-xs font-medium tracking-wide text-center px-4 text-white/80 line-clamp-2">
            {fallbackTitle}
          </span>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
      style={objectPosition ? { objectPosition } : undefined}
      loading="lazy"
    />
  );
};
