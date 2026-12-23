// Alle Seiten, die getestet werden. Neue Seite: hier eintragen.
// Der Test „Jede gebaute Seite ist eingetragen“ schlägt fehl, wenn eine fehlt.
export const pages = [
  { name: 'Startseite', path: '' },
  { name: 'Hilfe', path: 'hilfe' },
  { name: 'Datenschutz', path: 'datenschutz' },
  { name: 'Impressum', path: 'impressum' },
  { name: 'Home (en)', path: 'en/' },
  { name: 'Support (en)', path: 'en/support' },
  { name: 'Privacy (en)', path: 'en/privacy' },
  { name: 'Legal notice (en)', path: 'en/legal-notice' },
];

// Seiten, die nicht in der Navigation stehen und nicht gefunden werden sollen
export const hiddenPages = [
  { name: 'Nicht gefunden', path: '404.html' },
  { name: 'Designwerte', path: 'design.html' },
];

// Weiterleitungen von früheren Adressen (site.redirects), geprüft in behaviour.spec.js
export const redirects = ['support'];

export const allPages = [...pages, ...hiddenPages];
