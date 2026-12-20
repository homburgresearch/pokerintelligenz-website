// Übernimmt Aufnahmen und das App-Icon aus der App in die Webseite.
//
// Aufnahmen:  rohbilder/de/1-rechner-hell.png  →  prüfen  →  auf Einheitsmaß bringen
//             →  Metadaten entfernen  →  src/images/screenshots/de/rechner-hell.png
// App-Icon:   rohbilder/icon/app-icon-1024.png →  prüfen  →  alle Größen in src/images/brand/
//
// Jedes übernommene Bild bekommt Datum, Originalname, Originalmaß und Prüfsumme in
// src/images/bilder.json. Das Rohbild wandert nach rohbilder/archiv/<datum>/.
//
// Aufruf:  npm run images:import            übernimmt alles aus rohbilder/
//          npm run images:check             prüft nur, schreibt nichts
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
import { web } from './lib/tokens.js';

const INBOX = 'rohbilder';
const IMAGES = 'src/images';
const MANIFEST = path.join(IMAGES, 'bilder.json');
const LANGS = ['de', 'en'];
const shots = web.screenshots;
const SOURCE_RATIO = shots.hochformat.breite / shots.hochformat.hoehe;

const checkOnly = process.argv.includes('--check');
const today = new Date().toISOString().slice(0, 10);
const manifest = existsSync(MANIFEST) ? JSON.parse(readFileSync(MANIFEST, 'utf8')) : {};

const sha256 = (buffer) => createHash('sha256').update(buffer).digest('hex');

// "1-Rechner_hell.PNG" → "rechner-hell"
function cleanName(file) {
  return path
    .basename(file)
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/[\s_]+/g, '-')
    .replace(/^\d+-/, '');
}

async function readMeta(file) {
  try {
    return await sharp(file).metadata();
  } catch {
    return null;
  }
}

// Ecken durchsichtig? Dann ist es die Fassung mit transparentem Hintergrund.
async function cornersTransparent(file) {
  const { data, info } = await sharp(file)
    .ensureAlpha()
    .raw()
    .toBuffer({ resolveWithObject: true });
  const at = (x, y) => data[(y * info.width + x) * 4 + 3];
  const { width: w, height: h } = info;
  return [at(0, 0), at(w - 1, 0), at(0, h - 1), at(w - 1, h - 1)].every((a) => a === 0);
}

async function checkScreenshot(file) {
  const problems = [];
  const name = cleanName(file);
  const variant = name.match(/-(hell|dunkel)$/)?.[1];
  const base = name.replace(/-(hell|dunkel)$/, '');
  if (!shots.namen.includes(base)) {
    problems.push(`Name „${path.basename(file)}“ unbekannt. Erlaubt: ${shots.namen.join(', ')}`);
  }
  if (!variant) problems.push('Name muss auf -hell oder -dunkel enden, z. B. rechner-hell.png');
  const meta = await readMeta(file);
  if (!meta) return { name, problems: [...problems, 'keine lesbare Bilddatei'] };
  if (meta.format !== 'png') problems.push(`Format ${meta.format}, erwartet PNG mit Transparenz`);
  const landscape = meta.width > meta.height;
  const ratio = landscape ? meta.height / meta.width : meta.width / meta.height;
  if (Math.abs(ratio - SOURCE_RATIO) > shots.toleranz) {
    problems.push(
      `Seitenverhältnis passt nicht zum iPhone-Rahmen (${meta.width} × ${meta.height}, erwartet ${shots.hochformat.breite} × ${shots.hochformat.hoehe})`,
    );
  }
  if (Math.min(meta.width, meta.height) < shots.hochformat.breite) {
    problems.push(
      `zu klein (${meta.width} × ${meta.height}), mindestens ${shots.hochformat.breite} px an der kurzen Seite`,
    );
  }
  if (meta.format === 'png' && (!meta.hasAlpha || !(await cornersTransparent(file)))) {
    problems.push('Hintergrund nicht transparent. Bitte die Fassung aus „transparent“ verwenden.');
  }
  return { name, landscape, size: `${meta.width}×${meta.height}`, problems };
}

