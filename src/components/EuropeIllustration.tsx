export function EuropeIllustration() {
  return (
    <div className="relative w-full h-full bg-gradient-to-br from-[#071B38] via-[#123B70] to-[#0B284F] overflow-hidden flex items-center justify-center">
      {/* Subtle architectural compass grid */}
      <svg
        viewBox="0 0 640 480"
        className="w-full h-full object-cover"
        aria-hidden="true"
      >
        <defs>
          <radialGradient id="euGlow" cx="68%" cy="32%" r="60%">
            <stop offset="0%" stopColor="#F58220" stopOpacity="0.28" />
            <stop offset="55%" stopColor="#D9AD70" stopOpacity="0.08" />
            <stop offset="100%" stopColor="#071B38" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="euGoldLine" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#D9AD70" stopOpacity="0.1" />
            <stop offset="50%" stopColor="#D9AD70" stopOpacity="0.85" />
            <stop offset="100%" stopColor="#F58220" stopOpacity="0.95" />
          </linearGradient>
        </defs>

        <rect width="640" height="480" fill="url(#euGlow)" />

        {/* Orbital meridian lines */}
        <circle cx="440" cy="180" r="140" fill="none" stroke="#D9AD70" strokeOpacity="0.14" strokeWidth="1" />
        <circle cx="440" cy="180" r="210" fill="none" stroke="#D9AD70" strokeOpacity="0.08" strokeWidth="1" strokeDasharray="4 6" />
        <line x1="0" y1="340" x2="640" y2="340" stroke="#D9AD70" strokeOpacity="0.2" strokeWidth="1" />

        {/* Refined architectural silhouettes: Eiffel spire, Roman dome, Alpine ridge */}
        <path
          d="M0 340 L110 295 L185 322 L270 278 L345 340 Z"
          fill="#071B38"
          fillOpacity="0.55"
        />
        {/* Dome silhouette */}
        <path
          d="M365 340 C365 288 415 268 415 268 C415 268 465 288 465 340 Z"
          fill="#071B38"
          fillOpacity="0.65"
          stroke="#D9AD70"
          strokeOpacity="0.32"
          strokeWidth="1"
        />
        <line x1="415" y1="242" x2="415" y2="268" stroke="#D9AD70" strokeOpacity="0.5" strokeWidth="1.2" />

        {/* Eiffel spire silhouette */}
        <path
          d="M525 140 L528 140 L536 225 L566 340 L548 340 Q526.5 292 505 340 L487 340 L517 225 Z"
          fill="#071B38"
          fillOpacity="0.82"
          stroke="#D9AD70"
          strokeOpacity="0.5"
          strokeWidth="1"
        />
        <line x1="511" y1="248" x2="542" y2="248" stroke="#D9AD70" strokeOpacity="0.5" strokeWidth="1" />
        <line x1="500" y1="292" x2="553" y2="292" stroke="#D9AD70" strokeOpacity="0.5" strokeWidth="1" />

        {/* Flight arc across Europe */}
        <path
          d="M72 252 Q285 75 510 135"
          fill="none"
          stroke="url(#euGoldLine)"
          strokeWidth="2"
          strokeDasharray="6 6"
        />
        <circle cx="72" cy="252" r="4" fill="#D9AD70" />
        <polygon points="520,136 502,126 506,136 500,144" fill="#F58220" />

        {/* Horizon reflection bars */}
        <rect x="0" y="340" width="640" height="140" fill="#071B38" fillOpacity="0.72" />
        <line x1="88" y1="368" x2="210" y2="368" stroke="#D9AD70" strokeOpacity="0.28" strokeWidth="1" />
        <line x1="420" y1="392" x2="565" y2="392" stroke="#F58220" strokeOpacity="0.3" strokeWidth="1" />
      </svg>

      {/* Editorial caption */}
      <div className="absolute bottom-5 inset-x-6 flex items-end justify-between text-[#D9AD70]/90">
        <span className="font-mono text-xs tracking-wider tabular-nums">48.85° N · 2.35° E</span>
        <span className="font-display text-lg text-white/90 tracking-wide">Paris · Rome · Alps</span>
      </div>
    </div>
  );
}
