import { useEffect, useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { API } from "@/data/site";
import { authHeaders, getToken } from "@/lib/driverAuth";
import { listHistory } from "@/lib/driverStore";

export default function DriverHome() {
  const [trip, setTrip] = useState(null);
  const [fuel, setFuel] = useState(null);
  const [pending, setPending] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const load = async () => {
      const rows = await listHistory();
      setPending(rows.filter((row) => row.status !== "sent").length);
      if (getToken()) {
        try {
          const [trips, plans] = await Promise.all([
            axios.get(`${API}/driver/trips`, { headers: authHeaders(), timeout: 15000 }),
            axios.get(`${API}/driver/fuel-plans`, { headers: authHeaders(), timeout: 15000 }),
          ]);
          const list = trips.data.trips || [];
          setTrip(list.find((item) => item.status === "current") || list.find((item) => item.status === "upcoming") || null);
          setFuel((plans.data.plans || [])[0] || null);
        } catch {
          setTrip(null);
        }
      }
      setLoading(false);
    };
    load();
  }, []);

  const actions = [
    ["/driver/scan", "Scan BOL/POD"],
    ["/driver/envelope", "New envelope"],
    ["/driver/expenses", "Add expense"],
    [fuel?.trip_id ? `/driver/trips/${fuel.trip_id}` : "/driver/trips", "Fuel plan"],
  ];

  return (
    <div className="px-3 py-4" data-testid="driver-home-page">
      {loading ? <div className="h-24 animate-pulse rounded-lg bg-slate-800" data-testid="driver-home-skeleton" /> : null}
      <section className="rounded-lg border border-slate-800 bg-[#111827] p-4" data-testid="driver-home-trip">
        <p className="text-xs font-bold uppercase tracking-wider text-orange-400">Today</p>
        {trip ? (
          <Link to={`/driver/trips/${trip.id}`} className="mt-2 block min-h-11">
            <span className="block text-lg font-semibold text-white">{trip.load?.load_no || "Assigned trip"}</span>
            <span className="text-sm text-slate-400">{(trip.load?.stops || []).map((stop) => stop.city).filter(Boolean).join(" → ")}</span>
          </Link>
        ) : (
          <p className="mt-2 text-sm text-slate-300">No trip assigned yet. Sign in to see My Trips.</p>
        )}
      </section>
      <div className="mt-3 grid grid-cols-2 gap-2">
        {actions.map(([to, label]) => (
          <Link key={label} to={to} className="flex min-h-12 items-center justify-center rounded-lg bg-orange-600 px-3 text-center text-sm font-bold text-white">
            {label}
          </Link>
        ))}
      </div>
      <Link to="/driver/history" className="mt-3 flex min-h-12 items-center justify-between rounded-lg border border-slate-800 bg-[#111827] px-4 text-sm text-slate-200" data-testid="driver-home-pending">
        <span>Pending items</span>
        <span className="font-bold text-white">{pending}</span>
      </Link>
    </div>
  );
}
