// Transactions view: searchable, filterable table with working add and delete.

import { CATEGORIES } from './data.js';
import { formatSignedMoney, formatDate, escapeHtml } from './format.js';
import { loadState, addTransaction, deleteTransaction } from './store.js';

let filterCategory = 'All';
let filterText = '';

export function renderTransactions(root) {
  const state = loadState();
  const categoryOptions = ['All', ...CATEGORIES]
    .map((c) => '<option value="' + c + '"' + (c === filterCategory ? ' selected' : '') + '>' + c + '</option>').join('');
  const formCategoryOptions = CATEGORIES
    .map((c) => '<option value="' + c + '">' + c + '</option>').join('');

  const visible = [...state.transactions]
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
    .filter((t) => filterCategory === 'All' || t.category === filterCategory)
    .filter((t) => !filterText || t.desc.toLowerCase().includes(filterText.toLowerCase()));

  const rows = visible.map((t) =>
    '<tr><td>' + formatDate(t.date) + '</td><td>' + escapeHtml(t.desc) + '</td><td>' + escapeHtml(t.category) + '</td>'
    + '<td class="num ' + (t.amount >= 0 ? 'amount-in' : 'amount-out') + '">' + formatSignedMoney(t.amount) + '</td>'
    + '<td><button type="button" class="btn btn-small btn-danger" data-delete="' + t.id + '">Delete</button></td></tr>'
  ).join('');

  root.innerHTML =
    '<section class="page-head"><h1>Transactions</h1><p class="muted">' + visible.length + ' shown of ' + state.transactions.length + ' total</p></section>'
    + '<article class="card"><h2>Add a transaction</h2>'
    + '<form id="tx-form" class="form-grid">'
    + '<label>Date<input type="date" name="date" required value="2026-11-28"></label>'
    + '<label>Description<input type="text" name="desc" required placeholder="e.g. Weekly shop — GreenMart"></label>'
    + '<label>Category<select name="category">' + formCategoryOptions + '</select></label>'
    + '<label>Amount (USD)<input type="number" name="amount" required min="0.01" step="0.01" placeholder="0.00"></label>'
    + '<button type="submit" class="btn btn-primary">Add transaction</button>'
    + '</form><p class="muted small">Pick the Income category for money coming in; every other category is recorded as spending.</p></article>'
    + '<article class="card"><div class="toolbar">'
    + '<label>Category<select id="tx-filter-category">' + categoryOptions + '</select></label>'
    + '<label>Search<input type="search" id="tx-filter-text" placeholder="Search descriptions" value="' + escapeHtml(filterText) + '"></label>'
    + '</div>'
    + '<div class="table-wrap"><table><thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>'
    + '<tbody>' + (rows || '<tr><td colspan="5" class="muted">No transactions match this filter.</td></tr>') + '</tbody></table></div></article>';

  root.querySelector('#tx-filter-category').addEventListener('change', (event) => {
    filterCategory = event.target.value;
    renderTransactions(root);
  });
  root.querySelector('#tx-filter-text').addEventListener('input', (event) => {
    filterText = event.target.value;
    renderTransactions(root);
    const input = root.querySelector('#tx-filter-text');
    input.focus();
    input.setSelectionRange(input.value.length, input.value.length);
  });
  root.querySelector('#tx-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const form = new FormData(event.target);
    const rawAmount = Number(form.get('amount'));
    if (!form.get('date') || !String(form.get('desc')).trim() || !(rawAmount > 0)) return;
    const category = String(form.get('category'));
    addTransaction({
      date: String(form.get('date')),
      desc: String(form.get('desc')).trim(),
      category,
      amount: category === 'Income' ? rawAmount : -rawAmount,
    });
    renderTransactions(root);
  });
  root.querySelectorAll('[data-delete]').forEach((button) => {
    button.addEventListener('click', () => {
      deleteTransaction(button.getAttribute('data-delete'));
      renderTransactions(root);
    });
  });
}
