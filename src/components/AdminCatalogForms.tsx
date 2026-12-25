import { useState, type FormEvent } from 'react';
import { X } from 'lucide-react';
import {
  clampNumber,
  LIMITS,
  sanitizeString,
  type DataMode,
  type Destination,
  type PackageCategory,
  type RegionType,
  type TravelPackage,
} from '../lib/types';

const inputCls =
  'mt-1 w-full h-9 px-3 bg-[#051226] border border-white/15 text-white text-xs focus:outline-none focus:border-[#F58220] transition-colors';
const labelCls = 'text-[11px] font-semibold text-[#D9AD70]';

interface DestFormProps {
  initial?: Destination | null;
  onSave: (data: Omit<Destination, 'id' | 'createdAt' | 'updatedAt'>, existingId?: string) => Promise<void>;
  onCancel: () => void;
}

export function DestinationFormModal({ initial, onSave, onCancel }: DestFormProps) {
  const [slug, setSlug] = useState(initial?.slug || '');
  const [nameEn, setNameEn] = useState(initial?.nameEn || '');
  const [nameFr, setNameFr] = useState(initial?.nameFr || '');
  const [nameAr, setNameAr] = useState(initial?.nameAr || '');
  const [countryEn, setCountryEn] = useState(initial?.countryEn || '');
  const [countryFr, setCountryFr] = useState(initial?.countryFr || '');
  const [countryAr, setCountryAr] = useState(initial?.countryAr || '');
  const [region, setRegion] = useState<RegionType>(initial?.region || 'international');
  const [summaryEn, setSummaryEn] = useState(initial?.summaryEn || '');
  const [summaryFr, setSummaryFr] = useState(initial?.summaryFr || '');
  const [summaryAr, setSummaryAr] = useState(initial?.summaryAr || '');
  const [durationEn, setDurationEn] = useState(initial?.durationEn || '7 Days / 6 Nights');
  const [durationFr, setDurationFr] = useState(initial?.durationFr || '7 Jours / 6 Nuits');
  const [durationAr, setDurationAr] = useState(initial?.durationAr || '7 أيام / 6 ليالٍ');
  const [priceDzd, setPriceDzd] = useState(initial?.priceDzd || 120000);
  const [imageUrl, setImageUrl] = useState(initial?.imageUrl || '');
  const [visualKey, setVisualKey] = useState(initial?.visualKey || 'custom');
  const [dataMode, setDataMode] = useState<DataMode>(initial?.dataMode || 'production');
  const [isFeatured, setIsFeatured] = useState(initial?.isFeatured ?? false);
  const [isPublished, setIsPublished] = useState(initial?.isPublished ?? true);
  const [sortOrder, setSortOrder] = useState(initial?.sortOrder ?? 10);
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const safeSlug = (slug || nameEn)
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-|-$/g, '')
        .slice(0, LIMITS.SLUG_MAX);

      await onSave(
        {
          slug: safeSlug.length >= 2 ? safeSlug : 'destination-item',
          nameEn: sanitizeString(nameEn, LIMITS.NAME_MAX),
          nameFr: sanitizeString(nameFr || nameEn, LIMITS.NAME_MAX),
          nameAr: sanitizeString(nameAr || nameEn, LIMITS.NAME_MAX),
          countryEn: sanitizeString(countryEn, LIMITS.COUNTRY_MAX),
          countryFr: sanitizeString(countryFr || countryEn, LIMITS.COUNTRY_MAX),
          countryAr: sanitizeString(countryAr || countryEn, LIMITS.COUNTRY_MAX),
          region,
          summaryEn: sanitizeString(summaryEn, LIMITS.SUMMARY_MAX),
          summaryFr: sanitizeString(summaryFr || summaryEn, LIMITS.SUMMARY_MAX),
          summaryAr: sanitizeString(summaryAr || summaryEn, LIMITS.SUMMARY_MAX),
          durationEn: sanitizeString(durationEn, LIMITS.DURATION_MAX),
          durationFr: sanitizeString(durationFr || durationEn, LIMITS.DURATION_MAX),
          durationAr: sanitizeString(durationAr || durationEn, LIMITS.DURATION_MAX),
          priceDzd: clampNumber(Number(priceDzd), 0, LIMITS.MAX_PRICE),
          imageUrl: sanitizeString(imageUrl, 300),
          visualKey: sanitizeString(visualKey || 'custom', 60),
          highlightsEn: initial?.highlightsEn ?? ['Tailored stay', 'Advisor support'],
          highlightsFr: initial?.highlightsFr ?? ['Séjour adapté', 'Conseiller dédié'],
          highlightsAr: initial?.highlightsAr ?? ['إقامة مخصصة', 'متابعة مستشار سفر'],
          dataMode,
          isFeatured,
          isPublished,
          sortOrder: clampNumber(Number(sortOrder), 0, 10000),
        },
        initial?.id,
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#040c18]/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={onCancel}>
      <div className="bg-[#071B38] border border-[#D9AD70]/30 text-white max-w-2xl w-full max-h-[90vh] overflow-y-auto luxe-scrollbar p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5 pb-3 border-b border-white/10">
          <h3 className="text-base font-semibold text-white">
            {initial ? 'Edit Destination' : 'Create Destination'}
          </h3>
          <button type="button" onClick={onCancel} className="text-white/60 hover:text-[#F58220] cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block"><span className={labelCls}>Name (EN) *</span><input required minLength={2} maxLength={LIMITS.NAME_MAX} value={nameEn} onChange={(e) => setNameEn(e.target.value)} className={inputCls} /></label>
            <label className="block"><span className={labelCls}>Slug (a-z, 0-9, -)</span><input maxLength={LIMITS.SLUG_MAX} value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="auto-generated" className={`${inputCls} font-mono`} /></label>
            <label className="block"><span className={labelCls}>Name (FR)</span><input maxLength={LIMITS.NAME_MAX} value={nameFr} onChange={(e) => setNameFr(e.target.value)} className={inputCls} /></label>
            <label className="block"><span className={labelCls}>Name (AR)</span><input dir="rtl" maxLength={LIMITS.NAME_MAX} value={nameAr} onChange={(e) => setNameAr(e.target.value)} className={inputCls} /></label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block"><span className={labelCls}>Country (EN) *</span><input required minLength={2} maxLength={LIMITS.COUNTRY_MAX} value={countryEn} onChange={(e) => setCountryEn(e.target.value)} className={inputCls} /></label>
            <label className="block"><span className={labelCls}>Country (FR)</span><input maxLength={LIMITS.COUNTRY_MAX} value={countryFr} onChange={(e) => setCountryFr(e.target.value)} className={inputCls} /></label>
            <label className="block"><span className={labelCls}>Country (AR)</span><input dir="rtl" maxLength={LIMITS.COUNTRY_MAX} value={countryAr} onChange={(e) => setCountryAr(e.target.value)} className={inputCls} /></label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block">
              <span className={labelCls}>Region</span>
              <select value={region} onChange={(e) => setRegion(e.target.value as RegionType)} className={inputCls}>
                <option value="international">International</option>
                <option value="domestic">Domestic (Algeria)</option>
              </select>
            </label>
            <label className="block"><span className={labelCls}>Price (DZD) *</span><input type="number" min={0} required value={priceDzd} onChange={(e) => setPriceDzd(Number(e.target.value))} className={`${inputCls} tabular-nums`} /></label>
            <label className="block">
              <span className={labelCls}>Data Scope</span>
              <select value={dataMode} onChange={(e) => setDataMode(e.target.value as DataMode)} className={inputCls}>
                <option value="production">Production</option>
                <option value="demo">Demo</option>
              </select>
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block"><span className={labelCls}>Duration (EN)</span><input value={durationEn} onChange={(e) => setDurationEn(e.target.value)} className={inputCls} /></label>
            <label className="block"><span className={labelCls}>Duration (FR)</span><input value={durationFr} onChange={(e) => setDurationFr(e.target.value)} className={inputCls} /></label>
            <label className="block"><span className={labelCls}>Duration (AR)</span><input dir="rtl" value={durationAr} onChange={(e) => setDurationAr(e.target.value)} className={inputCls} /></label>
          </div>

          <label className="block"><span className={labelCls}>Summary (EN) *</span><textarea required minLength={10} maxLength={LIMITS.SUMMARY_MAX} rows={2} value={summaryEn} onChange={(e) => setSummaryEn(e.target.value)} className="mt-1 w-full p-2.5 bg-[#051226] border border-white/15 text-xs text-white focus:outline-none focus:border-[#F58220]" /></label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block"><span className={labelCls}>Summary (FR)</span><textarea maxLength={LIMITS.SUMMARY_MAX} rows={2} value={summaryFr} onChange={(e) => setSummaryFr(e.target.value)} className="mt-1 w-full p-2.5 bg-[#051226] border border-white/15 text-xs text-white focus:outline-none focus:border-[#F58220]" /></label>
            <label className="block"><span className={labelCls}>Summary (AR)</span><textarea dir="rtl" maxLength={LIMITS.SUMMARY_MAX} rows={2} value={summaryAr} onChange={(e) => setSummaryAr(e.target.value)} className="mt-1 w-full p-2.5 bg-[#051226] border border-white/15 text-xs text-white focus:outline-none focus:border-[#F58220]" /></label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block"><span className={labelCls}>Image Path</span><input value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="/src/assets/images/..." className={`${inputCls} font-mono`} /></label>
            <label className="block">
              <span className={labelCls}>Visual Theme</span>
              <select value={visualKey} onChange={(e) => setVisualKey(e.target.value)} className={inputCls}>
                <option value="custom">Photo / Custom</option>
                <option value="europe">Europe Editorial SVG</option>
              </select>
            </label>
            <label className="block"><span className={labelCls}>Sort Order</span><input type="number" min={0} value={sortOrder} onChange={(e) => setSortOrder(Number(e.target.value))} className={`${inputCls} tabular-nums`} /></label>
          </div>

          <div className="flex items-center gap-6 pt-1 text-xs text-white/80">
            <label className="inline-flex items-center gap-2"><input type="checkbox" checked={isPublished} onChange={(e) => setIsPublished(e.target.checked)} />Published</label>
            <label className="inline-flex items-center gap-2"><input type="checkbox" checked={isFeatured} onChange={(e) => setIsFeatured(e.target.checked)} />Featured</label>
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
            <button type="button" onClick={onCancel} className="px-4 py-2 border border-white/20 text-xs font-semibold text-white cursor-pointer">Cancel</button>
            <button type="submit" disabled={busy} className="px-5 py-2 bg-[#F58220] text-white text-xs font-semibold hover:bg-[#ff9134] disabled:opacity-60 cursor-pointer">{busy ? 'Saving...' : 'Save Destination'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}

interface PackageFormProps {
  initial?: TravelPackage | null;
  onSave: (data: Omit<TravelPackage, 'id' | 'createdAt' | 'updatedAt'>, existingId?: string) => Promise<void>;
  onCancel: () => void;
}

export function PackageFormModal({ initial, onSave, onCancel }: PackageFormProps) {
  const [titleEn, setTitleEn] = useState(initial?.titleEn || '');
  const [titleFr, setTitleFr] = useState(initial?.titleFr || '');
  const [titleAr, setTitleAr] = useState(initial?.titleAr || '');
  const [category, setCategory] = useState<PackageCategory>(initial?.category || 'package');
  const [destinationName, setDestinationName] = useState(initial?.destinationName || '');
  const [durationLabel, setDurationLabel] = useState(initial?.durationLabel || '7 Days / 6 Nights');
  const [summaryEn, setSummaryEn] = useState(initial?.summaryEn || '');
  const [summaryFr, setSummaryFr] = useState(initial?.summaryFr || '');
  const [summaryAr, setSummaryAr] = useState(initial?.summaryAr || '');
  const [priceDzd, setPriceDzd] = useState(initial?.priceDzd || 140000);
  const [originalPriceDzd, setOriginalPriceDzd] = useState(initial?.originalPriceDzd || 140000);
  const [isSpecialOffer, setIsSpecialOffer] = useState(initial?.isSpecialOffer ?? false);
  const [dataMode, setDataMode] = useState<DataMode>(initial?.dataMode || 'production');
  const [isPublished, setIsPublished] = useState(initial?.isPublished ?? true);
  const [inclusionsRaw, setInclusionsRaw] = useState((initial?.inclusionsEn ?? []).join('\n'));
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const incList = inclusionsRaw.split('\n').map((l) => l.trim()).filter(Boolean).slice(0, LIMITS.MAX_LIST_ITEMS);
      await onSave(
        {
          titleEn: sanitizeString(titleEn, LIMITS.TITLE_MAX),
          titleFr: sanitizeString(titleFr || titleEn, LIMITS.TITLE_MAX),
          titleAr: sanitizeString(titleAr || titleEn, LIMITS.TITLE_MAX),
          category,
          destinationName: sanitizeString(destinationName, LIMITS.NAME_MAX),
          durationLabel: sanitizeString(durationLabel, LIMITS.DURATION_MAX),
          summaryEn: sanitizeString(summaryEn, LIMITS.PACKAGE_SUMMARY_MAX),
          summaryFr: sanitizeString(summaryFr || summaryEn, LIMITS.PACKAGE_SUMMARY_MAX),
          summaryAr: sanitizeString(summaryAr || summaryEn, LIMITS.PACKAGE_SUMMARY_MAX),
          inclusionsEn: incList.length ? incList : ['Advisor planning support'],
          inclusionsFr: initial?.inclusionsFr?.length ? initial.inclusionsFr : incList.length ? incList : ['Conseiller dédié'],
          inclusionsAr: initial?.inclusionsAr?.length ? initial.inclusionsAr : incList.length ? incList : ['مرافقة مستشار سفر'],
          priceDzd: clampNumber(Number(priceDzd), 0, LIMITS.MAX_PRICE),
          originalPriceDzd: clampNumber(Number(originalPriceDzd), 0, LIMITS.MAX_PRICE),
          isSpecialOffer,
          dataMode,
          isPublished,
        },
        initial?.id,
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#040c18]/80 backdrop-blur-sm flex items-center justify-center p-4" onClick={onCancel}>
      <div className="bg-[#071B38] border border-[#D9AD70]/30 text-white max-w-2xl w-full max-h-[90vh] overflow-y-auto luxe-scrollbar p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5 pb-3 border-b border-white/10">
          <h3 className="text-base font-semibold text-white">{initial ? 'Edit Package / Offer' : 'Create Package / Offer'}</h3>
          <button type="button" onClick={onCancel} className="text-white/60 hover:text-[#F58220] cursor-pointer"><X className="w-5 h-5" /></button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block"><span className={labelCls}>Title (EN) *</span><input required minLength={2} maxLength={LIMITS.TITLE_MAX} value={titleEn} onChange={(e) => setTitleEn(e.target.value)} className={inputCls} /></label>
            <label className="block"><span className={labelCls}>Title (FR)</span><input maxLength={LIMITS.TITLE_MAX} value={titleFr} onChange={(e) => setTitleFr(e.target.value)} className={inputCls} /></label>
            <label className="block"><span className={labelCls}>Title (AR)</span><input dir="rtl" maxLength={LIMITS.TITLE_MAX} value={titleAr} onChange={(e) => setTitleAr(e.target.value)} className={inputCls} /></label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block"><span className={labelCls}>Destination *</span><input required maxLength={LIMITS.NAME_MAX} value={destinationName} onChange={(e) => setDestinationName(e.target.value)} className={inputCls} /></label>
            <label className="block"><span className={labelCls}>Duration *</span><input required maxLength={LIMITS.DURATION_MAX} value={durationLabel} onChange={(e) => setDurationLabel(e.target.value)} className={inputCls} /></label>
            <label className="block">
              <span className={labelCls}>Category</span>
              <select value={category} onChange={(e) => setCategory(e.target.value as PackageCategory)} className={inputCls}>
                <option value="package">Package</option>
                <option value="special_offer">Special Offer</option>
                <option value="domestic">Domestic</option>
                <option value="honeymoon">Honeymoon</option>
                <option value="family">Family</option>
              </select>
            </label>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <label className="block"><span className={labelCls}>Offer Price (DZD) *</span><input type="number" min={0} required value={priceDzd} onChange={(e) => setPriceDzd(Number(e.target.value))} className={`${inputCls} tabular-nums`} /></label>
            <label className="block"><span className={labelCls}>Original Price (DZD)</span><input type="number" min={0} value={originalPriceDzd} onChange={(e) => setOriginalPriceDzd(Number(e.target.value))} className={`${inputCls} tabular-nums`} /></label>
            <label className="block">
              <span className={labelCls}>Data Scope</span>
              <select value={dataMode} onChange={(e) => setDataMode(e.target.value as DataMode)} className={inputCls}>
                <option value="production">Production</option>
                <option value="demo">Demo</option>
              </select>
            </label>
          </div>
          <label className="block"><span className={labelCls}>Summary (EN) *</span><textarea required minLength={5} maxLength={LIMITS.PACKAGE_SUMMARY_MAX} rows={2} value={summaryEn} onChange={(e) => setSummaryEn(e.target.value)} className="mt-1 w-full p-2.5 bg-[#051226] border border-white/15 text-xs text-white focus:outline-none focus:border-[#F58220]" /></label>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <label className="block"><span className={labelCls}>Summary (FR)</span><textarea maxLength={LIMITS.PACKAGE_SUMMARY_MAX} rows={2} value={summaryFr} onChange={(e) => setSummaryFr(e.target.value)} className="mt-1 w-full p-2.5 bg-[#051226] border border-white/15 text-xs text-white focus:outline-none focus:border-[#F58220]" /></label>
            <label className="block"><span className={labelCls}>Summary (AR)</span><textarea dir="rtl" maxLength={LIMITS.PACKAGE_SUMMARY_MAX} rows={2} value={summaryAr} onChange={(e) => setSummaryAr(e.target.value)} className="mt-1 w-full p-2.5 bg-[#051226] border border-white/15 text-xs text-white focus:outline-none focus:border-[#F58220]" /></label>
          </div>
          <label className="block"><span className={labelCls}>Inclusions (one per line, max 6)</span><textarea rows={3} value={inclusionsRaw} onChange={(e) => setInclusionsRaw(e.target.value)} className="mt-1 w-full p-2.5 bg-[#051226] border border-white/15 text-xs text-white focus:outline-none focus:border-[#F58220]" /></label>
          <div className="flex items-center gap-6 pt-1 text-xs text-white/80">
            <label className="inline-flex items-center gap-2"><input type="checkbox" checked={isPublished} onChange={(e) => setIsPublished(e.target.checked)} />Published</label>
            <label className="inline-flex items-center gap-2"><input type="checkbox" checked={isSpecialOffer} onChange={(e) => setIsSpecialOffer(e.target.checked)} />Mark as Special Offer</label>
          </div>
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
            <button type="button" onClick={onCancel} className="px-4 py-2 border border-white/20 text-xs font-semibold text-white cursor-pointer">Cancel</button>
            <button type="submit" disabled={busy} className="px-5 py-2 bg-[#F58220] text-white text-xs font-semibold hover:bg-[#ff9134] disabled:opacity-60 cursor-pointer">{busy ? 'Saving...' : 'Save Package'}</button>
          </div>
        </form>
      </div>
    </div>
  );
}
