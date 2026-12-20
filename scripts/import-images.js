// Übernimmt Rohbilder aus der App in die Webseite.
//
//   rohbilder/de/solver.png  →  prüfen  →  auf Einheitsmaß bringen  →  Ecken runden
//   →  Metadaten (Ort, Gerät) entfernen  →  src/images/screenshots/de/solver.png
//   →  Datum und Prüfsumme in src/images/screenshots/bilder.json eintragen
//   →  Rohbild nach rohbilder/archiv/<datum>/ verschieben
//
// Aufruf:  npm run images:import            importiert alles aus rohbilder/
//          npm run images:import -- --check  prüft nur, schreibt nichts
//          npm run images:import -- --placeholder   markiert die Bilder als Platzhalter
import { createHash } from 'node:crypto';
import {
  existsSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from 'node:fs';
import path from 'node:path';
import sharp from 'sharp';
import { tokens } from './lib/tokens.js';

const INBOX = 'rohbilder';
const TARGET = 'src/images/screenshots';
const MANIFEST = path.join(TARGET, 'bilder.json');
const LANGS = ['de', 'en'];
const RAW_TYPES = ['png', 'jpeg'];
const { width: W, height: H, cornerRadius: R, minWidth, aspectMin, aspectMax } = tokens.screenshot;

const checkOnly = process.argv.includes('--check');
const placeholder = process.argv.includes('--placeholder');
const today = new Date().toISOString().slice(0, 10);

// Erlaubte Namen: alle Bildschlüssel aus den Texten plus dark-mode
function knownNames() {
  const names = new Set(['dark-mode']);
  for (const l of LANGS) {
    const text = readFileSync(`src/_data/i18n/${l}.json`, 'utf8');
    for (const m of text.matchAll(/"image":\s*"([^"]+)"/g)) names.add(m[1]);
  }
  return names;
}

export function sha256(buffer) {
  return createHash('sha256').update(buffer).digest('hex');
}

function roundedMask() {
  return Buffer.from(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}"><rect width="${W}" height="${H}" rx="${R}" ry="${R}"/></svg>`,
  );
}

async function inspect(file, names) {
  const problems = [];
  const base = path.basename(file);
  const name = base
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/[\s_]+/g, '-');
  if (!names.has(name)) {
    problems.push(`Name „${base}“ ist unbekannt. Erlaubt: ${[...names].sort().join(', ')}`);
  }
  let meta;
  try {
    meta = await sharp(file).metadata();
  } catch {
    return { name, problems: [...problems, 'keine lesbare Bilddatei'] };
  }
  if (!RAW_TYPES.includes(meta.format))
    problems.push(`Format ${meta.format}, erlaubt sind PNG und JPG`);
  // Gedrehte Fotos (EXIF) richtig herum betrachten
  const turned = meta.orientation >= 5;
  const w = turned ? meta.height : meta.width;
  const h = turned ? meta.width : meta.height;
  const ratio = w / h;
  if (h <= w)
    problems.push(`Querformat (${w} × ${h}), erwartet wird ein iPhone-Screenshot im Hochformat`);
  else if (ratio < aspectMin || ratio > aspectMax) {
    problems.push(
      `Seitenverhältnis ${ratio.toFixed(3)} passt nicht zu einem aktuellen iPhone (${aspectMin}–${aspectMax}). iPhone SE oder iPad?`,
    );
  }
  if (w < minWidth && !placeholder) problems.push(`nur ${w} px breit, mindestens ${minWidth} px`);
  // Fast einfarbige Bilder sind meist ein Fehler beim Aufnehmen
  const stats = await sharp(file).stats();
  const spread = stats.channels.slice(0, 3).reduce((s, c) => s + c.stdev, 0) / 3;
  if (spread < 4) problems.push('Bild ist fast einfarbig, bitte Aufnahme prüfen');
  return { name, size: `${w}×${h}`, problems };
}

async function normalise(file) {
  return sharp(file)
    .rotate()
    .resize(W, H, { fit: 'cover', position: 'top' })
    .ensureAlpha()
    .composite([{ input: roundedMask(), blend: 'dest-in' }])
    .png({ compressionLevel: 9, adaptiveFiltering: true })
    .toBuffer();
}

const names = knownNames();
const manifest = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, 'utf8')) : {};
const jobs = LANGS.flatMap((lang) => {
  const dir = path.join(INBOX, lang);
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => !f.startsWith('.'))
    .map((f) => ({ lang, file: path.join(dir, f) }));
});

if (!jobs.length) {
  console.log(`Keine Rohbilder in ${INBOX}/de oder ${INBOX}/en.`);
  process.exit(0);
}

let failed = 0;
for (const job of jobs) {
  const result = await inspect(job.file, names);
  if (result.problems.length) {
    failed++;
    console.error(`✗ ${job.file}\n    ${result.problems.join('\n    ')}`);
    continue;
  }
  if (checkOnly) {
    console.log(`✓ ${job.file} (${result.size}) wäre bereit`);
    continue;
  }
  const out = await normalise(job.file);
  const rel = `${job.lang}/${result.name}.png`;
  writeFileSync(path.join(TARGET, rel), out);
  manifest[rel] = {
    datum: today,
    original: path.basename(job.file),
    originalMass: result.size,
    mass: `${W}×${H}`,
    sha256: sha256(out),
    ...(placeholder ? { platzhalter: true } : {}),
  };
  const archive = path.join(INBOX, 'archiv', today, job.lang);
  mkdirSync(archive, { recursive: true });
  renameSync(job.file, path.join(archive, path.basename(job.file)));
  console.log(
    `✓ ${rel} übernommen (${result.size} → ${W}×${H}, ${Math.round(out.length / 1024)} KB)`,
  );
}

if (!checkOnly) {
  const sorted = Object.fromEntries(
    Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)),
  );
  writeFileSync(MANIFEST, JSON.stringify(sorted, null, 2) + '\n');
}

// Beide Sprachen gleich alt?
for (const name of names) {
  const [de, en] = LANGS.map((l) => manifest[`${l}/${name}.png`]?.datum);
  if (de && en && de !== en)
    console.warn(`Hinweis: ${name} ist auf Deutsch vom ${de}, auf Englisch vom ${en}.`);
  if (de && !en) console.warn(`Hinweis: ${name} fehlt auf Englisch.`);
}

if (failed) {
  console.error(`\n${failed} Bild(er) abgelehnt. Sie bleiben in ${INBOX}/ liegen.`);
  process.exit(1);
}
