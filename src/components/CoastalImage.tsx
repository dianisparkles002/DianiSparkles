import React, { useEffect, useRef, useState } from 'react';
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
  const imgRef = useRef<HTMLImageElement | null>(null);
  const showImmediately = eager || Boolean(src?.startsWith('data:'));
  const [failed, setFailed] = useState(false);
  const [loaded, setLoaded] = useState(showImmediately);

  useEffect(() => {
    setFailed(false);
    if (showImmediately || (imgRef.current?.complete && imgRef.current.naturalWidth > 0)) {
      setLoaded(true);
    } else {
      setLoaded(false);
    }
  }, [src, showImmediately]);

  useEffect(() => {
    if (!failed) return;
    const retry = () => setFailed(false);
    window.addEventListener('online', retry);
    return () => window.removeEventListener('online', retry);
  }, [failed]);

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
      ref={imgRef}
      src={src}
      srcSet={srcSet}
      sizes={sizes}
      alt={alt}
      loading={showImmediately ? 'eager' : 'lazy'}
      decoding="async"
      fetchPriority={fetchPriority}
      referrerPolicy="no-referrer"
      onLoad={() => setLoaded(true)}
      onError={() => setFailed(true)}
      className={`${className} ${
        showImmediately ? '' : `transition-opacity duration-300 ${loaded ? 'opacity-100' : 'opacity-0'}`
      }`}
    />
  );
};
