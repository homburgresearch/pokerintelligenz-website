// Kleiner Server für Tests: liefert _site so aus wie GitHub Pages, auch /hilfe aus hilfe.html.
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import path from 'node:path';

const ROOT = path.resolve('_site');
const PREFIX = process.env.PATH_PREFIX ?? '/';
const PORT = Number(process.env.PORT ?? 8080);
const TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.webp': 'image/webp',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
};

const isFile = (file) =>
  stat(file).then(
    (s) => s.isFile(),
    () => false,
  );

async function resolveFile(urlPath) {
  if (!urlPath.startsWith(PREFIX)) return null;
  let file = path.join(ROOT, decodeURIComponent(urlPath.slice(PREFIX.length)));
  if (file !== ROOT && !file.startsWith(ROOT + path.sep)) return null;
  try {
    const page = `${file}.html`;
    if (!path.extname(file) && (await isFile(page))) return page;
    if ((await stat(file)).isDirectory()) file = path.join(file, 'index.html');
    await stat(file);
    return file;
  } catch {
    return null;
  }
}

createServer(async (req, res) => {
  const { pathname } = new URL(req.url, 'http://localhost');
  const file = await resolveFile(pathname);
  if (!file) {
    res.writeHead(404, { 'content-type': TYPES['.html'] });
    res.end(await readFile(path.join(ROOT, '404.html')).catch(() => 'Not found'));
    return;
  }
  res.writeHead(200, { 'content-type': TYPES[path.extname(file)] ?? 'application/octet-stream' });
  res.end(await readFile(file));
}).listen(PORT, () => console.log(`http://localhost:${PORT}${PREFIX}`));
