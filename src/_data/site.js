// Zentrale Einstellungen der Webseite. Änderungen hier wirken auf allen Seiten.
export default {
  // Öffentliche Adresse ohne Schrägstrich am Ende. Bei eigener Domain hier ändern
  // und in eleventy.config.js PATH_PREFIX auf "/" setzen.
  url: process.env.SITE_URL || 'https://homburgresearch.github.io/pokerintelligenz-website',

  // Link zur App im App Store. Ohne Ländercode leitet Apple in den Store des Besuchers.
  // Die ID steht auch in der App (ReviewPrompt.swift).
  appStoreUrl: 'https://apps.apple.com/app/id6846281688',

  // Offizielle Abzeichen von Apple (developer.apple.com, App Store Marketing Guidelines).
  // Unverändert in src/images/brand/app-store-badge-de.svg und -en.svg.
  officialStoreBadge: true,

  // Pflichtangaben im Impressum. Die E-Mail ist nach § 5 DDG Pflicht. Sie steht in zwei Teilen und
  // nie als ganze Adresse im Quelltext, damit Spam-Sammler sie nicht finden; modules/mail.js setzt
  // sie im Browser zusammen.
  company: { vatId: 'DE286090716', whatsapp: '@homburg', mail: ['pokerintelligenz', 'gmail.com'] },

  // Das Kontaktformular auf der Hilfe-Seite schickt
  // an diesen Dienst (App-Repo, deploy/kontakt/), nur er kennt das Postfach.
  contactUrl: 'https://5-222-63-23.sslip.io/kontakt',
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
