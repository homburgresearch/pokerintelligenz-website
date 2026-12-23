// Fügt die Designwerte (design/app/ und design/web.json) und alle Dateien aus parts/
// in der Reihenfolge ihrer Nummern zu einer site.css zusammen.
// Neue Bereiche: Datei mit passender Nummer in parts/ anlegen, fertig.
import { readdirSync, readFileSync } from 'node:fs';
import { rootCss } from '../../../scripts/lib/tokens.js';

const dir = new URL('./parts/', import.meta.url);

export const data = { permalink: '/assets/css/site.css', eleventyExcludeFromCollections: true };

export function render() {
  const parts = readdirSync(dir)
    .filter((f) => f.endsWith('.css'))
    .sort()
    .map((f) => `/* ${f} */\n${readFileSync(new URL(f, dir), 'utf8')}`);
  // Kommentare sind für uns, nicht für den Browser
  return [rootCss(), ...parts]
    .join('\n')
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/\n\s*\n/g, '\n');
}
