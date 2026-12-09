import { useState } from 'react';

interface MediaImageProps {
  src?: string | null;
  alt: string;
  fallbackLabel?: string;
  className?: string;
  containerClassName?: string;
  priority?: boolean;
}

export function MediaImage({
  src,
  alt,
  fallbackLabel,
  className = '',
  containerClassName = '',
  priority = false,
}: MediaImageProps) {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const showFallback = !src || failed;

  return (
    <div className={`relative overflow-hidden bg-[#EAEAE6] ${containerClassName}`}>
      {showFallback ? (
        <div className="flex h-full w-full flex-col justify-between p-6 bg-[#151515] text-[#F7F7F5]">
          <div className="flex items-center justify-between text-[11px] font-mono tracking-wider text-[#F7F7F5]/60">
            <span>VISUAL ARCHIVE</span>
            <span className="inline-block h-2.5 w-2.5 bg-[#D5FF3F]" aria-hidden="true" />
          </div>
          <div className="font-display text-2xl font-semibold tracking-tight leading-tight text-[#F7F7F5]">
            {fallbackLabel || alt}
          </div>
        </div>
      ) : (
        <>
          {!loaded && (
            <div
              className="absolute inset-0 bg-[#EAEAE6] animate-pulse"
              aria-hidden="true"
            />
          )}
          <img
            src={src}
            alt={alt}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            referrerPolicy="no-referrer"
            onLoad={() => setLoaded(true)}
            onError={() => setFailed(true)}
            className={`h-full w-full object-cover transition-opacity duration-300 ${
              loaded ? 'opacity-100' : 'opacity-0'
            } ${className}`}
          />
        </>
      )}
    </div>
  );
}
