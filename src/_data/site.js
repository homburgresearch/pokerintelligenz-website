// Zentrale Einstellungen der Webseite. Änderungen hier wirken auf allen Seiten.
export default {
  // Öffentliche Adresse ohne Schrägstrich am Ende. Bei eigener Domain hier ändern
  // und in eleventy.config.js PATH_PREFIX auf "/" setzen.
  url: process.env.SITE_URL || 'https://homburgresearch.github.io/pokerintelligenz-website',

  // Link zur App im App Store. Ohne Ländercode leitet Apple in den Store des Besuchers.
  // Die ID steht auch in der App (ReviewPrompt.swift).
  appStoreUrl: 'https://apps.apple.com/app/id6846281688',

  // true, sobald die offiziellen Abzeichen von Apple in src/images/brand/ liegen:
  // app-store-badge-de.svg und app-store-badge-en.svg
  officialStoreBadge: false,

  // Bewusst keine E-Mail-Adresse auf der Seite. Kontakt läuft über den App-Support im App Store.
  year: new Date().getFullYear(),

  languages: ['de', 'en'],
  defaultLanguage: 'de',

  // Jede Seite in jeder Sprache. Der Schlüssel steht in den Seiten als "page_key".
  // Die deutschen Adressen sind in der App und in App Store Connect hinterlegt
  // und dürfen sich nicht ändern.
  pages: {
    home: { de: '/', en: '/en/' },
    support: { de: '/support.html', en: '/en/support.html' },
    privacy: { de: '/datenschutz.html', en: '/en/privacy.html' },
    imprint: { de: '/impressum.html', en: '/en/legal-notice.html' },
  },
};
