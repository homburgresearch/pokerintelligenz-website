import { hexToRgb, palette, web } from '../../scripts/lib/tokens.js';
// Baut die 13 × 13 Matrix der Starthände aus equity.json.
// Farben und Kontrast werden beim Bauen berechnet, damit die Seite ohne JavaScript vollständig ist.
import { readFileSync } from 'node:fs';

const equity = JSON.parse(readFileSync(new URL('./equity.json', import.meta.url)));
const RANKS = 'AKQJT98765432';
// Farbverlauf der Matrix aus den Designwerten (design/web.json → matrixVerlauf)
const RAMP = web.matrixVerlauf.farben.map((name) => hexToRgb(palette[name]));
const MIN = 30;
const SPAN = 56;

// Relative Leuchtdichte nach WCAG
function luminance(rgb) {
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// Weiß oder Schwarz, je nachdem was auf der Zellfarbe stärker kontrastiert
const WHITE = luminance([255, 255, 255]);

// Im mittleren Blau erreicht keine der beiden Schriftfarben 4,5:1.
// Dort wird der Hintergrund minimal abgedunkelt bis Weiß lesbar ist.
function readable(rgb) {
  let bg = rgb;
  for (;;) {
    const l = luminance(bg);
    const onWhite = (WHITE + 0.05) / (l + 0.05);
    const onBlack = (l + 0.05) / 0.05;
    if (onBlack >= 4.6) return { bg, color: '#000000' };
    if (onWhite >= 4.6) return { bg, color: '#FFFFFF' };
    bg = bg.map((v) => Math.round(v * 0.97));
  }
}

function ramp(t) {
  const x = Math.max(0, Math.min(1, t)) * (RAMP.length - 1);
  const i = Math.min(RAMP.length - 2, Math.floor(x));
  const f = x - i;
  return RAMP[i].map((v, k) => Math.round(v + (RAMP[i + 1][k] - v) * f));
}

const cells = [];
for (let r = 0; r < 13; r += 1) {
  for (let c = 0; c < 13; c += 1) {
    let name;
    if (r === c) name = RANKS[r] + RANKS[c];
    else if (c > r) name = `${RANKS[r]}${RANKS[c]}s`;
    else name = `${RANKS[c]}${RANKS[r]}o`;
    const value = equity[name];
    const t = (value - MIN) / SPAN;
    const { bg: rgb, color } = readable(ramp(t));
    cells.push({
      name,
      value,
      background: `rgb(${rgb.join(',')})`,
      color,
      delay: (r + c) * 28,
    });
  }
}

export default { cells, equity };
