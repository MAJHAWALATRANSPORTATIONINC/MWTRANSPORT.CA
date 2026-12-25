const project = (lat, lon) => {
  const x = ((lon + 132) / 82) * 860 + 50;
  const y = ((56 - lat) / 30) * 500 + 48;
  return [Number(x.toFixed(1)), Number(y.toFixed(1))];
};

const pathFrom = (points) =>
  points
    .map(([lat, lon], i) => {
      const [x, y] = project(lat, lon);
      return `${i === 0 ? "M" : "L"}${x} ${y}`;
    })
    .join(" ") + " Z";

const CANADA = [
  [54.8, -130.2],
  [56.0, -129.4],
  [56.0, -120.0],
  [56.0, -110.0],
  [56.0, -100.0],
  [56.0, -90.0],
  [55.4, -82.0],
  [54.2, -79.6],
  [52.0, -79.2],
  [51.4, -79.0],
  [49.0, -79.4],
  [47.6, -79.6],
  [46.2, -81.2],
  [45.4, -81.6],
  [43.6, -79.2],
  [42.9, -78.9],
  [43.3, -80.4],
  [42.3, -82.5],
  [41.8, -83.1],
  [42.3, -82.9],
  [43.0, -82.4],
  [45.0, -83.2],
  [46.5, -84.4],
  [48.0, -88.4],
  [48.0, -89.6],
  [49.0, -95.2],
  [49.0, -123.1],
  [48.4, -124.6],
  [49.2, -126.8],
  [51.0, -128.0],
  [54.0, -130.0],
];

const USA = [
  [48.4, -124.6],
  [46.2, -124.1],
  [43.0, -124.5],
  [40.4, -124.4],
  [38.0, -123.0],
  [36.6, -121.9],
  [34.4, -120.5],
  [34.0, -118.5],
  [32.7, -117.2],
  [32.5, -114.8],
  [31.3, -111.0],
  [31.3, -108.2],
  [29.8, -104.4],
  [29.4, -103.1],
  [26.0, -97.2],
  [26.2, -97.1],
  [28.0, -96.8],
  [29.3, -94.8],
  [29.0, -90.1],
  [29.2, -89.4],
  [30.2, -88.0],
  [30.3, -86.5],
  [29.7, -85.0],
  [27.8, -82.7],
  [25.2, -80.4],
  [26.8, -80.0],
  [30.4, -81.4],
  [32.0, -80.8],
  [33.8, -78.0],
  [35.2, -75.5],
  [36.9, -76.0],
  [38.8, -75.0],
  [40.5, -74.0],
  [41.3, -71.9],
  [42.0, -70.0],
  [43.0, -70.7],
  [44.8, -67.0],
  [45.3, -67.4],
  [45.0, -71.5],
  [45.0, -74.7],
  [44.0, -76.5],
  [43.3, -79.0],
  [42.9, -78.9],
  [42.3, -79.8],
  [41.5, -81.7],
  [41.7, -83.4],
  [42.3, -83.1],
  [43.0, -82.4],
  [45.8, -84.7],
  [46.5, -84.5],
  [47.5, -87.8],
  [48.0, -89.5],
  [49.0, -95.2],
  [49.0, -123.1],
];

const HUBS = [
  { id: "edmonton", lat: 53.5461, lon: -113.4938, hub: true, dx: -12, dy: -14, anchor: "end" },
  { id: "vaughan", lat: 43.8361, lon: -79.4983, hub: true, dx: 12, dy: -14, anchor: "start" },
  { id: "vancouver", lat: 49.2827, lon: -123.1207, dx: -10, dy: 18, anchor: "end" },
  { id: "calgary", lat: 51.0447, lon: -114.0719, dx: 12, dy: 16, anchor: "start" },
  { id: "winnipeg", lat: 49.8951, lon: -97.1384, dx: 12, dy: -12, anchor: "start" },
  { id: "chicago", lat: 41.8781, lon: -87.6298, dx: -12, dy: 18, anchor: "end" },
  { id: "detroit", lat: 42.3314, lon: -83.0458, dx: 12, dy: 18, anchor: "start" },
  { id: "dallas", lat: 32.7767, lon: -96.797, dx: 12, dy: -12, anchor: "start" },
  { id: "houston", lat: 29.7604, lon: -95.3698, dx: 12, dy: 16, anchor: "start" },
  { id: "losangeles", lat: 34.0522, lon: -118.2437, dx: 12, dy: 16, anchor: "start" },
];

const LANES = [
  ["edmonton", "vaughan"],
  ["edmonton", "calgary"],
  ["edmonton", "vancouver"],
  ["edmonton", "winnipeg"],
  ["vaughan", "detroit"],
  ["vaughan", "chicago"],
  ["winnipeg", "chicago"],
  ["chicago", "dallas"],
  ["dallas", "houston"],
  ["calgary", "losangeles"],
];

