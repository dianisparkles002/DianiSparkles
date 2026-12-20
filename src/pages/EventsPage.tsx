import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CalendarDays,
  ChevronDown,
  ChevronUp,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getCopy } from '../data/translations';
import { normalizeWhatsAppUrl, updatePageSEO } from '../lib/utils';
import { CoastalImage } from '../components/CoastalImage';
import { WhatsAppIcon } from '../components/SocialIcons';

export const EventsPage: React.FC = () => {
  const { lang, navigate, settings, events } = useApp();
  const t = getCopy(lang);
  const [showPast, setShowPast] = useState(true);

  useEffect(() => {
    updatePageSEO({
      title: `Events & Gatherings – ${settings.businessName} Diani Beach`,
      description:
        'Trivia nights, DJ clash competitions, open mic evenings, acoustic music and coastal weekend specials in Diani Beach.',
    });
  }, [settings.businessName]);

  const upcoming = events.filter((e) => !e.isPast);
  const past = events.filter((e) => e.isPast);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-14">
      <div className="max-w-2xl">
        <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#8A5E00] mb-2">
          <CalendarDays className="w-4 h-4 text-[#D49400]" />
          <span>{lang === 'en' ? 'Nights & Gatherings · Diani Beach' : 'Matukio na Sherehe · Diani Beach'}</span>
        </div>
        <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#06184B]">
          {t.events.title}
        </h1>
        <p className="mt-3 text-base text-[#4D5975]">{t.events.intro}</p>
      </div>

      {/* Upcoming */}
      <section className="space-y-5">
        <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#06184B]">
          {t.events.upcoming}
        </h2>
        {upcoming.length === 0 ? (
          <div className="glass-card rounded-2xl p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-sm text-[#4D5975]">{t.events.upcomingEmpty}</p>
            <a
              href={normalizeWhatsAppUrl(
                settings.whatsappDigits,
                'Hello Diani Sparkles, please share your upcoming events schedule.',
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#25D366] hover:bg-[#1FB858] text-white text-sm font-semibold whitespace-nowrap shrink-0 transition-colors shadow-sm"
            >
              <WhatsAppIcon className="w-4 h-4" />
              <span>{t.actions.whatsapp}</span>
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {upcoming.map((ev) => (
              <motion.article
                key={ev.id}
                whileHover={{ y: -4 }}
                className="glass-card rounded-2xl overflow-hidden hover:shadow-lg transition-shadow"
              >
                <CoastalImage
                  src={ev.image}
                  alt={ev.title}
                  className="w-full h-48 object-cover"
                />
                <div className="p-5">
                  <p className="text-xs font-semibold text-[#8A5E00]">
                    {ev.date} {ev.time ? `· ${ev.time}` : ''}
                  </p>
                  <h3 className="font-display text-xl font-semibold text-[#06184B] mt-1">
                    {ev.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#4D5975]">
                    {ev.description[lang]}
                  </p>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </section>

      {/* Collapsible Past Events */}
      <section className="space-y-5">
        <button
          type="button"
          onClick={() => setShowPast((v) => !v)}
          className="inline-flex items-center gap-2 font-display text-2xl font-semibold text-[#06184B] cursor-pointer"
          aria-expanded={showPast}
        >
          <span>{t.events.past}</span>
          {showPast ? (
            <ChevronUp className="w-5 h-5 text-[#D49400]" />
          ) : (
            <ChevronDown className="w-5 h-5 text-[#D49400]" />
          )}
          <span className="text-xs font-sans font-semibold text-[#8A5E00] ml-2">
            {showPast ? t.actions.hidePastEvents : t.actions.showPastEvents}
          </span>
        </button>

        {showPast && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {past.map((ev) => (
              <motion.article
                key={ev.id}
                whileHover={{ y: -4 }}
                className="glass-card rounded-2xl overflow-hidden hover:shadow-lg transition-shadow"
              >
                <CoastalImage
                  src={ev.image}
                  alt={ev.title}
                  className="w-full h-48 object-cover"
                />
                <div className="p-5">
                  <p className="text-xs font-medium text-[#4D5975]">
                    {ev.date}
                    {ev.time ? ` · ${ev.time}` : ''}
                  </p>
                  <h3 className="font-display text-xl font-semibold text-[#06184B] mt-1">
                    {ev.title}
                  </h3>
                  {ev.location && (
                    <p className="inline-flex items-center gap-1 text-xs font-medium text-[#8A5E00] mt-1">
                      <MapPin className="w-3.5 h-3.5 text-[#D49400]" />
                      <span>{ev.location}</span>
                    </p>
                  )}
                  <p className="mt-2.5 text-sm text-[#4D5975] leading-relaxed">
                    {ev.description[lang]}
                  </p>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </section>

      {/* Catering cross-link */}
      <div className="p-6 sm:p-8 rounded-2xl bg-royal-navy text-white flex flex-col sm:flex-row sm:items-center justify-between gap-5 relative overflow-hidden">
        <div className="gold-rule absolute top-0 inset-x-0" />
        <div className="flex items-start gap-3">
          <Sparkles className="w-5 h-5 text-[#F7C948] shrink-0 mt-0.5" />
          <p className="text-sm sm:text-base font-medium text-white/95">
            {t.events.cateringPromo}
          </p>
        </div>
        <button
          type="button"
          onClick={() => navigate('/catering/quote')}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#F7C948] hover:bg-[#D49400] text-[#040E2E] text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors"
        >
          <span>{t.actions.requestQuote}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
