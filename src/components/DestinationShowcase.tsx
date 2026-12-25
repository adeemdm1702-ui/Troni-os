import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, ArrowUpRight, Compass } from 'lucide-react';
import { EuropeIllustration } from './EuropeIllustration';
import { ClipReveal, LUXE_EASE, Reveal, StaggerHeadline } from './MotionPrimitives';
import { getLocalizedField, getLocalizedList, TRANSLATIONS } from '../lib/i18n';
import { formatDzd, type Destination, type Language } from '../lib/types';

interface DestinationShowcaseProps {
  destinations: Destination[];
  lang: Language;
  regionFilter: 'all' | 'international' | 'domestic';
  onChangeFilter: (f: 'all' | 'international' | 'domestic') => void;
  onViewDetails: (dest: Destination) => void;
  onBook: (dest: Destination) => void;
}

function DestinationVisual({ dest }: { dest: Destination }) {
  const [imgFailed, setImgFailed] = useState(false);
  const useSvg = dest.visualKey === 'europe' || !dest.imageUrl || imgFailed;

  if (useSvg) {
    if (dest.visualKey === 'europe') return <EuropeIllustration />;
    return (
      <div className="w-full h-full bg-gradient-to-br from-[#071B38] to-[#123B70] flex flex-col items-center justify-center text-[#D9AD70]">
        <Compass className="w-10 h-10 mb-2 opacity-75" />
        <span className="font-display text-xl text-white">{dest.countryEn}</span>
      </div>
    );
  }

  return (
    <img
      src={dest.imageUrl}
      alt={`${dest.nameEn}, ${dest.countryEn}`}
      referrerPolicy="no-referrer"
      onError={() => setImgFailed(true)}
      className="w-full h-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.06]"
    />
  );
}

