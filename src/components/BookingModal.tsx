import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { Check, CheckCircle2, Copy, Info, Minus, Plus, Search, X } from 'lucide-react';
import { LUXE_EASE } from './MotionPrimitives';
import {
  db,
  generateReferenceCode,
  handleFirestoreError,
  makeSafeDocId,
  OperationType,
} from '../lib/firebase';
import { TRANSLATIONS } from '../lib/i18n';
import {
  clampNumber,
  LIMITS,
  PATTERNS,
  sanitizeString,
  type DataMode,
  type Destination,
  type Language,
  type TravelType,
} from '../lib/types';

export interface BookingPreset {
  destination?: string;
  departureDate?: string;
  returnDate?: string;
  travelers?: number;
  travelType?: TravelType;
  notes?: string;
}

interface BookingModalProps {
  open: boolean;
  preset: BookingPreset;
  lang: Language;
  destinations: Destination[];
  defaultMode: DataMode;
  onClose: () => void;
}

export function BookingModal({
  open,
  preset,
  lang,
  destinations,
  defaultMode,
  onClose,
}: BookingModalProps) {
  const t = TRANSLATIONS[lang];

  const [destination, setDestination] = useState('');
  const [showDestMenu, setShowDestMenu] = useState(false);
  const [departureDate, setDepartureDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [travelers, setTravelers] = useState(2);
  const [travelType, setTravelType] = useState<TravelType>('leisure');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [notes, setNotes] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [confirmedRef, setConfirmedRef] = useState('');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    if (open) {
      setDestination(preset.destination || destinations[0]?.nameEn || 'Istanbul & Bosphorus');
      setDepartureDate(preset.departureDate || new Date(Date.now() + 14 * 86400000).toISOString().slice(0, 10));
      setReturnDate(preset.returnDate || '');
      setTravelers(clampNumber(preset.travelers || 2, 1, LIMITS.MAX_TRAVELERS));
      setTravelType(preset.travelType || 'leisure');
      setNotes(preset.notes || '');
      setErrorMsg('');
      setConfirmedRef('');
      setCopied(false);
    }
  }, [open, preset, destinations]);

  const filteredDests = useMemo(() => {
    const q = destination.trim().toLowerCase();
    return destinations.filter((d) => {
      if (!q) return true;
      return (
        d.nameEn.toLowerCase().includes(q) ||
        d.nameFr.toLowerCase().includes(q) ||
        d.nameAr.toLowerCase().includes(q) ||
        d.countryEn.toLowerCase().includes(q)
      );
    });
  }, [destinations, destination]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const cleanName = sanitizeString(fullName, LIMITS.NAME_MAX);
    const cleanPhone = sanitizeString(phone, LIMITS.PHONE_MAX);
    const cleanEmail = sanitizeString(email, LIMITS.EMAIL_MAX);
    const cleanDest = sanitizeString(destination, 120);
    const cleanNotes = sanitizeString(notes, LIMITS.NOTES_MAX);

    if (cleanName.length < 2 || cleanDest.length < 2 || !departureDate) {
      setErrorMsg(t.validation.required);
      return;
    }
    if (cleanPhone.length < 8) {
      setErrorMsg(t.validation.phone);
      return;
    }
    if (cleanEmail && !PATTERNS.EMAIL.test(cleanEmail)) {
      setErrorMsg(t.validation.email);
      return;
    }

    setSubmitting(true);
    const refCode = generateReferenceCode('TRN');
    const docId = makeSafeDocId('bk');

    try {
      await setDoc(doc(db, 'bookings', docId), {
        referenceCode: refCode,
        destination: cleanDest,
        departureDate,
        returnDate: returnDate || '',
        travelers: clampNumber(Number(travelers), 1, LIMITS.MAX_TRAVELERS),
        travelType,
        fullName: cleanName,
        phone: cleanPhone,
        email: cleanEmail,
        notes: cleanNotes,
        status: 'pending',
        dataMode: defaultMode,
        language: lang,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      setConfirmedRef(refCode);
    } catch (error) {
      setErrorMsg(t.validation.errorGeneric);
      handleFirestoreError(error, OperationType.CREATE, `bookings/${docId}`);
    } finally {
      setSubmitting(false);
    }
  };

  const copyReference = async () => {
    if (!confirmedRef) return;
    try {
      await navigator.clipboard.writeText(confirmedRef);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="booking-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#040c18]/80 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-labelledby="booking-modal-title"
          onClick={onClose}
        >
          <motion.div
            key="booking-dialog"
            initial={{ opacity: 0, scale: 0.96, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.36, ease: LUXE_EASE }}
            className="bg-[#071B38] text-white max-w-xl w-full max-h-[92vh] overflow-y-auto luxe-scrollbar shadow-[0_32px_90px_rgba(0,0,0,0.65)] border border-[#D9AD70]/30"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="bg-[#051226] px-6 sm:px-8 py-6 border-b border-white/10 flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-mono text-[#D9AD70] tracking-wider mb-1">
                  TRONI RESERVATION DESK
                </p>
                <h2 id="booking-modal-title" className="font-display-auto text-2xl sm:text-3xl font-semibold text-white">
                  {t.booking.title}
                </h2>
                <p className="text-xs text-white/65 mt-1">{t.booking.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close booking dialog"
                className="w-9 h-9 border border-white/15 flex items-center justify-center text-white/75 hover:border-[#F58220] hover:text-[#F58220] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 sm:p-8">
              {confirmedRef ? (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="text-center py-6 space-y-5"
                >
                  <div className="w-16 h-16 rounded-full bg-emerald-500/15 border border-emerald-400/40 flex items-center justify-center mx-auto">
                    <CheckCircle2 className="w-8 h-8 text-emerald-400" />
                  </div>
                  <h3 className="font-display-auto text-3xl font-semibold text-white">
                    {t.booking.confirmedTitle}
                  </h3>
                  <p className="text-sm text-white/75 max-w-md mx-auto leading-relaxed">
                    {t.booking.confirmedBody}
                  </p>
                  <div className="inline-flex items-center gap-4 px-6 py-3.5 bg-[#051226] border border-[#D9AD70]/40">
                    <div className="text-start">
                      <p className="text-[10px] font-mono text-[#D9AD70] uppercase tracking-wider">
                        {t.booking.referenceLabel}
                      </p>
                      <p className="font-mono text-xl font-semibold text-white tracking-widest tabular-nums">
                        {confirmedRef}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={copyReference}
                      className="w-9 h-9 border border-white/15 flex items-center justify-center text-white/80 hover:border-[#D9AD70] hover:text-[#D9AD70] cursor-pointer"
                      aria-label="Copy reference code"
                    >
                      {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                  <div className="flex items-center justify-center gap-3 pt-4">
                    <button
                      type="button"
                      onClick={() => {
                        setConfirmedRef('');
                        setNotes('');
                      }}
                      className="px-5 py-2.5 border border-white/20 text-xs font-semibold text-white hover:border-[#D9AD70] cursor-pointer"
                    >
                      {t.booking.newRequest}
                    </button>
                    <button
                      type="button"
                      onClick={onClose}
                      className="px-6 py-2.5 bg-[#F58220] text-white text-xs font-semibold hover:bg-[#ff9134] cursor-pointer"
                    >
                      {t.booking.close}
                    </button>
                  </div>
                </motion.div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  {defaultMode === 'demo' && (
                    <div className="flex items-start gap-2.5 p-3.5 bg-[#D9AD70]/10 border border-[#D9AD70]/30 text-xs text-[#D9AD70] leading-relaxed">
                      <Info className="w-4 h-4 text-[#F58220] shrink-0 mt-0.5" />
                      <span>{t.demoRequestBanner}</span>
                    </div>
                  )}

                  {/* Destination Autocomplete */}
                  <div className="relative">
                    <label htmlFor="bk-dest" className="block text-[11px] font-semibold text-[#D9AD70] mb-1.5">
                      {t.booking.destination} *
                    </label>
                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-white/40 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                      <input
                        id="bk-dest"
                        type="text"
                        required
                        maxLength={120}
                        value={destination}
                        onFocus={() => setShowDestMenu(true)}
                        onBlur={() => setTimeout(() => setShowDestMenu(false), 160)}
                        onChange={(e) => {
                          setDestination(e.target.value);
                          setShowDestMenu(true);
                        }}
                        autoComplete="off"
                        className="w-full h-11 ps-9 pe-3 bg-[#051226] border border-white/15 text-sm text-white focus:outline-none focus:border-[#F58220]"
                      />
                    </div>
                    {showDestMenu && filteredDests.length > 0 && (
                      <div className="absolute top-full mt-1 inset-x-0 bg-[#051226] border border-[#D9AD70]/35 shadow-2xl z-20 max-h-44 overflow-y-auto luxe-scrollbar">
                        {filteredDests.map((d) => {
                          const label = lang === 'ar' ? d.nameAr : lang === 'fr' ? d.nameFr : d.nameEn;
                          return (
                            <button
                              key={d.id}
                              type="button"
                              onMouseDown={(e) => e.preventDefault()}
                              onClick={() => {
                                setDestination(d.nameEn);
                                setShowDestMenu(false);
                              }}
                              className="w-full px-3.5 py-2 text-start text-xs text-white/90 hover:bg-[#123B70] flex justify-between cursor-pointer"
                            >
                              <span>{label}</span>
                              <span className="text-[#D9AD70]/75">{d.countryEn}</span>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="bk-depart" className="block text-[11px] font-semibold text-[#D9AD70] mb-1.5">
                        {t.booking.departure} *
                      </label>
                      <input
                        id="bk-depart"
                        type="date"
                        required
                        value={departureDate}
                        onChange={(e) => setDepartureDate(e.target.value)}
                        className="w-full h-11 px-3 bg-[#051226] border border-white/15 text-sm text-white [color-scheme:dark] focus:outline-none focus:border-[#F58220] tabular-nums"
                      />
                    </div>
                    <div>
                      <label htmlFor="bk-return" className="block text-[11px] font-semibold text-[#D9AD70] mb-1.5">
                        {t.booking.return}
                      </label>
                      <input
                        id="bk-return"
                        type="date"
                        value={returnDate}
                        onChange={(e) => setReturnDate(e.target.value)}
                        className="w-full h-11 px-3 bg-[#051226] border border-white/15 text-sm text-white [color-scheme:dark] focus:outline-none focus:border-[#F58220] tabular-nums"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-[11px] font-semibold text-[#D9AD70] mb-1.5">
                        {t.booking.travelers} *
                      </label>
                      <div className="h-11 bg-[#051226] border border-white/15 flex items-center justify-between px-2">
                        <button
                          type="button"
                          onClick={() => setTravelers((v) => Math.max(1, v - 1))}
                          className="w-8 h-8 flex items-center justify-center text-white/75 hover:text-[#F58220] cursor-pointer"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="text-sm font-semibold tabular-nums">{travelers}</span>
                        <button
                          type="button"
                          onClick={() => setTravelers((v) => Math.min(LIMITS.MAX_TRAVELERS, v + 1))}
                          className="w-8 h-8 flex items-center justify-center text-white/75 hover:text-[#F58220] cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    <div>
                      <label htmlFor="bk-type" className="block text-[11px] font-semibold text-[#D9AD70] mb-1.5">
                        {t.booking.type} *
                      </label>
                      <select
                        id="bk-type"
                        value={travelType}
                        onChange={(e) => setTravelType(e.target.value as TravelType)}
                        className="w-full h-11 px-3 bg-[#051226] border border-white/15 text-sm text-white focus:outline-none focus:border-[#F58220]"
                      >
                        <option value="leisure">{t.booking.types.leisure}</option>
                        <option value="family">{t.booking.types.family}</option>
                        <option value="honeymoon">{t.booking.types.honeymoon}</option>
                        <option value="business">{t.booking.types.business}</option>
                        <option value="domestic">{t.booking.types.domestic}</option>
                        <option value="umrah_inquiry">{t.booking.types.umrah_inquiry}</option>
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="bk-name" className="block text-[11px] font-semibold text-[#D9AD70] mb-1.5">
                        {t.booking.fullName} *
                      </label>
                      <input
                        id="bk-name"
                        type="text"
                        required
                        maxLength={LIMITS.NAME_MAX}
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="w-full h-11 px-3 bg-[#051226] border border-white/15 text-sm text-white focus:outline-none focus:border-[#F58220]"
                      />
                    </div>
                    <div>
                      <label htmlFor="bk-phone" className="block text-[11px] font-semibold text-[#D9AD70] mb-1.5">
                        {t.booking.phone} *
                      </label>
                      <input
                        id="bk-phone"
                        type="tel"
                        required
                        maxLength={LIMITS.PHONE_MAX}
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        placeholder="0672..."
                        className="w-full h-11 px-3 bg-[#051226] border border-white/15 text-sm text-white focus:outline-none focus:border-[#F58220] tabular-nums"
                        dir="ltr"
                      />
                    </div>
                  </div>

                  <div>
                    <label htmlFor="bk-email" className="block text-[11px] font-semibold text-[#D9AD70] mb-1.5">
                      {t.booking.email}
                    </label>
                    <input
                      id="bk-email"
                      type="email"
                      maxLength={LIMITS.EMAIL_MAX}
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full h-11 px-3 bg-[#051226] border border-white/15 text-sm text-white focus:outline-none focus:border-[#F58220]"
                      dir="ltr"
                    />
                  </div>

                  <div>
                    <label htmlFor="bk-notes" className="block text-[11px] font-semibold text-[#D9AD70] mb-1.5">
                      {t.booking.notes}
                    </label>
                    <textarea
                      id="bk-notes"
                      rows={3}
                      maxLength={LIMITS.NOTES_MAX}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      className="w-full p-3 bg-[#051226] border border-white/15 text-sm text-white focus:outline-none focus:border-[#F58220]"
                    />
                  </div>

                  {errorMsg && (
                    <p className="text-xs font-medium text-red-200 bg-red-950/60 border border-red-400/35 px-3 py-2">
                      {errorMsg}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 bg-[#F58220] text-white text-sm font-semibold hover:bg-[#ff9134] disabled:opacity-60 transition-colors cursor-pointer"
                  >
                    {submitting ? t.booking.submitting : t.booking.submit}
                  </button>
                </form>
              )}
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
