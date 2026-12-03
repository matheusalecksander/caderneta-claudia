"use client";

import { useEffect } from "react";

// O next-pwa 5.6 só registra o service worker sozinho no Pages Router (entrada main.js).
// No App Router ele gera o public/sw.js, mas ninguém o registra: este componente faz isso.
export function RegistrarSW() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch((erro) => {
      console.error("service worker não registrou:", erro);
    });
  }, []);
  return null;
}
