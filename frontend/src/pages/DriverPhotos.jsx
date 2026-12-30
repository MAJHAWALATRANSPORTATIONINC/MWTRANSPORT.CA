import { useEffect, useMemo, useState } from "react";
import PhotoCapture from "@/components/PhotoCapture";
import DriverHistory from "@/components/DriverHistory";
import DriverSendBar from "@/components/DriverSendBar";
import { useLang } from "@/i18n";
import { buildPhotosPdf } from "@/lib/driverPdf";
import { sharePdf } from "@/lib/driverShare";
import { downloadPdf, submitDriverPacket } from "@/lib/driverSubmit";
import { readLocation, stampTime } from "@/lib/driverMedia";
import { clearDraft, listHistory, loadDraft, loadProfile, newId, saveDraft, saveHistory, saveProfile } from "@/lib/driverStore";

const emptyDraft = () => {
  const profile = loadProfile();
  return {
    type: "seal",
    unit: profile.unit || "",
    trailer: "",
    seal: "",
    notes: "",
    location: "",
    takenAt: new Date().toISOString(),
    photos: [],
  };
};

export default function DriverPhotos() {
  const { d } = useLang();
  const copy = d.driverTools;
  const [draft, setDraft] = useState(emptyDraft);
  const [history, setHistory] = useState([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pdfBlob, setPdfBlob] = useState(null);
  const [filename, setFilename] = useState("photos.pdf");
  const [subject, setSubject] = useState("");

  useEffect(() => {
    loadDraft("photos").then((saved) => {
      if (saved) setDraft({ ...emptyDraft(), ...saved, takenAt: saved.takenAt || new Date().toISOString() });
    });
    listHistory().then(setHistory);
  }, []);

  useEffect(() => {
    const id = setTimeout(() => {
      saveDraft("photos", draft);
      if (draft.unit) saveProfile({ ...loadProfile(), unit: draft.unit });
    }, 250);
    return () => clearTimeout(id);
  }, [draft]);

  const takenAtLabel = stampTime(new Date(draft.takenAt || Date.now()));
  const stampLines = useMemo(
    () => [takenAtLabel, draft.unit ? `${copy.unit} ${draft.unit}` : "", draft.trailer ? `${copy.trailer} ${draft.trailer}` : ""].filter(Boolean),
    [copy.trailer, copy.unit, draft.trailer, draft.unit, takenAtLabel],
  );

  const allowLocation = async () => {
    const loc = await readLocation();
    if (loc) setDraft((prev) => ({ ...prev, location: `${loc.lat.toFixed(5)}, ${loc.lng.toFixed(5)}` }));
  };

  const makePdf = async () => {
    const payload = { ...draft, typeLabel: copy.photoTypes[draft.type], takenAtLabel };
    const blob = await buildPhotosPdf(payload, copy.pdf);
    const nextSubject = `${copy.photoTypes[draft.type]} photos - Unit ${draft.unit || "—"} - Trailer ${draft.trailer || "—"} - Seal ${draft.seal || "—"} - ${takenAtLabel}`;
    const nextName = `photos-unit-${draft.unit || "unit"}.pdf`;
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
      await saveHistory({ id: newId(), type: "photos", subject: nextSubject, status: "saved", createdAt: new Date().toISOString(), filename: nextName, pdfBlob: blob });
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
      await saveHistory({ id: historyId, type: "photos", subject: nextSubject, status: "saved", createdAt: new Date().toISOString(), filename: nextName, pdfBlob: blob, kind: "photos", searchText: `${draft.unit || ""} ${draft.trailer || ""}` });
      setHistory(await listHistory());
      const body = [nextSubject, `Unit: ${draft.unit || ""}`, `Trailer: ${draft.trailer || ""}`, `Seal: ${draft.seal || ""}`, `When: ${takenAtLabel}`].join("\n");
      const sendResult = await submitDriverPacket({ kind: "photos", subject: nextSubject, body, pdfBlob: blob, filename: nextName, photos: draft.photos });
      await saveHistory({ id: historyId, type: "photos", subject: nextSubject, status: "sent", sentAt: new Date().toISOString(), filename: nextName, pdfBlob: blob, kind: "photos", body, photos: draft.photos, sendResult, searchText: `${draft.unit || ""} ${draft.trailer || ""}` });
      await clearDraft("photos");
      setDraft(emptyDraft());
      setHistory(await listHistory());
      setMessage(copy.sentDispatch);
    } catch (error) {
      if (historyId) {
        await saveHistory({ id: historyId, type: "photos", subject: subject || "Photos", status: "failed", createdAt: new Date().toISOString(), filename, pdfBlob, kind: "photos", sendResult: { ok: false, error: error?.message || "send-failed" } });
        setHistory(await listHistory());
      }
      setError(copy.sendFailedShare);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl overflow-x-hidden px-4 py-8 sm:px-6" data-testid="driver-photos-page">
      <p className="font-mono-accent text-[10px] uppercase tracking-[0.25em] text-orange-500">{copy.photosEyebrow}</p>
      <h1 className="font-condensed mt-2 text-3xl font-extrabold uppercase tracking-wide text-white">{copy.photosTitle}</h1>
      <p className="mt-2 text-sm text-slate-400">{copy.offlineNote}</p>
      <div className="mt-6 grid grid-cols-2 gap-2">
        {Object.entries(copy.photoTypes).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setDraft({ ...draft, type: key })}
            data-testid={`photo-type-${key}`}
            className={`rounded-md border px-3 py-3 text-sm font-semibold ${draft.type === key ? "border-orange-500 bg-orange-600/15 text-orange-300" : "border-slate-700 text-slate-300"}`}
          >
            {label}
          </button>
        ))}
      </div>
      <div className="mt-4 grid gap-4 sm:grid-cols-2">
        <label className="text-sm text-slate-300">{copy.unit}
          <input className="mw-input mt-2" data-testid="photos-unit" value={draft.unit} onChange={(e) => setDraft({ ...draft, unit: e.target.value })} />
        </label>
        <label className="text-sm text-slate-300">{copy.trailer}
          <input className="mw-input mt-2" data-testid="photos-trailer" value={draft.trailer} onChange={(e) => setDraft({ ...draft, trailer: e.target.value })} />
        </label>
        {draft.type === "seal" && (
          <label className="text-sm text-slate-300 sm:col-span-2">{copy.seal}
            <input className="mw-input mt-2" data-testid="photos-seal" value={draft.seal} onChange={(e) => setDraft({ ...draft, seal: e.target.value })} />
          </label>
        )}
      </div>
      <p className="mt-4 text-sm text-slate-400">{copy.when}: {takenAtLabel}</p>
      <button type="button" onClick={allowLocation} className="mt-2 text-sm text-orange-400" data-testid="photos-location">
        {draft.location ? `${copy.location}: ${draft.location}` : copy.allowLocation}
      </button>
      {draft.type === "pretrip" && (
        <div className="mt-4 rounded-md border border-slate-800 bg-[#0E1730] p-4" data-testid="pretrip-checklist">
          <p className="text-sm font-semibold text-white">{copy.pretripGuide}</p>
          <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-slate-300">
            {copy.pretripItems.map((item) => <li key={item}>{item}</li>)}
          </ul>
        </div>
      )}
      <label className="mt-4 block text-sm text-slate-300">{copy.notes}
        <textarea className="mw-input mt-2 resize-none" rows={2} value={draft.notes} onChange={(e) => setDraft({ ...draft, notes: e.target.value })} />
      </label>
      <div className="mt-4">
        <PhotoCapture photos={draft.photos} onChange={(photos) => setDraft({ ...draft, photos, takenAt: new Date().toISOString() })} stampLines={stampLines} labels={copy} testid="driver-photo-capture" />
      </div>
      <DriverSendBar
        labels={copy}
        busy={busy}
        message={message}
        error={error}
        onSave={savePdf}
        onSend={sendDispatch}
        onShare={async () => { if (pdfBlob) await sharePdf({ blob: pdfBlob, filename, subject, text: subject }); }}
        testid="photos-actions"
      />
      <DriverHistory rows={history} labels={copy} type="photos" />
    </div>
  );
}
