// Dashboard view: month summary, charts, budget progress, recent activity, bills due.

import { CURRENT_MONTH, CATEGORY_COLORS } from './data.js';
import { formatMoney, formatSignedMoney, formatPercent, formatMonth, formatDate, escapeHtml } from './format.js';
import { loadState, monthIncome, monthSpent, spentByCategory, sixMonthTrend, recentTransactions } from './store.js';
import { donutChart, trendChart } from './charts.js';

export function progressBar(ratio, over) {
  // Callers divide by a budget limit or a goal target; a zero or missing
  // denominator is guarded there, and a non-finite ratio is clamped to an
  // empty bar here so "NaN%" can never reach the page.
  const pct = Math.min(100, Math.max(0, (Number.isFinite(ratio) ? ratio : 0) * 100));
  return '<div class="progress' + (over ? ' progress-over' : '') + '"><div class="progress-fill" style="width:' + pct.toFixed(1) + '%"></div></div>';
}

export function renderDashboard(root) {
  const state = loadState();
  const income = monthIncome(CURRENT_MONTH);
  const spent = monthSpent(CURRENT_MONTH);
  const remaining = income - spent;
  const savingsRate = income > 0 ? remaining / income : 0;
  const byCat = spentByCategory(CURRENT_MONTH);
  const entries = Object.entries(byCat)
    .map(([category, amount]) => ({ category, amount }))
    .sort((a, b) => b.amount - a.amount);

  const legend = entries.map((e) =>
    '<li><span class="swatch" style="background:' + (CATEGORY_COLORS[e.category] || '#888') + '"></span>'
    + escapeHtml(e.category) + '<strong>' + formatMoney(e.amount) + '</strong>'
    + '<span class="muted">' + formatPercent(spent > 0 ? e.amount / spent : 0) + '</span></li>'
  ).join('');

  const budgetRows = entries.map((e) => {
    const limit = state.budgets[e.category] || 0;
    const ratio = limit > 0 ? e.amount / limit : 0;
    const over = e.amount > limit && limit > 0;
    return '<div class="budget-mini"><div class="budget-mini-head"><span>' + escapeHtml(e.category) + '</span>'
      + '<span class="muted">' + formatMoney(e.amount) + ' of ' + formatMoney(limit) + '</span></div>'
      + progressBar(ratio, over) + '</div>';
  }).join('');

  const recent = recentTransactions(6).map((t) =>
    '<li><div><strong>' + escapeHtml(t.desc) + '</strong><span class="muted block">' + escapeHtml(formatDate(t.date)) + ' · ' + escapeHtml(t.category) + '</span></div>'
    + '<span class="' + (t.amount >= 0 ? 'amount-in' : 'amount-out') + '">' + formatSignedMoney(t.amount) + '</span></li>'
  ).join('');

  const upcoming = [...state.bills]
    .sort((a, b) => a.dueDay - b.dueDay)
    .map((b) => {
      const paid = !!b.paidMonths[CURRENT_MONTH];
      return '<li><div><strong>' + escapeHtml(b.name) + '</strong><span class="muted block">Due day ' + b.dueDay + ' · ' + escapeHtml(b.category) + '</span></div>'
        + '<span>' + formatMoney(b.amount) + '</span>'
        + '<span class="badge ' + (paid ? 'badge-paid' : 'badge-due') + '">' + (paid ? 'Paid' : 'Unpaid') + '</span></li>';
    }).join('');

  root.innerHTML =
    '<section class="page-head"><h1>Dashboard</h1><p class="muted">The Parker household · ' + formatMonth(CURRENT_MONTH) + '</p></section>'
    + '<section class="cards">'
    + '<article class="card stat"><span class="stat-label">Income</span><strong class="stat-value">' + formatMoney(income) + '</strong><span class="muted">this month</span></article>'
    + '<article class="card stat"><span class="stat-label">Spent</span><strong class="stat-value">' + formatMoney(spent) + '</strong><span class="muted">this month</span></article>'
    + '<article class="card stat"><span class="stat-label">Remaining</span><strong class="stat-value">' + formatMoney(remaining) + '</strong><span class="muted">income minus spending</span></article>'
    + '<article class="card stat"><span class="stat-label">Savings rate</span><strong class="stat-value">' + formatPercent(savingsRate) + '</strong><span class="muted">of income kept</span></article>'
    + '</section>'
    + '<section class="grid-2">'
    + '<article class="card"><h2>Spending by category</h2><div class="donut-wrap">' + donutChart(entries, spent) + '<ul class="legend">' + legend + '</ul></div></article>'
    + '<article class="card"><h2>Budget progress</h2>' + budgetRows + '<p class="muted small">Full limits and editing live on the <a href="#/budgets">Budgets page</a>.</p></article>'
    + '</section>'
    + '<article class="card"><h2>Last six months</h2>' + trendChart(sixMonthTrend())
    + '<p class="legend-inline"><span class="swatch" style="background:#2e7d4f"></span> Income <span class="swatch" style="background:#d99a26"></span> Spent</p></article>'
    + '<section class="grid-2">'
    + '<article class="card"><h2>Recent transactions</h2><ul class="rows">' + recent + '</ul><p><a href="#/transactions">See all transactions</a></p></article>'
    + '<article class="card"><h2>Upcoming bills</h2><ul class="rows">' + upcoming + '</ul><p><a href="#/bills">Manage bills</a></p></article>'
    + '</section>';
}
