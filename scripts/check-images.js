// Prüft die Bilder in src/images:
// - jedes Bild, das die Texte verwenden, gibt es auf Deutsch (Englisch ist optional)
// - Dateinamen nur in Kleinbuchstaben, Ziffern und Bindestrichen
// - Screenshots im Hochformat und groß genug, Quelldateien nicht zu groß
import { readdirSync, readFileSync, statSync, existsSync } from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';

const ROOT = 'src/images';
const SHOTS = path.join(ROOT, 'screenshots');
const MAX_SOURCE_BYTES = 3 * 1024 * 1024;
const MIN_SHOT_WIDTH = 800;
const NAME = /^[a-z0-9]+(?:-[a-z0-9]+)*\.(png|jpg|jpeg|webp|svg)$/;

const errors = [];
const warnings = [];

function walk(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    return entry.isDirectory() ? walk(full) : [full];
  });
}

const files = walk(ROOT).filter((f) => !path.basename(f).startsWith('.') && !f.endsWith('.md'));
for (const file of files) {
  if (!NAME.test(path.basename(file))) {
    errors.push(
      `${file}: Dateiname nur klein, ohne Leerzeichen und Umlaute, z. B. "dark-mode.png".`,
    );
  }
  if (statSync(file).size > MAX_SOURCE_BYTES) {
    errors.push(`${file}: größer als 3 MB. Bitte verkleinern.`);
  }
}

// Welche Screenshots verwenden die Texte?
const used = new Set(['dark-mode']);
for (const lang of ['de', 'en']) {
  const text = readFileSync(`src/_data/i18n/${lang}.json`, 'utf8');
  for (const match of text.matchAll(/"image":\s*"([^"]+)"/g)) used.add(match[1]);
}

for (const name of used) {
  const de = path.join(SHOTS, 'de', `${name}.png`);
  const en = path.join(SHOTS, 'en', `${name}.png`);
  if (!existsSync(de)) errors.push(`${de} fehlt (wird auf der Startseite verwendet).`);
  if (!existsSync(en)) warnings.push(`${en} fehlt, die englische Seite zeigt das deutsche Bild.`);
  for (const file of [de, en].filter(existsSync)) {
    const { width, height } = await sharp(file).metadata();
    if (width < MIN_SHOT_WIDTH)
      errors.push(`${file}: ${width} px breit, mindestens ${MIN_SHOT_WIDTH} px.`);
    if (height <= width) errors.push(`${file}: muss Hochformat sein (${width} × ${height}).`);
  }
}

warnings.forEach((w) => console.warn(`Hinweis: ${w}`));
if (errors.length) {
  errors.forEach((e) => console.error(`Fehler: ${e}`));
  process.exit(1);
}
console.log(`Bilder in Ordnung (${files.length} Dateien, ${used.size} Screenshots je Sprache).`);
