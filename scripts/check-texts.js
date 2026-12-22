// Prüft, dass Deutsch und Englisch immer gemeinsam gepflegt werden.
//   Fehler:   fehlende oder zusätzliche Schlüssel, leere Texte, abweichende Listenlängen,
//             abweichende Zahlen (Preise, Prozente), abweichende Rechtstext-Abschnitte
//   Hinweis:  englischer Text gleich dem deutschen (vergessen zu übersetzen?)
import { readFileSync } from 'node:fs';

const LANGS = ['de', 'en'];
const BASE = 'de';
const data = Object.fromEntries(
  LANGS.map((l) => [l, JSON.parse(readFileSync(`src/_data/i18n/${l}.json`, 'utf8'))]),
);

// Wörter, die in beiden Sprachen gleich sind (Marken und Pokerbegriffe)
const SAME_WORDS = new Set(
  'poker intelligenz pro plus gto app store iphone ipad ev solver sessions session training trainer check bet call fold raise river turn flop preflop start aa h s r suited offsuit'.split(
    ' ',
  ),
);
const sameOk = (text) =>
  text
    .toLowerCase()
    .split(/[^a-zäöüß]+/)
    .filter(Boolean)
    .every((w) => SAME_WORDS.has(w));

// Bewusste Abweichungen. Jede Ausnahme braucht einen Grund.
const EXCEPTIONS = {
  'home.bento.small[1].big': 'Zahlen: „0 Netz“ heißt auf Englisch „Offline“',
  'home.bento.small[2].big': 'Zahlen: „0 Konto“ heißt auf Englisch „No login“',
};

const errors = [];
const hints = [];

function numbers(text) {
  return (text.match(/\d+(?:[.,]\d+)?/g) || []).map((n) => n.replace(',', '.')).sort();
}

function compare(a, b, keyPath) {
  const ta = Array.isArray(a) ? 'list' : typeof a;
  const tb = Array.isArray(b) ? 'list' : typeof b;
  if (ta !== tb) return errors.push(`${keyPath}: Typ ${ta} gegen ${tb}`);
  if (ta === 'list') {
    if (a.length !== b.length) errors.push(`${keyPath}: ${a.length} Einträge gegen ${b.length}`);
    a.forEach((v, i) => i < b.length && compare(v, b[i], `${keyPath}[${i}]`));
    return;
  }
  if (ta === 'object' && a !== null) {
    for (const k of Object.keys(a)) {
      if (!(k in b)) errors.push(`${keyPath}.${k}: fehlt auf Englisch`);
      else compare(a[k], b[k], `${keyPath}.${k}`);
    }
    for (const k of Object.keys(b))
      if (!(k in a)) errors.push(`${keyPath}.${k}: fehlt auf Deutsch`);
    return;
  }
  if (ta === 'string') {
    if (!a.trim() !== !b.trim()) errors.push(`${keyPath}: in einer Sprache leer`);
    const key = keyPath.split('.').pop();
    // Bildschlüssel und Adressen müssen gleich sein, Texte nicht
    if (/image|icon|id|href|url|color|key$/i.test(key)) return;
    const plain = keyPath.replace(/^[a-z]+\./, '');
    if (numbers(a).join() !== numbers(b).join() && !EXCEPTIONS[plain]) {
      errors.push(
        `${keyPath}: Zahlen weichen ab (de ${numbers(a).join(' ') || '–'} / en ${numbers(b).join(' ') || '–'})`,
      );
    }
    if (a === b && a.length > 3 && !sameOk(a))
      hints.push(`${keyPath}: auf Englisch gleich wie Deutsch „${a.slice(0, 50)}“`);
  }
}

for (const l of LANGS.filter((x) => x !== BASE)) compare(data[BASE], data[l], l);

// Rechtstexte: gleiche Anzahl Abschnitte in beiden Sprachen
const sections = (l) =>
  (readFileSync(`src/_includes/legal/privacy-${l}.html`, 'utf8').match(/<section/g) || []).length;
const legal = LANGS.map((l) => [l, sections(l)]);
if (new Set(legal.map(([, n]) => n)).size > 1) {
  errors.push(`Datenschutz: Abschnitte ${legal.map(([l, n]) => `${l} ${n}`).join(' / ')}`);
}

if (hints.length) console.warn('Hinweise:\n  ' + hints.join('\n  '));
// Der Name der App wird nie übersetzt
for (const lang of ['de', 'en']) {
  if (/poker\s*intelligence/i.test(readFileSync(`src/_data/i18n/${lang}.json`, 'utf8')))
    errors.push(`${lang}.json: Die App heißt in jeder Sprache „Poker Intelligenz“`);
}

if (errors.length) {
  console.error(errors.join('\n'));
  console.error(`\n${errors.length} Abweichungen zwischen Deutsch und Englisch.`);
  process.exit(1);
}
console.log(`Texte OK: Deutsch und Englisch stimmen überein (${legal[0][1]} Rechtsabschnitte).`);
