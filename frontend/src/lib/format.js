const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatMonth(period) {
  if (!period) return '';
  if (period === 'present') return 'Present';
  const [year, month] = period.split('-');
  return month ? `${MONTHS[Number(month) - 1]} ${year}` : year;
}

export function formatPeriod(start, end) {
  const s = formatMonth(start);
  const e = formatMonth(end);
  return s && e ? `${s} – ${e}` : s || e;
}

// Inclusive month count, so Mar 2023 – Feb 2025 is 24 months.
export function monthsBetween(start, end) {
  if (end === 'present') {
    const now = new Date();
    end = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  }
  const [sy, sm = 1] = start.split('-').map(Number);
  const [ey, em = 12] = end.split('-').map(Number);
  return (ey - sy) * 12 + (em - sm) + 1;
}

export function durationLabel(months) {
  const years = Math.floor(months / 12);
  const rest = months % 12;
  const parts = [];
  if (years) parts.push(`${years} yr${years > 1 ? 's' : ''}`);
  if (rest) parts.push(`${rest} mo${rest > 1 ? 's' : ''}`);
  return parts.join(' ');
}

export function initials(name = '') {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .map((part) => part[0].toUpperCase())
    .slice(0, 2)
    .join('');
}
