import { MapContainer, TileLayer, CircleMarker, Polyline, Tooltip } from "react-leaflet";
import "leaflet/dist/leaflet.css";

export default function TripMap({ points = [], segments = [] }) {
  const line = (points.length ? points : segments).map((point) => [point.lat, point.lon]);
  const center = line[0] || [53.5461, -113.4938];
  return (
    <div className="mw-dark-tiles mt-4 h-64 overflow-hidden rounded-lg border border-slate-800" data-testid="trip-map">
      <MapContainer center={center} zoom={line.length > 1 ? 5 : 8} scrollWheelZoom={false} className="h-full w-full">
        <TileLayer attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>' url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />
        {line.length > 1 ? <Polyline positions={line} pathOptions={{ color: "#f97316" }} /> : null}
        {points.map((point, index) => (
          <CircleMarker key={`stop-${index}`} center={[point.lat, point.lon]} radius={7} pathOptions={{ color: "#fb923c" }}>
            <Tooltip>{point.label || `Stop ${index + 1}`}</Tooltip>
          </CircleMarker>
        ))}
        {segments.map((segment, index) => (
          <CircleMarker key={`seg-${index}`} center={[segment.lat, segment.lon]} radius={5} pathOptions={{ color: segment.notes?.length ? "#f87171" : "#34d399" }}>
            <Tooltip>{(segment.notes || []).join(" ") || "Checked"}</Tooltip>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
}
