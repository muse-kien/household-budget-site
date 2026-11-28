// HTTP tests for serve.ts: status codes, traversal refusal, MIME + nosniff.
// Requests are made with node:http and raw paths on purpose — a WHATWG URL
// client would normalise '/../' away before the server ever saw it.

import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { request } from 'node:http';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const PORT = 8900 + Math.floor(Math.random() * 500);

let server;

test.before(async () => {
  server = spawn(process.execPath, ['serve.ts', '--port', String(PORT)], {
    cwd: root,
    stdio: ['ignore', 'pipe', 'pipe'],
  });
  await new Promise((resolvePromise, reject) => {
    const timer = setTimeout(() => reject(new Error('serve.ts did not start in time')), 10000);
    server.stdout.on('data', (chunk) => {
      if (String(chunk).includes('is on http://')) {
        clearTimeout(timer);
        resolvePromise();
      }
    });
    server.once('exit', () => {
      clearTimeout(timer);
      reject(new Error('serve.ts exited before it started listening'));
    });
  });
});

test.after(() => {
  server.kill();
});

function get(path) {
  return new Promise((resolvePromise, reject) => {
    const req = request({ host: '127.0.0.1', port: PORT, path, method: 'GET' }, (res) => {
      let body = '';
      res.setEncoding('utf8');
      res.on('data', (chunk) => { body += chunk; });
      res.on('end', () => resolvePromise({ status: res.statusCode, headers: res.headers, body }));
    });
    req.on('error', reject);
    req.end();
  });
}

test('GET / serves the app with an HTML type and nosniff', async () => {
  const res = await get('/');
  assert.equal(res.status, 200);
  assert.match(res.headers['content-type'], /^text\/html/);
  assert.equal(res.headers['x-content-type-options'], 'nosniff');
  assert.match(res.body, /HomeLedger/);
});

test('GET a module script serves a JavaScript type', async () => {
  const res = await get('/main.js');
  assert.equal(res.status, 200);
  assert.match(res.headers['content-type'], /javascript/);
  assert.equal(res.headers['x-content-type-options'], 'nosniff');
});

test('a malformed percent-encoded URL is a 400', async () => {
  const res = await get('/%E0%A4%A');
  assert.equal(res.status, 400);
});

test('a plain path traversal is a 403', async () => {
  const res = await get('/../README.md');
  assert.equal(res.status, 403);
});

test('an encoded path traversal is a 403', async () => {
  const res = await get('/%2e%2e/README.md');
  assert.equal(res.status, 403);
});

test('a missing file is a 404', async () => {
  const res = await get('/no-such-file.txt');
  assert.equal(res.status, 404);
  assert.equal(res.headers['x-content-type-options'], 'nosniff');
});
