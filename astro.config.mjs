import { defineConfig } from 'astro/config';
import tailwind from '@astrojs/tailwind';
import { site } from './src/config/site.ts';

export default defineConfig({
  site: site.url,
  base: '/',
  integrations: [tailwind()],
  output: 'static',
  i18n: {
    defaultLocale: 'en',
    locales: ['en', 'es'],
    routing: { prefixDefaultLocale: false },
  },
});
