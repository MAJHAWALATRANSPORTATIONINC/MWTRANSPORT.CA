const Frame = ({ children, testid }) => (
  <div className="overflow-hidden rounded-lg border border-slate-800 bg-[#080E1F]" data-testid={testid}>
    <svg viewBox="0 0 320 180" className="h-auto w-full" aria-hidden="true">
      <defs>
        <linearGradient id={`${testid}-bg`} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#0B132B" />
          <stop offset="100%" stopColor="#111827" />
        </linearGradient>
      </defs>
      <rect width="320" height="180" fill={`url(#${testid}-bg)`} />
      <g opacity="0.18" stroke="#94A3B8" strokeWidth="0.6">
        {Array.from({ length: 9 }).map((_, i) => (
          <line key={`h-${i}`} x1="0" y1={20 * i} x2="320" y2={20 * i} />
        ))}
        {Array.from({ length: 16 }).map((_, i) => (
          <line key={`v-${i}`} x1={20 * i} y1="0" x2={20 * i} y2="180" />
        ))}
      </g>
      {children}
    </svg>
  </div>
);

export function CustomsGraphic() {
  return (
    <Frame testid="graphic-customs">
      <rect x="78" y="28" width="164" height="124" rx="8" fill="#0B132B" stroke="#334155" />
      <rect x="94" y="46" width="78" height="8" rx="2" fill="#EA580C" />
      <rect x="94" y="64" width="132" height="5" rx="2" fill="#334155" />
      <rect x="94" y="76" width="118" height="5" rx="2" fill="#334155" />
      <rect x="94" y="88" width="124" height="5" rx="2" fill="#334155" />
      <rect x="94" y="108" width="54" height="24" rx="4" fill="#13203A" stroke="#22D3EE" />
      <path d="M104 120 l8 8 16-18" fill="none" stroke="#22D3EE" strokeWidth="2.4" strokeLinecap="round" />
      <circle cx="214" cy="120" r="16" fill="none" stroke="#EA580C" strokeWidth="2" />
      <path d="M214 110 v12 l8 5" fill="none" stroke="#EA580C" strokeWidth="2" strokeLinecap="round" />
    </Frame>
  );
}

export function EldGraphic() {
  return (
    <Frame testid="graphic-eld">
      <rect x="46" y="38" width="228" height="108" rx="12" fill="#0B132B" stroke="#334155" />
      <rect x="62" y="54" width="92" height="76" rx="8" fill="#111827" stroke="#1E293B" />
      <circle cx="108" cy="92" r="26" fill="none" stroke="#334155" strokeWidth="6" />
      <circle cx="108" cy="92" r="26" fill="none" stroke="#EA580C" strokeWidth="6" strokeDasharray="110 54" strokeLinecap="round" transform="rotate(-90 108 92)" />
      <text x="108" y="97" textAnchor="middle" fill="#F8FAFC" fontFamily="JetBrains Mono, monospace" fontSize="13">
        8.4
      </text>
      <rect x="168" y="58" width="86" height="10" rx="2" fill="#EA580C" />
      <rect x="168" y="78" width="70" height="7" rx="2" fill="#334155" />
      <rect x="168" y="94" width="78" height="7" rx="2" fill="#334155" />
      <rect x="168" y="110" width="58" height="7" rx="2" fill="#22D3EE" />
    </Frame>
  );
}

export function TrackingGraphic() {
  return (
    <Frame testid="graphic-tracking">
      <path d="M36 128 C78 118 96 78 138 84 C176 90 188 126 228 112 C258 102 274 70 292 62" fill="none" stroke="#EA580C" strokeWidth="3" />
      <circle cx="36" cy="128" r="6" fill="#0B132B" stroke="#22D3EE" strokeWidth="2" />
      <circle cx="138" cy="84" r="6" fill="#0B132B" stroke="#22D3EE" strokeWidth="2" />
      <circle cx="228" cy="112" r="6" fill="#0B132B" stroke="#22D3EE" strokeWidth="2" />
      <circle cx="292" cy="62" r="7" fill="#EA580C" stroke="#F8FAFC" strokeWidth="2" />
      <rect x="198" y="28" width="86" height="28" rx="6" fill="#0B132B" stroke="#334155" />
      <circle cx="214" cy="42" r="4" fill="#22D3EE" />
      <rect x="224" y="38" width="48" height="7" rx="2" fill="#94A3B8" />
      <path d="M70 46 l18-10 18 10 v22 h-36 z" fill="none" stroke="#F97316" strokeWidth="2" />
      <circle cx="88" cy="58" r="4" fill="#22D3EE" />
    </Frame>
  );
}

export function EquipmentGraphic({ kind }) {
  return (
    <Frame testid={`graphic-equipment-${kind}`}>
      {kind === "van" ? (
        <>
          <rect x="38" y="78" width="168" height="52" rx="4" fill="#1E293B" stroke="#94A3B8" />
          <path d="M206 86 h42 l22 22 v22 h-64 z" fill="#334155" stroke="#CBD5E1" />
          <rect x="214" y="92" width="28" height="16" rx="2" fill="#0B132B" stroke="#22D3EE" />
          <circle cx="78" cy="136" r="12" fill="#0B132B" stroke="#F97316" strokeWidth="3" />
          <circle cx="168" cy="136" r="12" fill="#0B132B" stroke="#F97316" strokeWidth="3" />
          <circle cx="236" cy="136" r="12" fill="#0B132B" stroke="#F97316" strokeWidth="3" />
        </>
      ) : null}
      {kind === "flatbed" ? (
        <>
          <rect x="42" y="104" width="176" height="12" rx="2" fill="#334155" stroke="#CBD5E1" />
          <rect x="58" y="78" width="70" height="26" rx="2" fill="#1E293B" stroke="#EA580C" />
          <rect x="136" y="70" width="54" height="34" rx="2" fill="#1E293B" stroke="#22D3EE" />
          <path d="M218 90 h36 l20 22 v4 h-56 z" fill="#334155" stroke="#CBD5E1" />
          <circle cx="82" cy="132" r="12" fill="#0B132B" stroke="#F97316" strokeWidth="3" />
          <circle cx="168" cy="132" r="12" fill="#0B132B" stroke="#F97316" strokeWidth="3" />
          <circle cx="236" cy="132" r="12" fill="#0B132B" stroke="#F97316" strokeWidth="3" />
        </>
      ) : null}
      {kind === "reefer" ? (
        <>
          <rect x="38" y="74" width="168" height="56" rx="4" fill="#1E293B" stroke="#94A3B8" />
          <rect x="48" y="84" width="28" height="36" rx="3" fill="#0B132B" stroke="#22D3EE" />
          <path d="M56 94 h12 M56 102 h12 M56 110 h12" stroke="#22D3EE" strokeWidth="1.6" />
          <path d="M206 86 h42 l22 22 v22 h-64 z" fill="#334155" stroke="#CBD5E1" />
          <circle cx="78" cy="136" r="12" fill="#0B132B" stroke="#F97316" strokeWidth="3" />
          <circle cx="168" cy="136" r="12" fill="#0B132B" stroke="#F97316" strokeWidth="3" />
          <circle cx="236" cy="136" r="12" fill="#0B132B" stroke="#F97316" strokeWidth="3" />
        </>
      ) : null}
    </Frame>
  );
}
