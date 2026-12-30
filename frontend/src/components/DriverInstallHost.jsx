import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import QRCode from "qrcode";
import { Copy, Share, X } from "lucide-react";
import { SITE } from "@/data/site";
import { useLang } from "@/i18n";
import {
  INSTALL_REQUEST_EVENT,
  deferredInstallPrompt,
  iosBrowser,
  isAppInstalled,
  isDesktopBrowser,
  isInAppBrowser,
  isIpad,
  promptDeferredInstall,
} from "@/lib/installFlow";

export default function DriverInstallHost() {
  const { d } = useLang();
  const copy = d.installFlow;
  const navigate = useNavigate();
  const [overlay, setOverlay] = useState(null);
  const [qr, setQr] = useState("");
  const [copied, setCopied] = useState(false);
  const pageUrl = `https://${SITE.domain}/driver-app`;
  const trainingUrl = `https://${SITE.domain}/training`;

  useEffect(() => {
    QRCode.toDataURL(trainingUrl, { margin: 1, width: 280, color: { dark: "#0B132B", light: "#FFFFFF" } })
      .then(setQr)
      .catch(() => setQr(""));
  }, [trainingUrl]);

  useEffect(() => {
    const onRequest = async () => {
      if (isAppInstalled()) {
        navigate("/training");
        return;
      }
      if (isInAppBrowser()) {
        setOverlay("inapp");
        return;
      }
      const browser = iosBrowser();
      if (browser) {
        setOverlay(browser);
        return;
      }
      if (isDesktopBrowser()) {
        setOverlay("desktop");
        return;
      }
      if (deferredInstallPrompt()) {
        await promptDeferredInstall();
        return;
      }
      setOverlay("android");
    };
    window.addEventListener(INSTALL_REQUEST_EVENT, onRequest);
    return () => window.removeEventListener(INSTALL_REQUEST_EVENT, onRequest);
  }, [navigate]);

  if (!overlay) return null;

  const close = () => {
    setOverlay(null);
    setCopied(false);
  };

  const copyLink = async () => {
    const message = `${copy.shareMessage} ${pageUrl}`;
    try {
      await navigator.clipboard.writeText(message);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };

  const ios = overlay === "safari" || overlay === "chrome" || overlay === "edge" || overlay === "firefox";
  const arrowClass =
    overlay === "safari" && !isIpad()
      ? "bottom-6 left-1/2 -translate-x-1/2"
      : "right-4 top-4";
  const arrowRotate = overlay === "safari" && !isIpad() ? "rotate-180" : "";

  return (
    <div className="fixed inset-0 z-[90] bg-[#070D1D]/95 px-5 py-8 text-white" data-testid={`install-overlay-${overlay}`} role="dialog" aria-modal="true">
      <button
        type="button"
        onClick={close}
        data-testid="install-overlay-dismiss"
        className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-md border border-slate-600"
        aria-label={copy.dismiss}
      >
        <X size={20} />
      </button>

      {ios ? (
        <div className="mx-auto flex h-full max-w-md flex-col justify-center">
          <div className={`pointer-events-none absolute ${arrowClass}`} data-testid="install-arrow" aria-hidden="true">
            <div className={`install-arrow text-5xl text-orange-500 ${arrowRotate}`}>↑</div>
          </div>
          <p className="font-mono-accent text-[10px] uppercase tracking-[0.25em] text-orange-500">{copy.eyebrow}</p>
          <h2 className="font-condensed mt-3 text-4xl font-extrabold uppercase leading-none">{copy.iosTitle[overlay]}</h2>
          <ol className="mt-8 space-y-4">
            <li className="flex items-center gap-4 rounded-lg border border-slate-700 bg-[#0E1730] p-4 text-xl font-semibold">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-600 text-base">1</span>
              <Share size={28} className="text-orange-500" />
              {copy.iosStep1[overlay]}
            </li>
            <li className="flex items-center gap-4 rounded-lg border border-slate-700 bg-[#0E1730] p-4 text-xl font-semibold">
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-orange-600 text-base">2</span>
              {copy.iosStep2}
            </li>
          </ol>
        </div>
      ) : null}

      {overlay === "inapp" ? (
        <div className="mx-auto flex h-full max-w-md flex-col justify-center" data-testid="install-inapp">
          <h2 className="font-condensed text-4xl font-extrabold uppercase leading-none">{copy.inAppTitle}</h2>
          <p className="mt-4 text-base leading-relaxed text-slate-300">{copy.inAppBody}</p>
          <p className="mt-4 break-all text-sm text-orange-300">{pageUrl}</p>
          <button
            type="button"
            onClick={copyLink}
            data-testid="install-copy-link"
            className="font-condensed mt-6 inline-flex min-h-12 items-center justify-center gap-2 rounded-md bg-orange-600 px-5 py-3 text-sm font-bold uppercase tracking-wider"
          >
            <Copy size={16} /> {copied ? copy.copied : copy.copyLink}
          </button>
        </div>
      ) : null}

      {overlay === "desktop" ? (
        <div className="mx-auto flex h-full max-w-md flex-col items-center justify-center text-center" data-testid="install-desktop-qr">
          <h2 className="font-condensed text-3xl font-extrabold uppercase">{copy.desktopTitle}</h2>
          <p className="mt-3 text-sm text-slate-300">{copy.desktopBody}</p>
          {qr ? <img src={qr} alt={copy.qrAlt} className="mt-6 h-56 w-56 rounded-md bg-white p-3" /> : null}
          <p className="mt-3 break-all text-xs text-slate-400">{trainingUrl}</p>
        </div>
      ) : null}

      {overlay === "android" ? (
        <div className="mx-auto flex h-full max-w-md flex-col justify-center" data-testid="install-android-fallback">
          <h2 className="font-condensed text-4xl font-extrabold uppercase leading-none">{copy.androidTitle}</h2>
          <p className="mt-4 text-base leading-relaxed text-slate-300">{copy.androidBody}</p>
        </div>
      ) : null}
    </div>
  );
}
