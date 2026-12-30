import { readFileSync, existsSync } from 'node:fs';
import path from 'node:path';
import Image from '@11ty/eleventy-img';
import { HtmlBasePlugin } from '@11ty/eleventy';
import { web } from './scripts/lib/tokens.js';

// Die Seite liegt direkt unter der Domain. Für einen Unterordner: PATH_PREFIX=/ordner/ setzen.
const PATH_PREFIX = process.env.PATH_PREFIX ?? '/';

const SCREENSHOT_DIR = 'src/images/screenshots';

// Dateinamen der Aufnahmen auf der fertigen Seite, je Sprache. Google liest sie mit.
const IMAGE_NAMES = {
  de: {
    rechner: 'poker-rechner',
    solver: 'poker-solver',
    'solver-details': 'poker-solver-details',
    trainer: 'poker-trainer',
    lernstand: 'poker-fortschritt',
    sessions: 'poker-session',
    lerntisch: 'poker-lerntisch',
    positionen: 'poker-lernkarte-positionen',
    eroeffnen: 'poker-lernkarte-eroeffnen',
    verteidigen: 'poker-lernkarte-verteidigen',
  },
  en: {
    rechner: 'poker-calculator',
    solver: 'poker-solver',
    'solver-details': 'poker-solver-details',
    trainer: 'poker-trainer',
    lernstand: 'poker-progress',
    sessions: 'poker-session',
    lerntisch: 'poker-practice-table',
    positionen: 'poker-study-card-positions',
    eroeffnen: 'poker-study-card-open',
    verteidigen: 'poker-study-card-defend',
  },
};
const VARIANT_NAMES = {
  de: { hell: 'hell', dunkel: 'dunkel' },
  en: { hell: 'light', dunkel: 'dark' },
};

export default function (eleventyConfig) {
  eleventyConfig.addPlugin(HtmlBasePlugin);

  // Dateien, die unverändert kopiert werden
  eleventyConfig.addPassthroughCopy({ 'src/assets/js': 'assets/js' });
  eleventyConfig.addPassthroughCopy({ 'src/images/brand': 'images/brand' });
  eleventyConfig.addPassthroughCopy({ 'src/images/social': 'images/social' });

  eleventyConfig.addWatchTarget('src/assets/css/');
  eleventyConfig.addWatchTarget('src/images/');

  // Aufnahme als <img> mit srcset in WebP, drei Breiten (die größte ist die Aufnahme selbst).
  // Ohne Angabe der Variante gilt die aus design/web.json (hell oder dunkel).
  // Gibt es das Bild in der Sprache der Seite nicht, wird das deutsche genommen.
  eleventyConfig.addAsyncShortcode(
    'screenshot',
    async function (key, alt, lang = 'de', className = '', eager = false, sizes = '') {
      const hasVariant = web.screenshots.varianten.some((v) => key.endsWith(`-${v}`));
      const name = hasVariant ? key : `${key}-${web.screenshots.variante}`;
      let file = path.join(SCREENSHOT_DIR, lang, `${name}.png`);
      if (!existsSync(file)) file = path.join(SCREENSHOT_DIR, 'de', `${name}.png`);
      if (!existsSync(file)) throw new Error(`Bild fehlt: ${file}`);
      const [, base, variant] = name.match(/^(.+)-(hell|dunkel)$/);
      if (!IMAGE_NAMES[lang][base]) throw new Error(`Dateiname für Google fehlt: ${lang}, ${base}`);
      const publicName = `${IMAGE_NAMES[lang][base]}-${VARIANT_NAMES[lang][variant]}-${lang}`;
      const meta = await Image(file, {
        widths: [400, 800, 'auto'],
        formats: ['webp'],
        outputDir: '_site/images/screenshots/',
        urlPath: '/images/screenshots/',
        // Der Hash im Namen ändert sich mit dem Bild, damit Browser kein altes Bild behalten.
        filenameFormat: (id, src, width, format) =>
          `${publicName}-${id.slice(0, 8)}-${width}.${format}`,
        sharpWebpOptions: { quality: 82 },
      });
      const attributes = {
        alt: alt || '',
        sizes: sizes || '(max-width: 600px) 72vw, 340px',
        loading: eager ? 'eager' : 'lazy',
        decoding: 'async',
      };
      // eager = "high": wichtigstes Bild oben, lädt vor allem anderen
      if (eager === 'high') attributes.fetchpriority = 'high';
      if (className) attributes.class = className;
      return Image.generateHTML(meta, attributes);
    },
  );

  // Inhaltsverzeichnis aus <h3 id="…">Titel</h3> eines Rechtstextes (Titel ohne weitere Tags)
  eleventyConfig.addFilter('toc', (html) =>
    [...String(html).matchAll(/<h3 id="([^"]+)"[^>]*>([\s\S]*?)<\/h3>/g)].map((m) => ({
      id: m[1],
      title: m[2].trim(),
    })),
  );

  // „E-Mail“ in den Überschriften eines Rechtstextes nie am Bindestrich trennen
  eleventyConfig.addFilter('keepWords', (html) =>
    String(html).replace(/<h3[\s\S]*?<\/h3>/g, (heading) =>
      heading.replaceAll('E-Mail', '<span class="keep">E-Mail</span>'),
    ),
  );

  // Adresse derselben Seite in einer anderen Sprache
  eleventyConfig.addFilter('pageUrl', (site, key, lang) => site.pages[key][lang]);

  // Datei aus src/_includes als Text einlesen (für Rechtstexte in HTML)
  eleventyConfig.addFilter('readInclude', (file) =>
    readFileSync(path.join('src/_includes', file), 'utf8'),
  );

  eleventyConfig.addFilter('json', (value) => JSON.stringify(value));

  return {
    pathPrefix: PATH_PREFIX,
    dir: { input: 'src', output: '_site', includes: '_includes', data: '_data' },
    templateFormats: ['njk', '11ty.js'],
    htmlTemplateEngine: 'njk',
  };
}
