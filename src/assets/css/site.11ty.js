// Fügt alle Dateien aus parts/ in der Reihenfolge ihrer Nummern zu einer site.css zusammen.
// Neue Bereiche: Datei mit passender Nummer in parts/ anlegen, fertig.
import { readdirSync, readFileSync } from 'node:fs';

const dir = new URL('./parts/', import.meta.url);

export const data = { permalink: '/assets/css/site.css', eleventyExcludeFromCollections: true };

export function render() {
  return readdirSync(dir)
    .filter((f) => f.endsWith('.css'))
    .sort()
    .map((f) => `/* ${f} */\n${readFileSync(new URL(f, dir), 'utf8')}`)
    .join('\n');
}
