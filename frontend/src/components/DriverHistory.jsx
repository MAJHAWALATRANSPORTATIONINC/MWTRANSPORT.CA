import { downloadPdf } from "@/lib/driverSubmit";

export default function DriverHistory({ rows, labels, type }) {
  const items = (rows || []).filter((row) => !type || row.type === type);
  return (
    <div className="mt-8" data-testid="driver-history">
      <h2 className="font-condensed text-lg font-bold uppercase tracking-wide text-white">{labels.history}</h2>
      {items.length === 0 ? (
        <p className="mt-2 text-sm text-slate-400">{labels.historyEmpty}</p>
      ) : (
        <ul className="mt-3 space-y-2">
          {items.map((row) => (
            <li key={row.id} className="rounded-md border border-slate-800 bg-[#0E1730] px-3 py-2 text-sm text-slate-300">
              <span className="font-semibold text-white">{row.subject}</span>
              <span className="mt-1 block text-xs text-slate-500">
                {row.status === "sent" ? labels.sent : labels.saved} · {row.sentAt || row.createdAt ? new Date(row.sentAt || row.createdAt).toLocaleString() : ""}
              </span>
              {row.pdfBlob && (
                <button
                  type="button"
                  onClick={() => downloadPdf(row.pdfBlob, row.filename || "mw-driver.pdf")}
                  className="mt-2 text-xs font-semibold uppercase tracking-wider text-orange-400"
                  data-testid={`history-download-${row.id}`}
                >
                  {labels.savePdf}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
