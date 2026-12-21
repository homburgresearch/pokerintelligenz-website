// Designwerte der Webseite.
// Quelle sind die Werte der App (design/app/tokens.json, unverändert aus dem App-Repo)
// plus wenige begründete Ergänzungen der Webseite (design/web.json).
import { readFileSync } from 'node:fs';

const read = (p) => JSON.parse(readFileSync(new URL(`../../${p}`, import.meta.url), 'utf8'));
export const app = read('design/app/tokens.json');
export const web = read('design/web.json');

const kebab = (s) => s.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase());

export function hexToRgb(hex) {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? [...h].map((c) => c + c).join('') : h;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
}
export function normaliseHex(hex) {
  return (
    '#' +
    hexToRgb(hex.toLowerCase())
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
  );
}
const rgbaToCss = (s) => {
  const [r, g, b, a] = s.match(/[\d.]+/g);
  return `rgb(${r} ${g} ${b} / ${a})`;
};

// Alle Variablen in fester Reihenfolge: [name, wert, gruppe]
export const variables = [];
const solid = {}; // name → Hex, nur deckende Farben
const add = (name, value, group) => {
  variables.push([name, value, group]);
  if (/^#[0-9a-f]{6}$/i.test(value)) solid[name] = value.toLowerCase();
};

// Die sechs Farben: dunkel ist Standard, weil die Seite schwarz ist
for (const [name, c] of Object.entries(app.farben)) {
  add(name, c.dunkel, 'Farben');
  add(`${name}-light`, c.hell, 'Farben hell');
  add(`${name}-hc`, c.dunkelKontrast, 'Mehr Kontrast');
  add(`${name}-light-hc`, c.hellKontrast, 'Mehr Kontrast');
}
for (const [key, hex] of Object.entries(app.flaechenMitWeisserSchrift)) {
  add(kebab(key), hex, 'Flächen mit weißer Schrift');
}
// Hauch: jede Farbe mit der einen erlaubten Deckkraft
for (const [name, c] of Object.entries(app.farben)) {
  add(`${name}-tint`, `rgb(${hexToRgb(c.dunkel).join(' ')} / ${app.hauch.deckkraft})`, 'Hauch');
}
// Neutrale Töne
const neutralName = { primaryText: 'text', secondaryText: 'text-secondary' };
for (const [key, v] of Object.entries(app.neutral)) {
  const name = neutralName[key] ?? kebab(key);
  const css = (x) => (x.startsWith('rgba') ? rgbaToCss(x) : x);
  add(name, css(v.dunkel), 'Neutral');
  add(`${name}-light`, css(v.hell), 'Neutral hell');
  if (v.dunkelKontrast) add(`${name}-hc`, v.dunkelKontrast, 'Mehr Kontrast');
}
// Ergänzungen der Webseite
for (const [name, e] of Object.entries(web.ergaenzungen)) {
  const value = Array.isArray(e.wert)
    ? `rgb(${hexToRgb(solid[e.wert[0]]).join(' ')} / ${e.wert[1]})`
    : e.wert;
  add(name, value, 'Webseite');
}
// Rundungen, Abstände, Größen, Schatten
const radiusName = { antippbar: 'capsule' };
for (const [key, v] of Object.entries(app.rundungen)) {
  add(`radius-${radiusName[key] ?? key}`, typeof v === 'number' ? `${v}px` : '999px', 'Rundungen');
}
for (const [key, v] of Object.entries(app.abstaende)) add(`space-${key}`, `${v}px`, 'Abstände');
for (const [key, v] of Object.entries(app.groessen)) add(kebab(key), `${v}px`, 'Größen');
for (const [key, s] of Object.entries(app.schatten)) {
  add(`shadow-${key}`, `0 ${s.y}px ${s.blur}px rgb(0 0 0 / ${s.deckkraft})`, 'Schatten');
}
// Spielkarte aus dem Rechner (CardChip): Maße wie auf den Fotos (iPhone Pro Max)
{
  const k = app.spielkarte;
  const rank = Math.round(k.hoehe * 0.38 * 10) / 10;
  add('card-width', `${k.breite.iPhone17ProMax}px`, 'Spielkarte');
  add('card-height', `${k.hoehe}px`, 'Spielkarte');
  add('card-gap', `${k.abstand}px`, 'Spielkarte');
  add('card-rank-size', `${rank}px`, 'Spielkarte');
  add('card-suit-size', `${Math.round(rank * 0.84 * 10) / 10}px`, 'Spielkarte');
  add('card-font', 'ui-rounded, "SF Pro Rounded", var(--font)', 'Spielkarte');
}

export const palette = solid;
export const allowedHex = new Set(Object.values(solid).map(normaliseHex));
export const tokenNames = new Set(variables.map(([n]) => n));

export function rootCss() {
  const lines = [
    '/* Erzeugt aus design/app/tokens.json und design/web.json. Nicht von Hand ändern. */',
    ':root {',
    ...variables.map(([n, v]) => `  --${n}: ${v};`),
    '}',
    '',
    '@media (prefers-contrast: more) {',
    '  :root {',
    ...Object.keys(app.farben).map((n) => `    --${n}: var(--${n}-hc);`),
    '    --text-secondary: var(--text-secondary-hc);',
    '  }',
    '}',
  ];
  return lines.join('\n');
}
