// Alle Seiten, die getestet werden. Neue Seite: hier eintragen.
// Der Test „Jede gebaute Seite ist eingetragen“ schlägt fehl, wenn eine fehlt.
export const pages = [
  { name: 'Startseite', path: '' },
  { name: 'Hilfe', path: 'support.html' },
  { name: 'Datenschutz', path: 'datenschutz.html' },
  { name: 'Impressum', path: 'impressum.html' },
  { name: 'Home (en)', path: 'en/' },
  { name: 'Support (en)', path: 'en/support.html' },
  { name: 'Privacy (en)', path: 'en/privacy.html' },
  { name: 'Legal notice (en)', path: 'en/legal-notice.html' },
];

// Seiten, die nicht in der Navigation stehen und nicht gefunden werden sollen
export const hiddenPages = [
  { name: 'Nicht gefunden', path: '404.html' },
  { name: 'Designwerte', path: 'design.html' },
];

export const allPages = [...pages, ...hiddenPages];
