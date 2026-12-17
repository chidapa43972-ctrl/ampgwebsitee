import { useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import { isSafeUrl } from '../services/cmsService';

interface SafeImageProps {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}

export function SafeImage({ src, alt, className = '', fallbackTitle }: SafeImageProps) {
  const [failed, setFailed] = useState(false);
  const validSrc = isSafeUrl(src) && !failed;

  if (!validSrc) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center min-h-[140px] bg-gradient-to-br from-[#DCEEFF] via-[#F5F9FC] to-[#DDF3E9] text-[#7897B2] p-6 text-center ${className}`}
      >
        <ImageIcon className="w-7 h-7 mb-2 opacity-75" aria-hidden="true" />
        <span className="text-xs font-medium text-[#34495E]/80 line-clamp-2 max-w-[220px]">
          {fallbackTitle || alt}
        </span>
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
    />
  );
}
