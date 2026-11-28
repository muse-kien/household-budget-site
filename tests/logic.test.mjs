// Logic tests: formatting helpers, the store's derived figures, and the
// transactions view's render-path separation. Run with `node --test`.

import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));

// store.js reads localStorage; give it an in-memory stand-in before importing.
const memory = new Map();
globalThis.localStorage = {
  getItem: (k) => (memory.has(k) ? memory.get(k) : null),
  setItem: (k, v) => memory.set(k, String(v)),
  removeItem: (k) => memory.delete(k),
};

const { escapeHtml, formatMoney, formatSignedMoney, formatPercent, formatDate, todayLocal } =
  await import('../app/js/format.js');
const store = await import('../app/js/store.js');
const { progressBar } = await import('../app/js/view-dashboard.js');

test('escapeHtml neutralises markup, quotes and ampersands', () => {
  assert.equal(escapeHtml('<script>alert("x")</script>'), '&lt;script&gt;alert(&quot;x&quot;)&lt;/script&gt;');
  assert.ok(!escapeHtml('<script>').includes('<script>'));
  assert.equal(escapeHtml('Fish & Chips'), 'Fish &amp; Chips');
  assert.equal(escapeHtml('&lt;already&gt;'), '&amp;lt;already&amp;gt;');
  assert.equal(escapeHtml(42), '42');
  assert.equal(escapeHtml(''), '');
});

test('money formatting handles zero and signs', () => {
  assert.equal(formatMoney(0), '$0.00');
  assert.equal(formatMoney(-5), '-$5.00');
  assert.equal(formatMoney(1234.5), '$1,234.50');
  assert.equal(formatSignedMoney(0), '$0.00');
  assert.equal(formatSignedMoney(10), '+$10.00');
  assert.equal(formatSignedMoney(-10), '-$10.00');
});

test('formatPercent never leaks NaN', () => {
  assert.equal(formatPercent(0), '0%');
  assert.equal(formatPercent(0.5), '50%');
  assert.equal(formatPercent(1), '100%');
  assert.equal(formatPercent(NaN), '0%');
  assert.equal(formatPercent(undefined), '0%');
  assert.equal(formatPercent(Infinity), '0%');
});

test('progressBar clamps and survives zero denominators downstream', () => {
  assert.ok(progressBar(0, false).includes('width:0.0%'));
  assert.ok(progressBar(0.25, false).includes('width:25.0%'));
  assert.ok(progressBar(1.5, true).includes('width:100.0%'));
  assert.ok(progressBar(-0.5, false).includes('width:0.0%'));
  const nanBar = progressBar(NaN, false);
  assert.ok(nanBar.includes('width:0.0%'));
  assert.ok(!nanBar.includes('NaN'));
});

test('formatDate renders ISO dates in long form', () => {
  assert.equal(formatDate('2026-11-14'), 'Nov 14, 2026');
  assert.equal(formatDate('2026-01-05'), 'Jan 5, 2026');
});

test('todayLocal is today, in local time, YYYY-MM-DD', () => {
  assert.match(todayLocal(), /^\d{4}-\d{2}-\d{2}$/);
  // en-CA formats as YYYY-MM-DD in local time: an independent cross-check.
  assert.equal(todayLocal(), new Date().toLocaleDateString('en-CA'));
});

test('store seeds the Parker household and derives monthly figures', () => {
  store.resetState();
  const state = store.loadState();
  assert.equal(state.transactions.length, 47);
  assert.equal(store.monthIncome('2026-11'), 4380);
  assert.ok(Math.abs(store.monthSpent('2026-11') - 2746.79) < 0.001);
  assert.ok(Math.abs(store.spentByCategory('2026-11').Groceries - 520.20) < 0.001);
  assert.equal(store.recentTransactions(6).length, 6);
  assert.equal(store.sixMonthTrend().length, 6);
});

test('empty months derive zeros, not NaN', () => {
  store.resetState();
  assert.deepEqual(store.transactionsInMonth('1999-01'), []);
  assert.equal(store.monthIncome('1999-01'), 0);
  assert.equal(store.monthSpent('1999-01'), 0);
  assert.deepEqual(store.spentByCategory('1999-01'), {});
});

test('add and delete a transaction round-trips through the totals', () => {
  store.resetState();
  const before = store.monthSpent('2026-11');
  const id = store.addTransaction({ date: '2026-11-28', desc: 'Test item', category: 'Groceries', amount: -10 });
  assert.ok(Math.abs(store.monthSpent('2026-11') - (before + 10)) < 0.001);
  store.deleteTransaction(id);
  assert.ok(Math.abs(store.monthSpent('2026-11') - before) < 0.001);
});

test('loadState falls back to the seed when storage is corrupt', async () => {
  memory.set('homeledger-v1', '{not json at all');
  const fresh = await import('../app/js/store.js?corrupt-json=1');
  assert.equal(fresh.loadState().transactions.length, 47);
});

test('loadState falls back to the seed when the stored shape is wrong', async () => {
  memory.set('homeledger-v1', JSON.stringify({ transactions: 'nope' }));
  const fresh = await import('../app/js/store.js?corrupt-shape=1');
  const state = fresh.loadState();
  assert.ok(Array.isArray(state.transactions));
  assert.equal(state.transactions.length, 47);
});

test('transactions view keeps the filter input out of the re-render path', () => {
  const source = readFileSync(join(here, '..', 'app', 'js', 'view-transactions.js'), 'utf8');
  // The results live in their own region, updated by updateResults().
  assert.ok(source.includes('<tbody id="tx-list-body">'), 'results region exists');
  assert.ok(source.includes("querySelector('#tx-list-body')"), 'update path targets the results region');
  // The input handler must not re-render the whole view or refocus the input:
  // that is what used to destroy the caret and Vietnamese IME composition.
  const inputHandler = source.slice(source.indexOf("addEventListener('input'"));
  assert.ok(inputHandler.includes('updateResults(root)'), 'input handler updates only the results');
  assert.ok(!inputHandler.includes('renderTransactions'), 'input handler never re-renders the frame');
  assert.ok(!source.includes('.focus('), 'nothing refocuses the filter input');
  // No hardcoded default date remains; the form stamps today at render time.
  assert.ok(!source.includes('value="2026-'), 'no hardcoded date default');
  assert.ok(source.includes('todayLocal()'), 'date default comes from todayLocal()');
});
