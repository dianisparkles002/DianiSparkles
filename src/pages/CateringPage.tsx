import React, { useEffect, useMemo, useState } from 'react';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  FileDown,
  Plus,
  Sparkles,
  Trash2,
} from 'lucide-react';
import {
  CateringCourse,
  CateringCuisine,
  DietaryTag,
} from '../types';
import { useApp } from '../context/AppContext';
import { getCopy } from '../data/translations';
import { db, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  formatKES,
  isValidKenyanPhone,
  normalizeWhatsAppUrl,
  safeId,
  updatePageSEO,
} from '../lib/utils';
import { downloadCateringCataloguePDF } from '../lib/pdfGenerator';
import { CoastalImage } from '../components/CoastalImage';
import { WhatsAppIcon } from '../components/SocialIcons';
import { IMAGES } from '../lib/images';

const SUBNAV = [
  { key: 'overview', to: '/catering' },
  { key: 'services', to: '/catering/services' },
  { key: 'menu', to: '/catering/menu' },
  { key: 'packages', to: '/catering/packages' },
  { key: 'pricing', to: '/catering/pricing' },
  { key: 'howToBook', to: '/catering/how-to-book' },
  { key: 'quote', to: '/catering/quote' },
] as const;

export const CateringPage: React.FC = () => {
  const {
    lang,
    path,
    navigate,
    settings,
    cateringServices,
    cateringMenu,
    cateringPackages,
    cateringAddons,
    deliveryZones,
    cateringTerms,
    cateringFaqs,
    testimonials,
    quoteItems,
    quotePackage,
    quoteService,
    setQuotePackage,
    setQuoteService,
    addQuoteItem,
    removeQuoteItem,
    clearQuoteDraft,
  } = useApp();
  const t = getCopy(lang);

  // Determine active catering sub-page
  const activeTab = useMemo(() => {
    if (path === '/catering/services') return 'services';
    if (path === '/catering/menu') return 'menu';
    if (path === '/catering/packages') return 'packages';
    if (path === '/catering/pricing') return 'pricing';
    if (path === '/catering/how-to-book') return 'howToBook';
    if (path === '/catering/quote') return 'quote';
    return 'overview';
  }, [path]);

  // Menu filters
  const [courseFilter, setCourseFilter] = useState<'all' | CateringCourse>('all');
  const [cuisineFilter, setCuisineFilter] = useState<'all' | CateringCuisine>('all');
  const [dietFilter, setDietFilter] = useState<'all' | DietaryTag>('all');
  const [openFaq, setOpenFaq] = useState<string | null>(cateringFaqs[0]?.id || null);

  // Quote Form state
  const [qName, setQName] = useState('');
  const [qPhone, setQPhone] = useState('');
  const [qEmail, setQEmail] = useState('');
  const [qService, setQService] = useState(
    quoteService || cateringServices[0]?.title.en || 'Wedding & private event catering',
  );
  const [qDate, setQDate] = useState('');
  const [qLocation, setQLocation] = useState('');
  const [qGuests, setQGuests] = useState(50);
  const [qPackage, setQPackage] = useState(quotePackage || '');
  const [qDietary, setQDietary] = useState('');
  const [qBudget, setQBudget] = useState('');
  const [qAddons, setQAddons] = useState<string[]>([]);
  const [qMessage, setQMessage] = useState('');
  const [qHoneypot, setQHoneypot] = useState('');
  const [qSubmitting, setQSubmitting] = useState(false);
  const [qError, setQError] = useState('');
  const [qSuccess, setQSuccess] = useState(false);

  useEffect(() => {
    if (quotePackage) setQPackage(quotePackage);
    if (quoteService) setQService(quoteService);
  }, [quotePackage, quoteService]);

  useEffect(() => {
    updatePageSEO({
      title: `Catering Services – ${settings.businessName} Diani Beach & Kwale`,
      description:
        'Beach wedding catering, corporate conferences, outside buffets, villa private chefs and packed safari lunch boxes by Diani Sparkles in Kwale County.',
    });
  }, [settings.businessName]);

  const handleDownloadPDF = () => {
    downloadCateringCataloguePDF({
      settings,
      services: cateringServices,
      menu: cateringMenu,
      packages: cateringPackages,
      addons: cateringAddons,
      zones: deliveryZones,
      terms: cateringTerms,
    });
  };

  const filteredMenu = useMemo(() => {
    return cateringMenu.filter((item) => {
      if (courseFilter !== 'all' && item.course !== courseFilter) return false;
      if (cuisineFilter !== 'all' && item.cuisine !== cuisineFilter) return false;
      if (dietFilter !== 'all' && !item.tags.includes(dietFilter)) return false;
      return true;
    });
  }, [cateringMenu, courseFilter, cuisineFilter, dietFilter]);

  const waCateringUrl = normalizeWhatsAppUrl(
    settings.whatsappDigits,
    `Hello Diani Sparkles, I'd like a catering quote for ${qService || 'my event'}${
      qDate ? `, ${qDate}` : ''
    }${qGuests ? `, ${qGuests} guests` : ''}.`,
  );

  const toggleAddon = (name: string) => {
    setQAddons((prev) =>
      prev.includes(name) ? prev.filter((x) => x !== name) : [...prev, name],
    );
  };

  const submitQuote = async (e: React.FormEvent) => {
    e.preventDefault();
    setQError('');
    if (qHoneypot) return;

    if (!qName.trim() || !qPhone.trim() || !qService.trim() || !qDate || !qLocation.trim()) {
      setQError(t.forms.requiredError);
      return;
    }
    if (!isValidKenyanPhone(qPhone)) {
      setQError(t.forms.phoneError);
      return;
    }

    setQSubmitting(true);
    const id = safeId('quote');
    try {
      await setDoc(doc(db, 'catering_quotes', id), {
        name: qName.trim().slice(0, 120),
        phone: qPhone.trim().slice(0, 30),
        ...(qEmail.trim() ? { email: qEmail.trim().slice(0, 160) } : {}),
        eventType: qService.trim().slice(0, 160),
        date: qDate,
        location: qLocation.trim().slice(0, 200),
        guests: Number(qGuests),
        ...(qPackage ? { preferredPackage: qPackage.slice(0, 120) } : {}),
        ...(qDietary.trim() ? { dietaryNeeds: qDietary.trim().slice(0, 500) } : {}),
        ...(qBudget.trim() ? { budgetRange: qBudget.trim().slice(0, 120) } : {}),
        ...(qAddons.length > 0 ? { addons: qAddons.slice(0, 30) } : {}),
        ...(quoteItems.length > 0
          ? {
              selectedItems: quoteItems
                .slice(0, 60)
                .map((i) => ({ name: i.name, price: i.price, unit: i.unit })),
            }
          : {}),
        ...(qMessage.trim() ? { message: qMessage.trim().slice(0, 2000) } : {}),
        status: 'new',
        createdAt: serverTimestamp(),
      });
      setQSuccess(true);
    } catch (err) {
      try {
        handleFirestoreError(err, OperationType.CREATE, `catering_quotes/${id}`);
      } catch {
        setQError(t.forms.errorSubmit);
      }
    } finally {
      setQSubmitting(false);
    }
  };

  const priceNotice = settings.pricesConfirmed
    ? t.catering.confirmedBanner
    : t.catering.placeholderBanner;

  const PriceBadge = () =>
    settings.pricesConfirmed ? null : (
      <span className="block text-[11px] font-medium text-[#8A5E00]">
        {lang === 'en' ? 'Placeholder price · subject to confirmation' : 'Bei ya muda · itathibitishwa'}
      </span>
    );

  return (
    <div>
      {/* Sticky Catering Sub-Navigation */}
      <div className="sticky top-16 z-20 glass-nav border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-12 flex items-center justify-between gap-4">
          <div className="flex items-center gap-1 overflow-x-auto no-scrollbar">
            {SUBNAV.map((item) => (
              <button
                key={item.key}
                type="button"
                onClick={() => navigate(item.to)}
                className={`px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
                  activeTab === item.key
                    ? 'bg-[#06184B] text-white'
                    : 'text-[#4D5975] hover:text-[#06184B] hover:bg-[#EEF2F9]'
                }`}
              >
                {t.catering.subnav[item.key]}
              </button>
            ))}
          </div>
          <div className="hidden md:flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={handleDownloadPDF}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md border border-[#DCE1EC] text-xs font-semibold text-[#06184B] hover:bg-[#EEF2F9] cursor-pointer whitespace-nowrap"
            >
              <FileDown className="w-3.5 h-3.5 text-[#06184B]" />
              <span>PDF</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/catering/quote')}
              className="px-3.5 py-1.5 rounded-md bg-[#06184B] text-white text-xs font-semibold hover:bg-[#0B256B] cursor-pointer whitespace-nowrap"
            >
              {t.actions.requestQuote}
            </button>
          </div>
        </div>
      </div>

      {/* Placeholder Notice Banner */}
      <div className="bg-[#FEF8E7] border-b border-[#F0DA9A]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[#6B4900]">
          <span>{priceNotice}</span>
          {quoteItems.length > 0 && activeTab !== 'quote' && (
            <button
              type="button"
              onClick={() => navigate('/catering/quote')}
              className="underline font-semibold cursor-pointer"
            >
              {quoteItems.length} {lang === 'en' ? 'items in quote draft →' : 'vipengee kwenye nukuu →'}
            </button>
          )}
        </div>
      </div>

      {/* --- OVERVIEW HUB (/catering) --- */}
      {activeTab === 'overview' && (
        <div>
          <section className="relative bg-[#06184B] text-white py-20 sm:py-28">
            <CoastalImage
              src={settings.cateringHeroImage}
              alt="Diani Sparkles coastal wedding catering buffet"
              eager
              className="absolute inset-0 w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#040E2E]/82 via-[#040E2E]/42 to-[#040E2E]/26" />
            <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
              <div className="max-w-3xl">
                <p className="inline-flex items-center gap-2 text-sm font-semibold text-[#F7C948] mb-2">
                  <Sparkles className="w-4 h-4" />
                  <span>Diani Sparkles Catering · Kwale County</span>
                </p>
                <h1 className="font-display text-4xl sm:text-5xl font-semibold text-balance leading-tight">
                  {settings.cateringHeroTitle[lang]}
                </h1>
                <p className="mt-4 text-base sm:text-lg text-white/90 max-w-2xl leading-relaxed">
                  {settings.cateringHeroSubtext[lang]}
                </p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={() => navigate('/catering/quote')}
                    className="px-6 py-3.5 rounded-lg bg-[#F7C948] hover:bg-[#D49400] text-[#040E2E] text-sm font-semibold cursor-pointer transition-colors"
                  >
                    {t.actions.requestQuote}
                  </button>
                  <a
                    href={waCateringUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3.5 rounded-lg bg-[#25D366] hover:bg-[#1FB858] text-white text-sm font-semibold transition-colors shadow-sm"
                  >
                    <WhatsAppIcon className="w-4 h-4" />
                    <span>{t.actions.whatsapp}</span>
                  </a>
                  <button
                    type="button"
                    onClick={handleDownloadPDF}
                    className="inline-flex items-center gap-2 px-5 py-3.5 rounded-lg bg-white text-[#06184B] hover:bg-[#EEF2F9] text-sm font-semibold cursor-pointer transition-colors"
                  >
                    <FileDown className="w-4 h-4 text-[#D49400]" />
                    <span>{t.actions.downloadPdf}</span>
                  </button>
                </div>
              </div>
            </div>
          </section>

          {/* 8 Services preview */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-8">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#06184B]">
                {lang === 'en' ? 'Eight catering services' : 'Huduma nane za upishi'}
              </h2>
              <button
                type="button"
                onClick={() => navigate('/catering/services')}
                className="text-sm font-semibold text-[#06184B] hover:underline cursor-pointer"
              >
                {lang === 'en' ? 'Full service details →' : 'Maelezo kamili →'}
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {cateringServices.map((srv) => (
                <button
                  key={srv.id}
                  type="button"
                  onClick={() => navigate('/catering/services')}
                  className="text-left bg-white border border-[#DCE1EC] rounded-lg overflow-hidden hover:border-[#06184B]/50 transition-colors cursor-pointer flex flex-col"
                >
                  <CoastalImage
                    src={srv.image}
                    alt={srv.title[lang]}
                    className="w-full h-36 object-cover"
                  />
                  <div className="p-4 flex-1 flex flex-col justify-between">
                    <div>
                      <span className="text-xs font-medium text-[#8A5E00] tabular-nums">
                        {srv.number}
                      </span>
                      <h3 className="font-display text-lg font-semibold text-[#06184B] mt-0.5 leading-snug">
                        {srv.title[lang]}
                      </h3>
                      <p className="mt-1.5 text-xs text-[#4D5975] line-clamp-2">
                        {srv.description[lang]}
                      </p>
                    </div>
                    <p className="mt-3 text-xs font-semibold text-[#06184B] tabular-nums">
                      {srv.priceRange}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </section>

          {/* Featured Packages */}
          <section className="bg-[#EEF2F9] border-y border-[#DCE1EC] py-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
              <div className="flex items-end justify-between gap-4">
                <h2 className="font-display text-3xl font-semibold text-[#06184B]">
                  {lang === 'en' ? 'Featured packages' : 'Vifurushi maarufu'}
                </h2>
                <button
                  type="button"
                  onClick={() => navigate('/catering/packages')}
                  className="text-sm font-semibold text-[#06184B] hover:underline cursor-pointer"
                >
                  {lang === 'en' ? 'Compare all packages →' : 'Linganisha vifurushi vyote →'}
                </button>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {cateringPackages
                  .filter((p) => p.tier === 'core')
                  .map((pkg) => (
                    <div
                      key={pkg.id}
                      className={`glass-card rounded-2xl overflow-hidden flex flex-col justify-between ${
                        pkg.popular
                          ? 'border-2 border-[#06184B]'
                          : ''
                      }`}
                    >
                      <div>
                        <CoastalImage
                          src={pkg.image || IMAGES.catering}
                          alt={pkg.name[lang]}
                          className="w-full h-44 object-cover"
                        />
                        <div className="p-6 pb-0">
                          <p className="text-xs font-semibold text-[#8A5E00]">
                            {pkg.popular ? 'Most popular' : 'Package'}
                          </p>
                          <h3 className="font-display text-2xl font-semibold text-[#06184B] mt-1">
                            {pkg.name[lang]}
                          </h3>
                          <p className="mt-2 text-2xl font-semibold text-[#06184B] tabular-nums">
                            {formatKES(pkg.pricePerPerson, 'KSh')}{' '}
                            <span className="text-xs font-normal text-[#4D5975]">
                              / {pkg.unit}
                            </span>
                          </p>
                        <PriceBadge />
                        <p className="mt-3 text-sm text-[#4D5975]">
                          {pkg.tagline[lang]}
                        </p>
                          <ul className="mt-4 space-y-1.5 text-sm text-[#06184B]">
                            {pkg.inclusions.map((inc, i) => (
                              <li key={i} className="text-xs text-[#4D5975]">
                                · {inc[lang]}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                      <div className="p-6 pt-0">
                        <button
                          type="button"
                          onClick={() => {
                            setQuotePackage(pkg.name.en);
                            navigate('/catering/quote');
                          }}
                          className="mt-6 w-full py-2.5 px-4 rounded-md bg-[#06184B] hover:bg-[#0B256B] text-white text-sm font-semibold cursor-pointer"
                        >
                          {t.actions.choosePackage}
                        </button>
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          </section>

          {/* How It Works 4-Step Strip */}
          <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
            <h2 className="font-display text-3xl font-semibold text-[#06184B] mb-8">
              {t.catering.howItWorksTitle}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {t.catering.steps.map((step) => (
                <div
                  key={step.num}
                  className="border-t-2 border-[#06184B] pt-4 space-y-1.5"
                >
                  <span className="text-xs font-semibold text-[#8A5E00] tabular-nums">
                    {step.num}
                  </span>
                  <h3 className="font-display text-xl font-semibold text-[#06184B]">
                    {step.title}
                  </h3>
                  <p className="text-sm text-[#4D5975] leading-relaxed">
                    {step.body}
                  </p>
                </div>
              ))}
            </div>
          </section>

          {/* Testimonials & FAQ */}
          <section className="bg-[#EEF2F9] border-t border-[#DCE1EC] py-16">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-12 gap-10">
              <div className="lg:col-span-5 space-y-4">
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#06184B]">
                  {t.catering.testimonialsTitle}
                </h2>
                {testimonials.map((ts) => (
                  <blockquote
                    key={ts.id}
                    className="bg-white border border-[#DCE1EC] rounded-lg p-5"
                  >
                    <p className="text-sm text-[#06184B] italic leading-relaxed">
                      “{ts.quote[lang]}”
                    </p>
                    <footer className="mt-3 text-xs text-[#4D5975]">
                      <strong className="text-[#06184B]">{ts.author}</strong> · {ts.role}
                    </footer>
                  </blockquote>
                ))}
              </div>
              <div className="lg:col-span-7 space-y-3">
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#06184B] mb-4">
                  {t.catering.faqTitle}
                </h2>
                {cateringFaqs.map((faq) => {
                  const isOpen = openFaq === faq.id;
                  return (
                    <div
                      key={faq.id}
                      className="bg-white border border-[#DCE1EC] rounded-lg overflow-hidden"
                    >
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? null : faq.id)}
                        className="w-full px-5 py-4 flex items-center justify-between gap-4 text-left font-semibold text-sm text-[#06184B] cursor-pointer"
                        aria-expanded={isOpen}
                      >
                        <span>{faq.question[lang]}</span>
                        {isOpen ? (
                          <ChevronUp className="w-4 h-4 text-[#06184B] shrink-0" />
                        ) : (
                          <ChevronDown className="w-4 h-4 text-[#06184B] shrink-0" />
                        )}
                      </button>
                      {isOpen && (
                        <div className="px-5 pb-4 text-sm text-[#4D5975] leading-relaxed">
                          {faq.answer[lang]}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>
        </div>
      )}

      {/* --- EIGHT SERVICES (/catering/services) --- */}
      {activeTab === 'services' && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
          <div className="max-w-2xl">
            <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#06184B]">
              {lang === 'en' ? 'Catering services' : 'Huduma za upishi'}
            </h1>
            <p className="mt-3 text-base text-[#4D5975]">
              {lang === 'en'
                ? 'Eight specialised coastal catering departments delivered by the Diani Sparkles kitchen team.'
                : 'Huduma nane maalum za upishi kutoka timu ya jiko la Diani Sparkles.'}
            </p>
          </div>
          <div className="space-y-6">
            {cateringServices.map((srv) => (
              <article
                key={srv.id}
                className="bg-white border border-[#DCE1EC] rounded-lg overflow-hidden grid grid-cols-1 lg:grid-cols-12 items-stretch"
              >
                <div className="lg:col-span-4 min-h-[220px]">
                  <CoastalImage
                    src={srv.image}
                    alt={srv.title[lang]}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="lg:col-span-8 p-6 sm:p-8 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h2 className="font-display text-2xl font-semibold text-[#06184B]">
                        {srv.number}. {srv.title[lang]}
                      </h2>
                      <div className="text-right">
                        <span className="text-sm font-semibold text-[#06184B] tabular-nums">
                          {srv.priceRange}
                        </span>
                        <PriceBadge />
                      </div>
                    </div>
                    <p className="mt-2.5 text-sm text-[#4D5975] leading-relaxed">
                      {srv.description[lang]}
                    </p>
                    <dl className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs border-t border-[#EEF2F9] pt-4">
                      <div>
                        <dt className="font-semibold text-[#06184B]">Ideal for</dt>
                        <dd className="text-[#4D5975] mt-0.5">{srv.idealFor[lang]}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-[#06184B]">Serving style</dt>
                        <dd className="text-[#4D5975] mt-0.5">{srv.servingStyle[lang]}</dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-[#06184B]">Min guests · Lead time</dt>
                        <dd className="text-[#4D5975] mt-0.5">
                          {srv.minGuests} guests · {srv.leadTime[lang]}
                        </dd>
                      </div>
                      <div>
                        <dt className="font-semibold text-[#06184B]">Optional extras</dt>
                        <dd className="text-[#4D5975] mt-0.5">{srv.optionalExtras[lang]}</dd>
                      </div>
                    </dl>
                    <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#06184B]">
                      {srv.included.map((inc, i) => (
                        <li key={i}>· {inc[lang]}</li>
                      ))}
                    </ul>
                  </div>
                  <div className="flex flex-wrap gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => {
                        setQuoteService(srv.title.en);
                        navigate('/catering/quote');
                      }}
                      className="px-5 py-2.5 rounded-md bg-[#06184B] text-white text-xs font-semibold cursor-pointer hover:bg-[#0B256B]"
                    >
                      {t.actions.requestQuote}
                    </button>
                    <a
                      href={normalizeWhatsAppUrl(
                        settings.whatsappDigits,
                        `Hello Diani Sparkles, I'd like a catering quote for ${srv.title.en}.`,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-md border border-[#DCE1EC] text-xs font-semibold text-[#06184B] hover:bg-[#EEF2F9]"
                    >
                      <WhatsAppIcon className="w-3.5 h-3.5 text-[#25D366]" />
                      <span>{t.actions.whatsapp}</span>
                    </a>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}

      {/* --- CATERING MENU CATALOGUE (/catering/menu) --- */}
      {activeTab === 'menu' && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-8">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
            <div className="max-w-2xl">
              <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#06184B]">
                {lang === 'en' ? 'Catering menu catalogue' : 'Menyu ya upishi'}
              </h1>
              <p className="mt-2 text-sm sm:text-base text-[#4D5975]">
                {lang === 'en'
                  ? 'Kenyan, Swahili and Continental courses. Add favourites straight into your quote enquiry.'
                  : 'Vyakula vya Kenya, Kiswahili na Continental. Ongeza moja kwa moja kwenye ombi lako la nukuu.'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleDownloadPDF}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md border border-[#DCE1EC] bg-white text-sm font-semibold text-[#06184B] cursor-pointer whitespace-nowrap"
            >
              <FileDown className="w-4 h-4 text-[#06184B]" />
              <span>{t.actions.downloadPdf}</span>
            </button>
          </div>

          {/* Filter controls */}
          <div className="bg-white border border-[#DCE1EC] rounded-lg p-4 grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label htmlFor="cat-course" className="block text-xs font-semibold mb-1">
                Course
              </label>
              <select
                id="cat-course"
                value={courseFilter}
                onChange={(e) => setCourseFilter(e.target.value as 'all' | CateringCourse)}
                className="w-full px-3 py-2 text-sm bg-[#F8F9FC] border border-[#DCE1EC] rounded-md"
              >
                <option value="all">All courses</option>
                <option value="starters">Starters</option>
                <option value="mains">Main courses & proteins</option>
                <option value="sides">Sides & vegetables</option>
                <option value="salads">Salads</option>
                <option value="desserts">Desserts</option>
                <option value="beverages">Beverages</option>
              </select>
            </div>
            <div>
              <label htmlFor="cat-cuisine" className="block text-xs font-semibold mb-1">
                Cuisine
              </label>
              <select
                id="cat-cuisine"
                value={cuisineFilter}
                onChange={(e) => setCuisineFilter(e.target.value as 'all' | CateringCuisine)}
                className="w-full px-3 py-2 text-sm bg-[#F8F9FC] border border-[#DCE1EC] rounded-md"
              >
                <option value="all">All cuisines</option>
                <option value="kenyan">Kenyan</option>
                <option value="swahili">Swahili</option>
                <option value="continental">Continental</option>
              </select>
            </div>
            <div>
              <label htmlFor="cat-diet" className="block text-xs font-semibold mb-1">
                Dietary tag
              </label>
              <select
                id="cat-diet"
                value={dietFilter}
                onChange={(e) => setDietFilter(e.target.value as 'all' | DietaryTag)}
                className="w-full px-3 py-2 text-sm bg-[#F8F9FC] border border-[#DCE1EC] rounded-md"
              >
                <option value="all">All items</option>
                <option value="vegetarian">Vegetarian</option>
                <option value="vegan">Vegan</option>
                <option value="halal">Halal</option>
                <option value="gluten-free">Gluten-free</option>
                <option value="spicy">Spicy</option>
                <option value="alcohol">Contains alcohol</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredMenu.map((item) => {
              const added = quoteItems.some((q) => q.id === item.id);
              return (
                <article
                  key={item.id}
                  className="bg-white border border-[#DCE1EC] rounded-lg overflow-hidden flex flex-col justify-between"
                >
                  <div>
                    <CoastalImage
                      src={item.image}
                      alt={item.name}
                      className="w-full h-40 object-cover"
                    />
                    <div className="p-4">
                      <p className="text-xs text-[#4D5975] capitalize">
                        {item.course} · {item.cuisine}
                        {item.tags.length > 0 ? ` · ${item.tags.join(', ')}` : ''}
                      </p>
                      <h3 className="font-display text-lg font-semibold text-[#06184B] mt-1">
                        {item.name}
                      </h3>
                      <p className="mt-1.5 text-xs text-[#4D5975] leading-relaxed">
                        {item.description[lang]}
                      </p>
                    </div>
                  </div>
                  <div className="px-4 pb-4 pt-2 border-t border-[#EEF2F9] flex items-center justify-between gap-2">
                    <div>
                      <span className="text-sm font-semibold text-[#06184B] tabular-nums">
                        {formatKES(item.price, 'KSh')}
                      </span>
                      <span className="block text-[11px] text-[#4D5975]">
                        {item.unit}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        added
                          ? removeQuoteItem(item.id)
                          : addQuoteItem({
                              id: item.id,
                              name: item.name,
                              price: item.price,
                              unit: item.unit,
                            })
                      }
                      className={`inline-flex items-center gap-1 px-3 py-2 rounded-md text-xs font-semibold cursor-pointer ${
                        added
                          ? 'bg-[#EEF2F9] text-[#06184B]'
                          : 'bg-[#06184B] text-white hover:bg-[#0B256B]'
                      }`}
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{added ? 'Added' : t.actions.addToQuote}</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      )}

      {/* --- PACKAGES (/catering/packages) --- */}
      {activeTab === 'packages' && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-14">
          <div className="max-w-2xl">
            <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#06184B]">
              {lang === 'en' ? 'Catering packages' : 'Vifurushi vya upishi'}
            </h1>
            <p className="mt-2 text-base text-[#4D5975]">
              {lang === 'en'
                ? 'Side-by-side comparison across classic event tiers, corporate conferences and packed meal boxes.'
                : 'Linganisha vifurushi vya harusi, mikutano ya makampuni na pakiti za safari.'}
            </p>
          </div>

          {(['core', 'corporate', 'packed'] as const).map((tier) => {
            const list = cateringPackages.filter((p) => p.tier === tier);
            const heading =
              tier === 'core'
                ? 'Classic, Signature & Premium'
                : tier === 'corporate'
                ? 'Corporate & Conference Packages'
                : 'Packed-Meal & Safari Packages';
            return (
              <section key={tier} className="space-y-4">
                <h2 className="font-display text-2xl sm:text-3xl font-semibold text-[#06184B]">
                  {heading}
                </h2>
                <div className="overflow-x-auto bg-white border border-[#DCE1EC] rounded-lg">
                  <table className="w-full text-sm text-left min-w-[640px]">
                    <thead className="bg-[#EEF2F9] border-b border-[#DCE1EC] text-xs font-semibold text-[#06184B]">
                      <tr>
                        <th className="px-4 py-3">Package</th>
                        <th className="px-4 py-3">Rate</th>
                        <th className="px-4 py-3">Min Guests</th>
                        <th className="px-4 py-3">Inclusions</th>
                        <th className="px-4 py-3">Staff & Hours</th>
                        <th className="px-4 py-3 text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#DCE1EC]">
                      {list.map((pkg) => (
                        <tr key={pkg.id} className={pkg.popular ? 'bg-[#EEF2F9]/35' : ''}>
                          <td className="px-4 py-4 align-top">
                            <div className="flex items-start gap-3">
                              <CoastalImage
                                src={pkg.image || IMAGES.catering}
                                alt={pkg.name[lang]}
                                className="w-16 h-14 rounded-lg object-cover border border-[#DCE1EC] shrink-0"
                              />
                              <div>
                                <p className="font-semibold text-[#06184B]">{pkg.name[lang]}</p>
                                {pkg.popular && (
                                  <span className="text-[11px] font-semibold text-[#8A5E00]">
                                    Most popular
                                  </span>
                                )}
                                <p className="text-xs text-[#4D5975] mt-1">{pkg.tagline[lang]}</p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-4 align-top tabular-nums whitespace-nowrap">
                            <strong className="text-[#06184B]">
                              {formatKES(pkg.pricePerPerson, 'KSh')}
                            </strong>
                            <span className="block text-[11px] text-[#4D5975]">{pkg.unit}</span>
                            <PriceBadge />
                          </td>
                          <td className="px-4 py-4 align-top tabular-nums">{pkg.minGuests}</td>
                          <td className="px-4 py-4 align-top text-xs text-[#4D5975] space-y-1">
                            {pkg.inclusions.map((inc, i) => (
                              <p key={i}>· {inc[lang]}</p>
                            ))}
                          </td>
                          <td className="px-4 py-4 align-top text-xs text-[#4D5975]">
                            <p>{pkg.staffing[lang]}</p>
                            <p className="mt-1">{pkg.serviceHours[lang]}</p>
                          </td>
                          <td className="px-4 py-4 align-top text-right whitespace-nowrap">
                            <button
                              type="button"
                              onClick={() => {
                                setQuotePackage(pkg.name.en);
                                navigate('/catering/quote');
                              }}
                              className="px-3.5 py-2 rounded-md bg-[#06184B] text-white text-xs font-semibold cursor-pointer hover:bg-[#0B256B]"
                            >
                              {t.actions.choosePackage}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* --- PRICING, ADD-ONS, DELIVERY & TERMS (/catering/pricing) --- */}
      {activeTab === 'pricing' && (
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-12">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#06184B]">
                {lang === 'en' ? 'Pricing, add-ons & terms' : 'Bei, nyongeza na masharti'}
              </h1>
              <p className="mt-2 text-sm text-[#4D5975]">{priceNotice}</p>
            </div>
            <button
              type="button"
              onClick={handleDownloadPDF}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#06184B] text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
            >
              <FileDown className="w-4 h-4" />
              <span>{t.actions.downloadPdf}</span>
            </button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-7 bg-white border border-[#DCE1EC] rounded-lg overflow-hidden">
              <div className="px-5 py-4 border-b border-[#DCE1EC]">
                <h2 className="font-display text-2xl font-semibold">Add-on services & hire</h2>
              </div>
              <table className="w-full text-sm">
                <tbody className="divide-y divide-[#DCE1EC]">
                  {cateringAddons.map((a) => (
                    <tr key={a.id}>
                      <td className="px-5 py-3 text-[#06184B]">
                        <div className="flex items-center gap-3">
                          <CoastalImage
                            src={a.image || IMAGES.catering}
                            alt={a.name[lang]}
                            className="w-11 h-11 rounded-lg object-cover border border-[#DCE1EC] shrink-0"
                          />
                          <span>{a.name[lang]}</span>
                        </div>
                      </td>
                      <td className="px-5 py-3 text-right tabular-nums text-[#06184B] font-semibold whitespace-nowrap">
                        {a.price > 0 ? formatKES(a.price, 'KSh') : 'On request'}{' '}
                        <span className="text-xs font-normal text-[#4D5975]">{a.unit}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="lg:col-span-5 space-y-6">
              <div className="bg-white border border-[#DCE1EC] rounded-lg overflow-hidden">
                <div className="px-5 py-4 border-b border-[#DCE1EC]">
                  <h2 className="font-display text-2xl font-semibold">Delivery charges</h2>
                </div>
                <table className="w-full text-sm">
                  <tbody className="divide-y divide-[#DCE1EC]">
                    {deliveryZones.map((z) => (
                      <tr key={z.id}>
                        <td className="px-5 py-3">
                          <span className="font-medium text-[#06184B] block">{z.zone}</span>
                          <span className="text-xs text-[#4D5975]">{z.distance}</span>
                        </td>
                        <td className="px-5 py-3 text-right font-semibold text-[#06184B] tabular-nums">
                          {formatKES(z.fee, 'KSh')}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="bg-white border border-[#DCE1EC] rounded-lg p-5 space-y-3 text-sm">
                <h2 className="font-display text-xl font-semibold">Booking & payment terms</h2>
                <p className="text-[#4D5975]">
                  <strong className="text-[#06184B]">Deposit:</strong> {cateringTerms.depositPercent}% to confirm; balance due {cateringTerms.balanceDaysBefore} days before event.
                </p>
                <p className="text-[#4D5975]">
                  <strong className="text-[#06184B]">M-Pesa:</strong> {cateringTerms.mpesaPaybill} · Account: {cateringTerms.mpesaAccount}
                </p>
                <p className="text-[#4D5975]">
                  <strong className="text-[#06184B]">Bank:</strong> {cateringTerms.bankDetails}
                </p>
                <p className="text-[#4D5975] text-xs">{cateringTerms.cancellationPolicy[lang]}</p>
                <p className="text-[#4D5975] text-xs">{cateringTerms.allergensNote[lang]}</p>
                <p className="text-[#4D5975] text-xs">{cateringTerms.liabilityNote[lang]}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- HOW TO BOOK (/catering/how-to-book) --- */}
      {activeTab === 'howToBook' && (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 space-y-10">
          <div>
            <h1 className="font-display text-3xl sm:text-5xl font-semibold text-[#06184B]">
              {lang === 'en' ? 'How to book catering' : 'Jinsi ya kuweka oda ya upishi'}
            </h1>
            <p className="mt-3 text-base text-[#4D5975]">
              {lang === 'en'
                ? `Simple, transparent planning with itemised quotations within ${cateringTerms.responseHours} hours (placeholder).`
                : `Mpango rahisi na nukuu kamili ndani ya saa ${cateringTerms.responseHours}.`}
            </p>
          </div>
          <ol className="space-y-4">
            {[
              { step: '01', title: 'Enquire online or on WhatsApp', body: 'Send your event type, date, guest estimate, venue and preferred menu items.' },
              { step: '02', title: 'Consultation & menu selection', body: 'We discuss courses, Halal/veg/vegan options, live grill stations and hire needs.' },
              { step: '03', title: `Itemised quotation within ${cateringTerms.responseHours} hours`, body: 'Receive a clear written PDF breakdown with delivery and optional extras.' },
              { step: '04', title: `Deposit (${cateringTerms.depositPercent}%) to confirm`, body: 'Pay via M-Pesa Paybill/Till, bank transfer or cash — no online gateway required.' },
              { step: '05', title: 'Final guest count & menu lock', body: cateringTerms.guestDeadline[lang] },
              { step: '06', title: 'Delivery, setup, service & feedback', body: 'Our team arrives early, serves warmly, cleans up and settles the final balance.' },
            ].map((s) => (
              <li
                key={s.step}
                className="bg-white border border-[#DCE1EC] rounded-lg p-5 flex items-start gap-4"
              >
                <span className="font-display text-2xl font-semibold text-[#8A5E00] tabular-nums shrink-0">
                  {s.step}
                </span>
                <div>
                  <h2 className="font-display text-xl font-semibold text-[#06184B]">
                    {s.title}
                  </h2>
                  <p className="mt-1 text-sm text-[#4D5975]">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => navigate('/catering/quote')}
              className="px-6 py-3 rounded-md bg-[#06184B] text-white font-semibold text-sm cursor-pointer"
            >
              {t.actions.requestQuote}
            </button>
            <a
              href={waCateringUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-3 rounded-md border border-[#DCE1EC] text-sm font-semibold"
            >
              <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
              <span>{t.actions.whatsapp}</span>
            </a>
          </div>
        </div>
      )}

      {/* --- QUOTE FORM (/catering/quote) --- */}
      {activeTab === 'quote' && (
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
          <div className="bg-white border border-[#DCE1EC] rounded-lg p-6 sm:p-10">
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#06184B]">
              {lang === 'en' ? 'Request a catering quote' : 'Omba nukuu ya upishi'}
            </h1>
            <p className="mt-2 text-sm text-[#4D5975]">
              {lang === 'en'
                ? 'Share your event details below. We respond with an itemised quotation — no prepayment needed to enquire.'
                : 'Shiriki maelezo ya hafla yako hapa chini. Tutakutumia nukuu kamili.'}
            </p>

            {quoteItems.length > 0 && (
              <div className="mt-5 p-4 rounded-md bg-[#EEF2F9] space-y-2">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-semibold text-[#06184B]">
                    Selected menu items ({quoteItems.length})
                  </p>
                  <button
                    type="button"
                    onClick={clearQuoteDraft}
                    className="text-xs text-[#9B2C2C] hover:underline cursor-pointer"
                  >
                    Clear
                  </button>
                </div>
                <ul className="space-y-1 text-xs text-[#4D5975]">
                  {quoteItems.map((qi) => (
                    <li key={qi.id} className="flex items-center justify-between gap-2">
                      <span>
                        {qi.name} ({formatKES(qi.price, 'KSh')} {qi.unit})
                      </span>
                      <button
                        type="button"
                        onClick={() => removeQuoteItem(qi.id)}
                        className="text-[#9B2C2C] cursor-pointer"
                        aria-label={`Remove ${qi.name}`}
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {qSuccess ? (
              <div className="mt-6 p-6 rounded-md bg-[#EEF2F9] text-[#06184B] space-y-4">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                  <p className="text-sm font-medium">{t.forms.successQuote}</p>
                </div>
                <a
                  href={waCateringUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#06184B] text-white text-sm font-semibold"
                >
                  <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
                  <span>{t.actions.whatsapp}</span>
                </a>
              </div>
            ) : (
              <form onSubmit={submitQuote} className="mt-6 space-y-5" noValidate>
                <div className="sr-only" aria-hidden="true">
                  <input
                    type="text"
                    tabIndex={-1}
                    autoComplete="off"
                    value={qHoneypot}
                    onChange={(e) => setQHoneypot(e.target.value)}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="q-name" className="block text-xs font-semibold mb-1">
                      {t.forms.name} *
                    </label>
                    <input
                      id="q-name"
                      required
                      value={qName}
                      onChange={(e) => setQName(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F8F9FC] border border-[#DCE1EC] rounded-md"
                    />
                  </div>
                  <div>
                    <label htmlFor="q-phone" className="block text-xs font-semibold mb-1">
                      {t.forms.phone} *
                    </label>
                    <input
                      id="q-phone"
                      type="tel"
                      required
                      placeholder="+254 712 345 678"
                      value={qPhone}
                      onChange={(e) => setQPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F8F9FC] border border-[#DCE1EC] rounded-md"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="q-email" className="block text-xs font-semibold mb-1">
                      {t.forms.email}
                    </label>
                    <input
                      id="q-email"
                      type="email"
                      value={qEmail}
                      onChange={(e) => setQEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F8F9FC] border border-[#DCE1EC] rounded-md"
                    />
                  </div>
                  <div>
                    <label htmlFor="q-service" className="block text-xs font-semibold mb-1">
                      Event type / service *
                    </label>
                    <select
                      id="q-service"
                      value={qService}
                      onChange={(e) => setQService(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F8F9FC] border border-[#DCE1EC] rounded-md"
                    >
                      {cateringServices.map((s) => (
                        <option key={s.id} value={s.title.en}>
                          {s.title[lang]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label htmlFor="q-date" className="block text-xs font-semibold mb-1">
                      Event date *
                    </label>
                    <input
                      id="q-date"
                      type="date"
                      required
                      value={qDate}
                      onChange={(e) => setQDate(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F8F9FC] border border-[#DCE1EC] rounded-md"
                    />
                  </div>
                  <div>
                    <label htmlFor="q-guests" className="block text-xs font-semibold mb-1">
                      Guest count *
                    </label>
                    <input
                      id="q-guests"
                      type="number"
                      min={1}
                      max={5000}
                      required
                      value={qGuests}
                      onChange={(e) => setQGuests(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F8F9FC] border border-[#DCE1EC] rounded-md tabular-nums"
                    />
                  </div>
                  <div>
                    <label htmlFor="q-pkg" className="block text-xs font-semibold mb-1">
                      Preferred package
                    </label>
                    <select
                      id="q-pkg"
                      value={qPackage}
                      onChange={(e) => setQPackage(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F8F9FC] border border-[#DCE1EC] rounded-md"
                    >
                      <option value="">Custom / Undecided</option>
                      {cateringPackages.map((p) => (
                        <option key={p.id} value={p.name.en}>
                          {p.name[lang]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="q-location" className="block text-xs font-semibold mb-1">
                      Location / venue *
                    </label>
                    <input
                      id="q-location"
                      required
                      placeholder="e.g. Galu Beach Villa, Ukunda Hall"
                      value={qLocation}
                      onChange={(e) => setQLocation(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F8F9FC] border border-[#DCE1EC] rounded-md"
                    />
                  </div>
                  <div>
                    <label htmlFor="q-budget" className="block text-xs font-semibold mb-1">
                      Budget range (optional)
                    </label>
                    <input
                      id="q-budget"
                      placeholder="e.g. KSh 80,000 – 150,000"
                      value={qBudget}
                      onChange={(e) => setQBudget(e.target.value)}
                      className="w-full px-3.5 py-2.5 text-sm bg-[#F8F9FC] border border-[#DCE1EC] rounded-md"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="q-dietary" className="block text-xs font-semibold mb-1">
                    Dietary needs (Halal, vegan, allergies)
                  </label>
                  <input
                    id="q-dietary"
                    value={qDietary}
                    onChange={(e) => setQDietary(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F8F9FC] border border-[#DCE1EC] rounded-md"
                  />
                </div>

                <div>
                  <p className="text-xs font-semibold mb-2">Add-ons wanted</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                    {cateringAddons.slice(0, 10).map((add) => (
                      <label
                        key={add.id}
                        className="flex items-center gap-2 px-3 py-2 rounded border border-[#DCE1EC] bg-[#F8F9FC] cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={qAddons.includes(add.name.en)}
                          onChange={() => toggleAddon(add.name.en)}
                          className="accent-[#06184B]"
                        />
                        <span>{add.name[lang]}</span>
                      </label>
                    ))}
                  </div>
                </div>

                <div>
                  <label htmlFor="q-msg" className="block text-xs font-semibold mb-1">
                    Message / extra notes
                  </label>
                  <textarea
                    id="q-msg"
                    rows={3}
                    value={qMessage}
                    onChange={(e) => setQMessage(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-sm bg-[#F8F9FC] border border-[#DCE1EC] rounded-md"
                  />
                </div>

                {qError && <p className="text-sm font-medium text-[#9B2C2C]">{qError}</p>}

                <div className="flex flex-wrap gap-3 pt-2">
                  <button
                    type="submit"
                    disabled={qSubmitting}
                    className="px-6 py-3 rounded-md bg-[#06184B] hover:bg-[#0B256B] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
                  >
                    {qSubmitting ? 'Sending…' : t.actions.sendQuote}
                  </button>
                  <a
                    href={waCateringUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-md border border-[#DCE1EC] text-sm font-semibold hover:bg-[#EEF2F9]"
                  >
                    <WhatsAppIcon className="w-4 h-4 text-[#25D366]" />
                    <span>{t.actions.whatsapp}</span>
                  </a>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
