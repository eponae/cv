import assert from 'node:assert/strict';
import { spawn, spawnSync } from 'node:child_process';
import { once } from 'node:events';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { escape, files, html, load } from '../src/site.mjs';

const bin = fileURLToPath(new URL('../bin/cv.mjs', import.meta.url));
const { site, cv } = load();

// Same structure in both languages: no missing translation.
const shape = (v) => (Array.isArray(v) ? v.map(shape)
  : v && typeof v === 'object' ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, shape(x)]))
  : typeof v);

test('French and English have the same structure', () => {
  assert.deepEqual(shape(cv.fr), shape(cv.en));
});

test('each page contains every experience', () => {
  const out = files();
  for (const [path, data] of [['index.html', cv.fr], ['en/index.html', cv.en]]) {
    for (const job of data.experience) {
      for (const topic of job.topics) {
        for (const point of topic.points) assert.ok(out.get(path).includes(escape(point)), point);
      }
    }
  }
});

test('a draft is not indexed', () => {
  assert.equal(files().get('index.html').includes('noindex'), site.draft);
});

test('--text and --json print the CV', () => {
  const text = spawnSync(process.execPath, [bin, '--text', '--en'], { encoding: 'utf8' });
  assert.match(text.stdout, /^# Alice Rimassa/);
  const data = JSON.parse(spawnSync(process.execPath, [bin, '--json'], { encoding: 'utf8' }).stdout);
  assert.equal(data.lang, 'fr');
});

test('the local server responds', async () => {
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

test('the print version opens every sub-section', () => {
  const page = html(cv.en, site, { print: true });
  assert.equal(page.match(/<details>/g), null);
});
