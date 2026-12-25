import { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import axios from "axios";
import { LogOut, FileText, Mail, Briefcase, Loader2, Download, MessagesSquare, CreditCard } from "lucide-react";
import { API } from "@/data/site";

const TABS = [
  { key: "quotes", label: "Quote Requests", icon: FileText, testid: "admin-tab-quotes" },
  { key: "contacts", label: "Contact Messages", icon: Mail, testid: "admin-tab-contacts" },
  { key: "applications", label: "Job Applications", icon: Briefcase, testid: "admin-tab-applications" },
  { key: "payments", label: "Payments", icon: CreditCard, testid: "admin-tab-payments" },
  { key: "activity", label: "Visitors & Chats", icon: MessagesSquare, testid: "admin-tab-activity" },
];

const FIELDS = {
  quotes: ["name", "company", "phone", "email", "origin", "destination", "freight_type", "weight", "pickup_date", "special_requirements"],
  contacts: ["name", "company", "phone", "email", "subject", "message"],
  payments: ["invoice_number", "amount", "currency", "email", "status", "payment_status"],
};

const LABELS = {
  name: "Name", company: "Company", phone: "Phone", email: "Email", origin: "Origin",
  destination: "Destination", freight_type: "Freight Type", weight: "Weight",
  pickup_date: "Pickup Date", special_requirements: "Special Requirements",
  subject: "Subject", message: "Message", city: "City", role: "Role",
  invoice_number: "Invoice #", amount: "Amount", currency: "Currency",
  status: "Status", payment_status: "Payment",
};

async function downloadFile(fileId, filename) {
  const res = await axios.get(`${API}/admin/files/${fileId}`, { withCredentials: true, responseType: "blob" });
  const url = URL.createObjectURL(res.data);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename || "document";
  a.click();
  URL.revokeObjectURL(url);
}

function ActivityPanel({ activity }) {
  if (!activity) {
    return <div className="flex justify-center py-16"><Loader2 className="animate-spin text-orange-500" size={28} /></div>;
  }
  return (
    <div className="space-y-8" data-testid="activity-panel">
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          ["Total Page Visits", activity.total_visits, "activity-total-visits"],
          ["Chat Sessions", activity.chats.length, "activity-total-chats"],
          ["Recent Visits Shown", activity.visits.length, "activity-recent"],
        ].map(([label, val, tid]) => (
          <div key={tid} className="rounded-lg border border-slate-800 bg-[#111827] p-6" data-testid={tid}>
            <p className="font-mono-accent text-[10px] uppercase tracking-[0.25em] text-slate-500">{label}</p>
            <p className="font-condensed mt-2 text-4xl font-extrabold text-white">{val}</p>
          </div>
        ))}
      </div>

      <div>
        <h3 className="font-condensed text-xl font-bold uppercase tracking-wide text-white">Assistant Chat Sessions</h3>
        <div className="mt-4 space-y-3">
          {activity.chats.length === 0 && (
            <p className="rounded-lg border border-slate-800 bg-[#111827] p-8 text-center text-sm text-slate-500" data-testid="activity-no-chats">No chat sessions yet.</p>
          )}
          {activity.chats.map((c) => (
            <details key={c.session_id} className="rounded-lg border border-slate-800 bg-[#111827]" data-testid={`chat-session-${c.session_id.slice(0, 12)}`}>
              <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-3 p-4">
                <span className="font-mono-accent text-xs text-orange-400">{c.session_id}</span>
                <span className="text-xs text-slate-500">{(c.messages || []).filter((m) => m.role === "user").length} messages · {c.updated_at ? new Date(c.updated_at).toLocaleString() : ""}</span>
              </summary>
              <div className="space-y-2 border-t border-slate-800 p-4">
                {(c.messages || []).map((m, i) => (
                  <p key={i} className={`text-sm ${m.role === "user" ? "text-orange-300" : "text-slate-300"}`}>
                    <span className="font-mono-accent mr-2 text-[10px] font-bold uppercase tracking-wider text-slate-500">{m.role === "user" ? "Visitor" : "Assistant"}</span>
                    {m.content}
                  </p>
                ))}
              </div>
            </details>
          ))}
        </div>
      </div>

      <div>
        <h3 className="font-condensed text-xl font-bold uppercase tracking-wide text-white">Recent Page Visits</h3>
        <div className="mt-4 overflow-hidden rounded-lg border border-slate-800">
          <table className="w-full text-left text-sm" data-testid="visits-table">
            <thead className="bg-[#111827] text-xs uppercase tracking-wider text-slate-500">
              <tr><th className="px-4 py-3">Page</th><th className="px-4 py-3">Lang</th><th className="px-4 py-3">Time</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-800 text-slate-300">
              {activity.visits.map((v, i) => (
                <tr key={i}><td className="px-4 py-2.5 font-mono-accent text-xs">{v.path}</td><td className="px-4 py-2.5">{v.lang}</td><td className="px-4 py-2.5 text-xs text-slate-500">{v.at ? new Date(v.at).toLocaleString() : ""}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default function Admin() {
  const location = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = useState(location.state?.user || null);
  const [checking, setChecking] = useState(!location.state?.user);
  const [data, setData] = useState(null);
  const [activity, setActivity] = useState(null);
  const [tab, setTab] = useState("quotes");

  useEffect(() => {
    if (location.state?.user) return; // user passed from AuthCallback
    axios.get(`${API}/auth/me`, { withCredentials: true })
      .then((res) => setUser(res.data))
      .catch(() => navigate("/login", { replace: true }))
      .finally(() => setChecking(false));
  }, [location, navigate]);

  useEffect(() => {
    if (!user) return;
    axios.get(`${API}/admin/submissions`, { withCredentials: true })
      .then((res) => setData(res.data))
      .catch(() => setData({ quotes: [], contacts: [], applications: [] }));
    axios.get(`${API}/admin/activity`, { withCredentials: true })
      .then((res) => setActivity(res.data))
      .catch(() => setActivity({ chats: [], visits: [], total_visits: 0 }));
  }, [user]);

  const logout = async () => {
    await axios.post(`${API}/auth/logout`, {}, { withCredentials: true }).catch(() => {});
    navigate("/login", { replace: true });
  };

  if (checking || !user) {
    return (
      <div className="flex min-h-[50vh] items-center justify-center" data-testid="admin-loading">
        <Loader2 className="animate-spin text-orange-500" size={32} />
      </div>
    );
  }

  const items = data ? data[tab] || [] : [];
  const counts = data ? Object.fromEntries(TABS.map((t) => [t.key, (data[t.key] || []).length])) : {};

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6" data-testid="admin-dashboard">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="font-mono-accent text-[10px] uppercase tracking-[0.25em] text-orange-500">MW Transport — Admin</p>
          <h1 className="font-condensed mt-2 text-4xl font-extrabold uppercase text-white">Submissions Dashboard</h1>
          <p className="mt-2 text-sm text-slate-400" data-testid="admin-user">Signed in as {user.name || user.email}</p>
        </div>
        <button
          onClick={logout}
          data-testid="admin-logout-btn"
          className="font-condensed flex items-center gap-2 rounded-md border border-slate-700 px-5 py-3 text-sm font-bold uppercase tracking-wider text-slate-300 transition-colors hover:border-orange-500 hover:text-orange-400"
        >
          <LogOut size={16} /> Sign Out
        </button>
      </div>

      <div className="mt-10 flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            data-testid={t.testid}
            className={`font-condensed flex items-center gap-2 rounded-md px-5 py-3 text-sm font-bold uppercase tracking-wider transition-colors ${
              tab === t.key ? "bg-orange-600 text-white" : "border border-slate-800 bg-[#111827] text-slate-400 hover:text-white"
            }`}
          >
            <t.icon size={16} />
            {t.label}
            {counts[t.key] !== undefined && (
              <span className={`rounded-full px-2 py-0.5 text-xs ${tab === t.key ? "bg-orange-800" : "bg-slate-800"}`}>{counts[t.key]}</span>
            )}
          </button>
        ))}
      </div>

      {tab === "activity" ? (
        <div className="mt-6"><ActivityPanel activity={activity} /></div>
      ) : (
      <div className="mt-6 space-y-4" data-testid={`admin-list-${tab}`}>
        {!data ? (
          <div className="flex justify-center py-16"><Loader2 className="animate-spin text-orange-500" size={28} /></div>
        ) : items.length === 0 ? (
          <p className="rounded-lg border border-slate-800 bg-[#111827] p-10 text-center text-sm text-slate-500" data-testid="admin-empty">
            No submissions yet in this category.
          </p>
        ) : (
          items.map((it) => (
            <details key={it.id} className="group rounded-lg border border-slate-800 bg-[#111827]" data-testid={`admin-item-${it.id}`}>
              <summary className="flex cursor-pointer flex-wrap items-center justify-between gap-3 p-5">
                <div className="flex items-center gap-4">
                  <span className="font-mono-accent rounded bg-orange-600/15 px-2 py-1 text-xs font-bold text-orange-500">{it.id}</span>
                  <span className="font-semibold text-white">{it.name || it.invoice_number || it.email || "—"}</span>
                  <span className="hidden text-sm text-slate-500 sm:inline">{it.email}</span>
                  {it.role && (
                    <span className="rounded bg-slate-800 px-2 py-1 text-xs font-bold uppercase tracking-wider text-slate-300" data-testid={`admin-role-${it.id}`}>{it.role}</span>
                  )}
                  {it.quiz_score !== null && it.quiz_score !== undefined && (
                    <span className="rounded bg-orange-600/15 px-2 py-1 text-xs font-bold text-orange-400" data-testid={`admin-quiz-${it.id}`}>Quiz {it.quiz_score}/{it.quiz_total}</span>
                  )}
                </div>
                <span className="text-xs text-slate-500">{it.created_at ? new Date(it.created_at).toLocaleString() : ""}</span>
              </summary>
              {tab === "applications" ? (
                <div className="border-t border-slate-800 p-5">
                  <dl className="grid gap-x-8 gap-y-2 sm:grid-cols-2">
                    {["phone", "email", "city"].map((f) => (
                      <div key={f} className="flex gap-2 text-sm">
                        <dt className="w-36 shrink-0 text-slate-500">{LABELS[f]}</dt>
                        <dd className="break-words text-slate-200">{it[f] || "—"}</dd>
                      </div>
                    ))}
                  </dl>
                  {it.files && Object.keys(it.files).length > 0 && (
                    <div className="mt-4 flex flex-wrap gap-2">
                      {Object.entries(it.files).map(([kind, meta]) => (
                        <button
                          key={kind}
                          onClick={() => downloadFile(meta.file_id, meta.filename)}
                          data-testid={`admin-file-${it.id}-${kind}`}
                          className="flex items-center gap-2 rounded-md border border-slate-700 px-3 py-2 text-xs font-semibold uppercase tracking-wider text-slate-300 transition-colors hover:border-orange-500 hover:text-orange-400"
                        >
                          <Download size={14} /> {kind}: {meta.filename}
                        </button>
                      ))}
                    </div>
                  )}
                  {it.answers && Object.keys(it.answers).length > 0 && (
                    <dl className="mt-4 grid gap-x-8 gap-y-2 sm:grid-cols-2">
                      {Object.entries(it.answers).map(([k, v]) => (
                        <div key={k} className="flex gap-2 text-sm">
                          <dt className="w-48 shrink-0 text-slate-500">{k}</dt>
                          <dd className="break-words text-slate-200">{String(v)}</dd>
                        </div>
                      ))}
                    </dl>
                  )}
                </div>
              ) : (
                <dl className="grid gap-x-8 gap-y-2 border-t border-slate-800 p-5 sm:grid-cols-2">
                  {FIELDS[tab].map((f) => (
                    <div key={f} className="flex gap-2 text-sm">
                      <dt className="w-36 shrink-0 text-slate-500">{LABELS[f]}</dt>
                      <dd className="break-words text-slate-200">{it[f] || "—"}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </details>
          ))
        )}
      </div>
      )}
    </div>
  );
}
