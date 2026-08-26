import React, { useState, useEffect } from 'react';
import { resolveMediaUrl, INSTITUTIONAL_ASSETS } from '../../assets/mediaConfig';
import { Sparkles } from 'lucide-react';

interface ImageWithFallbackProps extends React.ImgHTMLAttributes<HTMLImageElement> {
  fallbackSrc?: string;
  category?: 'graduation' | 'campus' | 'lab' | 'business' | 'default';
  title?: string;
}

export const ImageWithFallback: React.FC<ImageWithFallbackProps> = ({
  src,
  alt,
  fallbackSrc,
  category = 'default',
  title,
  className = '',
  loading = 'lazy',
  ...props
}) => {
  const resolved = resolveMediaUrl(typeof src === 'string' ? src : undefined);
  const [currentSrc, setCurrentSrc] = useState<string>(resolved.primary);
  const [fallbackStage, setFallbackStage] = useState<number>(0);
  const [hasError, setHasError] = useState<boolean>(false);

  useEffect(() => {
    const res = resolveMediaUrl(typeof src === 'string' ? src : undefined);
    setCurrentSrc(res.primary);
    setFallbackStage(0);
    setHasError(false);
  }, [src]);

  const handleError = (e: React.SyntheticEvent<HTMLImageElement, Event>) => {
    console.warn(`[OL-BRIGHT Media Center] Image load error for "${currentSrc}" (Original request: "${src}"). Stage: ${fallbackStage}.`);

    fetch('/api/public/media-log', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        event: 'IMAGE_LOAD_ERROR',
        src,
        currentAttempt: currentSrc,
        stage: fallbackStage,
        userAgent: typeof navigator !== 'undefined' ? navigator.userAgent : 'unknown'
      })
    }).catch(() => {});

    if (fallbackStage === 0) {
      // Stage 0 -> Stage 1: Try legacy path /images/... or fallbackSrc
      const nextSrc = fallbackSrc || resolved.fallback;
      if (nextSrc && nextSrc !== currentSrc) {
        console.info(`[OL-BRIGHT Media Center] Retrying image with stage 1 fallback URL: "${nextSrc}"`);
        setCurrentSrc(nextSrc);
        setFallbackStage(1);
        return;
      }
    }

    if (fallbackStage === 1) {
      // Stage 1 -> Stage 2: Try standard graduation fallback
      const ultimateFallback = INSTITUTIONAL_ASSETS.graduation10;
      if (currentSrc !== ultimateFallback) {
        console.info(`[OL-BRIGHT Media Center] Retrying image with stage 2 ultimate fallback URL: "${ultimateFallback}"`);
        setCurrentSrc(ultimateFallback);
        setFallbackStage(2);
        return;
      }
    }

    // Stage 3: All image attempts failed -> render clean intentional institutional fallback card
    console.error(`[OL-BRIGHT Media Center] All image fallback stages exhausted for "${src}". Rendering institutional fallback card.`);
    setHasError(true);
  };

  const handleLoad = () => {
    console.log(`[OL-BRIGHT Media Center] Image loaded successfully: "${currentSrc}" (Original request: "${src}")`);
  };

  const filename = typeof src === 'string' && src ? src.split('/').pop() || 'media.jpg' : 'media.jpg';

  if (hasError) {
    return (
      <div 
        className={`relative flex flex-col items-center justify-center bg-gradient-to-br from-[#002244] via-[#001730] to-slate-900 border border-[#C59B27]/40 text-white rounded-xl p-6 text-center select-none overflow-hidden group ${className}`}
        style={{ minHeight: '180px' }}
      >
        <div className="absolute top-2 right-2 flex items-center space-x-1 px-2 py-0.5 rounded-full bg-[#C59B27]/20 border border-[#C59B27]/40 text-[9px] font-mono font-bold text-[#C59B27]">
          <Sparkles className="w-3 h-3 text-[#C59B27]" />
          <span>MEDIA CENTER</span>
        </div>

        <div className="w-10 h-10 rounded-full bg-[#002244] border border-[#C59B27]/50 flex items-center justify-center mb-2 shadow-inner">
          <img src={INSTITUTIONAL_ASSETS.logo} alt="OL-BRIGHT Logo" className="w-7 h-7 object-contain" />
        </div>

        <span className="font-serif text-xs font-bold text-white uppercase tracking-wider">
          {title || 'OL-BRIGHT Media Center'}
        </span>

        <span className="text-[10px] text-[#C59B27] font-mono mt-1 px-2.5 py-0.5 bg-[#002244]/80 rounded border border-[#C59B27]/30">
          {filename}
        </span>

        <span className="text-[9px] text-slate-300 mt-1 max-w-[220px]">
          Official Institutional Photo • Media Asset Registered
        </span>
      </div>
    );
  }

  return (
    <img
      src={currentSrc}
      alt={alt || resolved.alt || 'OL-BRIGHT International College'}
      onLoad={handleLoad}
      onError={handleError}
      className={className}
      loading={loading}
      decoding="async"
      referrerPolicy="no-referrer"
      {...props}
    />
  );
};

