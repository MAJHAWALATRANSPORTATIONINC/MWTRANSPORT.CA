// Capture the install event before React mounts so a later menu tap can prompt immediately.
if (typeof window !== "undefined" && !window.__mwInstallCaptured) {
  window.__mwInstallCaptured = true;
  window.__mwDeferredPrompt = null;
  window.__mwAppInstalled = false;
  window.addEventListener("beforeinstallprompt", (event) => {
    event.preventDefault();
    window.__mwDeferredPrompt = event;
    window.dispatchEvent(new Event("mw-installchange"));
  });
  window.addEventListener("appinstalled", () => {
    window.__mwDeferredPrompt = null;
    window.__mwAppInstalled = true;
    window.dispatchEvent(new Event("mw-installchange"));
  });
}
