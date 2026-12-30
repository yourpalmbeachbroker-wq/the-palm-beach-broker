import en from './en.json';
import es from './es.json';
import { site, legalEntityText, type Lang } from '../config/site';

export type { Lang };
export type Dict = typeof en;
export const languages: Lang[] = ['en', 'es'];

// Sustituye {company}, {owner}, etc. con los datos de site.ts.
function fill(dict: unknown, lang: Lang): Dict {
  const vars: Record<string, string> = {
    company: site.companyName,
    companyDisplay: site.companyDisplay,
    entity: legalEntityText,
    owner: site.ownerName,
    ownerTitle: site.ownerTitle[lang],
    ownerShortTitle: site.ownerShortTitle[lang],
  };
  const text = JSON.stringify(dict).replace(/\{(\w+)\}/g, (match, key) =>
    key in vars ? JSON.stringify(vars[key]).slice(1, -1) : match,
  );
  return JSON.parse(text);
}

const dicts: Record<Lang, Dict> = { en: fill(en, 'en'), es: fill(es, 'es') };
export const getDict = (lang: Lang): Dict => dicts[lang];
