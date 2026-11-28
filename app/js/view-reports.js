// Reports view: month-over-month comparison, category breakdown, written insights.

import { CURRENT_MONTH, PREVIOUS_MONTH, EXPENSE_CATEGORIES } from './data.js';
import { formatMoney, formatSignedMoney, formatPercent, formatMonth, escapeHtml } from './format.js';
import { loadState, monthIncome, monthSpent, spentByCategory, sixMonthTrend, transactionsInMonth } from './store.js';

function largestExpenseInsight() {
  loadState();
  const expenses = transactionsInMonth(CURRENT_MONTH).filter((t) => t.amount < 0);
  if (!expenses.length) return '<li><strong>Largest purchase:</strong> no spending recorded this month yet.</li>';
  const largest = expenses.reduce((a, b) => (b.amount < a.amount ? b : a));
  return '<li><strong>Largest purchase:</strong> the single biggest outgoing this month was &ldquo;'
    + escapeHtml(largest.desc) + '&rdquo; at ' + formatMoney(-largest.amount) + ' in ' + escapeHtml(largest.category) + '.</li>';
}

function changeCell(current, previous) {
  const diff = current - previous;
  if (diff === 0) return '<span class="muted">no change</span>';
  const arrow = diff > 0 ? '▲' : '▼';
  return '<span class="' + (diff > 0 ? 'amount-out' : 'amount-in') + '">' + arrow + ' ' + formatMoney(Math.abs(diff)) + '</span>';
}

export function renderReports(root) {
  const curIncome = monthIncome(CURRENT_MONTH);
  const prevIncome = monthIncome(PREVIOUS_MONTH);
  const curSpent = monthSpent(CURRENT_MONTH);
  const prevSpent = monthSpent(PREVIOUS_MONTH);
  const curByCat = spentByCategory(CURRENT_MONTH);
  const prevByCat = spentByCategory(PREVIOUS_MONTH);

  const compareRows = [
    ['Income', curIncome, prevIncome],
    ['Spending', curSpent, prevSpent],
    ['Kept (income − spending)', curIncome - curSpent, prevIncome - prevSpent],
  ].map(([label, cur, prev]) =>
    '<tr><td>' + label + '</td><td class="num">' + formatMoney(cur) + '</td><td class="num">' + formatMoney(prev) + '</td><td class="num">' + changeCell(cur, prev) + '</td></tr>'
  ).join('');

  const breakdownRows = EXPENSE_CATEGORIES.map((category) => {
    const amount = curByCat[category] || 0;
    return '<tr><td>' + escapeHtml(category) + '</td><td class="num">' + formatMoney(amount) + '</td>'
      + '<td class="num">' + formatPercent(curSpent > 0 ? amount / curSpent : 0) + '</td>'
      + '<td class="num">' + formatMoney(prevByCat[category] || 0) + '</td></tr>';
  }).join('');

  // Insights derived live from the data.
  const top = EXPENSE_CATEGORIES
    .map((c) => ({ c, amount: curByCat[c] || 0 }))
    .sort((a, b) => b.amount - a.amount)[0];
  const biggestChange = EXPENSE_CATEGORIES
    .map((c) => ({ c, diff: (curByCat[c] || 0) - (prevByCat[c] || 0) }))
    .sort((a, b) => Math.abs(b.diff) - Math.abs(a.diff))[0];
  const trend = sixMonthTrend();
  let streak = 0;
  for (let i = trend.length - 1; i >= 0; i--) {
    if (trend[i].income > trend[i].spent) streak++;
    else break;
  }
  const curRate = curIncome > 0 ? (curIncome - curSpent) / curIncome : 0;
  const prevRate = prevIncome > 0 ? (prevIncome - prevSpent) / prevIncome : 0;

  const insights =
    '<li><strong>Biggest category:</strong> ' + escapeHtml(top.c) + ' accounts for ' + formatMoney(top.amount)
    + ' of ' + formatMonth(CURRENT_MONTH) + ' spending (' + formatPercent(curSpent > 0 ? top.amount / curSpent : 0)
    + ' of the total). Rent is fixed, so groceries and dining are where small changes move this number most.</li>'
    + '<li><strong>Biggest change:</strong> ' + escapeHtml(biggestChange.c) + ' spending moved '
    + (biggestChange.diff >= 0 ? 'up' : 'down') + ' by ' + formatMoney(Math.abs(biggestChange.diff))
    + ' versus ' + formatMonth(PREVIOUS_MONTH) + ' (' + formatMoney(prevByCat[biggestChange.c] || 0) + ' → ' + formatMoney(curByCat[biggestChange.c] || 0) + ').</li>'
    + '<li><strong>Savings streak:</strong> the household has kept more than it spent for ' + streak
    + ' month' + (streak === 1 ? '' : 's') + ' in a row. The savings rate is ' + formatPercent(curRate)
    + ' this month versus ' + formatPercent(prevRate) + ' last month, a change of '
    + formatSignedMoney(Math.round((curRate - prevRate) * 100)) + ' percentage points.</li>'
    + largestExpenseInsight();

  root.innerHTML =
    '<section class="page-head"><h1>Reports</h1><p class="muted">' + formatMonth(CURRENT_MONTH) + ' compared with ' + formatMonth(PREVIOUS_MONTH) + '</p></section>'
    + '<article class="card"><h2>Month vs month</h2><div class="table-wrap"><table><thead><tr><th></th><th class="num">' + formatMonth(CURRENT_MONTH) + '</th><th class="num">' + formatMonth(PREVIOUS_MONTH) + '</th><th class="num">Change</th></tr></thead><tbody>' + compareRows + '</tbody></table></div></article>'
    + '<article class="card"><h2>Category breakdown</h2><div class="table-wrap"><table><thead><tr><th>Category</th><th class="num">This month</th><th class="num">Share</th><th class="num">Last month</th></tr></thead><tbody>' + breakdownRows
    + '<tr class="total-row"><td>Total spending</td><td class="num">' + formatMoney(curSpent) + '</td><td class="num">100%</td><td class="num">' + formatMoney(prevSpent) + '</td></tr></tbody></table></div></article>'
    + '<article class="card"><h2>Insights</h2><ul class="insights">' + insights + '</ul></article>';
}
