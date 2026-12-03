const defaultCache = require("next-pwa/cache");

// Regras padrão do next-pwa que não servem aqui:
// - "apis" guardaria os números de /api/resumo (NetworkFirst) e os mostraria velhos sem internet;
// - "others" guardaria as páginas e os pedidos RSC com outro nome de cache.
const cachePadrao = defaultCache.filter(
  (regra) => !["apis", "others"].includes(regra.options?.cacheName),
);

const withPWA = require("next-pwa")({
  dest: "public",
  disable: process.env.NODE_ENV === "development",
  register: false, // no App Router o registro automático não roda: quem registra é components/registrar-sw.tsx
  buildExcludes: [/app-build-manifest\.json$/], // responde 404 e impediria o worker de instalar
  runtimeCaching: [
    // Números do painel: sempre da rede. Sem internet, só o bloco dos números fica vazio.
    {
      urlPattern: ({ url }) => self.origin === url.origin && url.pathname.startsWith("/api/"),
      handler: "NetworkOnly",
    },
    // Páginas: rede primeiro, cópia no cache "paginas" (o mesmo que o registrar-sw preenche)
    // para o app instalado abrir sem internet.
    {
      urlPattern: ({ request }) => request.mode === "navigate",
      handler: "NetworkFirst",
      options: {
        cacheName: "paginas",
        expiration: { maxEntries: 32, maxAgeSeconds: 7 * 24 * 60 * 60 },
        plugins: [
          {
            // Não guarda erro nem o redirecionamento para /login de quem está sem sessão.
            cacheWillUpdate: async ({ response }) =>
              response && response.ok && !response.redirected ? response : null,
          },
        ],
      },
    },
    ...cachePadrao,
  ],
});

/** @type {import('next').NextConfig} */
const nextConfig = {};

module.exports = withPWA(nextConfig);
