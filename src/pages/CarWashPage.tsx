import React, { useEffect } from 'react';
import { motion } from 'framer-motion';
import { Car, CheckCircle2, Sparkles } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getCopy } from '../data/translations';
import { formatKES, normalizeWhatsAppUrl, updatePageSEO } from '../lib/utils';
import { IMAGES } from '../lib/images';
import { CoastalImage } from '../components/CoastalImage';
import { WhatsAppIcon } from '../components/SocialIcons';

export const CarWashPage: React.FC = () => {
  const { lang, settings, carWashServices } = useApp();
  const t = getCopy(lang);

  useEffect(() => {
    updatePageSEO({
      title: `On-site Car Wash – ${settings.businessName} Diani Beach`,
      description:
        'Full car wash, tuk tuk and motorbike wash, vacuum cleaning, dashboard and interior detailing in Mvindeni, Diani Beach.',
    });
  }, [settings.businessName]);

  return (
    <div>
      {/* Hero Banner */}
      <section className="relative bg-[#040E2E] text-white py-16 sm:py-24 overflow-hidden">
        <CoastalImage
          src={carWashServices[0]?.image || IMAGES.carWash}
          alt="Diani Sparkles on-site car wash detailing service"
          eager
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#040E2E]/78 via-[#06184B]/50 to-[#06184B]/24" />
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
        >
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#F7C948] mb-2">
              <Car className="w-4 h-4" />
              <span>{lang === 'en' ? 'Wash While You Dine · Mvindeni' : 'Osha Gari Unapokula · Mvindeni'}</span>
            </div>
            <h1 className="font-display text-3xl sm:text-5xl font-semibold">
              {t.carWash.title}
            </h1>
            <p className="mt-3 text-base text-white/90 leading-relaxed">
              {t.carWash.intro}
            </p>
          </div>
        </motion.div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {carWashServices.map((srv) => {
            const waUrl = normalizeWhatsAppUrl(
              settings.whatsappDigits,
              `Car wash: ${srv.name.en} (${formatKES(srv.price)})`,
            );
            return (
              <motion.article
                key={srv.id}
                whileHover={{ y: -3 }}
                transition={{ duration: 0.2 }}
                className="glass-card rounded-2xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-[#D49400]/60 hover:shadow-lg transition-shadow"
              >
                <div className="min-w-0 flex items-start gap-4">
                  <div className="w-20 h-20 rounded-xl overflow-hidden border border-[#DCE1EC] shrink-0 bg-[#EEF2F9]">
                    <CoastalImage
                      src={srv.image || IMAGES.carWash}
                      alt={srv.name[lang]}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="min-w-0">
                    <h2 className="font-display text-xl font-semibold text-[#06184B] flex items-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-[#D49400] shrink-0" />
                      <span>{srv.name[lang]}</span>
                    </h2>
                    <p className="mt-1.5 text-sm text-[#4D5975] leading-relaxed">
                      {srv.description[lang]}
                    </p>
                  </div>
                </div>
                <div className="flex sm:flex-col items-center sm:items-end justify-between gap-3 shrink-0">
                  <span className="text-lg font-bold text-[#06184B] tabular-nums">
                    {formatKES(srv.price)}
                  </span>
                  <a
                    href={waUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#25D366] hover:bg-[#1FB858] text-white text-xs font-semibold whitespace-nowrap shrink-0 transition-colors shadow-sm"
                  >
                    <WhatsAppIcon className="w-3.5 h-3.5" />
                    <span>{t.carWash.bookWhatsApp}</span>
                  </a>
                </div>
              </motion.article>
            );
          })}
        </div>

        <div className="bg-[#EEF2F9] border border-[#DCE1EC] rounded-2xl p-6 flex flex-wrap items-center gap-6 text-sm text-[#06184B]">
          <div className="inline-flex items-center gap-2 font-medium">
            <CheckCircle2 className="w-4 h-4 text-[#D49400]" />
            <span>{lang === 'en' ? 'Open daily (Mon–Sun), 08:00 – 23:00' : 'Tunafungua kila siku (Jumatatu–Jumapili), 08:00 – 23:00'}</span>
          </div>
          <div className="inline-flex items-center gap-2 font-medium">
            <CheckCircle2 className="w-4 h-4 text-[#D49400]" />
            <span>{lang === 'en' ? 'Relax upstairs at the rooftop bar while we wash' : 'Pumzika ghorofani tunapoosha gari lako'}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
