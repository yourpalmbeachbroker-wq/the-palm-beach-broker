import { getRelativeLocaleUrl } from 'astro:i18n';
import type { Lang } from '../config/site';

/** Ruta interna en el idioma indicado: link('es', '/join', '#apply') -> /es/join/#apply */
export const link = (lang: Lang, path: string, suffix = '') =>
  getRelativeLocaleUrl(lang, path.replace(/^\//, '')) + suffix;
