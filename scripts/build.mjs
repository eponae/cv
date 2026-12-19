import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { files } from '../src/site.mjs';

const dist = fileURLToPath(new URL('../dist/', import.meta.url));
const output = files();
rmSync(dist, { recursive: true, force: true });
for (const [path, body] of output) {
  const target = join(dist, path);
  mkdirSync(dirname(target), { recursive: true });
  writeFileSync(target, body);
}
console.log(`${output.size} fichiers écrits dans dist/`);
