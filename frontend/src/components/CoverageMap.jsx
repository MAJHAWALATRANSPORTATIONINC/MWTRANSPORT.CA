import { useEffect } from "react";
import { MapContainer, TileLayer, CircleMarker, Polyline, Tooltip, useMap } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { useLang } from "@/i18n";
import usePrefersReducedMotion from "@/hooks/usePrefersReducedMotion";

const CITIES = [
  { name: "Edmonton AB", pos: [53.5461, -113.4938], hub: true },
  { name: "Vancouver BC", pos: [49.2827, -123.1207] },
  { name: "Prince George BC", pos: [53.9171, -122.7497] },
  { name: "Calgary AB", pos: [51.0447, -114.0719] },
  { name: "Winnipeg MB", pos: [49.8951, -97.1384] },
  { name: "Toronto ON", pos: [43.6532, -79.3832] },
  { name: "Montréal QC", pos: [45.5019, -73.5674] },
  { name: "Dartmouth NS", pos: [44.6713, -63.5771] },
  { name: "St. John's NL", pos: [47.5615, -52.7126] },
  { name: "Chicago IL", pos: [41.8781, -87.6298] },
  { name: "Detroit MI", pos: [42.3314, -83.0458] },
];

const SERVED = [
  { name: "Hudson OH", pos: [41.2401, -81.4407] },
  { name: "Grain Valley MO", pos: [39.0156, -94.1986] },
  { name: "Sarnia ON", pos: [42.9994, -82.3089] },
  { name: "Medina OH", pos: [41.1431, -81.8638] },
  { name: "Geneva NY", pos: [42.867, -76.9855] },
  { name: "Blue Earth MN", pos: [43.6375, -94.1022] },
  { name: "Faribault MN", pos: [44.295, -93.2688] },
  { name: "Mississauga ON", pos: [43.589, -79.6441] },
  { name: "Goderich ON", pos: [43.7428, -81.7139] },
  { name: "Alma MI", pos: [43.3789, -84.6597] },
  { name: "Kalamazoo MI", pos: [42.2917, -85.5872] },
  { name: "Cleveland OH", pos: [41.4993, -81.6944] },
  { name: "Little Rock AR", pos: [34.7465, -92.2896] },
  { name: "Dallas TX", pos: [32.7767, -96.797] },
  { name: "Houston TX", pos: [29.7604, -95.3698] },
  { name: "Los Angeles CA", pos: [34.0522, -118.2437] },
  { name: "Stockton CA", pos: [37.9577, -121.2908] },
  { name: "Portland OR", pos: [45.5152, -122.6784] },
  { name: "Charlotte NC", pos: [35.2271, -80.8431] },
  { name: "Greenville SC", pos: [34.8526, -82.394] },
  { name: "Allentown PA", pos: [40.6023, -75.4714] },
  { name: "Albany NY", pos: [42.6526, -73.7562] },
  { name: "Worcester MA", pos: [42.2626, -71.8023] },
];

const LANES = [
  [[49.8951, -97.1384], [50.8, -84], [47.5615, -52.7126]],
  [[44.6713, -63.5771], [52.5, -99], [53.9171, -122.7497]],
];

const CORRIDORS = [
  [[53.5461, -113.4938], [41.8781, -87.6298]],
  [[45.5019, -73.5674], [42.3314, -83.0458]],
];

function MapRouteMotion({ enabled }) {
  const map = useMap();

  useEffect(() => {
    const apply = () => {
      const root = map.getContainer();
      root.querySelectorAll("path.mw-lane-flow, path.mw-hub-pulse").forEach((path) => {
        path.classList.remove("mw-lane-flow", "mw-hub-pulse");
      });
      if (!enabled) return;
      root.querySelectorAll(".leaflet-overlay-pane path").forEach((path) => {
        const stroke = (path.getAttribute("stroke") || "").toUpperCase();
        const weight = Number(path.getAttribute("stroke-width") || 0);
        if (stroke === "#EA580C" && weight >= 3) path.classList.add("mw-lane-flow");
        if (stroke === "#64748B") path.classList.add("mw-lane-flow");
        if (stroke === "#F8FAFC") path.classList.add("mw-hub-pulse");
      });
    };
    apply();
    const timers = [80, 250, 600].map((ms) => window.setTimeout(apply, ms));
    map.on("zoomend moveend layeradd", apply);
    return () => {
      timers.forEach((timer) => window.clearTimeout(timer));
      map.off("zoomend moveend layeradd", apply);
    };
  }, [enabled, map]);

  return null;
}

export default function CoverageMap() {
  const { d } = useLang();
  const reduced = usePrefersReducedMotion();
  return (
    <div className="mw-dark-tiles overflow-hidden rounded-lg border border-slate-800 shadow-2xl" data-testid="coverage-map">
      <MapContainer
        center={[50, -98]}
        zoom={4}
        scrollWheelZoom={false}
        className="z-0 h-[380px] w-full sm:h-[460px]"
      >
        <TileLayer
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
        />
        <MapRouteMotion enabled={!reduced} />
        {CORRIDORS.map((line, i) => (
          <Polyline key={`c-${i}`} positions={line} pathOptions={{ color: "#64748B", weight: 2, dashArray: "6 8", opacity: 0.7 }} />
        ))}
        {LANES.map((line, i) => (
          <Polyline key={`l-${i}`} positions={line} pathOptions={{ color: "#EA580C", weight: 3.5, opacity: 0.95 }} />
        ))}
        {CITIES.map((city) => (
          <CircleMarker
            key={city.name}
            center={city.pos}
            radius={city.hub ? 9 : 5.5}
            pathOptions={{
              color: city.hub ? "#F8FAFC" : "#EA580C",
              weight: city.hub ? 2.5 : 1.5,
              fillColor: city.hub ? "#EA580C" : "#0B132B",
              fillOpacity: 1,
            }}
          >
            <Tooltip permanent={city.hub} direction="top" offset={[0, -10]} className="mw-map-tip">
              {city.hub ? d.home.coverage.hub : city.name}
            </Tooltip>
          </CircleMarker>
        ))}
        {SERVED.map((city) => (
          <CircleMarker
            key={city.name}
            center={city.pos}
            radius={3.5}
            pathOptions={{ color: "#F97316", weight: 1, fillColor: "#F97316", fillOpacity: 0.85 }}
          >
            <Tooltip direction="top" offset={[0, -6]} className="mw-map-tip">
              {city.name}
            </Tooltip>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
}
