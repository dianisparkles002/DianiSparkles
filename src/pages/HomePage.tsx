import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  BedDouble,
  CalendarDays,
  Car,
  ChefHat,
  ChevronDown,
  ChevronUp,
  Clock,
  MapPin,
  Phone,
  Plus,
  Sun,
  UtensilsCrossed,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getCopy } from '../data/translations';
import { MenuItem } from '../types';
import { formatKES, normalizeWhatsAppUrl, sanitizeHttpUrl, updatePageSEO } from '../lib/utils';
import { getMenuItemImage, IMAGES } from '../lib/images';
import { CoastalImage } from '../components/CoastalImage';
import { MenuItemModal } from '../components/MenuItemModal';
import { ReserveForm } from '../components/ReserveForm';
import { Lightbox } from '../components/Lightbox';
import { GoldSparkleIcon, WhatsAppIcon } from '../components/SocialIcons';

const fadeUp = {
  hidden: { opacity: 0, y: 18 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.45, ease: [0.16, 1, 0.3, 1] as const } },
};

const HERO_SERVICES = ['Bar', 'Restaurant', 'Accommodation', 'Catering', 'Car Wash'];

const HeroTypingServices: React.FC<{ lang: 'en' | 'sw' }> = ({ lang }) => {
  const words =
    lang === 'en'
      ? HERO_SERVICES
      : ['Baa', 'Mgahawa', 'Malazi', 'Upishi', 'Kuosha Magari'];
  const [wordIdx, setWordIdx] = useState(0);
  const [displayed, setDisplayed] = useState(words[0]);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      setDisplayed(words.join(' · '));
      return;
    }

    const currentWord = words[wordIdx % words.length];
    let timer: ReturnType<typeof setTimeout>;

    if (!deleting && displayed === currentWord) {
      timer = setTimeout(() => setDeleting(true), 1500);
    } else if (deleting && displayed.length === 0) {
      setDeleting(false);
      setWordIdx((prev) => (prev + 1) % words.length);
    } else {
      const delay = deleting ? 50 : 95;
      timer = setTimeout(() => {
        setDisplayed(
          deleting
            ? currentWord.slice(0, Math.max(0, displayed.length - 1))
            : currentWord.slice(0, displayed.length + 1),
        );
      }, delay);
    }

    return () => clearTimeout(timer);
  }, [displayed, deleting, wordIdx, words]);

  useEffect(() => {
    setWordIdx(0);
    setDeleting(false);
    setDisplayed(words[0]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [lang]);

  return (
    <p
      aria-label="Bar, Restaurant, Accommodation, Catering, Car Wash"
      className="mt-4 min-h-[1.75rem] text-sm sm:text-base font-semibold uppercase tracking-[0.3em] text-[#F7C948] drop-shadow-[0_2px_12px_rgba(4,14,46,0.9)]"
    >
      <span>{displayed}</span>
      <span className="typing-cursor" aria-hidden="true" />
    </p>
  );
};

export const HomePage: React.FC = () => {
  const {
    lang,
    navigate,
    settings,
    menuItems,
    events,
    gallery,
    rooms,
    carWashServices,
    addToBasket,
    setBasketOpen,
    trackInteraction,
  } = useApp();
  const t = getCopy(lang);
  const [selectedItem, setSelectedItem] = useState<MenuItem | null>(null);
  const [lightboxIdx, setLightboxIdx] = useState<number | null>(null);
  const [heroExpanded, setHeroExpanded] = useState(false);

  useEffect(() => {
    updatePageSEO({
      title: settings.seoTitle,
      description: settings.seoDescription,
      canonicalUrl: settings.canonicalUrl,
    });
  }, [settings]);

  const featuredItems = [...menuItems]
    .filter((m) => m.featured)
    .sort((a, b) => {
      const rank = (c: MenuItem['chunk']) =>
        c === 'kitchen' || c === 'breakfast' ? 0 : 1;
      return rank(a.chunk) - rank(b.chunk);
    })
    .slice(0, 6);
  const upcomingEvents = events.filter((e) => !e.isPast);
  const galleryPreview = gallery.slice(0, 6);

  const serviceCards = [
    {
      title: t.services.restaurant.title,
      desc: t.services.restaurant.desc,
      to: '/menu',
      image: IMAGES.seafood,
      num: '01',
      icon: <UtensilsCrossed className="w-5 h-5" />,
    },
    {
      title: t.services.rooftop.title,
      desc: t.services.rooftop.desc,
      to: '/rooftop',
      image: IMAGES.cocktails,
      num: '02',
      icon: <Sun className="w-5 h-5" />,
    },
    {
      title: t.services.rooms.title,
      desc: t.services.rooms.desc,
      to: '/rooms',
      image: rooms[0]?.image || IMAGES.room,
      num: '03',
      icon: <BedDouble className="w-5 h-5" />,
    },
    {
      title: t.services.catering.title,
      desc: t.services.catering.desc,
      to: '/catering',
      image: settings.cateringHeroImage || IMAGES.catering,
      num: '04',
      icon: <ChefHat className="w-5 h-5" />,
    },
    {
      title: t.services.carWash.title,
      desc: t.services.carWash.desc,
      to: '/car-wash',
      image: carWashServices[0]?.image || IMAGES.carWash,
      num: '05',
      icon: <Car className="w-5 h-5" />,
    },
  ];

  const waOrderUrl = normalizeWhatsAppUrl(
    settings.whatsappDigits,
    lang === 'en'
      ? 'Hello Diani Sparkles, I would like to place a food & drinks order.'
      : 'Habari Diani Sparkles, ningependa kuagiza chakula na vinywaji.',
  );

  const toggleReadMore = () => {
    setHeroExpanded((prev) => {
      if (!prev) trackInteraction('readMore');
      return !prev;
    });
  };

  return (
    <div>
      {/* 1. ULTRA-MODERN MINIMALIST HERO — Full-bleed background extending behind the translucent header bar */}
      <section className="relative w-full min-h-[92vh] sm:min-h-[96vh] pt-[67px] sm:pt-[75px] flex items-center justify-center bg-[#040E2E] text-white overflow-hidden">
        <CoastalImage
          src={settings.heroImage}
          srcSet={
            settings.heroImage === IMAGES.hero
              ? `${IMAGES.heroMobile} 960w, ${IMAGES.hero} 1600w`
              : undefined
          }
          sizes="100vw"
          fetchPriority="high"
          alt="Guests relaxing and dining at Diani Sparkles vibrant open-air rooftop bar and restaurant in Diani Beach"
          eager
          className="absolute inset-0 w-full h-full object-cover object-center scale-[1.02]"
        />
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#040E2E]/55 via-[#06184B]/38 to-[#040E2E]/78"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(4,14,46,0.48)_0%,rgba(4,14,46,0.16)_60%,transparent_100%)]"
          aria-hidden="true"
        />

        <div className="relative z-10 w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 sm:py-24 text-center flex flex-col items-center">
          {/* Accentuated calligraphic logo name WITHOUT circular PNG logo — stacked & centered to match brand identity */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="inline-flex flex-col items-center px-4 sm:px-8"
          >
            <h1 className="font-script font-normal leading-[1.18] tracking-normal text-center select-none drop-shadow-[0_6px_28px_rgba(4,14,46,0.78)]">
              <span className="inline-flex items-start justify-center">
                <span className="inline-block text-6xl sm:text-8xl lg:text-[6.8rem] text-white px-3 py-1">
                  Diani
                </span>
                <GoldSparkleIcon className="w-7 h-7 sm:w-10 sm:h-10 text-[#F7C948] mt-1 sm:mt-3 -ml-1 shrink-0 drop-shadow-[0_0_16px_rgba(247,201,72,0.92)]" />
              </span>
              <span className="block text-6xl sm:text-8xl lg:text-[7.2rem] gold-text px-5 py-1 -mt-4 sm:-mt-7">
                Sparkles
              </span>
            </h1>

            {/* Signature curved gold swoosh centered under the wordmark */}
            <svg
              viewBox="0 0 420 28"
              fill="none"
              aria-hidden="true"
              className="w-60 sm:w-88 lg:w-[400px] h-5 sm:h-6 -mt-1"
            >
              <defs>
                <linearGradient id="heroGoldSwoosh" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#D49400" stopOpacity="0" />
                  <stop offset="28%" stopColor="#F7C948" />
                  <stop offset="72%" stopColor="#FFD966" />
                  <stop offset="100%" stopColor="#D49400" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d="M16 19 Q210 2 404 17"
                stroke="url(#heroGoldSwoosh)"
                strokeWidth="3.5"
                strokeLinecap="round"
              />
            </svg>

            <HeroTypingServices lang={lang} />
          </motion.div>

          {/* Minimal Glassy Action Controls */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.2 }}
            className="mt-8 flex flex-wrap items-center justify-center gap-3"
          >
            <motion.button
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.96 }}
              onClick={toggleReadMore}
              aria-expanded={heroExpanded}
              className="glass-hero-btn inline-flex items-center gap-2 px-6 py-3 rounded-full text-sm font-semibold cursor-pointer transition-all shadow-lg"
            >
              <span>
                {heroExpanded
                  ? lang === 'en'
                    ? 'Read less'
                    : 'Soma kidogo'
                  : lang === 'en'
                  ? 'Read more'
                  : 'Soma zaidi'}
              </span>
              {heroExpanded ? (
                <ChevronUp className="w-4 h-4 text-[#F7C948]" />
              ) : (
                <ChevronDown className="w-4 h-4 text-[#F7C948]" />
              )}
            </motion.button>

            <motion.button
              type="button"
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.96 }}
              onClick={() => navigate('/menu')}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#F7C948] hover:bg-[#E5B42F] text-[#040E2E] font-bold text-sm transition-colors cursor-pointer shadow-lg shadow-black/25"
            >
              <UtensilsCrossed className="w-4 h-4" />
              <span>{t.actions.seeMenu}</span>
            </motion.button>
          </motion.div>

          {/* Hidden wording — smoothly revealed inside a high-contrast frosted glass panel */}
          <AnimatePresence initial={false}>
            {heroExpanded && (
              <motion.div
                key="hero-details"
                initial={{ opacity: 0, height: 0, y: 10 }}
                animate={{ opacity: 1, height: 'auto', y: 0 }}
                exit={{ opacity: 0, height: 0, y: 10 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                className="overflow-hidden w-full max-w-2xl"
              >
                <div className="glass-hero-panel mt-7 rounded-3xl p-6 sm:p-8 space-y-4">
                  <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-[#F7C948]">
                    <MapPin className="w-3.5 h-3.5" />
                    <span>Mvindeni · Diani Beach · Kwale County</span>
                  </p>
                  <h2 className="font-display text-2xl sm:text-4xl font-semibold leading-tight text-white text-balance">
                    {settings.heroTitle[lang]}
                  </h2>
                  <p className="text-sm sm:text-base text-[#EEF2F9]/95 leading-relaxed">
                    {settings.heroSubtext[lang]}
                  </p>
                  <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
                    <motion.button
                      type="button"
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      onClick={() => navigate('/#reserve')}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-[#06184B] hover:bg-[#EEF2F9] font-bold text-xs sm:text-sm cursor-pointer transition-colors shadow-lg"
                    >
                      <CalendarDays className="w-4 h-4 text-[#D49400]" />
                      <span>{t.actions.reserveTable}</span>
                    </motion.button>
                    <motion.a
                      whileHover={{ y: -2 }}
                      whileTap={{ scale: 0.97 }}
                      href={waOrderUrl}
                      onClick={() => trackInteraction('whatsapp')}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#25D366] hover:bg-[#1FB858] text-white font-semibold text-xs sm:text-sm transition-colors shadow-lg"
                    >
                      <WhatsAppIcon className="w-4 h-4" />
                      <span>{t.actions.orderWhatsApp}</span>
                    </motion.a>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      {/* Glassy Info Strip */}
      <section className="glass-card border-x-0 border-t-0 border-b border-[#DCE1EC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 grid grid-cols-1 md:grid-cols-3 gap-3 text-sm">
          <div className="flex items-center gap-2.5 text-[#06184B] font-medium">
            <Clock className="w-4 h-4 text-[#D49400] shrink-0" />
            <span>{settings.hours[lang]}</span>
          </div>
          <a
            href={sanitizeHttpUrl(
              settings.mapsUrl,
              'https://www.google.com/maps/search/?api=1&query=-4.3211875,39.5466875',
            )}
            onClick={() => trackInteraction('maps')}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2.5 text-[#06184B] hover:text-[#D49400] font-medium transition-colors"
          >
            <MapPin className="w-4 h-4 text-[#D49400] shrink-0" />
            <span>{settings.address}</span>
          </a>
          <div className="flex items-center gap-2.5 md:justify-end">
            <Phone className="w-4 h-4 text-[#D49400] shrink-0" />
            <a
              href={`tel:${settings.phoneDisplay.replace(/\s+/g, '')}`}
              onClick={() => trackInteraction('calls')}
              className="font-bold text-[#06184B] hover:text-[#D49400] transition-colors tabular-nums"
            >
              {settings.phoneDisplay}
            </a>
          </div>
        </div>
      </section>

      {/* 2. FIVE SERVICES */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={fadeUp}
          className="max-w-2xl mb-10"
        >
          <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8A5E00] mb-2">
            <GoldSparkleIcon className="w-3.5 h-3.5 text-[#D49400]" />
            <span>Mvindeni Hospitality Hub</span>
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#06184B] text-balance">
            {t.home.everythingTitle}
          </h2>
          <p className="mt-3 text-[#4D5975] text-base leading-relaxed">
            {t.home.everythingSub}
          </p>
        </motion.div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {serviceCards.map((card, i) => (
            <motion.button
              key={card.to}
              type="button"
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, amount: 0.15 }}
              variants={fadeUp}
              whileHover={{ y: -4 }}
              transition={{ duration: 0.2 }}
              onClick={() => navigate(card.to)}
              className={`group text-left glass-card rounded-2xl overflow-hidden hover:border-[#D49400]/70 hover:shadow-[0_14px_34px_rgba(6,24,75,0.12)] transition-all cursor-pointer flex flex-col ${
                i === 0 ? 'lg:col-span-2' : ''
              }`}
            >
              <div className={`w-full overflow-hidden ${i === 0 ? 'h-56 sm:h-64' : 'h-48'}`}>
                <CoastalImage
                  src={card.image}
                  alt={card.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between text-[#D49400] mb-1.5">
                    <span className="text-xs font-bold tabular-nums">{card.num}</span>
                    {card.icon}
                  </div>
                  <h3 className="font-display text-xl font-semibold text-[#06184B]">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-sm text-[#4D5975] leading-relaxed">
                    {card.desc}
                  </p>
                </div>
                <span className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-[#06184B] group-hover:text-[#D49400] transition-colors">
                  <span>{lang === 'en' ? 'Explore' : 'Fungua'}</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </span>
              </div>
            </motion.button>
          ))}
        </div>
      </section>

      {/* 3. GUEST FAVOURITES */}
      <section className="bg-[#EEF2F9] border-y border-[#DCE1EC] py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div className="max-w-2xl">
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8A5E00] mb-2">
                <GoldSparkleIcon className="w-3.5 h-3.5 text-[#D49400]" />
                <span>Signature Dishes &amp; Drinks</span>
              </p>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#06184B] text-balance">
                {t.home.favoritesTitle}
              </h2>
              <p className="mt-3 text-sm sm:text-base text-[#4D5975]">
                {t.home.favoritesSub}
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/menu')}
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#06184B] hover:text-[#D49400] whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{t.actions.browseFullMenu}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredItems.map((item) => {
              const imgUrl = getMenuItemImage(item.category, item.image);
              return (
                <motion.div
                  key={item.id}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true, amount: 0.15 }}
                  variants={fadeUp}
                  whileHover={{ y: -4 }}
                  className="glass-card rounded-2xl overflow-hidden flex flex-col hover:border-[#D49400]/70 hover:shadow-[0_14px_30px_rgba(6,24,75,0.12)] transition-all"
                >
                  <button
                    type="button"
                    onClick={() => setSelectedItem(item)}
                    className="text-left flex-1 cursor-pointer group"
                  >
                    <div className="overflow-hidden">
                      <CoastalImage
                        src={imgUrl}
                        alt={item.name}
                        className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="p-5 pb-3">
                      <p className="text-xs font-medium text-[#8A5E00]">
                        {[
                          item.chefsSpecial ? "Chef's special" : null,
                          item.available ? 'Available' : 'Unavailable',
                          ...item.tags.map((tg) => t.menu.filters[tg]),
                        ]
                          .filter(Boolean)
                          .join(' · ')}
                      </p>
                      <h3 className="font-display text-xl font-semibold text-[#06184B] mt-1">
                        {item.name}
                      </h3>
                      {item.description && (
                        <p className="mt-1.5 text-sm text-[#4D5975] line-clamp-2">
                          {item.description}
                        </p>
                      )}
                    </div>
                  </button>
                  <div className="px-5 pb-5 pt-2 flex items-center justify-between gap-3">
                    <span className="text-base font-bold text-[#06184B] tabular-nums">
                      {formatKES(item.price)}
                    </span>
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.94 }}
                      onClick={() => {
                        if (item.chooseAccompaniment || item.variants?.length) {
                          setSelectedItem(item);
                        } else {
                          addToBasket({
                            key: `${item.id}:std`,
                            id: item.id,
                            name: item.name,
                            price: item.price,
                            image: imgUrl,
                          });
                          setBasketOpen(true);
                        }
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#06184B] hover:bg-[#0B256B] text-[#F7C948] text-xs font-semibold cursor-pointer transition-colors"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{t.actions.addToOrder}</span>
                    </motion.button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 4. CATERING TEASER BANNER (Royal Navy + Gold) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.2 }}
          variants={fadeUp}
          className="relative rounded-2xl overflow-hidden bg-royal-navy text-white grid grid-cols-1 lg:grid-cols-12 items-stretch shadow-xl"
        >
          <div className="lg:col-span-7 p-8 sm:p-12 flex flex-col justify-center">
            <p className="inline-flex items-center gap-2 text-xs font-semibold text-[#F7C948] mb-3">
              <ChefHat className="w-4 h-4" />
              <span>Diani Sparkles Catering</span>
            </p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-balance leading-tight">
              {t.home.cateringBannerTitle}
            </h2>
            <p className="mt-4 text-sm sm:text-base text-[#CBD3E6] max-w-xl leading-relaxed">
              {t.home.cateringBannerSub}
            </p>
            <div className="mt-7 flex flex-wrap gap-3">
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => navigate('/catering')}
                className="px-6 py-3 rounded-lg bg-[#F7C948] text-[#06184B] hover:bg-[#E5B42F] font-bold text-sm cursor-pointer transition-colors"
              >
                {t.actions.exploreCatering}
              </motion.button>
              <motion.button
                type="button"
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => navigate('/catering/quote')}
                className="px-6 py-3 rounded-lg border border-white/40 text-white hover:bg-white/10 font-semibold text-sm cursor-pointer transition-colors"
              >
                {t.actions.requestQuote}
              </motion.button>
            </div>
          </div>
          <div className="lg:col-span-5 min-h-[260px]">
            <CoastalImage
              src={settings.cateringHeroImage || IMAGES.catering}
              alt="Diani Sparkles outdoor coastal wedding catering buffet"
              className="w-full h-full object-cover"
            />
          </div>
        </motion.div>
      </section>

      {/* 5. UPCOMING EVENTS */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-16 sm:pb-20">
        <div className="flex items-end justify-between gap-4 mb-6">
          <h2 className="font-display text-3xl font-semibold text-[#06184B] flex items-center gap-2.5">
            <CalendarDays className="w-6 h-6 text-[#D49400]" />
            <span>{t.home.eventsTitle}</span>
          </h2>
          <button
            type="button"
            onClick={() => navigate('/events')}
            className="text-sm font-semibold text-[#06184B] hover:text-[#D49400] whitespace-nowrap shrink-0 cursor-pointer"
          >
            {t.actions.allEvents}
          </button>
        </div>

        {upcomingEvents.length === 0 ? (
          <div className="glass-card rounded-2xl p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <p className="text-sm text-[#4D5975] max-w-2xl">
              {t.home.eventsEmpty}
            </p>
            <a
              href={normalizeWhatsAppUrl(
                settings.whatsappDigits,
                "Hello Diani Sparkles, what events are happening this week?",
              )}
              onClick={() => trackInteraction('whatsapp')}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-[#25D366] text-white text-sm font-semibold hover:bg-[#1FB858] whitespace-nowrap shrink-0 transition-colors shadow-sm"
            >
              <WhatsAppIcon className="w-4 h-4" />
              <span>{t.actions.whatsapp}</span>
            </a>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {upcomingEvents.map((ev) => (
              <article
                key={ev.id}
                className="glass-card rounded-2xl overflow-hidden"
              >
                <CoastalImage
                  src={ev.image}
                  alt={ev.title}
                  className="w-full h-44 object-cover"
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
              </article>
            ))}
          </div>
        )}
      </section>

      {/* 6. GALLERY TEASER */}
      <section className="bg-[#EEF2F9] border-t border-[#DCE1EC] py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-end justify-between gap-4 mb-8">
            <h2 className="font-display text-3xl font-semibold text-[#06184B]">
              {t.home.galleryTitle}
            </h2>
            <button
              type="button"
              onClick={() => navigate('/gallery')}
              className="text-sm font-semibold text-[#06184B] hover:text-[#D49400] whitespace-nowrap shrink-0 cursor-pointer"
            >
              {t.actions.viewFullGallery}
            </button>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
            {galleryPreview.map((img, i) => (
              <motion.button
                key={img.id}
                type="button"
                whileHover={{ scale: 1.02 }}
                onClick={() => setLightboxIdx(i)}
                className="group relative overflow-hidden rounded-2xl aspect-[4/3] glass-card cursor-pointer"
              >
                <CoastalImage
                  src={img.image}
                  alt={img.alt}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
              </motion.button>
            ))}
          </div>
        </div>
      </section>

      {/* 7. RESERVE A TABLE */}
      <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <ReserveForm id="reserve" />
      </section>

      <MenuItemModal item={selectedItem} onClose={() => setSelectedItem(null)} />
      <Lightbox
        items={galleryPreview}
        index={lightboxIdx}
        onClose={() => setLightboxIdx(null)}
        onChangeIndex={setLightboxIdx}
      />
    </div>
  );
};
