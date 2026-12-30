import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { useLang } from "@/i18n";
import { API } from "@/data/site";
import { downloadPdf, submitDriverPacket } from "@/lib/driverSubmit";
import { sharePdf } from "@/lib/driverShare";
import { deleteHistory, listHistory, saveHistory } from "@/lib/driverStore";
import { authHeaders, getToken } from "@/lib/driverAuth";

const FILTERS = ["all", "envelope", "expense", "photos", "scan", "application"];

const dayKey = (value) => {
  const date = new Date(value || Date.now());
  if (Number.isNaN(date.getTime())) return "Unknown";
  return date.toISOString().slice(0, 10);
};

const statusOf = (row) => {
  if (row.status === "sent") return "sent";
  if (row.status === "failed") return "failed";
  return "saved";
};

export default function DriverHistoryPage() {
  const { d } = useLang();
  const copy = d.historyPage;
  const [rows, setRows] = useState([]);
  const [filter, setFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState(null);
  const [storage, setStorage] = useState("");
  const [busy, setBusy] = useState(false);

  const refresh = async () => {
    const local = await listHistory();
    if (!getToken()) {
      setRows(local);
      return;
    }
    try {
      const { data } = await axios.get(`${API}/driver/history`, { headers: authHeaders(), timeout: 20000 });
      const remote = (data.items || []).map((item) => ({
        id: `server-${item.id}`,
        serverId: item.id,
        type: item.kind,
        kind: item.kind,
        subject: item.subject,
        createdAt: item.created_at,
        sentAt: item.created_at,
        status: "sent",
        summary: item.guest_name ? `Guest send claimed from ${item.guest_name}` : "",
      }));
      const localIds = new Set(local.map((row) => row.subject));
      setRows([...local, ...remote.filter((row) => !localIds.has(row.subject))]);
    } catch {
      setRows(local);
    }
  };

  useEffect(() => {
    refresh();
    navigator.storage?.estimate?.().then((estimate) => {
      if (!estimate?.usage) return;
      setStorage(`${(estimate.usage / (1024 * 1024)).toFixed(1)} MB`);
    }).catch(() => {});
  }, []);

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return rows.filter((row) => {
      if (filter !== "all" && row.type !== filter) return false;
      if (!needle) return true;
      return `${row.subject || ""} ${row.searchText || ""} ${row.filename || ""}`.toLowerCase().includes(needle);
    });
  }, [rows, filter, query]);

  const groups = useMemo(() => {
    const map = new Map();
    visible.forEach((row) => {
      const key = dayKey(row.sentAt || row.createdAt);
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(row);
    });
    return [...map.entries()];
  }, [visible]);

  const retry = async (row) => {
    setBusy(true);
    try {
      let result;
      if (row.type === "application") {
        const response = await axios.post(`${API}/careers`, row.payload, { timeout: 45000 });
        result = response.data;
      } else {
        result = await submitDriverPacket({
          kind: row.kind || row.type,
          subject: row.subject,
          body: row.body || row.subject,
          pdfBlob: row.pdfBlob,
          filename: row.filename || "document.pdf",
          photos: row.photos || [],
        });
      }
      await saveHistory({
        ...row,
        status: "sent",
        sentAt: new Date().toISOString(),
        sendResult: result,
      });
      await refresh();
    } catch (error) {
      await saveHistory({
        ...row,
        status: "failed",
        sendResult: { ok: false, error: error?.message || "send-failed" },
      });
      await refresh();
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl overflow-x-hidden px-4 py-8 sm:px-6" data-testid="driver-history-page">
      <p className="font-mono-accent text-[10px] uppercase tracking-[0.25em] text-orange-500">{copy.eyebrow}</p>
      <h1 className="font-condensed mt-2 text-3xl font-extrabold uppercase tracking-wide text-white">{copy.title}</h1>
      <p className="mt-2 text-sm text-slate-400">{copy.lead}</p>
      <p className="mt-2 text-xs text-slate-500" data-testid="history-storage-note">{copy.storage}{storage ? ` ${copy.used}: ${storage}.` : ""}</p>

      <input
        value={query}
        onChange={(event) => setQuery(event.target.value)}
        placeholder={copy.search}
        data-testid="history-search"
        className="mw-input mt-4 w-full"
      />
      <div className="mt-3 flex flex-wrap gap-2" data-testid="history-filters">
        {FILTERS.map((key) => (
          <button
            key={key}
            type="button"
            onClick={() => setFilter(key)}
            className={`rounded-full px-3 py-1.5 text-xs font-bold uppercase ${filter === key ? "bg-orange-600 text-white" : "border border-slate-700 text-slate-300"}`}
          >
            {copy[key]}
          </button>
        ))}
      </div>

      {groups.length === 0 ? <p className="mt-6 text-sm text-slate-400">{copy.empty}</p> : null}
      {groups.map(([day, items]) => (
        <section key={day} className="mt-6" data-testid={`history-day-${day}`}>
          <h2 className="font-condensed text-sm font-bold uppercase tracking-wider text-slate-400">{day}</h2>
          <ul className="mt-2 space-y-2">
            {items.map((row) => {
              const status = statusOf(row);
              const open = openId === row.id;
              return (
                <li key={row.id} className="rounded-md border border-slate-800 bg-[#111827] p-3" data-testid={`history-item-${row.id}`}>
                  <button type="button" className="w-full text-left" onClick={() => setOpenId(open ? null : row.id)} data-testid={`history-open-${row.id}`}>
                    <span className="text-[10px] font-bold uppercase tracking-wider text-orange-400">{copy[row.type] || row.type}</span>
                    <span className="mt-1 block font-semibold text-white">{row.subject}</span>
                    <span className="mt-1 block text-xs text-slate-500">{new Date(row.sentAt || row.createdAt).toLocaleString()}</span>
                    <span className={`mt-2 inline-block rounded-full px-2 py-1 text-[11px] font-bold ${status === "sent" ? "bg-emerald-950 text-emerald-300" : status === "failed" ? "bg-orange-950 text-orange-300" : "bg-slate-800 text-slate-300"}`}>
                      {status === "sent" ? `${copy.sent}${row.sentAt ? ` · ${new Date(row.sentAt).toLocaleString()}` : ""}` : status === "failed" ? copy.notSent : copy.savedOnly}
                    </span>
                  </button>
                  {open ? (
                    <div className="mt-3 space-y-2" data-testid={`history-detail-${row.id}`}>
                      {row.pdfBlob ? <iframe title={row.subject} src={URL.createObjectURL(row.pdfBlob)} className="h-64 w-full rounded bg-white" /> : null}
                      {(row.photos || []).map((photo, index) => (
                        photo.dataUrl ? <img key={index} src={photo.dataUrl} alt="" className="max-h-40 w-full object-contain" /> : null
                      ))}
                      {row.summary ? <p className="whitespace-pre-wrap text-sm text-slate-300">{row.summary}</p> : null}
                      <div className="flex flex-wrap gap-2">
                        {row.pdfBlob ? <button type="button" className="rounded border border-slate-600 px-3 py-2 text-xs" onClick={() => downloadPdf(row.pdfBlob, row.filename || "document.pdf")}>{copy.download}</button> : null}
                        {row.pdfBlob ? <button type="button" className="rounded border border-slate-600 px-3 py-2 text-xs" onClick={() => sharePdf({ blob: row.pdfBlob, filename: row.filename || "document.pdf", subject: row.subject })}>{copy.share}</button> : null}
                        {status !== "sent" ? <button type="button" disabled={busy} className="rounded bg-orange-600 px-3 py-2 text-xs font-bold text-white" onClick={() => retry(row)} data-testid={`history-retry-${row.id}`}>{copy.retry}</button> : null}
                        <button type="button" className="rounded border border-slate-600 px-3 py-2 text-xs" onClick={async () => { await deleteHistory(row.id); await refresh(); }} data-testid={`history-delete-${row.id}`}>{copy.delete}</button>
                      </div>
                    </div>
                  ) : null}
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
