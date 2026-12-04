// Atenção: o next-pwa copia cada urlPattern como texto para dentro do public/sw.js.
// Por isso cada função traz o teste completo e não usa nada declarado neste arquivo.
const TRINTA_DIAS = 30 * 24 * 60 * 60;
const SETE_DIAS = 7 * 24 * 60 * 60;

const withPWA = require("next-pwa")({
  dest: "public",
  disable: process.env.NODE_ENV === "development",
  register: false, // no App Router o registro automático não roda: quem registra é components/registrar-sw.tsx
  buildExcludes: [/app-build-manifest\.json$/], // responde 404 e impediria o worker de instalar
  // Sem a regra extra "start-url" para "/": o app abre em /dashboard e "/" segue a regra de páginas.
  dynamicStartUrl: false,
  // Substitui todas as regras padrão do next-pwa: a "apis" delas guardava cópia do resumo do mês
  // e a "cross-origin" guardava respostas do Supabase. Pedido sem regra vai direto para a rede.
  runtimeCaching: [
    // 1. Resumo do mês e demais rotas /api: sempre da rede, nunca de cópia.
    //    Pelo caminho, sem olhar o protocolo: vale em https na Vercel e em http no localhost.
    {
      urlPattern: ({ url }) => self.origin === url.origin && url.pathname.startsWith("/api/"),
      handler: "NetworkOnly",
    },
    // 2. Imagens, fontes, CSS e JS do próprio app: cache primeiro. Os arquivos de /_next/static
    //    têm hash no nome (versão nova chega com outro nome); os ícones expiram em 30 dias.
    {
      urlPattern: ({ request, url }) =>
        self.origin === url.origin &&
        ["image", "font", "style", "script"].includes(request.destination),
      handler: "CacheFirst",
      options: {
        cacheName: "estaticos",
        expiration: { maxEntries: 128, maxAgeSeconds: TRINTA_DIAS },
      },
    },
    // 3. Páginas abertas pelo navegador: rede primeiro; se ela falhar ou não responder em 3 s,
    //    a cópia do cache "paginas" (o mesmo que o registrar-sw preenche).
    {
      urlPattern: ({ request, url }) => self.origin === url.origin && request.mode === "navigate",
      handler: "NetworkFirst",
      options: {
        cacheName: "paginas",
        networkTimeoutSeconds: 3,
        expiration: { maxEntries: 32, maxAgeSeconds: SETE_DIAS },
        plugins: [
          {
            // Não guarda erro nem o redirecionamento para /login de quem está sem sessão.
            cacheWillUpdate: async ({ response }) =>
              response && response.ok && !response.redirected ? response : null,
          },
        ],
      },
    },
  ],
});

/** @type {import('next').NextConfig} */
const nextConfig = {};

module.exports = withPWA(nextConfig);
