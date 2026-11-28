// State store: one state object, persisted to localStorage, seeded on first run.

import { seedTransactions, seedBudgets, seedBills, seedGoals, CURRENT_MONTH, MONTHLY_HISTORY } from './data.js';
import { monthOf } from './format.js';

const STORAGE_KEY = 'homeledger-v1';

let state = null;

function seedState() {
  return {
    transactions: seedTransactions(),
    budgets: seedBudgets(),
    bills: seedBills(),
    goals: seedGoals(),
  };
}

export function loadState() {
  if (state) return state;
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.transactions) && parsed.budgets && Array.isArray(parsed.bills) && Array.isArray(parsed.goals)) {
        state = parsed;
        return state;
      }
    }
  } catch {
    // Corrupt or unavailable storage: fall through to a fresh seed.
  }
  state = seedState();
  saveState();
  return state;
}

export function saveState() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage full or blocked: the app keeps working in memory for the session.
  }
}

export function resetState() {
  state = seedState();
  saveState();
  return state;
}

export function addTransaction({ date, desc, category, amount }) {
  const id = 'tx-' + Date.now().toString(36) + '-' + Math.floor(Math.random() * 1e6).toString(36);
  state.transactions.push({ id, date, desc, category, amount });
  saveState();
  return id;
}

export function deleteTransaction(id) {
  state.transactions = state.transactions.filter((t) => t.id !== id);
  saveState();
}

export function setBudget(category, limit) {
  state.budgets[category] = limit;
  saveState();
}

export function toggleBillPaid(billId, monthKey) {
  const bill = state.bills.find((b) => b.id === billId);
  if (!bill) return;
  bill.paidMonths[monthKey] = !bill.paidMonths[monthKey];
  saveState();
}

export function addGoalContribution(goalId, amount) {
  const goal = state.goals.find((g) => g.id === goalId);
  if (!goal) return;
  goal.saved = Math.round((goal.saved + amount) * 100) / 100;
  saveState();
}

// ---- Derived figures ----

export function transactionsInMonth(monthKey) {
  return state.transactions.filter((t) => monthOf(t.date) === monthKey);
}

export function monthIncome(monthKey) {
  return transactionsInMonth(monthKey)
    .filter((t) => t.amount > 0)
    .reduce((sum, t) => sum + t.amount, 0);
}

export function monthSpent(monthKey) {
  return transactionsInMonth(monthKey)
    .filter((t) => t.amount < 0)
    .reduce((sum, t) => sum - t.amount, 0);
}

export function spentByCategory(monthKey) {
  const totals = {};
  for (const t of transactionsInMonth(monthKey)) {
    if (t.amount < 0) totals[t.category] = (totals[t.category] || 0) - t.amount;
  }
  return totals;
}

// Six months ending at CURRENT_MONTH: history seed for older months,
// live transaction totals for any month that has transactions.
export function sixMonthTrend() {
  const [year, month] = CURRENT_MONTH.split('-').map(Number);
  const keys = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(Date.UTC(year, month - 1 - i, 1));
    keys.push(d.getUTCFullYear() + '-' + String(d.getUTCMonth() + 1).padStart(2, '0'));
  }
  return keys.map((key) => {
    const hasTx = state.transactions.some((t) => monthOf(t.date) === key);
    if (hasTx) return { month: key, income: monthIncome(key), spent: monthSpent(key) };
    const hist = MONTHLY_HISTORY.find((h) => h.month === key);
    return { month: key, income: hist ? hist.income : 0, spent: hist ? hist.spent : 0 };
  });
}

export function recentTransactions(count) {
  return [...state.transactions]
    .sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0))
    .slice(0, count);
}
