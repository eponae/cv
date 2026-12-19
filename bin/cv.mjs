#!/usr/bin/env node
import { spawn } from 'node:child_process';
import { createServer } from 'node:http';
import { files, load, markdown } from '../src/site.mjs';

const args = new Set(process.argv.slice(2));
const known = new Set(['--fr', '--en', '--text', '--json', '--no-open', '--help']);
const unknown = [...args].filter((a) => !known.has(a));
const lang = args.has('--en') ? 'en' : 'fr';

const help = `Alice Rimassa, CV

  cv-alice-rimassa            ouvre le CV dans le navigateur / opens the CV in the browser
    --en                      version anglaise / English version
    --text                    affiche le CV en Markdown / prints the CV as Markdown
    --json                    affiche les données / prints the data
    --no-open                 n'ouvre pas le navigateur / does not open the browser
`;

const TYPES = { html: 'text/html', css: 'text/css', js: 'text/javascript', svg: 'image/svg+xml', md: 'text/markdown', txt: 'text/plain' };

function serve() {
  const site = files();
  const server = createServer((req, res) => {
    let path = req.url.split(/[?#]/)[0].slice(1);
    if (path === '' || path.endsWith('/')) path += 'index.html';
    const body = path === '_headers' ? undefined : site.get(path);
    if (body === undefined) {
      res.writeHead(404, { 'content-type': 'text/plain; charset=utf-8' }).end('404');
      return;
    }
    const type = TYPES[path.split('.').pop()];
    res.writeHead(200, { 'content-type': type ? `${type}; charset=utf-8` : 'font/woff2' }).end(body);
  });
  // Uniquement accessible depuis cet ordinateur.
  server.listen(0, '127.0.0.1', () => {
    const url = `http://127.0.0.1:${server.address().port}/${lang === 'en' ? 'en/' : ''}`;
    console.log(`CV : ${url}\nCtrl+C pour arrêter / to stop`);
    if (!args.has('--no-open')) open(url);
  });
}

function open(url) {
  const [command, ...rest] = { darwin: ['open'], win32: ['cmd', '/c', 'start', ''] }[process.platform] ?? ['xdg-open'];
  // Sans navigateur, l'adresse affichée suffit.
  spawn(command, [...rest, url], { stdio: 'ignore', detached: true }).on('error', () => {}).unref();
}

if (unknown.length) {
  console.error(`Option inconnue / unknown option: ${unknown.join(' ')}\n\n${help}`);
  process.exitCode = 1;
} else if (args.has('--help')) {
  console.log(help);
} else if (args.has('--text') || args.has('--json')) {
  const { site, cv } = load();
  process.stdout.write(args.has('--json') ? `${JSON.stringify({ ...cv[lang], contact: site }, null, 2)}\n` : markdown(cv[lang], site));
} else {
  serve();
}
