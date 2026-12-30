import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import { site, pendingItems } from './src/config/site.ts';

// En las vistas previas de Netlify se usa la URL de la vista previa, para que
// og:image y hreflang se puedan probar antes de publicar.
const isPreview = process.env.CONTEXT && process.env.CONTEXT !== 'production';
const siteUrl = (isPreview && process.env.DEPLOY_PRIME_URL) || site.url;

const pending = pendingItems();
if (pending.length) console.warn(`\n[site.ts] Pendiente de confirmar: ${pending.join(', ')}\n`);

export default defineConfig({
  site: siteUrl,
  base: '/',
  integrations: [tailwind()],
  output: 'static',
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'es'],
    routing: { prefixDefaultLocale: false },
  },
});
