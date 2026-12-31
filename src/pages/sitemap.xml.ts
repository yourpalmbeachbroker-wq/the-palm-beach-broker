import type { APIRoute } from 'astro';
import { languages } from '../i18n';
import { link } from '../i18n/paths';

// Páginas públicas, sin idioma. /success no se incluye (noindex).
const paths = ['/', '/communities', '/search', '/start', '/join', '/privacy-policy'];

export const GET: APIRoute = ({ site }) => {
  const abs = (path: string) => new URL(path, site).href;
  const urls = paths.flatMap((path) =>
    languages.map((lang) => {
      const alternates = [...languages.map((l) => [l, link(l, path)]), ['x-default', link('en', path)]]
        .map(([l, href]) => `    <xhtml:link rel="alternate" hreflang="${l}" href="${abs(href)}"/>`)
        .join('\n');
      return `  <url>\n    <loc>${abs(link(lang, path))}</loc>\n${alternates}\n  </url>`;
    }),
  );
  return new Response(
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">\n${urls.join('\n')}\n</urlset>\n`,
    { headers: { 'Content-Type': 'application/xml' } },
  );
};
