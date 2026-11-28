// Formatting helpers: money, dates, percentages, HTML escaping.

export function formatMoney(amount) {
  const sign = amount < 0 ? '-' : '';
  const abs = Math.abs(amount);
  return sign + '$' + abs.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function formatSignedMoney(amount) {
  if (amount > 0) return '+' + formatMoney(amount);
  return formatMoney(amount);
}

export function formatPercent(ratio) {
  return Math.round(ratio * 100) + '%';
}

const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const MONTH_NAMES_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

// '2026-11-14' -> 'Nov 14, 2026'
export function formatDate(isoDate) {
  const [year, month, day] = isoDate.split('-').map(Number);
  return MONTH_NAMES[month - 1] + ' ' + day + ', ' + year;
}

// '2026-11' -> 'November 2026'
export function formatMonth(monthKey) {
  const [year, month] = monthKey.split('-').map(Number);
  return MONTH_NAMES_LONG[month - 1] + ' ' + year;
}

// '2026-11' -> 'Nov'
export function shortMonth(monthKey) {
  const month = Number(monthKey.split('-')[1]);
  return MONTH_NAMES[month - 1];
}

export function monthOf(isoDate) {
  return isoDate.slice(0, 7);
}

export function escapeHtml(text) {
  return String(text)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;');
}
