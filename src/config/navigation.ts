// Menú principal: cambia el orden, quita o agrega elementos solo aquí.
// `key` es el texto en src/i18n/*.json (nav.*). `path` va sin idioma.
export const navItems = [
  { key: 'home', path: '/' },
  { key: 'buy', path: '/start', query: '?type=buyer' },
  { key: 'sell', path: '/start', query: '?type=seller' },
  { key: 'homeValue', path: '/', hash: '#home-value' },
  { key: 'about', path: '/', hash: '#about' },
  { key: 'contact', path: '/', hash: '#contact', button: true },
] as const;
