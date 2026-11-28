// Transactions view: searchable, filterable table with working add and delete.
//
// The page frame (heading, add form, filter toolbar, table head) is rendered
// once per visit. Typing in the search box re-renders only the result rows
// inside <tbody id="tx-list-body"> plus the count line — the search input
// itself is never replaced, so the caret, any text selection and an
// in-progress IME composition (Vietnamese Telex/VNI, for example) all
// survive filtering. Rebuilding the whole view per keystroke, as this page
// used to do, lost all three.

import { CATEGORIES } from './data.js';
import { formatSignedMoney, formatDate, escapeHtml, todayLocal } from './format.js';
import { loadState, addTransaction, deleteTransaction } from './store.js';

let filterCategory = 'All';
let filterText = '';

function visibleTransactions(state) {
  return [...state.transactions]
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
    .filter((t) => filterCategory === 'All' || t.category === filterCategory)
    .filter((t) => !filterText || t.desc.toLowerCase().includes(filterText.toLowerCase()));
}

function rowsHtml(visible) {
  if (!visible.length) return '<tr><td colspan="5" class="muted">No transactions match this filter.</td></tr>';
  return visible.map((t) =>
    '<tr><td>' + escapeHtml(formatDate(t.date)) + '</td><td>' + escapeHtml(t.desc) + '</td><td>' + escapeHtml(t.category) + '</td>'
    + '<td class="num ' + (t.amount >= 0 ? 'amount-in' : 'amount-out') + '">' + formatSignedMoney(t.amount) + '</td>'
    + '<td><button type="button" class="btn btn-small btn-danger" data-delete="' + escapeHtml(String(t.id)) + '">Delete</button></td></tr>'
  ).join('');
}

// Re-renders only the results region: the count line and the table body.
// The filter inputs and the add form keep their DOM nodes, focus and state.
function updateResults(root) {
  const state = loadState();
  const visible = visibleTransactions(state);
  root.querySelector('#tx-count').textContent = visible.length + ' shown of ' + state.transactions.length + ' total';
  const body = root.querySelector('#tx-list-body');
  body.innerHTML = rowsHtml(visible);
  body.querySelectorAll('[data-delete]').forEach((button) => {
    button.addEventListener('click', () => {
      deleteTransaction(button.getAttribute('data-delete'));
      updateResults(root);
    });
  });
}

function showFormError(root, message) {
  const error = root.querySelector('#tx-form-error');
  error.textContent = message;
  error.hidden = message === '';
}

export function renderTransactions(root) {
  const categoryOptions = ['All', ...CATEGORIES]
    .map((c) => '<option value="' + escapeHtml(c) + '"' + (c === filterCategory ? ' selected' : '') + '>' + escapeHtml(c) + '</option>').join('');
  const formCategoryOptions = CATEGORIES
    .map((c) => '<option value="' + escapeHtml(c) + '">' + escapeHtml(c) + '</option>').join('');

  root.innerHTML =
    '<section class="page-head"><h1>Transactions</h1><p class="muted" id="tx-count"></p></section>'
    + '<article class="card"><h2>Add a transaction</h2>'
    + '<form id="tx-form" class="form-grid">'
    + '<label>Date<input type="date" name="date" required value="' + todayLocal() + '"></label>'
    + '<label>Description<input type="text" name="desc" required placeholder="e.g. Weekly shop — GreenMart"></label>'
    + '<label>Category<select name="category">' + formCategoryOptions + '</select></label>'
    + '<label>Amount (USD)<input type="number" name="amount" required min="0.01" step="0.01" placeholder="0.00"></label>'
    + '<button type="submit" class="btn btn-primary">Add transaction</button>'
    + '</form><p class="form-error" id="tx-form-error" role="alert" hidden></p>'
    + '<p class="muted small">Pick the Income category for money coming in; every other category is recorded as spending.</p></article>'
    + '<article class="card"><div class="toolbar">'
    + '<label>Category<select id="tx-filter-category">' + categoryOptions + '</select></label>'
    + '<label>Search<input type="search" id="tx-filter-text" placeholder="Search descriptions" value="' + escapeHtml(filterText) + '"></label>'
    + '</div>'
    + '<div class="table-wrap"><table><thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>'
    + '<tbody id="tx-list-body"></tbody></table></div></article>';

  updateResults(root);

  root.querySelector('#tx-filter-category').addEventListener('change', (event) => {
    filterCategory = event.target.value;
    updateResults(root);
  });
  root.querySelector('#tx-filter-text').addEventListener('input', (event) => {
    filterText = event.target.value;
    updateResults(root);
  });
  root.querySelector('#tx-form').addEventListener('submit', (event) => {
    event.preventDefault();
    const formData = new FormData(event.target);
    const date = String(formData.get('date') ?? '');
    const desc = String(formData.get('desc') ?? '').trim();
    const amount = Number(formData.get('amount'));
    if (!date) {
      showFormError(root, 'Please choose a date for the transaction.');
      return;
    }
    if (!desc) {
      showFormError(root, 'Please add a short description.');
      return;
    }
    if (!Number.isFinite(amount) || amount <= 0) {
      showFormError(root, 'Amount must be a number greater than zero — use the Income category for money coming in.');
      return;
    }
    showFormError(root, '');
    const category = String(formData.get('category'));
    addTransaction({
      date,
      desc,
      category,
      amount: category === 'Income' ? amount : -amount,
    });
    event.target.reset();
    // reset() restores the date input to the day this page was rendered;
    // re-stamp it in case midnight has passed since.
    event.target.querySelector('[name="date"]').value = todayLocal();
    updateResults(root);
  });
}
