// Menús del sitio: cambia el orden, quita o agrega elementos solo aquí.
// `key` es el texto en src/i18n/*.json (nav.*). `path` va sin idioma; `suffix` es ?parámetros o #sección.
interface NavItem {
  key: 'home' | 'buy' | 'sell' | 'communities' | 'about' | 'homeValue' | 'search' | 'join' | 'contact';
  path: string;
  suffix?: string;
}

/** Encabezado, y primeras opciones del menú móvil. */
export const mainNav: NavItem[] = [
  { key: 'buy', path: '/start', suffix: '?type=buyer' },
  { key: 'sell', path: '/start', suffix: '?type=seller' },
  { key: 'communities', path: '/communities' },
  { key: 'about', path: '/', suffix: '#about' },
];

/** Botón del encabezado. */
export const contactNav: NavItem = { key: 'contact', path: '/', suffix: '#contact' };

/** Solo en el menú móvil y en el footer. */
export const moreNav: NavItem[] = [
  { key: 'homeValue', path: '/', suffix: '#home-value' },
  { key: 'search', path: '/search' },
  { key: 'join', path: '/join' },
];
