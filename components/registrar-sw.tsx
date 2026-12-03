"use client";

import { useEffect } from "react";

// O next-pwa 5.6 só registra o service worker sozinho no Pages Router (entrada main.js).
// No App Router ele gera o public/sw.js, mas ninguém o registra: este componente faz isso.
export function RegistrarSW() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker
      .register("/sw.js")
      .then(() => navigator.serviceWorker.ready)
      .then(guardarPaginaAtual)
      .catch((erro) => {
        console.error("service worker não registrou:", erro);
      });
  }, []);
  return null;
}

// A página aberta antes de o worker existir não passa por ele e não fica guardada.
// No iPhone o app instalado tem cache próprio, então o modo avião mostrava o erro do Safari.
// Aqui a página atual vai para o mesmo cache da regra "páginas" do next.config.js.
async function guardarPaginaAtual() {
  const resposta = await fetch(location.href, { credentials: "same-origin" });
  // Se a sessão caiu, o /dashboard redireciona para o /login: essa resposta não serve.
  if (!resposta.ok || resposta.redirected) return;
  const cache = await caches.open("paginas");
  await cache.put(location.href, resposta);
}
