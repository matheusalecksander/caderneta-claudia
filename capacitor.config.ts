import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.claudia.financas',
  appName: 'Financas Claudia',
  webDir: 'public',
  server: {
    // O app abre o painel publicado na Vercel; as telas não são empacotadas no APK.
    url: 'https://caderneta-claudia-smol-ee7lmagrq-matheus-alecksanders-projects.vercel.app/dashboard',
  },
};

export default config;
