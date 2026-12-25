import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
  type User,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  writeBatch,
} from 'firebase/firestore';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  ArrowLeft,
  Bell,
  Building2,
  Calendar as CalendarIcon,
  CalendarCheck,
  ChevronLeft,
  ChevronRight,
  Database,
  FileText,
  Inbox,
  LayoutDashboard,
  Lock,
  LogOut,
  Map as MapIcon,
  MessageSquare,
  Package,
  Pencil,
  Plane,
  Plus,
  Search,
  Settings,
  Trash2,
  Users,
} from 'lucide-react';
import { BrandMark } from './BrandMark';
import { DestinationFormModal, PackageFormModal } from './AdminCatalogForms';
import { AnimatedCounter, LUXE_EASE } from './MotionPrimitives';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  makeSafeDocId,
  OperationType,
} from '../lib/firebase';
import { TRANSLATIONS } from '../lib/i18n';
import { DEMO_DESTINATIONS, DEMO_PACKAGES } from '../lib/seedData';
import {
  formatDzd,
  LIMITS,
  sanitizeString,
  type BookingRequest,
  type BookingStatus,
  type CustomerMessage,
  type DataMode,
  type Destination,
  type FlightRequest,
  type HotelRequest,
  type Language,
  type MessageStatus,
  type RequestStatus,
  type SiteSettings,
  type TravelPackage,
} from '../lib/types';

type AdminTab =
  | 'overview'
  | 'calendar'
  | 'bookings'
  | 'customers'
  | 'destinations'
  | 'packages'
  | 'flights'
  | 'hotels'
  | 'messages'
  | 'content'
  | 'settings';

const BOOTSTRAPPED_ADMIN_EMAIL = 'adeemdm1702@gmail.com';
const CHART_COLORS = ['#F58220', '#D9AD70', '#38BDF8', '#10B981'];

interface AdminDashboardProps {
  lang: Language;
  settings: SiteSettings;
  onExit: () => void;
  onRefreshPublicData: () => Promise<void>;
}

