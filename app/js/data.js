// HomeLedger seed data: the fictional Parker household, October–November 2026.
// Amounts are signed dollars: positive is money in, negative is money out.

export const CATEGORIES = [
  'Groceries', 'Housing', 'Utilities', 'Transport',
  'Dining', 'Health', 'Entertainment', 'Shopping', 'Income',
];

export const EXPENSE_CATEGORIES = CATEGORIES.filter((c) => c !== 'Income');

export const CATEGORY_COLORS = {
  Groceries: '#2e7d4f',
  Housing: '#8a5a2b',
  Utilities: '#3a7ca5',
  Transport: '#c2703d',
  Dining: '#b8452e',
  Health: '#5b7f3c',
  Entertainment: '#7a5ba6',
  Shopping: '#c2a03d',
  Income: '#1f5c3a',
};

// The month the app treats as "this month": the newest month in the seed data.
export const CURRENT_MONTH = '2026-11';
export const PREVIOUS_MONTH = '2026-10';

// Income and spending totals for the four months before the seeded
// transactions begin, so the six-month trend chart has a full history.
export const MONTHLY_HISTORY = [
  { month: '2026-06', income: 4210, spent: 3485 },
  { month: '2026-07', income: 4270, spent: 3912 },
  { month: '2026-08', income: 4650, spent: 4108 },
  { month: '2026-09', income: 4270, spent: 3560 },
];

let nextId = 1;
function tx(date, desc, category, amount) {
  return { id: 'seed-' + nextId++, date, desc, category, amount };
}

export function seedTransactions() {
  return [
    // ---- October 2026 income ----
    tx('2026-10-01', 'Salary — Maya Parker', 'Income', 3850),
    tx('2026-10-15', 'Freelance design invoice 114', 'Income', 420),
    // ---- October 2026 spending ----
    tx('2026-10-01', 'Rent — Maple Court Apartments', 'Housing', -1450),
    tx('2026-10-02', 'Weekly shop — GreenMart', 'Groceries', -132.40),
    tx('2026-10-03', 'Fuel — Shell station', 'Transport', -48.20),
    tx('2026-10-05', 'Internet — NorthLink Fiber', 'Utilities', -79),
    tx('2026-10-06', 'Coffee and lunch — Daily Grind', 'Dining', -24.60),
    tx('2026-10-08', 'Pharmacy — CVS', 'Health', -36.75),
    tx('2026-10-09', 'Weekly shop — GreenMart', 'Groceries', -118.90),
    tx('2026-10-10', 'Cinema tickets x2', 'Entertainment', -28),
    tx('2026-10-12', 'Electric bill — City Power', 'Utilities', -112.30),
    tx('2026-10-13', 'New running shoes', 'Shopping', -89.99),
    tx('2026-10-14', 'Bus pass top-up', 'Transport', -50),
    tx('2026-10-16', 'Weekly shop — GreenMart', 'Groceries', -141.25),
    tx('2026-10-17', 'Dinner — Osteria Luna', 'Dining', -76.40),
    tx('2026-10-18', 'Water bill — City Water', 'Utilities', -61.80),
    tx('2026-10-19', 'Dentist check-up copay', 'Health', -60),
    tx('2026-10-21', 'Car insurance — SafeDrive', 'Transport', -142),
    tx('2026-10-23', 'Weekly shop — GreenMart', 'Groceries', -126.10),
    tx('2026-10-24', 'Streaming — StreamBox annual', 'Entertainment', -119),
    tx('2026-10-25', 'Winter jacket — North Peak', 'Shopping', -129.50),
    tx('2026-10-27', 'Takeaway — Thai Orchid', 'Dining', -43.20),
    tx('2026-10-28', 'Gym membership — FitWorks', 'Health', -45),
    tx('2026-10-30', 'Weekly shop — GreenMart', 'Groceries', -109.60),
    tx('2026-10-30', 'Fuel — Shell station', 'Transport', -44.80),
    // ---- November 2026 income ----
    tx('2026-11-01', 'Salary — Maya Parker', 'Income', 3850),
    tx('2026-11-14', 'Freelance design invoice 121', 'Income', 380),
    tx('2026-11-20', 'Sold old bike — marketplace', 'Income', 150),
    // ---- November 2026 spending ----
    tx('2026-11-01', 'Rent — Maple Court Apartments', 'Housing', -1450),
    tx('2026-11-02', 'Weekly shop — GreenMart', 'Groceries', -128.75),
    tx('2026-11-03', 'Fuel — Shell station', 'Transport', -46.50),
    tx('2026-11-05', 'Internet — NorthLink Fiber', 'Utilities', -79),
    tx('2026-11-06', 'Lunch with Sam — Daily Grind', 'Dining', -31.25),
    tx('2026-11-07', 'Books for the kids', 'Shopping', -54.30),
    tx('2026-11-09', 'Weekly shop — GreenMart', 'Groceries', -136.20),
    tx('2026-11-09', 'Gym membership — FitWorks', 'Health', -45),
    tx('2026-11-11', 'Electric bill — City Power', 'Utilities', -118.45),
    tx('2026-11-13', 'Movie night rental', 'Entertainment', -12.99),
    tx('2026-11-15', 'Dinner — Sushi Go', 'Dining', -68.90),
    tx('2026-11-16', 'Weekly shop — GreenMart', 'Groceries', -121.45),
    tx('2026-11-18', 'Water bill — City Water', 'Utilities', -64.20),
    tx('2026-11-19', 'Prescription refill — CVS', 'Health', -28.40),
    tx('2026-11-21', 'Car service — oil and filters', 'Transport', -96.75),
    tx('2026-11-23', 'Weekly shop — GreenMart', 'Groceries', -133.80),
    tx('2026-11-24', 'Board game — GameNight store', 'Entertainment', -39.95),
    tx('2026-11-25', 'Household supplies — Target', 'Shopping', -72.15),
    tx('2026-11-26', 'Bakery and coffee — Daily Grind', 'Dining', -18.75),
  ];
}

