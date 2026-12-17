"use client";

import * as React from "react";

/**
 * Registers the offline-capable service worker in production builds only, so
 * `npm run dev` never gets confused by a cached shell. The URL is resolved
 * relative to the document, which keeps working under a GitHub Pages basePath.
 */
export function ServiceWorkerRegistrar() {
  React.useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;

    const swUrl = new URL("sw.js", document.baseURI);
    navigator.serviceWorker.register(swUrl.href).catch(() => {
      // Offline support is best-effort; never block the app on it.
    });
  }, []);

  return null;
}
