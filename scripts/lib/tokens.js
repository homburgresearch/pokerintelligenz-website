// Liest die Design-Liste src/_data/tokens.json und stellt sie Skripten und dem CSS-Build bereit.
import { readFileSync } from 'node:fs';

export const tokens = JSON.parse(
  readFileSync(new URL('../../src/_data/tokens.json', import.meta.url), 'utf8'),
);

export function hexToRgb(hex) {
  const h = hex.replace('#', '');
  const full = h.length === 3 ? [...h].map((c) => c + c).join('') : h;
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16));
}

// Alle erlaubten Hex-Werte in Kleinbuchstaben und sechsstellig
export const allowedHex = new Set(
  Object.values(tokens.colors).map(
    (hex) =>
      '#' +
      hexToRgb(hex)
        .map((v) => v.toString(16).padStart(2, '0'))
        .join(''),
  ),
);

export function normaliseHex(hex) {
  return (
    '#' +
    hexToRgb(hex.toLowerCase())
      .map((v) => v.toString(16).padStart(2, '0'))
      .join('')
  );
}

// Alle Namen, die als var(--name) verwendet werden dürfen
export const tokenNames = new Set([
  ...Object.keys(tokens.colors),
  ...Object.keys(tokens.transparent),
  ...Object.keys(tokens.aliases),
  ...Object.keys(tokens.radii).map((k) => `radius-${k}`),
]);

// :root-Block, der vor allen CSS-Teilen ausgegeben wird
export function rootCss() {
  const lines = ['/* Erzeugt aus src/_data/tokens.json. Nicht von Hand ändern. */', ':root {'];
  for (const [name, hex] of Object.entries(tokens.colors)) lines.push(`  --${name}: ${hex};`);
  for (const [name, [base, alpha]] of Object.entries(tokens.transparent)) {
    lines.push(`  --${name}: rgb(${hexToRgb(tokens.colors[base]).join(' ')} / ${alpha});`);
  }
  for (const [name, target] of Object.entries(tokens.aliases))
    lines.push(`  --${name}: var(--${target});`);
  for (const [name, value] of Object.entries(tokens.radii))
    lines.push(`  --radius-${name}: ${value};`);
  lines.push('}');
  return lines.join('\n');
}
