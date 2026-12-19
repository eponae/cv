import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { escape, files, load } from '../src/site.mjs';

const bin = fileURLToPath(new URL('../bin/cv.mjs', import.meta.url));
const { site, cv } = load();

// Même structure dans les deux langues : aucune traduction oubliée.
const shape = (v) => (Array.isArray(v) ? v.map(shape)
  : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, shape(x)]))
  : typeof v);

test('le français et l’anglais ont la même structure', () => {
  assert.deepEqual(shape(cv.fr), shape(cv.en));
});

test('chaque page contient toutes les expériences', () => {
  const out = files();
  for (const [path, data] of [['index.html', cv.fr], ['en/index.html', cv.en]]) {
    for (const job of data.experience) {
      for (const topic of job.topics) {
        for (const point of topic.points) assert.ok(out.get(path).includes(escape(point)), point);
      }
    }
  }
});

test('un brouillon n’est pas indexé', () => {
  assert.equal(files().get('index.html').includes('noindex'), site.draft);
});

test('--text et --json affichent le CV', () => {
  const text = spawnSync(process.execPath, [bin, '--text', '--en'], { encoding: 'utf8' });
  assert.match(text.stdout, /^# Alice Rimassa/);
  const data = JSON.parse(spawnSync(process.execPath, [bin, '--json'], { encoding: 'utf8' }).stdout);
  assert.equal(data.lang, 'fr');
});

test('le serveur local répond', async () => {
  const child = spawn(process.execPath, [bin, '--no-open']);
  try {
    const [chunk] = await once(child.stdout, 'data');
    const url = String(chunk).match(/http:\S+/)[0];
    for (const path of ['', 'en/', 'assets/styles.css', 'assets/literata.woff2', 'cv.en.md']) {
      assert.equal((await fetch(url + path)).status, 200, path);
    }
    assert.equal((await fetch(`${url}../package.json`)).status, 404);
  } finally {
    child.kill();
  }
});
