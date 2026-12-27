import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import vercel from '@astrojs/vercel';

export default defineConfig({
  output: 'server',
  adapter: vercel(),
  integrations: [tailwind()],
  site: 'https://speivalidator.com',
  // Sin esto Astro ignora el host que manda Vercel, asume "localhost" y rechaza con 403 todos los
  // formularios ("Cross-site POST form submissions are forbidden"). No desactivar checkOrigin:
  // es la protección CSRF.
  security: {
    allowedDomains: [{ protocol: 'https', hostname: 'speivalidator.com' }],
  },
});
