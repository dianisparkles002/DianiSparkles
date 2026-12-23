import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, MotionConfig } from 'framer-motion';
import {
  BedDouble,
  CalendarDays,
  Car,
  ChefHat,
  Clock,
  ExternalLink,
  Globe,
  Home,
  Images,
  Mail,
  MapPin,
  Menu,
  Moon,
  Navigation,
  Phone,
  Shield,
  ShoppingBag,
  Sun,
  UtensilsCrossed,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getCopy } from '../data/translations';
import { normalizeWhatsAppUrl, sanitizeHttpUrl } from '../lib/utils';
import { LOGO_DIANI, LOGO_LANGTECH } from '../lib/images';
import {
  FacebookIcon,
  GoldSparkleIcon,
  InstagramIcon,
  LinkedInIcon,
  TikTokIcon,
  WhatsAppIcon,
} from './SocialIcons';
import { OrderDrawer } from './OrderDrawer';
import { PWAInstallButton } from './PWAInstallButton';
import { OfflineIndicator } from './OfflineIndicator';

interface LayoutProps {
  children: React.ReactNode;
}

const EXACT_MAPS_URL =
  'https://www.google.com/maps/place/Diani+Sparkles+Bar,+Restaurant+%26+Accommodation/@-4.3211875,39.5466875,753m/data=!3m2!1e3!4b1!4m6!3m5!1s0x18404f18e59aac4d:0x46e10d630c48f7d5!8m2!3d-4.3211875!4d39.5466875!16s%2Fg%2F11qb69gpx0?entry=ttu&g_ep=EgoyMDI2MTIxNi4wIKXMDSoASAFQAw%3D%3D';

