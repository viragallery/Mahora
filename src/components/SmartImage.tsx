import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createLuxuryFallbackSvg } from '../utils/format';

interface SmartImageProps extends Omit<React.ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src: string;
  fallbackSrcs?: string[];
  fallbackTitle?: string;
  fallbackSubtitle?: string;
  accentHex?: string;
  wrapperClassName?: string;
}

export const SmartImage: React.FC<SmartImageProps> = ({
  src,
  fallbackSrcs = [],
  fallbackTitle = 'MAHORA',
  fallbackSubtitle = 'HAUTE BEAUTÉ',
  accentHex = '#E5B887',
  alt,
  className = '',
  wrapperClassName = '',
  onLoad,
  ...rest
}) => {
  const imgRef = useRef<HTMLImageElement | null>(null);

  const candidates = useMemo(() => {
    const svgFallback = createLuxuryFallbackSvg(fallbackTitle, fallbackSubtitle, accentHex);
    const unique = Array.from(new Set([src, ...fallbackSrcs.filter(Boolean)]));
    return [...unique, svgFallback];
  }, [src, fallbackSrcs, fallbackTitle, fallbackSubtitle, accentHex]);

  const [index, setIndex] = useState(0);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    setIndex(0);
    setLoaded(false);
  }, [src]);

  const currentSrc = candidates[Math.min(index, candidates.length - 1)];

  // Ensure already-cached images reveal immediately without waiting for onLoad
  useEffect(() => {
    const el = imgRef.current;
    if (el && el.complete && el.naturalWidth > 0) {
      setLoaded(true);
    }
  }, [currentSrc]);

  return (
    <div className={`relative overflow-hidden bg-[#140F11] ${wrapperClassName}`}>
      {!loaded && (
        <div
          aria-hidden="true"
          className="skeleton-gold absolute inset-0 z-10 pointer-events-none"
        />
      )}
      <img
        {...rest}
        ref={imgRef}
        src={currentSrc}
        alt={alt}
        loading={rest.loading ?? 'lazy'}
        decoding="async"
        referrerPolicy="no-referrer"
        onLoad={(e) => {
          setLoaded(true);
          onLoad?.(e);
        }}
        onError={() => {
          setIndex((prev) => {
            if (prev < candidates.length - 1) {
              return prev + 1;
            }
            setLoaded(true);
            return prev;
          });
        }}
        className={`transition-opacity duration-500 ease-out ${
          loaded ? 'opacity-100' : 'opacity-0'
        } ${className}`}
      />
    </div>
  );
};
