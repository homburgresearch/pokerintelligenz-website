// Versionsnummern für CSS und JavaScript aus dem Inhalt der Dateien.
// Ändert sich eine Datei, ändert sich die Adresse, und Browser laden sie neu
// statt eine alte Fassung aus dem Zwischenspeicher zu zeigen.
import { createHash } from 'node:crypto';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { render } from '../assets/css/site.11ty.js';

function files(dir) {
  return readdirSync(dir)
    .sort()
    .flatMap((f) => (statSync(join(dir, f)).isDirectory() ? files(join(dir, f)) : [join(dir, f)]));
}
const hash = (text) => createHash('sha256').update(text).digest('hex').slice(0, 10);

export default function () {
  return {
    css: hash(render()),
    js: hash(
      files('src/assets/js')
        .map((f) => readFileSync(f, 'utf8'))
        .join('\n'),
    ),
  };
}