export function AdminDashboard({
  lang,
  settings,
  onExit,
  onRefreshPublicData,
}: AdminDashboardProps) {
  const t = TRANSLATIONS[lang];

  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [checkingRole, setCheckingRole] = useState(false);
  const [authError, setAuthError] = useState('');

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [dataScope, setDataScope] = useState<'all' | DataMode>('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [notifOpen, setNotifOpen] = useState(false);
  const [loadingData, setLoadingData] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [statusNotice, setStatusNotice] = useState('');

  // Calendar state
  const [calMonth, setCalMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });
  const [selectedDayKey, setSelectedDayKey] = useState('');

  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [packages, setPackages] = useState<TravelPackage[]>([]);
  const [bookings, setBookings] = useState<BookingRequest[]>([]);
  const [flights, setFlights] = useState<FlightRequest[]>([]);
  const [hotels, setHotels] = useState<HotelRequest[]>([]);
  const [messages, setMessages] = useState<CustomerMessage[]>([]);

  const [editingDest, setEditingDest] = useState<Destination | null | undefined>(undefined);
  const [editingPkg, setEditingPkg] = useState<TravelPackage | null | undefined>(undefined);
  const [draftSettings, setDraftSettings] = useState<SiteSettings>(settings);

  useEffect(() => setDraftSettings(settings), [settings]);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);
      setAuthError('');
      if (!nextUser || !nextUser.emailVerified) {
        setIsAdmin(false);
        return;
      }
      if (nextUser.email === BOOTSTRAPPED_ADMIN_EMAIL) {
        setIsAdmin(true);
        return;
      }
      setCheckingRole(true);
      try {
        const snap = await getDoc(doc(db, 'admins', nextUser.uid));
        setIsAdmin(snap.exists());
      } catch {
        setIsAdmin(false);
      } finally {
        setCheckingRole(false);
      }
    });
    return unsub;
  }, []);

  const flashNotice = (msg: string) => {
    setStatusNotice(msg);
    setTimeout(() => setStatusNotice(''), 3500);
  };

  const loadAllAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoadingData(true);
    try {
      const [destSnap, pkgSnap, bkSnap, fltSnap, htlSnap, msgSnap] = await Promise.all([
        getDocs(query(collection(db, 'destinations'), orderBy('sortOrder'), limit(50))),
        getDocs(query(collection(db, 'packages'), limit(50))),
        getDocs(query(collection(db, 'bookings'), orderBy('createdAt', 'desc'), limit(100))),
        getDocs(query(collection(db, 'flightRequests'), orderBy('createdAt', 'desc'), limit(100))),
        getDocs(query(collection(db, 'hotelRequests'), orderBy('createdAt', 'desc'), limit(100))),
        getDocs(query(collection(db, 'messages'), orderBy('createdAt', 'desc'), limit(100))),
      ]);

      setDestinations(destSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<Destination, 'id'>) })));
      setPackages(pkgSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TravelPackage, 'id'>) })));
      setBookings(bkSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<BookingRequest, 'id'>) })));
      setFlights(fltSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<FlightRequest, 'id'>) })));
      setHotels(htlSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<HotelRequest, 'id'>) })));
      setMessages(msgSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<CustomerMessage, 'id'>) })));
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'admin_dashboard_load');
    } finally {
      setLoadingData(false);
    }
  }, [isAdmin]);

  useEffect(() => {
    if (isAdmin) void loadAllAdminData();
  }, [isAdmin, loadAllAdminData]);

  const handleGoogleSignIn = async () => {
    setAuthError('');
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Sign-in failed.');
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setIsAdmin(false);
  };

  const scopeMatches = (mode: DataMode) => dataScope === 'all' || mode === dataScope;
  const searchMatches = (...vals: string[]) => {
    if (!searchTerm.trim()) return true;
    const q = searchTerm.toLowerCase();
    return vals.some((v) => v.toLowerCase().includes(q));
  };

  const filteredDestinations = useMemo(
    () => destinations.filter((d) => scopeMatches(d.dataMode) && searchMatches(d.nameEn, d.countryEn, d.nameFr)),
    [destinations, dataScope, searchTerm],
  );
  const filteredPackages = useMemo(
    () => packages.filter((p) => scopeMatches(p.dataMode) && searchMatches(p.titleEn, p.destinationName)),
    [packages, dataScope, searchTerm],
  );
  const filteredBookings = useMemo(
    () => bookings.filter((b) => scopeMatches(b.dataMode) && searchMatches(b.referenceCode, b.fullName, b.destination, b.phone)),
    [bookings, dataScope, searchTerm],
  );
  const filteredFlights = useMemo(
    () => flights.filter((f) => scopeMatches(f.dataMode) && searchMatches(f.referenceCode, f.fullName, f.origin, f.destination)),
    [flights, dataScope, searchTerm],
  );
  const filteredHotels = useMemo(
    () => hotels.filter((h) => scopeMatches(h.dataMode) && searchMatches(h.referenceCode, h.fullName, h.city)),
    [hotels, dataScope, searchTerm],
  );
  const filteredMessages = useMemo(
    () => messages.filter((m) => scopeMatches(m.dataMode) && searchMatches(m.fullName, m.subject, m.phone)),
    [messages, dataScope, searchTerm],
  );

  // Derived unique customers
  const customers = useMemo(() => {
    const map = new Map<string, { name: string; phone: string; email: string; count: number; latestMode: DataMode }>();
    const push = (name: string, phone: string, email: string, mode: DataMode) => {
      const key = phone.replace(/\s+/g, '') || email || name;
      const existing = map.get(key);
      if (existing) {
        existing.count += 1;
        if (!existing.email && email) existing.email = email;
      } else {
        map.set(key, { name, phone, email, count: 1, latestMode: mode });
      }
    };
    filteredBookings.forEach((b) => push(b.fullName, b.phone, b.email, b.dataMode));
    filteredFlights.forEach((f) => push(f.fullName, f.phone, f.email, f.dataMode));
    filteredHotels.forEach((h) => push(h.fullName, h.phone, h.email, h.dataMode));
    filteredMessages.forEach((m) => push(m.fullName, m.phone, m.email, m.dataMode));
    return Array.from(map.values()).filter((c) => searchMatches(c.name, c.phone, c.email));
  }, [filteredBookings, filteredFlights, filteredHotels, filteredMessages, searchTerm]);

  // Analytics derived strictly from real Firestore records
  const totalEstimatedPipelineDzd = useMemo(() => {
    const destPriceMap = new Map<string, number>();
    (destinations.length ? destinations : DEMO_DESTINATIONS).forEach((d) =>
      destPriceMap.set(d.nameEn.toLowerCase(), d.priceDzd),
    );
    return filteredBookings.reduce((sum, b) => {
      const unit = destPriceMap.get(b.destination.toLowerCase()) ?? 120000;
      return sum + unit * b.travelers;
    }, 0);
  }, [filteredBookings, destinations]);

  const statusChartData = useMemo(() => {
    const counts = { pending: 0, contacted: 0, confirmed: 0, cancelled: 0 };
    filteredBookings.forEach((b) => {
      counts[b.status] += 1;
    });
    return [
      { name: 'Pending', value: counts.pending },
      { name: 'Contacted', value: counts.contacted },
      { name: 'Confirmed', value: counts.confirmed },
      { name: 'Cancelled', value: counts.cancelled },
    ].filter((x) => x.value > 0);
  }, [filteredBookings]);

  const destinationBarData = useMemo(() => {
    const map = new Map<string, number>();
    filteredBookings.forEach((b) => {
      const short = b.destination.split('&')[0].trim().slice(0, 14);
      map.set(short, (map.get(short) ?? 0) + 1);
    });
    filteredFlights.forEach((f) => {
      const short = f.destination.split('(')[0].trim().slice(0, 14);
      map.set(short, (map.get(short) ?? 0) + 1);
    });
    return Array.from(map.entries())
      .map(([name, requests]) => ({ name, requests }))
      .sort((a, b) => b.requests - a.requests)
      .slice(0, 6);
  }, [filteredBookings, filteredFlights]);

  const timelineAreaData = useMemo(() => {
    const bucket = new Map<string, { day: string; bookings: number; inquiries: number }>();
    const pushDay = (iso: string | undefined, kind: 'bookings' | 'inquiries') => {
      const key = iso && iso.length >= 10 ? iso.slice(5, 10) : 'Undated';
      const entry = bucket.get(key) ?? { day: key, bookings: 0, inquiries: 0 };
      entry[kind] += 1;
      bucket.set(key, entry);
    };
    filteredBookings.forEach((b) => pushDay(b.departureDate, 'bookings'));
    filteredFlights.forEach((f) => pushDay(f.departureDate, 'inquiries'));
    filteredHotels.forEach((h) => pushDay(h.checkIn, 'inquiries'));
    return Array.from(bucket.values()).sort((a, b) => a.day.localeCompare(b.day)).slice(0, 10);
  }, [filteredBookings, filteredFlights, filteredHotels]);

  // Notifications derived from live pending queues
  const notifications = useMemo(() => {
    const items: { id: string; tab: AdminTab; title: string; meta: string; kind: string }[] = [];
    filteredBookings.filter((b) => b.status === 'pending').slice(0, 3).forEach((b) =>
      items.push({ id: b.id, tab: 'bookings', title: `Booking · ${b.fullName}`, meta: `${b.destination} (${b.referenceCode})`, kind: 'Booking' }),
    );
    filteredFlights.filter((f) => f.status === 'pending').slice(0, 3).forEach((f) =>
      items.push({ id: f.id, tab: 'flights', title: `Flight · ${f.origin} → ${f.destination}`, meta: `${f.fullName} (${f.referenceCode})`, kind: 'Flight' }),
    );
    filteredHotels.filter((h) => h.status === 'pending').slice(0, 3).forEach((h) =>
      items.push({ id: h.id, tab: 'hotels', title: `Hotel · ${h.city}`, meta: `${h.fullName} (${h.referenceCode})`, kind: 'Hotel' }),
    );
    filteredMessages.filter((m) => m.status === 'new').slice(0, 3).forEach((m) =>
      items.push({ id: m.id, tab: 'messages', title: `Message · ${m.subject}`, meta: m.fullName, kind: 'Inbox' }),
    );
    return items;
  }, [filteredBookings, filteredFlights, filteredHotels, filteredMessages]);

  // Calendar events mapped by YYYY-MM-DD
  const calendarEvents = useMemo(() => {
    const map = new Map<string, { id: string; label: string; type: 'booking' | 'flight' | 'hotel'; tab: AdminTab }[]>();
    const add = (dateStr: string, item: { id: string; label: string; type: 'booking' | 'flight' | 'hotel'; tab: AdminTab }) => {
      if (!dateStr || dateStr.length < 10) return;
      const key = dateStr.slice(0, 10);
      const list = map.get(key) ?? [];
      list.push(item);
      map.set(key, list);
    };
    filteredBookings.forEach((b) => add(b.departureDate, { id: b.id, label: `${b.fullName} · ${b.destination}`, type: 'booking', tab: 'bookings' }));
    filteredFlights.forEach((f) => add(f.departureDate, { id: f.id, label: `Flight · ${f.origin}→${f.destination}`, type: 'flight', tab: 'flights' }));
    filteredHotels.forEach((h) => add(h.checkIn, { id: h.id, label: `Hotel · ${h.city}`, type: 'hotel', tab: 'hotels' }));
    return map;
  }, [filteredBookings, filteredFlights, filteredHotels]);

  const calendarDays = useMemo(() => {
    const year = calMonth.getFullYear();
    const month = calMonth.getMonth();
    const firstWeekday = new Date(year, month, 1).getDay();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const cells: { key: string; day: number | null }[] = [];
    for (let i = 0; i < firstWeekday; i += 1) cells.push({ key: `pad-${i}`, day: null });
    for (let d = 1; d <= daysInMonth; d += 1) {
      const key = `${year}-${String(month + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
      cells.push({ key, day: d });
    }
    return cells;
  }, [calMonth]);

  // CRUD handlers (unchanged Firestore contracts)
  const handleSeedDemoCatalog = async () => {
    if (!isAdmin) return;
    setSeeding(true);
    try {
      const batch = writeBatch(db);
      for (const dest of DEMO_DESTINATIONS) {
        const { id, ...rest } = dest;
        batch.set(doc(db, 'destinations', id), { ...rest, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
      }
      for (const pkg of DEMO_PACKAGES) {
        const { id, ...rest } = pkg;
        batch.set(doc(db, 'packages', id), { ...rest, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
      }
      await batch.commit();
      await loadAllAdminData();
      await onRefreshPublicData();
      flashNotice('Demo catalog (6 destinations, 4 packages) loaded into Firestore.');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'seed_demo_catalog');
    } finally {
      setSeeding(false);
    }
  };

  const saveDestination = async (data: Omit<Destination, 'id' | 'createdAt' | 'updatedAt'>, existingId?: string) => {
    const id = existingId || makeSafeDocId('dest');
    try {
      if (existingId) {
        await updateDoc(doc(db, 'destinations', id), { ...data, updatedAt: serverTimestamp() });
      } else {
        await setDoc(doc(db, 'destinations', id), { ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
      }
      setEditingDest(undefined);
      await loadAllAdminData();
      await onRefreshPublicData();
      flashNotice(existingId ? 'Destination updated.' : 'Destination created.');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `destinations/${id}`);
    }
  };

  const removeDestination = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'destinations', id));
      setDestinations((p) => p.filter((d) => d.id !== id));
      await onRefreshPublicData();
      flashNotice('Destination deleted.');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `destinations/${id}`);
    }
  };

  const savePackage = async (data: Omit<TravelPackage, 'id' | 'createdAt' | 'updatedAt'>, existingId?: string) => {
    const id = existingId || makeSafeDocId('pkg');
    try {
      if (existingId) {
        await updateDoc(doc(db, 'packages', id), { ...data, updatedAt: serverTimestamp() });
      } else {
        await setDoc(doc(db, 'packages', id), { ...data, createdAt: serverTimestamp(), updatedAt: serverTimestamp() });
      }
      setEditingPkg(undefined);
      await loadAllAdminData();
      await onRefreshPublicData();
      flashNotice(existingId ? 'Package updated.' : 'Package created.');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, `packages/${id}`);
    }
  };

  const removePackage = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'packages', id));
      setPackages((p) => p.filter((x) => x.id !== id));
      await onRefreshPublicData();
      flashNotice('Package deleted.');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `packages/${id}`);
    }
  };

  const updateBookingStatus = async (id: string, status: BookingStatus) => {
    try {
      await updateDoc(doc(db, 'bookings', id), { status, updatedAt: serverTimestamp() });
      setBookings((p) => p.map((b) => (b.id === id ? { ...b, status } : b)));
      flashNotice('Booking status updated.');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `bookings/${id}`);
    }
  };

  const updateFlightStatus = async (id: string, status: RequestStatus) => {
    try {
      await updateDoc(doc(db, 'flightRequests', id), { status, updatedAt: serverTimestamp() });
      setFlights((p) => p.map((f) => (f.id === id ? { ...f, status } : f)));
      flashNotice('Flight request updated.');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `flightRequests/${id}`);
    }
  };

  const updateHotelStatus = async (id: string, status: RequestStatus) => {
    try {
      await updateDoc(doc(db, 'hotelRequests', id), { status, updatedAt: serverTimestamp() });
      setHotels((p) => p.map((h) => (h.id === id ? { ...h, status } : h)));
      flashNotice('Hotel request updated.');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `hotelRequests/${id}`);
    }
  };

  const updateMessageStatus = async (id: string, status: MessageStatus) => {
    try {
      await updateDoc(doc(db, 'messages', id), { status, updatedAt: serverTimestamp() });
      setMessages((p) => p.map((m) => (m.id === id ? { ...m, status } : m)));
      flashNotice('Message status updated.');
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `messages/${id}`);
    }
  };

  const deleteRecord = async (col: string, id: string, onLocalRemove: () => void) => {
    try {
      await deleteDoc(doc(db, col, id));
      onLocalRemove();
      flashNotice('Record deleted.');
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `${col}/${id}`);
    }
  };

  const saveSettings = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await setDoc(doc(db, 'siteSettings', 'public_config'), {
        heroHeadlineEn: sanitizeString(draftSettings.heroHeadlineEn, 120),
        heroHeadlineFr: sanitizeString(draftSettings.heroHeadlineFr, 120),
        heroHeadlineAr: sanitizeString(draftSettings.heroHeadlineAr, 120),
        heroSubtitleEn: sanitizeString(draftSettings.heroSubtitleEn, 300),
        heroSubtitleFr: sanitizeString(draftSettings.heroSubtitleFr, 300),
        heroSubtitleAr: sanitizeString(draftSettings.heroSubtitleAr, 300),
        announcementEn: sanitizeString(draftSettings.announcementEn, LIMITS.ANNOUNCEMENT_MAX),
        announcementFr: sanitizeString(draftSettings.announcementFr, LIMITS.ANNOUNCEMENT_MAX),
        announcementAr: sanitizeString(draftSettings.announcementAr, LIMITS.ANNOUNCEMENT_MAX),
        primaryPhone: sanitizeString(draftSettings.primaryPhone, LIMITS.PHONE_MAX),
        secondaryPhone: sanitizeString(draftSettings.secondaryPhone, LIMITS.PHONE_MAX),
        whatsappPrimary: sanitizeString(draftSettings.whatsappPrimary, 20),
        whatsappSecondary: sanitizeString(draftSettings.whatsappSecondary, 20),
        demoModeActive: Boolean(draftSettings.demoModeActive),
        defaultInquiryMode: draftSettings.defaultInquiryMode,
        updatedAt: serverTimestamp(),
      });
      await onRefreshPublicData();
      flashNotice('Website content and settings saved.');
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'siteSettings/public_config');
    }
  };

  // Auth Gates
  if (!authReady || checkingRole) {
    return (
      <div className="min-h-screen bg-[#051226] text-white flex items-center justify-center">
        <div className="space-y-3 text-center">
          <div className="w-8 h-8 border-2 border-[#D9AD70]/30 border-t-[#F58220] rounded-full animate-spin mx-auto" />
          <p className="text-xs text-white/60 font-mono">VERIFYING ACCESS</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-[#051226] text-white flex items-center justify-center px-6 relative overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_30%,rgba(18,59,112,0.5),transparent_65%)]" />
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.55, ease: LUXE_EASE }}
          className="relative max-w-md w-full glass-dark p-9 text-center space-y-6"
        >
          <div className="flex justify-center"><BrandMark size="lg" showWordmark={false} /></div>
          <div>
            <p className="text-[11px] font-mono text-[#D9AD70] tracking-widest mb-2 flex items-center justify-center gap-1.5">
              <Lock className="w-3.5 h-3.5 text-[#F58220]" />
              {t.admin.signInTitle}
            </p>
            <h1 className="font-display-auto text-3xl font-semibold">{t.admin.title}</h1>
            <p className="text-sm text-white/70 mt-3 leading-relaxed">{t.admin.signInDesc}</p>
          </div>
          {authError && <p className="text-xs text-red-200 bg-red-950/60 border border-red-400/35 p-3">{authError}</p>}
          <div className="space-y-3 pt-2">
            <button type="button" onClick={handleGoogleSignIn} className="w-full py-3.5 bg-[#F58220] text-white text-sm font-semibold hover:bg-[#ff9134] transition-colors cursor-pointer">
              {t.admin.signInBtn}
            </button>
            <button type="button" onClick={onExit} className="w-full py-2.5 border border-white/15 text-white/80 text-sm hover:border-[#D9AD70]/60 transition-colors cursor-pointer">
              {t.admin.backToSite}
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#051226] text-white flex items-center justify-center px-6">
        <div className="max-w-md w-full glass-dark p-8 text-center space-y-5">
          <Lock className="w-10 h-10 text-[#F58220] mx-auto" />
          <h1 className="text-2xl font-semibold">{t.admin.deniedTitle}</h1>
          <p className="text-sm text-white/75">{t.admin.deniedDesc}</p>
          <p className="text-xs font-mono text-white/50">{user.email}</p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button type="button" onClick={handleSignOut} className="px-5 py-2.5 bg-[#F58220] text-white text-sm font-semibold cursor-pointer">{t.admin.signOut}</button>
            <button type="button" onClick={onExit} className="px-5 py-2.5 border border-white/20 text-white text-sm cursor-pointer">{t.admin.backToSite}</button>
          </div>
        </div>
      </div>
    );
  }

  const navGroups: { label: string; items: { id: AdminTab; label: string; icon: typeof LayoutDashboard; count?: number }[] }[] = [
    {
      label: 'Operations',
      items: [
        { id: 'overview', label: t.admin.tabs.overview, icon: LayoutDashboard },
        { id: 'calendar', label: 'Calendar', icon: CalendarIcon },
        { id: 'bookings', label: t.admin.tabs.bookings, icon: CalendarCheck, count: filteredBookings.length },
        { id: 'flights', label: t.admin.tabs.flights, icon: Plane, count: filteredFlights.length },
        { id: 'hotels', label: t.admin.tabs.hotels, icon: Building2, count: filteredHotels.length },
        { id: 'messages', label: t.admin.tabs.messages, icon: MessageSquare, count: filteredMessages.length },
      ],
    },
    {
      label: 'Catalog & CRM',
      items: [
        { id: 'customers', label: t.admin.tabs.customers, icon: Users, count: customers.length },
        { id: 'destinations', label: t.admin.tabs.destinations, icon: MapIcon, count: filteredDestinations.length },
        { id: 'packages', label: t.admin.tabs.packages, icon: Package, count: filteredPackages.length },
      ],
    },
    {
      label: 'System',
      items: [
        { id: 'content', label: t.admin.tabs.content, icon: FileText },
        { id: 'settings', label: t.admin.tabs.settings, icon: Settings },
      ],
    },
  ];

  const statusPill = (status: string) => {
    if (status === 'confirmed' || status === 'replied') return 'text-emerald-300 border-emerald-500/35 bg-emerald-500/10';
    if (status === 'contacted' || status === 'quoted' || status === 'read') return 'text-sky-300 border-sky-500/35 bg-sky-500/10';
    if (status === 'cancelled') return 'text-rose-300 border-rose-500/35 bg-rose-500/10';
    return 'text-[#D9AD70] border-[#D9AD70]/35 bg-[#D9AD70]/10';
  };

  const EmptyState = ({ title, subtitle, action }: { title: string; subtitle: string; action?: React.ReactNode }) => (
    <div className="py-16 px-6 text-center border border-dashed border-white/10 bg-[#051226]/50 space-y-3">
      <Inbox className="w-9 h-9 text-[#D9AD70]/60 mx-auto" />
      <h3 className="text-sm font-semibold text-white">{title}</h3>
      <p className="text-xs text-white/55 max-w-sm mx-auto">{subtitle}</p>
      {action && <div className="pt-2">{action}</div>}
    </div>
  );

  const LoadingSkeleton = () => (
    <div className="space-y-3 py-4">
      {[1, 2, 3, 4].map((n) => (
        <div key={n} className="h-11 bg-white/[0.04] animate-pulse border border-white/[0.05]" />
      ))}
    </div>
  );

  const activeLabel = navGroups.flatMap((g) => g.items).find((i) => i.id === activeTab)?.label ?? 'Overview';

  return (
    <div className="min-h-screen bg-[#051226] text-white flex flex-col lg:flex-row">
      {/* Dark Enterprise Sidebar */}
      <aside className="lg:w-64 bg-[#071B38] border-e border-white/[0.08] flex flex-col shrink-0">
        <div className="h-16 px-5 border-b border-white/[0.08] flex items-center justify-between">
          <BrandMark size="sm" lightText label="TRONI OS" />
          <button
            type="button"
            onClick={onExit}
            title={t.admin.backToSite}
            className="text-white/55 hover:text-[#D9AD70] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 p-3 space-y-6 overflow-x-auto lg:overflow-y-auto luxe-scrollbar flex lg:flex-col gap-4 lg:gap-0">
          {navGroups.map((group) => (
            <div key={group.label} className="space-y-1 shrink-0">
              <p className="hidden lg:block px-3 text-[10px] font-mono uppercase tracking-[0.14em] text-white/35 mb-2">
                {group.label}
              </p>
              <div className="flex lg:flex-col gap-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = activeTab === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setActiveTab(item.id)}
                      className={`relative flex items-center justify-between gap-2.5 px-3 py-2 text-[13px] font-medium transition-colors whitespace-nowrap cursor-pointer ${
                        active ? 'text-white' : 'text-white/60 hover:text-white'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="adminSidebarActive"
                          transition={{ type: 'spring', stiffness: 400, damping: 34 }}
                          className="absolute inset-0 bg-[#123B70]/85 border border-[#D9AD70]/25"
                        />
                      )}
                      <span className="relative z-10 inline-flex items-center gap-2.5">
                        <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-[#F58220]' : 'text-[#D9AD70]/70'}`} />
                        <span>{item.label}</span>
                      </span>
                      {typeof item.count === 'number' && (
                        <span className="relative z-10 font-mono text-[11px] text-white/50 tabular-nums">
                          {item.count}
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="p-4 border-t border-white/[0.08] space-y-3 text-xs">
          <p className="text-white/50 truncate font-mono text-[11px]">{user.email}</p>
          <button
            type="button"
            onClick={handleSignOut}
            className="w-full inline-flex items-center justify-center gap-2 py-2 border border-white/15 text-white/80 hover:border-[#F58220] hover:text-white transition-colors cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            {t.admin.signOut}
          </button>
        </div>
      </aside>

      {/* Main Enterprise Canvas */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* Top Header */}
        <header className="h-auto lg:h-16 bg-[#071B38]/80 backdrop-blur-md border-b border-white/[0.08] px-5 sm:px-7 py-3 lg:py-0 flex flex-wrap items-center justify-between gap-4 relative z-30">
          <div className="flex items-center gap-2 text-xs text-white/50">
            <span className="font-mono text-[#D9AD70]">TRONI</span>
            <span>/</span>
            <span className="text-white font-semibold text-sm">{activeLabel}</span>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-white/40 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search records..."
                className="h-9 ps-9 pe-3 bg-[#051226] border border-white/15 text-xs text-white placeholder:text-white/35 focus:outline-none focus:border-[#F58220] w-44 sm:w-56"
              />
            </div>

            {/* Scope Toggle */}
            <div className="inline-flex bg-[#051226] border border-white/10 p-0.5 gap-0.5" role="group" aria-label={t.admin.modeFilter}>
              {(['all', 'demo', 'production'] as const).map((scope) => (
                <button
                  key={scope}
                  type="button"
                  onClick={() => setDataScope(scope)}
                  className={`px-3 py-1.5 text-[11px] font-semibold transition-colors whitespace-nowrap cursor-pointer ${
                    dataScope === scope ? 'bg-[#D9AD70] text-[#051226]' : 'text-white/60 hover:text-white'
                  }`}
                >
                  {scope === 'all' ? t.admin.allData : scope === 'demo' ? t.admin.demoData : t.admin.prodData}
                </button>
              ))}
            </div>

            {/* Notification Center */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((v) => !v)}
                aria-label="Notification center"
                className="relative w-9 h-9 bg-[#051226] border border-white/15 flex items-center justify-center text-white/80 hover:border-[#D9AD70] transition-colors cursor-pointer"
              >
                <Bell className="w-4 h-4" />
                {notifications.length > 0 && (
                  <span className="absolute -top-1.5 -end-1.5 min-w-[18px] h-[18px] px-1 bg-[#F58220] text-white text-[10px] font-mono font-semibold flex items-center justify-center tabular-nums">
                    {notifications.length}
                  </span>
                )}
              </button>

              <AnimatePresence>
                {notifOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 8 }}
                    transition={{ duration: 0.18 }}
                    className="absolute end-0 top-11 w-80 bg-[#071B38] border border-[#D9AD70]/35 shadow-2xl z-40"
                  >
                    <div className="px-4 py-3 border-b border-white/10 flex items-center justify-between text-xs">
                      <span className="font-semibold text-white">Pending Alerts</span>
                      <span className="font-mono text-[#D9AD70] tabular-nums">{notifications.length}</span>
                    </div>
                    <div className="max-h-72 overflow-y-auto luxe-scrollbar divide-y divide-white/[0.06]">
                      {notifications.length === 0 ? (
                        <p className="p-5 text-xs text-white/50 text-center">All queues are caught up.</p>
                      ) : (
                        notifications.map((n) => (
                          <button
                            key={n.id}
                            type="button"
                            onClick={() => {
                              setActiveTab(n.tab);
                              setNotifOpen(false);
                            }}
                            className="w-full px-4 py-3 text-start hover:bg-[#123B70]/50 transition-colors cursor-pointer"
                          >
                            <p className="text-[10px] font-mono text-[#F58220]">{n.kind}</p>
                            <p className="text-xs font-medium text-white truncate">{n.title}</p>
                            <p className="text-[11px] text-white/50 truncate">{n.meta}</p>
                          </button>
                        ))
                      )}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>

            <button
              type="button"
              onClick={onExit}
              className="px-3.5 py-2 border border-white/15 text-xs font-semibold text-white/85 hover:border-[#D9AD70] hover:text-white whitespace-nowrap cursor-pointer"
            >
              {t.admin.backToSite}
            </button>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-7 space-y-6 overflow-x-auto luxe-scrollbar">
          {statusNotice && (
            <div className="bg-emerald-500/10 border border-emerald-500/35 text-emerald-200 px-4 py-2.5 text-xs font-medium">
              {statusNotice}
            </div>
          )}

          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.24, ease: LUXE_EASE }}
              className="space-y-6"
            >
              {/* OVERVIEW WITH ANALYTICS CHARTS */}
              {activeTab === 'overview' && (
                <>
                  <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
                    <div className="bg-[#071B38] border border-white/[0.08] p-5">
                      <p className="text-xs text-white/55">Bookings</p>
                      <p className="text-3xl font-semibold text-white mt-2">
                        <AnimatedCounter value={filteredBookings.length} />
                      </p>
                      <p className="text-[11px] font-mono text-[#D9AD70] mt-2 tabular-nums">
                        {filteredBookings.filter((b) => b.status === 'pending').length} pending review
                      </p>
                    </div>
                    <div className="bg-[#071B38] border border-white/[0.08] p-5">
                      <p className="text-xs text-white/55">Est. Pipeline (DZD)</p>
                      <p className="text-2xl sm:text-3xl font-semibold text-white mt-2">
                        <AnimatedCounter value={Math.round(totalEstimatedPipelineDzd / 1000)} suffix="k" />
                      </p>
                      <p className="text-[11px] font-mono text-white/45 mt-2">
                        {dataScope === 'demo' ? 'Demo estimates' : 'Based on catalog rates'}
                      </p>
                    </div>
                    <div className="bg-[#071B38] border border-white/[0.08] p-5">
                      <p className="text-xs text-white/55">Flights & Hotels</p>
                      <p className="text-3xl font-semibold text-white mt-2">
                        <AnimatedCounter value={filteredFlights.length + filteredHotels.length} />
                      </p>
                      <p className="text-[11px] font-mono text-[#F58220] mt-2 tabular-nums">
                        {filteredFlights.length} air · {filteredHotels.length} stay
                      </p>
                    </div>
                    <div className="bg-[#071B38] border border-white/[0.08] p-5">
                      <p className="text-xs text-white/55">Inbox Messages</p>
                      <p className="text-3xl font-semibold text-white mt-2">
                        <AnimatedCounter value={filteredMessages.length} />
                      </p>
                      <p className="text-[11px] font-mono text-emerald-400 mt-2 tabular-nums">
                        {filteredMessages.filter((m) => m.status === 'new').length} unread
                      </p>
                    </div>
                  </div>

                  {/* Interactive Recharts Row */}
                  <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                    <div className="xl:col-span-7 bg-[#071B38] border border-white/[0.08] p-5">
                      <div className="flex items-center justify-between mb-4">
                        <div>
                          <h2 className="text-sm font-semibold text-white">Departure & Request Volume</h2>
                          <p className="text-[11px] text-white/45">Grouped by scheduled departure / check-in date</p>
                        </div>
                      </div>
                      {timelineAreaData.length === 0 ? (
                        <EmptyState title="No dated activity yet" subtitle="Submit a demo booking, flight, or hotel request from the website to populate live analytics." />
                      ) : (
                        <div className="h-64 w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={timelineAreaData}>
                              <defs>
                                <linearGradient id="gradBk" x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="5%" stopColor="#F58220" stopOpacity={0.35} />
                                  <stop offset="95%" stopColor="#F58220" stopOpacity={0} />
                                </linearGradient>
                                <linearGradient id="gradInq" x1="0" y1="0" x2="0" y2="1">
                                  <stop offset="5%" stopColor="#D9AD70" stopOpacity={0.3} />
                                  <stop offset="95%" stopColor="#D9AD70" stopOpacity={0} />
                                </linearGradient>
                              </defs>
                              <CartesianGrid stroke="rgba(255,255,255,0.06)" vertical={false} />
                              <XAxis dataKey="day" stroke="rgba(255,255,255,0.4)" fontSize={11} />
                              <YAxis allowDecimals={false} stroke="rgba(255,255,255,0.4)" fontSize={11} />
                              <Tooltip
                                contentStyle={{ backgroundColor: '#051226', border: '1px solid rgba(217,173,112,0.35)', fontSize: 12, color: '#fff' }}
                              />
                              <Area type="monotone" dataKey="bookings" stroke="#F58220" strokeWidth={2} fill="url(#gradBk)" />
                              <Area type="monotone" dataKey="inquiries" stroke="#D9AD70" strokeWidth={2} fill="url(#gradInq)" />
                            </AreaChart>
                          </ResponsiveContainer>
                        </div>
                      )}
                    </div>

                    <div className="xl:col-span-5 bg-[#071B38] border border-white/[0.08] p-5">
                      <h2 className="text-sm font-semibold text-white mb-1">Booking Status Split</h2>
                      <p className="text-[11px] text-white/45 mb-4">Live operational distribution</p>
                      {statusChartData.length === 0 ? (
                        <EmptyState title="No bookings yet" subtitle="Status distribution appears automatically once requests arrive." />
                      ) : (
                        <div className="h-64 w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                              <Pie data={statusChartData} dataKey="value" nameKey="name" innerRadius={58} outerRadius={86} paddingAngle={3}>
                                {statusChartData.map((_, i) => (
                                  <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                                ))}
                              </Pie>
                              <Tooltip contentStyle={{ backgroundColor: '#051226', border: '1px solid rgba(217,173,112,0.35)', fontSize: 12, color: '#fff' }} />
                            </PieChart>
                          </ResponsiveContainer>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Second Row: Destination Bar + Recent Activity + Seed Action */}
                  <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                    <div className="xl:col-span-5 bg-[#071B38] border border-white/[0.08] p-5">
                      <h2 className="text-sm font-semibold text-white mb-1">Top Requested Destinations</h2>
                      <p className="text-[11px] text-white/45 mb-4">Combined bookings and air ticket demand</p>
                      {destinationBarData.length === 0 ? (
                        <EmptyState title="No demand signals" subtitle="Requests will automatically rank destinations here." />
                      ) : (
                        <div className="h-56 w-full">
                          <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={destinationBarData} layout="vertical">
                              <CartesianGrid stroke="rgba(255,255,255,0.06)" horizontal={false} />
                              <XAxis type="number" allowDecimals={false} stroke="rgba(255,255,255,0.4)" fontSize={11} />
                              <YAxis type="category" dataKey="name" width={100} stroke="rgba(255,255,255,0.65)" fontSize={11} />
                              <Tooltip contentStyle={{ backgroundColor: '#051226', border: '1px solid rgba(217,173,112,0.35)', fontSize: 12, color: '#fff' }} />
                              <Bar dataKey="requests" fill="#D9AD70" radius={[0, 2, 2, 0]} />
                            </BarChart>
                          </ResponsiveContainer>
                        </div>
                      )}
                    </div>

                    <div className="xl:col-span-4 bg-[#071B38] border border-white/[0.08] p-5">
                      <div className="flex items-center justify-between mb-4">
                        <h2 className="text-sm font-semibold text-white">Recent Activity</h2>
                        <button type="button" onClick={() => setActiveTab('bookings')} className="text-[11px] font-semibold text-[#D9AD70] hover:text-white cursor-pointer">
                          All →
                        </button>
                      </div>
                      {loadingData ? (
                        <LoadingSkeleton />
                      ) : filteredBookings.length === 0 ? (
                        <p className="text-xs text-white/45 py-8 text-center">No recent bookings in this scope.</p>
                      ) : (
                        <div className="divide-y divide-white/[0.06]">
                          {filteredBookings.slice(0, 5).map((b) => (
                            <div key={b.id} className="py-3 flex items-center justify-between gap-3 text-xs">
                              <div className="min-w-0">
                                <p className="font-medium text-white truncate">{b.fullName}</p>
                                <p className="text-[11px] text-white/50 truncate">{b.destination} · {b.departureDate}</p>
                              </div>
                              <span className={`px-2 py-0.5 border text-[10px] font-mono shrink-0 ${statusPill(b.status)}`}>
                                {b.status}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="xl:col-span-3 bg-[#071B38] border border-[#D9AD70]/25 p-5 flex flex-col justify-between gap-5">
                      <div className="space-y-3">
                        <h2 className="text-sm font-semibold text-white">Catalog Control</h2>
                        <div className="space-y-2 text-xs text-white/70">
                          <div className="flex justify-between"><span>Destinations</span><span className="font-mono tabular-nums text-white">{destinations.length}</span></div>
                          <div className="flex justify-between"><span>Packages</span><span className="font-mono tabular-nums text-white">{packages.length}</span></div>
                          <div className="flex justify-between"><span>Customers</span><span className="font-mono tabular-nums text-white">{customers.length}</span></div>
                        </div>
                      </div>
                      <div className="space-y-2.5">
                        <button
                          type="button"
                          disabled={seeding}
                          onClick={handleSeedDemoCatalog}
                          className="w-full inline-flex items-center justify-center gap-2 py-2.5 bg-[#F58220] text-white text-xs font-semibold hover:bg-[#ff9134] disabled:opacity-60 cursor-pointer"
                        >
                          <Database className="w-3.5 h-3.5" />
                          {seeding ? t.admin.seeding : t.admin.seedBtn}
                        </button>
                        <p className="text-[11px] text-white/45 leading-relaxed">
                          Loads 6 demo destinations + 4 demo packages tagged <span className="font-mono text-[#D9AD70]">demo</span>.
                        </p>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* INTERACTIVE CALENDAR VIEW */}
              {activeTab === 'calendar' && (
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                  <div className="xl:col-span-8 bg-[#071B38] border border-white/[0.08] p-5">
                    <div className="flex items-center justify-between mb-5">
                      <h2 className="text-base font-semibold text-white">
                        {calMonth.toLocaleString('en-US', { month: 'long', year: 'numeric' })}
                      </h2>
                      <div className="flex items-center gap-2">
                        <button type="button" onClick={() => setCalMonth(new Date(calMonth.getFullYear(), calMonth.getMonth() - 1, 1))} className="w-8 h-8 border border-white/15 flex items-center justify-center hover:border-[#D9AD70] cursor-pointer"><ChevronLeft className="w-4 h-4" /></button>
                        <button type="button" onClick={() => setCalMonth(new Date(calMonth.getFullYear(), calMonth.getMonth() + 1, 1))} className="w-8 h-8 border border-white/15 flex items-center justify-center hover:border-[#D9AD70] cursor-pointer"><ChevronRight className="w-4 h-4" /></button>
                      </div>
                    </div>
                    <div className="grid grid-cols-7 gap-px bg-white/[0.08] border border-white/[0.08]">
                      {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((d) => (
                        <div key={d} className="bg-[#051226] py-2 text-center text-[10px] font-mono text-white/45">{d}</div>
                      ))}
                      {calendarDays.map((cell) => {
                        const evs = cell.day ? calendarEvents.get(cell.key) ?? [] : [];
                        const selected = selectedDayKey === cell.key;
                        return (
                          <button
                            key={cell.key}
                            type="button"
                            disabled={!cell.day}
                            onClick={() => cell.day && setSelectedDayKey(cell.key)}
                            className={`min-h-[82px] p-2 text-start flex flex-col justify-between transition-colors ${
                              cell.day ? 'bg-[#071B38] hover:bg-[#123B70]/50 cursor-pointer' : 'bg-[#051226]/50'
                            } ${selected ? 'ring-1 ring-inset ring-[#F58220]' : ''}`}
                          >
                            {cell.day && (
                              <>
                                <span className="text-xs font-mono text-white/75 tabular-nums">{cell.day}</span>
                                {evs.length > 0 && (
                                  <span className="text-[10px] font-mono text-[#F58220] tabular-nums">
                                    {evs.length} event{evs.length > 1 ? 's' : ''}
                                  </span>
                                )}
                              </>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <div className="xl:col-span-4 bg-[#071B38] border border-white/[0.08] p-5">
                    <h3 className="text-sm font-semibold text-white mb-1">
                      {selectedDayKey || 'Select a date'}
                    </h3>
                    <p className="text-[11px] text-white/45 mb-4">Scheduled departures & check-ins</p>
                    {!selectedDayKey || !(calendarEvents.get(selectedDayKey)?.length) ? (
                      <EmptyState title="No events on this day" subtitle="Click any highlighted calendar date to inspect matching bookings, flights, or hotels." />
                    ) : (
                      <div className="space-y-2.5">
                        {calendarEvents.get(selectedDayKey)!.map((ev) => (
                          <button
                            key={ev.id}
                            type="button"
                            onClick={() => setActiveTab(ev.tab)}
                            className="w-full p-3 bg-[#051226] border border-white/10 hover:border-[#D9AD70] text-start transition-colors cursor-pointer"
                          >
                            <p className="text-[10px] font-mono text-[#F58220] uppercase">{ev.type}</p>
                            <p className="text-xs text-white mt-0.5">{ev.label}</p>
                          </button>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* BOOKINGS */}
              {activeTab === 'bookings' && (
                <div className="bg-[#071B38] border border-white/[0.08] p-6">
                  <h2 className="text-base font-semibold text-white mb-4">Booking Management</h2>
                  {loadingData ? <LoadingSkeleton /> : filteredBookings.length === 0 ? (
                    <EmptyState title="No booking requests" subtitle="Requests submitted via the public booking dialog or hero search panel will appear here." />
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs">
                        <thead className="border-b border-white/10 text-white/45 font-mono">
                          <tr>
                            <th className="py-2.5 px-2 text-start">Ref</th>
                            <th className="py-2.5 px-2 text-start">Client</th>
                            <th className="py-2.5 px-2 text-start">Phone</th>
                            <th className="py-2.5 px-2 text-start">Destination</th>
                            <th className="py-2.5 px-2 text-start">Departure</th>
                            <th className="py-2.5 px-2 text-end">Pax</th>
                            <th className="py-2.5 px-2 text-start">Scope</th>
                            <th className="py-2.5 px-2 text-start">Status</th>
                            <th className="py-2.5 px-2 text-end">Delete</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-white/[0.06]">
                          {filteredBookings.map((b) => (
                            <tr key={b.id} className="hover:bg-white/[0.03]">
                              <td className="py-3 px-2 font-mono text-[#D9AD70] tabular-nums">{b.referenceCode}</td>
                              <td className="py-3 px-2 font-medium text-white">{b.fullName}</td>
                              <td className="py-3 px-2 font-mono tabular-nums text-white/75" dir="ltr">{b.phone}</td>
                              <td className="py-3 px-2 text-white/85">{b.destination}</td>
                              <td className="py-3 px-2 font-mono tabular-nums text-white/70">{b.departureDate}</td>
                              <td className="py-3 px-2 text-end tabular-nums">{b.travelers}</td>
                              <td className="py-3 px-2 font-mono text-[11px] text-white/50">{b.dataMode}</td>
                              <td className="py-3 px-2">
                                <select value={b.status} onChange={(e) => updateBookingStatus(b.id, e.target.value as BookingStatus)} className="h-7 px-2 bg-[#051226] border border-white/15 text-xs text-white">
                                  <option value="pending">pending</option>
                                  <option value="contacted">contacted</option>
                                  <option value="confirmed">confirmed</option>
                                  <option value="cancelled">cancelled</option>
                                </select>
                              </td>
                              <td className="py-3 px-2 text-end">
                                <button type="button" onClick={() => deleteRecord('bookings', b.id, () => setBookings((p) => p.filter((x) => x.id !== b.id)))} className="text-rose-400 hover:text-rose-300 cursor-pointer" aria-label="Delete booking"><Trash2 className="w-4 h-4" /></button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              )}

              {/* CUSTOMERS */}
              {activeTab === 'customers' && (
                <div className="bg-[#071B38] border border-white/[0.08] p-6">
                  <h2 className="text-base font-semibold text-white mb-4">Customer Directory</h2>
                  {customers.length === 0 ? (
                    <EmptyState title="No customers yet" subtitle="Unique traveler profiles are automatically aggregated across bookings, flights, hotels, and messages." />
                  ) : (
                    <table className="w-full text-xs">
                      <thead className="border-b border-white/10 text-white/45 font-mono">
                        <tr>
                          <th className="py-2.5 px-2 text-start">Name</th>
                          <th className="py-2.5 px-2 text-start">Phone</th>
                          <th className="py-2.5 px-2 text-start">Email</th>
                          <th className="py-2.5 px-2 text-end">Requests</th>
                          <th className="py-2.5 px-2 text-start">Scope</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.06]">
                        {customers.map((c) => (
                          <tr key={c.phone + c.name} className="hover:bg-white/[0.03]">
                            <td className="py-3 px-2 font-medium text-white">{c.name}</td>
                            <td className="py-3 px-2 font-mono tabular-nums text-white/75" dir="ltr">{c.phone}</td>
                            <td className="py-3 px-2 text-white/65">{c.email || '—'}</td>
                            <td className="py-3 px-2 text-end font-mono tabular-nums text-[#D9AD70]">{c.count}</td>
                            <td className="py-3 px-2 font-mono text-[11px] text-white/50">{c.latestMode}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              )}

              {/* DESTINATIONS */}
              {activeTab === 'destinations' && (
                <div className="bg-[#071B38] border border-white/[0.08] p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                    <h2 className="text-base font-semibold text-white">Destinations Management</h2>
                    <button type="button" onClick={() => setEditingDest(null)} className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#F58220] text-white text-xs font-semibold hover:bg-[#ff9134] cursor-pointer"><Plus className="w-4 h-4" />Add Destination</button>
                  </div>
                  {filteredDestinations.length === 0 ? (
                    <EmptyState
                      title="No destinations in Firestore"
                      subtitle="Load the pre-built demo catalog or add your own custom destination."
                      action={<button type="button" onClick={handleSeedDemoCatalog} className="px-4 py-2 bg-[#D9AD70] text-[#051226] text-xs font-semibold cursor-pointer">{t.admin.seedBtn}</button>}
                    />
                  ) : (
                    <table className="w-full text-xs">
                      <thead className="border-b border-white/10 text-white/45 font-mono">
                        <tr>
                          <th className="py-2.5 px-2 text-start">Name</th>
                          <th className="py-2.5 px-2 text-start">Country</th>
                          <th className="py-2.5 px-2 text-start">Region</th>
                          <th className="py-2.5 px-2 text-end">Price</th>
                          <th className="py-2.5 px-2 text-start">Scope</th>
                          <th className="py-2.5 px-2 text-start">Status</th>
                          <th className="py-2.5 px-2 text-end">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.06]">
                        {filteredDestinations.map((d) => (
                          <tr key={d.id} className="hover:bg-white/[0.03]">
                            <td className="py-3 px-2 font-medium text-white">{d.nameEn}</td>
                            <td className="py-3 px-2 text-white/75">{d.countryEn}</td>
                            <td className="py-3 px-2 text-white/60">{d.region}</td>
                            <td className="py-3 px-2 text-end font-mono tabular-nums text-[#D9AD70]">{formatDzd(d.priceDzd, 'en')}</td>
                            <td className="py-3 px-2 font-mono text-[11px] text-white/50">{d.dataMode}</td>
                            <td className="py-3 px-2">{d.isPublished ? 'Published' : 'Draft'}</td>
                            <td className="py-3 px-2 text-end">
                              <div className="inline-flex items-center gap-3">
                                <button type="button" onClick={() => setEditingDest(d)} className="text-[#D9AD70] hover:text-white cursor-pointer"><Pencil className="w-4 h-4" /></button>
                                <button type="button" onClick={() => removeDestination(d.id)} className="text-rose-400 hover:text-rose-300 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              )}

              {/* PACKAGES */}
              {activeTab === 'packages' && (
                <div className="bg-[#071B38] border border-white/[0.08] p-6">
                  <div className="flex flex-wrap items-center justify-between gap-3 mb-5">
                    <h2 className="text-base font-semibold text-white">Packages & Special Offers</h2>
                    <button type="button" onClick={() => setEditingPkg(null)} className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#F58220] text-white text-xs font-semibold hover:bg-[#ff9134] cursor-pointer"><Plus className="w-4 h-4" />Add Package</button>
                  </div>
                  {filteredPackages.length === 0 ? (
                    <EmptyState
                      title="No packages in Firestore"
                      subtitle="Load the demo catalog or create a new tourism offer."
                      action={<button type="button" onClick={handleSeedDemoCatalog} className="px-4 py-2 bg-[#D9AD70] text-[#051226] text-xs font-semibold cursor-pointer">{t.admin.seedBtn}</button>}
                    />
                  ) : (
                    <table className="w-full text-xs">
                      <thead className="border-b border-white/10 text-white/45 font-mono">
                        <tr>
                          <th className="py-2.5 px-2 text-start">Title</th>
                          <th className="py-2.5 px-2 text-start">Destination</th>
                          <th className="py-2.5 px-2 text-start">Category</th>
                          <th className="py-2.5 px-2 text-end">Price</th>
                          <th className="py-2.5 px-2 text-start">Scope</th>
                          <th className="py-2.5 px-2 text-start">Offer</th>
                          <th className="py-2.5 px-2 text-end">Actions</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.06]">
                        {filteredPackages.map((p) => (
                          <tr key={p.id} className="hover:bg-white/[0.03]">
                            <td className="py-3 px-2 font-medium text-white">{p.titleEn}</td>
                            <td className="py-3 px-2 text-white/75">{p.destinationName}</td>
                            <td className="py-3 px-2 text-white/60">{p.category}</td>
                            <td className="py-3 px-2 text-end font-mono tabular-nums text-[#D9AD70]">{formatDzd(p.priceDzd, 'en')}</td>
                            <td className="py-3 px-2 font-mono text-[11px] text-white/50">{p.dataMode}</td>
                            <td className="py-3 px-2">{p.isSpecialOffer ? 'Special' : 'Standard'}</td>
                            <td className="py-3 px-2 text-end">
                              <div className="inline-flex items-center gap-3">
                                <button type="button" onClick={() => setEditingPkg(p)} className="text-[#D9AD70] hover:text-white cursor-pointer"><Pencil className="w-4 h-4" /></button>
                                <button type="button" onClick={() => removePackage(p.id)} className="text-rose-400 hover:text-rose-300 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              )}

              {/* FLIGHTS */}
              {activeTab === 'flights' && (
                <div className="bg-[#071B38] border border-white/[0.08] p-6">
                  <h2 className="text-base font-semibold text-white mb-4">Flight Ticket Requests</h2>
                  {filteredFlights.length === 0 ? (
                    <EmptyState title="No flight requests" subtitle="Flight quotes requested from the Air Concierge tab will appear here." />
                  ) : (
                    <table className="w-full text-xs">
                      <thead className="border-b border-white/10 text-white/45 font-mono">
                        <tr>
                          <th className="py-2.5 px-2 text-start">Ref</th>
                          <th className="py-2.5 px-2 text-start">Client</th>
                          <th className="py-2.5 px-2 text-start">Route</th>
                          <th className="py-2.5 px-2 text-start">Departure</th>
                          <th className="py-2.5 px-2 text-end">Pax</th>
                          <th className="py-2.5 px-2 text-start">Cabin</th>
                          <th className="py-2.5 px-2 text-start">Status</th>
                          <th className="py-2.5 px-2 text-end">Delete</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.06]">
                        {filteredFlights.map((f) => (
                          <tr key={f.id} className="hover:bg-white/[0.03]">
                            <td className="py-3 px-2 font-mono text-[#D9AD70] tabular-nums">{f.referenceCode}</td>
                            <td className="py-3 px-2 font-medium text-white">{f.fullName} · {f.phone}</td>
                            <td className="py-3 px-2">{f.origin} → {f.destination}</td>
                            <td className="py-3 px-2 font-mono tabular-nums">{f.departureDate}</td>
                            <td className="py-3 px-2 text-end tabular-nums">{f.passengers}</td>
                            <td className="py-3 px-2">{f.cabinClass}</td>
                            <td className="py-3 px-2">
                              <select value={f.status} onChange={(e) => updateFlightStatus(f.id, e.target.value as RequestStatus)} className="h-7 px-2 bg-[#051226] border border-white/15 text-xs text-white">
                                <option value="pending">pending</option><option value="quoted">quoted</option><option value="confirmed">confirmed</option><option value="cancelled">cancelled</option>
                              </select>
                            </td>
                            <td className="py-3 px-2 text-end"><button type="button" onClick={() => deleteRecord('flightRequests', f.id, () => setFlights((p) => p.filter((x) => x.id !== f.id)))} className="text-rose-400 cursor-pointer"><Trash2 className="w-4 h-4" /></button></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              )}

              {/* HOTELS */}
              {activeTab === 'hotels' && (
                <div className="bg-[#071B38] border border-white/[0.08] p-6">
                  <h2 className="text-base font-semibold text-white mb-4">Hotel Reservation Requests</h2>
                  {filteredHotels.length === 0 ? (
                    <EmptyState title="No hotel requests" subtitle="Stay requests submitted from the Hotel Concierge tab will appear here." />
                  ) : (
                    <table className="w-full text-xs">
                      <thead className="border-b border-white/10 text-white/45 font-mono">
                        <tr>
                          <th className="py-2.5 px-2 text-start">Ref</th>
                          <th className="py-2.5 px-2 text-start">Client</th>
                          <th className="py-2.5 px-2 text-start">City</th>
                          <th className="py-2.5 px-2 text-start">Check-In</th>
                          <th className="py-2.5 px-2 text-end">Rooms</th>
                          <th className="py-2.5 px-2 text-start">Standard</th>
                          <th className="py-2.5 px-2 text-start">Status</th>
                          <th className="py-2.5 px-2 text-end">Delete</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.06]">
                        {filteredHotels.map((h) => (
                          <tr key={h.id} className="hover:bg-white/[0.03]">
                            <td className="py-3 px-2 font-mono text-[#D9AD70] tabular-nums">{h.referenceCode}</td>
                            <td className="py-3 px-2 font-medium text-white">{h.fullName} · {h.phone}</td>
                            <td className="py-3 px-2">{h.city}</td>
                            <td className="py-3 px-2 font-mono tabular-nums">{h.checkIn}</td>
                            <td className="py-3 px-2 text-end tabular-nums">{h.rooms}</td>
                            <td className="py-3 px-2">{h.starPreference}</td>
                            <td className="py-3 px-2">
                              <select value={h.status} onChange={(e) => updateHotelStatus(h.id, e.target.value as RequestStatus)} className="h-7 px-2 bg-[#051226] border border-white/15 text-xs text-white">
                                <option value="pending">pending</option><option value="quoted">quoted</option><option value="confirmed">confirmed</option><option value="cancelled">cancelled</option>
                              </select>
                            </td>
                            <td className="py-3 px-2 text-end"><button type="button" onClick={() => deleteRecord('hotelRequests', h.id, () => setHotels((p) => p.filter((x) => x.id !== h.id)))} className="text-rose-400 cursor-pointer"><Trash2 className="w-4 h-4" /></button></td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  )}
                </div>
              )}

              {/* MESSAGES */}
              {activeTab === 'messages' && (
                <div className="bg-[#071B38] border border-white/[0.08] p-6">
                  <h2 className="text-base font-semibold text-white mb-4">Customer Messages & Visa Inquiries</h2>
                  {filteredMessages.length === 0 ? (
                    <EmptyState title="Inbox empty" subtitle="Customer contact and visa guidance messages will arrive here." />
                  ) : (
                    <div className="divide-y divide-white/[0.08]">
                      {filteredMessages.map((m) => (
                        <div key={m.id} className="py-4 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                          <div className="space-y-1 max-w-2xl">
                            <p className="text-[11px] font-mono text-[#D9AD70]">
                              {m.topic} · {m.fullName} · {m.phone} · {m.dataMode}
                            </p>
                            <h3 className="text-sm font-semibold text-white">{m.subject}</h3>
                            <p className="text-xs sm:text-sm text-white/70 leading-relaxed">{m.message}</p>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            <select value={m.status} onChange={(e) => updateMessageStatus(m.id, e.target.value as MessageStatus)} className="h-8 px-2 bg-[#051226] border border-white/15 text-xs text-white">
                              <option value="new">new</option><option value="read">read</option><option value="replied">replied</option>
                            </select>
                            <button type="button" onClick={() => deleteRecord('messages', m.id, () => setMessages((p) => p.filter((x) => x.id !== m.id)))} className="text-rose-400 cursor-pointer"><Trash2 className="w-4 h-4" /></button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {/* CONTENT MANAGEMENT */}
              {activeTab === 'content' && (
                <form onSubmit={saveSettings} className="bg-[#071B38] border border-white/[0.08] p-6 space-y-5 max-w-3xl">
                  <h2 className="text-base font-semibold text-white">Website Content Management (EN / FR / AR)</h2>
                  <div className="grid grid-cols-1 gap-4 text-xs">
                    <label className="block"><span className="text-[#D9AD70] font-semibold">Hero Headline (EN)</span><input value={draftSettings.heroHeadlineEn} onChange={(e) => setDraftSettings({ ...draftSettings, heroHeadlineEn: e.target.value })} className="mt-1.5 w-full h-10 px-3 bg-[#051226] border border-white/15 text-white" /></label>
                    <label className="block"><span className="text-[#D9AD70] font-semibold">Hero Headline (FR)</span><input value={draftSettings.heroHeadlineFr} onChange={(e) => setDraftSettings({ ...draftSettings, heroHeadlineFr: e.target.value })} className="mt-1.5 w-full h-10 px-3 bg-[#051226] border border-white/15 text-white" /></label>
                    <label className="block"><span className="text-[#D9AD70] font-semibold">Hero Headline (AR)</span><input dir="rtl" value={draftSettings.heroHeadlineAr} onChange={(e) => setDraftSettings({ ...draftSettings, heroHeadlineAr: e.target.value })} className="mt-1.5 w-full h-10 px-3 bg-[#051226] border border-white/15 text-white" /></label>
                    <label className="block"><span className="text-[#D9AD70] font-semibold">Hero Subtitle (EN)</span><textarea rows={2} value={draftSettings.heroSubtitleEn} onChange={(e) => setDraftSettings({ ...draftSettings, heroSubtitleEn: e.target.value })} className="mt-1.5 w-full p-3 bg-[#051226] border border-white/15 text-white" /></label>
                    <label className="block"><span className="text-[#D9AD70] font-semibold">Hero Subtitle (FR)</span><textarea rows={2} value={draftSettings.heroSubtitleFr} onChange={(e) => setDraftSettings({ ...draftSettings, heroSubtitleFr: e.target.value })} className="mt-1.5 w-full p-3 bg-[#051226] border border-white/15 text-white" /></label>
                    <label className="block"><span className="text-[#D9AD70] font-semibold">Hero Subtitle (AR)</span><textarea dir="rtl" rows={2} value={draftSettings.heroSubtitleAr} onChange={(e) => setDraftSettings({ ...draftSettings, heroSubtitleAr: e.target.value })} className="mt-1.5 w-full p-3 bg-[#051226] border border-white/15 text-white" /></label>
                    <label className="block"><span className="text-[#D9AD70] font-semibold">Announcement Strip (EN)</span><input value={draftSettings.announcementEn} onChange={(e) => setDraftSettings({ ...draftSettings, announcementEn: e.target.value })} className="mt-1.5 w-full h-10 px-3 bg-[#051226] border border-white/15 text-white" /></label>
                  </div>
                  <button type="submit" className="px-6 py-2.5 bg-[#F58220] text-white text-xs font-semibold hover:bg-[#ff9134] cursor-pointer">Save Content Changes</button>
                </form>
              )}

              {/* SETTINGS */}
              {activeTab === 'settings' && (
                <form onSubmit={saveSettings} className="bg-[#071B38] border border-white/[0.08] p-6 space-y-5 max-w-2xl">
                  <h2 className="text-base font-semibold text-white">Agency Contact & Operating Mode</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                    <label className="block"><span className="text-[#D9AD70] font-semibold">Primary Phone</span><input dir="ltr" value={draftSettings.primaryPhone} onChange={(e) => setDraftSettings({ ...draftSettings, primaryPhone: e.target.value })} className="mt-1.5 w-full h-10 px-3 bg-[#051226] border border-white/15 text-white tabular-nums" /></label>
                    <label className="block"><span className="text-[#D9AD70] font-semibold">Secondary Phone</span><input dir="ltr" value={draftSettings.secondaryPhone} onChange={(e) => setDraftSettings({ ...draftSettings, secondaryPhone: e.target.value })} className="mt-1.5 w-full h-10 px-3 bg-[#051226] border border-white/15 text-white tabular-nums" /></label>
                    <label className="block"><span className="text-[#D9AD70] font-semibold">WhatsApp Primary</span><input dir="ltr" value={draftSettings.whatsappPrimary} onChange={(e) => setDraftSettings({ ...draftSettings, whatsappPrimary: e.target.value })} className="mt-1.5 w-full h-10 px-3 bg-[#051226] border border-white/15 text-white font-mono" /></label>
                    <label className="block"><span className="text-[#D9AD70] font-semibold">WhatsApp Secondary</span><input dir="ltr" value={draftSettings.whatsappSecondary} onChange={(e) => setDraftSettings({ ...draftSettings, whatsappSecondary: e.target.value })} className="mt-1.5 w-full h-10 px-3 bg-[#051226] border border-white/15 text-white font-mono" /></label>
                  </div>
                  <label className="block text-xs">
                    <span className="text-[#D9AD70] font-semibold">Default Incoming Inquiry Tag</span>
                    <select value={draftSettings.defaultInquiryMode} onChange={(e) => setDraftSettings({ ...draftSettings, defaultInquiryMode: e.target.value as DataMode })} className="mt-1.5 w-full h-10 px-3 bg-[#051226] border border-white/15 text-white">
                      <option value="demo">Demo (Presentation Mode)</option>
                      <option value="production">Production (Live Agency Mode)</option>
                    </select>
                  </label>
                  <label className="inline-flex items-center gap-2 text-xs text-white/80">
                    <input type="checkbox" checked={draftSettings.demoModeActive} onChange={(e) => setDraftSettings({ ...draftSettings, demoModeActive: e.target.checked })} />
                    Display demonstration disclaimer banner on public site
                  </label>
                  <div className="pt-2">
                    <button type="submit" className="px-6 py-2.5 bg-[#F58220] text-white text-xs font-semibold hover:bg-[#ff9134] cursor-pointer">Save Settings</button>
                  </div>
                </form>
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>

      {editingDest !== undefined && (
        <DestinationFormModal initial={editingDest} onSave={saveDestination} onCancel={() => setEditingDest(undefined)} />
      )}
      {editingPkg !== undefined && (
        <PackageFormModal initial={editingPkg} onSave={savePackage} onCancel={() => setEditingPkg(undefined)} />
      )}
    </div>
  );
}
