// Prints the CV to pdf/ in both languages, with a locally installed Chrome or Chromium.
// No dependency: the site is served from memory and Chrome runs headless with a throwaway profile.
import { execFile } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, rmSync } from 'node:fs';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { LANGS, files, html, load } from '../src/site.mjs';

const CANDIDATES = [
  process.env.CHROME_PATH,
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/usr/bin/chromium-browser',
];
const chrome = CANDIDATES.find((path) => path && existsSync(path));
if (!chrome) {
  console.error('Chrome or Chromium not found. Set CHROME_PATH to its executable.');
  process.exit(1);
}

const TYPES = { html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript', svg: 'image/svg+xml', woff2: 'font/woff2' };
const { site, cv } = load();
const pages = files();
pages.set('index.html', html(cv.fr, site, { print: true }));
pages.set('en/index.html', html(cv.en, site, { print: true }));

const server = createServer((req, res) => {
  let path = req.url.split(/[?#]/)[0].slice(1);
  if (path === '' || path.endsWith('/')) path += 'index.html';
  const body = pages.get(path);
  if (body === undefined) return res.writeHead(404).end();
  res.writeHead(200, { 'content-type': TYPES[path.split('.').pop()] ?? 'application/octet-stream' }).end(body);
});
await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
const origin = `http://127.0.0.1:${server.address().port}/`;

const out = fileURLToPath(new URL('../pdf/', import.meta.url));
mkdirSync(out, { recursive: true });
const profile = mkdtempSync(join(tmpdir(), 'cv-pdf-'));
try {
  for (const lang of LANGS) {
    const target = join(out, `alice-rimassa-cv-${lang}.pdf`);
    await promisify(execFile)(chrome, [
      '--headless', '--disable-gpu', '--no-first-run', '--no-default-browser-check',
      `--user-data-dir=${profile}`, '--no-pdf-header-footer', `--print-to-pdf=${target}`,
      `${origin}${lang === 'en' ? 'en/' : ''}`,
    ]);
    console.log(`Wrote pdf/alice-rimassa-cv-${lang}.pdf`);
  }
} finally {
  server.close();
  rmSync(profile, { recursive: true, force: true });
}
