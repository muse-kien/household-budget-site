// Bills view: recurring bills with a persistent paid toggle for this month.

import { CURRENT_MONTH } from './data.js';
import { formatMoney, formatMonth, escapeHtml } from './format.js';
import { loadState, toggleBillPaid } from './store.js';

export function renderBills(root) {
  const state = loadState();
  const bills = [...state.bills].sort((a, b) => a.dueDay - b.dueDay);
  const unpaidTotal = bills
    .filter((b) => !b.paidMonths[CURRENT_MONTH])
    .reduce((sum, b) => sum + b.amount, 0);

  const rows = bills.map((b) => {
    const paid = !!b.paidMonths[CURRENT_MONTH];
    return '<tr><td>' + escapeHtml(b.name) + '</td><td>Day ' + b.dueDay + '</td><td>' + escapeHtml(b.category) + '</td>'
      + '<td class="num">' + formatMoney(b.amount) + '</td>'
      + '<td><span class="badge ' + (paid ? 'badge-paid' : 'badge-due') + '">' + (paid ? 'Paid' : 'Unpaid') + '</span></td>'
      + '<td><button type="button" class="btn btn-small" data-toggle-bill="' + escapeHtml(String(b.id)) + '">' + (paid ? 'Mark unpaid' : 'Mark paid') + '</button></td></tr>';
  }).join('');

  root.innerHTML =
    '<section class="page-head"><h1>Bills</h1><p class="muted">Recurring bills for ' + formatMonth(CURRENT_MONTH) + '. Still to pay this month: <strong>' + formatMoney(unpaidTotal) + '</strong>.</p></section>'
    + '<article class="card"><div class="table-wrap"><table><thead><tr><th>Bill</th><th>Due</th><th>Category</th><th class="num">Amount</th><th>Status</th><th></th></tr></thead>'
    + '<tbody>' + rows + '</tbody></table></div>'
    + '<p class="muted small">Toggling a bill saves immediately and also updates the Upcoming bills list on the dashboard.</p></article>';

  root.querySelectorAll('[data-toggle-bill]').forEach((button) => {
    button.addEventListener('click', () => {
      toggleBillPaid(button.getAttribute('data-toggle-bill'), CURRENT_MONTH);
      renderBills(root);
    });
  });
}
