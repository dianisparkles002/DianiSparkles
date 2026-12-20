import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  BedDouble,
  CalendarDays,
  Camera,
  Car,
  Sparkles,
  Utensils,
  Wine,
} from 'lucide-react';
import { GalleryItem } from '../types';
import { useApp } from '../context/AppContext';
import { getCopy } from '../data/translations';
import { updatePageSEO } from '../lib/utils';
import { CoastalImage } from '../components/CoastalImage';
import { Lightbox } from '../components/Lightbox';

const CATEGORIES: ('all' | GalleryItem['category'])[] = [
  'all',
  'food',
  'drinks',
  'rooftop',
  'rooms',
  'events',
  'catering',
  'car-wash',
];

function getGalleryIcon(cat: 'all' | GalleryItem['category']) {
  const cls = 'w-3.5 h-3.5';
  switch (cat) {
    case 'food':
      return <Utensils className={cls} />;
    case 'drinks':
      return <Wine className={cls} />;
    case 'rooftop':
      return <Sparkles className={cls} />;
    case 'rooms':
      return <BedDouble className={cls} />;
    case 'events':
      return <CalendarDays className={cls} />;
    case 'catering':
      return <Sparkles className={cls} />;
    case 'car-wash':
      return <Car className={cls} />;
    default:
      return <Camera className={cls} />;
  }
}

export const GalleryPage: React.FC = () => {
  const { lang, settings, gallery } = useApp();
  const t = getCopy(lang);
  const [filter, setFilter] = useState<'all' | GalleryItem['category']>('all');
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);

  useEffect(() => {
    updatePageSEO({
      title: `Photo Gallery – ${settings.businessName} Diani Beach`,
      description:
        'Photos of Diani Sparkles food, rooftop bar cocktails, Ocean Breeze rooms, catering setups, events and on-site car wash.',
    });
  }, [settings.businessName]);

  const filtered =
    filter === 'all' ? gallery : gallery.filter((g) => g.category === filter);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
      <div className="max-w-2xl">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#8A5E00] mb-2">
          <Camera className="w-4 h-4 text-[#D49400]" />
          <span>{lang === 'en' ? 'Life at Diani Sparkles' : 'Maisha Diani Sparkles'}</span>
        </div>
        <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#06184B]">
          {t.gallery.title}
        </h1>
        <p className="mt-3 text-base text-[#4D5975]">{t.gallery.intro}</p>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Gallery categories">
        {CATEGORIES.map((cat) => {
          const active = filter === cat;
          return (
            <button
              key={cat}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => {
                setFilter(cat);
                setLightboxIdx(null);
              }}
              className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs sm:text-sm font-semibold cursor-pointer transition-colors whitespace-nowrap shrink-0 ${
                active
                  ? 'bg-[#06184B] text-white shadow-sm'
                  : 'bg-white border border-[#DCE1EC] text-[#06184B] hover:bg-[#EEF2F9]'
              }`}
            >
              <span className={active ? 'text-[#F7C948]' : 'text-[#D49400]'}>
                {getGalleryIcon(cat)}
              </span>
              <span>{t.gallery.filters[cat]}</span>
            </button>
          );
        })}
      </div>

      {filtered.length === 0 ? (
        <div className="bg-white border border-[#DCE1EC] rounded-2xl p-12 text-center text-sm text-[#4D5975]">
          {lang === 'en'
            ? 'No photos in this category yet. Upload your own photos anytime from the Admin panel.'
            : 'Hakuna picha katika kundi hili bado. Unaweza kuongeza picha kupitia paneli ya Admin.'}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((item, idx) => (
            <motion.figure
              key={item.id}
              layout
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
              className="glass-card rounded-2xl overflow-hidden group hover:shadow-xl transition-shadow"
            >
              <button
                type="button"
                onClick={() => setLightboxIdx(idx)}
                className="block w-full aspect-[4/3] overflow-hidden cursor-pointer"
              >
                <CoastalImage
                  src={item.image}
                  alt={item.alt}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </button>
              <figcaption className="p-4">
                <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8A5E00]">
                  <span className="text-[#D49400]">{getGalleryIcon(item.category)}</span>
                  <span>{t.gallery.filters[item.category]}</span>
                </p>
                <p className="text-sm text-[#06184B] font-medium mt-1">
                  {item.caption[lang]}
                </p>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      )}

      <Lightbox
        items={filtered}
        index={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onChangeIndex={setLightboxIdx}
      />
    </div>
  );
};
