// Findet CSS-Klassen, die keine Vorlage und kein Skript mehr benutzt (toter Code).
// Gesucht wird in den Quellen, nicht in _site: So zählen auch Zweige, die gerade
// abgeschaltet sind (z. B. das eigene Abzeichen, wenn officialStoreBadge false ist).
import { readdirSync, readFileSync } from 'node:fs';
import path from 'node:path';

function walk(dir, exts) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const full = path.join(dir, e.name);
    if (e.isDirectory()) return walk(full, exts);
    return exts.some((x) => e.name.endsWith(x)) ? [full] : [];
  });
}

const cssFiles = walk('src/assets/css/parts', ['.css']);
const sources = [
  ...walk('src', ['.njk', '.html']),
  ...walk('src/assets/js', ['.js']),
  ...walk('src/_data', ['.js']),
  'eleventy.config.js',
]
  .map((f) => readFileSync(f, 'utf8'))
  .join('\n');

const unused = [];
let count = 0;
for (const file of cssFiles) {
  const css = readFileSync(file, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
  // Nur Selektoren: der Text vor jeder öffnenden Klammer, ohne @-Regeln
  const selectors = [...css.matchAll(/([^{};]+)\{/g)]
    .map((m) => m[1].trim())
    .filter((s) => !s.startsWith('@'));
  const classes = new Set(
    selectors.flatMap((s) => [...s.matchAll(/\.(-?[a-zA-Z_][\w-]*)/g)].map((m) => m[1])),
  );
  for (const name of classes) {
    count++;
    const used = new RegExp(`(^|[^\\w-])${name.replace(/-/g, '\\-')}($|[^\\w-])`).test(sources);
    if (!used) unused.push(`${file}: .${name}`);
  }
}

if (unused.length) {
  console.error(`✗ ${unused.length} CSS-Klassen werden nirgends benutzt:`);
  for (const u of unused) console.error(`  ${u}`);
  console.error('Entfernen, oder in einer Vorlage/einem Skript verwenden.');
  process.exit(1);
}
console.log(`CSS OK: alle ${count} Klassen werden benutzt.`);
