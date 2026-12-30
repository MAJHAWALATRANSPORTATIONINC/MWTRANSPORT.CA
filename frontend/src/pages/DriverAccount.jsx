import { useState } from "react";
import axios from "axios";
import { Link } from "react-router-dom";
import { API, SITE } from "@/data/site";
import { useLang } from "@/i18n";
import { claimGuestSends, clearSession, deviceId, getDriver, saveSession, subscribeTripPush } from "@/lib/driverAuth";

export default function DriverAccount() {
  const { d } = useLang();
  const copy = d.driverAccount;
  const [mode, setMode] = useState(getDriver() ? "session" : "signin");
  const [driver, setDriver] = useState(getDriver());
  const [form, setForm] = useState({ name: "", email: "", phone: "", truck: "", password: "" });
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const update = (key) => (event) => setForm((current) => ({ ...current, [key]: event.target.value }));

  const submit = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    setMessage("");
    try {
      if (mode === "create") {
        await axios.post(`${API}/driver/register`, { ...form, device_id: deviceId() }, { timeout: 20000 });
        setMessage(copy.pending);
        setMode("signin");
      } else {
        const { data } = await axios.post(`${API}/driver/login`, { email: form.email, password: form.password, device_id: deviceId() }, { timeout: 20000 });
        saveSession(data.token, data.driver);
        setDriver(data.driver);
        setMode("session");
        await claimGuestSends();
        subscribeTripPush();
      }
    } catch (err) {
      setError(err?.response?.data?.detail || copy.failed);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto max-w-lg overflow-x-hidden px-4 py-10 sm:px-6" data-testid="driver-account-page">
      <p className="font-mono-accent text-[10px] uppercase tracking-[0.25em] text-orange-500">{copy.eyebrow}</p>
      <h1 className="font-condensed mt-2 text-3xl font-extrabold uppercase text-white">{copy.title}</h1>
      {mode === "session" && driver ? (
        <div className="mt-6 rounded-lg border border-slate-800 bg-[#111827] p-5" data-testid="driver-account-session">
          <p className="text-white">{driver.name}</p>
          <p className="text-sm text-slate-400">{driver.email}</p>
          <p className="text-sm text-slate-400">{copy.unit}: {driver.truck}</p>
          <div className="mt-4 flex flex-wrap gap-2">
            <Link to="/driver/trips" className="font-condensed inline-flex min-h-11 items-center rounded-md bg-orange-600 px-4 text-sm font-bold uppercase text-white">{copy.trips}</Link>
            <button type="button" className="min-h-11 rounded-md border border-slate-600 px-4 text-sm" onClick={() => { clearSession(); setDriver(null); setMode("signin"); }} data-testid="driver-sign-out">{copy.signOut}</button>
          </div>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-6 space-y-3 rounded-lg border border-slate-800 bg-[#111827] p-5">
          {mode === "create" ? (
            <>
              <input required value={form.name} onChange={update("name")} placeholder={copy.name} className="mw-input w-full" data-testid="account-name" />
              <input required value={form.phone} onChange={update("phone")} placeholder={copy.phone} className="mw-input w-full" data-testid="account-phone" />
              <input required value={form.truck} onChange={update("truck")} placeholder={copy.unit} className="mw-input w-full" data-testid="account-truck" />
            </>
          ) : null}
          <input required type="email" value={form.email} onChange={update("email")} placeholder={copy.email} className="mw-input w-full" data-testid="account-email" />
          <input required minLength={8} type="password" value={form.password} onChange={update("password")} placeholder={copy.password} className="mw-input w-full" data-testid="account-password" />
          {error ? <p className="text-sm text-orange-300" data-testid="account-error">{error}</p> : null}
          {message ? <p className="text-sm text-emerald-300" data-testid="account-message">{message}</p> : null}
          <button type="submit" disabled={busy} className="font-condensed min-h-11 w-full rounded-md bg-orange-600 text-sm font-bold uppercase text-white" data-testid="account-submit">
            {mode === "create" ? copy.create : copy.signIn}
          </button>
          <button type="button" className="text-sm text-orange-400" onClick={() => setMode(mode === "create" ? "signin" : "create")}>
            {mode === "create" ? copy.haveAccount : copy.needAccount}
          </button>
          <p className="text-sm text-slate-400" data-testid="forgot-password-note">
            {copy.forgot} <a href={SITE.phoneHref} className="text-orange-400">{SITE.phone}</a>.
          </p>
        </form>
      )}
    </div>
  );
}
