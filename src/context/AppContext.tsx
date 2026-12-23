import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  User,
} from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocsFromServer,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  where,
} from 'firebase/firestore';
import {
  BasketItem,
  CarWashService,
  CateringAddon,
  CateringFAQ,
  CateringMenuItem,
  CateringPackage,
  CateringService,
  CateringTerms,
  DeliveryZone,
  EventItem,
  GalleryItem,
  Language,
  MenuItem,
  PromoPost,
  RoomItem,
  SiteSettings,
  TestimonialItem,
} from '../types';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  isBootstrappedAdminEmail,
  OperationType,
  testConnection,
} from '../lib/firebase';
import {
  DEFAULT_CAR_WASH,
  DEFAULT_EVENTS,
  DEFAULT_GALLERY,
  DEFAULT_ROOMS,
  DEFAULT_SITE_SETTINGS,
} from '../data/siteData';
import { INITIAL_MENU_ITEMS } from '../data/menuData';
import { normalizeImageUrl } from '../lib/images';
import {
  DEFAULT_CATERING_ADDONS,
  DEFAULT_CATERING_FAQS,
  DEFAULT_CATERING_MENU,
  DEFAULT_CATERING_PACKAGES,
  DEFAULT_CATERING_SERVICES,
  DEFAULT_CATERING_TERMS,
  DEFAULT_DELIVERY_ZONES,
  DEFAULT_PROMO_POSTS,
  DEFAULT_TESTIMONIALS,
} from '../data/cateringData';

interface QuoteDraftItem {
  id: string;
  name: string;
  price: number;
  unit: string;
}

interface InteractionStats {
  calls: number;
  whatsapp: number;
  maps: number;
  readMore: number;
  basketAdds: number;
  ordersSent: number;
  themeToggles: number;
}

interface AppContextValue {
  lang: Language;
  setLang: (l: Language) => void;
  toggleLang: () => void;
  theme: 'light' | 'dark';
  toggleTheme: () => void;
  interactions: InteractionStats;
  trackInteraction: (key: keyof InteractionStats) => void;
  path: string;
  navigate: (to: string) => void;

  // Auth
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;

  // CMS Data
  settings: SiteSettings;
  rooms: RoomItem[];
  carWashServices: CarWashService[];
  events: EventItem[];
  gallery: GalleryItem[];
  menuItems: MenuItem[];
  cateringServices: CateringService[];
  cateringMenu: CateringMenuItem[];
  cateringPackages: CateringPackage[];
  cateringAddons: CateringAddon[];
  deliveryZones: DeliveryZone[];
  cateringTerms: CateringTerms;
  cateringFaqs: CateringFAQ[];
  testimonials: TestimonialItem[];
  promoPosts: PromoPost[];
  cmsLoaded: boolean;

  // CMS Mutators (admin only)
  saveSection: (sectionKey: string, payload: Record<string, unknown>) => Promise<void>;
  saveMenuItems: (items: MenuItem[]) => Promise<void>;
  setLocalSettings: (next: SiteSettings) => void;
  setLocalRooms: (next: RoomItem[]) => void;
  setLocalCarWash: (next: CarWashService[]) => void;
  setLocalEvents: (next: EventItem[]) => void;
  setLocalGallery: (next: GalleryItem[]) => void;
  setLocalMenuItems: (next: MenuItem[]) => void;
  setLocalCateringServices: (next: CateringService[]) => void;
  setLocalCateringMenu: (next: CateringMenuItem[]) => void;
  setLocalCateringPackages: (next: CateringPackage[]) => void;
  setLocalCateringAddons: (next: CateringAddon[]) => void;
  setLocalDeliveryZones: (next: DeliveryZone[]) => void;
  setLocalCateringTerms: (next: CateringTerms) => void;
  setLocalPromoPosts: (next: PromoPost[]) => void;
  setLocalTestimonials: (next: TestimonialItem[]) => void;
  setLocalFaqs: (next: CateringFAQ[]) => void;

  // Order Basket
  basket: BasketItem[];
  basketOpen: boolean;
  setBasketOpen: (open: boolean) => void;
  addToBasket: (item: Omit<BasketItem, 'quantity'>) => void;
  updateBasketQty: (key: string, delta: number) => void;
  removeFromBasket: (key: string) => void;
  clearBasket: () => void;
  basketCount: number;
  basketTotal: number;