export function DestinationShowcase({
  destinations,
  lang,
  regionFilter,
  onChangeFilter,
  onViewDetails,
  onBook,
}: DestinationShowcaseProps) {
  const t = TRANSLATIONS[lang];

  const tabs = [
    { id: 'all' as const, label: t.destinations.filterAll },
    { id: 'international' as const, label: t.destinations.filterInternational },
    { id: 'domestic' as const, label: t.destinations.filterDomestic },
  ];

  const renderEditorialMeta = (dest: Destination, indexLabel: string, dark = true) => {
    const rec = dest as unknown as Record<string, unknown>;
    const country = getLocalizedField(rec, 'country', lang);
    const duration = getLocalizedField(rec, 'duration', lang);
    return (
      <p className={`text-xs font-medium flex items-center flex-wrap gap-2 mb-3 ${dark ? 'text-white/75' : 'text-slate-500'}`}>
        <span className="font-mono text-[#F58220] tabular-nums">{indexLabel}</span>
        <span aria-hidden="true">·</span>
        <span className={dark ? 'text-[#D9AD70] font-semibold' : 'text-[#123B70] font-semibold'}>{country}</span>
        <span aria-hidden="true">·</span>
        <span>{duration}</span>
        {dest.dataMode === 'demo' && (
          <>
            <span aria-hidden="true">·</span>
            <span className={dark ? 'text-white/65' : 'text-[#B85D0E]'}>{t.demoNoticeShort}</span>
          </>
        )}
      </p>
    );
  };

  return (
    <section id="destinations" className="bg-[#051226] text-white py-20 sm:py-28 border-b border-white/[0.08]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-10">
        {/* Section Header + layoutId Filter Bar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 mb-14 sm:mb-20">
          <div className="max-w-2xl">
            <Reveal>
              <p className="text-xs font-semibold text-[#D9AD70] tracking-wide mb-3">
                {t.destinations.sectionLabel}
              </p>
            </Reveal>
            <StaggerHeadline
              as="h2"
              text={t.destinations.title}
              className="font-display-auto text-3xl sm:text-5xl font-semibold text-white leading-[1.08] mb-4"
            />
            <Reveal delay={0.12}>
              <p className="text-sm sm:text-base text-white/72 leading-relaxed">
                {t.destinations.subtitle}
              </p>
            </Reveal>
          </div>

          <div
            className="inline-flex bg-[#071B38] border border-white/10 p-1 gap-1 self-start lg:self-auto"
            role="tablist"
            aria-label="Filter trips by region"
          >
            {tabs.map((tab) => {
              const active = regionFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => onChangeFilter(tab.id)}
                  className={`relative px-4 py-2 text-xs font-semibold whitespace-nowrap cursor-pointer transition-colors ${
                    active ? 'text-[#051226]' : 'text-white/75 hover:text-white'
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="destFilterActive"
                      transition={{ type: 'spring', stiffness: 380, damping: 32 }}
                      className="absolute inset-0 bg-[#D9AD70]"
                    />
                  )}
                  <span className="relative z-10">{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Asymmetric Editorial Collection */}
        <AnimatePresence mode="wait">
          <motion.div
            key={regionFilter}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.42, ease: LUXE_EASE }}
            className="space-y-8 sm:space-y-12"
          >
            {destinations.map((dest, idx) => {
              const rec = dest as unknown as Record<string, unknown>;
              const name = getLocalizedField(rec, 'name', lang);
              const summary = getLocalizedField(rec, 'summary', lang);
              const highlights = getLocalizedList(rec, 'highlights', lang);
              const indexLabel = String(idx + 1).padStart(2, '0');

              // Feature 0: Full-width panoramic editorial hero card
              if (idx === 0) {
                return (
                  <article
                    key={dest.id}
                    className="group relative min-h-[460px] lg:min-h-[540px] flex items-end overflow-hidden border border-white/10 bg-[#071B38]"
                  >
                    <ClipReveal className="absolute inset-0">
                      <DestinationVisual dest={dest} />
                    </ClipReveal>
                    <div
                      className="absolute inset-0 bg-gradient-to-t from-[#051226] via-[#051226]/50 to-transparent"
                      aria-hidden="true"
                    />
                    <div
                      className="absolute inset-0 bg-gradient-to-r from-[#051226]/85 via-transparent to-transparent"
                      aria-hidden="true"
                    />

                    <div className="relative z-10 w-full p-7 sm:p-10 lg:p-14 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
                      <div className="max-w-2xl">
                        {renderEditorialMeta(dest, indexLabel, true)}
                        <h3 className="font-display-auto text-3xl sm:text-5xl lg:text-6xl font-semibold text-white mb-4 leading-[1.06]">
                          {name}
                        </h3>
                        <p className="text-sm sm:text-base text-white/82 leading-relaxed mb-5 max-w-xl">
                          {summary}
                        </p>
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#D9AD70]/90">
                          {highlights.slice(0, 3).map((h) => (
                            <span key={h} className="whitespace-nowrap">• {h}</span>
                          ))}
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row lg:flex-col items-start sm:items-end gap-4 shrink-0">
                        <div className="sm:text-end">
                          <p className="text-xs text-white/60">{t.demoPriceLabel}</p>
                          <p className="text-3xl font-semibold text-white tabular-nums">
                            {formatDzd(dest.priceDzd, lang)}
                          </p>
                        </div>
                        <div className="flex items-center gap-3">
                          <button
                            type="button"
                            onClick={() => onViewDetails(dest)}
                            className="px-5 py-3 glass-dark-subtle text-white text-xs font-semibold hover:border-[#D9AD70]/60 transition-colors cursor-pointer whitespace-nowrap"
                          >
                            {t.destinations.viewDetails}
                          </button>
                          <button
                            type="button"
                            onClick={() => onBook(dest)}
                            className="inline-flex items-center gap-2 px-6 py-3 bg-[#F58220] text-white text-xs font-semibold hover:bg-[#ff9134] transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <span>{t.destinations.bookTrip}</span>
                            <ArrowUpRight className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              }

              // Features 1 & 3: Asymmetric 7/5 Split Magazine Spreads (alternating direction)
              if (idx === 1 || idx === 3) {
                const reversed = idx === 3;
                return (
                  <article
                    key={dest.id}
                    className="group grid grid-cols-1 lg:grid-cols-12 border border-white/10 bg-[#071B38] overflow-hidden"
                  >
                    <div className={`lg:col-span-7 relative min-h-[320px] lg:min-h-[440px] overflow-hidden ${reversed ? 'lg:order-2' : ''}`}>
                      <ClipReveal className="w-full h-full">
                        <DestinationVisual dest={dest} />
                      </ClipReveal>
                    </div>

                    <div className={`lg:col-span-5 p-7 sm:p-10 lg:p-12 flex flex-col justify-between ${reversed ? 'lg:order-1' : ''}`}>
                      <div>
                        {renderEditorialMeta(dest, indexLabel, true)}
                        <h3 className="font-display-auto text-3xl sm:text-4xl font-semibold text-white mb-4 leading-tight">
                          {name}
                        </h3>
                        <p className="text-sm sm:text-base text-white/75 leading-relaxed mb-6">
                          {summary}
                        </p>
                        <ul className="space-y-2 border-t border-white/10 pt-5">
                          {highlights.slice(0, 4).map((h) => (
                            <li key={h} className="text-xs text-[#D9AD70]/90 flex items-center gap-2">
                              <span className="text-[#F58220]">—</span>
                              <span>{h}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="pt-8 mt-6 border-t border-white/10 flex flex-wrap items-end justify-between gap-4">
                        <div>
                          <p className="text-[11px] text-white/55">{t.demoPriceLabel}</p>
                          <p className="text-2xl font-semibold text-white tabular-nums">
                            {formatDzd(dest.priceDzd, lang)}
                          </p>
                        </div>
                        <div className="flex items-center gap-2.5">
                          <button
                            type="button"
                            onClick={() => onViewDetails(dest)}
                            className="px-4 py-2.5 border border-white/20 text-xs font-semibold text-white hover:border-[#D9AD70] transition-colors cursor-pointer whitespace-nowrap"
                          >
                            {t.destinations.viewDetails}
                          </button>
                          <button
                            type="button"
                            onClick={() => onBook(dest)}
                            className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#F58220] text-white text-xs font-semibold hover:bg-[#ff9134] transition-colors cursor-pointer whitespace-nowrap"
                          >
                            <span>{t.destinations.bookTrip}</span>
                            <ArrowRight className={`w-3.5 h-3.5 ${lang === 'ar' ? 'rotate-180' : ''}`} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </article>
                );
              }

              // Feature 2: Full-width expedition spotlight (Algeria Sahara!)
              if (idx === 2) {
                return (
                  <article
                    key={dest.id}
                    className="group relative min-h-[420px] lg:min-h-[480px] flex items-center overflow-hidden border border-[#D9AD70]/25 bg-[#071B38]"
                  >
                    <ClipReveal className="absolute inset-0">
                      <DestinationVisual dest={dest} />
                    </ClipReveal>
                    <div
                      className="absolute inset-0 bg-gradient-to-r from-[#051226]/92 via-[#051226]/65 to-transparent"
                      aria-hidden="true"
                    />
                    <div className="relative z-10 p-7 sm:p-12 lg:p-16 max-w-2xl">
                      {renderEditorialMeta(dest, indexLabel, true)}
                      <h3 className="font-display-auto text-3xl sm:text-5xl font-semibold text-white mb-4 leading-tight">
                        {name}
                      </h3>
                      <p className="text-sm sm:text-base text-white/85 leading-relaxed mb-7">
                        {summary}
                      </p>
                      <div className="flex flex-wrap items-center gap-6">
                        <div>
                          <p className="text-[11px] text-[#D9AD70]">{t.demoPriceLabel}</p>
                          <p className="text-2xl font-semibold text-white tabular-nums">
                            {formatDzd(dest.priceDzd, lang)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => onBook(dest)}
                          className="inline-flex items-center gap-2 px-6 py-3 bg-[#F58220] text-white text-xs font-semibold hover:bg-[#ff9134] transition-colors cursor-pointer"
                        >
                          <span>{t.destinations.bookTrip}</span>
                          <ArrowUpRight className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onViewDetails(dest)}
                          className="text-xs font-semibold text-[#D9AD70] underline underline-offset-4 hover:text-white transition-colors cursor-pointer"
                        >
                          {t.destinations.viewDetails}
                        </button>
                      </div>
                    </div>
                  </article>
                );
              }

              // Skip individual render for idx === 5 because idx === 4 renders the luxury diptych pair (4 & 5)
              if (idx === 5) return null;

              if (idx === 4 && destinations[5]) {
                const pair = [dest, destinations[5]];
                return (
                  <div key="diptych-4-5" className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                    {pair.map((p, pIdx) => {
                      const pRec = p as unknown as Record<string, unknown>;
                      const pName = getLocalizedField(pRec, 'name', lang);
                      const pSummary = getLocalizedField(pRec, 'summary', lang);
                      return (
                        <article
                          key={p.id}
                          className="group bg-[#071B38] border border-white/10 overflow-hidden flex flex-col"
                        >
                          <div className="relative aspect-[16/10] overflow-hidden">
                            <ClipReveal className="w-full h-full">
                              <DestinationVisual dest={p} />
                            </ClipReveal>
                          </div>
                          <div className="p-7 sm:p-8 flex flex-col flex-1 justify-between">
                            <div>
                              {renderEditorialMeta(p, String(4 + pIdx + 1).padStart(2, '0'), true)}
                              <h3 className="font-display-auto text-2xl sm:text-3xl font-semibold text-white mb-3">
                                {pName}
                              </h3>
                              <p className="text-sm text-white/75 leading-relaxed mb-6">{pSummary}</p>
                            </div>
                            <div className="pt-5 border-t border-white/10 flex items-end justify-between gap-4">
                              <div>
                                <p className="text-[11px] text-white/55">{t.demoPriceLabel}</p>
                                <p className="text-xl font-semibold text-white tabular-nums">
                                  {formatDzd(p.priceDzd, lang)}
                                </p>
                              </div>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  onClick={() => onViewDetails(p)}
                                  className="px-4 py-2 border border-white/20 text-xs font-semibold text-white hover:border-[#D9AD70] transition-colors cursor-pointer"
                                >
                                  {t.destinations.viewDetails}
                                </button>
                                <button
                                  type="button"
                                  onClick={() => onBook(p)}
                                  className="inline-flex items-center gap-1 px-4 py-2 bg-[#F58220] text-white text-xs font-semibold hover:bg-[#ff9134] transition-colors cursor-pointer"
                                >
                                  <span>{t.destinations.bookTrip}</span>
                                  <ArrowUpRight className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                );
              }

              // Any extra admin-added destinations beyond slot 6
              return (
                <article
                  key={dest.id}
                  className="group bg-[#071B38] border border-white/10 overflow-hidden grid grid-cols-1 md:grid-cols-12"
                >
                  <div className="md:col-span-5 aspect-[16/10] md:aspect-auto overflow-hidden">
                    <DestinationVisual dest={dest} />
                  </div>
                  <div className="md:col-span-7 p-7 flex flex-col justify-between">
                    <div>
                      {renderEditorialMeta(dest, indexLabel, true)}
                      <h3 className="font-display-auto text-2xl sm:text-3xl font-semibold text-white mb-2">{name}</h3>
                      <p className="text-sm text-white/75 leading-relaxed mb-5">{summary}</p>
                    </div>
                    <div className="flex items-center justify-between pt-4 border-t border-white/10">
                      <span className="text-xl font-semibold text-white tabular-nums">
                        {formatDzd(dest.priceDzd, lang)}
                      </span>
                      <div className="flex items-center gap-2">
                        <button type="button" onClick={() => onViewDetails(dest)} className="px-4 py-2 border border-white/20 text-xs font-semibold text-white cursor-pointer">
                          {t.destinations.viewDetails}
                        </button>
                        <button type="button" onClick={() => onBook(dest)} className="px-4 py-2 bg-[#F58220] text-white text-xs font-semibold cursor-pointer">
                          {t.destinations.bookTrip}
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </motion.div>
        </AnimatePresence>

        <p className="text-xs text-white/50 mt-10 max-w-3xl leading-relaxed">
          {t.destinations.disclaimer}
        </p>
      </div>
    </section>
  );
}