const byId = Object.fromEntries(HUBS.map((h) => [h.id, h]));

export default function CorridorGraphic({ labels }) {
  const canadaLabel = project(55.1, -98.5);
  const usaLabel = project(37.2, -104.5);
  const borderWest = project(49.0, -123.1);
  const borderEast = project(49.0, -95.2);

  return (
    <div className="overflow-hidden rounded-lg border border-slate-800 bg-[#080E1F] shadow-2xl" data-testid="corridor-graphic">
      <svg viewBox="0 0 960 620" role="img" aria-label={labels.aria} className="h-auto w-full">
        <defs>
          <linearGradient id="mw-ocean" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#0B132B" />
            <stop offset="100%" stopColor="#07101F" />
          </linearGradient>
          <linearGradient id="mw-canada" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1B2A4A" />
            <stop offset="100%" stopColor="#13203A" />
          </linearGradient>
          <linearGradient id="mw-usa" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#17243F" />
            <stop offset="100%" stopColor="#101A30" />
          </linearGradient>
          <filter id="mw-glow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="3.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <pattern id="mw-grid" width="32" height="32" patternUnits="userSpaceOnUse">
            <path d="M32 0H0V32" fill="none" stroke="rgba(148,163,184,0.08)" strokeWidth="1" />
          </pattern>
        </defs>

        <rect width="960" height="620" fill="url(#mw-ocean)" />
        <rect width="960" height="620" fill="url(#mw-grid)" />

        <path d={pathFrom(CANADA)} fill="url(#mw-canada)" stroke="#475569" strokeWidth="1.4" />
        <path d={pathFrom(USA)} fill="url(#mw-usa)" stroke="#475569" strokeWidth="1.4" />
        <path
          d={`M${borderWest[0]} ${borderWest[1]} L${borderEast[0]} ${borderEast[1]}`}
          fill="none"
          stroke="#EA580C"
          strokeOpacity="0.5"
          strokeWidth="1.6"
          strokeDasharray="5 7"
        />

        <text x={canadaLabel[0]} y={canadaLabel[1]} fill="#94A3B8" fontFamily="JetBrains Mono, monospace" fontSize="13" letterSpacing="3" className="mw-map-region">
          CANADA
        </text>
        <text x={usaLabel[0]} y={usaLabel[1]} fill="#94A3B8" fontFamily="JetBrains Mono, monospace" fontSize="13" letterSpacing="3" className="mw-map-region">
          USA
        </text>

        {LANES.map(([from, to]) => {
          const a = project(byId[from].lat, byId[from].lon);
          const b = project(byId[to].lat, byId[to].lon);
          const mx = (a[0] + b[0]) / 2;
          const my = (a[1] + b[1]) / 2 - 22;
          const primary = from === "edmonton" && to === "vaughan";
          return (
            <path
              key={`${from}-${to}`}
              d={`M${a[0]} ${a[1]} Q ${mx} ${my} ${b[0]} ${b[1]}`}
              fill="none"
              stroke="#F97316"
              strokeWidth={primary ? 3.2 : 1.8}
              strokeOpacity={primary ? 0.95 : 0.72}
              filter="url(#mw-glow)"
            />
          );
        })}

        {HUBS.map((hub) => {
          const [x, y] = project(hub.lat, hub.lon);
          return (
            <g key={hub.id}>
              {hub.hub ? <circle cx={x} cy={y} r="14" fill="#EA580C" opacity="0.18" /> : null}
              <circle
                cx={x}
                cy={y}
                r={hub.hub ? 7 : 4.5}
                fill={hub.hub ? "#EA580C" : "#0B132B"}
                stroke={hub.hub ? "#F8FAFC" : "#F97316"}
                strokeWidth={hub.hub ? 2.2 : 1.6}
              />
              <text
                x={x + hub.dx}
                y={y + hub.dy}
                textAnchor={hub.anchor}
                fill={hub.hub ? "#F8FAFC" : "#CBD5E1"}
                fontFamily="JetBrains Mono, monospace"
                fontSize={hub.hub ? 12 : 10}
                letterSpacing="1.1"
                className={hub.hub ? "mw-map-hub" : "mw-map-city"}
              >
                {labels.cities[hub.id]}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-800 px-5 py-4">
        <p className="text-sm text-slate-400">{labels.caption}</p>
        <div className="flex flex-wrap gap-3 font-mono-accent text-[10px] uppercase tracking-[0.2em] text-slate-400">
          <span className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-orange-600 ring-2 ring-white/80" /> {labels.hubLegend}
          </span>
          <span className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full border border-orange-500 bg-[#0B132B]" /> {labels.laneLegend}
          </span>
        </div>
      </div>
    </div>
  );
}
