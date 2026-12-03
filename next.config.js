// next-pwa gera public/sw.js no build. Regras de cache (gabarito do roteiro da aula de mobile):
// - /api/ (números): NetworkOnly, nunca guarda; sem rede, o bloco dos números fica vazio
// - visual (png, svg, fontes, css, js): CacheFirst
// - páginas: NetworkFirst; sem esta regra o app instalado não abre sem internet
const withPWA = require("next-pwa")({
  dest: "public",
  register: false, // no App Router quem registra é components/registrar-sw.tsx
  // o build lista este arquivo para guardar, mas o servidor não o entrega (404) e a instalação do worker falha
  buildExcludes: [/app-build-manifest\.json$/],
  disable: process.env.NODE_ENV === "development", // sem worker no npm run dev
  runtimeCaching: [
    { urlPattern: /^https:\/\/.*\/api\/.*$/, handler: "NetworkOnly" },
    { urlPattern: /\.(?:png|svg|woff2|css|js)$/, handler: "CacheFirst",
      options: { cacheName: "estaticos" } },
    { urlPattern: ({ request }) => request.mode === "navigate", handler: "NetworkFirst",
      options: { cacheName: "paginas", networkTimeoutSeconds: 3 } },
  ],
});

/** @type {import('next').NextConfig} */
module.exports = withPWA({ reactStrictMode: true });
