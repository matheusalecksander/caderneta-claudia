"use client";

import { useEffect } from "react";

// Registra o service worker gerado pelo next-pwa (register: false no next.config.js)
// e guarda a página aberta no cache "paginas", para o app instalado abrir sem internet
// já na primeira visita (o worker só passa a interceptar a partir da próxima navegação).
export function RegistrarSW() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;

    navigator.serviceWorker.register("/sw.js").catch((erro) => {
      console.error("Falha ao registrar o service worker", erro);
    });

    navigator.serviceWorker.ready
      .then(async () => {
        const url = window.location.href;
        const resposta = await fetch(url, { credentials: "same-origin" });
        // Sem sessão, /dashboard redireciona para /login: essa resposta não vai para o cache.
        if (!resposta.ok || resposta.redirected) return;
        const cache = await caches.open("paginas");
        await cache.put(url, resposta);
      })
      .catch((erro) => {
        console.error("Falha ao guardar a página no cache", erro);
      });
  }, []);

  return null;
}
