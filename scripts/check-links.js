// Prüft alle internen Links, Bilder, Skripte und Anker in _site.
// Externe Adressen (https://…) werden bewusst nicht abgerufen.
import { readdir, readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve('_site');
const PREFIX = (process.env.PATH_PREFIX || '/').replace(/\/?$/, '/');

async function htmlFiles(dir) {
  const out = [];
  for (const entry of await readdir(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) out.push(...(await htmlFiles(full)));
    else if (entry.name.endsWith('.html')) out.push(full);
  }
  return out;
}

async function exists(file) {
  try {
    return (await stat(file)).isFile();
  } catch {
    return false;
  }
}

function ids(html) {
  return new Set([...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
}

const files = await htmlFiles(ROOT);
const cache = new Map();
const errors = [];
let count = 0;

async function load(file) {
  if (!cache.has(file)) cache.set(file, await readFile(file, 'utf8'));
  return cache.get(file);
}

// Datenschutz: nichts von fremden Servern nachladen (keine Schriften, Skripte, Tracker, Bilder).
// Normale Links zu anderen Seiten (<a href>) sind erlaubt.
const EXTERNAL_LOAD =
  /<(script|img|source|iframe|link(?![^>]*rel="(?:canonical|alternate)"))\b[^>]*\s(?:src|srcset|href)="https?:\/\//g;

for (const file of files) {
  const html = await load(file);
  const pageUrl = '/' + path.relative(ROOT, file).split(path.sep).join('/');
  for (const m of html.matchAll(EXTERNAL_LOAD)) {
    errors.push(`${pageUrl}: <${m[1]}> lädt von einem fremden Server`);
  }
  const refs = [...html.matchAll(/\s(?:href|src|srcset)="([^"]+)"/g)].flatMap((m) =>
    m[1].split(',').map((part) => part.trim().split(/\s+/)[0]),
  );

  for (const ref of refs) {
    if (/^(https?:|mailto:|tel:|data:)/.test(ref)) continue;
    count++;
    const [withQuery, hash] = ref.split('#');
    const rawPath = withQuery.split('?')[0];
    let target = file;

    if (rawPath) {
      if (!rawPath.startsWith(PREFIX)) {
        errors.push(`${pageUrl}: ${ref} (ohne Pfad-Präfix ${PREFIX})`);
        continue;
      }
      let rel = rawPath.slice(PREFIX.length);
      if (rel === '' || rel.endsWith('/')) rel += 'index.html';
      target = path.join(ROOT, rel);
      // Adressen ohne Endung wie /hilfe liefert GitHub Pages aus hilfe.html
      if (!path.extname(rel)) target += '.html';
      if (!(await exists(target))) {
        errors.push(`${pageUrl}: ${ref} (Datei fehlt)`);
        continue;
      }
    }

    if (hash && target.endsWith('.html') && !ids(await load(target)).has(hash)) {
      errors.push(`${pageUrl}: ${ref} (Anker #${hash} fehlt)`);
    }
  }
}

if (errors.length) {
  console.error(errors.join('\n'));
  console.error(`\n${errors.length} defekte Verweise.`);
  process.exit(1);
}
console.log(
  `Links OK: ${count} interne Verweise in ${files.length} Seiten, nichts von fremden Servern.`,
);
