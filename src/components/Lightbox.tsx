import React, { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { GalleryItem } from '../types';
import { useApp } from '../context/AppContext';
import { CoastalImage } from './CoastalImage';

interface LightboxProps {
  items: GalleryItem[];
  index: number | null;
  onClose: () => void;
  onChangeIndex: (next: number) => void;
}

export const Lightbox: React.FC<LightboxProps> = ({
  items,
  index,
  onClose,
  onChangeIndex,
}) => {
  const { lang } = useApp();

  useEffect(() => {
    if (index === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onChangeIndex((index + 1) % items.length);
      if (e.key === 'ArrowLeft')
        onChangeIndex((index - 1 + items.length) % items.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, items.length, onClose, onChangeIndex]);

  const current = index !== null ? items[index] : null;

  return (
    <AnimatePresence>
      {current && index !== null && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-[#040E2E]/95 backdrop-blur-sm flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-label={current.alt}
          onClick={onClose}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close lightbox"
            className="absolute top-4 right-4 p-2.5 rounded-full bg-white/10 hover:bg-[#F7C948] text-white hover:text-[#040E2E] cursor-pointer transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          {items.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onChangeIndex((index - 1 + items.length) % items.length);
              }}
              aria-label="Previous photo"
              className="absolute left-3 sm:left-6 p-2.5 rounded-full bg-white/10 hover:bg-[#F7C948] text-white hover:text-[#040E2E] cursor-pointer transition-colors"
            >
              <ChevronLeft className="w-6 h-6" />
            </button>
          )}

          <motion.figure
            key={current.id}
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            className="max-w-4xl w-full max-h-[85vh] flex flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            <CoastalImage
              src={current.image}
              alt={current.alt}
              eager
              className="max-h-[75vh] w-auto object-contain rounded-xl ring-1 ring-[#F7C948]/30"
            />
            <figcaption className="mt-4 text-center text-sm text-white/90">
              {current.caption[lang]}
            </figcaption>
          </motion.figure>

          {items.length > 1 && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onChangeIndex((index + 1) % items.length);
              }}
              aria-label="Next photo"
              className="absolute right-3 sm:right-6 p-2.5 rounded-full bg-white/10 hover:bg-[#F7C948] text-white hover:text-[#040E2E] cursor-pointer transition-colors"
            >
              <ChevronRight className="w-6 h-6" />
            </button>
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};
