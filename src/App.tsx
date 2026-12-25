import { useCallback, useEffect, useMemo, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { collection, doc, getDoc, getDocs, limit, query, where } from 'firebase/firestore';
import { AdminDashboard } from './components/AdminDashboard';
import { BookingModal, type BookingPreset } from './components/BookingModal';
import { DestinationDetailModal } from './components/DestinationDetailModal';
import { DestinationShowcase } from './components/DestinationShowcase';
import { ErrorBoundary } from './components/ErrorBoundary';
import { Footer } from './components/Footer';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { Preloader } from './components/Preloader';
import { ServicesSections } from './components/ServicesSections';
import { db, testConnection } from './lib/firebase';
import { DEFAULT_SITE_SETTINGS, DEMO_DESTINATIONS, DEMO_PACKAGES } from './lib/seedData';
import type {
  Destination,
  Language,
  SiteSettings,
  TravelPackage,
  TravelType,
} from './lib/types';

function TroniPlatform() {
  const [lang, setLang] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem('troni_lang');
      if (saved === 'ar' || saved === 'fr' || saved === 'en') return saved;
    } catch {
      // Ignore storage access issues
    }
    return 'en';
  });

  const [view, setView] = useState<'public' | 'admin'>('public');
  const [regionFilter, setRegionFilter] = useState<'all' | 'international' | 'domestic'>('all');

  const [settings, setSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [destinations, setDestinations] = useState<Destination[]>(DEMO_DESTINATIONS);
  const [packages, setPackages] = useState<TravelPackage[]>(DEMO_PACKAGES);

  const [detailDest, setDetailDest] = useState<Destination | null>(null);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [bookingPreset, setBookingPreset] = useState<BookingPreset>({});

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
    try {
      localStorage.setItem('troni_lang', lang);
    } catch {
      // Ignore storage access issues
    }
  }, [lang]);

  useEffect(() => {
    void testConnection();
  }, []);

  const refreshPublicData = useCallback(async () => {
    try {
      const [settingsSnap, destSnap, pkgSnap] = await Promise.all([
        getDoc(doc(db, 'siteSettings', 'public_config')),
        getDocs(query(collection(db, 'destinations'), where('isPublished', '==', true), limit(24))),
        getDocs(query(collection(db, 'packages'), where('isPublished', '==', true), limit(24))),
      ]);

      if (settingsSnap.exists()) {
        setSettings({ ...DEFAULT_SITE_SETTINGS, ...(settingsSnap.data() as Partial<SiteSettings>) });
      }
      if (!destSnap.empty) {
        const fetched = destSnap.docs
          .map((d) => ({ id: d.id, ...(d.data() as Omit<Destination, 'id'>) }))
          .sort((a, b) => (a.sortOrder ?? 99) - (b.sortOrder ?? 99));
        setDestinations(fetched);
      } else {
        setDestinations(DEMO_DESTINATIONS);
      }
      if (!pkgSnap.empty) {
        setPackages(pkgSnap.docs.map((d) => ({ id: d.id, ...(d.data() as Omit<TravelPackage, 'id'>) })));
      } else {
        setPackages(DEMO_PACKAGES);
      }
    } catch {
      setDestinations(DEMO_DESTINATIONS);
      setPackages(DEMO_PACKAGES);
    }
  }, []);

  useEffect(() => {
    void refreshPublicData();
  }, [refreshPublicData]);

  const filteredDestinations = useMemo(() => {
    if (regionFilter === 'all') return destinations;
    return destinations.filter((d) => d.region === regionFilter);
  }, [destinations, regionFilter]);

  const openBooking = (preset: BookingPreset = {}) => {
    setBookingPreset(preset);
    setBookingOpen(true);
  };

  if (view === 'admin') {
    return (
      <AdminDashboard
        lang={lang}
        settings={settings}
        onExit={() => {
          setView('public');
          window.scrollTo({ top: 0 });
        }}
        onRefreshPublicData={refreshPublicData}
      />
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#051226] text-white">
      <Preloader />

      <Header
        lang={lang}
        onChangeLang={setLang}
        onOpenBooking={(presetDest) => openBooking({ destination: presetDest })}
        onOpenAdmin={() => {
          setView('admin');
          window.scrollTo({ top: 0 });
        }}
        settings={settings}
      />

      <main className="flex-1">
        <HeroSection
          lang={lang}
          settings={settings}
          destinations={destinations}
          onQuickSearch={(preset: {
            destination: string;
            departureDate: string;
            returnDate: string;
            travelers: number;
            travelType: TravelType;
          }) => openBooking(preset)}
        />

        <DestinationShowcase
          destinations={filteredDestinations}
          lang={lang}
          regionFilter={regionFilter}
          onChangeFilter={setRegionFilter}
          onViewDetails={(d) => setDetailDest(d)}
          onBook={(d) =>
            openBooking({
              destination: d.nameEn,
              travelType: d.region === 'domestic' ? 'domestic' : 'leisure',
            })
          }
        />

        <ServicesSections
          lang={lang}
          packages={packages}
          settings={settings}
          defaultMode={settings.defaultInquiryMode}
          onRequestPackage={(pkg) =>
            openBooking({
              destination: pkg.destinationName,
              travelType:
                pkg.category === 'domestic'
                  ? 'domestic'
                  : pkg.category === 'honeymoon'
                    ? 'honeymoon'
                    : pkg.category === 'family'
                      ? 'family'
                      : 'leisure',
              notes: `Package inquiry: ${pkg.titleEn}`,
            })
          }
        />
      </main>

      <Footer
        lang={lang}
        settings={settings}
        onChangeLang={setLang}
        onOpenAdmin={() => {
          setView('admin');
          window.scrollTo({ top: 0 });
        }}
      />

      <DestinationDetailModal
        destination={detailDest}
        lang={lang}
        onClose={() => setDetailDest(null)}
        onBook={(d) =>
          openBooking({
            destination: d.nameEn,
            travelType: d.region === 'domestic' ? 'domestic' : 'leisure',
          })
        }
      />

      <BookingModal
        open={bookingOpen}
        preset={bookingPreset}
        lang={lang}
        destinations={destinations}
        defaultMode={settings.defaultInquiryMode}
        onClose={() => setBookingOpen(false)}
      />
    </div>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <MotionConfig reducedMotion="user">
        <TroniPlatform />
      </MotionConfig>
    </ErrorBoundary>
  );
}
