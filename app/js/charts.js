// Inline SVG charts, generated as strings: a category donut and a bar trend.

import { CATEGORY_COLORS } from './data.js';
import { formatMoney, shortMonth, escapeHtml } from './format.js';

function polar(cx, cy, r, angleDeg) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)];
}

function arcPath(cx, cy, r, startAngle, endAngle) {
  const [sx, sy] = polar(cx, cy, r, startAngle);
  const [ex, ey] = polar(cx, cy, r, endAngle);
  const large = endAngle - startAngle > 180 ? 1 : 0;
  return 'M ' + sx.toFixed(2) + ' ' + sy.toFixed(2) + ' A ' + r + ' ' + r + ' 0 ' + large + ' 1 ' + ex.toFixed(2) + ' ' + ey.toFixed(2);
}

// entries: [{ category, amount }] -> donut SVG with a legend-friendly stroke ring.
export function donutChart(entries, total) {
  const size = 220;
  const cx = size / 2;
  const cy = size / 2;
  const r = 84;
  const stroke = 30;
  if (!entries.length || total <= 0) {
    return '<svg viewBox="0 0 ' + size + ' ' + size + '" class="chart" role="img" aria-label="No spending yet">'
      + '<circle cx="' + cx + '" cy="' + cy + '" r="' + r + '" fill="none" stroke="#e3ddd0" stroke-width="' + stroke + '"/></svg>';
  }
  let angle = 0;
  let paths = '';
  for (const entry of entries) {
    const sweep = (entry.amount / total) * 360;
    const end = Math.min(angle + sweep, angle + 359.9);
    paths += '<path d="' + arcPath(cx, cy, r, angle, end) + '" fill="none" stroke="'
      + (CATEGORY_COLORS[entry.category] || '#888888') + '" stroke-width="' + stroke + '">'
      + '<title>' + escapeHtml(entry.category) + ': ' + formatMoney(entry.amount) + '</title></path>';
    angle += sweep;
  }
  return '<svg viewBox="0 0 ' + size + ' ' + size + '" class="chart" role="img" aria-label="Spending by category donut chart">'
    + paths
    + '<text x="' + cx + '" y="' + (cy - 6) + '" text-anchor="middle" class="chart-center-label">Spent</text>'
    + '<text x="' + cx + '" y="' + (cy + 18) + '" text-anchor="middle" class="chart-center-value">' + formatMoney(total) + '</text>'
    + '</svg>';
}

// trend: [{ month, income, spent }] -> grouped bar chart (income green, spent amber).
export function trendChart(trend) {
  const width = 640;
  const height = 260;
  const padLeft = 8;
  const padBottom = 28;
  const padTop = 14;
  const plotH = height - padBottom - padTop;
  const max = Math.max(...trend.map((t) => Math.max(t.income, t.spent)), 1);
  const groupW = (width - padLeft * 2) / trend.length;
  const barW = Math.min(26, groupW / 3);
  let bars = '';
  trend.forEach((t, i) => {
    const gx = padLeft + i * groupW + groupW / 2;
    const incomeH = (t.income / max) * plotH;
    const spentH = (t.spent / max) * plotH;
    const base = padTop + plotH;
    bars += '<rect x="' + (gx - barW - 3).toFixed(1) + '" y="' + (base - incomeH).toFixed(1) + '" width="' + barW + '" height="' + incomeH.toFixed(1) + '" rx="3" fill="#2e7d4f"><title>' + shortMonth(t.month) + ' income: ' + formatMoney(t.income) + '</title></rect>';
    bars += '<rect x="' + (gx + 3).toFixed(1) + '" y="' + (base - spentH).toFixed(1) + '" width="' + barW + '" height="' + spentH.toFixed(1) + '" rx="3" fill="#d99a26"><title>' + shortMonth(t.month) + ' spent: ' + formatMoney(t.spent) + '</title></rect>';
    bars += '<text x="' + gx + '" y="' + (height - 8) + '" text-anchor="middle" class="chart-axis-label">' + shortMonth(t.month) + '</text>';
  });
  return '<svg viewBox="0 0 ' + width + ' ' + height + '" class="chart chart-wide" role="img" aria-label="Income and spending trend, last six months">'
    + '<line x1="' + padLeft + '" y1="' + (padTop + plotH) + '" x2="' + (width - padLeft) + '" y2="' + (padTop + plotH) + '" stroke="#cfc7b4" stroke-width="1"/>'
    + bars + '</svg>';
}
