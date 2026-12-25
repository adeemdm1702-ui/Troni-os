import { useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import {
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  ChevronDown,
  MapPin,
  MessageCircle,
  Phone,
  Plane,
  ShieldCheck,
} from 'lucide-react';
import { BrandMark } from './BrandMark';
import {
  FlightRouteCanvas,
  LUXE_EASE,
  MagneticButton,
  Reveal,
  StaggerHeadline,
} from './MotionPrimitives';
import {
  db,
  generateReferenceCode,
  handleFirestoreError,
  makeSafeDocId,
  OperationType,
} from '../lib/firebase';
import { getLocalizedField, getLocalizedList, TRANSLATIONS } from '../lib/i18n';
import {
  clampNumber,
  formatDzd,
  LIMITS,
  PATTERNS,
  sanitizeString,
  type CabinClass,
  type DataMode,
  type Language,
  type MessageTopic,
  type SiteSettings,
  type StarPreference,
  type TravelPackage,
} from '../lib/types';

interface ServicesSectionsProps {
  lang: Language;
  packages: TravelPackage[];
  settings: SiteSettings;
  defaultMode: DataMode;
  onRequestPackage: (pkg: TravelPackage) => void;
}

export function ServicesSections({
  lang,
  packages,
  settings,
  defaultMode,
  onRequestPackage,
}: ServicesSectionsProps) {
  const t = TRANSLATIONS[lang];

  // Unified Concierge Tab
  const [conciergeTab, setConciergeTab] = useState<'flights' | 'hotels'>('flights');

  // Flight state
  const [fTripType, setFTripType] = useState<'round_trip' | 'one_way'>('round_trip');
  const [fOrigin, setFOrigin] = useState('Algiers (ALG)');
  const [fDest, setFDest] = useState('');
  const [fDepart, setFDepart] = useState('');
  const [fReturn, setFReturn] = useState('');
  const [fPass, setFPass] = useState(1);
  const [fCabin, setFCabin] = useState<CabinClass>('economy');
  const [fName, setFName] = useState('');
  const [fPhone, setFPhone] = useState('');
  const [fEmail, setFEmail] = useState('');
  const [fBusy, setFBusy] = useState(false);
  const [fErr, setFErr] = useState('');
  const [fRef, setFRef] = useState('');

  // Hotel state
  const [hCity, setHCity] = useState('');
  const [hIn, setHIn] = useState('');
  const [hOut, setHOut] = useState('');
  const [hGuests, setHGuests] = useState(2);
  const [hRooms, setHRooms] = useState(1);
  const [hStar, setHStar] = useState<StarPreference>('4_star');
  const [hName, setHName] = useState('');
  const [hPhone, setHPhone] = useState('');
  const [hEmail, setHEmail] = useState('');
  const [hBusy, setHBusy] = useState(false);
  const [hErr, setHErr] = useState('');
  const [hRef, setHRef] = useState('');

  // Contact state
  const [mTopic, setMTopic] = useState<MessageTopic>('general');
  const [mName, setMName] = useState('');
  const [mPhone, setMPhone] = useState('');
  const [mEmail, setMEmail] = useState('');
  const [mSubject, setMSubject] = useState('');
  const [mBody, setMBody] = useState('');
  const [mBusy, setMBusy] = useState(false);
  const [mErr, setMErr] = useState('');
  const [mSent, setMSent] = useState(false);

  // FAQ state
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  const submitFlight = async (e: FormEvent) => {
    e.preventDefault();
    setFErr('');
    const origin = sanitizeString(fOrigin, 80);
    const destination = sanitizeString(fDest, 80);
    const fullName = sanitizeString(fName, LIMITS.NAME_MAX);
    const phone = sanitizeString(fPhone, LIMITS.PHONE_MAX);
    const email = sanitizeString(fEmail, LIMITS.EMAIL_MAX);

    if (origin.length < 2 || destination.length < 2 || !fDepart || fullName.length < 2) {
      setFErr(t.validation.required);
      return;
    }
    if (phone.length < 8) {
      setFErr(t.validation.phone);
      return;
    }
    if (email && !PATTERNS.EMAIL.test(email)) {
      setFErr(t.validation.email);
      return;
    }

    setFBusy(true);
    const refCode = generateReferenceCode('FLT');
    const docId = makeSafeDocId('flt');
    try {
      await setDoc(doc(db, 'flightRequests', docId), {
        referenceCode: refCode,
        tripType: fTripType,
        origin,
        destination,
        departureDate: fDepart,
        returnDate: fTripType === 'round_trip' ? fReturn : '',
        passengers: clampNumber(Number(fPass), 1, LIMITS.MAX_PASSENGERS),
        cabinClass: fCabin,
        fullName,
        phone,
        email,
        status: 'pending',
        dataMode: defaultMode,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setFRef(refCode);
      setFDest('');
      setFName('');
      setFPhone('');
      setFEmail('');
    } catch (error) {
      setFErr(t.validation.errorGeneric);
      handleFirestoreError(error, OperationType.CREATE, `flightRequests/${docId}`);
    } finally {
      setFBusy(false);
    }
  };

  const submitHotel = async (e: FormEvent) => {
    e.preventDefault();
    setHErr('');
    const city = sanitizeString(hCity, 100);
    const fullName = sanitizeString(hName, LIMITS.NAME_MAX);
    const phone = sanitizeString(hPhone, LIMITS.PHONE_MAX);
    const email = sanitizeString(hEmail, LIMITS.EMAIL_MAX);

    if (city.length < 2 || !hIn || !hOut || fullName.length < 2) {
      setHErr(t.validation.required);
      return;
    }
    if (phone.length < 8) {
      setHErr(t.validation.phone);
      return;
    }
    if (email && !PATTERNS.EMAIL.test(email)) {
      setHErr(t.validation.email);
      return;
    }

    setHBusy(true);
    const refCode = generateReferenceCode('HTL');
    const docId = makeSafeDocId('htl');
    try {
      await setDoc(doc(db, 'hotelRequests', docId), {
        referenceCode: refCode,
        city,
        checkIn: hIn,
        checkOut: hOut,
        guests: clampNumber(Number(hGuests), 1, LIMITS.MAX_TRAVELERS),
        rooms: clampNumber(Number(hRooms), 1, LIMITS.MAX_ROOMS),
        starPreference: hStar,
        fullName,
        phone,
        email,
        status: 'pending',
        dataMode: defaultMode,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setHRef(refCode);
      setHCity('');
      setHName('');
      setHPhone('');
      setHEmail('');
    } catch (error) {
      setHErr(t.validation.errorGeneric);
      handleFirestoreError(error, OperationType.CREATE, `hotelRequests/${docId}`);
    } finally {
      setHBusy(false);
    }
  };

  const submitMessage = async (e: FormEvent) => {
    e.preventDefault();
    setMErr('');
    const fullName = sanitizeString(mName, LIMITS.NAME_MAX);
    const phone = sanitizeString(mPhone, LIMITS.PHONE_MAX);
    const email = sanitizeString(mEmail, LIMITS.EMAIL_MAX);
    const subject = sanitizeString(mSubject, LIMITS.SUBJECT_MAX);
    const message = sanitizeString(mBody, LIMITS.MESSAGE_MAX);

    if (fullName.length < 2 || subject.length < 2 || message.length < 5) {
      setMErr(t.validation.required);
      return;
    }
    if (phone.length < 8) {
      setMErr(t.validation.phone);
      return;
    }
    if (email && !PATTERNS.EMAIL.test(email)) {
      setMErr(t.validation.email);
      return;
    }

    setMBusy(true);
    const docId = makeSafeDocId('msg');
    try {
      await setDoc(doc(db, 'messages', docId), {
        topic: mTopic,
        fullName,
        phone,
        email,
        subject,
        message,
        status: 'new',
        dataMode: defaultMode,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setMSent(true);
      setMName('');
      setMPhone('');
      setMEmail('');
      setMSubject('');
      setMBody('');
    } catch (error) {
      setMErr(t.validation.errorGeneric);
      handleFirestoreError(error, OperationType.CREATE, `messages/${docId}`);
    } finally {
      setMBusy(false);
    }
  };

  const flagshipPkg = packages[0];
  const secondaryPkgs = packages.slice(1);

  return (
    <>
      {/* Packages & Special Offers — Obsidian Luxury Showcase */}
      <section id="packages" className="py-24 sm:py-28 bg-[#071B38] text-white relative overflow-hidden border-b border-white/[0.08]">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,rgba(245,130,32,0.12),transparent_55%)] pointer-events-none" />
        <div className="relative max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="max-w-2xl mb-14">
            <Reveal>
              <p className="text-xs font-semibold text-[#D9AD70] tracking-wide mb-3">
                {t.packages.sectionLabel}
              </p>
            </Reveal>
            <StaggerHeadline
              as="h2"
              text={t.packages.title}
              className="font-display-auto text-3xl sm:text-5xl font-semibold text-white mb-4 leading-tight"
            />
            <Reveal delay={0.12}>
              <p className="text-sm sm:text-base text-white/72 leading-relaxed">
                {t.packages.subtitle}
              </p>
            </Reveal>
          </div>

          {flagshipPkg && (() => {
            const rec = flagshipPkg as unknown as Record<string, unknown>;
            const title = getLocalizedField(rec, 'title', lang);
            const summary = getLocalizedField(rec, 'summary', lang);
            const inclusions = getLocalizedList(rec, 'inclusions', lang);
            const hasDiscount = flagshipPkg.originalPriceDzd > flagshipPkg.priceDzd;

            return (
              <Reveal className="mb-8">
                <article className="bg-gradient-to-br from-[#123B70]/75 via-[#0b274f] to-[#051226] border border-[#D9AD70]/35 p-8 sm:p-12 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                  <div className="lg:col-span-8 space-y-4">
                    <p className="text-xs text-[#D9AD70] font-medium flex items-center flex-wrap gap-2">
                      <span className="font-semibold text-[#F58220]">
                        {flagshipPkg.isSpecialOffer ? t.packages.specialTag : t.packages.standardTag}
                      </span>
                      <span aria-hidden="true">·</span>
                      <span>{flagshipPkg.destinationName}</span>
                      <span aria-hidden="true">·</span>
                      <span>{flagshipPkg.durationLabel}</span>
                    </p>
                    <h3 className="font-display-auto text-3xl sm:text-5xl font-semibold text-white leading-tight">
                      {title}
                    </h3>
                    <p className="text-sm sm:text-base text-white/80 leading-relaxed max-w-2xl">
                      {summary}
                    </p>
                    <div className="flex flex-wrap gap-x-6 gap-y-2 pt-2">
                      {inclusions.map((inc) => (
                        <span key={inc} className="inline-flex items-center gap-2 text-xs sm:text-sm text-white/88">
                          <Check className="w-4 h-4 text-[#F58220]" />
                          {inc}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="lg:col-span-4 lg:border-s lg:border-white/15 lg:ps-10 flex flex-col items-start lg:items-end justify-center gap-4">
                    <div className="lg:text-end">
                      <p className="text-xs text-[#D9AD70] mb-1">{t.demoPriceLabel}</p>
                      <p className="text-4xl font-semibold text-white tabular-nums">
                        {formatDzd(flagshipPkg.priceDzd, lang)}
                      </p>
                      {hasDiscount && (
                        <p className="text-sm text-white/45 line-through tabular-nums mt-1">
                          {formatDzd(flagshipPkg.originalPriceDzd, lang)}
                        </p>
                      )}
                    </div>
                    <MagneticButton
                      onClick={() => onRequestPackage(flagshipPkg)}
                      className="inline-flex items-center gap-2 px-7 py-3.5 bg-[#F58220] text-white text-xs font-semibold hover:bg-[#ff9134] transition-colors cursor-pointer"
                    >
                      <span>{t.packages.requestPackage}</span>
                      <ArrowRight className={`w-4 h-4 ${lang === 'ar' ? 'rotate-180' : ''}`} />
                    </MagneticButton>
                  </div>
                </article>
              </Reveal>
            );
          })()}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {secondaryPkgs.map((pkg, idx) => {
              const rec = pkg as unknown as Record<string, unknown>;
              const title = getLocalizedField(rec, 'title', lang);
              const summary = getLocalizedField(rec, 'summary', lang);
              const inclusions = getLocalizedList(rec, 'inclusions', lang);
              const hasDiscount = pkg.originalPriceDzd > pkg.priceDzd;

              return (
                <Reveal key={pkg.id} delay={idx * 0.08}>
                  <article className="h-full bg-[#051226]/70 border border-white/10 hover:border-[#D9AD70]/40 p-7 flex flex-col justify-between transition-colors">
                    <div>
                      <p className="text-xs text-[#D9AD70] flex items-center flex-wrap gap-1.5 mb-3">
                        <span className="font-semibold">
                          {pkg.isSpecialOffer ? t.packages.specialTag : t.packages.standardTag}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="text-white/65">{pkg.durationLabel}</span>
                      </p>
                      <h3 className="font-display-auto text-2xl font-semibold text-white mb-2">
                        {title}
                      </h3>
                      <p className="text-xs text-white/55 mb-4">{pkg.destinationName}</p>
                      <p className="text-sm text-white/75 leading-relaxed mb-5">{summary}</p>
                      <ul className="space-y-1.5 mb-6">
                        {inclusions.slice(0, 3).map((inc) => (
                          <li key={inc} className="text-xs text-white/80 flex items-center gap-2">
                            <Check className="w-3.5 h-3.5 text-[#F58220] shrink-0" />
                            <span>{inc}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="pt-5 border-t border-white/10 flex items-end justify-between gap-3">
                      <div>
                        <p className="text-[11px] text-white/55">{t.demoPriceLabel}</p>
                        <p className="text-xl font-semibold text-white tabular-nums">
                          {formatDzd(pkg.priceDzd, lang)}
                        </p>
                        {hasDiscount && (
                          <span className="text-xs text-white/40 line-through tabular-nums">
                            {formatDzd(pkg.originalPriceDzd, lang)}
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => onRequestPackage(pkg)}
                        className="px-4 py-2 border border-[#D9AD70]/45 text-xs font-semibold text-[#D9AD70] hover:bg-[#D9AD70] hover:text-[#051226] transition-colors whitespace-nowrap cursor-pointer"
                      >
                        {t.packages.requestPackage}
                      </button>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      {/* Unified Travel Concierge Desk — Flights & Hotels */}
      <section id="concierge" className="py-24 sm:py-28 bg-[#051226] text-white border-b border-white/[0.08]">
        <div id="flights" className="scroll-mt-24" />
        <div id="hotels" className="scroll-mt-24" />
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between space-y-8">
            <div>
              <p className="text-xs font-semibold text-[#F58220] tracking-wide mb-3">
                {conciergeTab === 'flights' ? t.flights.sectionLabel : t.hotels.sectionLabel}
              </p>
              <StaggerHeadline
                as="h2"
                text={conciergeTab === 'flights' ? t.flights.title : t.hotels.title}
                className="font-display-auto text-3xl sm:text-5xl font-semibold text-white leading-tight mb-4"
              />
              <p className="text-sm sm:text-base text-white/72 leading-relaxed">
                {conciergeTab === 'flights' ? t.flights.subtitle : t.hotels.subtitle}
              </p>
            </div>

            <div className="inline-flex bg-[#071B38] border border-white/10 p-1 gap-1 self-start">
              <button
                type="button"
                onClick={() => setConciergeTab('flights')}
                className={`relative inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold cursor-pointer transition-colors ${
                  conciergeTab === 'flights' ? 'text-[#051226]' : 'text-white/75 hover:text-white'
                }`}
              >
                {conciergeTab === 'flights' && (
                  <motion.span
                    layoutId="conciergeTabActive"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute inset-0 bg-[#D9AD70]"
                  />
                )}
                <Plane className="w-3.5 h-3.5 relative z-10" />
                <span className="relative z-10">{t.nav.flights}</span>
              </button>
              <button
                type="button"
                onClick={() => setConciergeTab('hotels')}
                className={`relative inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold cursor-pointer transition-colors ${
                  conciergeTab === 'hotels' ? 'text-[#051226]' : 'text-white/75 hover:text-white'
                }`}
              >
                {conciergeTab === 'hotels' && (
                  <motion.span
                    layoutId="conciergeTabActive"
                    transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                    className="absolute inset-0 bg-[#D9AD70]"
                  />
                )}
                <Building2 className="w-3.5 h-3.5 relative z-10" />
                <span className="relative z-10">{t.nav.hotels}</span>
              </button>
            </div>

            <div className="border border-white/10 bg-[#071B38]/60 p-5">
              <FlightRouteCanvas className="w-full h-36 opacity-80" />
              <div className="flex items-center justify-between text-[11px] font-mono text-white/50 pt-3 border-t border-white/10">
                <span>DIRECT ADVISOR DESK</span>
                <span className="text-[#D9AD70]">{settings.primaryPhone}</span>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 glass-dark p-7 sm:p-10 flex flex-col justify-center">
            <AnimatePresence mode="wait">
              {conciergeTab === 'flights' ? (
                <motion.div
                  key="flights-panel"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.3, ease: LUXE_EASE }}
                >
                  {fRef ? (
                    <div className="py-12 text-center space-y-4">
                      <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                      <h3 className="font-display-auto text-2xl font-semibold text-white">{t.flights.successTitle}</h3>
                      <p className="text-sm text-white/70 max-w-md mx-auto">{t.flights.successBody}</p>
                      <p className="font-mono text-lg font-semibold text-[#D9AD70] tabular-nums">{fRef}</p>
                      <button type="button" onClick={() => setFRef('')} className="px-5 py-2 border border-white/20 text-xs font-semibold text-white cursor-pointer">
                        {t.booking.newRequest}
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={submitFlight} className="space-y-4">
                      <div className="inline-flex bg-[#051226] border border-white/10 p-1 gap-1">
                        {(['round_trip', 'one_way'] as const).map((tt) => (
                          <button
                            key={tt}
                            type="button"
                            onClick={() => setFTripType(tt)}
                            className={`px-4 py-1.5 text-xs font-semibold cursor-pointer ${
                              fTripType === tt ? 'bg-[#123B70] text-white' : 'text-white/60'
                            }`}
                          >
                            {tt === 'round_trip' ? t.flights.roundTrip : t.flights.oneWay}
                          </button>
                        ))}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <label className="block">
                          <span className="text-[11px] font-semibold text-[#D9AD70]">{t.flights.origin}</span>
                          <input type="text" required maxLength={80} value={fOrigin} onChange={(e) => setFOrigin(e.target.value)} placeholder={t.flights.originPlaceholder} className="mt-1.5 w-full h-11 px-3 bg-[#051226] border border-white/15 text-sm text-white focus:outline-none focus:border-[#F58220]" />
                        </label>
                        <label className="block">
                          <span className="text-[11px] font-semibold text-[#D9AD70]">{t.flights.destination}</span>
                          <input type="text" required maxLength={80} value={fDest} onChange={(e) => setFDest(e.target.value)} placeholder={t.flights.destinationPlaceholder} className="mt-1.5 w-full h-11 px-3 bg-[#051226] border border-white/15 text-sm text-white focus:outline-none focus:border-[#F58220]" />
                        </label>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <label className="block">
                          <span className="text-[11px] font-semibold text-[#D9AD70]">{t.flights.departDate}</span>
                          <input type="date" required value={fDepart} onChange={(e) => setFDepart(e.target.value)} className="mt-1.5 w-full h-11 px-3 bg-[#051226] border border-white/15 text-sm text-white [color-scheme:dark] focus:outline-none focus:border-[#F58220] tabular-nums" />
                        </label>
                        {fTripType === 'round_trip' && (
                          <label className="block">
                            <span className="text-[11px] font-semibold text-[#D9AD70]">{t.flights.returnDate}</span>
                            <input type="date" value={fReturn} onChange={(e) => setFReturn(e.target.value)} className="mt-1.5 w-full h-11 px-3 bg-[#051226] border border-white/15 text-sm text-white [color-scheme:dark] focus:outline-none focus:border-[#F58220] tabular-nums" />
                          </label>
                        )}
                      </div>

                      <div className="grid grid-cols-2 gap-4">
                        <label className="block">
                          <span className="text-[11px] font-semibold text-[#D9AD70]">{t.flights.passengers}</span>
                          <input type="number" min={1} max={LIMITS.MAX_PASSENGERS} value={fPass} onChange={(e) => setFPass(Number(e.target.value) || 1)} className="mt-1.5 w-full h-11 px-3 bg-[#051226] border border-white/15 text-sm text-white tabular-nums focus:outline-none focus:border-[#F58220]" />
                        </label>
                        <label className="block">
                          <span className="text-[11px] font-semibold text-[#D9AD70]">{t.flights.cabin}</span>
                          <select value={fCabin} onChange={(e) => setFCabin(e.target.value as CabinClass)} className="mt-1.5 w-full h-11 px-3 bg-[#051226] border border-white/15 text-sm text-white focus:outline-none focus:border-[#F58220]">
                            <option value="economy">{t.flights.economy}</option>
                            <option value="business">{t.flights.business}</option>
                            <option value="first">{t.flights.first}</option>
                          </select>
                        </label>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <label className="block">
                          <span className="text-[11px] font-semibold text-[#D9AD70]">{t.flights.fullName}</span>
                          <input type="text" required maxLength={LIMITS.NAME_MAX} value={fName} onChange={(e) => setFName(e.target.value)} className="mt-1.5 w-full h-11 px-3 bg-[#051226] border border-white/15 text-sm text-white focus:outline-none focus:border-[#F58220]" />
                        </label>
                        <label className="block">
                          <span className="text-[11px] font-semibold text-[#D9AD70]">{t.flights.phone}</span>
                          <input type="tel" required maxLength={LIMITS.PHONE_MAX} value={fPhone} onChange={(e) => setFPhone(e.target.value)} dir="ltr" className="mt-1.5 w-full h-11 px-3 bg-[#051226] border border-white/15 text-sm text-white tabular-nums focus:outline-none focus:border-[#F58220]" />
                        </label>
                        <label className="block">
                          <span className="text-[11px] font-semibold text-[#D9AD70]">{t.flights.email}</span>
                          <input type="email" maxLength={LIMITS.EMAIL_MAX} value={fEmail} onChange={(e) => setFEmail(e.target.value)} dir="ltr" className="mt-1.5 w-full h-11 px-3 bg-[#051226] border border-white/15 text-sm text-white focus:outline-none focus:border-[#F58220]" />
                        </label>
                      </div>

                      {fErr && <p className="text-xs text-red-200 bg-red-950/60 border border-red-400/35 px-3 py-2">{fErr}</p>}

                      <button type="submit" disabled={fBusy} className="w-full py-3.5 bg-[#F58220] text-white text-sm font-semibold hover:bg-[#ff9134] disabled:opacity-60 transition-colors cursor-pointer">
                        {fBusy ? t.flights.submitting : t.flights.submit}
                      </button>
                    </form>
                  )}
                </motion.div>
              ) : (
                <motion.div
                  key="hotels-panel"
                  initial={{ opacity: 0, x: 16 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -16 }}
                  transition={{ duration: 0.3, ease: LUXE_EASE }}
                >
                  {hRef ? (
                    <div className="py-12 text-center space-y-4">
                      <CheckCircle2 className="w-12 h-12 text-emerald-400 mx-auto" />
                      <h3 className="font-display-auto text-2xl font-semibold text-white">{t.hotels.successTitle}</h3>
                      <p className="text-sm text-white/70 max-w-md mx-auto">{t.flights.successBody}</p>
                      <p className="font-mono text-lg font-semibold text-[#D9AD70] tabular-nums">{hRef}</p>
                      <button type="button" onClick={() => setHRef('')} className="px-5 py-2 border border-white/20 text-xs font-semibold text-white cursor-pointer">
                        {t.booking.newRequest}
                      </button>
                    </div>
                  ) : (
                    <form onSubmit={submitHotel} className="space-y-4">
                      <label className="block">
                        <span className="text-[11px] font-semibold text-[#D9AD70]">{t.hotels.city}</span>
                        <input type="text" required maxLength={100} value={hCity} onChange={(e) => setHCity(e.target.value)} placeholder={t.hotels.cityPlaceholder} className="mt-1.5 w-full h-11 px-3 bg-[#051226] border border-white/15 text-sm text-white focus:outline-none focus:border-[#F58220]" />
                      </label>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <label className="block">
                          <span className="text-[11px] font-semibold text-[#D9AD70]">{t.hotels.checkIn}</span>
                          <input type="date" required value={hIn} onChange={(e) => setHIn(e.target.value)} className="mt-1.5 w-full h-11 px-3 bg-[#051226] border border-white/15 text-sm text-white [color-scheme:dark] focus:outline-none focus:border-[#F58220] tabular-nums" />
                        </label>
                        <label className="block">
                          <span className="text-[11px] font-semibold text-[#D9AD70]">{t.hotels.checkOut}</span>
                          <input type="date" required value={hOut} onChange={(e) => setHOut(e.target.value)} className="mt-1.5 w-full h-11 px-3 bg-[#051226] border border-white/15 text-sm text-white [color-scheme:dark] focus:outline-none focus:border-[#F58220] tabular-nums" />
                        </label>
                      </div>

                      <div className="grid grid-cols-3 gap-4">
                        <label className="block">
                          <span className="text-[11px] font-semibold text-[#D9AD70]">{t.hotels.guests}</span>
                          <input type="number" min={1} max={LIMITS.MAX_TRAVELERS} value={hGuests} onChange={(e) => setHGuests(Number(e.target.value) || 1)} className="mt-1.5 w-full h-11 px-3 bg-[#051226] border border-white/15 text-sm text-white tabular-nums focus:outline-none focus:border-[#F58220]" />
                        </label>
                        <label className="block">
                          <span className="text-[11px] font-semibold text-[#D9AD70]">{t.hotels.rooms}</span>
                          <input type="number" min={1} max={LIMITS.MAX_ROOMS} value={hRooms} onChange={(e) => setHRooms(Number(e.target.value) || 1)} className="mt-1.5 w-full h-11 px-3 bg-[#051226] border border-white/15 text-sm text-white tabular-nums focus:outline-none focus:border-[#F58220]" />
                        </label>
                        <label className="block">
                          <span className="text-[11px] font-semibold text-[#D9AD70]">{t.hotels.standard}</span>
                          <select value={hStar} onChange={(e) => setHStar(e.target.value as StarPreference)} className="mt-1.5 w-full h-11 px-2 bg-[#051226] border border-white/15 text-xs text-white focus:outline-none focus:border-[#F58220]">
                            <option value="3_star">{t.hotels.star3}</option>
                            <option value="4_star">{t.hotels.star4}</option>
                            <option value="5_star">{t.hotels.star5}</option>
                            <option value="luxury_resort">{t.hotels.resort}</option>
                          </select>
                        </label>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <label className="block">
                          <span className="text-[11px] font-semibold text-[#D9AD70]">{t.flights.fullName}</span>
                          <input type="text" required maxLength={LIMITS.NAME_MAX} value={hName} onChange={(e) => setHName(e.target.value)} className="mt-1.5 w-full h-11 px-3 bg-[#051226] border border-white/15 text-sm text-white focus:outline-none focus:border-[#F58220]" />
                        </label>
                        <label className="block">
                          <span className="text-[11px] font-semibold text-[#D9AD70]">{t.flights.phone}</span>
                          <input type="tel" required maxLength={LIMITS.PHONE_MAX} value={hPhone} onChange={(e) => setHPhone(e.target.value)} dir="ltr" className="mt-1.5 w-full h-11 px-3 bg-[#051226] border border-white/15 text-sm text-white tabular-nums focus:outline-none focus:border-[#F58220]" />
                        </label>
                        <label className="block">
                          <span className="text-[11px] font-semibold text-[#D9AD70]">{t.flights.email}</span>
                          <input type="email" maxLength={LIMITS.EMAIL_MAX} value={hEmail} onChange={(e) => setHEmail(e.target.value)} dir="ltr" className="mt-1.5 w-full h-11 px-3 bg-[#051226] border border-white/15 text-sm text-white focus:outline-none focus:border-[#F58220]" />
                        </label>
                      </div>

                      {hErr && <p className="text-xs text-red-200 bg-red-950/60 border border-red-400/35 px-3 py-2">{hErr}</p>}

                      <button type="submit" disabled={hBusy} className="w-full py-3.5 bg-[#F58220] text-white text-sm font-semibold hover:bg-[#ff9134] disabled:opacity-60 transition-colors cursor-pointer">
                        {hBusy ? t.flights.submitting : t.hotels.submit}
                      </button>
                    </form>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>

      {/* Visa Assistance — Crisp White Editorial Contrast Band */}
      <section id="visa" className="py-24 sm:py-28 bg-white text-[#071B38] border-b border-slate-200">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-16">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold text-[#F58220] tracking-wide mb-3 flex items-center gap-2">
                <ShieldCheck className="w-4 h-4" />
                {t.visa.sectionLabel}
              </p>
              <StaggerHeadline
                as="h2"
                text={t.visa.title}
                className="font-display-auto text-3xl sm:text-5xl font-semibold text-[#071B38] mb-3 leading-tight"
              />
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">{t.visa.subtitle}</p>
            </div>
            <a
              href="#contact"
              onClick={() => setMTopic('visa')}
              className="inline-flex items-center gap-2 px-6 py-3.5 bg-[#071B38] text-white text-xs font-semibold hover:bg-[#123B70] transition-colors whitespace-nowrap shrink-0 self-start lg:self-auto"
            >
              <span>{t.visa.cta}</span>
              <ArrowRight className={`w-4 h-4 ${lang === 'ar' ? 'rotate-180' : ''}`} />
            </a>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {t.visa.steps.map((step, idx) => (
              <Reveal key={step.num} delay={idx * 0.08} className="pt-6 border-t border-slate-300">
                <span className="font-mono text-2xl font-medium text-[#D9AD70] tabular-nums block mb-4">
                  {step.num}
                </span>
                <h3 className="text-lg font-semibold text-[#071B38] mb-2">{step.title}</h3>
                <p className="text-sm text-slate-600 leading-relaxed">{step.desc}</p>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* About TRONI — Heritage & Global Reach */}
      <section id="about" className="py-24 sm:py-28 bg-[#071B38] text-white relative overflow-hidden">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <Reveal className="lg:col-span-5 flex flex-col items-center lg:items-start text-center lg:text-start">
            <BrandMark size="lg" showWordmark={false} />
            <h3 className="font-display text-3xl sm:text-4xl text-[#D9AD70] mt-6 mb-2">
              TRONI Tourisme & Voyage
            </h3>
            <p className="text-sm text-white/75 tracking-wide" dir="rtl">
              تروني للسياحة والسفر — اكتشف العالم وانطلق نحو مغامرتك القادمة
            </p>
          </Reveal>

          <div className="lg:col-span-7">
            <p className="text-xs font-semibold text-[#D9AD70] tracking-wide mb-3">{t.about.sectionLabel}</p>
            <StaggerHeadline
              as="h2"
              text={t.about.title}
              className="font-display-auto text-3xl sm:text-5xl font-semibold text-white mb-5 leading-tight"
            />
            <Reveal delay={0.1}>
              <p className="text-base text-white/78 leading-relaxed mb-10 max-w-2xl">{t.about.body}</p>
            </Reveal>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-7 border-t border-white/15">
              {t.about.pillars.map((pillar, idx) => (
                <Reveal key={pillar.title} delay={idx * 0.08}>
                  <h4 className="text-sm font-semibold text-[#D9AD70] mb-1.5">{pillar.title}</h4>
                  <p className="text-xs sm:text-sm text-white/72 leading-relaxed">{pillar.desc}</p>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Honest Testimonials Section */}
      <section id="testimonials" className="py-20 sm:py-24 bg-[#051226] text-white border-y border-white/[0.08]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
          <div className="max-w-2xl mb-12">
            <p className="text-xs font-semibold text-[#D9AD70] tracking-wide mb-3">
              {t.testimonials.sectionLabel}
            </p>
            <h2 className="font-display-auto text-3xl sm:text-4xl font-semibold text-white mb-3 leading-tight">
              {t.testimonials.title}
            </h2>
            <p className="text-sm text-white/70 leading-relaxed">{t.testimonials.notice}</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {t.testimonials.slots.map((slot, idx) => (
              <Reveal key={slot.title} delay={idx * 0.08}>
                <div className="h-full border border-dashed border-[#D9AD70]/30 bg-white/[0.02] p-7">
                  <p className="text-xs text-[#F58220] font-medium mb-3">
                    {t.testimonials.previewLabel}
                  </p>
                  <h3 className="text-lg font-semibold text-white mb-2">{slot.title}</h3>
                  <p className="text-sm text-white/65 leading-relaxed">{slot.desc}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* Animated FAQ Accordion */}
      <section id="faq" className="py-24 sm:py-28 bg-white text-[#071B38] border-b border-slate-200">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-10">
          <div className="text-center mb-14">
            <p className="text-xs font-semibold text-[#F58220] tracking-wide mb-2">{t.faq.sectionLabel}</p>
            <StaggerHeadline as="h2" text={t.faq.title} className="font-display-auto text-3xl sm:text-5xl font-semibold text-[#071B38]" />
          </div>

          <div className="divide-y divide-slate-200 border-y border-slate-200">
            {t.faq.items.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={item.q}>
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : idx)}
                    className="w-full py-6 flex items-center justify-between gap-4 text-start cursor-pointer"
                    aria-expanded={isOpen}
                  >
                    <span className="text-base sm:text-lg font-semibold text-[#071B38]">{item.q}</span>
                    <ChevronDown
                      className={`w-5 h-5 text-[#123B70] shrink-0 transition-transform duration-300 ${
                        isOpen ? 'rotate-180 text-[#F58220]' : ''
                      }`}
                    />
                  </button>
                  <AnimatePresence initial={false}>
                    {isOpen && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: 'auto', opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.28, ease: LUXE_EASE }}
                        className="overflow-hidden"
                      >
                        <p className="pb-6 text-sm sm:text-base text-slate-600 leading-relaxed max-w-3xl">
                          {item.a}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Contact & Direct Advisor Access */}
      <section id="contact" className="py-24 sm:py-28 bg-slate-50 text-[#071B38]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          <div className="lg:col-span-5 space-y-8">
            <div>
              <p className="text-xs font-semibold text-[#F58220] tracking-wide mb-3">{t.contact.sectionLabel}</p>
              <StaggerHeadline as="h2" text={t.contact.title} className="font-display-auto text-3xl sm:text-5xl font-semibold text-[#071B38] mb-3 leading-tight" />
              <p className="text-sm sm:text-base text-slate-600 leading-relaxed">{t.contact.subtitle}</p>
            </div>

            <div className="space-y-3 pt-4 border-t border-slate-200">
              <p className="text-xs font-semibold text-[#123B70] mb-3">{t.contact.phonesLabel}</p>
              {[
                { display: settings.primaryPhone, wa: settings.whatsappPrimary },
                { display: settings.secondaryPhone, wa: settings.whatsappSecondary },
              ].map((num) => (
                <div
                  key={num.display}
                  className="flex flex-wrap items-center justify-between gap-3 bg-[#071B38] text-white px-5 py-4"
                >
                  <span className="font-mono text-lg font-semibold tabular-nums" dir="ltr">
                    {num.display}
                  </span>
                  <div className="flex items-center gap-2">
                    <a
                      href={`tel:${num.display.replace(/\s+/g, '')}`}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 border border-white/25 text-xs font-semibold text-white hover:border-[#D9AD70] transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5" />
                      {t.contact.callBtn}
                    </a>
                    <a
                      href={`https://wa.me/${num.wa}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#F58220] text-white text-xs font-semibold hover:bg-[#ff9134] transition-colors"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      {t.contact.whatsappBtn}
                    </a>
                  </div>
                </div>
              ))}

              <div className="flex items-start gap-3 pt-4 text-sm text-slate-600">
                <MapPin className="w-5 h-5 text-[#F58220] shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-semibold text-[#123B70] mb-0.5">{t.contact.locationLabel}</p>
                  <p>{t.contact.locationValue}</p>
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-7 bg-white border border-slate-200 p-7 sm:p-10 shadow-sm">
            <h3 className="font-display-auto text-2xl sm:text-3xl font-semibold text-[#071B38] mb-6">
              {t.contact.formTitle}
            </h3>

            {mSent ? (
              <div className="py-12 text-center space-y-3 border border-emerald-200 bg-emerald-50/50 p-6">
                <CheckCircle2 className="w-10 h-10 text-emerald-600 mx-auto" />
                <h4 className="text-lg font-semibold text-[#071B38]">{t.contact.sentTitle}</h4>
                <p className="text-sm text-slate-600 max-w-md mx-auto">{t.contact.sentBody}</p>
                <button type="button" onClick={() => setMSent(false)} className="mt-2 px-5 py-2 border border-slate-300 text-xs font-semibold text-[#071B38] cursor-pointer">
                  {t.booking.newRequest}
                </button>
              </div>
            ) : (
              <form onSubmit={submitMessage} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block">
                    <span className="text-xs font-semibold text-[#123B70]">{t.contact.topic}</span>
                    <select value={mTopic} onChange={(e) => setMTopic(e.target.value as MessageTopic)} className="mt-1.5 w-full h-11 px-3 border border-slate-300 text-sm focus:outline-none focus:border-[#123B70]">
                      <option value="general">{t.contact.topics.general}</option>
                      <option value="visa">{t.contact.topics.visa}</option>
                      <option value="group">{t.contact.topics.group}</option>
                      <option value="partnership">{t.contact.topics.partnership}</option>
                    </select>
                  </label>
                  <label className="block">
                    <span className="text-xs font-semibold text-[#123B70]">{t.flights.fullName} *</span>
                    <input type="text" required maxLength={LIMITS.NAME_MAX} value={mName} onChange={(e) => setMName(e.target.value)} className="mt-1.5 w-full h-11 px-3 border border-slate-300 text-sm focus:outline-none focus:border-[#123B70]" />
                  </label>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <label className="block">
                    <span className="text-xs font-semibold text-[#123B70]">{t.flights.phone} *</span>
                    <input type="tel" required maxLength={LIMITS.PHONE_MAX} value={mPhone} onChange={(e) => setMPhone(e.target.value)} dir="ltr" className="mt-1.5 w-full h-11 px-3 border border-slate-300 text-sm tabular-nums focus:outline-none focus:border-[#123B70]" />
                  </label>
                  <label className="block">
                    <span className="text-xs font-semibold text-[#123B70]">{t.flights.email}</span>
                    <input type="email" maxLength={LIMITS.EMAIL_MAX} value={mEmail} onChange={(e) => setMEmail(e.target.value)} dir="ltr" className="mt-1.5 w-full h-11 px-3 border border-slate-300 text-sm focus:outline-none focus:border-[#123B70]" />
                  </label>
                </div>

                <label className="block">
                  <span className="text-xs font-semibold text-[#123B70]">{t.contact.subject} *</span>
                  <input type="text" required maxLength={LIMITS.SUBJECT_MAX} value={mSubject} onChange={(e) => setMSubject(e.target.value)} className="mt-1.5 w-full h-11 px-3 border border-slate-300 text-sm focus:outline-none focus:border-[#123B70]" />
                </label>

                <label className="block">
                  <span className="text-xs font-semibold text-[#123B70]">{t.contact.message} *</span>
                  <textarea rows={4} required maxLength={LIMITS.MESSAGE_MAX} value={mBody} onChange={(e) => setMBody(e.target.value)} className="mt-1.5 w-full p-3 border border-slate-300 text-sm focus:outline-none focus:border-[#123B70]" />
                </label>

                {mErr && <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-2">{mErr}</p>}

                <MagneticButton
                  type="submit"
                  disabled={mBusy}
                  className="px-8 py-3.5 bg-[#F58220] text-white text-sm font-semibold hover:bg-[#ff9134] disabled:opacity-60 transition-colors cursor-pointer"
                >
                  {mBusy ? t.flights.submitting : t.contact.sendBtn}
                </MagneticButton>
              </form>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
