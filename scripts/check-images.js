// Prüft die Bilder in src/images:
// - Dateinamen nur klein, mit Ziffern und Bindestrichen, keine Datei über 3 MB
// - jedes verwendete Bild gibt es auf Deutsch, Englisch fehlt nur mit Hinweis
// - jeder Screenshot kam über npm run images:import (Eintrag mit Datum und passender Prüfsumme)
// - jeder Screenshot hat genau das Einheitsmaß aus tokens.json
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import sharp from 'sharp';
import { tokens } from './lib/tokens.js';

const ROOT = 'src/images';
const SHOTS = path.join(ROOT, 'screenshots');
const MANIFEST = path.join(SHOTS, 'bilder.json');
const MAX_SOURCE_BYTES = 3 * 1024 * 1024;
const NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*\.(png|jpg|jpeg|webp|svg)$/;
const { width: W, height: H } = tokens.screenshot;

const errors = [];
const warnings = [];

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

const files = walk(ROOT).filter(
  (f) => !path.basename(f).startsWith('.') && !/\.(md|json)$/.test(f),
);
for (const file of files) {
  if (!NAME.test(path.basename(file))) {
    errors.push(
      `${file}: Dateiname nur klein, ohne Leerzeichen und Umlaute, z. B. "dark-mode.png".`,
    );
  }
  if (statSync(file).size > MAX_SOURCE_BYTES) errors.push(`${file}: größer als 3 MB.`);
}

const manifest = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, 'utf8')) : {};

// Jeder Screenshot muss importiert, unverändert und im Einheitsmaß sein
const shots = files.filter((f) => f.startsWith(SHOTS) && f.endsWith('.png'));
for (const file of shots) {
  const rel = path.relative(SHOTS, file).split(path.sep).join('/');
  const entry = manifest[rel];
  if (!entry) {
    errors.push(
      `${file}: nicht über "npm run images:import" übernommen (kein Eintrag in bilder.json).`,
    );
    continue;
  }
  const hash = createHash('sha256').update(readFileSync(file)).digest('hex');
  if (hash !== entry.sha256)
    errors.push(`${file}: wurde nach dem Import verändert. Bitte neu importieren.`);
  const { width, height } = await sharp(file).metadata();
  if (width !== W || height !== H)
    errors.push(`${file}: ${width} × ${height}, erwartet ${W} × ${H}.`);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(entry.datum ?? ''))
    errors.push(`${file}: Datum fehlt in bilder.json.`);
}
for (const rel of Object.keys(manifest)) {
  if (!existsSync(path.join(SHOTS, rel))) errors.push(`bilder.json nennt ${rel}, die Datei fehlt.`);
}

// Welche Screenshots verwenden die Texte?
const used = new Set(['dark-mode']);
for (const lang of ['de', 'en']) {
  const text = readFileSync(`src/_data/i18n/${lang}.json`, 'utf8');
  for (const match of text.matchAll(/"image":\s*"([^"]+)"/g)) used.add(match[1]);
}
for (const name of used) {
  const de = manifest[`de/${name}.png`];
  const en = manifest[`en/${name}.png`];
  if (!existsSync(path.join(SHOTS, 'de', `${name}.png`)))
    errors.push(`de/${name}.png fehlt, die Startseite verwendet es.`);
  if (!existsSync(path.join(SHOTS, 'en', `${name}.png`)))
    warnings.push(`en/${name}.png fehlt, Englisch zeigt das deutsche Bild.`);
  if (de && en && de.datum !== en.datum)
    warnings.push(`${name}: Deutsch vom ${de.datum}, Englisch vom ${en.datum}.`);
}
const placeholders = Object.entries(manifest)
  .filter(([, e]) => e.platzhalter)
  .map(([rel]) => rel);
if (placeholders.length)
  warnings.push(`${placeholders.length} Platzhalter noch nicht durch echte App-Bilder ersetzt.`);

warnings.forEach((w) => console.warn(`Hinweis: ${w}`));
if (errors.length) {
  errors.forEach((e) => console.error(`Fehler: ${e}`));
  process.exit(1);
}
console.log(`Bilder OK: ${shots.length} Screenshots geprüft, alle ${W} × ${H} mit Datum.`);
