import React, { useState } from 'react';
import originalLogo from '../assets/images/ol_bright_logo_1786535225542.jpg';

interface CollegeLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  showText?: boolean;
}

export const CollegeLogo: React.FC<CollegeLogoProps> = ({
  className = '',
  size = 'md',
  showText = true,
}) => {
  const [logoSrc, setLogoSrc] = useState<string>('/logo.svg');
  const [hasError, setHasError] = useState(false);

  const handleError = () => {
    if (logoSrc === '/logo.svg') {
      setLogoSrc('/images/logo.svg');
    } else if (logoSrc === '/images/logo.svg') {
      setLogoSrc('/logo.png');
    } else if (logoSrc === '/logo.png') {
      setLogoSrc('/logo.jpg');
    } else {
      setHasError(true);
    }
  };

  const sizeClasses = {
    sm: 'w-10 h-10 text-xs',
    md: 'w-14 h-14 text-sm',
    lg: 'w-20 h-20 text-base',
    xl: 'w-28 h-28 text-xl',
  };

  const badgeSize = sizeClasses[size] || 'w-14 h-14 text-sm';

  return (
    <div className={`inline-flex items-center space-x-3 select-none ${className}`}>
      {/* Container for Logo or Monogram Fallback */}
      <div className={`${badgeSize} rounded-xl bg-white border-2 border-[#C59B27]/45 flex items-center justify-center overflow-hidden shadow-sm shrink-0`}>
        {!hasError ? (
          <img
            src={logoSrc}
            alt="OL-BRIGHT International College Logo"
            className="w-full h-full object-contain p-0.5"
            loading="eager"
            onError={handleError}
            referrerPolicy="no-referrer"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#002244] to-[#0b3c6f] flex items-center justify-center text-white font-black">
            <span className="tracking-tighter text-[#C59B27] font-serif">OL</span>
          </div>
        )}
      </div>

      {showText && (
        <div className="flex flex-col text-left">
          <h2 className="font-extrabold text-[#002244] tracking-wider uppercase text-xs md:text-sm font-serif leading-tight">
            OL-BRIGHT INTERNATIONAL
          </h2>
          <p className="text-[10px] font-black text-[#C59B27] tracking-[0.2em] uppercase mt-0.5">
            COLLEGE
          </p>
        </div>
      )}
    </div>
  );
};


