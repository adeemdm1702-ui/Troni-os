import { useMemo, useRef, useState, type FormEvent } from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion';
import {
  ArrowDown,
  ArrowRight,
  Calendar,
  Compass,
  MapPin,
  Minus,
  Plus,
  Search,
  Users,
} from 'lucide-react';
import {
  FlightRouteCanvas,
  LUXE_EASE,
  MagneticButton,
  StaggerHeadline,
} from './MotionPrimitives';
import { TRANSLATIONS } from '../lib/i18n';
import type { Destination, Language, SiteSettings, TravelType } from '../lib/types';

interface HeroSectionProps {
  lang: Language;
  settings: SiteSettings;
  destinations: Destination[];
  onQuickSearch: (preset: {
    destination: string;
    departureDate: string;
    returnDate: string;
    travelers: number;
    travelType: TravelType;
  }) => void;
}

const HERO_IMAGE = '/src/assets/images/hero_voyage_cinematic_1798217258329.jpg';

const ROUTE_WAYPOINTS = [
  { code: 'IST', name: 'Istanbul & Bosphorus', label: 'Istanbul', coords: '41.0° N' },
  { code: 'DXB', name: 'Dubai & Marina', label: 'Dubai', coords: '25.2° N' },
  { code: 'DJA', name: 'Djanet & Tassili', label: 'Djanet', coords: '24.5° N' },
  { code: 'TUN', name: 'Sidi Bou Said & Coast', label: 'Tunisia', coords: '36.8° N' },
  { code: 'KUL', name: 'Kuala Lumpur & Islands', label: 'Malaysia', coords: '3.1° N' },
  { code: 'EUR', name: 'Classic Europe Capitals', label: 'Europe', coords: '48.8° N' },
];

