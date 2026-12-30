import { isIosDevice, isStandaloneDisplay } from "@/lib/pwa";

export const INSTALL_REQUEST_EVENT = "mw-install-request";

const ua = () => (typeof navigator === "undefined" ? "" : navigator.userAgent || "");

export const isAppInstalled = () => Boolean(isStandaloneDisplay() || (typeof window !== "undefined" && window.__mwAppInstalled));

export const isIpad = () => {
  const value = ua();
  return /ipad/i.test(value) || (typeof navigator !== "undefined" && navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
};

export const iosBrowser = () => {
  if (!isIosDevice()) return null;
  const value = ua();
  if (/CriOS/i.test(value)) return "chrome";
  if (/EdgiOS/i.test(value)) return "edge";
  if (/FxiOS/i.test(value)) return "firefox";
  return "safari";
};

export const isInAppBrowser = () => {
  const value = ua();
  if (/WhatsApp|Instagram|FBAN|FBAV|FB_IAB|FBIOS|Gmail|Line\/|Twitter|LinkedInApp|Snapchat|TikTok|MicroMessenger|Bytedance|; wv\)/i.test(value)) {
    return true;
  }
  if (isIosDevice() && !/Safari/i.test(value) && !/CriOS|EdgiOS|FxiOS|OPiOS/i.test(value)) return true;
  return false;
};

export const isDesktopBrowser = () => {
  if (isIosDevice() || /Android|Mobile/i.test(ua())) return false;
  return true;
};

export const deferredInstallPrompt = () => (typeof window === "undefined" ? null : window.__mwDeferredPrompt || null);

export const requestDriverInstall = () => {
  window.dispatchEvent(new Event(INSTALL_REQUEST_EVENT));
};

export const promptDeferredInstall = async () => {
  const promptEvent = deferredInstallPrompt();
  if (!promptEvent) return false;
  promptEvent.prompt();
  try {
    await promptEvent.userChoice;
  } catch {
    /* ignore */
  }
  window.__mwDeferredPrompt = null;
  window.dispatchEvent(new Event("mw-installchange"));
  return true;
};
