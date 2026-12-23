import React, { useEffect, useState } from 'react';
import { signInWithRedirect } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import {
  BarChart3,
  BedDouble,
  Calculator,
  CalendarDays,
  ChefHat,
  Clock,
  Copy,
  Eye,
  FileDown,
  Globe,
  Inbox,
  LayoutDashboard,
  LogOut,
  MapPin,
  Megaphone,
  PhoneCall,
  Plus,
  RefreshCw,
  Save,
  ShieldCheck,
  ShoppingBag,
  SunMoon,
  Trash2,
  TrendingUp,
  UtensilsCrossed,
} from 'lucide-react';
import { WhatsAppIcon } from '../components/SocialIcons';
import { useApp } from '../context/AppContext';
import { auth, db, googleProvider, handleFirestoreError, OperationType } from '../lib/firebase';
import {
  CateringQuoteRecord,
  CostingSheet,
  MenuItem,
  RoomEnquiry,
  TableReservation,
} from '../types';
import { calculateCosting, formatKES, normalizeWhatsAppUrl, safeId, updatePageSEO } from '../lib/utils';
import { downloadCateringCataloguePDF, downloadDraftQuotePDF } from '../lib/pdfGenerator';
import { getMenuItemImage, IMAGE_PRESETS, IMAGES, LOGO_DIANI } from '../lib/images';
import { MENU_CATEGORIES } from '../data/menuData';
import { ImageEditorField } from '../components/ImageEditorField';

type AdminTab =
  | 'dashboard'
  | 'inbox'
  | 'site'
  | 'rooms-carwash'
  | 'events-gallery'
  | 'menu'
  | 'catering'
  | 'costing'
  | 'promo';

