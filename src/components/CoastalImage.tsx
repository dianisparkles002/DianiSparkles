import React, { useEffect, useState } from 'react';
import { Utensils } from 'lucide-react';

interface CoastalImageProps {
  src?: string;
  alt: string;
  className?: string;
  eager?: boolean;
  label?: string;
  srcSet?: string;
  sizes?: string;
  fetchPriority?: 'high' | 'low' | 'auto';
}

export const CoastalImage: React.FC<CoastalImageProps> = ({
  src,
  alt,
  className = '',
  eager = false,
  label,
  srcSet,
  sizes,
  fetchPriority,
}) => {
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(eager);

  useEffect(() => {
    setFailed(false);
    setLoaded(eager);
  }, [src, eager]);

  if (!src || failed) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#EEF2F9] via-[#F0F2F7] to-[#FEF8E7] text-[#06184B] p-4 text-center ${className}`}
        role="img"
        aria-label={alt}
      >
        <Utensils className="w-6 h-6 text-[#D49400] mb-1.5" aria-hidden="true" />
        <span className="text-xs font-medium text-[#4D5975] line-clamp-2">
          {label || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={src}
      srcSet={srcSet}
      sizes={sizes}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={fetchPriority}
      referrerPolicy="no-referrer"
      onLoad={() => setLoaded(true)}
      onError={() => setFailed(true)}
      className={`${className} ${
        eager ? '' : `transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'}`
      }`}
    />
  );
};
