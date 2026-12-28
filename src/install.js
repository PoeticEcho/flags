import { useEffect, useState } from "react";
import { assetUrl } from "./asset-url.js";

export function installPlatform(userAgent, touchPoints) {
  if (/Android/i.test(userAgent) && /SamsungBrowser\//i.test(userAgent)) return "samsung";
  if (/iPhone|iPad|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && touchPoints > 1)) return "ios";
  if (/Android/i.test(userAgent)) return "android";
  return "desktop";
}

export function useInstall() {
  const [installed, setInstalled] = useState(
    () =>
      globalThis.window?.matchMedia?.(
        "(display-mode: standalone), (display-mode: fullscreen), (display-mode: minimal-ui)",
      ).matches || globalThis.navigator?.standalone === true,
  );
  const [prompt, setPrompt] = useState(null);
  useEffect(() => {
    function ready(event) {
      event.preventDefault();
      setPrompt(event);
    }
    function done() {
      setInstalled(true);
      setPrompt(null);
    }
    window.addEventListener("beforeinstallprompt", ready);
    window.addEventListener("appinstalled", done);
    if (import.meta.env.PROD && "serviceWorker" in navigator) {
      navigator.serviceWorker.register(assetUrl("sw.js")).catch(() => {
        // Installation via the browser menu may still be available.
      });
    }
    return () => {
      window.removeEventListener("beforeinstallprompt", ready);
      window.removeEventListener("appinstalled", done);
    };
  }, []);
  const request =
    prompt &&
    (async () => {
      setPrompt(null);
      try {
        await prompt.prompt();
        return (await prompt.userChoice).outcome === "accepted";
      } catch {
        return false;
      }
    });
  return { installed, request };
}
