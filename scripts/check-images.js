// Prüft die Bilder in src/images:
// - Dateinamen klein, mit Ziffern und Bindestrichen, keine Datei über 3 MB
// - jedes Bild in screenshots/ und jedes App-Icon in brand/ kam über npm run images:import:
//   Eintrag in bilder.json mit Datum und passender Prüfsumme, genau das Einheitsmaß
// - jede verwendete Aufnahme gibt es auf Deutsch, Englisch fehlt nur mit Hinweis
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { web } from './lib/tokens.js';

const ROOT = 'src/images';
const MANIFEST = path.join(ROOT, 'bilder.json');
const MAX_BYTES = 3 * 1024 * 1024;
const NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*\.(png|jpg|jpeg|webp|svg)$/;
const shots = web.screenshots;

const errors = [];
const warnings = [];

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}
const rel = (file) => path.relative(ROOT, file).split(path.sep).join('/');

const files = walk(ROOT).filter(
  (f) => !path.basename(f).startsWith('.') && !/\.(md|json)$/.test(f),
);
for (const file of files) {
  if (!NAME.test(path.basename(file))) {
    errors.push(`${file}: Dateiname nur klein, ohne Leerzeichen und Umlaute.`);
  }
  if (statSync(file).size > MAX_BYTES) errors.push(`${file}: größer als 3 MB.`);
}

const manifest = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, 'utf8')) : {};
const iconFiles = new Set(Object.keys(web.icon.groessen).map((f) => `brand/${f}`));

// Alles, was über den Import kommen muss
const controlled = files.filter((f) => rel(f).startsWith('screenshots/') || iconFiles.has(rel(f)));
for (const file of controlled) {
  const key = rel(file);
  const entry = manifest[key];
  if (!entry) {
    errors.push(
      `${file}: nicht über "npm run images:import" übernommen (kein Eintrag in bilder.json).`,
    );
    continue;
  }
  if (createHash('sha256').update(readFileSync(file)).digest('hex') !== entry.sha256) {
    errors.push(`${file}: wurde nach dem Import verändert. Bitte neu importieren.`);
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(entry.datum ?? ''))
    errors.push(`${file}: Datum fehlt in bilder.json.`);
  const { width, height } = await sharp(file).metadata();
  if (key.startsWith('screenshots/')) {
    const ok =
      (width === shots.ziel.breite && height === shots.ziel.hoehe) ||
      (width === shots.ziel.hoehe && height === shots.ziel.breite);
    if (!ok)
      errors.push(
        `${file}: ${width} × ${height}, erwartet ${shots.ziel.breite} × ${shots.ziel.hoehe}.`,
      );
  } else {
    const px = web.icon.groessen[path.basename(file)];
    if (width !== px || height !== px)
      errors.push(`${file}: ${width} × ${height}, erwartet ${px} × ${px}.`);
  }
}
for (const key of Object.keys(manifest)) {
  if (!existsSync(path.join(ROOT, key))) errors.push(`bilder.json nennt ${key}, die Datei fehlt.`);
}
for (const icon of iconFiles) {
  if (!existsSync(path.join(ROOT, icon)))
    errors.push(`${icon} fehlt. App-Icon über rohbilder/icon/ importieren.`);
}

// Welche Aufnahmen verwendet die Seite?
const used = new Set([`rechner-dunkel`]);
for (const lang of ['de', 'en']) {
  const text = readFileSync(`src/_data/i18n/${lang}.json`, 'utf8');
  for (const m of text.matchAll(/"image(?:Release)?":\s*"([^"]+)"/g))
    used.add(`${m[1]}-${shots.variante}`);
}
for (const name of used) {
  const de = manifest[`screenshots/de/${name}.png`];
  const en = manifest[`screenshots/en/${name}.png`];
  if (!existsSync(path.join(ROOT, 'screenshots/de', `${name}.png`))) {
    errors.push(`screenshots/de/${name}.png fehlt, die Startseite verwendet es.`);
  }
  if (!existsSync(path.join(ROOT, 'screenshots/en', `${name}.png`))) {
    warnings.push(`screenshots/en/${name}.png fehlt, Englisch zeigt das deutsche Bild.`);
  }
  if (de && en && de.datum !== en.datum)
    warnings.push(`${name}: Deutsch vom ${de.datum}, Englisch vom ${en.datum}.`);
}

const shotCount = controlled.filter((f) => rel(f).startsWith('screenshots/')).length;
warnings.forEach((w) => console.warn(`Hinweis: ${w}`));
if (errors.length) {
  errors.forEach((e) => console.error(`Fehler: ${e}`));
  process.exit(1);
}
console.log(
  `Bilder OK: ${shotCount} Aufnahmen und ${iconFiles.size} Icon-Größen, alle mit Datum und im Einheitsmaß.`,
);