  // Catering Quote Cart
  quoteItems: QuoteDraftItem[];
  quotePackage: string;
  quoteService: string;
  setQuotePackage: (pkg: string) => void;
  setQuoteService: (srv: string) => void;
  addQuoteItem: (item: QuoteDraftItem) => void;
  removeQuoteItem: (id: string) => void;
  clearQuoteDraft: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const BASKET_KEY = 'diani_sparkles_basket_v1';
const LANG_KEY = 'diani_sparkles_lang_v1';
const THEME_KEY = 'diani_sparkles_theme_v1';
const STATS_KEY = 'diani_sparkles_interactions_v1';

const DEFAULT_STATS: InteractionStats = {
  calls: 0,
  whatsapp: 0,
  maps: 0,
  readMore: 0,
  basketAdds: 0,
  ordersSent: 0,
  themeToggles: 0,
};

function normalizePath(raw: string): string {
  const clean = raw.split('#')[0].split('?')[0] || '/';
  if (clean.length > 1 && clean.endsWith('/')) return clean.slice(0, -1);
  return clean;
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [lang, setLangState] = useState<Language>(() => {
    const saved = localStorage.getItem(LANG_KEY);
    return saved === 'sw' ? 'sw' : 'en';
  });

  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    const saved = localStorage.getItem(THEME_KEY);
    return saved === 'dark' ? 'dark' : 'light';
  });

  const [interactions, setInteractions] = useState<InteractionStats>(() => {
    try {
      const saved = localStorage.getItem(STATS_KEY);
      return saved ? { ...DEFAULT_STATS, ...(JSON.parse(saved) as Partial<InteractionStats>) } : DEFAULT_STATS;
    } catch {
      return DEFAULT_STATS;
    }
  });

  const [path, setPath] = useState<string>(() => {
    const current = window.location.pathname;
    if (current.startsWith('/lang/')) {
      const targetLang = current.includes('/sw') ? 'sw' : 'en';
      localStorage.setItem(LANG_KEY, targetLang);
      const params = new URLSearchParams(window.location.search);
      const redirect = params.get('redirect') || '/';
      window.history.replaceState({}, '', redirect);
      return normalizePath(redirect);
    }
    return normalizePath(current);
  });

  // Auth
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  // CMS Data
  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [rooms, setRooms] = useState<RoomItem[]>(DEFAULT_ROOMS);
  const [carWashServices, setCarWashServices] = useState<CarWashService[]>(DEFAULT_CAR_WASH);
  const [events, setEvents] = useState<EventItem[]>(DEFAULT_EVENTS);
  const [gallery, setGallery] = useState<GalleryItem[]>(DEFAULT_GALLERY);
  const [menuItems, setMenuItems] = useState<MenuItem[]>(INITIAL_MENU_ITEMS);
  const [cateringServices, setCateringServices] = useState<CateringService[]>(DEFAULT_CATERING_SERVICES);
  const [cateringMenu, setCateringMenu] = useState<CateringMenuItem[]>(DEFAULT_CATERING_MENU);
  const [cateringPackages, setCateringPackages] = useState<CateringPackage[]>(DEFAULT_CATERING_PACKAGES);
  const [cateringAddons, setCateringAddons] = useState<CateringAddon[]>(DEFAULT_CATERING_ADDONS);
  const [deliveryZones, setDeliveryZones] = useState<DeliveryZone[]>(DEFAULT_DELIVERY_ZONES);
  const [cateringTerms, setCateringTerms] = useState<CateringTerms>(DEFAULT_CATERING_TERMS);
  const [cateringFaqs, setCateringFaqs] = useState<CateringFAQ[]>(DEFAULT_CATERING_FAQS);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>(DEFAULT_TESTIMONIALS);
  const [promoPosts, setPromoPosts] = useState<PromoPost[]>(DEFAULT_PROMO_POSTS);
  const [cmsLoaded, setCmsLoaded] = useState(false);

  // Basket
  const [basket, setBasket] = useState<BasketItem[]>(() => {
    try {
      const saved = localStorage.getItem(BASKET_KEY);
      return saved ? (JSON.parse(saved) as BasketItem[]) : [];
    } catch {
      return [];
    }
  });
  const [basketOpen, setBasketOpen] = useState(false);

  // Catering quote cart
  const [quoteItems, setQuoteItems] = useState<QuoteDraftItem[]>([]);
  const [quotePackage, setQuotePackage] = useState('');
  const [quoteService, setQuoteService] = useState('');

  useEffect(() => {
    try {
      localStorage.setItem(BASKET_KEY, JSON.stringify(basket));
    } catch {
      // ignore storage errors
    }
  }, [basket]);

  useEffect(() => {
    localStorage.setItem(LANG_KEY, lang);
    document.documentElement.lang = lang;
  }, [lang]);

  useEffect(() => {
    localStorage.setItem(THEME_KEY, theme);
    document.documentElement.classList.toggle('dark', theme === 'dark');
  }, [theme]);

  useEffect(() => {
    try {
      localStorage.setItem(STATS_KEY, JSON.stringify(interactions));
    } catch {
      // ignore storage errors
    }
  }, [interactions]);

  const trackInteraction = useCallback((key: keyof InteractionStats) => {
    setInteractions((prev) => ({ ...prev, [key]: (prev[key] || 0) + 1 }));
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
    trackInteraction('themeToggles');
  }, [trackInteraction]);

  useEffect(() => {
    const onPop = () => {
      setPath(normalizePath(window.location.pathname));
    };
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, []);

  const setLang = useCallback((l: Language) => {
    setLangState(l);
  }, []);

  const toggleLang = useCallback(() => {
    setLangState((prev) => (prev === 'en' ? 'sw' : 'en'));
  }, []);

  const navigate = useCallback((to: string) => {
    if (to.startsWith('/#')) {
      const hash = to.slice(1);
      window.history.pushState({}, '', to);
      setPath('/');
      setTimeout(() => {
        const el = document.querySelector(hash);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 80);
      return;
    }
    const [rawPath, hashPart] = to.split('#');
    const clean = normalizePath(rawPath || '/');
    window.history.pushState({}, '', to);
    setPath(clean);
    if (hashPart) {
      setTimeout(() => {
        const el = document.querySelector(`#${hashPart}`);
        if (el) el.scrollIntoView({ behavior: 'smooth' });
      }, 80);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }, []);

  // Firebase connection test + auth listener
  useEffect(() => {
    void testConnection();
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (!nextUser) {
        setIsAdmin(false);
        setAuthReady(true);
        return;
      }
      if (nextUser.emailVerified && isBootstrappedAdminEmail(nextUser.email)) {
        setIsAdmin(true);
        setAuthReady(true);
        return;
      }
      try {
        const adminDoc = await getDoc(doc(db, 'admins', nextUser.uid));
        setIsAdmin(adminDoc.exists());
      } catch {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Live real-time sync for CMS content & menu chunks (bounded reads, works offline via cache)
  useEffect(() => {
    const toFastWebp = (img?: string) => {
      if (!img) return img;
      const m = img.match(/^\/src\/assets\/images\/([a-zA-Z0-9_-]+)\.jpg$/);
      return m ? `/assets/media/${m[1]}.webp` : img;
    };

    const isLegacyPlaceholder = (img?: string) =>
      !img || img.startsWith('/src/assets/images/diani_');

    function upgradeLegacyImages<T extends { id: string; image?: string }>(
      saved: T[],
      defaults: T[],
    ): T[] {
      const map = new Map(defaults.map((d) => [d.id, d.image]));
      return saved.map((item) => {
        const fresh = map.get(item.id);
        if (fresh && !isLegacyPlaceholder(fresh) && isLegacyPlaceholder(item.image)) {
          return { ...item, image: fresh };
        }
        const optimized = toFastWebp(item.image);
        if (optimized !== item.image) {
          return { ...item, image: optimized };
        }
        return item;
      });
    }

    let contentDone = false;
    let menuDone = false;
    const markLoaded = () => {
      if (contentDone && menuDone) setCmsLoaded(true);
    };

    const applyContentSnap = (
      contentSnap: { forEach: (cb: (d: { id: string; data: () => unknown }) => void) => void },
    ) => {
      contentSnap.forEach((docSnap) => {
        const data = docSnap.data() as { payload?: Record<string, unknown> };
        const p = data?.payload;
        if (!p) return;
        switch (docSnap.id) {
          case 'settings': {
            const incoming = p as Partial<SiteSettings>;
            const legacyHeroes = new Set([
              '/src/assets/images/diani_rooftop_hero_1797764989284.jpg',
              '/assets/aistudio/Vibrant_Rooftop_Caf__Gathering__1__a2f22335.png',
            ]);
            const nextHeroImage =
              !incoming.heroImage || legacyHeroes.has(incoming.heroImage)
                ? DEFAULT_SITE_SETTINGS.heroImage
                : incoming.heroImage;
            setSettings((prev) => ({
              ...prev,
              ...incoming,
              heroImage: nextHeroImage,
            }));
            break;
          }
          case 'rooms':
            if (Array.isArray(p.items))
              setRooms(upgradeLegacyImages(p.items as RoomItem[], DEFAULT_ROOMS));
            break;
          case 'car_wash':
            if (Array.isArray(p.items))
              setCarWashServices(upgradeLegacyImages(p.items as CarWashService[], DEFAULT_CAR_WASH));
            break;
          case 'events':
            if (Array.isArray(p.items))
              setEvents(upgradeLegacyImages(p.items as EventItem[], DEFAULT_EVENTS));
            break;
          case 'gallery':
            if (Array.isArray(p.items))
              setGallery(upgradeLegacyImages(p.items as GalleryItem[], DEFAULT_GALLERY));
            break;
          case 'catering_services':
            if (Array.isArray(p.items))
              setCateringServices(upgradeLegacyImages(p.items as CateringService[], DEFAULT_CATERING_SERVICES));
            break;
          case 'catering_menu':
            if (Array.isArray(p.items))
              setCateringMenu(upgradeLegacyImages(p.items as CateringMenuItem[], DEFAULT_CATERING_MENU));
            break;
          case 'catering_packages':
            if (Array.isArray(p.items))
              setCateringPackages(upgradeLegacyImages(p.items as CateringPackage[], DEFAULT_CATERING_PACKAGES));
            break;
          case 'catering_addons':
            if (Array.isArray(p.items))
              setCateringAddons(upgradeLegacyImages(p.items as CateringAddon[], DEFAULT_CATERING_ADDONS));
            if (Array.isArray(p.zones)) setDeliveryZones(p.zones as DeliveryZone[]);
            break;
          case 'catering_terms':
            setCateringTerms((prev) => ({ ...prev, ...(p as Partial<CateringTerms>) }));
            break;
          case 'catering_faqs':
            if (Array.isArray(p.items)) setCateringFaqs(p.items as CateringFAQ[]);
            if (Array.isArray(p.testimonials)) setTestimonials(p.testimonials as TestimonialItem[]);
            break;
          case 'promo_posts':
            if (Array.isArray(p.items)) setPromoPosts(p.items as PromoPost[]);
            break;
        }
      });
    };

    const applyMenuSnap = (
      menuSnap: {
        empty: boolean;
        forEach: (cb: (d: { data: () => unknown }) => void) => void;
      },
    ) => {
      if (!menuSnap.empty) {
        const loaded: MenuItem[] = [];
        menuSnap.forEach((docSnap) => {
          const d = docSnap.data() as { items?: MenuItem[] };
          if (Array.isArray(d.items)) loaded.push(...d.items);
        });
        if (loaded.length > 0) {
          setMenuItems(upgradeLegacyImages(loaded, INITIAL_MENU_ITEMS));
        }
      }
    };

    const contentQuery = query(
      collection(db, 'site_content'),
      where('sectionKey', '!=', ''),
      limit(30),
    );
    const unsubContent = onSnapshot(
      contentQuery,
      (contentSnap) => {
        applyContentSnap(contentSnap);
        contentDone = true;
        markLoaded();
      },
      (err) => {
        console.warn('Live content sync unavailable:', err?.message || err);
        contentDone = true;
        markLoaded();
      },
    );

    // Live sync for grouped menu chunks (max 4 docs!)
    const menuQuery = query(
      collection(db, 'menu_chunks'),
      where('chunkKey', '!=', ''),
      limit(10),
    );
    const unsubMenu = onSnapshot(
      menuQuery,
      (menuSnap) => {
        applyMenuSnap(menuSnap);
        menuDone = true;
        markLoaded();
      },
      (err) => {
        console.warn('Live menu sync unavailable:', err?.message || err);
        menuDone = true;
        markLoaded();
      },
    );

    // Force fresh server fetch when a sleeping installed PWA wakes up or reconnects
    let lastRefresh = Date.now();
    const refreshFromServer = () => {
      if (!navigator.onLine || Date.now() - lastRefresh < 10_000) return;
      lastRefresh = Date.now();
      void getDocsFromServer(contentQuery)
        .then((snap) => applyContentSnap(snap))
        .catch(() => {});
      void getDocsFromServer(menuQuery)
        .then((snap) => applyMenuSnap(snap))
        .catch(() => {});
    };
    const onVisible = () => {
      if (document.visibilityState === 'visible') refreshFromServer();
    };
    window.addEventListener('online', refreshFromServer);
    document.addEventListener('visibilitychange', onVisible);

    return () => {
      unsubContent();
      unsubMenu();
      window.removeEventListener('online', refreshFromServer);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, []);

  const signInWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
  }, []);

  const runWithTimeout = async <T,>(promise: Promise<T>, ms: number, message: string): Promise<T> => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    try {
      return await Promise.race([
        promise,
        new Promise<never>((_, reject) => {
          timer = setTimeout(() => reject(new Error(message)), ms);
        }),
      ]);
    } finally {
      if (timer) clearTimeout(timer);
    }
  };

  const normalizeMediaFields = (input: Record<string, unknown>): Record<string, unknown> => {
    const out: Record<string, unknown> = { ...input };
    if (typeof out.heroImage === 'string') {
      out.heroImage = normalizeImageUrl(out.heroImage);
    }
    if (typeof out.cateringHeroImage === 'string') {
      out.cateringHeroImage = normalizeImageUrl(out.cateringHeroImage);
    }
    if (Array.isArray(out.items)) {
      out.items = out.items.map((entry) => {
        if (entry && typeof entry === 'object' && 'image' in entry && typeof (entry as { image?: unknown }).image === 'string') {
          return {
            ...(entry as Record<string, unknown>),
            image: normalizeImageUrl((entry as { image: string }).image),
          };
        }
        return entry;
      });
    }
    return out;
  };

  const saveSection = useCallback(
    async (sectionKey: string, payload: Record<string, unknown>) => {
      if (typeof navigator !== 'undefined' && !navigator.onLine) {
        throw new Error('You appear to be offline. Reconnect to the internet and press Save again.');
      }
      const uid = auth.currentUser?.uid;
      if (!uid) throw new Error('Please sign in as admin first.');
      const normalized = normalizeMediaFields(payload);
      const cleanPayload = JSON.parse(JSON.stringify(normalized)) as Record<string, unknown>;
      const approxBytes = new Blob([JSON.stringify(cleanPayload)]).size;
      if (approxBytes > 950_000) {
        throw new Error(
          `This section is too large to save (${Math.round(approxBytes / 1024)} KB, limit ~950 KB). Use Google Drive or Vercel Blob image links instead of embedding many inline photos.`,
        );
      }
      const pathStr = `site_content/${sectionKey}`;
      try {
        await runWithTimeout(
          setDoc(doc(db, 'site_content', sectionKey), {
            sectionKey,
            payload: cleanPayload,
            updatedAt: serverTimestamp(),
            updatedBy: uid,
          }),
          20_000,
          'Saving timed out. Please check your internet connection and press Save again.',
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, pathStr);
      }
    },
    [],
  );

  const saveMenuItems = useCallback(async (items: MenuItem[]) => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      throw new Error('You appear to be offline. Reconnect to the internet and press Save again.');
    }
    const uid = auth.currentUser?.uid;
    if (!uid) throw new Error('Please sign in as admin first.');
    const normalizedItems = items.map((item) => ({
      ...item,
      ...(typeof item.image === 'string' ? { image: normalizeImageUrl(item.image) } : {}),
    }));
    const cleanItems = JSON.parse(JSON.stringify(normalizedItems)) as MenuItem[];
    const chunks: Record<string, MenuItem[]> = {
      drinks: [],
      spirits: [],
      kitchen: [],
      breakfast: [],
    };
    for (const item of cleanItems) {
      chunks[item.chunk] = chunks[item.chunk] || [];
      chunks[item.chunk].push(item);
    }
    for (const [chunkKey, chunkItems] of Object.entries(chunks)) {
      const approxBytes = new Blob([JSON.stringify(chunkItems)]).size;
      if (approxBytes > 950_000) {
        throw new Error(
          `Menu group "${chunkKey}" is too large (${Math.round(approxBytes / 1024)} KB, limit ~950 KB). Use Google Drive or Vercel Blob image links instead of many inline uploads in the same group.`,
        );
      }
    }
    for (const [chunkKey, chunkItems] of Object.entries(chunks)) {
      const pathStr = `menu_chunks/${chunkKey}`;
      try {
        await runWithTimeout(
          setDoc(doc(db, 'menu_chunks', chunkKey), {
            chunkKey,
            items: chunkItems,
            updatedAt: serverTimestamp(),
            updatedBy: uid,
          }),
          20_000,
          'Saving menu timed out. Please check your internet connection and press Save again.',
        );
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, pathStr);
      }
    }
    setMenuItems(cleanItems);
  }, []);

  // Basket actions
  const addToBasket = useCallback((item: Omit<BasketItem, 'quantity'>) => {
    setBasket((prev) => {
      const idx = prev.findIndex((i) => i.key === item.key);
      if (idx >= 0) {
        const copy = [...prev];
        copy[idx] = { ...copy[idx], quantity: copy[idx].quantity + 1 };
        return copy;
      }
      return [...prev, { ...item, quantity: 1 }];
    });
    trackInteraction('basketAdds');
  }, [trackInteraction]);

  const updateBasketQty = useCallback((key: string, delta: number) => {
    setBasket((prev) =>
      prev
        .map((i) => (i.key === key ? { ...i, quantity: i.quantity + delta } : i))
        .filter((i) => i.quantity > 0),
    );
  }, []);

  const removeFromBasket = useCallback((key: string) => {
    setBasket((prev) => prev.filter((i) => i.key !== key));
  }, []);

  const clearBasket = useCallback(() => {
    setBasket([]);
  }, []);

  const basketCount = useMemo(
    () => basket.reduce((sum, item) => sum + item.quantity, 0),
    [basket],
  );
  const basketTotal = useMemo(
    () => basket.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [basket],
  );

  // Catering quote cart
  const addQuoteItem = useCallback((item: QuoteDraftItem) => {
    setQuoteItems((prev) =>
      prev.some((x) => x.id === item.id) ? prev : [...prev, item],
    );
  }, []);
  const removeQuoteItem = useCallback((id: string) => {
    setQuoteItems((prev) => prev.filter((x) => x.id !== id));
  }, []);
  const clearQuoteDraft = useCallback(() => {
    setQuoteItems([]);
    setQuotePackage('');
    setQuoteService('');
  }, []);

  const value: AppContextValue = {
    lang,
    setLang,
    toggleLang,
    theme,
    toggleTheme,
    interactions,
    trackInteraction,
    path,
    navigate,
    user,
    authReady,
    isAdmin,
    signInWithGoogle,
    signOutUser,
    settings,
    rooms,
    carWashServices,
    events,
    gallery,
    menuItems,
    cateringServices,
    cateringMenu,
    cateringPackages,
    cateringAddons,
    deliveryZones,
    cateringTerms,
    cateringFaqs,
    testimonials,
    promoPosts,
    cmsLoaded,
    saveSection,
    saveMenuItems,
    setLocalSettings: setSettings,
    setLocalRooms: setRooms,
    setLocalCarWash: setCarWashServices,
    setLocalEvents: setEvents,
    setLocalGallery: setGallery,
    setLocalMenuItems: setMenuItems,
    setLocalCateringServices: setCateringServices,
    setLocalCateringMenu: setCateringMenu,
    setLocalCateringPackages: setCateringPackages,
    setLocalCateringAddons: setCateringAddons,
    setLocalDeliveryZones: setDeliveryZones,
    setLocalCateringTerms: setCateringTerms,
    setLocalPromoPosts: setPromoPosts,
    setLocalTestimonials: setTestimonials,
    setLocalFaqs: setCateringFaqs,
    basket,
    basketOpen,
    setBasketOpen,
    addToBasket,
    updateBasketQty,
    removeFromBasket,
    clearBasket,
    basketCount,
    basketTotal,
    quoteItems,
    quotePackage,
    quoteService,
    setQuotePackage,
    setQuoteService,
    addQuoteItem,
    removeQuoteItem,
    clearQuoteDraft,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
