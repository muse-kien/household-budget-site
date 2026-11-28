// Help / About view: how HomeLedger works, the 50/30/20 method, privacy, reset.

import { resetState } from './store.js';

export function renderHelp(root, rerender) {
  root.innerHTML =
    '<section class="page-head"><h1>Help &amp; About</h1><p class="muted">How HomeLedger works and the budgeting method behind it.</p></section>'
    + '<article class="card prose"><h2>What this site is</h2>'
    + '<p>HomeLedger is a household budget tracker for one family — here, the fictional Parker household. '
    + 'The dashboard summarises the current month, Transactions lists every payment in and out, Budgets holds a monthly limit per category, '
    + 'Bills tracks recurring payments and whether they are paid, Goals tracks savings targets, and Reports compares this month with last month.</p>'
    + '<h2>How to use it</h2>'
    + '<ul><li><strong>Add spending</strong> on the Transactions page: date, description, category, amount. Choose the Income category for money coming in.</li>'
    + '<li><strong>Adjust a limit</strong> on the Budgets page; the dashboard progress bars update immediately.</li>'
    + '<li><strong>Mark bills paid</strong> on the Bills page as each payment leaves the account.</li>'
    + '<li><strong>Top up a goal</strong> on the Goals page whenever you move money into savings.</li></ul>'
    + '<h2>The 50/30/20 method</h2>'
    + '<p>HomeLedger\u2019s default limits follow the 50/30/20 rule of thumb: aim to spend about <strong>50% of after-tax income on needs</strong> '
    + '(housing, groceries, utilities, transport, health), about <strong>30% on wants</strong> (dining out, entertainment, shopping beyond essentials), '
    + 'and put about <strong>20% toward savings and extra debt payments</strong>. It is a starting shape, not a rule — a household in a high-rent city '
    + 'might run 60/25/15 and still be budgeting well. What matters is that every category has a limit you chose on purpose, and that you look at the '
    + 'Reports page once a month to see which limits still fit.</p>'
    + '<h2>Privacy</h2>'
    + '<p>Your data stays in your browser. HomeLedger stores everything in this browser\u2019s local storage on this device only: '
    + 'nothing is uploaded, there are no accounts, no tracking, and the site works fully offline. Clearing the browser\u2019s site data erases the ledger.</p>'
    + '<h2>Start over</h2>'
    + '<p>The button below restores the original Parker household sample data, replacing anything you have added or changed.</p>'
    + '<p><button type="button" class="btn btn-danger" id="reset-data">Reset to sample data</button></p></article>';

  root.querySelector('#reset-data').addEventListener('click', () => {
    resetState();
    rerender();
  });
}
