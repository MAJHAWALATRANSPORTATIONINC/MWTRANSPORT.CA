import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { Download, Share, X } from "lucide-react";
import { useLang } from "@/i18n";
import {
  INSTALL_DISMISS_KEY,
  isDriverAppPath,
  isIosDevice,
  isStandaloneDisplay,
} from "@/lib/pwa";

const readDismissed = () => {
  try {
    return localStorage.getItem(INSTALL_DISMISS_KEY) === "1";
  } catch {
    return false;
  }
};

export default function DriverInstallPrompt() {
  const { pathname } = useLocation();
  const { d } = useLang();
  const copy = d.driverApp;
  const [dismissed, setDismissed] = useState(readDismissed);
  const [standalone, setStandalone] = useState(isStandaloneDisplay);
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const ios = isIosDevice();

  useEffect(() => {
    const onPrompt = (event) => {
      event.preventDefault();
      setDeferredPrompt(event);
    };
    const onInstalled = () => {
      setDeferredPrompt(null);
      setStandalone(true);
    };
    const media = window.matchMedia("(display-mode: standalone)");
    const onDisplay = () => setStandalone(isStandaloneDisplay());
    window.addEventListener("beforeinstallprompt", onPrompt);
    window.addEventListener("appinstalled", onInstalled);
    media.addEventListener?.("change", onDisplay);
    return () => {
      window.removeEventListener("beforeinstallprompt", onPrompt);
      window.removeEventListener("appinstalled", onInstalled);
      media.removeEventListener?.("change", onDisplay);
    };
  }, []);

  if (!isDriverAppPath(pathname) || dismissed || standalone) return null;

  const showAndroidInstall = Boolean(deferredPrompt);
  const showIosSteps = ios && !showAndroidInstall;
  if (!showAndroidInstall && !showIosSteps) return null;

  const dismiss = () => {
    try {
      localStorage.setItem(INSTALL_DISMISS_KEY, "1");
    } catch {
      /* ignore quota / private mode */
    }
    setDismissed(true);
  };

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
    <div
      className="no-print mx-auto max-w-7xl px-4 pt-4 sm:px-6"
      data-testid="driver-install-prompt"
    >
      <div className="rounded-lg border border-orange-800/50 bg-[#0E1730] p-4 shadow-lg shadow-black/20">
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="font-condensed text-sm font-bold uppercase tracking-wide text-white">{copy.installTitle}</p>
            <p className="mt-1 text-sm leading-relaxed text-slate-300">
              {showIosSteps ? copy.installIos : copy.installAndroid}
            </p>
          </div>
          <button
            type="button"
            onClick={dismiss}
            data-testid="driver-install-dismiss"
            className="rounded-md p-1 text-slate-400 transition-colors hover:text-white"
            aria-label={copy.dismiss}
          >
            <X size={16} />
          </button>
        </div>
        {showIosSteps ? (
          <ol className="mt-3 space-y-1.5 text-sm text-slate-200" data-testid="driver-install-ios-steps">
            <li className="flex items-start gap-2">
              <Share size={15} className="mt-0.5 shrink-0 text-orange-500" /> {copy.iosStepShare}
            </li>
            <li className="flex items-start gap-2">
              <Download size={15} className="mt-0.5 shrink-0 text-orange-500" /> {copy.iosStepAdd}
            </li>
          </ol>
        ) : (
          <button
            type="button"
            onClick={install}
            data-testid="driver-install-btn"
            className="font-condensed mt-3 inline-flex items-center gap-2 rounded-md bg-orange-600 px-4 py-2.5 text-xs font-bold uppercase tracking-wider text-white transition-colors hover:bg-orange-500"
          >
            <Download size={14} /> {copy.installButton}
          </button>
        )}
      </div>
    </div>
  );
}
