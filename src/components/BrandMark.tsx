import { useState } from 'react';
import { AGENCY_CONTACT } from '../lib/types';

interface BrandMarkProps {
  size?: 'sm' | 'md' | 'lg';
  showWordmark?: boolean;
  lightText?: boolean;
  label?: string;
}

export function BrandMark({
  size = 'md',
  showWordmark = true,
  lightText = true,
  label = 'TRONI',
}: BrandMarkProps) {
  const [imgFailed, setImgFailed] = useState(false);

  const dims =
    size === 'sm' ? 'w-9 h-9' : size === 'lg' ? 'w-20 h-20' : 'w-11 h-11';

  return (
    <span className="inline-flex items-center gap-3 shrink-0">
      <span
        className={`${dims} rounded-full overflow-hidden border border-[#D9AD70]/70 bg-[#071B38] flex items-center justify-center shrink-0`}
      >
        {!imgFailed ? (
          <img
            src={AGENCY_CONTACT.logoPath}
            alt="TRONI Tourisme et Voyage logo"
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="w-full h-full object-cover"
          />
        ) : (
          <span className="font-display text-[#F58220] font-bold text-base">TR</span>
        )}
      </span>
      {showWordmark && (
        <span
          className={`whitespace-nowrap shrink-0 font-display-auto font-semibold tracking-wide ${
            size === 'sm' ? 'text-lg' : size === 'lg' ? 'text-2xl' : 'text-xl'
          } ${lightText ? 'text-white' : 'text-[#071B38]'}`}
        >
          {label}
        </span>
      )}
    </span>
  );
}
