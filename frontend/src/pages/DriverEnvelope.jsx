import { useEffect, useMemo, useState } from "react";
import PhotoCapture from "@/components/PhotoCapture";
import DriverHistory from "@/components/DriverHistory";
import DriverSendBar from "@/components/DriverSendBar";
import { ENVELOPE_PAPER, TERMINAL_IDS } from "@/data/envelopeLayout";
import { useLang } from "@/i18n";
import { buildEnvelopePdf } from "@/lib/driverPdf";
import { sharePdf } from "@/lib/driverShare";
import { collectPhotos, downloadPdf, submitDriverPacket } from "@/lib/driverSubmit";
import { stampTime } from "@/lib/driverMedia";
import { clearDraft, listHistory, loadDraft, loadProfile, newId, saveDraft, saveHistory, saveProfile } from "@/lib/driverStore";

const emptyLoad = () => ({
  id: newId(),
  date: "",
  tripNo: "",
  po: "",
  fromCity: "",
  toCity: "",
  miles: "",
  trailer: "",
  seal: "",
  bol: "",
  photos: [],
  fuels: [],
});

const normalizeEnvelope = (saved) => {
  const base = emptyDraft();
  const next = { ...base, ...(saved || {}) };
  const source = next.trips?.length ? next.trips : next.loads?.length ? next.loads : [emptyLoad()];
  next.trips = source.map((trip, index) => ({
    ...emptyLoad(),
    ...trip,
    id: trip.id || newId(),
    fuels: trip.fuels || (index === 0 ? next.fuels || [] : []),
  }));
  next.loads = next.trips;
  return next;
};

const emptyFuel = () => ({
  id: newId(),
  date: "",
  vendor: "",
  quantity: "",
  unit: "L",
  amount: "",
  currency: "CAD",
  city: "",
  stateProv: "",
  photos: [],
});

const emptyAdvance = () => ({ id: newId(), checkNo: "", canAmount: "", usAmount: "" });

const emptyDraft = () => {
  const profile = loadProfile();
  return {
    terminal: "",
    driver1: profile.driverName || "",
    driver2: "",
    truckNo: profile.unit || "",
    startDate: "",
    endDate: "",
    startOdometer: "",
    endOdometer: "",
    loads: [emptyLoad()],
    trips: [emptyLoad()],
    fuels: [emptyFuel()],
    comments: "",
    advances: [emptyAdvance(), emptyAdvance(), emptyAdvance()],
  };
};

