// Zentrale Einstellungen der Webseite. Änderungen hier wirken auf allen Seiten.
const APP_STORE_ID = '6846281688';

export default {
  // Öffentliche Adresse ohne Schrägstrich am Ende
  url: process.env.SITE_URL || 'https://pokerintelligenz.com',

  // Schalter: Ist die App im App Store? Bei false steht statt des Knopfs „Kommt bald im App Store“,
  // App-Banner in Safari und installUrl für Suchmaschinen fehlen. Texte unter „textRelease“
  // (i18n) ersetzen beim Einschalten den bisherigen „text“. Vor dem Einschalten die ID prüfen.
  appAvailable: false,

  // Link zur App im App Store. Ohne Ländercode leitet Apple in den Store des Besuchers.
  // Die ID steht auch in der App (ReviewPrompt.swift).
  appStoreId: APP_STORE_ID,
  appStoreUrl: `https://apps.apple.com/app/id${APP_STORE_ID}`,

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
  // Adressen ohne .html: GitHub Pages liefert hilfe.html auch unter /hilfe aus, die Fassung
  // mit .html geht also weiter. Wird eine Adresse umbenannt, kommt die alte unter redirects.
  pages: {
    home: { de: '/', en: '/en/' },
    support: { de: '/hilfe', en: '/en/support' },
    privacy: { de: '/datenschutz', en: '/en/privacy' },
    imprint: { de: '/impressum', en: '/en/legal-notice' },
  },

  // Frühere Adressen, die weiter funktionieren müssen (src/redirects.njk)
  redirects: [{ from: '/support.html', to: '/hilfe' }],
};
