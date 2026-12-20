// Prüft, dass überall nur Farben und Rundungen aus src/_data/tokens.json vorkommen.
// CSS prüft Stylelint. Dieses Skript prüft Vorlagen, JavaScript, SVG und die Namen in var(--…).
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { allowedHex, normaliseHex, tokenNames, tokens } from './lib/tokens.js';

function walk(dir, exts) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) return walk(full, exts);
    return exts.some((x) => e.name.endsWith(x)) ? [full] : [];
  });
}

const errors = [];

// 1. Jede Farbe der Liste ist ein gültiger Hex-Wert, jeder Verweis zeigt auf eine vorhandene Farbe
for (const [name, hex] of Object.entries(tokens.colors)) {
  if (!/^#[0-9a-f]{6}$/.test(hex))
    errors.push(`tokens.json: ${name} muss sechsstellig und klein geschrieben sein (${hex})`);
}
for (const [name, [base]] of Object.entries(tokens.transparent)) {
  if (!tokens.colors[base])
    errors.push(`tokens.json: ${name} verweist auf unbekannte Farbe ${base}`);
}
for (const name of tokens.matrixRamp) {
  if (!tokens.colors[name]) errors.push(`tokens.json: matrixRamp nennt unbekannte Farbe ${name}`);
}

// 2. Hex-Farben in Vorlagen, JavaScript und SVG
const markup = [
  ...walk('src/_includes', ['.njk', '.html']),
  ...walk('src/assets/js', ['.js']),
  ...walk('src/images/brand', ['.svg']),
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
      errors.push(`${file}:${line} Farbe ${m[0]} steht nicht in tokens.json`);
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

if (errors.length) {
  console.error(errors.join('\n'));
  console.error(`\n${errors.length} Verstöße gegen die Design-Liste.`);
  process.exit(1);
}
console.log(
  `Design OK: ${Object.keys(tokens.colors).length} Farben, ${Object.keys(tokens.transparent).length} Transparenzen, ${Object.keys(tokens.radii).length} Rundungen.`,
);
