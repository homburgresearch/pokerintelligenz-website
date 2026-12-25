// Prüft die veröffentlichte Seite im Netz (nicht den lokalen Build).
// Läuft wöchentlich auf GitHub (.github/workflows/live.yml) und auf Wunsch mit „npm run live“.
// Geprüft: jede Seite aus der Sitemap antwortet, alle Bilder, Stile und Skripte laden,
// das Jahr im Footer stimmt. Der App-Store-Link wird nur als Hinweis gemeldet,
// weil Apple vor der Veröffentlichung der App mit 404 antwortet.
import site from '../src/_data/site.js';

const BASE = (process.env.SITE_URL || site.url).replace(/\/$/, '');
const errors = [];
const notes = [];
const checked = new Map();

async function status(url) {
  if (!checked.has(url)) {
    checked.set(
      url,
      fetch(url, { redirect: 'follow' })
        .then((r) => r.status)
        .catch((e) => `nicht erreichbar (${e.message})`),
    );
  }
  return checked.get(url);
}

const sitemap = await (await fetch(`${BASE}/sitemap.xml`)).text();
const pages = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
if (!pages.length) errors.push('Sitemap enthält keine Seiten');

const year = String(new Date().getFullYear());
for (const page of pages) {
  const res = await fetch(page);
  if (res.status !== 200) {
    errors.push(`${res.status} ${page}`);
    continue;
  }
  const html = await res.text();

  // Alle eingebundenen Dateien: src, href von Stil/Icon, jede Größe aus srcset
  const refs = new Set();
  for (const m of html.matchAll(/\s(?:src|href)="([^"#]+)"/g)) {
    if (/^(mailto:|tel:)/.test(m[1])) continue;
    refs.add(m[1]);
  }
  for (const m of html.matchAll(/\ssrcset="([^"]+)"/g)) {
    for (const part of m[1].split(',')) refs.add(part.trim().split(/\s+/)[0]);
  }
  for (const ref of refs) {
    const url = new URL(ref, page).href;
    if (!url.startsWith(BASE)) continue; // fremde Adressen unten gesondert
    const code = await status(url);
    if (code !== 200) errors.push(`${code} ${url} (auf ${page})`);
  }

  const copyright = html.match(/©\s*(\d{4})/);
  if (!copyright) errors.push(`Kein © Jahr im Footer: ${page}`);
  else if (copyright[1] !== year)
    errors.push(`Footer zeigt © ${copyright[1]} statt ${year}: ${page}`);
}

if (site.appAvailable) {
  const store = await status(site.appStoreUrl);
  if (store !== 200) notes.push(`App-Store-Link antwortet mit ${store}: ${site.appStoreUrl}`);
}

const contact = await status(`${site.contactUrl}/aufgabe`);
if (contact !== 200) errors.push(`Kontaktformular antwortet mit ${contact}`);

const gh = process.env.GITHUB_ACTIONS === 'true';
for (const n of notes) console.log(gh ? `::warning::${n}` : `Hinweis: ${n}`);
if (errors.length) {
  for (const e of errors) console.error(gh ? `::error::${e}` : `✗ ${e}`);
  process.exit(1);
}
console.log(
  `Live OK: ${pages.length} Seiten, ${checked.size} Dateien geprüft, Footer zeigt © ${year}.`,
);
