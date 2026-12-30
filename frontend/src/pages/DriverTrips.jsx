import { useEffect, useState } from "react";
import axios from "axios";
import { Link, useParams } from "react-router-dom";
import TripMap from "@/components/TripMap";
import { API } from "@/data/site";
import { useLang } from "@/i18n";
import { authHeaders, getToken } from "@/lib/driverAuth";

const mapsUrl = (stops, apple) => {
  const points = stops.map((stop) => [stop.address, stop.city, stop.region].filter(Boolean).join(", ")).filter(Boolean);
  if (!points.length) return "";
  if (apple) return `https://maps.apple.com/?daddr=${encodeURIComponent(points[points.length - 1])}&saddr=${encodeURIComponent(points[0])}`;
  const destination = encodeURIComponent(points[points.length - 1]);
  const waypoints = points.slice(0, -1).map(encodeURIComponent).join("|");
  return `https://www.google.com/maps/dir/?api=1&destination=${destination}${waypoints ? `&waypoints=${waypoints}` : ""}`;
};

export default function DriverTrips() {
  const { id } = useParams();
  const { d } = useLang();
  const copy = d.driverTrips;
  const [trips, setTrips] = useState([]);
  const [error, setError] = useState("");
  const [conditions, setConditions] = useState(null);
  const [fuelPlans, setFuelPlans] = useState([]);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!getToken()) {
      setError(copy.signIn);
      return;
    }
    axios.get(`${API}/driver/trips`, { headers: authHeaders(), timeout: 20000 })
      .then((response) => setTrips(response.data.trips || []))
      .catch((err) => setError(err?.response?.data?.detail || copy.failed));
    axios.get(`${API}/driver/fuel-plans`, { headers: authHeaders(), timeout: 20000 })
      .then((response) => setFuelPlans(response.data.plans || []))
      .catch(() => setFuelPlans([]));
  }, [copy.failed, copy.signIn]);

  const trip = trips.find((item) => item.id === id) || (!id ? null : trips[0]);
  const stops = trip?.load?.stops || [];

  const mark = async (stopIndex, status) => {
    await axios.post(`${API}/driver/trips/${trip.id}/status`, { stop_index: stopIndex, status }, { headers: authHeaders(), timeout: 20000 });
    const response = await axios.get(`${API}/driver/trips`, { headers: authHeaders(), timeout: 20000 });
    setTrips(response.data.trips || []);
  };

  const checkConditions = async () => {
    setBusy(true);
    try {
      const { data } = await axios.post(`${API}/driver/conditions`, { stops, refresh: true }, { timeout: 60000 });
      setConditions(data);
      localStorage.setItem("mw-last-conditions", JSON.stringify({ banner: data.banner, reasons: data.reasons, updated: data.updated }));
    } catch {
      setConditions({ banner: copy.conditionsFailed, reasons: [copy.conditionsFailed], level: "amber", sources: [], updated: new Date().toISOString(), points: [] });
    } finally {
      setBusy(false);
    }
  };

  if (!id) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6" data-testid="driver-trips-page">
        <h1 className="font-condensed text-3xl font-extrabold uppercase text-white">{copy.title}</h1>
        {error ? <p className="mt-4 text-sm text-orange-300">{error} <Link to="/driver/account" className="text-orange-400">{copy.account}</Link></p> : null}
        {["upcoming", "current", "completed"].map((status) => (
          <section key={status} className="mt-6">
            <h2 className="font-condensed text-sm font-bold uppercase tracking-wider text-slate-400">{copy[status]}</h2>
            <ul className="mt-2 space-y-2">
              {trips.filter((item) => item.status === status).map((item) => (
                <li key={item.id}>
                  <Link to={`/driver/trips/${item.id}`} className="block rounded-md border border-slate-800 bg-[#111827] p-4" data-testid={`trip-card-${item.id}`}>
                    <span className="font-semibold text-white">{item.load?.load_no || item.id}</span>
                    <span className="mt-1 block text-sm text-slate-400">{(item.load?.stops || []).map((stop) => stop.city).filter(Boolean).join(" → ")}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>
    );
  }

  if (!trip) {
    return <div className="mx-auto max-w-3xl px-4 py-10 text-sm text-slate-300" data-testid="driver-trip-missing">{error || copy.loading}</div>;
  }

  const first = stops[0] || {};
  const last = stops[stops.length - 1] || {};
  const envelope = `/driver/envelope?trip=${encodeURIComponent(trip.load?.load_no || "")}&truck=${encodeURIComponent(trip.truck || "")}&trailer=${encodeURIComponent(trip.trailer || "")}&from=${encodeURIComponent(first.city || "")}&to=${encodeURIComponent(last.city || "")}`;

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6" data-testid="driver-trip-detail">
      <Link to="/driver/trips" className="text-sm text-orange-400">{copy.back}</Link>
      <h1 className="font-condensed mt-2 text-3xl font-extrabold uppercase text-white">{trip.load?.load_no || copy.title}</h1>
      <p className="mt-2 text-sm text-slate-400">{trip.load?.broker} · {copy.truck} {trip.truck || "—"} · {copy.trailer} {trip.trailer || "—"}</p>
      {trip.load?.po_numbers ? <p className="mt-2 text-sm text-slate-300">PO: {Array.isArray(trip.load.po_numbers) ? trip.load.po_numbers.join(", ") : trip.load.po_numbers}</p> : null}
      <ol className="mt-6 space-y-3">
        {stops.map((stop, index) => (
          <li key={index} className="rounded-md border border-slate-800 bg-[#111827] p-4" data-testid={`trip-stop-${index}`}>
            <p className="text-xs font-bold uppercase tracking-wider text-orange-400">{stop.type} · {stop.appointment}</p>
            <p className="mt-1 font-semibold text-white">{stop.company}</p>
            <p className="text-sm text-slate-300">{[stop.address, stop.city, stop.region].filter(Boolean).join(", ")}</p>
            {stop.phone ? <a href={`tel:${stop.phone}`} className="mt-2 inline-flex min-h-11 items-center text-sm text-orange-400">{stop.contact || stop.phone}</a> : null}
            {stop.references ? <p className="text-sm text-slate-400">{stop.references}</p> : null}
            {stop.instructions ? <p className="mt-1 text-sm text-slate-300">{stop.instructions}</p> : null}
            <div className="mt-3 flex flex-wrap gap-2">
              {["arrived", "loaded", "delivered"].map((status) => (
                <button key={status} type="button" onClick={() => mark(index, status)} className="min-h-11 rounded-md border border-slate-600 px-3 text-xs font-bold uppercase" data-testid={`trip-${status}-${index}`}>
                  {copy[status]}
                </button>
              ))}
            </div>
          </li>
        ))}
      </ol>
      {fuelPlans.filter((plan) => !plan.trip_id || plan.trip_id === trip.id || plan.unit === trip.truck).slice(0, 1).map((plan) => (
        <section key={plan.id} className="mt-6 rounded-md border border-slate-800 bg-[#111827] p-4" data-testid="trip-fuel-plan">
          <p className="font-condensed text-xl font-bold uppercase text-white">{plan.title || copy.fuelPlan}</p>
          <p className="mt-1 text-xs text-slate-400">{copy.priceDate}: {plan.valid_date}{plan.stale ? ` · ${copy.stale}` : ""}</p>
          {plan.advice ? <p className="mt-2 text-sm text-slate-200">{plan.advice}</p> : null}
          {plan.route_summary ? <p className="mt-1 text-sm text-slate-400">{plan.route_summary}</p> : null}
          <ol className="mt-3 space-y-3">
            {(plan.stops || []).map((stop) => (
              <li key={`${plan.id}-${stop.order}`} className="rounded border border-slate-800 p-3 text-sm text-slate-200">
                <p className="font-semibold text-white">{stop.order}. {stop.name}</p>
                <p>{stop.city} {stop.state_prov} · {stop.highway_exit}</p>
                <p>{stop.price} {stop.currency}/{stop.unit} · {stop.card}</p>
                {stop.note ? <p className="text-slate-400">{stop.note}</p> : null}
                <div className="mt-2 flex gap-2">
                  <a className="text-orange-400" target="_blank" rel="noreferrer" href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(stop.lat && stop.lon ? `${stop.lat},${stop.lon}` : `${stop.name} ${stop.city}`)}`}>{copy.google}</a>
                  <a className="text-orange-400" target="_blank" rel="noreferrer" href={`https://maps.apple.com/?daddr=${encodeURIComponent(stop.lat && stop.lon ? `${stop.lat},${stop.lon}` : `${stop.name} ${stop.city}`)}`}>{copy.apple}</a>
                </div>
              </li>
            ))}
          </ol>
        </section>
      ))}
      <TripMap points={conditions?.points || []} segments={conditions?.segments || []} />
      <p className="mt-2 text-xs text-slate-500">{copy.routeNote}</p>
      <div className="mt-4 flex flex-wrap gap-2">
        <a href={mapsUrl(stops, false)} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center rounded-md bg-orange-600 px-4 text-sm font-bold text-white">{copy.google}</a>
        <a href={mapsUrl(stops, true)} target="_blank" rel="noreferrer" className="inline-flex min-h-11 items-center rounded-md border border-slate-600 px-4 text-sm">{copy.apple}</a>
        <button type="button" disabled={busy} onClick={checkConditions} className="min-h-11 rounded-md border border-orange-700 px-4 text-sm font-bold text-orange-400" data-testid="trip-conditions-btn">{copy.conditions}</button>
      </div>
      {conditions ? (
        <section className="mt-4 rounded-md border border-slate-800 bg-[#111827] p-4" data-testid="trip-conditions">
          <p className="font-condensed text-xl font-bold uppercase text-white">{conditions.banner}</p>
          <p className="text-xs text-slate-500">{copy.updated} {conditions.updated}</p>
          <ul className="mt-2 list-disc pl-5 text-sm text-slate-300">{(conditions.reasons || []).map((reason) => <li key={reason}>{reason}</li>)}</ul>
          {(conditions.road_events || []).length ? (
            <ul className="mt-3 space-y-2" data-testid="trip-road-events">
              {conditions.road_events.map((event, index) => (
                <li key={`${event.source}-${index}`} className="text-sm text-slate-200">{event.source}{event.closure ? " · closure" : ""} · {event.description}</li>
              ))}
            </ul>
          ) : null}
          <p className="mt-2 text-xs text-slate-500">{(conditions.sources || []).map((source) => source.name).join(" · ")}</p>
        </section>
      ) : null}
      {trip.attach_original ? (
        <button
          type="button"
          className="mt-4 inline-flex min-h-11 items-center text-sm text-orange-400"
          data-testid="trip-rate-file"
          onClick={async () => {
            const response = await axios.get(`${API}/driver/trips/${trip.id}/file`, { headers: authHeaders(), responseType: "blob", timeout: 30000 });
            const url = URL.createObjectURL(response.data);
            const link = document.createElement("a");
            link.href = url;
            link.download = "rate-confirmation.pdf";
            link.click();
            URL.revokeObjectURL(url);
          }}
        >
          {copy.downloadRate}
        </button>
      ) : (
        <p className="mt-4 text-sm text-slate-400">{copy.rateHidden}</p>
      )}
      <div className="mt-4 flex flex-wrap gap-2">
        <Link to={`/driver/scan?trip=${encodeURIComponent(trip.load?.load_no || trip.id)}`} className="inline-flex min-h-11 items-center rounded-md border border-slate-600 px-3 text-sm">{copy.scan}</Link>
        <Link to={envelope} className="inline-flex min-h-11 items-center rounded-md border border-slate-600 px-3 text-sm">{copy.envelope}</Link>
        <Link to={`/driver/photos?trip=${encodeURIComponent(trip.load?.load_no || trip.id)}`} className="inline-flex min-h-11 items-center rounded-md border border-slate-600 px-3 text-sm">{copy.photos}</Link>
      </div>
    </div>
  );
}
