// Budgets view: per-category monthly limits with spent, remaining, and editing.

import { CURRENT_MONTH, EXPENSE_CATEGORIES } from './data.js';
import { formatMoney, formatPercent, formatMonth, escapeHtml } from './format.js';
import { loadState, spentByCategory, setBudget } from './store.js';
import { progressBar } from './view-dashboard.js';

export function renderBudgets(root) {
  const state = loadState();
  const byCat = spentByCategory(CURRENT_MONTH);

  const cards = EXPENSE_CATEGORIES.map((category) => {
    const limit = state.budgets[category] || 0;
    const spent = byCat[category] || 0;
    const remaining = limit - spent;
    const ratio = limit > 0 ? spent / limit : 0;
    const over = remaining < 0;
    return '<article class="card budget-card"><div class="budget-card-head"><h2>' + escapeHtml(category) + '</h2>'
      + '<span class="badge ' + (over ? 'badge-over' : 'badge-ok') + '">' + (over ? 'Over by ' + formatMoney(-remaining) : formatMoney(remaining) + ' left') + '</span></div>'
      + '<p class="budget-numbers"><strong>' + formatMoney(spent) + '</strong> spent of <strong>' + formatMoney(limit) + '</strong> (' + formatPercent(ratio) + ')</p>'
      + progressBar(ratio, over)
      + '<form class="inline-form" data-budget-form="' + escapeHtml(category) + '"><label>New monthly limit (USD)'
      + '<input type="number" name="limit" min="0" step="1" value="' + limit + '"></label>'
      + '<button type="submit" class="btn btn-small btn-primary">Save limit</button></form></article>';
  }).join('');

  root.innerHTML =
    '<section class="page-head"><h1>Budgets</h1><p class="muted">Monthly limits for ' + formatMonth(CURRENT_MONTH) + '. Changes save straight away and update the dashboard.</p></section>'
    + '<section class="budget-grid">' + cards + '</section>';

  root.querySelectorAll('[data-budget-form]').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const category = form.getAttribute('data-budget-form');
      const limit = Number(new FormData(form).get('limit'));
      if (Number.isFinite(limit) && limit >= 0) {
        setBudget(category, limit);
        renderBudgets(root);
      }
    });
  });
}
