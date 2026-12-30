import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import QRCode from "qrcode";
import { Download, Share } from "lucide-react";
import { SITE } from "@/data/site";
import { useLang } from "@/i18n";
import { isIosDevice, isStandaloneDisplay } from "@/lib/pwa";

const TOOL_LINKS = [
  { to: "/training", key: "training" },
  { to: "/careers/driver", key: "apply" },
  { to: "/driver/envelope", key: "envelope" },
  { to: "/driver/expenses", key: "expenses" },
  { to: "/driver/photos", key: "photos" },
  { to: "/driver/videos", key: "videos" },
];

export default function DriverApp() {
  const { d } = useLang();
  const copy = d.driverAppPage;
  const installUrl = `https://${SITE.domain}/training`;
  const [qr, setQr] = useState("");
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [installed, setInstalled] = useState(isStandaloneDisplay);
  const ios = isIosDevice();

  useEffect(() => {
    QRCode.toDataURL(installUrl, { margin: 1, width: 240, color: { dark: "#0B132B", light: "#FFFFFF" } })
      .then(setQr)
      .catch(() => setQr(""));
  }, [installUrl]);

  useEffect(() => {
    const onPrompt = (event) => {
      event.preventDefault();
      setDeferredPrompt(event);
    };
    const onInstalled = () => {
      setDeferredPrompt(null);
      setInstalled(true);
    };
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
    };
  }, []);

  const install = async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    try {
      await deferredPrompt.userChoice;
    } catch {
      /* ignore */
    }
    setDeferredPrompt(null);
  };

  return (
    <div className="mx-auto max-w-5xl overflow-x-hidden px-4 py-10 sm:px-6 lg:py-16" data-testid="driver-app-page">
      <p className="font-mono-accent text-[10px] uppercase tracking-[0.25em] text-orange-500">{copy.eyebrow}</p>
      <h1 className="font-condensed mt-3 text-4xl font-extrabold uppercase tracking-wide text-white sm:text-5xl">{copy.title}</h1>
      <p className="mt-4 max-w-2xl text-base leading-relaxed text-slate-300">{copy.lead}</p>

      <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_280px]">
        <div className="rounded-lg border border-slate-800 bg-[#111827] p-5 sm:p-7">
          {installed ? (
            <p className="text-sm text-emerald-300" data-testid="driver-app-installed">{copy.installed}</p>
          ) : deferredPrompt ? (
            <button
              type="button"
              onClick={install}
              data-testid="driver-app-install-btn"
              className="font-condensed inline-flex min-h-12 items-center gap-2 rounded-md bg-orange-600 px-6 py-3 text-sm font-bold uppercase tracking-wider text-white"
            >
              <Download size={18} /> {copy.install}
            </button>
          ) : (
            <p className="text-sm leading-relaxed text-slate-300" data-testid="driver-app-install-fallback">{copy.installFallback}</p>
          )}

          <div className="mt-6" data-testid="driver-app-ios-steps">
            <h2 className="font-condensed text-xl font-bold uppercase text-white">{copy.iosTitle}</h2>
            <ol className="mt-4 space-y-3">
              {copy.iosSteps.map((step, i) => (
                <li key={step} className="flex items-start gap-3 rounded-md border border-slate-800 bg-[#0E1730] p-3 text-sm text-slate-200">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-orange-600 text-xs font-bold text-white">{i + 1}</span>
                  <span className="flex items-center gap-2 pt-1">
                    {i === 1 ? <Share size={15} className="text-orange-500" /> : null}
                    {step}
                  </span>
                </li>
              ))}
            </ol>
            {ios ? <p className="mt-3 text-xs text-slate-400">{copy.iosHint}</p> : null}
          </div>
        </div>

        <div className="rounded-lg border border-slate-800 bg-white p-5 text-center" data-testid="driver-app-qr">
          {qr ? <img src={qr} alt={copy.qrAlt} className="mx-auto h-48 w-48" /> : <div className="mx-auto h-48 w-48 bg-slate-100" />}
          <p className="mt-3 text-xs font-semibold text-slate-700">{copy.qrCaption}</p>
          <p className="mt-1 break-all text-[11px] text-slate-500">{installUrl}</p>
        </div>
      </div>

      <section className="mt-10">
        <h2 className="font-condensed text-2xl font-bold uppercase text-white">{copy.insideTitle}</h2>
        <ul className="mt-4 grid gap-3 sm:grid-cols-2">
          {copy.inside.map((item) => (
            <li key={item} className="rounded-md border border-slate-800 bg-[#111827] px-4 py-3 text-sm text-slate-200">{item}</li>
          ))}
        </ul>
      </section>

      <section className="mt-8">
        <h2 className="font-condensed text-2xl font-bold uppercase text-white">{copy.toolsTitle}</h2>
        <div className="mt-4 flex flex-wrap gap-3">
          {TOOL_LINKS.map((tool) => (
            <Link
              key={tool.to}
              to={tool.to}
              data-testid={`driver-app-tool-${tool.key}`}
              className="font-condensed inline-flex min-h-11 items-center rounded-md border border-orange-700 px-4 py-2 text-xs font-bold uppercase tracking-wider text-orange-400"
            >
              {copy.tools[tool.key]}
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
