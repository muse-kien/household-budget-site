// Build test: `node main.ts` into a scratch directory must produce exactly
// the competition hand-in — app/, screenshots/, dossier.json — with no
// development files (tests/, .github/) leaking into the output.

import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, readdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

test('node main.ts builds a clean output with a valid dossier', () => {
  const out = mkdtempSync(join(tmpdir(), 'homeledger-build-'));
  execFileSync(process.execPath, ['main.ts'], {
    cwd: root,
    env: { ...process.env, MAKEFUN_OUTPUT_DIR: out },
    stdio: 'pipe',
  });

  assert.deepEqual(readdirSync(out).sort(), ['app', 'dossier.json', 'screenshots']);
  assert.ok(existsSync(join(out, 'app', 'index.html')));
  assert.ok(existsSync(join(out, 'app', 'js', 'view-transactions.js')));
  assert.ok(!existsSync(join(out, 'tests')), 'tests/ must not be copied into the output');
  assert.ok(!existsSync(join(out, '.github')), '.github/ must not be copied into the output');

  const dossier = JSON.parse(readFileSync(join(out, 'dossier.json'), 'utf8'));
  assert.equal(typeof dossier, 'object');
  assert.ok(dossier.schema, 'dossier carries a schema marker');
  assert.ok(Array.isArray(dossier.images), 'dossier lists the screenshots');
});
