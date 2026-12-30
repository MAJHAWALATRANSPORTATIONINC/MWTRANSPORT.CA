import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useLang } from "@/i18n";
import { readGuest, saveGuest } from "@/lib/driverAuth";

export default function GuestSendHost() {
  const { d } = useLang();
  const copy = d.driverAccount;
  const [prompt, setPrompt] = useState(null);
  const [name, setName] = useState("");
  const [unit, setUnit] = useState("");
  const [nudge, setNudge] = useState(false);

  useEffect(() => {
    const onNeed = (event) => {
      const saved = readGuest();
      setName(saved?.name || "");
      setUnit(saved?.unit || "");
      setPrompt(event.detail);
    };
    const onNudge = () => setNudge(true);
    window.addEventListener("mw-guest-needed", onNeed);
    window.addEventListener("mw-guest-sent", onNudge);
    return () => {
      window.removeEventListener("mw-guest-needed", onNeed);
      window.removeEventListener("mw-guest-sent", onNudge);
    };
  }, []);

  if (!prompt && !nudge) return null;

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-black/70 p-4 sm:items-center" data-testid="guest-send-host">
      <div className="w-full max-w-md rounded-lg border border-slate-700 bg-[#0B132B] p-5">
        {prompt ? (
          <>
            <h2 className="font-condensed text-2xl font-extrabold uppercase text-white">{copy.guestTitle}</h2>
            <p className="mt-2 text-sm text-slate-300">{copy.guestLead}</p>
            <label className="mt-4 block text-xs font-bold uppercase tracking-wider text-slate-400">{copy.name}</label>
            <input value={name} onChange={(event) => setName(event.target.value)} className="mw-input mt-1 w-full" data-testid="guest-name" />
            <label className="mt-3 block text-xs font-bold uppercase tracking-wider text-slate-400">{copy.unit}</label>
            <input value={unit} onChange={(event) => setUnit(event.target.value)} className="mw-input mt-1 w-full" data-testid="guest-unit" />
            <div className="mt-4 flex gap-2">
              <button
                type="button"
                data-testid="guest-send-confirm"
                className="font-condensed min-h-11 flex-1 rounded-md bg-orange-600 px-4 text-sm font-bold uppercase text-white"
                onClick={() => {
                  if (!name.trim() || !unit.trim()) return;
                  const guest = saveGuest(name, unit);
                  prompt.resolve(guest);
                  setPrompt(null);
                }}
              >
                {copy.guestSend}
              </button>
              <button
                type="button"
                className="min-h-11 rounded-md border border-slate-600 px-4 text-sm text-slate-200"
                onClick={() => {
                  prompt.reject(new Error("guest-cancelled"));
                  setPrompt(null);
                }}
              >
                {copy.cancel}
              </button>
            </div>
            <Link to="/driver/account" className="mt-3 inline-block text-sm text-orange-400" onClick={() => { prompt.reject(new Error("guest-cancelled")); setPrompt(null); }}>
              {copy.signInInstead}
            </Link>
          </>
        ) : (
          <>
            <p className="text-sm leading-relaxed text-slate-200" data-testid="guest-account-nudge">{copy.nudge}</p>
            <div className="mt-4 flex gap-2">
              <Link to="/driver/account" className="font-condensed inline-flex min-h-11 flex-1 items-center justify-center rounded-md bg-orange-600 px-4 text-sm font-bold uppercase text-white" onClick={() => setNudge(false)}>
                {copy.create}
              </Link>
              <button type="button" className="min-h-11 rounded-md border border-slate-600 px-4 text-sm" onClick={() => setNudge(false)}>{copy.dismiss}</button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

export const askGuestIdentity = () =>
  new Promise((resolve, reject) => {
    window.dispatchEvent(new CustomEvent("mw-guest-needed", { detail: { resolve, reject } }));
  });