export function seedBudgets() {
  return {
    Housing: 1450,
    Groceries: 650,
    Utilities: 280,
    Transport: 320,
    Dining: 300,
    Health: 220,
    Entertainment: 180,
    Shopping: 350,
  };
}

export function seedBills() {
  return [
    { id: 'bill-rent', name: 'Rent — Maple Court Apartments', dueDay: 1, amount: 1450, category: 'Housing', paidMonths: { '2026-10': true, '2026-11': true } },
    { id: 'bill-internet', name: 'Internet — NorthLink Fiber', dueDay: 5, amount: 79, category: 'Utilities', paidMonths: { '2026-10': true, '2026-11': true } },
    { id: 'bill-gym', name: 'Gym — FitWorks', dueDay: 9, amount: 45, category: 'Health', paidMonths: { '2026-10': true, '2026-11': true } },
    { id: 'bill-electric', name: 'Electric — City Power', dueDay: 12, amount: 118.45, category: 'Utilities', paidMonths: { '2026-10': true, '2026-11': false } },
    { id: 'bill-water', name: 'Water — City Water', dueDay: 18, amount: 64.20, category: 'Utilities', paidMonths: { '2026-10': true, '2026-11': false } },
    { id: 'bill-insurance', name: 'Car insurance — SafeDrive', dueDay: 22, amount: 142, category: 'Transport', paidMonths: { '2026-10': true, '2026-11': false } },
  ];
}

export function seedGoals() {
  return [
    { id: 'goal-emergency', name: 'Emergency fund', target: 10000, saved: 6420 },
    { id: 'goal-holiday', name: 'Family holiday — June 2027', target: 2400, saved: 1150 },
    { id: 'goal-laptop', name: 'New laptop for Maya', target: 1600, saved: 720 },
  ];
}