export const Layout: React.FC<LayoutProps> = ({ children }) => {
  const {
    lang,
    setLang,
    theme,
    toggleTheme,
    trackInteraction,
    path,
    navigate,
    settings,
    basketCount,
    setBasketOpen,
  } = useApp();
  const t = getCopy(lang);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [pastHero, setPastHero] = useState(false);
  const [navHidden, setNavHidden] = useState(false);
  const lastScrollY = useRef(0);

  useEffect(() => {
    setNavHidden(false);
    lastScrollY.current = window.scrollY;
    const onScroll = () => {
      const y = Math.max(window.scrollY, 0);
      setScrolled(y > 24);
      setPastHero(y > Math.max(window.innerHeight * 0.72, 420));

      const delta = y - lastScrollY.current;
      if (y <= 80) {
        setNavHidden(false);
      } else if (delta > 8) {
        setNavHidden(true);
      } else if (delta < -8) {
        setNavHidden(false);
      }
      if (Math.abs(delta) > 8 || y <= 80) {
        lastScrollY.current = y;
      }
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
    };
  }, [path]);

  useEffect(() => {
    document.documentElement.dataset.navHidden =
      navHidden && !mobileMenuOpen ? 'true' : 'false';
    return () => {
      document.documentElement.dataset.navHidden = 'false';
    };
  }, [navHidden, mobileMenuOpen]);

  const overHero = path === '/' && !pastHero;

  const navItems = [
    { label: t.nav.home, to: '/', icon: <Home className="w-4 h-4" /> },
    { label: t.nav.menu, to: '/menu', icon: <UtensilsCrossed className="w-4 h-4" /> },
    { label: t.nav.rooftop, to: '/rooftop', icon: <Sun className="w-4 h-4" /> },
    { label: t.nav.rooms, to: '/rooms', icon: <BedDouble className="w-4 h-4" /> },
    { label: t.nav.catering, to: '/catering', icon: <ChefHat className="w-4 h-4" /> },
    { label: t.nav.events, to: '/events', icon: <CalendarDays className="w-4 h-4" /> },
    { label: t.nav.gallery, to: '/gallery', icon: <Images className="w-4 h-4" /> },
    { label: t.nav.carWash, to: '/car-wash', icon: <Car className="w-4 h-4" /> },
    { label: t.nav.contact, to: '/contact', icon: <Phone className="w-4 h-4" /> },
  ];

  const isActive = (to: string) => {
    if (to === '/') return path === '/';
    return path === to || path.startsWith(`${to}/`);
  };

  const waQuickUrl = normalizeWhatsAppUrl(
    settings.whatsappDigits,
    lang === 'en'
      ? 'Hello Diani Sparkles, I would like to make an enquiry.'
      : 'Habari Diani Sparkles, ningependa kuuliza kuhusu huduma zenu.',
  );

  const fbUrl = sanitizeHttpUrl(
    settings.facebookUrl,
    'https://www.facebook.com/profile.php?id=61596941510696',
  );
  const igUrl = sanitizeHttpUrl(
    settings.instagramUrl,
    'https://www.instagram.com/diani_sparkles_bar_restaurant/',
  );
  const ttUrl = sanitizeHttpUrl(
    settings.tiktokUrl,
    'https://www.tiktok.com/@diani_sparkles?lang=en',
  );
  const liUrl = sanitizeHttpUrl(
    settings.linkedinUrl,
    'https://www.linkedin.com/company/diani-sparkles-bar-restaurant/home/?viewAsMember=true',
  );
  const mapLink = sanitizeHttpUrl(settings.mapsUrl, EXACT_MAPS_URL);

  const handleNav = (to: string) => {
    setMobileMenuOpen(false);
    navigate(to);
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-screen flex flex-col bg-transparent text-[#0C1733] dark:text-[#EEF2F9] transition-colors duration-200">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-[100] focus:bg-[#06184B] focus:text-[#F7C948] focus:px-4 focus:py-2 focus:rounded-md"
        >
          {t.skipToContent}
        </a>

        {/* Fixed Translucent Topmost Header Container (hairline + nav bar together) */}
        <header
          className={`fixed top-0 inset-x-0 z-40 border-b transition-all duration-300 ease-out will-change-transform ${
            navHidden && !mobileMenuOpen
              ? '-translate-y-full opacity-0 pointer-events-none'
              : 'translate-y-0 opacity-100'
          } ${
            overHero
              ? scrolled
                ? 'glass-nav-hero-scrolled text-white'
                : 'glass-nav-hero text-white'
              : scrolled
              ? 'glass-nav-scrolled'
              : 'glass-nav'
          }`}
        >
          <div className="h-0.5 bg-gradient-to-r from-transparent via-[#F7C948]/80 to-transparent" />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 sm:h-[72px] flex items-center justify-between gap-3">
            {/* Circular Brand Logo + Wordmark */}
            <motion.button
              type="button"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleNav('/')}
              className="flex items-center gap-2.5 whitespace-nowrap shrink-0 cursor-pointer group"
            >
              <img
                src={LOGO_DIANI}
                alt="Diani Sparkles logo"
                decoding="async"
                className="w-10 h-10 sm:w-12 sm:h-12 rounded-full object-contain bg-white shadow-sm ring-1 ring-[#D49400]/40 group-hover:ring-[#D49400] transition-all"
              />
              <span
                className={`font-display text-lg sm:text-xl font-semibold tracking-tight transition-colors ${
                  overHero ? 'text-white drop-shadow-sm' : 'text-[#06184B] dark:text-white'
                }`}
              >
                {settings.businessName}
              </span>
            </motion.button>

            {/* Desktop Nav */}
            <nav
              aria-label="Primary"
              className={`hidden xl:flex items-center gap-3.5 text-[13px] font-semibold transition-colors ${
                overHero ? 'text-white/95' : 'text-[#0C1733] dark:text-[#E8ECF5]'
              }`}
            >
              {navItems.map((item) => {
                const active = isActive(item.to);
                return (
                  <button
                    key={item.to}
                    type="button"
                    onClick={() => handleNav(item.to)}
                    className={`relative whitespace-nowrap shrink-0 cursor-pointer py-2 px-1 transition-colors flex items-center gap-1.5 ${
                      active
                        ? overHero
                          ? 'text-[#F7C948]'
                          : 'text-[#06184B] dark:text-[#F7C948]'
                        : overHero
                        ? 'hover:text-[#F7C948]'
                        : 'hover:text-[#06184B] dark:hover:text-white'
                    }`}
                  >
                    <span className={active ? (overHero ? 'text-[#F7C948]' : 'text-[#D49400]') : 'opacity-75'}>
                      {item.icon}
                    </span>
                    <span>{item.label}</span>
                    {active && (
                      <motion.span
                        layoutId="nav-active-underline"
                        className="absolute bottom-0 inset-x-0 h-0.5 bg-[#F7C948] rounded-full"
                        transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      />
                    )}
                  </button>
                );
              })}
            </nav>

            {/* Right Controls */}
            <div className="flex items-center gap-2 shrink-0">
              <PWAInstallButton variant="header" overHero={overHero} />
              {/* Light / Dark Mode Toggle */}
              <motion.button
                type="button"
                whileTap={{ scale: 0.92 }}
                onClick={toggleTheme}
                aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
                title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
                className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#DCE1EC] bg-[#F8F9FC] dark:bg-[#0E2052] text-[#06184B] dark:text-[#F7C948] hover:border-[#D49400] cursor-pointer transition-colors"
              >
                {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              </motion.button>

              {/* Language Switch */}
              <div
                className="hidden sm:flex items-center text-xs font-semibold text-[#4D5975] border border-[#DCE1EC] rounded-lg overflow-hidden bg-[#F8F9FC] dark:bg-[#0E2052]"
                role="group"
                aria-label="Language"
              >
                <Globe className="w-3.5 h-3.5 text-[#D49400] ml-2 mr-1" />
                <button
                  type="button"
                  onClick={() => setLang('en')}
                  className={`px-2 py-1.5 cursor-pointer transition-colors ${
                    lang === 'en' ? 'bg-[#06184B] text-[#F7C948]' : 'hover:bg-[#EEF2F9] dark:hover:bg-white/10'
                  }`}
                >
                  EN
                </button>
                <button
                  type="button"
                  onClick={() => setLang('sw')}
                  className={`px-2 py-1.5 cursor-pointer transition-colors ${
                    lang === 'sw' ? 'bg-[#06184B] text-[#F7C948]' : 'hover:bg-[#EEF2F9] dark:hover:bg-white/10'
                  }`}
                >
                  SW
                </button>
              </div>

              <motion.button
                type="button"
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.97 }}
                onClick={() => handleNav('/#reserve')}
                className="hidden md:inline-flex items-center gap-1.5 px-4 py-2 text-xs sm:text-sm font-semibold text-[#F7C948] bg-[#06184B] dark:bg-[#F7C948] dark:text-[#040E2E] hover:bg-[#0B256B] dark:hover:bg-[#E5B42F] rounded-lg shadow-sm transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                <GoldSparkleIcon className="w-3.5 h-3.5" />
                <span>{t.nav.reserve}</span>
              </motion.button>

              <button
                type="button"
                onClick={() => setMobileMenuOpen((o) => !o)}
                aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                aria-expanded={mobileMenuOpen}
                className={`xl:hidden inline-flex items-center justify-center w-9 h-9 rounded-lg border cursor-pointer transition-colors ${
                  overHero
                    ? 'border-white/30 bg-white/10 text-white hover:bg-white/20'
                    : 'border-[#DCE1EC] text-[#06184B] dark:text-[#F7C948] hover:bg-[#EEF2F9]'
                }`}
              >
                {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
              </button>
            </div>
          </div>

          {/* Animated Mobile Drawer */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.22 }}
                className="xl:hidden overflow-hidden border-t border-[#DCE1EC]/70 dark:border-[#F7C948]/25 glass-drawer"
              >
                <div className="px-4 py-4 space-y-4">
                  <nav className="grid grid-cols-2 gap-1.5">
                    {navItems.map((item) => (
                      <button
                        key={item.to}
                        type="button"
                        onClick={() => handleNav(item.to)}
                        className={`flex items-center gap-2 text-left px-3 py-2.5 rounded-lg text-sm font-semibold cursor-pointer transition-colors ${
                          isActive(item.to)
                            ? 'bg-[#06184B] text-[#F7C948] dark:bg-[#F7C948] dark:text-[#040E2E]'
                            : 'text-[#0C1733] dark:text-[#EEF2F9] hover:bg-[#06184B]/10 dark:hover:bg-white/10'
                        }`}
                      >
                        {item.icon}
                        <span>{item.label}</span>
                      </button>
                    ))}
                  </nav>
                  <div className="pt-3 border-t border-[#DCE1EC] dark:border-white/15 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center border border-[#DCE1EC] dark:border-white/20 rounded-lg overflow-hidden text-xs font-semibold">
                      <button
                        type="button"
                        onClick={() => setLang('en')}
                        className={`px-3 py-2 cursor-pointer ${
                          lang === 'en' ? 'bg-[#06184B] text-[#F7C948] dark:bg-[#F7C948] dark:text-[#040E2E]' : 'text-[#4D5975] dark:text-[#CBD3E6]'
                        }`}
                      >
                        EN
                      </button>
                      <button
                        type="button"
                        onClick={() => setLang('sw')}
                        className={`px-3 py-2 cursor-pointer ${
                          lang === 'sw' ? 'bg-[#06184B] text-[#F7C948] dark:bg-[#F7C948] dark:text-[#040E2E]' : 'text-[#4D5975] dark:text-[#CBD3E6]'
                        }`}
                      >
                        SW
                      </button>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleNav('/admin')}
                      className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold rounded-lg border border-[#DCE1EC] text-[#06184B] dark:text-[#F7C948] cursor-pointer"
                    >
                      <Shield className="w-3.5 h-3.5" />
                      <span>Admin</span>
                    </button>
                    <PWAInstallButton variant="drawer" />
                    <button
                      type="button"
                      onClick={() => handleNav('/#reserve')}
                      className="px-4 py-2 text-xs font-semibold text-[#F7C948] bg-[#06184B] rounded-lg cursor-pointer"
                    >
                      {t.nav.reserve}
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </header>

        {/* Page Content */}
        <motion.main
          key={path}
          id="main-content"
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.25, ease: [0.16, 1, 0.3, 1] }}
          className={`flex-1 ${path === '/' ? '' : 'pt-[67px] sm:pt-[75px]'}`}
        >
          {children}
        </motion.main>

        {/* Royal Navy & Gold Luxury Footer with Clickable Google Map Flex */}
        <footer className="bg-royal-navy text-[#E8ECF5] pt-16 pb-10 relative overflow-hidden">
          <div className="gold-rule h-[2px] w-full absolute top-0 inset-x-0" />
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            {/* Top Flex / Grid */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-10">
              {/* Brand Column */}
              <div className="md:col-span-5 space-y-4">
                <div className="flex items-center gap-3.5">
                  <img
                    src={LOGO_DIANI}
                    alt="Diani Sparkles Bar & Restaurant & Accommodations logo"
                    loading="lazy"
                    decoding="async"
                    className="w-16 h-16 rounded-full bg-white p-0.5 object-contain shadow-md ring-2 ring-[#F7C948]/60"
                  />
                  <div>
                    <p className="font-display text-2xl font-semibold text-white leading-tight">
                      {settings.businessName}
                    </p>
                    <p className="text-xs font-medium text-[#F7C948]">
                      Bar · Restaurant · Accommodations · Catering
                    </p>
                  </div>
                </div>
                <p className="text-sm leading-relaxed text-[#CBD3E6] max-w-md">
                  {t.footer.blurb}
                </p>
                <p className="inline-flex items-center gap-2 text-sm font-medium text-[#F7C948]">
                  <Clock className="w-4 h-4 shrink-0" />
                  <span>{settings.hours[lang]}</span>
                </p>

                {/* Social Media Icon Links */}
                <div className="pt-2 flex flex-wrap items-center gap-2.5">
                  {[
                    { label: 'Facebook', href: fbUrl, icon: <FacebookIcon className="w-4 h-4" /> },
                    { label: 'Instagram', href: igUrl, icon: <InstagramIcon className="w-4 h-4" /> },
                    { label: 'TikTok', href: ttUrl, icon: <TikTokIcon className="w-4 h-4" /> },
                    { label: 'LinkedIn', href: liUrl, icon: <LinkedInIcon className="w-4 h-4" /> },
                    {
                      label: 'WhatsApp',
                      href: waQuickUrl,
                      icon: <WhatsAppIcon className="w-4 h-4" />,
                      onClick: () => trackInteraction('whatsapp'),
                    },
                  ].map((s) => (
                    <motion.a
                      key={s.label}
                      whileHover={{ y: -2, scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      href={s.href}
                      onClick={s.onClick}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={s.label}
                      title={s.label}
                      className="w-10 h-10 rounded-full bg-white/10 hover:bg-[#F7C948] text-white hover:text-[#06184B] flex items-center justify-center transition-colors border border-white/15"
                    >
                      {s.icon}
                    </motion.a>
                  ))}
                </div>

                {/* Language & Theme Repeat */}
                <div className="pt-2 flex flex-wrap items-center gap-2 text-xs font-semibold">
                  <button
                    type="button"
                    onClick={() => setLang('en')}
                    className={`px-3 py-1.5 rounded-md border cursor-pointer transition-colors ${
                      lang === 'en'
                        ? 'bg-[#F7C948] text-[#06184B] border-[#F7C948]'
                        : 'border-white/25 text-[#CBD3E6] hover:text-white'
                    }`}
                  >
                    EN
                  </button>
                  <button
                    type="button"
                    onClick={() => setLang('sw')}
                    className={`px-3 py-1.5 rounded-md border cursor-pointer transition-colors ${
                      lang === 'sw'
                        ? 'bg-[#F7C948] text-[#06184B] border-[#F7C948]'
                        : 'border-white/25 text-[#CBD3E6] hover:text-white'
                    }`}
                  >
                    SW
                  </button>
                  <button
                    type="button"
                    onClick={toggleTheme}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-white/25 text-[#CBD3E6] hover:text-[#F7C948] hover:border-[#F7C948]/50 cursor-pointer transition-colors"
                  >
                    {theme === 'dark' ? <Sun className="w-3.5 h-3.5" /> : <Moon className="w-3.5 h-3.5" />}
                    <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
                  </button>
                  <PWAInstallButton variant="footer" />
                </div>
              </div>

              {/* Explore Links */}
              <div className="md:col-span-3">
                <h3 className="text-sm font-semibold text-[#F7C948] mb-4 flex items-center gap-1.5">
                  <GoldSparkleIcon className="w-3.5 h-3.5" />
                  <span>{t.footer.explore}</span>
                </h3>
                <ul className="space-y-2.5 text-sm text-[#CBD3E6]">
                  {navItems.map((item) => (
                    <li key={item.to}>
                      <button
                        type="button"
                        onClick={() => handleNav(item.to)}
                        className="flex items-center gap-2 hover:text-[#F7C948] cursor-pointer transition-colors"
                      >
                        <span className="opacity-70">{item.icon}</span>
                        <span>{item.label}</span>
                      </button>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Find & Reach Us */}
              <div className="md:col-span-4 space-y-3">
                <h3 className="text-sm font-semibold text-[#F7C948] mb-4 flex items-center gap-1.5">
                  <GoldSparkleIcon className="w-3.5 h-3.5" />
                  <span>{t.footer.reachUs}</span>
                </h3>
                <div className="space-y-3 text-sm text-[#CBD3E6]">
                  <a
                    href={`tel:${settings.phoneDisplay.replace(/\s+/g, '')}`}
                    onClick={() => trackInteraction('calls')}
                    className="flex items-center gap-2.5 hover:text-[#F7C948] transition-colors tabular-nums"
                  >
                    <Phone className="w-4 h-4 text-[#F7C948] shrink-0" />
                    <span>{settings.phoneDisplay}</span>
                  </a>
                  <a
                    href={waQuickUrl}
                    onClick={() => trackInteraction('whatsapp')}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2.5 hover:text-[#F7C948] transition-colors"
                  >
                    <WhatsAppIcon className="w-4 h-4 text-[#25D366] shrink-0" />
                    <span>WhatsApp: +{settings.whatsappDigits}</span>
                  </a>
                  <a
                    href={`mailto:${settings.email}`}
                    className="flex items-center gap-2.5 hover:text-[#F7C948] transition-colors break-all"
                  >
                    <Mail className="w-4 h-4 text-[#F7C948] shrink-0" />
                    <span>{settings.email}</span>
                  </a>
                  <p className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-[#F7C948] shrink-0 mt-0.5" />
                    <span>{settings.address}</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Clickable Glassy Google Maps Flex Strip */}
            <div className="flex flex-col md:flex-row items-stretch gap-0 rounded-2xl overflow-hidden border border-[#F7C948]/35 bg-white/10 backdrop-blur-xl shadow-2xl">
              <div className="relative flex-1 min-h-[210px] sm:min-h-[230px] bg-[#040E2E]">
                <iframe
                  title="Diani Sparkles Bar, Restaurant & Accommodation Google Map"
                  src="https://maps.google.com/maps?q=-4.3211875,39.5466875&z=16&output=embed"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="w-full h-full min-h-[210px] border-0"
                />
                {/* Subtle clickable overlay link to open exact Google Maps place */}
                <a
                  href={mapLink}
                  onClick={() => trackInteraction('maps')}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label="Open Diani Sparkles in Google Maps"
                  className="absolute inset-0 bg-transparent hover:bg-[#06184B]/10 transition-colors"
                />
              </div>
              <a
                href={mapLink}
                onClick={() => trackInteraction('maps')}
                target="_blank"
                rel="noopener noreferrer"
                className="md:w-72 p-6 flex flex-col justify-between gap-4 bg-[#040E2E]/90 hover:bg-[#0B256B]/90 transition-colors group"
              >
                <div className="space-y-2">
                  <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-[#F7C948]">
                    <Navigation className="w-3.5 h-3.5" />
                    <span>Google Maps</span>
                  </span>
                  <h4 className="font-display text-lg font-semibold text-white leading-snug">
                    Find Diani Sparkles in Mvindeni
                  </h4>
                  <p className="text-xs text-[#CBD3E6] leading-relaxed">
                    Tap to open turn-by-turn directions, reviews, and live location directly in Google Maps.
                  </p>
                </div>
                <span className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-[#F7C948] text-[#040E2E] text-xs font-bold group-hover:bg-white transition-colors">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>{t.actions.openMaps}</span>
                  <ExternalLink className="w-3 h-3" />
                </span>
              </a>
            </div>

            {/* Bottom Bar with LangTech Credit Logo */}
            <div className="pt-6 border-t border-white/15 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-[#CBD3E6]">
              <p className="text-center md:text-left">{t.footer.rights}</p>

              <div className="flex flex-wrap items-center justify-center gap-4">
                <motion.a
                  whileHover={{ scale: 1.03 }}
                  whileTap={{ scale: 0.97 }}
                  href="https://langtech.ai.studio/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2.5 px-3.5 py-2 rounded-lg bg-black/50 hover:bg-black/75 border border-white/15 transition-colors group"
                >
                  <img
                    src={LOGO_LANGTECH}
                    alt="LangTech logo"
                    loading="lazy"
                    decoding="async"
                    className="w-7 h-7 rounded object-contain bg-black"
                  />
                  <span className="text-left leading-tight">
                    <span className="block text-[10px] text-[#9BA8C7]">
                      Designed &amp; built by
                    </span>
                    <span className="font-semibold text-white group-hover:text-[#F7C948] transition-colors inline-flex items-center gap-1">
                      LangTech
                      <ExternalLink className="w-3 h-3" />
                    </span>
                  </span>
                </motion.a>

                <button
                  type="button"
                  onClick={() => handleNav('/admin')}
                  className="inline-flex items-center gap-1.5 text-[#CBD3E6] hover:text-[#F7C948] cursor-pointer transition-colors"
                >
                  <Shield className="w-3.5 h-3.5" />
                  <span>{t.footer.adminPortal}</span>
                </button>
              </div>
            </div>
          </div>
        </footer>

        {/* Floating Lower-Right Quick Action Icons (Call Now, WhatsApp, and Order Basket) */}
        {path !== '/admin' && (
          <div className="fixed bottom-5 right-4 sm:right-6 z-40 flex flex-col items-end gap-2.5">
            <AnimatePresence>
              {basketCount > 0 && (
                <motion.button
                  type="button"
                  initial={{ opacity: 0, scale: 0.8, y: 12 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.8, y: 12 }}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.94 }}
                  onClick={() => setBasketOpen(true)}
                  className="inline-flex items-center gap-2 bg-[#06184B] hover:bg-[#0B256B] text-white pl-4 pr-3 py-2.5 rounded-full shadow-xl border border-[#F7C948]/60 font-semibold text-xs cursor-pointer"
                  aria-label={t.actions.viewOrder}
                >
                  <ShoppingBag className="w-4 h-4 text-[#F7C948]" />
                  <span>{t.actions.viewOrder}</span>
                  <span className="bg-[#F7C948] text-[#06184B] text-[11px] font-bold px-1.5 py-0.5 rounded-full tabular-nums">
                    {basketCount}
                  </span>
                </motion.button>
              )}
            </AnimatePresence>

            <motion.a
              whileHover={{ scale: 1.1, x: -2 }}
              whileTap={{ scale: 0.92 }}
              href={waQuickUrl}
              onClick={() => trackInteraction('whatsapp')}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={t.actions.whatsapp}
              title={t.actions.whatsapp}
              className="group relative w-12 h-12 rounded-full bg-[#25D366] hover:bg-[#1FB858] text-white shadow-lg flex items-center justify-center ring-2 ring-white/80 dark:ring-[#040E2E] transition-colors"
            >
              <WhatsAppIcon className="w-6 h-6" />
              <span className="hidden sm:block pointer-events-none opacity-0 group-hover:opacity-100 absolute right-14 whitespace-nowrap px-2.5 py-1 rounded-md bg-[#040E2E] text-white text-xs font-medium shadow transition-opacity">
                {t.actions.whatsapp}
              </span>
            </motion.a>

            <motion.a
              whileHover={{ scale: 1.1, x: -2 }}
              whileTap={{ scale: 0.92 }}
              href={`tel:${settings.phoneDisplay.replace(/\s+/g, '')}`}
              onClick={() => trackInteraction('calls')}
              aria-label={t.actions.callNow}
              title={`${t.actions.callNow}: ${settings.phoneDisplay}`}
              className="group relative w-12 h-12 rounded-full bg-[#06184B] hover:bg-[#0B256B] text-[#F7C948] shadow-lg flex items-center justify-center ring-2 ring-[#F7C948]/70 transition-colors"
            >
              <Phone className="w-5 h-5" />
              <span className="hidden sm:block pointer-events-none opacity-0 group-hover:opacity-100 absolute right-14 whitespace-nowrap px-2.5 py-1 rounded-md bg-[#040E2E] text-[#F7C948] text-xs font-medium shadow transition-opacity">
                {t.actions.callNow}
              </span>
            </motion.a>
          </div>
        )}

        <OrderDrawer />
        <OfflineIndicator />
      </div>
    </MotionConfig>
  );
};
