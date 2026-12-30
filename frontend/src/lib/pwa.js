export const INSTALL_DISMISS_KEY = "mw-drivers-install-dismissed";
export const DRIVER_APPLY_PATH = "/careers/driver";
export const DRIVER_TRAINING_PATH = "/training";
export const DRIVER_VIDEOS_PATH = "/driver/videos";
export const DRIVER_PHOTOS_PATH = "/driver/photos";
export const DRIVER_ENVELOPE_PATH = "/driver/envelope";
export const DRIVER_EXPENSES_PATH = "/driver/expenses";

export const isStandaloneDisplay = () => {
  if (typeof window === "undefined") return false;
  const media = window.matchMedia && window.matchMedia("(display-mode: standalone)").matches;
  const iosStandalone = window.navigator.standalone === true;
  return Boolean(media || iosStandalone);
};

export const isIosDevice = () => {
  if (typeof navigator === "undefined") return false;
  const ua = navigator.userAgent || "";
  const iOS = /iphone|ipad|ipod/i.test(ua);
  const iPadOs = navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1;
  return iOS || iPadOs;
};

export const isIosSafari = () => {
  if (!isIosDevice()) return false;
  const ua = navigator.userAgent || "";
  const isCriOS = /CriOS/i.test(ua);
  const isFxiOS = /FxiOS/i.test(ua);
  const isEdgiOS = /EdgiOS/i.test(ua);
  return !isCriOS && !isFxiOS && !isEdgiOS;
};

export const isDriverAppPath = (pathname) =>
  pathname === DRIVER_TRAINING_PATH || pathname === DRIVER_APPLY_PATH;

export const isDriverShellPath = (pathname) =>
  pathname === "/driver" ||
  pathname.startsWith("/driver/") ||
  pathname === "/driver-app" ||
  pathname === DRIVER_TRAINING_PATH ||
  pathname === DRIVER_APPLY_PATH;

export const registerServiceWorker = () => {
  if (typeof window === "undefined" || !("serviceWorker" in navigator)) return;
  const register = () => {
    navigator.serviceWorker.register("/service-worker.js").catch(() => {});
  };
  if (document.readyState === "complete") register();
  else window.addEventListener("load", register);
};
