import { useState } from "react";
import axios from "axios";
import TripMap from "@/components/TripMap";
import { API } from "@/data/site";
import { useLang } from "@/i18n";

export default function DriverConditions() {
  const { d } = useLang();
  const copy = d.driverTrips;
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const check = () => {
    setBusy(true);
    setError("");
    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const { data } = await axios.post(
            `${API}/driver/conditions`,
            { lat: position.coords.latitude, lon: position.coords.longitude, refresh: true },
            { timeout: 60000 },
          );
          setResult(data);
          localStorage.setItem("mw-last-conditions", JSON.stringify({ banner: data.banner, reasons: data.reasons, updated: data.updated }));
        } catch {
          setError(copy.conditionsFailed);
        } finally {
          setBusy(false);
        }
      },
      () => {
        setBusy(false);
        setError(copy.locationDenied);
      },
    );
  };

  return (
    <div className="mx-auto max-w-3xl px-4 py-10 sm:px-6" data-testid="driver-conditions-page">
      <h1 className="font-condensed text-3xl font-extrabold uppercase text-white">{copy.conditionsTitle}</h1>
      <p className="mt-2 text-sm text-slate-400">{copy.conditionsLead}</p>
      <button type="button" disabled={busy} onClick={check} className="font-condensed mt-4 min-h-11 rounded-md bg-orange-600 px-4 text-sm font-bold uppercase text-white" data-testid="conditions-check-btn">
        {copy.conditions}
      </button>
      {error ? <p className="mt-3 text-sm text-orange-300">{error}</p> : null}
      {result ? (
        <section className="mt-4 rounded-md border border-slate-800 bg-[#111827] p-4" data-testid="conditions-result">
          <p className="font-condensed text-xl font-bold uppercase text-white">{result.banner}</p>
          <p className="text-xs text-slate-500">{copy.updated} {result.updated}</p>
          <ul className="mt-2 list-disc pl-5 text-sm text-slate-300">{(result.reasons || []).map((reason) => <li key={reason}>{reason}</li>)}</ul>
          {(result.road_events || []).length ? (
            <ul className="mt-3 space-y-2" data-testid="conditions-road-events">
              {result.road_events.map((event, index) => (
                <li key={`${event.source}-${index}`} className="text-sm text-slate-200">
                  <span className="font-semibold text-orange-300">{event.source}</span>
                  {event.closure ? " · closure" : ""} · {event.description}
                </li>
              ))}
            </ul>
          ) : null}
          <p className="mt-2 text-xs text-slate-400">
            {(result.sources || []).map((source) => (
              <a key={source.name} href={source.url} className="mr-2 text-orange-400" target="_blank" rel="noreferrer">{source.name}</a>
            ))}
          </p>
          <TripMap points={result.points || []} segments={result.segments || []} />
          <p className="mt-2 text-xs text-slate-500">{result.routing_note}</p>
        </section>
      ) : null}
    </div>
  );
}