export const AdminPage: React.FC = () => {
  const {
    user,
    authReady,
    isAdmin,
    signInWithGoogle,
    signOutUser,
    navigate,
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
    saveSection,
    saveMenuItems,
    setLocalSettings,
    setLocalRooms,
    setLocalCarWash,
    setLocalEvents,
    setLocalGallery,
    setLocalMenuItems,
    setLocalCateringServices,
    setLocalCateringMenu,
    setLocalCateringPackages,
    setLocalCateringAddons,
    setLocalDeliveryZones,
    setLocalCateringTerms,
    setLocalPromoPosts,
    interactions,
  } = useApp();

  const [tab, setTab] = useState<AdminTab>('dashboard');
  const [statusMsg, setStatusMsg] = useState('');
  const [statusKind, setStatusKind] = useState<'success' | 'error'>('success');
  const [saving, setSaving] = useState(false);
  const [authError, setAuthError] = useState('');
  const [signingIn, setSigningIn] = useState(false);

  // Inbox records
  const [reservations, setReservations] = useState<TableReservation[]>([]);
  const [roomEnquiries, setRoomEnquiries] = useState<RoomEnquiry[]>([]);
  const [quotes, setQuotes] = useState<CateringQuoteRecord[]>([]);
  const [inboxLoading, setInboxLoading] = useState(false);

  // Menu search inside admin
  const [menuSearch, setMenuSearch] = useState('');

  // Costing calculator
  const [sheet, setSheet] = useState<CostingSheet>({
    clientName: 'Diani Beach Wedding Client',
    eventType: 'Wedding & private event catering',
    eventDate: '',
    location: 'Galu Beach Villa',
    guests: 80,
    ingredientsPerPerson: 950,
    labourTotal: 22000,
    packagingPerPerson: 60,
    transportFuel: 4500,
    equipmentOverhead: 12000,
    contingencyPercent: 10,
    marginPercent: 25,
  });

  useEffect(() => {
    updatePageSEO({
      title: 'Owner Admin – Diani Sparkles CMS',
      description: 'Manage Diani Sparkles pages, menus, catering packages, quotes and bookings.',
    });
  }, []);

  const formatSaveError = (err: unknown): string => {
    const raw = err instanceof Error ? err.message : String(err || 'Save failed.');
    try {
      const parsed = JSON.parse(raw) as { error?: string };
      if (parsed && typeof parsed.error === 'string') {
        const inner = parsed.error;
        if (inner.toLowerCase().includes('permission')) {
          return 'Permission denied — please sign out and sign back in with a verified admin account.';
        }
        return inner;
      }
    } catch {
      // plain text error message
    }
    if (raw.toLowerCase().includes('permission')) {
      return 'Permission denied — please sign out and sign back in with a verified admin account.';
    }
    return raw || 'Save failed. Please try again.';
  };

  const flash = (msg: string, kind: 'success' | 'error' = 'success') => {
    setStatusKind(kind);
    setStatusMsg(msg);
  };

  useEffect(() => {
    if (!statusMsg) return;
    const ms = statusKind === 'error' ? 8000 : 4500;
    const timer = setTimeout(() => setStatusMsg(''), ms);
    return () => clearTimeout(timer);
  }, [statusMsg, statusKind]);

  const loadInbox = async () => {
    if (!isAdmin) return;
    setInboxLoading(true);
    try {
      const [rSnap, rmSnap, qSnap] = await Promise.all([
        getDocs(query(collection(db, 'reservations'), orderBy('createdAt', 'desc'), limit(50))),
        getDocs(query(collection(db, 'room_enquiries'), orderBy('createdAt', 'desc'), limit(50))),
        getDocs(query(collection(db, 'catering_quotes'), orderBy('createdAt', 'desc'), limit(50))),
      ]);
      setReservations(rSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TableReservation, 'id'>) })));
      setRoomEnquiries(rmSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<RoomEnquiry, 'id'>) })));
      setQuotes(qSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CateringQuoteRecord, 'id'>) })));
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'admin_inbox');
    } finally {
      setInboxLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin && (tab === 'inbox' || tab === 'dashboard')) {
      void loadInbox();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAdmin, tab]);

  const updateRecordStatus = async (
    colName: 'reservations' | 'room_enquiries' | 'catering_quotes',
    id: string,
    status: string,
  ) => {
    try {
      await updateDoc(doc(db, colName, id), { status });
      flash('Status updated.');
      void loadInbox();
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `${colName}/${id}`);
    }
  };

  const deleteRecord = async (
    colName: 'reservations' | 'room_enquiries' | 'catering_quotes',
    id: string,
  ) => {
    try {
      await deleteDoc(doc(db, colName, id));
      flash('Record deleted.');
      void loadInbox();
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `${colName}/${id}`);
    }
  };

  const persistSection = async (key: string, payload: Record<string, unknown>, label: string) => {
    setSaving(true);
    try {
      await saveSection(key, payload);
      flash(`${label} saved live.`, 'success');
    } catch (err) {
      flash(formatSaveError(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const saveDraftQuote = async () => {
    const calc = calculateCosting(sheet);
    const id = safeId('quote');
    setSaving(true);
    try {
      await setDoc(doc(db, 'catering_quotes', id), {
        name: sheet.clientName || 'Draft Client',
        phone: '+254110707964',
        eventType: sheet.eventType,
        date: sheet.eventDate || '2026-12-31',
        location: sheet.location || 'Diani Beach',
        guests: Number(sheet.guests),
        status: 'quoted',
        quotedTotal: calc.total,
        message: `Costed draft: ${formatKES(calc.pricePerPerson, 'KSh')}/guest · Margin ${sheet.marginPercent}%`,
        createdAt: serverTimestamp(),
      });
      flash('Draft quote saved to Inbox.');
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `catering_quotes/${id}`);
    } finally {
      setSaving(false);
    }
  };

  if (!authReady) {
    return (
      <div className="max-w-lg mx-auto py-24 px-4 text-center text-sm text-[#4D5975]">
        Checking admin session…
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="max-w-lg mx-auto py-20 px-4">
        <div className="bg-white border border-[#DCE1EC] rounded-2xl p-8 text-center space-y-5 shadow-sm">
          <img
            src={LOGO_DIANI}
            alt="Diani Sparkles"
            className="w-20 h-20 rounded-full mx-auto object-contain ring-2 ring-[#D49400]/50 shadow-sm"
          />
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8A5E00]">
            <ShieldCheck className="w-4 h-4 text-[#D49400]" />
            <span>Owner CMS Access</span>
          </div>
          <h1 className="font-display text-3xl font-semibold text-[#06184B]">
            Diani Sparkles Admin
          </h1>
          <p className="text-sm text-[#4D5975] leading-relaxed">
            Sign in with an authorised admin Google account (
            <strong>dianisparkles002@gmail.com</strong>,{' '}
            <strong>dianisparkles8@gmail.com</strong>, or{' '}
            <strong>mutisojackson55@gmail.com</strong>) to edit website pages, menus,
            catering pricing, PDF catalogue and manage customer bookings.
          </p>
          {user && !isAdmin && (
            <p className="text-xs font-medium text-[#9B2C2C] bg-[#FEF8E7] p-3 rounded-lg">
              Signed in as {user.email}, which is not listed as an authorised admin.
            </p>
          )}
          {authError && (
            <p
              role="alert"
              className="text-xs font-medium text-[#9B2C2C] bg-[#FEF2F2] border border-[#FECACA] p-3 rounded-lg text-left leading-relaxed"
            >
              {authError}
            </p>
          )}
          <div className="flex flex-col gap-2.5 pt-2">
            <button
              type="button"
              disabled={signingIn}
              onClick={async () => {
                setAuthError('');
                setSigningIn(true);
                try {
                  await signInWithGoogle();
                } catch (err) {
                  const code = (err as { code?: string })?.code || '';
                  const host = window.location.hostname;
                  if (code === 'auth/unauthorized-domain') {
                    setAuthError(
                      `Domain "${host}" is not authorised for Google Sign-In yet. Add "${host}" in Firebase Console → Authentication → Settings → Authorized domains.`,
                    );
                  } else if (code === 'auth/popup-blocked') {
                    try {
                      await signInWithRedirect(auth, googleProvider);
                    } catch (redirErr) {
                      setAuthError(
                        redirErr instanceof Error
                          ? redirErr.message
                          : 'Popup was blocked by your browser. Please allow popups and try again.',
                      );
                    }
                  } else if (code === 'auth/popup-closed-by-user') {
                    setAuthError('Sign-in popup was closed before completing login. Please try again.');
                  } else {
                    setAuthError(
                      err instanceof Error
                        ? err.message
                        : 'Google Sign-In failed. Please try again.',
                    );
                  }
                } finally {
                  setSigningIn(false);
                }
              }}
              className="w-full py-3 rounded-md bg-[#06184B] hover:bg-[#0B256B] disabled:opacity-60 text-white font-semibold text-sm cursor-pointer transition-colors"
            >
              {signingIn ? 'Signing in…' : 'Sign in with Google'}
            </button>
            {user && (
              <button
                type="button"
                onClick={() => void signOutUser()}
                className="w-full py-2.5 rounded-md border border-[#DCE1EC] text-sm font-semibold cursor-pointer"
              >
                Sign out
              </button>
            )}
            <button
              type="button"
              onClick={() => navigate('/')}
              className="text-xs text-[#06184B] hover:underline pt-1 cursor-pointer"
            >
              ← Back to website
            </button>
          </div>
        </div>
      </div>
    );
  }

  const calc = calculateCosting(sheet);
  const filteredMenu = menuItems.filter((m) =>
    !menuSearch.trim()
      ? true
      : m.name.toLowerCase().includes(menuSearch.toLowerCase()) ||
        m.category.toLowerCase().includes(menuSearch.toLowerCase()),
  );

  const newResCount = reservations.filter((r) => r.status === 'new').length;
  const newRoomCount = roomEnquiries.filter((r) => r.status === 'new').length;
  const newQuoteCount = quotes.filter((q) => q.status === 'new').length;
  const totalNew = newResCount + newRoomCount + newQuoteCount;
  const totalSubmissions = reservations.length + roomEnquiries.length + quotes.length;
  const pipelineTotal = quotes.reduce((sum, q) => sum + (q.quotedTotal || 0), 0);
  const availableMenuCount = menuItems.filter((m) => m.available).length;
  const totalGuestRequests =
    reservations.reduce((s, r) => s + r.guests, 0) +
    roomEnquiries.reduce((s, r) => s + r.guests, 0) +
    quotes.reduce((s, q) => s + q.guests, 0);

  const statusBuckets = ['new', 'quoted', 'confirmed', 'completed', 'cancelled'] as const;
  const allRecords: {
    id: string;
    kind: 'Reservation' | 'Room Enquiry' | 'Catering Quote';
    name: string;
    phone: string;
    detail: string;
    date: string;
    status: string;
    createdMs: number;
  }[] = [
    ...reservations.map((r) => ({
      id: r.id,
      kind: 'Reservation' as const,
      name: r.name,
      phone: r.phone,
      detail: `${r.guests} guests · ${r.time}`,
      date: r.date,
      status: r.status,
      createdMs: (r.createdAt as { toMillis?: () => number } | undefined)?.toMillis?.() || 0,
    })),
    ...roomEnquiries.map((rm) => ({
      id: rm.id,
      kind: 'Room Enquiry' as const,
      name: rm.name,
      phone: rm.phone,
      detail: `${rm.roomType} · ${rm.guests} guests`,
      date: `${rm.checkIn} → ${rm.checkOut}`,
      status: rm.status,
      createdMs: (rm.createdAt as { toMillis?: () => number } | undefined)?.toMillis?.() || 0,
    })),
    ...quotes.map((q) => ({
      id: q.id,
      kind: 'Catering Quote' as const,
      name: q.name,
      phone: q.phone,
      detail: `${q.eventType} · ${q.guests} guests`,
      date: q.date,
      status: q.status,
      createdMs: (q.createdAt as { toMillis?: () => number } | undefined)?.toMillis?.() || 0,
    })),
  ].sort((a, b) => b.createdMs - a.createdMs);

  const statusCounts = statusBuckets.map((st) => ({
    status: st,
    count: allRecords.filter((rec) => rec.status === st).length,
  }));

  const interactionMetrics = [
    { label: 'Phone calls tapped', value: interactions.calls, icon: <PhoneCall className="w-4 h-4 text-[#D49400]" /> },
    { label: 'WhatsApp links opened', value: interactions.whatsapp, icon: <WhatsAppIcon className="w-4 h-4 text-[#25D366]" /> },
    { label: 'Google Maps opened', value: interactions.maps, icon: <MapPin className="w-4 h-4 text-[#D49400]" /> },
    { label: 'Hero "Read more" taps', value: interactions.readMore, icon: <Eye className="w-4 h-4 text-[#06184B]" /> },
    { label: 'Items added to basket', value: interactions.basketAdds, icon: <ShoppingBag className="w-4 h-4 text-[#D49400]" /> },
    { label: 'WhatsApp orders sent', value: interactions.ordersSent, icon: <TrendingUp className="w-4 h-4 text-[#25D366]" /> },
    { label: 'Light / Dark switches', value: interactions.themeToggles, icon: <SunMoon className="w-4 h-4 text-[#06184B]" /> },
  ];

  const navTabs: { id: AdminTab; label: string; icon: React.ReactNode; badge?: number }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-4 h-4" /> },
    { id: 'inbox', label: 'Inbox', icon: <Inbox className="w-4 h-4" />, badge: totalNew > 0 ? totalNew : undefined },
    { id: 'site', label: 'Site & Pages', icon: <Globe className="w-4 h-4" /> },
    { id: 'rooms-carwash', label: 'Rooms & Car Wash', icon: <BedDouble className="w-4 h-4" /> },
    { id: 'events-gallery', label: 'Events & Gallery', icon: <CalendarDays className="w-4 h-4" /> },
    { id: 'menu', label: `Menu (${menuItems.length})`, icon: <UtensilsCrossed className="w-4 h-4" /> },
    { id: 'catering', label: 'Catering CMS', icon: <ChefHat className="w-4 h-4" /> },
    { id: 'costing', label: 'Costing Calc', icon: <Calculator className="w-4 h-4" /> },
    { id: 'promo', label: 'Promo Hub', icon: <Megaphone className="w-4 h-4" /> },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Top Admin Header */}
      <div className="bg-white border border-[#DCE1EC] rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4 shadow-sm">
        <div className="flex items-center gap-3.5">
          <img
            src={LOGO_DIANI}
            alt="Diani Sparkles"
            className="w-12 h-12 rounded-full object-contain ring-2 ring-[#D49400]/40 shrink-0"
          />
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-semibold text-[#06184B]">
              Diani Sparkles Owner Admin
            </h1>
            <p className="text-xs text-[#4D5975] mt-0.5">
              Signed in as {user.email} · Edits sync live to Firestore
            </p>
          </div>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() =>
              downloadCateringCataloguePDF({
                settings,
                services: cateringServices,
                menu: cateringMenu,
                packages: cateringPackages,
                addons: cateringAddons,
                zones: deliveryZones,
                terms: cateringTerms,
              })
            }
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md border border-[#DCE1EC] text-xs font-semibold hover:bg-[#EEF2F9] cursor-pointer"
          >
            <FileDown className="w-3.5 h-3.5 text-[#06184B]" />
            <span>Export Catalogue PDF</span>
          </button>
          <button
            type="button"
            onClick={() => navigate('/')}
            className="px-3.5 py-2 rounded-md border border-[#DCE1EC] text-xs font-semibold hover:bg-[#EEF2F9] cursor-pointer"
          >
            View live site
          </button>
          <button
            type="button"
            onClick={() => void signOutUser()}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-md text-xs font-semibold text-[#9B2C2C] hover:bg-[#FEF8E7] cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Sign out</span>
          </button>
        </div>
      </div>

      {statusMsg && (
        <div
          role={statusKind === 'error' ? 'alert' : 'status'}
          className={`fixed bottom-5 left-1/2 -translate-x-1/2 z-[70] max-w-lg w-[calc(100%-2rem)] px-4 py-3 rounded-xl shadow-xl border flex items-center justify-between gap-3 text-sm font-medium ${
            statusKind === 'error'
              ? 'bg-[#FEF2F2] border-[#FECACA] text-[#9B2C2C]'
              : 'bg-[#06184B] border-[#F7C948]/50 text-[#F7C948]'
          }`}
        >
          <span className="leading-snug">{statusMsg}</span>
          <button
            type="button"
            onClick={() => setStatusMsg('')}
            aria-label="Dismiss notification"
            className="text-xs font-bold opacity-80 hover:opacity-100 px-1.5 py-0.5 rounded cursor-pointer shrink-0"
          >
            ✕
          </button>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
        {navTabs.map((nt) => (
          <button
            key={nt.id}
            type="button"
            onClick={() => setTab(nt.id)}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer transition-colors ${
              tab === nt.id
                ? 'bg-[#06184B] text-[#F7C948] shadow-sm'
                : 'bg-white border border-[#DCE1EC] text-[#06184B] hover:bg-[#EEF2F9]'
            }`}
          >
            {nt.icon}
            <span>{nt.label}</span>
            {nt.badge !== undefined && (
              <span className="ml-1 px-1.5 py-0.5 text-[10px] font-bold rounded-full bg-[#F7C948] text-[#040E2E] tabular-nums">
                {nt.badge}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* === TAB 0: INTERACTIONS DASHBOARD === */}
      {tab === 'dashboard' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#06184B] flex items-center gap-2">
                <BarChart3 className="w-5 h-5 text-[#D49400]" />
                <span>Interactions &amp; Bookings Dashboard</span>
              </h2>
              <p className="text-xs text-[#4D5975] mt-0.5">
                Live overview of customer reservations, room enquiries, catering quotes, and site interactions.
              </p>
            </div>
            <button
              type="button"
              onClick={() => void loadInbox()}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-[#DCE1EC] bg-white text-xs font-semibold text-[#06184B] hover:bg-[#EEF2F9] cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 text-[#D49400] ${inboxLoading ? 'animate-spin' : ''}`} />
              <span>{inboxLoading ? 'Refreshing…' : 'Refresh live data'}</span>
            </button>
          </div>

          {/* Quick Hero Section Image Editor (upload or add link) */}
          <div className="glass-card rounded-2xl p-5 space-y-3 border border-[#D49400]/35">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h3 className="font-display text-lg font-semibold text-[#06184B]">
                  Hero Section Background Image
                </h3>
                <p className="text-xs text-[#4D5975]">
                  Upload a photo directly or paste an image link, then save to publish it across connected devices and installed PWAs.
                </p>
              </div>
              <button
                type="button"
                disabled={saving}
                onClick={() =>
                  void persistSection('settings', settings as unknown as Record<string, unknown>, 'Hero image')
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#06184B] hover:bg-[#0B256B] text-[#F7C948] text-xs font-semibold cursor-pointer disabled:opacity-60 transition-colors"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{saving ? 'Saving…' : 'Save hero image'}</span>
              </button>
            </div>
            <ImageEditorField
              value={settings.heroImage}
              onChange={(url) => setLocalSettings({ ...settings, heroImage: url })}
              kind="hero"
            />
          </div>

          {/* KPI Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                label: 'Table Reservations',
                value: reservations.length,
                sub: `${newResCount} new awaiting reply`,
                icon: <CalendarDays className="w-5 h-5 text-[#D49400]" />,
              },
              {
                label: 'Room Enquiries',
                value: roomEnquiries.length,
                sub: `${newRoomCount} new awaiting reply`,
                icon: <BedDouble className="w-5 h-5 text-[#D49400]" />,
              },
              {
                label: 'Catering Quotes',
                value: quotes.length,
                sub: `${newQuoteCount} new · ${totalGuestRequests} total guests`,
                icon: <ChefHat className="w-5 h-5 text-[#D49400]" />,
              },
              {
                label: 'Quoted Pipeline',
                value: formatKES(pipelineTotal, 'KSh'),
                sub: `${availableMenuCount}/${menuItems.length} menu items active`,
                icon: <TrendingUp className="w-5 h-5 text-[#25D366]" />,
              },
            ].map((kpi) => (
              <div
                key={kpi.label}
                className="bg-white border border-[#DCE1EC] rounded-2xl p-5 space-y-2 shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold text-[#4D5975]">{kpi.label}</span>
                  <div className="w-9 h-9 rounded-xl bg-[#EEF2F9] flex items-center justify-center">
                    {kpi.icon}
                  </div>
                </div>
                <p className="font-display text-2xl sm:text-3xl font-semibold text-[#06184B] tabular-nums">
                  {kpi.value}
                </p>
                <p className="text-[11px] font-medium text-[#8A5E00]">{kpi.sub}</p>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Status Breakdown */}
            <section className="lg:col-span-6 bg-white border border-[#DCE1EC] rounded-2xl p-6 space-y-4 shadow-sm">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-xl font-semibold text-[#06184B]">
                  Enquiry Status Breakdown
                </h3>
                <span className="text-xs font-semibold text-[#4D5975] tabular-nums">
                  {totalSubmissions} total records
                </span>
              </div>
              <div className="space-y-3">
                {statusCounts.map(({ status, count }) => {
                  const pct = totalSubmissions > 0 ? Math.round((count / totalSubmissions) * 100) : 0;
                  const barColor =
                    status === 'new'
                      ? 'bg-[#D49400]'
                      : status === 'quoted'
                      ? 'bg-[#3B82F6]'
                      : status === 'confirmed'
                      ? 'bg-[#25D366]'
                      : status === 'completed'
                      ? 'bg-[#06184B]'
                      : 'bg-[#9B2C2C]';
                  return (
                    <div key={status} className="space-y-1">
                      <div className="flex items-center justify-between text-xs font-medium">
                        <span className="capitalize text-[#06184B]">{status}</span>
                        <span className="text-[#4D5975] tabular-nums">
                          {count} ({pct}%)
                        </span>
                      </div>
                      <div className="h-2 rounded-full bg-[#EEF2F9] overflow-hidden">
                        <div
                          className={`h-full rounded-full transition-all duration-500 ${barColor}`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* Quick Click Interactions */}
            <section className="lg:col-span-6 bg-white border border-[#DCE1EC] rounded-2xl p-6 space-y-4 shadow-sm">
              <div>
                <h3 className="font-display text-xl font-semibold text-[#06184B]">
                  Site Click &amp; Action Activity
                </h3>
                <p className="text-[11px] text-[#4D5975]">
                  Live counters tracked on this browser session (calls, WhatsApp, maps, basket, and toggles).
                </p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {interactionMetrics.map((m) => (
                  <div
                    key={m.label}
                    className="flex items-center justify-between p-3 rounded-xl bg-[#F8F9FC] border border-[#DCE1EC]"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      {m.icon}
                      <span className="text-xs font-medium text-[#06184B] truncate">{m.label}</span>
                    </div>
                    <span className="text-sm font-bold text-[#06184B] tabular-nums ml-2">
                      {m.value}
                    </span>
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Recent Customer Interactions Feed */}
          <section className="bg-white border border-[#DCE1EC] rounded-2xl overflow-hidden shadow-sm">
            <div className="px-6 py-4 border-b border-[#DCE1EC] flex items-center justify-between">
              <h3 className="font-display text-xl font-semibold text-[#06184B] flex items-center gap-2">
                <Clock className="w-4 h-4 text-[#D49400]" />
                <span>Recent Customer Interactions</span>
              </h3>
              <button
                type="button"
                onClick={() => setTab('inbox')}
                className="text-xs font-semibold text-[#06184B] hover:text-[#8A5E00] underline cursor-pointer"
              >
                Open full inbox →
              </button>
            </div>
            <div className="divide-y divide-[#DCE1EC]">
              {allRecords.length === 0 ? (
                <p className="p-6 text-sm text-[#4D5975]">
                  No customer bookings or enquiries yet. Submissions from table reservations, room enquiries, and catering quotes will appear here automatically.
                </p>
              ) : (
                allRecords.slice(0, 8).map((rec) => (
                  <div
                    key={`${rec.kind}-${rec.id}`}
                    className="px-6 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-0.5 text-sm">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[11px] font-bold uppercase tracking-wide px-2 py-0.5 rounded bg-[#EEF2F9] text-[#06184B]">
                          {rec.kind}
                        </span>
                        <span className="font-semibold text-[#06184B]">{rec.name}</span>
                        <span className="text-[11px] font-semibold capitalize px-2 py-0.5 rounded bg-[#FEF8E7] text-[#8A5E00]">
                          {rec.status}
                        </span>
                      </div>
                      <p className="text-xs text-[#4D5975]">
                        {rec.detail} · {rec.date} · {rec.phone}
                      </p>
                    </div>
                    <a
                      href={normalizeWhatsAppUrl(
                        rec.phone,
                        `Hello ${rec.name}, following up on your ${rec.kind.toLowerCase()} with Diani Sparkles.`,
                      )}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#06184B] text-[#F7C948] text-xs font-semibold hover:bg-[#0B256B] whitespace-nowrap shrink-0"
                    >
                      <WhatsAppIcon className="w-3.5 h-3.5 text-[#25D366]" />
                      <span>Reply WhatsApp</span>
                    </a>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* CMS Content Health Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
            {[
              { label: 'Menu Items', count: menuItems.length, target: 'menu' as AdminTab },
              { label: 'Catering Svcs', count: cateringServices.length, target: 'catering' as AdminTab },
              { label: 'Packages', count: cateringPackages.length, target: 'catering' as AdminTab },
              { label: 'Rooms', count: rooms.length, target: 'rooms-carwash' as AdminTab },
              { label: 'Events', count: events.length, target: 'events-gallery' as AdminTab },
              { label: 'Gallery Photos', count: gallery.length, target: 'events-gallery' as AdminTab },
            ].map((item) => (
              <button
                key={item.label}
                type="button"
                onClick={() => setTab(item.target)}
                className="bg-white border border-[#DCE1EC] rounded-xl p-4 text-left hover:border-[#D49400] transition-colors cursor-pointer"
              >
                <p className="font-display text-2xl font-semibold text-[#06184B] tabular-nums">
                  {item.count}
                </p>
                <p className="text-xs font-medium text-[#4D5975] mt-0.5">{item.label}</p>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* === TAB 1: INBOX === */}
      {tab === 'inbox' && (
        <div className="space-y-8">
          <div className="flex items-center justify-between">
            <h2 className="font-display text-2xl font-semibold">Enquiries & Bookings Inbox</h2>
            <button
              type="button"
              onClick={() => void loadInbox()}
              className="px-3.5 py-2 rounded-md border border-[#DCE1EC] bg-white text-xs font-semibold cursor-pointer"
            >
              {inboxLoading ? 'Loading…' : 'Refresh inbox'}
            </button>
          </div>

          {/* Catering Quotes */}
          <section className="bg-white border border-[#DCE1EC] rounded-lg overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#DCE1EC] font-semibold text-sm">
              Catering Quote Requests ({quotes.length})
            </div>
            <div className="divide-y divide-[#DCE1EC]">
              {quotes.length === 0 ? (
                <p className="p-5 text-sm text-[#4D5975]">No catering quotes yet.</p>
              ) : (
                quotes.map((q) => (
                  <div key={q.id} className="p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="text-sm space-y-1">
                      <p className="font-semibold text-[#06184B]">
                        {q.name} · {q.eventType} ({q.guests} guests)
                      </p>
                      <p className="text-xs text-[#4D5975]">
                        {q.date} · {q.location} · {q.phone} {q.email ? `· ${q.email}` : ''}
                      </p>
                      {q.preferredPackage && (
                        <p className="text-xs text-[#06184B]">Package: {q.preferredPackage}</p>
                      )}
                      {q.quotedTotal !== undefined && (
                        <p className="text-xs font-semibold text-[#8A5E00] tabular-nums">
                          Draft Quote: {formatKES(q.quotedTotal, 'KSh')}
                        </p>
                      )}
                      {q.message && <p className="text-xs text-[#4D5975]">{q.message}</p>}
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <select
                        value={q.status}
                        onChange={(e) => void updateRecordStatus('catering_quotes', q.id, e.target.value)}
                        className="px-2.5 py-1.5 text-xs bg-[#F8F9FC] border border-[#DCE1EC] rounded"
                      >
                        <option value="new">New</option>
                        <option value="quoted">Quoted</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                      <a
                        href={normalizeWhatsAppUrl(
                          q.phone,
                          `Hello ${q.name}, following up on your Diani Sparkles Catering quote for ${q.eventType} on ${q.date}.`,
                        )}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-3 py-1.5 rounded bg-[#06184B] text-white text-xs font-semibold"
                      >
                        WhatsApp
                      </a>
                      <button
                        type="button"
                        onClick={() => void deleteRecord('catering_quotes', q.id)}
                        className="p-1.5 text-[#9B2C2C] hover:bg-[#FEF8E7] rounded cursor-pointer"
                        aria-label="Delete quote"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Table Reservations */}
          <section className="bg-white border border-[#DCE1EC] rounded-lg overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#DCE1EC] font-semibold text-sm">
              Table Reservations ({reservations.length})
            </div>
            <div className="divide-y divide-[#DCE1EC]">
              {reservations.length === 0 ? (
                <p className="p-5 text-sm text-[#4D5975]">No table reservations yet.</p>
              ) : (
                reservations.map((r) => (
                  <div key={r.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="text-sm">
                      <p className="font-semibold">{r.name} · {r.guests} guests</p>
                      <p className="text-xs text-[#4D5975]">{r.date} at {r.time} · {r.phone}</p>
                      {r.notes && <p className="text-xs text-[#4D5975] mt-0.5">{r.notes}</p>}
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={r.status}
                        onChange={(e) => void updateRecordStatus('reservations', r.id, e.target.value)}
                        className="px-2.5 py-1.5 text-xs bg-[#F8F9FC] border border-[#DCE1EC] rounded"
                      >
                        <option value="new">New</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => void deleteRecord('reservations', r.id)}
                        className="p-1.5 text-[#9B2C2C] hover:bg-[#FEF8E7] rounded cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>

          {/* Room Enquiries */}
          <section className="bg-white border border-[#DCE1EC] rounded-lg overflow-hidden">
            <div className="px-5 py-3.5 border-b border-[#DCE1EC] font-semibold text-sm">
              Room Enquiries ({roomEnquiries.length})
            </div>
            <div className="divide-y divide-[#DCE1EC]">
              {roomEnquiries.length === 0 ? (
                <p className="p-5 text-sm text-[#4D5975]">No room enquiries yet.</p>
              ) : (
                roomEnquiries.map((rm) => (
                  <div key={rm.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="text-sm">
                      <p className="font-semibold">{rm.name} · {rm.roomType}</p>
                      <p className="text-xs text-[#4D5975]">
                        {rm.checkIn} → {rm.checkOut} · {rm.guests} guests · {rm.phone}
                      </p>
                      {rm.message && <p className="text-xs text-[#4D5975] mt-0.5">{rm.message}</p>}
                    </div>
                    <div className="flex items-center gap-2">
                      <select
                        value={rm.status}
                        onChange={(e) => void updateRecordStatus('room_enquiries', rm.id, e.target.value)}
                        className="px-2.5 py-1.5 text-xs bg-[#F8F9FC] border border-[#DCE1EC] rounded"
                      >
                        <option value="new">New</option>
                        <option value="confirmed">Confirmed</option>
                        <option value="completed">Completed</option>
                        <option value="cancelled">Cancelled</option>
                      </select>
                      <button
                        type="button"
                        onClick={() => void deleteRecord('room_enquiries', rm.id)}
                        className="p-1.5 text-[#9B2C2C] hover:bg-[#FEF8E7] rounded cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      )}

      {/* === TAB 2: SITE & PAGES === */}
      {tab === 'site' && (
        <div className="bg-white border border-[#DCE1EC] rounded-lg p-6 space-y-6">
          <div className="flex items-center justify-between gap-4 border-b border-[#DCE1EC] pb-4">
            <h2 className="font-display text-2xl font-semibold">Global Settings, Copy & SEO</h2>
            <button
              type="button"
              disabled={saving}
              onClick={() =>
                void persistSection('settings', settings as unknown as Record<string, unknown>, 'Site settings')
              }
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-md bg-[#06184B] text-white text-xs font-semibold cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>{saving ? 'Saving…' : 'Save changes'}</span>
            </button>
          </div>

          {/* Prices Confirmed Toggle */}
          <label className="flex items-start gap-3 p-4 rounded-md bg-[#FEF8E7] border border-[#F0DA9A] cursor-pointer">
            <input
              type="checkbox"
              checked={settings.pricesConfirmed}
              onChange={(e) =>
                setLocalSettings({ ...settings, pricesConfirmed: e.target.checked })
              }
              className="mt-1 accent-[#06184B]"
            />
            <div>
              <p className="text-sm font-semibold text-[#06184B]">
                Catering prices confirmed (removes “Placeholder price” notices)
              </p>
              <p className="text-xs text-[#6B4900]">
                Leave unchecked while costing is being finalised. Checking this hides placeholder labels on the website and inside the exported PDF catalogue.
              </p>
            </div>
          </label>

          {/* Hero Images — Top of Site & Pages */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 p-4 rounded-xl bg-[#EEF2F9]/60 border border-[#DCE1EC]">
            <ImageEditorField
              label="Home Hero Background Image (link or upload)"
              value={settings.heroImage}
              onChange={(url) => setLocalSettings({ ...settings, heroImage: url })}
              kind="hero"
            />
            <ImageEditorField
              label="Catering Hero Background Image (link or upload)"
              value={settings.cateringHeroImage}
              onChange={(url) => setLocalSettings({ ...settings, cateringHeroImage: url })}
              kind="hero"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <label className="block text-xs font-semibold mb-1">Business name</label>
              <input
                value={settings.businessName}
                onChange={(e) => setLocalSettings({ ...settings, businessName: e.target.value })}
                className="w-full px-3 py-2 border border-[#DCE1EC] rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Phone display</label>
              <input
                value={settings.phoneDisplay}
                onChange={(e) => setLocalSettings({ ...settings, phoneDisplay: e.target.value })}
                className="w-full px-3 py-2 border border-[#DCE1EC] rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">WhatsApp digits (no +)</label>
              <input
                value={settings.whatsappDigits}
                onChange={(e) => setLocalSettings({ ...settings, whatsappDigits: e.target.value })}
                className="w-full px-3 py-2 border border-[#DCE1EC] rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Email</label>
              <input
                value={settings.email}
                onChange={(e) => setLocalSettings({ ...settings, email: e.target.value })}
                className="w-full px-3 py-2 border border-[#DCE1EC] rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Opening hours (EN)</label>
              <input
                value={settings.hours.en}
                onChange={(e) =>
                  setLocalSettings({ ...settings, hours: { ...settings.hours, en: e.target.value } })
                }
                className="w-full px-3 py-2 border border-[#DCE1EC] rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Opening hours (SW)</label>
              <input
                value={settings.hours.sw}
                onChange={(e) =>
                  setLocalSettings({ ...settings, hours: { ...settings.hours, sw: e.target.value } })
                }
                className="w-full px-3 py-2 border border-[#DCE1EC] rounded-md"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold mb-1">Home Hero Headline (EN)</label>
              <input
                value={settings.heroTitle.en}
                onChange={(e) =>
                  setLocalSettings({ ...settings, heroTitle: { ...settings.heroTitle, en: e.target.value } })
                }
                className="w-full px-3 py-2 border border-[#DCE1EC] rounded-md"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold mb-1">Home Hero Headline (SW)</label>
              <input
                value={settings.heroTitle.sw}
                onChange={(e) =>
                  setLocalSettings({ ...settings, heroTitle: { ...settings.heroTitle, sw: e.target.value } })
                }
                className="w-full px-3 py-2 border border-[#DCE1EC] rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">SEO Title</label>
              <input
                value={settings.seoTitle}
                onChange={(e) => setLocalSettings({ ...settings, seoTitle: e.target.value })}
                className="w-full px-3 py-2 border border-[#DCE1EC] rounded-md"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold mb-1">SEO Meta Description</label>
              <textarea
                rows={2}
                value={settings.seoDescription}
                onChange={(e) => setLocalSettings({ ...settings, seoDescription: e.target.value })}
                className="w-full px-3 py-2 border border-[#DCE1EC] rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Facebook URL</label>
              <input
                value={settings.facebookUrl}
                onChange={(e) => setLocalSettings({ ...settings, facebookUrl: e.target.value })}
                className="w-full px-3 py-2 border border-[#DCE1EC] rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">Instagram URL</label>
              <input
                value={settings.instagramUrl}
                onChange={(e) => setLocalSettings({ ...settings, instagramUrl: e.target.value })}
                className="w-full px-3 py-2 border border-[#DCE1EC] rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">TikTok URL</label>
              <input
                value={settings.tiktokUrl}
                onChange={(e) => setLocalSettings({ ...settings, tiktokUrl: e.target.value })}
                className="w-full px-3 py-2 border border-[#DCE1EC] rounded-md"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold mb-1">LinkedIn URL</label>
              <input
                value={settings.linkedinUrl || ''}
                onChange={(e) => setLocalSettings({ ...settings, linkedinUrl: e.target.value })}
                placeholder="https://www.linkedin.com/company/diani-sparkles-bar-restaurant/..."
                className="w-full px-3 py-2 border border-[#DCE1EC] rounded-md"
              />
            </div>
          </div>
        </div>
      )}

      {/* === TAB 3: ROOMS & CAR WASH === */}
      {tab === 'rooms-carwash' && (
        <div className="space-y-8">
          <div className="bg-white border border-[#DCE1EC] rounded-lg p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-semibold">Rooms & Rates</h2>
              <button
                type="button"
                disabled={saving}
                onClick={() => void persistSection('rooms', { items: rooms }, 'Rooms')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#06184B] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{saving ? 'Saving…' : 'Save rooms'}</span>
              </button>
            </div>
            {rooms.map((r, idx) => (
              <div key={r.id} className="p-4 rounded-xl border border-[#DCE1EC] space-y-3 text-xs">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <input
                    value={r.name.en}
                    onChange={(e) => {
                      const copy = [...rooms];
                      copy[idx] = { ...r, name: { ...r.name, en: e.target.value } };
                      setLocalRooms(copy);
                    }}
                    className="md:col-span-2 px-2.5 py-2 border border-[#DCE1EC] rounded font-medium"
                    placeholder="Room name (EN)"
                  />
                  <input
                    type="number"
                    value={r.priceFrom}
                    onChange={(e) => {
                      const copy = [...rooms];
                      copy[idx] = { ...r, priceFrom: Number(e.target.value) };
                      setLocalRooms(copy);
                    }}
                    className="px-2.5 py-2 border border-[#DCE1EC] rounded tabular-nums"
                    placeholder="Price KES"
                  />
                </div>
                <ImageEditorField
                  label="Room photo (link or upload)"
                  value={r.image}
                  onChange={(url) => {
                    const copy = [...rooms];
                    copy[idx] = { ...r, image: url };
                    setLocalRooms(copy);
                  }}
                  kind="card"
                />
              </div>
            ))}
          </div>

          <div className="bg-white border border-[#DCE1EC] rounded-lg p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-semibold">Car Wash Services</h2>
              <button
                type="button"
                disabled={saving}
                onClick={() => void persistSection('car_wash', { items: carWashServices }, 'Car wash')}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#06184B] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                <Save className="w-3.5 h-3.5" />
                <span>{saving ? 'Saving…' : 'Save car wash'}</span>
              </button>
            </div>
            <div className="space-y-3">
              {carWashServices.map((cw, idx) => (
                <div key={cw.id} className="p-3 rounded-xl border border-[#DCE1EC] space-y-2.5 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <input
                      value={cw.name.en}
                      onChange={(e) => {
                        const copy = [...carWashServices];
                        copy[idx] = { ...cw, name: { ...cw.name, en: e.target.value } };
                        setLocalCarWash(copy);
                      }}
                      className="sm:col-span-5 px-2.5 py-2 border border-[#DCE1EC] rounded font-medium"
                      placeholder="Service name (EN)"
                    />
                    <input
                      type="number"
                      value={cw.price}
                      onChange={(e) => {
                        const copy = [...carWashServices];
                        copy[idx] = { ...cw, price: Number(e.target.value) };
                        setLocalCarWash(copy);
                      }}
                      className="sm:col-span-2 px-2.5 py-2 border border-[#DCE1EC] rounded tabular-nums"
                      placeholder="Price KES"
                    />
                    <input
                      value={cw.description.en}
                      onChange={(e) => {
                        const copy = [...carWashServices];
                        copy[idx] = { ...cw, description: { ...cw.description, en: e.target.value } };
                        setLocalCarWash(copy);
                      }}
                      className="sm:col-span-5 px-2.5 py-2 border border-[#DCE1EC] rounded"
                      placeholder="Description (EN)"
                    />
                  </div>
                  <ImageEditorField
                    compact
                    kind="thumb"
                    value={cw.image || IMAGES.carWash}
                    onChange={(url) => {
                      const copy = [...carWashServices];
                      copy[idx] = { ...cw, image: url };
                      setLocalCarWash(copy);
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* === TAB 4: EVENTS & GALLERY === */}
      {tab === 'events-gallery' && (
        <div className="space-y-8">
          <div className="bg-white border border-[#DCE1EC] rounded-lg p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-2xl font-semibold">Events Manager</h2>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setLocalEvents([
                      {
                        id: safeId('ev'),
                        title: 'New Coastal Event',
                        date: '2026-12-26',
                        time: '7:00 PM',
                        description: { en: 'Event description', sw: 'Maelezo ya tukio' },
                        image: IMAGE_PRESETS[0].url,
                        isPast: false,
                      },
                      ...events,
                    ])
                  }
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-md border border-[#DCE1EC] text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add event
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void persistSection('events', { items: events }, 'Events')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#06184B] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                >
                  <Save className="w-3.5 h-3.5" /> {saving ? 'Saving…' : 'Save events'}
                </button>
              </div>
            </div>
            {events.map((ev, idx) => (
              <div key={ev.id} className="p-4 border border-[#DCE1EC] rounded-md space-y-2 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                  <input
                    value={ev.title}
                    onChange={(e) => {
                      const copy = [...events];
                      copy[idx] = { ...ev, title: e.target.value };
                      setLocalEvents(copy);
                    }}
                    className="px-2.5 py-2 border border-[#DCE1EC] rounded font-semibold"
                  />
                  <input
                    type="date"
                    value={ev.date}
                    onChange={(e) => {
                      const copy = [...events];
                      copy[idx] = { ...ev, date: e.target.value };
                      setLocalEvents(copy);
                    }}
                    className="px-2.5 py-2 border border-[#DCE1EC] rounded"
                  />
                  <label className="flex items-center gap-2 px-2">
                    <input
                      type="checkbox"
                      checked={ev.isPast}
                      onChange={(e) => {
                        const copy = [...events];
                        copy[idx] = { ...ev, isPast: e.target.checked };
                        setLocalEvents(copy);
                      }}
                    />
                    <span>Past event</span>
                  </label>
                  <button
                    type="button"
                    onClick={() => setLocalEvents(events.filter((x) => x.id !== ev.id))}
                    className="text-[#9B2C2C] hover:underline text-right cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
                <textarea
                  rows={2}
                  value={ev.description.en}
                  onChange={(e) => {
                    const copy = [...events];
                    copy[idx] = { ...ev, description: { ...ev.description, en: e.target.value } };
                    setLocalEvents(copy);
                  }}
                  className="w-full px-2.5 py-2 border border-[#DCE1EC] rounded"
                />
                <ImageEditorField
                  compact
                  kind="card"
                  label="Event image (link or upload)"
                  value={ev.image}
                  onChange={(url) => {
                    const copy = [...events];
                    copy[idx] = { ...ev, image: url };
                    setLocalEvents(copy);
                  }}
                />
              </div>
            ))}
          </div>

          <div className="bg-white border border-[#DCE1EC] rounded-lg p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-2xl font-semibold">Gallery Photos</h2>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setLocalGallery([
                      ...gallery,
                      {
                        id: safeId('gal'),
                        category: 'catering',
                        image: IMAGE_PRESETS[4].url,
                        caption: { en: 'New photo caption', sw: 'Maelezo ya picha' },
                        alt: 'Diani Sparkles gallery photo',
                      },
                    ])
                  }
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-md border border-[#DCE1EC] text-xs font-semibold cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Add photo
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void persistSection('gallery', { items: gallery }, 'Gallery')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#06184B] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                >
                  <Save className="w-3.5 h-3.5" /> {saving ? 'Saving…' : 'Save gallery'}
                </button>
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
              {gallery.map((g, idx) => (
                <div key={g.id} className="p-3 border border-[#DCE1EC] rounded-xl space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <select
                      value={g.category}
                      onChange={(e) => {
                        const copy = [...gallery];
                        copy[idx] = { ...g, category: e.target.value as typeof g.category };
                        setLocalGallery(copy);
                      }}
                      className="px-2 py-1.5 border border-[#DCE1EC] rounded"
                    >
                      {['food', 'drinks', 'rooftop', 'rooms', 'events', 'catering', 'car-wash'].map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                    <button
                      type="button"
                      onClick={() => setLocalGallery(gallery.filter((x) => x.id !== g.id))}
                      className="text-[#9B2C2C] cursor-pointer p-1"
                      aria-label="Delete gallery photo"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <ImageEditorField
                    compact
                    kind="card"
                    value={g.image}
                    onChange={(url) => {
                      const copy = [...gallery];
                      copy[idx] = { ...g, image: url };
                      setLocalGallery(copy);
                    }}
                  />
                  <input
                    value={g.caption.en}
                    onChange={(e) => {
                      const copy = [...gallery];
                      copy[idx] = { ...g, caption: { ...g.caption, en: e.target.value } };
                      setLocalGallery(copy);
                    }}
                    className="w-full px-2 py-1.5 border border-[#DCE1EC] rounded"
                    placeholder="Caption (EN)"
                  />
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* === TAB 5: FULL MENU EDITOR === */}
      {tab === 'menu' && (
        <div className="bg-white border border-[#DCE1EC] rounded-lg p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="font-display text-2xl font-semibold">
              Restaurant Menu ({menuItems.length} items)
            </h2>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  const newItem: MenuItem = {
                    id: safeId('item'),
                    name: 'New Dish / Drink',
                    category: MENU_CATEGORIES[0],
                    chunk: 'kitchen',
                    price: 500,
                    tags: [],
                    available: true,
                  };
                  setLocalMenuItems([newItem, ...menuItems]);
                }}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-md border border-[#DCE1EC] text-xs font-semibold cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" /> Add item
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={async () => {
                  setSaving(true);
                  try {
                    await saveMenuItems(menuItems);
                    flash('Menu saved live to Firestore.', 'success');
                  } catch (err) {
                    flash(formatSaveError(err), 'error');
                  } finally {
                    setSaving(false);
                  }
                }}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#06184B] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                <Save className="w-3.5 h-3.5" /> {saving ? 'Saving…' : 'Save entire menu'}
              </button>
            </div>
          </div>

          <input
            type="search"
            value={menuSearch}
            onChange={(e) => setMenuSearch(e.target.value)}
            placeholder="Filter menu items by name or category…"
            className="w-full max-w-md px-3.5 py-2 text-sm border border-[#DCE1EC] rounded-md"
          />

          <div className="max-h-[540px] overflow-y-auto divide-y divide-[#DCE1EC] border border-[#DCE1EC] rounded-md">
            {filteredMenu.slice(0, 80).map((item) => {
              const realIdx = menuItems.findIndex((x) => x.id === item.id);
              return (
                <div key={item.id} className="p-3 space-y-2 text-xs">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
                    <input
                      value={item.name}
                      onChange={(e) => {
                        const copy = [...menuItems];
                        copy[realIdx] = { ...item, name: e.target.value };
                        setLocalMenuItems(copy);
                      }}
                      className="md:col-span-4 px-2 py-1.5 border border-[#DCE1EC] rounded font-medium"
                    />
                    <select
                      value={item.category}
                      onChange={(e) => {
                        const cat = e.target.value;
                        const c = cat.toLowerCase();
                        let nextChunk: MenuItem['chunk'] = 'kitchen';
                        if (c.startsWith('breakfast') || c === 'hot drinks' || c === 'coffee') {
                          nextChunk = 'breakfast';
                        } else if (c === 'cocktails' || c === 'beers' || c === 'ciders' || c === 'wines') {
                          nextChunk = 'drinks';
                        } else if (
                          c === 'whiskey' || c === 'gin' || c === 'spirits' ||
                          c === 'rums' || c === 'vodka' || c === 'tequila' ||
                          c === 'brandy' || c === 'cream'
                        ) {
                          nextChunk = 'spirits';
                        }
                        const copy = [...menuItems];
                        copy[realIdx] = { ...item, category: cat, chunk: nextChunk };
                        setLocalMenuItems(copy);
                      }}
                      className="md:col-span-3 px-2 py-1.5 border border-[#DCE1EC] rounded"
                    >
                      {MENU_CATEGORIES.map((c) => (
                        <option key={c} value={c}>{c}</option>
                      ))}
                    </select>
                    <input
                      type="number"
                      value={item.price}
                      onChange={(e) => {
                        const copy = [...menuItems];
                        copy[realIdx] = { ...item, price: Number(e.target.value) };
                        setLocalMenuItems(copy);
                      }}
                      className="md:col-span-2 px-2 py-1.5 border border-[#DCE1EC] rounded tabular-nums"
                    />
                    <label className="md:col-span-2 flex items-center gap-1.5">
                      <input
                        type="checkbox"
                        checked={item.available}
                        onChange={(e) => {
                          const copy = [...menuItems];
                          copy[realIdx] = { ...item, available: e.target.checked };
                          setLocalMenuItems(copy);
                        }}
                      />
                      <span>Available</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => setLocalMenuItems(menuItems.filter((x) => x.id !== item.id))}
                      className="md:col-span-1 text-[#9B2C2C] flex justify-end cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                  <ImageEditorField
                    compact
                    kind="thumb"
                    value={getMenuItemImage(item.category, item.image)}
                    onChange={(url) => {
                      const copy = [...menuItems];
                      copy[realIdx] = { ...item, image: url };
                      setLocalMenuItems(copy);
                    }}
                  />
                </div>
              );
            })}
          </div>
          {filteredMenu.length > 80 && (
            <p className="text-xs text-[#4D5975]">
              Showing first 80 of {filteredMenu.length} matching items — type to narrow down.
            </p>
          )}
        </div>
      )}

      {/* === TAB 6: CATERING CMS === */}
      {tab === 'catering' && (
        <div className="space-y-8">
          <div className="bg-white border border-[#DCE1EC] rounded-lg p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-2xl font-semibold">Packages & Placeholder Pricing</h2>
              <button
                type="button"
                disabled={saving}
                onClick={() =>
                  void persistSection('catering_packages', { items: cateringPackages }, 'Catering packages')
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#06184B] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                <Save className="w-3.5 h-3.5" /> {saving ? 'Saving…' : 'Save packages'}
              </button>
            </div>
            <div className="space-y-3">
              {cateringPackages.map((pkg, idx) => (
                <div key={pkg.id} className="p-3 rounded-xl border border-[#DCE1EC] space-y-2 text-xs">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
                    <input
                      value={pkg.name.en}
                      onChange={(e) => {
                        const copy = [...cateringPackages];
                        copy[idx] = { ...pkg, name: { ...pkg.name, en: e.target.value } };
                        setLocalCateringPackages(copy);
                      }}
                      className="md:col-span-4 px-2.5 py-2 border border-[#DCE1EC] rounded font-medium"
                    />
                    <input
                      type="number"
                      value={pkg.pricePerPerson}
                      onChange={(e) => {
                        const copy = [...cateringPackages];
                        copy[idx] = { ...pkg, pricePerPerson: Number(e.target.value) };
                        setLocalCateringPackages(copy);
                      }}
                      className="md:col-span-2 px-2.5 py-2 border border-[#DCE1EC] rounded tabular-nums"
                    />
                    <input
                      type="number"
                      value={pkg.minGuests}
                      onChange={(e) => {
                        const copy = [...cateringPackages];
                        copy[idx] = { ...pkg, minGuests: Number(e.target.value) };
                        setLocalCateringPackages(copy);
                      }}
                      className="md:col-span-2 px-2.5 py-2 border border-[#DCE1EC] rounded tabular-nums"
                    />
                    <span className="md:col-span-4 text-[#4D5975] capitalize">
                      Tier: {pkg.tier} · {pkg.unit}
                    </span>
                  </div>
                  <ImageEditorField
                    compact
                    kind="thumb"
                    value={pkg.image || IMAGES.catering}
                    onChange={(url) => {
                      const copy = [...cateringPackages];
                      copy[idx] = { ...pkg, image: url };
                      setLocalCateringPackages(copy);
                    }}
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-[#DCE1EC] rounded-lg p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-2xl font-semibold">Add-ons & Delivery Zones</h2>
              <button
                type="button"
                disabled={saving}
                onClick={() =>
                  void persistSection(
                    'catering_addons',
                    { items: cateringAddons, zones: deliveryZones },
                    'Add-ons & delivery zones',
                  )
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#06184B] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                <Save className="w-3.5 h-3.5" /> {saving ? 'Saving…' : 'Save add-ons & zones'}
              </button>
            </div>
            <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
              <p className="text-xs font-semibold text-[#06184B]">Add-on Services &amp; Hire</p>
              {cateringAddons.map((ad, idx) => (
                <div key={ad.id} className="p-2.5 rounded-lg border border-[#DCE1EC] space-y-2 text-xs">
                  <div className="grid grid-cols-1 sm:grid-cols-12 gap-2">
                    <input
                      value={ad.name.en}
                      onChange={(e) => {
                        const copy = [...cateringAddons];
                        copy[idx] = { ...ad, name: { ...ad.name, en: e.target.value } };
                        setLocalCateringAddons(copy);
                      }}
                      className="sm:col-span-6 px-2 py-1.5 border border-[#DCE1EC] rounded font-medium"
                    />
                    <input
                      type="number"
                      value={ad.price}
                      onChange={(e) => {
                        const copy = [...cateringAddons];
                        copy[idx] = { ...ad, price: Number(e.target.value) };
                        setLocalCateringAddons(copy);
                      }}
                      className="sm:col-span-3 px-2 py-1.5 border border-[#DCE1EC] rounded tabular-nums"
                    />
                    <span className="sm:col-span-3 text-[#4D5975] self-center">{ad.unit}</span>
                  </div>
                  <ImageEditorField
                    compact
                    kind="thumb"
                    value={ad.image || IMAGES.catering}
                    onChange={(url) => {
                      const copy = [...cateringAddons];
                      copy[idx] = { ...ad, image: url };
                      setLocalCateringAddons(copy);
                    }}
                  />
                </div>
              ))}
            </div>
            <div className="pt-3 border-t border-[#DCE1EC] space-y-2">
              <p className="text-xs font-semibold text-[#06184B]">Delivery Zones</p>
              {deliveryZones.map((z, idx) => (
                <div key={z.id} className="grid grid-cols-3 gap-2 text-xs">
                  <input
                    value={z.zone}
                    onChange={(e) => {
                      const copy = [...deliveryZones];
                      copy[idx] = { ...z, zone: e.target.value };
                      setLocalDeliveryZones(copy);
                    }}
                    className="px-2.5 py-2 border border-[#DCE1EC] rounded"
                  />
                  <input
                    value={z.distance}
                    onChange={(e) => {
                      const copy = [...deliveryZones];
                      copy[idx] = { ...z, distance: e.target.value };
                      setLocalDeliveryZones(copy);
                    }}
                    className="px-2.5 py-2 border border-[#DCE1EC] rounded"
                  />
                  <input
                    type="number"
                    value={z.fee}
                    onChange={(e) => {
                      const copy = [...deliveryZones];
                      copy[idx] = { ...z, fee: Number(e.target.value) };
                      setLocalDeliveryZones(copy);
                    }}
                    className="px-2.5 py-2 border border-[#DCE1EC] rounded tabular-nums"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="bg-white border border-[#DCE1EC] rounded-lg p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-2xl font-semibold">Booking & Payment Terms</h2>
              <button
                type="button"
                disabled={saving}
                onClick={() =>
                  void persistSection(
                    'catering_terms',
                    cateringTerms as unknown as Record<string, unknown>,
                    'Terms & payment info',
                  )
                }
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#06184B] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
              >
                <Save className="w-3.5 h-3.5" /> {saving ? 'Saving…' : 'Save terms'}
              </button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 text-xs">
              <div>
                <label className="font-semibold block mb-1">Response time (hours)</label>
                <input
                  type="number"
                  value={cateringTerms.responseHours}
                  onChange={(e) =>
                    setLocalCateringTerms({ ...cateringTerms, responseHours: Number(e.target.value) })
                  }
                  className="w-full px-2.5 py-2 border border-[#DCE1EC] rounded"
                />
              </div>
              <div>
                <label className="font-semibold block mb-1">Deposit (%)</label>
                <input
                  type="number"
                  value={cateringTerms.depositPercent}
                  onChange={(e) =>
                    setLocalCateringTerms({ ...cateringTerms, depositPercent: Number(e.target.value) })
                  }
                  className="w-full px-2.5 py-2 border border-[#DCE1EC] rounded"
                />
              </div>
              <div>
                <label className="font-semibold block mb-1">Balance due (days prior)</label>
                <input
                  type="number"
                  value={cateringTerms.balanceDaysBefore}
                  onChange={(e) =>
                    setLocalCateringTerms({ ...cateringTerms, balanceDaysBefore: Number(e.target.value) })
                  }
                  className="w-full px-2.5 py-2 border border-[#DCE1EC] rounded"
                />
              </div>
              <div>
                <label className="font-semibold block mb-1">M-Pesa Paybill / Till</label>
                <input
                  value={cateringTerms.mpesaPaybill}
                  onChange={(e) =>
                    setLocalCateringTerms({ ...cateringTerms, mpesaPaybill: e.target.value })
                  }
                  className="w-full px-2.5 py-2 border border-[#DCE1EC] rounded"
                />
              </div>
              <div className="md:col-span-2">
                <label className="font-semibold block mb-1">Bank Transfer Details</label>
                <input
                  value={cateringTerms.bankDetails}
                  onChange={(e) =>
                    setLocalCateringTerms({ ...cateringTerms, bankDetails: e.target.value })
                  }
                  className="w-full px-2.5 py-2 border border-[#DCE1EC] rounded"
                />
              </div>
            </div>
          </div>

          <div className="bg-white border border-[#DCE1EC] rounded-lg p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display text-2xl font-semibold">8 Catering Services & Menu</h2>
              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    void persistSection('catering_services', { items: cateringServices }, 'Catering services')
                  }
                  className="px-3.5 py-2 rounded-md bg-[#06184B] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                >
                  {saving ? 'Saving…' : 'Save services'}
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() =>
                    void persistSection('catering_menu', { items: cateringMenu }, 'Catering menu')
                  }
                  className="px-3.5 py-2 rounded-md bg-[#06184B] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
                >
                  {saving ? 'Saving…' : 'Save menu catalogue'}
                </button>
              </div>
            </div>
            <div className="space-y-3 text-xs">
              {cateringServices.map((s, idx) => (
                <div key={s.id} className="p-3 rounded-xl border border-[#DCE1EC] space-y-2">
                  <div className="grid grid-cols-1 md:grid-cols-12 gap-2">
                    <input
                      value={s.title.en}
                      onChange={(e) => {
                        const copy = [...cateringServices];
                        copy[idx] = { ...s, title: { ...s.title, en: e.target.value } };
                        setLocalCateringServices(copy);
                      }}
                      className="md:col-span-5 px-2.5 py-1.5 border border-[#DCE1EC] rounded font-medium"
                    />
                    <input
                      value={s.priceRange}
                      onChange={(e) => {
                        const copy = [...cateringServices];
                        copy[idx] = { ...s, priceRange: e.target.value };
                        setLocalCateringServices(copy);
                      }}
                      className="md:col-span-4 px-2.5 py-1.5 border border-[#DCE1EC] rounded"
                    />
                    <input
                      type="number"
                      value={s.minGuests}
                      onChange={(e) => {
                        const copy = [...cateringServices];
                        copy[idx] = { ...s, minGuests: Number(e.target.value) };
                        setLocalCateringServices(copy);
                      }}
                      className="md:col-span-3 px-2.5 py-1.5 border border-[#DCE1EC] rounded tabular-nums"
                    />
                  </div>
                  <ImageEditorField
                    compact
                    kind="thumb"
                    value={s.image}
                    onChange={(url) => {
                      const copy = [...cateringServices];
                      copy[idx] = { ...s, image: url };
                      setLocalCateringServices(copy);
                    }}
                  />
                </div>
              ))}
            </div>
            <div className="pt-3 border-t border-[#DCE1EC] max-h-96 overflow-y-auto space-y-2.5 text-xs">
              {cateringMenu.map((cm, idx) => (
                <div key={cm.id} className="p-2.5 rounded-lg border border-[#DCE1EC] space-y-2">
                  <div className="grid grid-cols-12 gap-2">
                    <input
                      value={cm.name}
                      onChange={(e) => {
                        const copy = [...cateringMenu];
                        copy[idx] = { ...cm, name: e.target.value };
                        setLocalCateringMenu(copy);
                      }}
                      className="col-span-7 px-2 py-1 border border-[#DCE1EC] rounded font-medium"
                    />
                    <input
                      type="number"
                      value={cm.price}
                      onChange={(e) => {
                        const copy = [...cateringMenu];
                        copy[idx] = { ...cm, price: Number(e.target.value) };
                        setLocalCateringMenu(copy);
                      }}
                      className="col-span-3 px-2 py-1 border border-[#DCE1EC] rounded tabular-nums"
                    />
                    <span className="col-span-2 text-[#4D5975] self-center capitalize">{cm.course}</span>
                  </div>
                  <ImageEditorField
                    compact
                    kind="thumb"
                    value={cm.image}
                    onChange={(url) => {
                      const copy = [...cateringMenu];
                      copy[idx] = { ...cm, image: url };
                      setLocalCateringMenu(copy);
                    }}
                  />
                </div>
              ))}
            </div>
          </div>

          {/* Unused setter guard */}
          <div className="hidden">{cateringFaqs.length}{testimonials.length}</div>
        </div>
      )}

      {/* === TAB 7: COSTING CALCULATOR === */}
      {tab === 'costing' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white border border-[#DCE1EC] rounded-lg p-6 space-y-4">
            <h2 className="font-display text-2xl font-semibold">
              Catering Costing & Quote Calculator
            </h2>
            <p className="text-xs text-[#4D5975]">
              Spreadsheet-style estimator factoring ingredients, labour, packaging, transport, equipment, contingency and profit margin.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm">
              <div>
                <label className="block text-xs font-semibold mb-1">Client name</label>
                <input
                  value={sheet.clientName}
                  onChange={(e) => setSheet({ ...sheet, clientName: e.target.value })}
                  className="w-full px-3 py-2 border border-[#DCE1EC] rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Service / Event type</label>
                <input
                  value={sheet.eventType}
                  onChange={(e) => setSheet({ ...sheet, eventType: e.target.value })}
                  className="w-full px-3 py-2 border border-[#DCE1EC] rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Event date</label>
                <input
                  type="date"
                  value={sheet.eventDate}
                  onChange={(e) => setSheet({ ...sheet, eventDate: e.target.value })}
                  className="w-full px-3 py-2 border border-[#DCE1EC] rounded-md"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold mb-1">Venue / Location</label>
                <input
                  value={sheet.location}
                  onChange={(e) => setSheet({ ...sheet, location: e.target.value })}
                  className="w-full px-3 py-2 border border-[#DCE1EC] rounded-md"
                />
              </div>
              {[
                { key: 'guests', label: 'Guest count' },
                { key: 'ingredientsPerPerson', label: 'Ingredients / guest (KSh)' },
                { key: 'labourTotal', label: 'Labour & staff total (KSh)' },
                { key: 'packagingPerPerson', label: 'Packaging / guest (KSh)' },
                { key: 'transportFuel', label: 'Transport & fuel (KSh)' },
                { key: 'equipmentOverhead', label: 'Equipment & overheads (KSh)' },
                { key: 'contingencyPercent', label: 'Contingency (%)' },
                { key: 'marginPercent', label: 'Profit margin (%)' },
              ].map((field) => (
                <div key={field.key}>
                  <label className="block text-xs font-semibold mb-1">{field.label}</label>
                  <input
                    type="number"
                    value={sheet[field.key as keyof CostingSheet] as number}
                    onChange={(e) =>
                      setSheet({ ...sheet, [field.key]: Number(e.target.value) || 0 })
                    }
                    className="w-full px-3 py-2 border border-[#DCE1EC] rounded-md tabular-nums"
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5 bg-white border border-[#DCE1EC] rounded-lg p-6 space-y-4">
            <h3 className="font-display text-xl font-semibold">Draft Quote Summary</h3>
            <dl className="space-y-2.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-[#4D5975]">Ingredients ({sheet.guests} guests)</dt>
                <dd className="tabular-nums font-medium">{formatKES(calc.ingredients, 'KSh')}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#4D5975]">Labour & service</dt>
                <dd className="tabular-nums font-medium">{formatKES(sheet.labourTotal, 'KSh')}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#4D5975]">Packaging</dt>
                <dd className="tabular-nums font-medium">{formatKES(calc.packaging, 'KSh')}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#4D5975]">Transport & fuel</dt>
                <dd className="tabular-nums font-medium">{formatKES(sheet.transportFuel, 'KSh')}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#4D5975]">Equipment & overheads</dt>
                <dd className="tabular-nums font-medium">{formatKES(sheet.equipmentOverhead, 'KSh')}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#4D5975]">Contingency ({sheet.contingencyPercent}%)</dt>
                <dd className="tabular-nums font-medium">{formatKES(calc.contingency, 'KSh')}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-[#4D5975]">Margin ({sheet.marginPercent}%)</dt>
                <dd className="tabular-nums font-medium text-[#06184B]">
                  {formatKES(calc.marginAmount, 'KSh')}
                </dd>
              </div>
              <div className="pt-3 border-t border-[#DCE1EC] flex justify-between text-base font-semibold">
                <dt>Estimated Total</dt>
                <dd className="tabular-nums text-[#06184B]">{formatKES(calc.total, 'KSh')}</dd>
              </div>
              <div className="flex justify-between text-sm">
                <dt className="text-[#4D5975]">Price per person</dt>
                <dd className="tabular-nums font-semibold">{formatKES(calc.pricePerPerson, 'KSh')}</dd>
              </div>
            </dl>
            <div className="pt-3 space-y-2">
              <button
                type="button"
                onClick={() => downloadDraftQuotePDF(sheet, settings, cateringTerms)}
                className="w-full inline-flex items-center justify-center gap-2 py-2.5 rounded-md bg-[#06184B] text-white text-sm font-semibold cursor-pointer"
              >
                <FileDown className="w-4 h-4" /> Download Draft Quote PDF
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => void saveDraftQuote()}
                className="w-full py-2.5 rounded-md border border-[#DCE1EC] text-sm font-semibold cursor-pointer hover:bg-[#EEF2F9]"
              >
                Save Draft to Inbox
              </button>
            </div>
          </div>
        </div>
      )}

      {/* === TAB 8: PROMOTIONAL CONTENT HUB (B9) === */}
      {tab === 'promo' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="font-display text-2xl font-semibold">
                Catering Promotional Content Hub (EN / SW)
              </h2>
              <p className="text-xs text-[#4D5975]">
                Ready-to-post launch captions, 8 service spotlights, Reel/TikTok scripts, WhatsApp broadcasts and graphic briefs.
              </p>
            </div>
            <button
              type="button"
              disabled={saving}
              onClick={() => void persistSection('promo_posts', { items: promoPosts }, 'Promo posts')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-md bg-[#06184B] text-white text-xs font-semibold cursor-pointer disabled:opacity-60"
            >
              <Save className="w-3.5 h-3.5" /> {saving ? 'Saving…' : 'Save edits'}
            </button>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
            {promoPosts.map((post, idx) => (
              <article key={post.id} className="bg-white border border-[#DCE1EC] rounded-lg p-5 space-y-3 text-xs">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="text-[11px] font-semibold text-[#8A5E00] capitalize">{post.category}</p>
                    <h3 className="font-display text-lg font-semibold text-[#06184B]">{post.title}</h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      void navigator.clipboard.writeText(`${post.captionEn}\n\n${post.hashtags}`);
                      flash(`Copied "${post.title}"`);
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-[#DCE1EC] hover:bg-[#EEF2F9] cursor-pointer shrink-0"
                  >
                    <Copy className="w-3 h-3" /> Copy
                  </button>
                </div>
                <textarea
                  rows={3}
                  value={post.captionEn}
                  onChange={(e) => {
                    const copy = [...promoPosts];
                    copy[idx] = { ...post, captionEn: e.target.value };
                    setLocalPromoPosts(copy);
                  }}
                  className="w-full px-2.5 py-2 border border-[#DCE1EC] rounded"
                  aria-label="English caption"
                />
                <textarea
                  rows={2}
                  value={post.captionSw}
                  onChange={(e) => {
                    const copy = [...promoPosts];
                    copy[idx] = { ...post, captionSw: e.target.value };
                    setLocalPromoPosts(copy);
                  }}
                  className="w-full px-2.5 py-2 border border-[#DCE1EC] rounded bg-[#F8F9FC]"
                  aria-label="Swahili caption"
                />
                <p className="text-[#06184B] font-medium">{post.hashtags}</p>
                <p className="text-[#4D5975]">
                  <strong>Graphic brief:</strong> {post.graphicBrief}
                </p>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
