// Erzeugt die Vorschaubilder für geteilte Links (src/images/social/og-de.jpg, og-en.jpg)
// aus den Texten, dem App-Icon und den Designwerten. Nach Änderungen an Titel oder Icon ausführen:
//   npm run images:social
import { readFileSync } from 'node:fs';
import { chromium } from 'playwright';
import sharp from 'sharp';
import { palette } from './lib/tokens.js';

const icon = readFileSync('src/images/brand/app-icon-512.png').toString('base64');
const font =
  "-apple-system, BlinkMacSystemFont, 'SF Pro Display', 'Helvetica Neue', Arial, sans-serif";
const escape = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');

const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 1200, height: 630 },
  deviceScaleFactor: 1,
});
for (const lang of ['de', 'en']) {
  const t = JSON.parse(readFileSync(`src/_data/i18n/${lang}.json`, 'utf8'));
  await page.setContent(`<!doctype html><html><body style="margin:0;width:1200px;height:630px;box-sizing:border-box;padding:0 90px;display:flex;flex-direction:column;justify-content:center;background:${palette.page};color:${palette.text};font-family:${font}">
<div style="display:flex;align-items:center;gap:18px;font-size:30px;font-weight:600"><img src="data:image/png;base64,${icon}" width="56" height="56" alt="">${escape(t.appName)}</div>
<div style="margin-top:40px;font-size:150px;line-height:.92;font-weight:800;letter-spacing:-.055em">${escape(t.home.h1a)}<br><span style="background:linear-gradient(90deg,${palette.indigo},${palette.blue});-webkit-background-clip:text;color:transparent">${escape(t.home.h1b)}</span></div>
<div style="margin-top:36px;font-size:28px;color:${palette['text-secondary']}">${escape(t.home.socialText)}</div>
</body></html>`);
  const png = await page.screenshot();
  await sharp(png).jpeg({ quality: 86, mozjpeg: true }).toFile(`src/images/social/og-${lang}.jpg`);
  console.log(`✓ src/images/social/og-${lang}.jpg`);
}
await browser.close();
