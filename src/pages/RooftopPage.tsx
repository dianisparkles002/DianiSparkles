import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CalendarCheck,
  Plus,
  Sunrise,
  Sunset,
  Wine,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getCopy } from '../data/translations';
import { MenuItem } from '../types';
import { formatKES, normalizeWhatsAppUrl, updatePageSEO } from '../lib/utils';
import { CoastalImage } from '../components/CoastalImage';
import { MenuItemModal } from '../components/MenuItemModal';
import { IMAGES, getMenuItemImage } from '../lib/images';
import { WhatsAppIcon } from '../components/SocialIcons';

export const RooftopPage: React.FC = () => {
  const { lang, navigate, settings, menuItems, addToBasket, setBasketOpen } =
    useApp();
  const t = getCopy(lang);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);

  useEffect(() => {
    updatePageSEO({
      title: `The Rooftop Bar – ${settings.businessName} Diani Beach`,
      description:
        'Open-air rooftop bar in Mvindeni, Diani Beach for sunrise chai, golden-hour cocktails, cold beers and sunset sessions.',
    });
  }, [settings.businessName]);

  const barSelection = menuItems
    .filter((m) =>
      ['Cocktails', 'Beers', 'Spirits', 'Hot Drinks'].includes(m.category),
    )
    .slice(0, 12);

  return (
    <div>
      {/* Rooftop Hero */}
      <section className="relative bg-[#040E2E] text-white py-20 sm:py-28 overflow-hidden">
        <CoastalImage
          src={settings.heroImage || IMAGES.hero}
          alt="Diani Sparkles rooftop bar deck at sunrise"
          eager
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#040E2E]/78 via-[#06184B]/48 to-[#06184B]/22" />
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
        >
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#F7C948] mb-3">
              <Wine className="w-4 h-4" />
              <span>{lang === 'en' ? 'Open-Air Upper Deck · Mvindeni' : 'Ghorofa ya Wazi · Mvindeni'}</span>
            </div>
            <h1 className="font-display text-4xl sm:text-5xl font-semibold text-balance">
              {t.rooftop.title}
            </h1>
            <p className="mt-4 text-base sm:text-lg text-white/90 leading-relaxed max-w-2xl">
              {settings.rooftopIntro[lang]}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => navigate('/#reserve')}
                className="inline-flex items-center gap-2 px-6 py-3 rounded-lg bg-[#F7C948] hover:bg-[#D49400] text-[#040E2E] font-semibold text-sm cursor-pointer transition-colors"
              >
                <CalendarCheck className="w-4 h-4" />
                <span>{t.actions.reserveTable}</span>
              </button>
              <a
                href={normalizeWhatsAppUrl(
                  settings.whatsappDigits,
                  'Hello Diani Sparkles, I would like to reserve a rooftop table.',
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-lg bg-[#25D366] hover:bg-[#1FB858] text-white font-semibold text-sm transition-colors shadow-sm"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>{t.actions.whatsapp}</span>
              </a>
            </div>
          </div>
        </motion.div>
      </section>

      {/* Two Feature Blocks */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 grid grid-cols-1 md:grid-cols-2 gap-8 items-stretch">
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="glass-card rounded-2xl overflow-hidden flex flex-col hover:shadow-lg transition-shadow"
        >
          <CoastalImage
            src={IMAGES.breakfast}
            alt="Sunrise Swahili breakfast and chai"
            className="w-full h-64 object-cover"
          />
          <div className="p-6 flex-1">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#8A5E00] mb-1.5">
              <Sunrise className="w-4 h-4 text-[#D49400]" />
              <span>{lang === 'en' ? 'Morning Session' : 'Asubuhi'}</span>
            </div>
            <h2 className="font-display text-2xl font-semibold text-[#06184B]">
              {t.rooftop.sunriseTitle}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#4D5975] leading-relaxed">
              {t.rooftop.sunriseBody}
            </p>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ delay: 0.08 }}
          className="glass-card rounded-2xl overflow-hidden flex flex-col hover:shadow-lg transition-shadow"
        >
          <CoastalImage
            src={IMAGES.cocktails}
            alt="Sunset cocktails on the rooftop bar"
            className="w-full h-64 object-cover"
          />
          <div className="p-6 flex-1">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#8A5E00] mb-1.5">
              <Sunset className="w-4 h-4 text-[#D49400]" />
              <span>{lang === 'en' ? 'Golden Hour' : 'Jioni'}</span>
            </div>
            <h2 className="font-display text-2xl font-semibold text-[#06184B]">
              {t.rooftop.sunsetTitle}
            </h2>
            <p className="mt-3 text-sm sm:text-base text-[#4D5975] leading-relaxed">
              {t.rooftop.sunsetBody}
            </p>
          </div>
        </motion.div>
      </section>

      {/* Views from upstairs */}
      <section className="bg-[#EEF2F9] border-y border-[#DCE1EC] py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-3xl font-semibold text-[#06184B] mb-6">
            {t.rooftop.viewsTitle}
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {[
              { src: IMAGES.hero, alt: 'Rooftop morning view overlooking coastal palms' },
              { src: IMAGES.cocktails, alt: 'Golden sunset cocktails on the terrace' },
              { src: IMAGES.eventNight, alt: 'Evening music and lights on the rooftop bar' },
            ].map((img) => (
              <div key={img.alt} className="overflow-hidden rounded-xl border border-[#DCE1EC] bg-white group">
                <CoastalImage
                  src={img.src}
                  alt={img.alt}
                  className="w-full h-60 object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Bar Selection */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex items-end justify-between gap-4 mb-8">
          <h2 className="font-display text-3xl font-semibold text-[#06184B]">
            {t.rooftop.selectionTitle}
          </h2>
          <button
            type="button"
            onClick={() => navigate('/menu')}
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#06184B] hover:text-[#8A5E00] whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            <span>{t.actions.browseFullMenu}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {barSelection.map((item) => {
            const photo = getMenuItemImage(item.category, item.image);
            return (
              <motion.div
                key={item.id}
                whileHover={{ y: -2 }}
                className="glass-card rounded-xl p-3.5 flex items-center justify-between gap-3 hover:border-[#D49400]/60 hover:shadow-md transition-all"
              >
                <button
                  type="button"
                  onClick={() => setSelectedItem(item)}
                  className="text-left flex items-center gap-3 min-w-0 cursor-pointer"
                >
                  <CoastalImage
                    src={photo}
                    alt={item.name}
                    className="w-14 h-14 rounded-lg object-cover shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-[11px] font-medium text-[#8A5E00]">{item.category}</p>
                    <h3 className="font-semibold text-sm text-[#06184B] truncate">
                      {item.name}
                    </h3>
                    <p className="text-sm font-bold text-[#06184B] mt-0.5 tabular-nums">
                      {formatKES(item.price)}
                    </p>
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (item.chooseAccompaniment || item.variants?.length) {
                      setSelectedItem(item);
                    } else {
                      addToBasket({
                        key: `${item.id}:std`,
                        id: item.id,
                        name: item.name,
                        price: item.price,
                        image: photo,
                      });
                      setBasketOpen(true);
                    }
                  }}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-lg bg-[#EEF2F9] hover:bg-[#06184B] text-[#06184B] hover:text-white text-xs font-semibold cursor-pointer shrink-0 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>{t.actions.addToOrder}</span>
                </button>
              </motion.div>
            );
          })}
        </div>
      </section>

      <MenuItemModal item={selectedItem} onClose={() => setSelectedItem(null)} />
    </div>
  );
};
