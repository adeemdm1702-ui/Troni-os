import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Check, Clock, Globe2, Info, X } from 'lucide-react';
import { EuropeIllustration } from './EuropeIllustration';
import { LUXE_EASE, MagneticButton } from './MotionPrimitives';
import { getLocalizedField, getLocalizedList, TRANSLATIONS } from '../lib/i18n';
import { formatDzd, type Destination, type Language } from '../lib/types';

interface DestinationDetailModalProps {
  destination: Destination | null;
  lang: Language;
  onClose: () => void;
  onBook: (dest: Destination) => void;
}

export function DestinationDetailModal({
  destination,
  lang,
  onClose,
  onBook,
}: DestinationDetailModalProps) {
  const t = TRANSLATIONS[lang];

  return (
    <AnimatePresence>
      {destination && (() => {
        const rec = destination as unknown as Record<string, unknown>;
        const name = getLocalizedField(rec, 'name', lang);
        const country = getLocalizedField(rec, 'country', lang);
        const summary = getLocalizedField(rec, 'summary', lang);
        const duration = getLocalizedField(rec, 'duration', lang);
        const highlights = getLocalizedList(rec, 'highlights', lang);

        return (
          <motion.div
            key="dest-drawer-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.28 }}
            className="fixed inset-0 z-50 flex justify-end bg-[#040c18]/80 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-labelledby="dest-detail-title"
            onClick={onClose}
          >
            <motion.div
              key="dest-drawer-panel"
              initial={{ x: lang === 'ar' ? '-100%' : '100%' }}
              animate={{ x: 0 }}
              exit={{ x: lang === 'ar' ? '-100%' : '100%' }}
              transition={{ duration: 0.48, ease: LUXE_EASE }}
              className="bg-[#051226] text-white w-full max-w-2xl h-full overflow-y-auto luxe-scrollbar border-s border-[#D9AD70]/25 shadow-2xl flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              {/* Full-bleed header image */}
              <div className="relative h-72 sm:h-80 shrink-0 bg-[#071B38] overflow-hidden">
                {destination.visualKey !== 'europe' && destination.imageUrl ? (
                  <img
                    src={destination.imageUrl}
                    alt={`${name}, ${country}`}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <EuropeIllustration />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#051226] via-[#051226]/30 to-transparent" />
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close destination details"
                  className="absolute top-5 end-5 w-11 h-11 glass-dark text-white flex items-center justify-center hover:bg-[#F58220] hover:border-[#F58220] transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
                <div className="absolute bottom-6 inset-x-7 sm:inset-x-9">
                  <p className="text-xs font-medium text-[#D9AD70] flex items-center gap-2 mb-2">
                    <Globe2 className="w-3.5 h-3.5" />
                    <span>{country}</span>
                    <span aria-hidden="true">·</span>
                    <Clock className="w-3.5 h-3.5" />
                    <span>{duration}</span>
                  </p>
                  <h2
                    id="dest-detail-title"
                    className="font-display-auto text-3xl sm:text-5xl font-semibold text-white leading-tight"
                  >
                    {name}
                  </h2>
                </div>
              </div>

              {/* Drawer body */}
              <div className="p-7 sm:p-9 space-y-8 flex-1">
                <p className="text-base text-white/82 leading-relaxed">{summary}</p>

                {highlights.length > 0 && (
                  <div className="border-t border-white/10 pt-6">
                    <h3 className="text-xs font-semibold text-[#D9AD70] tracking-wide mb-4">
                      {lang === 'ar'
                        ? 'أبرز المزايا التوضيحية'
                        : lang === 'fr'
                          ? 'Expériences & Inclus Indicatifs'
                          : 'Indicative Experience Highlights'}
                    </h3>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                      {highlights.map((item) => (
                        <div
                          key={item}
                          className="glass-dark-subtle px-4 py-3 flex items-center gap-3 text-sm text-white/90"
                        >
                          <Check className="w-4 h-4 text-[#F58220] shrink-0" />
                          <span>{item}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Illustrative journey rhythm */}
                <div className="border-t border-white/10 pt-6 space-y-4">
                  <h3 className="text-xs font-semibold text-[#D9AD70] tracking-wide">
                    {lang === 'ar'
                      ? 'هيكل الرحلة النموذجي'
                      : lang === 'fr'
                        ? 'Rythme du Séjour (Exemple)'
                        : 'Sample Journey Flow'}
                  </h3>
                  <div className="space-y-3 text-sm text-white/78">
                    {[
                      { day: '01', label: lang === 'ar' ? 'الوصول والاستقبال الخاص' : lang === 'fr' ? 'Arrivée & accueil privé' : 'Arrival & private airport transfer' },
                      { day: '02–04', label: lang === 'ar' ? 'جولات مختارة وتجارب ثقافية' : lang === 'fr' ? 'Découvertes guidées & moments libres' : 'Curated landmarks & leisure pacing' },
                      { day: 'Final', label: lang === 'ar' ? 'مغادرة مريحة مع متابعة المستشار' : lang === 'fr' ? 'Départ accompagné vers l’aéroport' : 'Assisted departure & advisor check-in' },
                    ].map((row) => (
                      <div key={row.day} className="flex items-center gap-4 border-b border-white/[0.06] pb-3">
                        <span className="font-mono text-xs text-[#F58220] w-14 shrink-0 tabular-nums">{row.day}</span>
                        <span>{row.label}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {destination.dataMode === 'demo' && (
                  <div className="flex items-start gap-3 p-4 bg-[#D9AD70]/10 border border-[#D9AD70]/30 text-xs text-[#D9AD70] leading-relaxed">
                    <Info className="w-4 h-4 shrink-0 mt-0.5" />
                    <span>{t.destinations.disclaimer}</span>
                  </div>
                )}
              </div>

              {/* Sticky booking footer */}
              <div className="sticky bottom-0 bg-[#071B38]/95 backdrop-blur-lg border-t border-white/15 px-7 sm:px-9 py-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <p className="text-[11px] text-white/60">{t.demoPriceLabel}</p>
                  <p className="text-2xl sm:text-3xl font-semibold text-white tabular-nums">
                    {formatDzd(destination.priceDzd, lang)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={onClose}
                    className="px-5 py-3 border border-white/20 text-xs font-semibold text-white hover:border-white/50 transition-colors cursor-pointer"
                  >
                    {t.booking.close}
                  </button>
                  <MagneticButton
                    onClick={() => {
                      onClose();
                      onBook(destination);
                    }}
                    className="inline-flex items-center gap-2 px-6 py-3 bg-[#F58220] text-white text-xs font-semibold hover:bg-[#ff9134] transition-colors cursor-pointer"
                  >
                    <span>{t.destinations.bookTrip}</span>
                    <ArrowUpRight className="w-4 h-4" />
                  </MagneticButton>
                </div>
              </div>
            </motion.div>
          </motion.div>
        );
      })()}
    </AnimatePresence>
  );
}
