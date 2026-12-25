import { Lock, MessageCircle, Phone } from 'lucide-react';
import { BrandMark } from './BrandMark';
import { TRANSLATIONS } from '../lib/i18n';
import type { Language, SiteSettings } from '../lib/types';

interface FooterProps {
  lang: Language;
  settings: SiteSettings;
  onChangeLang: (lang: Language) => void;
  onOpenAdmin: () => void;
}

export function Footer({ lang, settings, onChangeLang, onOpenAdmin }: FooterProps) {
  const t = TRANSLATIONS[lang];

  return (
    <footer className="bg-[#071B38] text-white border-t border-[#D9AD70]/25">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
        <div className="space-y-4">
          <BrandMark size="md" lightText label={t.brandFull} />
          <p className="text-xs text-[#D9AD70] tracking-wide">Explore Beyond Borders</p>
          <p className="text-xs text-[#D9AD70]/90" dir="rtl">
            اكتشف العالم وانطلق نحو مغامرتك القادمة
          </p>
          <p className="text-xs text-white/70 leading-relaxed max-w-xs">
            {t.footer.tagline}
          </p>
        </div>

        <div>
          <h4 className="text-xs font-semibold text-[#D9AD70] mb-4">{t.footer.linksTitle}</h4>
          <ul className="space-y-2.5 text-sm text-white/80">
            <li><a href="#home" className="hover:text-[#F58220] transition-colors">{t.brand}</a></li>
            <li><a href="#destinations" className="hover:text-[#F58220] transition-colors">{t.nav.destinations}</a></li>
            <li><a href="#packages" className="hover:text-[#F58220] transition-colors">{t.nav.packages}</a></li>
            <li><a href="#about" className="hover:text-[#F58220] transition-colors">{t.nav.about}</a></li>
            <li><a href="#faq" className="hover:text-[#F58220] transition-colors">{t.nav.faq}</a></li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold text-[#D9AD70] mb-4">{t.footer.servicesTitle}</h4>
          <ul className="space-y-2.5 text-sm text-white/80">
            <li><a href="#flights" className="hover:text-[#F58220] transition-colors">{t.nav.flights}</a></li>
            <li><a href="#hotels" className="hover:text-[#F58220] transition-colors">{t.nav.hotels}</a></li>
            <li><a href="#visa" className="hover:text-[#F58220] transition-colors">{t.nav.visa}</a></li>
            <li><a href="#contact" className="hover:text-[#F58220] transition-colors">{t.nav.contact}</a></li>
          </ul>
        </div>

        <div className="space-y-4">
          <h4 className="text-xs font-semibold text-[#D9AD70] mb-2">{t.footer.contactTitle}</h4>
          <div className="space-y-2 text-sm">
            <a
              href={`tel:${settings.primaryPhone.replace(/\s+/g, '')}`}
              className="flex items-center gap-2 text-white/85 hover:text-[#D9AD70] tabular-nums"
              dir="ltr"
            >
              <Phone className="w-4 h-4 text-[#F58220]" />
              {settings.primaryPhone}
            </a>
            <a
              href={`tel:${settings.secondaryPhone.replace(/\s+/g, '')}`}
              className="flex items-center gap-2 text-white/85 hover:text-[#D9AD70] tabular-nums"
              dir="ltr"
            >
              <Phone className="w-4 h-4 text-[#F58220]" />
              {settings.secondaryPhone}
            </a>
            <a
              href={`https://wa.me/${settings.whatsappPrimary}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 mt-2 px-4 py-2 border border-white/20 text-xs font-semibold text-white hover:border-[#D9AD70] hover:text-[#D9AD70] transition-colors"
            >
              <MessageCircle className="w-3.5 h-3.5 text-[#F58220]" />
              WhatsApp · {settings.primaryPhone}
            </a>
          </div>

          <div className="pt-2 flex items-center gap-3 text-xs">
            {(['en', 'fr', 'ar'] as Language[]).map((code) => (
              <button
                key={code}
                type="button"
                onClick={() => onChangeLang(code)}
                className={`cursor-pointer ${lang === code ? 'text-[#F58220] font-semibold' : 'text-white/60 hover:text-white'}`}
              >
                {code === 'en' ? 'EN' : code === 'fr' ? 'FR' : 'عربي'}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-white/60">
          <p>© {new Date().getFullYear()} {t.footer.rights}</p>
          <p className="text-center">{t.footer.demoDisclaimer}</p>
          <button
            type="button"
            onClick={onOpenAdmin}
            className="inline-flex items-center gap-1.5 text-white/75 hover:text-[#D9AD70] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Lock className="w-3.5 h-3.5" />
            {t.footer.adminPortal}
          </button>
        </div>
      </div>
    </footer>
  );
}
