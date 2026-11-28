// Goals view: savings goals with progress and a working contribution form.

import { formatMoney, formatPercent, escapeHtml } from './format.js';
import { loadState, addGoalContribution } from './store.js';
import { progressBar } from './view-dashboard.js';

export function renderGoals(root) {
  const state = loadState();

  const cards = state.goals.map((goal) => {
    const ratio = goal.target > 0 ? goal.saved / goal.target : 0;
    const remaining = Math.max(0, goal.target - goal.saved);
    const done = goal.saved >= goal.target;
    return '<article class="card goal-card"><div class="budget-card-head"><h2>' + escapeHtml(goal.name) + '</h2>'
      + '<span class="badge ' + (done ? 'badge-paid' : 'badge-ok') + '">' + (done ? 'Funded' : formatPercent(ratio) + ' saved') + '</span></div>'
      + '<p class="budget-numbers"><strong>' + formatMoney(goal.saved) + '</strong> of <strong>' + formatMoney(goal.target) + '</strong>'
      + (done ? ' — goal reached.' : ' — ' + formatMoney(remaining) + ' to go') + '</p>'
      + progressBar(ratio, false)
      + '<form class="inline-form" data-goal-form="' + escapeHtml(String(goal.id)) + '"><label>Add contribution (USD)'
      + '<input type="number" name="amount" min="0.01" step="0.01" placeholder="50.00" required></label>'
      + '<button type="submit" class="btn btn-small btn-primary">Add</button></form></article>';
  }).join('');

  root.innerHTML =
    '<section class="page-head"><h1>Savings goals</h1><p class="muted">What the Parker household is putting money aside for. Contributions save immediately.</p></section>'
    + '<section class="budget-grid">' + cards + '</section>';

  root.querySelectorAll('[data-goal-form]').forEach((form) => {
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      const amount = Number(new FormData(form).get('amount'));
      if (amount > 0) {
        addGoalContribution(form.getAttribute('data-goal-form'), amount);
        renderGoals(root);
      }
    });
  });
}
