// Prüft, dass überall nur Designwerte der App (design/app/) und begründete Ergänzungen (design/web.json) vorkommen.
// CSS prüft Stylelint. Dieses Skript prüft Vorlagen, JavaScript, SVG und die Namen in var(--…).
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { allowedHex, normaliseHex, palette, tokenNames, variables, web } from './lib/tokens.js';

function walk(dir, exts) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) return walk(full, exts);
    return exts.some((x) => e.name.endsWith(x)) ? [full] : [];
  });
}

const errors = [];

// 1. Ergänzungen der Webseite: begründet und nicht schon in der App vorhanden
for (const [name, e] of Object.entries(web.ergaenzungen)) {
  if (!e.grund?.trim()) errors.push(`design/web.json: Ergänzung ${name} hat keinen Grund`);
}
for (const name of web.matrixVerlauf.farben) {
  if (!palette[name]) errors.push(`design/web.json: matrixVerlauf nennt unbekannte Farbe ${name}`);
}
const names = variables.map(([n]) => n);
const dup = names.filter((n, i) => names.indexOf(n) !== i);
if (dup.length) errors.push(`Doppelte Namen: ${[...new Set(dup)].join(', ')}`);

// 2. Hex-Farben in Vorlagen, JavaScript und SVG
const markup = [
  ...walk('src/_includes', ['.njk', '.html']),
  ...walk('src/assets/js', ['.js']),
  // Die App-Store-Abzeichen sind Dateien von Apple und dürfen nicht verändert werden.
  ...walk('src/images/brand', ['.svg']).filter((f) => !/app-store-badge-/.test(f)),
  ...walk('src', ['.njk']).filter((f) => !f.includes('_includes')),
];
for (const file of markup) {
  const text = readFileSync(file, 'utf8');
  for (const m of text.matchAll(/#[0-9a-fA-F]{6}\b|#[0-9a-fA-F]{3}\b(?![0-9a-fA-F])/g)) {
    // Anker wie href="#faq" sind keine Farben
    const before = text.slice(Math.max(0, m.index - 6), m.index);
    if (/href="$|url\($/.test(before)) continue;
    if (!allowedHex.has(normaliseHex(m[0]))) {
      const line = text.slice(0, m.index).split('\n').length;
      errors.push(`${file}:${line} Farbe ${m[0]} steht nicht in den Designwerten der App`);
    }
  }
  for (const m of text.matchAll(/rgba?\([^)]*\)/g)) {
    const line = text.slice(0, m.index).split('\n').length;
    errors.push(`${file}:${line} ${m[0]} ist nicht erlaubt, var(--name) verwenden`);
  }
}

// 3. Jeder var(--name) ist entweder in der Liste oder lokal gesetzt (z. B. style="--c: …")
const sources = [...walk('src/assets/css/parts', ['.css']), ...markup];
const local = new Set();
const used = [];
for (const file of sources) {
  const text = readFileSync(file, 'utf8');
  for (const m of text.matchAll(/(?:^|[\s;{"'])--([a-z0-9-]+)\s*:/g)) local.add(m[1]);
  for (const m of text.matchAll(/(?:setProperty\(\s*['"])--([a-z0-9-]+)/g)) local.add(m[1]);
  // var(--{{ name }}) in Vorlagen wird beim Bauen gefüllt und hier übersprungen
  for (const m of text.matchAll(/var\(--([a-z0-9-]*[a-z0-9])\)/g)) used.push([file, m[1]]);
}
for (const [file, name] of used) {
  if (!tokenNames.has(name) && !local.has(name))
    errors.push(`${file}: var(--${name}) ist nirgends festgelegt`);
}

// 4. Abstände im Raster der App: Vielfache von 4 (Space in Theme.swift), dazu 2 zwischen Titel und Untertitel.
//    Gilt für padding, margin, gap und scroll-padding/-margin in CSS und in style="…" der Vorlagen.
//    Werte in em, %, vw und vh wachsen mit Schrift oder Fenster und sind ausgenommen.
const spacingProps =
  /(?:^|[\s;{"'])((?:padding|margin|gap|row-gap|column-gap|scroll-padding|scroll-margin)(?:-[a-z-]+)?)\s*:\s*([^;}"'\n]+)/g;
const onGrid = (px) => px === 0 || px === 2 || px % 4 === 0;
let spacingCount = 0;
for (const file of sources) {
  const text = readFileSync(file, 'utf8');
  for (const m of text.matchAll(spacingProps)) {
    for (const v of m[2].matchAll(/(-?\d*\.?\d+)px/g)) {
      spacingCount++;
      const px = Math.abs(Number(v[1]));
      if (!onGrid(px)) {
        const line = text.slice(0, m.index).split('\n').length + (m[0].startsWith('\n') ? 1 : 0);
        errors.push(`${file}:${line} Abstand ${m[1]}: ${v[0]} liegt nicht im 4er-Raster der App`);
      }
    }
  }
}

// 5. Abstände zwischen Abschnitten nur in drei Stufen: var(--section-s|m|l) aus design/web.json.
//    Ein eigener clamp() für padding-block, -top oder -bottom ist nicht erlaubt.
for (const file of walk('src/assets/css/parts', ['.css'])) {
  const text = readFileSync(file, 'utf8');
  for (const m of text.matchAll(/(padding-(?:block|top|bottom))\s*:\s*([^;]*clamp\([^;]*);/g)) {
    const line = text.slice(0, m.index).split('\n').length;
    errors.push(
      `${file}:${line} ${m[1]} mit eigenem clamp(), Stufe var(--section-s|m|l) verwenden`,
    );
  }
}

if (errors.length) {
  console.error(errors.join('\n'));
  console.error(`\n${errors.length} Verstöße gegen die Design-Liste.`);
  process.exit(1);
}
const count = (g) => variables.filter(([, , group]) => group === g).length;
console.log(
  `Design OK: nur Werte der App (${Object.keys(palette).length} deckende Farben, ${count('Rundungen')} Rundungen, ${count('Schatten')} Schatten, ${spacingCount} Abstände im 4er-Raster) und ${Object.keys(web.ergaenzungen).length} begründete Ergänzungen.`,
);
