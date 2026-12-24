// @vitest-environment node
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, expect, test } from 'vitest';

let clone = '';
afterEach(() => fs.rmSync(clone, { recursive: true, force: true }));

// `new URL(…).pathname` would percent-encode the space and the umlaut
test('generates the routes in a folder with a space and an umlaut in its name', () => {
  clone = fs.mkdtempSync(path.join(os.tmpdir(), 'mui für zuhause '));
  fs.mkdirSync(path.join(clone, 'scripts'));
  fs.copyFileSync('scripts/generate-routes.mjs', path.join(clone, 'scripts/generate-routes.mjs'));
  fs.cpSync('src/routes', path.join(clone, 'src/routes'), { recursive: true });
  fs.symlinkSync(path.resolve('node_modules'), path.join(clone, 'node_modules'));

  execFileSync('bun', ['scripts/generate-routes.mjs'], { cwd: clone, stdio: 'pipe' });

  expect(fs.existsSync(path.join(clone, 'src/routeTree.gen.ts'))).toBe(true);
}, 30_000);
