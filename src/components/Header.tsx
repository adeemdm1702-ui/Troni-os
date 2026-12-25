import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Globe, Lock, Menu, Phone, X } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { LUXE_EASE } from './MotionPrimitives';
import { TRANSLATIONS } from '../lib/i18n';
import type { Language, SiteSettings } from '../lib/types';

interface HeaderProps {
  lang: Language;
  onChangeLang: (lang: Language) => void;
  onOpenBooking: (presetDest?: string) => void;
  onOpenAdmin: () => void;
  settings: SiteSettings;
}

export function Header({
  lang,
  onChangeLang,
  onOpenBooking,
  onOpenAdmin,
  settings,
}: HeaderProps) {
  const t = TRANSLATIONS[lang];
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navItems = [
    { href: '#destinations', label: t.nav.destinations },
    { href: '#packages', label: t.nav.packages },
    { href: '#concierge', label: `${t.nav.flights} & ${t.nav.hotels}` },
    { href: '#visa', label: t.nav.visa },
    { href: '#contact', label: t.nav.contact },
  ];

  const announcement =
    lang === 'ar'
      ? settings.announcementAr
      : lang === 'fr'
        ? settings.announcementFr
        : settings.announcementEn;

  return (
    <>
      {/* Slim non-sticky utility ribbon */}
      <div className="bg-[#040e1f] text-white/75 text-[11px] border-b border-white/[0.07]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-9 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3.5 min-w-0">
            <a
              href={`tel:${settings.primaryPhone.replace(/\s+/g, '')}`}
              className="inline-flex items-center gap-1.5 hover:text-[#D9AD70] transition-colors whitespace-nowrap shrink-0 tabular-nums"
              dir="ltr"
            >
              <Phone className="w-3 h-3 text-[#D9AD70]" />
              {settings.primaryPhone}
            </a>
            <span className="hidden sm:inline text-white/20" aria-hidden="true">·</span>
            <a
              href={`tel:${settings.secondaryPhone.replace(/\s+/g, '')}`}
              className="hidden sm:inline hover:text-[#D9AD70] transition-colors whitespace-nowrap shrink-0 tabular-nums"
              dir="ltr"
            >
              {settings.secondaryPhone}
            </a>
            {announcement && (
              <>
                <span className="hidden xl:inline text-white/20" aria-hidden="true">|</span>
                <span className="hidden xl:inline text-[#D9AD70]/85 truncate max-w-md">
                  {announcement}
                </span>
              </>
            )}
          </div>

          <div className="flex items-center gap-3.5 shrink-0">
            <div className="inline-flex items-center gap-0.5" role="group" aria-label="Language selector">
              <Globe className="w-3 h-3 text-[#D9AD70] me-1" aria-hidden="true" />
              {(['en', 'fr', 'ar'] as Language[]).map((code) => (
                <button
                  key={code}
                  type="button"
                  onClick={() => onChangeLang(code)}
                  className={`px-1.5 py-0.5 text-[11px] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    lang === code
                      ? 'text-[#F58220] font-semibold'
                      : 'text-white/60 hover:text-white'
                  }`}
                >
                  {code === 'en' ? 'EN' : code === 'fr' ? 'FR' : 'عربي'}
                </button>
              ))}
            </div>
            <span className="text-white/15" aria-hidden="true">|</span>
            <button
              type="button"
              onClick={onOpenAdmin}
              className="inline-flex items-center gap-1 text-white/75 hover:text-[#D9AD70] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Lock className="w-3 h-3" aria-hidden="true" />
              {t.nav.admin}
            </button>
          </div>
        </div>
      </div>

      {/* Primary Sticky Header — Strict 3-zone Top Bar Contract */}
      <header
        className={`sticky top-0 z-40 transition-all duration-300 border-b ${
          scrolled
            ? 'bg-[#051226]/92 backdrop-blur-xl border-[#D9AD70]/20 shadow-[0_12px_40px_rgba(0,0,0,0.35)]'
            : 'bg-[#071B38]/78 backdrop-blur-md border-white/[0.08]'
        }`}
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Brand mark */}
          <a
            href="#home"
            className="whitespace-nowrap shrink-0 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#F58220]"
          >
            <BrandMark size="sm" lightText label={t.brand} />
          </a>

          {/* Zone 2: 5 concise single-line nav links */}
          <nav
            className="hidden lg:flex items-center gap-8 text-[13px] font-medium tracking-wide text-white/85"
            aria-label="Primary navigation"
          >
            {navItems.map((item) => (
              <a
                key={item.href}
                href={item.href}
                className="whitespace-nowrap shrink-0 hover:text-[#D9AD70] transition-colors relative py-1 after:content-[''] after:absolute after:bottom-0 after:inset-x-0 after:h-[1px] after:bg-[#F58220] after:scale-x-0 hover:after:scale-x-100 after:transition-transform after:duration-300 after:origin-center"
              >
                {item.label}
              </a>
            ))}
          </nav>

          {/* Zone 3: 1 primary CTA */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              type="button"
              onClick={() => onOpenBooking()}
              className="hidden sm:inline-flex items-center justify-center px-5 py-2.5 bg-[#F58220] text-white text-xs font-semibold tracking-wide hover:bg-[#ff9134] transition-colors whitespace-nowrap shrink-0 cursor-pointer shadow-[0_6px_20px_rgba(245,130,32,0.28)]"
            >
              {t.nav.bookNow}
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((v) => !v)}
              className="lg:hidden inline-flex items-center justify-center w-10 h-10 text-white hover:text-[#D9AD70] transition-colors cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Animated Mobile Drawer */}
        <AnimatePresence>
          {mobileOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.32, ease: LUXE_EASE }}
              className="lg:hidden bg-[#051226] border-t border-[#D9AD70]/20 overflow-hidden"
            >
              <div className="px-5 py-6 space-y-4">
                <nav className="flex flex-col space-y-1 text-base font-medium text-white/90">
                  {navItems.map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileOpen(false)}
                      className="py-3 border-b border-white/10 hover:text-[#D9AD70] transition-colors"
                    >
                      {item.label}
                    </a>
                  ))}
                </nav>
                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenBooking();
                    }}
                    className="flex-1 px-5 py-3 bg-[#F58220] text-white text-sm font-semibold hover:bg-[#e07115] transition-colors cursor-pointer"
                  >
                    {t.nav.bookNow}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileOpen(false);
                      onOpenAdmin();
                    }}
                    className="px-4 py-3 border border-white/25 text-white text-sm font-medium hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    {t.nav.admin}
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>
    </>
  );
}
