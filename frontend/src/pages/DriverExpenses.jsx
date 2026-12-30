import { useEffect, useMemo, useState } from "react";
import PhotoCapture from "@/components/PhotoCapture";
import DriverHistory from "@/components/DriverHistory";
import DriverSendBar from "@/components/DriverSendBar";
import { useLang } from "@/i18n";
import { buildExpensePdf } from "@/lib/driverPdf";
import { sharePdf } from "@/lib/driverShare";
import { downloadPdf, submitDriverPacket } from "@/lib/driverSubmit";
import { stampTime } from "@/lib/driverMedia";
import { clearDraft, listHistory, loadDraft, loadProfile, newId, saveDraft, saveHistory, saveProfile } from "@/lib/driverStore";

const emptyDraft = () => {
  const profile = loadProfile();
  return {
    date: "",
    category: "fuel",
    vendor: "",
    amount: "",
    currency: "CAD",
    tax: "",
    paidBy: "company",
    unit: profile.unit || "",
    notes: "",
    photos: [],
  };
};

export default function DriverExpenses() {
  const { d } = useLang();
  const copy = d.driverTools;
  const [draft, setDraft] = useState(emptyDraft);
  const [history, setHistory] = useState([]);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [pdfBlob, setPdfBlob] = useState(null);
  const [filename, setFilename] = useState("expense.pdf");
  const [subject, setSubject] = useState("");

  useEffect(() => {
    loadDraft("expense").then((saved) => {
      if (saved) setDraft({ ...emptyDraft(), ...saved });
    });
    listHistory().then(setHistory);
  }, []);

  useEffect(() => {
    const id = setTimeout(() => {
      saveDraft("expense", draft);
      if (draft.unit) saveProfile({ ...loadProfile(), unit: draft.unit });
    }, 250);
    return () => clearTimeout(id);
  }, [draft]);

  const stampLines = useMemo(() => [stampTime(), draft.unit ? `${copy.unit} ${draft.unit}` : ""].filter(Boolean), [copy.unit, draft.unit]);

  const makePdf = async () => {
    const payload = {
      ...draft,
      categoryLabel: copy.categories[draft.category],
      paidByLabel: draft.paidBy === "company" ? copy.companyCard : copy.ownMoney,
    };
    const blob = await buildExpensePdf(payload, copy.pdf);
    const nextSubject = `Expense - Unit ${draft.unit || "—"} - ${draft.date || ""} - ${draft.amount || ""} ${draft.currency || ""}`;
    const nextName = `expense-unit-${draft.unit || "unit"}-${draft.date || "date"}.pdf`;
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
      await saveHistory({ id: newId(), type: "expense", subject: nextSubject, status: "saved", createdAt: new Date().toISOString(), filename: nextName, pdfBlob: blob });
      setHistory(await listHistory());
      setMessage(copy.savedPdf);
    } catch {
      setError(copy.sendError);
    } finally {
      setBusy(false);
    }
  };

  const sendDispatch = async () => {
    if (!draft.photos.length) {
      setError(copy.receiptRequired);
      return;
    }
    setError("");
    setBusy(true);
    setMessage("");
    let historyId = null;
    try {
      const { blob, nextSubject, nextName } = await makePdf();
      historyId = newId();
      await saveHistory({ id: historyId, type: "expense", subject: nextSubject, status: "saved", createdAt: new Date().toISOString(), filename: nextName, pdfBlob: blob, kind: "expense", searchText: draft.unit || "" });
      setHistory(await listHistory());
      const body = [
        nextSubject,
        `Date: ${draft.date || ""}`,
        `For: ${copy.categories[draft.category]}`,
        `Vendor: ${draft.vendor || ""}`,
        `Amount: ${draft.amount || ""} ${draft.currency || ""}`,
        `Unit: ${draft.unit || ""}`,
      ].join("\n");
      const sendResult = await submitDriverPacket({ kind: "expense", subject: nextSubject, body, pdfBlob: blob, filename: nextName, photos: draft.photos });
      await saveHistory({ id: historyId, type: "expense", subject: nextSubject, status: "sent", sentAt: new Date().toISOString(), filename: nextName, pdfBlob: blob, kind: "expense", body, photos: draft.photos, sendResult, searchText: draft.unit || "" });
      await clearDraft("expense");
      setDraft(emptyDraft());
      setHistory(await listHistory());
      setMessage(copy.sentDispatch);
    } catch (error) {
      if (historyId) {
        await saveHistory({ id: historyId, type: "expense", subject: subject || "Expense", status: "failed", createdAt: new Date().toISOString(), filename, pdfBlob, kind: "expense", sendResult: { ok: false, error: error?.message || "send-failed" } });
        setHistory(await listHistory());
      }
      setError(copy.sendFailedShare);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl overflow-x-hidden px-4 py-8 sm:px-6" data-testid="driver-expenses-page">
      <p className="font-mono-accent text-[10px] uppercase tracking-[0.25em] text-orange-500">{copy.expenseEyebrow}</p>
      <h1 className="font-condensed mt-2 text-3xl font-extrabold uppercase tracking-wide text-white">{copy.expenseTitle}</h1>
      <p className="mt-2 text-sm text-slate-400">{copy.offlineNote}</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        <label className="text-sm text-slate-300">{copy.date}
          <input type="date" className="mw-input mt-2" data-testid="expense-date" value={draft.date} onChange={(e) => setDraft({ ...draft, date: e.target.value })} />
        </label>
        <label className="text-sm text-slate-300">{copy.category}
          <select className="mw-input mt-2" data-testid="expense-category" value={draft.category} onChange={(e) => setDraft({ ...draft, category: e.target.value })}>
            {Object.entries(copy.categories).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
          </select>
        </label>
        <label className="text-sm text-slate-300">{copy.vendor}
          <input className="mw-input mt-2" data-testid="expense-vendor" value={draft.vendor} onChange={(e) => setDraft({ ...draft, vendor: e.target.value })} />
        </label>
        <label className="text-sm text-slate-300">{copy.amount}
          <input className="mw-input mt-2" data-testid="expense-amount" value={draft.amount} onChange={(e) => setDraft({ ...draft, amount: e.target.value })} />
        </label>
        <label className="text-sm text-slate-300">{copy.currency}
          <select className="mw-input mt-2" value={draft.currency} onChange={(e) => setDraft({ ...draft, currency: e.target.value })}>
            <option>CAD</option>
            <option>USD</option>
          </select>
        </label>
        <label className="text-sm text-slate-300">{copy.tax}
          <input className="mw-input mt-2" value={draft.tax} onChange={(e) => setDraft({ ...draft, tax: e.target.value })} />
        </label>
        <label className="text-sm text-slate-300">{copy.paidBy}
          <select className="mw-input mt-2" value={draft.paidBy} onChange={(e) => setDraft({ ...draft, paidBy: e.target.value })}>
            <option value="company">{copy.companyCard}</option>
            <option value="own">{copy.ownMoney}</option>
          </select>
        </label>
        <label className="text-sm text-slate-300">{copy.unit}
          <input className="mw-input mt-2" data-testid="expense-unit" value={draft.unit} onChange={(e) => setDraft({ ...draft, unit: e.target.value })} />
        </label>
      </div>
      <label className="mt-4 block text-sm text-slate-300">{copy.notes}
        <textarea className="mw-input mt-2 resize-none" rows={2} value={draft.notes} onChange={(e) => setDraft({ ...draft, notes: e.target.value })} />
      </label>
      <p className="mt-4 text-sm text-slate-300">{copy.receiptRequiredLabel}</p>
      <div className="mt-2">
        <PhotoCapture photos={draft.photos} onChange={(photos) => setDraft({ ...draft, photos })} stampLines={stampLines} labels={copy} testid="expense-photos" />
      </div>
      {error && <p className="mt-2 text-sm text-orange-400" data-testid="expense-receipt-error">{error}</p>}
      <DriverSendBar
        labels={copy}
        busy={busy}
        message={message}
        error={error}
        onSave={savePdf}
        onSend={sendDispatch}
        onShare={async () => { if (pdfBlob) await sharePdf({ blob: pdfBlob, filename, subject, text: subject }); }}
        testid="expense-actions"
      />
      <DriverHistory rows={history} labels={copy} type="expense" />
    </div>
  );
}
