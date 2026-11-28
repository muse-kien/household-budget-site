// HomeLedger router: hash-based navigation between the seven sections.

import { loadState } from './js/store.js';
import { renderDashboard } from './js/view-dashboard.js';
import { renderTransactions } from './js/view-transactions.js';
import { renderBudgets } from './js/view-budgets.js';
import { renderBills } from './js/view-bills.js';
import { renderGoals } from './js/view-goals.js';
import { renderReports } from './js/view-reports.js';
import { renderHelp } from './js/view-help.js';

const ROUTES = {
  '/': renderDashboard,
  '/transactions': renderTransactions,
  '/budgets': renderBudgets,
  '/bills': renderBills,
  '/goals': renderGoals,
  '/reports': renderReports,
  '/help': renderHelp,
};

function currentRoute() {
  const hash = window.location.hash.replace(/^#/, '');
  return ROUTES[hash] ? hash : '/';
}

function renderApp() {
  loadState();
  const route = currentRoute();
  const root = document.getElementById('app');
  ROUTES[route](root, renderApp);
  document.querySelectorAll('.nav-link').forEach((link) => {
    link.classList.toggle('nav-link-active', link.getAttribute('href') === '#' + route);
  });
  window.scrollTo(0, 0);
}

window.addEventListener('hashchange', renderApp);
renderApp();