export function HeroSection({
  lang,
  settings,
  destinations,
  onQuickSearch,
}: HeroSectionProps) {
  const t = TRANSLATIONS[lang];
  const prefersReduced = useReducedMotion();
  const sectionRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const bgY = useTransform(scrollYProgress, [0, 1], ['0%', '18%']);
  const bgScale = useTransform(scrollYProgress, [0, 1], [1.02, 1.12]);
  const copyY = useTransform(scrollYProgress, [0, 1], ['0%', '-12%']);
  const copyOpacity = useTransform(scrollYProgress, [0, 0.72], [1, 0.15]);

  const [heroImgFailed, setHeroImgFailed] = useState(false);
  const [queryText, setQueryText] = useState('');
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [activeWaypoint, setActiveWaypoint] = useState('IST');

  const [departureDate, setDepartureDate] = useState('');
  const [returnDate, setReturnDate] = useState('');
  const [travelers, setTravelers] = useState(2);
  const [travelType, setTravelType] = useState<TravelType>('leisure');

  const headline =
    lang === 'ar'
      ? settings.heroHeadlineAr
      : lang === 'fr'
        ? settings.heroHeadlineFr
        : settings.heroHeadlineEn;

  const subtitle =
    lang === 'ar'
      ? settings.heroSubtitleAr
      : lang === 'fr'
        ? settings.heroSubtitleFr
        : settings.heroSubtitleEn;

  const secondarySlogan =
    lang === 'ar' ? 'Explore Beyond Borders' : 'اكتشف العالم وانطلق نحو مغامرتك القادمة';

  const autocompleteItems = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return destinations.filter((d) => {
      if (!q) return true;
      return (
        d.nameEn.toLowerCase().includes(q) ||
        d.nameFr.toLowerCase().includes(q) ||
        d.nameAr.toLowerCase().includes(q) ||
        d.countryEn.toLowerCase().includes(q)
      );
    });
  }, [destinations, queryText]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onQuickSearch({
      destination: queryText.trim() || destinations[0]?.nameEn || 'Istanbul & Bosphorus',
      departureDate,
      returnDate,
      travelers,
      travelType,
    });
  };

  const selectWaypoint = (wp: (typeof ROUTE_WAYPOINTS)[number]) => {
    setActiveWaypoint(wp.code);
    setQueryText(wp.name);
    setShowSuggestions(false);
  };

  return (
    <section
      ref={sectionRef}
      id="home"
      className="relative min-h-[calc(100vh-6rem)] flex flex-col justify-between bg-[#051226] text-white overflow-hidden"
    >
      {/* Parallax Cinematic Backdrop */}
      <motion.div
        style={prefersReduced ? undefined : { y: bgY, scale: bgScale }}
        className="absolute inset-0 will-change-transform"
      >
        {!heroImgFailed ? (
          <img
            src={HERO_IMAGE}
            alt="Luxury Mediterranean twilight coastline with commercial aircraft contrail"
            referrerPolicy="no-referrer"
            onError={() => setHeroImgFailed(true)}
            className="w-full h-full object-cover object-center"
          />
        ) : (
          <div className="w-full h-full bg-gradient-to-br from-[#051226] via-[#123B70] to-[#071B38]" />
        )}
        {/* Multi-layered editorial scrims for rich contrast & depth */}
        <div
          className="absolute inset-0 bg-gradient-to-b from-[#051226]/75 via-[#071B38]/40 to-[#051226]"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#051226]/85 via-[#071B38]/35 to-transparent"
          aria-hidden="true"
        />
        <div
          className="absolute inset-0 bg-[radial-gradient(ellipse_at_70%_25%,rgba(245,130,32,0.16),transparent_55%)]"
          aria-hidden="true"
        />
      </motion.div>

      {/* Curved Great-Circle Flight Trajectory Canvas */}
      <div className="pointer-events-none absolute inset-x-0 top-12 lg:top-20 opacity-65 overflow-hidden">
        <FlightRouteCanvas className="w-full max-w-[1440px] mx-auto h-52 sm:h-72 lg:h-96" />
      </div>

      {/* Main Content Grid */}
      <motion.div
        style={prefersReduced ? undefined : { y: copyY, opacity: copyOpacity }}
        className="relative z-10 max-w-[1440px] mx-auto w-full px-4 sm:px-6 lg:px-10 pt-16 sm:pt-24 lg:pt-28 pb-10 grid grid-cols-1 lg:grid-cols-12 gap-10 items-end"
      >
        <div className="lg:col-span-8">
          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: LUXE_EASE }}
            className="flex items-center flex-wrap gap-2.5 text-xs sm:text-[13px] text-[#D9AD70] tracking-wide mb-6"
          >
            <span className="font-semibold">{t.hero.eyebrow}</span>
            <span className="text-white/30" aria-hidden="true">·</span>
            <span className="text-white/80">{t.demoNoticeShort}</span>
          </motion.div>

          <StaggerHeadline
            as="h1"
            text={headline}
            delay={0.18}
            className={`font-display-auto font-semibold text-white tracking-tight leading-[1.02] mb-5 ${
              lang === 'ar'
                ? 'text-4xl sm:text-5xl lg:text-[4.25rem] leading-[1.2]'
                : 'text-[clamp(2.9rem,6.2vw,5.6rem)]'
            }`}
          />

          <motion.p
            initial={prefersReduced ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.48, duration: 0.7, ease: LUXE_EASE }}
            className={`text-lg sm:text-xl text-[#D9AD70] mb-6 ${
              lang === 'ar' ? 'font-display tracking-[0.14em]' : 'font-medium'
            }`}
            dir={lang === 'ar' ? 'ltr' : 'rtl'}
          >
            {secondarySlogan}
          </motion.p>

          <motion.p
            initial={prefersReduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.62, duration: 0.72, ease: LUXE_EASE }}
            className="text-sm sm:text-base lg:text-lg text-white/82 leading-relaxed max-w-2xl mb-9"
          >
            {subtitle}
          </motion.p>

          <motion.div
            initial={prefersReduced ? false : { opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.75, duration: 0.72, ease: LUXE_EASE }}
            className="flex flex-wrap items-center gap-4"
          >
            <MagneticButton
              onClick={() =>
                onQuickSearch({
                  destination: queryText || '',
                  departureDate,
                  returnDate,
                  travelers,
                  travelType,
                })
              }
              className="group inline-flex items-center gap-3 px-8 py-4 bg-[#F58220] text-white text-sm font-semibold tracking-wide hover:bg-[#ff9134] transition-colors cursor-pointer shadow-[0_14px_38px_rgba(245,130,32,0.34)]"
            >
              <span>{t.hero.requestBtn}</span>
              <ArrowRight
                className={`w-4 h-4 transition-transform duration-300 group-hover:translate-x-1 ${
                  lang === 'ar' ? 'rotate-180 group-hover:-translate-x-1' : ''
                }`}
              />
            </MagneticButton>

            <a
              href="#destinations"
              className="inline-flex items-center gap-2.5 px-7 py-4 glass-dark-subtle text-white text-sm font-semibold tracking-wide hover:border-[#D9AD70]/60 hover:bg-white/[0.09] transition-colors"
            >
              <Compass className="w-4 h-4 text-[#D9AD70]" />
              <span>{t.hero.exploreBtn}</span>
            </a>
          </motion.div>
        </div>

        {/* Floating Interactive Destination Waypoints */}
        <motion.div
          initial={prefersReduced ? false : { opacity: 0, x: 24 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.65, duration: 0.8, ease: LUXE_EASE }}
          className="hidden lg:flex lg:col-span-4 flex-col items-end gap-2"
        >
          <p className="text-[11px] font-mono text-[#D9AD70]/80 tracking-wider mb-1">
            ACTIVE SHOWCASE ROUTES · FROM ALG
          </p>
          <div className="w-full max-w-xs glass-dark p-2 divide-y divide-white/[0.06]">
            {ROUTE_WAYPOINTS.map((wp) => {
              const selected = activeWaypoint === wp.code;
              return (
                <button
                  key={wp.code}
                  type="button"
                  onClick={() => selectWaypoint(wp)}
                  className={`w-full px-3.5 py-2.5 flex items-center justify-between text-xs transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#123B70]/70 text-white'
                      : 'text-white/75 hover:bg-white/[0.05] hover:text-white'
                  }`}
                >
                  <span className="inline-flex items-center gap-2.5">
                    <span className={`font-mono font-semibold ${selected ? 'text-[#F58220]' : 'text-[#D9AD70]'}`}>
                      {wp.code}
                    </span>
                    <span className="font-medium">{wp.label}</span>
                  </span>
                  <span className="font-mono text-[10px] text-white/45 tabular-nums">
                    {wp.coords}
                  </span>
                </button>
              );
            })}
          </div>
        </motion.div>
      </motion.div>

      {/* Glassmorphic Interactive Booking Search Panel */}
      <motion.div
        initial={prefersReduced ? false : { opacity: 0, y: 28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.88, duration: 0.78, ease: LUXE_EASE }}
        className="relative z-20 max-w-[1440px] mx-auto w-full px-4 sm:px-6 lg:px-10 pb-8 sm:pb-10"
      >
        <form
          onSubmit={handleSubmit}
          className="glass-dark p-4 sm:p-5 shadow-[0_24px_70px_rgba(0,0,0,0.5)] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3.5 items-end"
        >
          {/* Destination Autocomplete */}
          <div className="lg:col-span-3 relative">
            <label htmlFor="hero-search-dest" className="block text-[11px] font-semibold text-[#D9AD70] mb-1.5 flex items-center gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-[#F58220]" />
              {t.hero.searchDest}
            </label>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-white/45 absolute start-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                id="hero-search-dest"
                type="text"
                value={queryText}
                onFocus={() => setShowSuggestions(true)}
                onBlur={() => setTimeout(() => setShowSuggestions(false), 160)}
                onChange={(e) => {
                  setQueryText(e.target.value);
                  setShowSuggestions(true);
                }}
                placeholder={t.hero.searchDestPlaceholder}
                className="w-full h-11 ps-9 pe-3 bg-[#051226]/75 border border-white/15 text-sm text-white placeholder:text-white/45 focus:outline-none focus:border-[#F58220] transition-colors"
                autoComplete="off"
              />
            </div>

            <AnimatePresence>
              {showSuggestions && autocompleteItems.length > 0 && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 6 }}
                  transition={{ duration: 0.18 }}
                  className="absolute bottom-full mb-2 inset-x-0 bg-[#071B38] border border-[#D9AD70]/30 shadow-2xl z-30 max-h-60 overflow-y-auto luxe-scrollbar"
                >
                  {autocompleteItems.map((dest) => {
                    const label = lang === 'ar' ? dest.nameAr : lang === 'fr' ? dest.nameFr : dest.nameEn;
                    const country = lang === 'ar' ? dest.countryAr : lang === 'fr' ? dest.countryFr : dest.countryEn;
                    return (
                      <button
                        key={dest.id}
                        type="button"
                        onMouseDown={(e) => e.preventDefault()}
                        onClick={() => {
                          setQueryText(dest.nameEn);
                          setShowSuggestions(false);
                        }}
                        className="w-full px-3.5 py-2.5 text-start flex items-center justify-between text-xs text-white/90 hover:bg-[#123B70] transition-colors cursor-pointer"
                      >
                        <span className="font-medium">{label}</span>
                        <span className="text-[#D9AD70]/80">{country}</span>
                      </button>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="lg:col-span-2">
            <label htmlFor="hero-search-depart" className="block text-[11px] font-semibold text-[#D9AD70] mb-1.5 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#F58220]" />
              {t.hero.searchDepart}
            </label>
            <input
              id="hero-search-depart"
              type="date"
              value={departureDate}
              onChange={(e) => setDepartureDate(e.target.value)}
              className="w-full h-11 px-3 bg-[#051226]/75 border border-white/15 text-sm text-white [color-scheme:dark] focus:outline-none focus:border-[#F58220] tabular-nums"
            />
          </div>

          <div className="lg:col-span-2">
            <label htmlFor="hero-search-return" className="block text-[11px] font-semibold text-[#D9AD70] mb-1.5 flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-[#F58220]" />
              {t.hero.searchReturn}
            </label>
            <input
              id="hero-search-return"
              type="date"
              value={returnDate}
              onChange={(e) => setReturnDate(e.target.value)}
              className="w-full h-11 px-3 bg-[#051226]/75 border border-white/15 text-sm text-white [color-scheme:dark] focus:outline-none focus:border-[#F58220] tabular-nums"
            />
          </div>

          {/* Interactive Traveler Stepper */}
          <div className="lg:col-span-2">
            <label className="block text-[11px] font-semibold text-[#D9AD70] mb-1.5 flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5 text-[#F58220]" />
              {t.hero.searchTravelers}
            </label>
            <div className="h-11 bg-[#051226]/75 border border-white/15 flex items-center justify-between px-2">
              <button
                type="button"
                aria-label="Decrease travelers"
                onClick={() => setTravelers((v) => Math.max(1, v - 1))}
                className="w-8 h-8 flex items-center justify-center text-white/75 hover:text-[#F58220] cursor-pointer"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <span className="text-sm font-semibold text-white tabular-nums">{travelers}</span>
              <button
                type="button"
                aria-label="Increase travelers"
                onClick={() => setTravelers((v) => Math.min(20, v + 1))}
                className="w-8 h-8 flex items-center justify-center text-white/75 hover:text-[#F58220] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-1">
            <label htmlFor="hero-search-type" className="block text-[11px] font-semibold text-[#D9AD70] mb-1.5">
              {t.hero.searchType}
            </label>
            <select
              id="hero-search-type"
              value={travelType}
              onChange={(e) => setTravelType(e.target.value as TravelType)}
              className="w-full h-11 px-2 bg-[#051226]/75 border border-white/15 text-xs text-white focus:outline-none focus:border-[#F58220]"
            >
              <option value="leisure">{t.booking.types.leisure}</option>
              <option value="family">{t.booking.types.family}</option>
              <option value="honeymoon">{t.booking.types.honeymoon}</option>
              <option value="business">{t.booking.types.business}</option>
              <option value="domestic">{t.booking.types.domestic}</option>
            </select>
          </div>

          <div className="lg:col-span-2">
            <button
              type="submit"
              className="w-full h-11 px-4 bg-[#F58220] text-white text-xs font-semibold tracking-wide hover:bg-[#ff9134] transition-colors whitespace-nowrap cursor-pointer"
            >
              {t.hero.searchSubmit}
            </button>
          </div>
        </form>

        {/* Quiet scroll indicator */}
        <div className="hidden sm:flex items-center justify-between mt-5 text-[11px] text-white/45 font-mono">
          <span>36.7538° N · 3.0588° E — ALGIERS</span>
          <a href="#destinations" className="inline-flex items-center gap-1.5 hover:text-[#D9AD70] transition-colors">
            <span>Scroll to explore</span>
            <motion.span
              animate={prefersReduced ? undefined : { y: [0, 4, 0] }}
              transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            >
              <ArrowDown className="w-3.5 h-3.5 text-[#D9AD70]" />
            </motion.span>
          </a>
        </div>
      </motion.div>
    </section>
  );
}