export default function DriverEnvelope() {
  const { d } = useLang();
  const copy = d.driverTools;
  const [draft, setDraft] = useState(emptyDraft);
  const [history, setHistory] = useState([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pdfBlob, setPdfBlob] = useState(null);
  const [filename, setFilename] = useState("trip-envelope.pdf");
  const [subject, setSubject] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    loadDraft("envelope").then((saved) => {
      const next = normalizeEnvelope(saved);
      if (params.get("trip") || params.get("truck")) {
        next.truckNo = params.get("truck") || next.truckNo;
        next.trips = [{ ...(next.trips?.[0] || emptyLoad()), tripNo: params.get("trip") || "", fromCity: params.get("from") || "", toCity: params.get("to") || "", trailer: params.get("trailer") || "" }];
        next.loads = next.trips;
      }
      setDraft(next);
    });
    listHistory().then(setHistory);
  }, []);

  useEffect(() => {
    const id = setTimeout(() => {
      saveDraft("envelope", draft);
      saveProfile({ driverName: draft.driver1, unit: draft.truckNo });
    }, 250);
    return () => clearTimeout(id);
  }, [draft]);

  const stampLines = useMemo(
    () => [stampTime(), draft.truckNo ? `Truck ${draft.truckNo}` : "", draft.driver1].filter(Boolean),
    [draft.driver1, draft.truckNo],
  );

  const updateLoad = (id, patch) =>
    setDraft((prev) => {
      const trips = (prev.trips || prev.loads).map((load) => (load.id === id ? { ...load, ...patch } : load));
      return { ...prev, trips, loads: trips };
    });
  const moveTrip = (index, direction) =>
    setDraft((prev) => {
      const trips = [...(prev.trips || prev.loads)];
      const next = index + direction;
      if (next < 0 || next >= trips.length) return prev;
      [trips[index], trips[next]] = [trips[next], trips[index]];
      return { ...prev, trips, loads: trips };
    });
  const tripMiles = (trip) => Number(trip.miles) || 0;
  const tripFuel = (trip) => (trip.fuels || []).reduce((sum, fuel) => sum + (Number(fuel.amount) || 0), 0);
  const updateFuel = (id, patch) =>
    setDraft((prev) => ({ ...prev, fuels: prev.fuels.map((fuel) => (fuel.id === id ? { ...fuel, ...patch } : fuel)) }));
  const updateAdvance = (id, patch) =>
    setDraft((prev) => ({ ...prev, advances: prev.advances.map((row) => (row.id === id ? { ...row, ...patch } : row)) }));

  const makePdf = async () => {
    const blob = await buildEnvelopePdf(draft);
    const nextSubject = `Trip envelope - Unit ${draft.truckNo || "—"} - ${draft.driver1 || "Driver"} - ${draft.startDate || ""}-${draft.endDate || ""}`;
    const nextName = `trip-envelope-unit-${draft.truckNo || "unit"}.pdf`;
    setPdfBlob(blob);
    setFilename(nextName);
    setSubject(nextSubject);
    return { blob, nextSubject, nextName };
  };

  const savePdf = async () => {
    setBusy(true);
    setError("");
    try {
      const { blob, nextName, nextSubject } = await makePdf();
      downloadPdf(blob, nextName);
      await saveHistory({
        id: newId(),
        type: "envelope",
        subject: nextSubject,
        status: "saved",
        createdAt: new Date().toISOString(),
        filename: nextName,
        pdfBlob: blob,
      });
      setHistory(await listHistory());
      setMessage(copy.savedPdf);
    } catch {
      setError(copy.sendError);
    } finally {
      setBusy(false);
    }
  };

  const sendDispatch = async () => {
    setBusy(true);
    setError("");
    setMessage("");
    let historyId = null;
    try {
      const { blob, nextSubject, nextName } = await makePdf();
      historyId = newId();
      await saveHistory({
        id: historyId,
        type: "envelope",
        subject: nextSubject,
        status: "saved",
        createdAt: new Date().toISOString(),
        filename: nextName,
        pdfBlob: blob,
        kind: "envelope",
        searchText: `${draft.truckNo || ""} ${(draft.loads || []).map((load) => `${load.tripNo || ""} ${load.bol || ""}`).join(" ")}`,
      });
      setHistory(await listHistory());
      const body = [
        nextSubject,
        `Terminal: ${draft.terminal || ""}`,
        `Driver 1: ${draft.driver1 || ""}`,
        `Driver 2: ${draft.driver2 || ""}`,
        `Truck No.: ${draft.truckNo || ""}`,
        `Start Date: ${draft.startDate || ""}`,
        `End Date: ${draft.endDate || ""}`,
        `Start Odometer: ${draft.startOdometer || ""}`,
        `End Odometer: ${draft.endOdometer || ""}`,
        `Trips: ${(draft.trips || draft.loads || []).length}`,
        ...(draft.trips || draft.loads || []).map((trip, index) => `Trip ${index + 1}: ${trip.tripNo || ""} PO ${trip.po || ""} ${trip.fromCity || ""}-${trip.toCity || ""} ${trip.date || ""} miles ${trip.miles || ""} BOL ${trip.bol || ""} seal ${trip.seal || ""} fuel ${(trip.fuels || []).length}`),
        `Envelope miles: ${(draft.trips || []).reduce((sum, trip) => sum + (Number(trip.miles) || 0), 0)}`,
        `Fuel stops: ${(draft.trips || []).reduce((sum, trip) => sum + (trip.fuels || []).length, 0) || (draft.fuels || []).length}`,
      ].join("\n");
      const sendResult = await submitDriverPacket({
        kind: "envelope",
        subject: nextSubject,
        body,
        pdfBlob: blob,
        filename: nextName,
        photos: collectPhotos(draft),
      });
      await saveHistory({
        id: historyId,
        type: "envelope",
        subject: nextSubject,
        status: "sent",
        sentAt: new Date().toISOString(),
        filename: nextName,
        pdfBlob: blob,
        kind: "envelope",
        body,
        photos: collectPhotos(draft),
        sendResult,
        searchText: `${draft.truckNo || ""} ${(draft.loads || []).map((load) => `${load.tripNo || ""} ${load.bol || ""}`).join(" ")}`,
      });
      await clearDraft("envelope");
      setDraft(emptyDraft());
      setHistory(await listHistory());
      setMessage(copy.sentDispatch);
    } catch (error) {
      if (historyId) {
        await saveHistory({
          id: historyId,
          type: "envelope",
          subject: subject || "Trip envelope",
          status: "failed",
          createdAt: new Date().toISOString(),
          filename: filename || "trip-envelope.pdf",
          pdfBlob,
          kind: "envelope",
          sendResult: { ok: false, error: error?.message || "send-failed" },
        });
        setHistory(await listHistory());
      }
      setError(copy.sendFailedShare);
    } finally {
      setBusy(false);
    }
  };

  const shareFallback = async () => {
    if (!pdfBlob) return;
    try {
      await sharePdf({ blob: pdfBlob, filename, subject, text: subject });
    } catch (err) {
      if (err?.name !== "AbortError") setError(copy.sendError);
    }
  };

  return (
    <div className="mx-auto max-w-3xl overflow-x-hidden px-4 py-8 sm:px-6" data-testid="driver-envelope-page">
      <div className="rounded-lg border border-slate-800 bg-white p-4 text-slate-900" data-testid="envelope-paper">
        <div className="flex items-start justify-between gap-3">
          <img src="/images/logo-trimmed.png" alt="" className="h-16 w-16 object-contain" />
          <div className="text-right text-xs font-bold leading-5">
            <p>{ENVELOPE_PAPER.company}</p>
            <p>{ENVELOPE_PAPER.tel}</p>
            <p>{ENVELOPE_PAPER.safety}</p>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 border border-black text-center text-[10px] font-bold sm:grid-cols-4 sm:text-xs">
          <div className="border-r border-black px-1 py-2">{ENVELOPE_PAPER.terminalsLabel}</div>
          {TERMINAL_IDS.map((id, i) => (
            <button
              key={id}
              type="button"
              onClick={() => setDraft({ ...draft, terminal: id })}
              data-testid={`envelope-terminal-${id}`}
              className={`border-black px-1 py-2 ${i < 2 ? "border-r" : ""} ${draft.terminal === id ? "bg-orange-100" : ""}`}
            >
              {draft.terminal === id ? "☑" : "☐"} {ENVELOPE_PAPER.terminals[i]}
            </button>
          ))}
        </div>

        <p className="mt-3 text-xs">{ENVELOPE_PAPER.fillNote}</p>
        <p className="mt-2 bg-black px-2 py-2 text-center text-xs font-bold text-white">{ENVELOPE_PAPER.delayNote}</p>

        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <label className="text-xs font-semibold">{ENVELOPE_PAPER.driver1}
            <input className="mt-1 w-full border border-black px-2 py-2 text-sm" data-testid="envelope-driver1" value={draft.driver1} onChange={(e) => setDraft({ ...draft, driver1: e.target.value })} />
          </label>
          <label className="text-xs font-semibold">{ENVELOPE_PAPER.driver2}
            <input className="mt-1 w-full border border-black px-2 py-2 text-sm" data-testid="envelope-driver2" value={draft.driver2} onChange={(e) => setDraft({ ...draft, driver2: e.target.value })} />
          </label>
          <label className="text-xs font-semibold">{ENVELOPE_PAPER.truckNo}
            <input className="mt-1 w-full border border-black px-2 py-2 text-sm" data-testid="envelope-truck" value={draft.truckNo} onChange={(e) => setDraft({ ...draft, truckNo: e.target.value })} />
          </label>
          <label className="text-xs font-semibold">{ENVELOPE_PAPER.startDate}
            <input type="date" className="mt-1 w-full border border-black px-2 py-2 text-sm" data-testid="envelope-start" value={draft.startDate} onChange={(e) => setDraft({ ...draft, startDate: e.target.value })} />
          </label>
          <label className="text-xs font-semibold">{ENVELOPE_PAPER.endDate}
            <input type="date" className="mt-1 w-full border border-black px-2 py-2 text-sm" value={draft.endDate} onChange={(e) => setDraft({ ...draft, endDate: e.target.value })} />
          </label>
          <label className="text-xs font-semibold">{ENVELOPE_PAPER.startOdometer}
            <input className="mt-1 w-full border border-black px-2 py-2 text-sm" data-testid="envelope-odo-start" value={draft.startOdometer} onChange={(e) => setDraft({ ...draft, startOdometer: e.target.value })} />
          </label>
          <label className="text-xs font-semibold">{ENVELOPE_PAPER.endOdometer}
            <input className="mt-1 w-full border border-black px-2 py-2 text-sm" data-testid="envelope-odo-end" value={draft.endOdometer} onChange={(e) => setDraft({ ...draft, endOdometer: e.target.value })} />
          </label>
        </div>

        <h2 className="mt-5 text-center text-sm font-bold">{ENVELOPE_PAPER.loadTitle}</h2>
        {(draft.trips || draft.loads).map((load, i) => (
          <div key={load.id} className="mt-2 border border-black p-2" data-testid={`envelope-load-${i}`}>
            <div className="mb-2 flex items-center justify-between gap-2">
              <p className="text-xs font-bold">Trip {i + 1}</p>
              <div className="flex gap-1">
                <button type="button" className="min-h-11 px-2 text-xs" onClick={() => moveTrip(i, -1)}>Up</button>
                <button type="button" className="min-h-11 px-2 text-xs" onClick={() => moveTrip(i, 1)}>Down</button>
                <button type="button" className="min-h-11 px-2 text-xs" data-testid={`envelope-remove-trip-${i}`} onClick={() => setDraft((prev) => { const trips = (prev.trips || prev.loads).filter((item) => item.id !== load.id); return { ...prev, trips: trips.length ? trips : [emptyLoad()], loads: trips.length ? trips : [emptyLoad()] }; })}>Remove</button>
              </div>
            </div>
            <div className="grid gap-2 sm:grid-cols-2">
              <input className="border border-slate-400 px-2 py-2 text-sm" placeholder={ENVELOPE_PAPER.loadColumns[0]} type="date" value={load.date} onChange={(e) => updateLoad(load.id, { date: e.target.value })} />
              <input className="border border-slate-400 px-2 py-2 text-sm" placeholder={ENVELOPE_PAPER.loadColumns[1]} data-testid={`envelope-trip-${i}`} value={load.tripNo} onChange={(e) => updateLoad(load.id, { tripNo: e.target.value })} />
              <input className="border border-slate-400 px-2 py-2 text-sm" placeholder="Load / PO" value={load.po || ""} onChange={(e) => updateLoad(load.id, { po: e.target.value })} />
              <input className="border border-slate-400 px-2 py-2 text-sm" placeholder="Miles" value={load.miles || ""} onChange={(e) => updateLoad(load.id, { miles: e.target.value })} />
              <input className="border border-slate-400 px-2 py-2 text-sm" placeholder={ENVELOPE_PAPER.loadColumns[2]} value={load.fromCity} onChange={(e) => updateLoad(load.id, { fromCity: e.target.value })} />
              <input className="border border-slate-400 px-2 py-2 text-sm" placeholder={ENVELOPE_PAPER.loadColumns[3]} value={load.toCity} onChange={(e) => updateLoad(load.id, { toCity: e.target.value })} />
              <input className="border border-slate-400 px-2 py-2 text-sm" placeholder={ENVELOPE_PAPER.loadColumns[4]} value={load.trailer} onChange={(e) => updateLoad(load.id, { trailer: e.target.value })} />
              <input className="border border-slate-400 px-2 py-2 text-sm" placeholder={ENVELOPE_PAPER.loadColumns[5]} value={load.seal} onChange={(e) => updateLoad(load.id, { seal: e.target.value })} />
              <input className="border border-slate-400 px-2 py-2 text-sm sm:col-span-2" placeholder={copy.bolOptional} value={load.bol} onChange={(e) => updateLoad(load.id, { bol: e.target.value })} />
            </div>
            <p className="mt-2 text-xs font-semibold">Trip miles {tripMiles(load)} · Trip fuel {tripFuel(load).toFixed(2)}</p>
            {(load.fuels || []).map((fuel) => (
              <div key={fuel.id} className="mt-2 grid grid-cols-2 gap-1">
                <input className="border border-slate-400 px-2 py-2 text-sm" placeholder="Fuel vendor" value={fuel.vendor} onChange={(e) => updateLoad(load.id, { fuels: load.fuels.map((item) => item.id === fuel.id ? { ...item, vendor: e.target.value } : item) })} />
                <input className="border border-slate-400 px-2 py-2 text-sm" placeholder="Amount" value={fuel.amount} onChange={(e) => updateLoad(load.id, { fuels: load.fuels.map((item) => item.id === fuel.id ? { ...item, amount: e.target.value } : item) })} />
              </div>
            ))}
            <button type="button" className="mt-2 min-h-11 text-xs font-semibold text-orange-700" onClick={() => updateLoad(load.id, { fuels: [...(load.fuels || []), emptyFuel()] })}>Add trip fuel</button>
            <div className="mt-2">
              <PhotoCapture photos={load.photos} onChange={(photos) => updateLoad(load.id, { photos })} stampLines={[...stampLines, load.trailer, load.seal].filter(Boolean)} labels={copy} testid={`envelope-load-photos-${i}`} />
            </div>
          </div>
        ))}
        <button type="button" onClick={() => setDraft((prev) => { const trips = [...(prev.trips || prev.loads), emptyLoad()]; return { ...prev, trips, loads: trips }; })} className="mt-2 min-h-11 text-sm font-semibold text-orange-700" data-testid="envelope-add-load">Add trip</button>
        <p className="mt-2 text-xs font-bold" data-testid="envelope-totals">Envelope miles {(draft.trips || []).reduce((sum, trip) => sum + tripMiles(trip), 0)} · Envelope fuel {(draft.trips || []).reduce((sum, trip) => sum + tripFuel(trip), 0).toFixed(2)}</p>

        <h2 className="mt-5 text-center text-sm font-bold">{ENVELOPE_PAPER.fuelTitle}</h2>
        {draft.fuels.map((fuel, i) => (
          <div key={fuel.id} className="mt-2 border border-black p-2" data-testid={`envelope-fuel-${i}`}>
            <div className="grid gap-2 sm:grid-cols-2">
              <input className="border border-slate-400 px-2 py-2 text-sm" type="date" value={fuel.date} onChange={(e) => updateFuel(fuel.id, { date: e.target.value })} />
              <input className="border border-slate-400 px-2 py-2 text-sm" placeholder={ENVELOPE_PAPER.fuelColumns[1]} value={fuel.vendor} onChange={(e) => updateFuel(fuel.id, { vendor: e.target.value })} />
              <input className="border border-slate-400 px-2 py-2 text-sm" placeholder={ENVELOPE_PAPER.fuelColumns[2]} value={fuel.quantity} onChange={(e) => updateFuel(fuel.id, { quantity: e.target.value })} />
              <select className="border border-slate-400 px-2 py-2 text-sm" value={fuel.unit} onChange={(e) => updateFuel(fuel.id, { unit: e.target.value })}>
                <option value="L">L</option>
                <option value="gal">gal</option>
              </select>
              <input className="border border-slate-400 px-2 py-2 text-sm" placeholder={ENVELOPE_PAPER.fuelColumns[3]} value={fuel.amount} onChange={(e) => updateFuel(fuel.id, { amount: e.target.value })} />
              <select className="border border-slate-400 px-2 py-2 text-sm" value={fuel.currency} onChange={(e) => updateFuel(fuel.id, { currency: e.target.value })}>
                <option>CAD</option>
                <option>USD</option>
              </select>
              <input className="border border-slate-400 px-2 py-2 text-sm" placeholder={ENVELOPE_PAPER.fuelColumns[4]} value={fuel.city} onChange={(e) => updateFuel(fuel.id, { city: e.target.value })} />
              <input className="border border-slate-400 px-2 py-2 text-sm" placeholder={ENVELOPE_PAPER.fuelColumns[5]} value={fuel.stateProv} onChange={(e) => updateFuel(fuel.id, { stateProv: e.target.value })} />
            </div>
            <div className="mt-2">
              <PhotoCapture photos={fuel.photos} onChange={(photos) => updateFuel(fuel.id, { photos })} stampLines={stampLines} labels={copy} testid={`envelope-fuel-photos-${i}`} />
            </div>
          </div>
        ))}
        <button type="button" onClick={() => setDraft({ ...draft, fuels: [...draft.fuels, emptyFuel()] })} className="mt-2 text-sm font-semibold text-orange-700" data-testid="envelope-add-fuel">{copy.addFuel}</button>

        <label className="mt-5 block text-center text-sm font-bold">{ENVELOPE_PAPER.comments}
          <textarea className="mt-2 w-full border border-black px-2 py-2 text-left text-sm font-normal" rows={3} data-testid="envelope-comments" value={draft.comments} onChange={(e) => setDraft({ ...draft, comments: e.target.value })} />
        </label>

        <div className="mt-4 grid gap-3 sm:grid-cols-2">
          <div className="border border-black p-3 text-center text-xs font-bold leading-5">
            <p>{ENVELOPE_PAPER.driveSafe}</p>
            <p>{ENVELOPE_PAPER.driveSafeLine2}</p>
            <p>{ENVELOPE_PAPER.driveSafeLine3}</p>
            <p>{ENVELOPE_PAPER.driveSafeLine4}</p>
          </div>
          <div className="border border-black p-2">
            <p className="text-center text-xs font-bold">{ENVELOPE_PAPER.advanceTitle}</p>
            {draft.advances.map((row) => (
              <div key={row.id} className="mt-2 grid grid-cols-3 gap-1">
                <input className="border border-slate-400 px-1 py-1 text-xs" placeholder={ENVELOPE_PAPER.advanceTitle} value={row.checkNo} onChange={(e) => updateAdvance(row.id, { checkNo: e.target.value })} />
                <input className="border border-slate-400 px-1 py-1 text-xs" placeholder={ENVELOPE_PAPER.advanceCan} value={row.canAmount} onChange={(e) => updateAdvance(row.id, { canAmount: e.target.value })} />
                <input className="border border-slate-400 px-1 py-1 text-xs" placeholder={ENVELOPE_PAPER.advanceUs} value={row.usAmount} onChange={(e) => updateAdvance(row.id, { usAmount: e.target.value })} />
              </div>
            ))}
          </div>
        </div>
      </div>

      <DriverSendBar
        labels={copy}
        busy={busy}
        sent={Boolean(message === copy.sentDispatch)}
        message={message}
        error={error}
        onSave={savePdf}
        onSend={sendDispatch}
        onShare={shareFallback}
        testid="envelope-actions"
      />
      <DriverHistory rows={history} labels={copy} type="envelope" />
    </div>
  );
}