async function checkIcon(file) {
  const problems = [];
  const meta = await readMeta(file);
  if (!meta) return { problems: ['keine lesbare Bilddatei'] };
  if (meta.width !== meta.height)
    problems.push(`nicht quadratisch (${meta.width} × ${meta.height})`);
  if (meta.width < web.icon.mindestgroesse) {
    problems.push(`zu klein, mindestens ${web.icon.mindestgroesse} px`);
  }
  return { size: `${meta.width}×${meta.height}`, problems };
}

function record(rel, buffer, source, size, mass) {
  manifest[rel] = {
    datum: today,
    original: path.basename(source),
    originalMass: size,
    mass,
    sha256: sha256(buffer),
  };
}

function archive(file, sub) {
  const dir = path.join(INBOX, 'archiv', today, sub);
  mkdirSync(dir, { recursive: true });
  renameSync(file, path.join(dir, path.basename(file)));
}

const list = (dir) =>
  existsSync(dir)
    ? readdirSync(dir)
        .filter((f) => !f.startsWith('.'))
        .map((f) => path.join(dir, f))
    : [];

let failed = 0;
let done = 0;
const fail = (file, problems) => {
  failed++;
  console.error(`✗ ${file}\n    ${problems.join('\n    ')}`);
};

// Aufnahmen
for (const lang of LANGS) {
  for (const file of list(path.join(INBOX, lang))) {
    const r = await checkScreenshot(file);
    if (r.problems.length) {
      fail(file, r.problems);
      continue;
    }
    if (checkOnly) {
      console.log(`✓ ${file} (${r.size}) wäre bereit als ${lang}/${r.name}.png`);
      continue;
    }
    const [w, h] = r.landscape
      ? [shots.ziel.hoehe, shots.ziel.breite]
      : [shots.ziel.breite, shots.ziel.hoehe];
    // sharp schreibt ohne .withMetadata() keine Metadaten: Ort, Gerät und Zeit fallen weg
    const out = await sharp(file)
      .resize(w, h, { fit: 'fill' })
      .png({ compressionLevel: 9, adaptiveFiltering: true })
      .toBuffer();
    const rel = `screenshots/${lang}/${r.name}.png`;
    mkdirSync(path.join(IMAGES, 'screenshots', lang), { recursive: true });
    writeFileSync(path.join(IMAGES, rel), out);
    record(rel, out, file, r.size, `${w}×${h}`);
    archive(file, lang);
    done++;
    console.log(`✓ ${rel} (${r.size} → ${w}×${h}, ${Math.round(out.length / 1024)} KB)`);
  }
}

// App-Icon
for (const file of list(path.join(INBOX, 'icon'))) {
  const r = await checkIcon(file);
  if (r.problems.length) {
    fail(file, r.problems);
    continue;
  }
  if (checkOnly) {
    console.log(`✓ ${file} (${r.size}) wäre bereit als App-Icon`);
    continue;
  }
  for (const [target, px] of Object.entries(web.icon.groessen)) {
    const out = await sharp(file).resize(px, px).png({ compressionLevel: 9 }).toBuffer();
    const rel = `brand/${target}`;
    writeFileSync(path.join(IMAGES, rel), out);
    record(rel, out, file, r.size, `${px}×${px}`);
  }
  archive(file, 'icon');
  done++;
  console.log(`✓ App-Icon in ${Object.keys(web.icon.groessen).length} Größen übernommen`);
}

if (!checkOnly && done) {
  const sorted = Object.fromEntries(
    Object.entries(manifest).sort(([a], [b]) => a.localeCompare(b)),
  );
  writeFileSync(MANIFEST, JSON.stringify(sorted, null, 2) + '\n');
}
if (!done && !failed) {
  console.log(`Nichts zu tun: ${INBOX}/de, ${INBOX}/en und ${INBOX}/icon sind leer.`);
}
if (failed) {
  console.error(`\n${failed} Bild(er) abgelehnt. Sie bleiben in ${INBOX}/ liegen.`);
  process.exit(1);
}
