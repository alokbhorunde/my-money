export const CURRENCIES: { code: string; symbol: string; name: string }[] = [
  { code: 'INR', symbol: '₹', name: 'Indian Rupee' },
  { code: 'USD', symbol: '$', name: 'US Dollar' },
  { code: 'EUR', symbol: '€', name: 'Euro' },
  { code: 'GBP', symbol: '£', name: 'British Pound' },
  { code: 'JPY', symbol: '¥', name: 'Japanese Yen' },
  { code: 'CNY', symbol: '¥', name: 'Chinese Yuan' },
  { code: 'AUD', symbol: 'A$', name: 'Australian Dollar' },
  { code: 'CAD', symbol: 'C$', name: 'Canadian Dollar' },
  { code: 'BRL', symbol: 'R$', name: 'Brazilian Real' },
  { code: 'MXN', symbol: 'MX$', name: 'Mexican Peso' },
  { code: 'KRW', symbol: '₩', name: 'South Korean Won' },
  { code: 'SGD', symbol: 'S$', name: 'Singapore Dollar' },
  { code: 'AED', symbol: 'د.إ', name: 'UAE Dirham' },
  { code: 'CHF', symbol: 'Fr', name: 'Swiss Franc' },
  { code: 'NZD', symbol: 'NZ$', name: 'New Zealand Dollar' },
  { code: 'ZAR', symbol: 'R', name: 'South African Rand' },
  { code: 'TRY', symbol: '₺', name: 'Turkish Lira' },
  { code: 'RUB', symbol: '₽', name: 'Russian Ruble' },
  { code: 'IDR', symbol: 'Rp', name: 'Indonesian Rupiah' },
  { code: 'THB', symbol: '฿', name: 'Thai Baht' },
];

// Indian digit grouping (e.g. 95860671 -> "9,58,60,671"). Implemented manually so it
// is reliable across Hermes/JSC without depending on Intl locale data.
function groupIndian(intStr: string): string {
  if (intStr.length <= 3) return intStr;
  const last3 = intStr.slice(-3);
  const rest = intStr.slice(0, -3).replace(/\B(?=(\d{2})+(?!\d))/g, ',');
  return `${rest},${last3}`;
}

// Full amount, never truncated. Expense prefixed "−", income (signed +) prefixed "+".
export function formatMoney(symbol: string, amount: number, signed = false, noDecimals = false) {
  const sign = amount < 0 ? '−' : signed && amount > 0 ? '+' : '';
  const abs = Math.abs(amount);
  let body: string;
  if (noDecimals) {
    body = groupIndian(Math.round(abs).toString());
  } else {
    const fixed = abs.toFixed(2);
    const [int, dec] = fixed.split('.');
    body = `${groupIndian(int)}.${dec}`;
  }
  return `${sign}${symbol}${body}`;
}

// Compact, abbreviated amount for summary tiles (Indian scale: k / L / Cr).
// e.g. ₹9.59Cr, ₹95.9L, ₹48.3k. Full value should remain available on tap.
export function abbreviateMoney(symbol: string, amount: number, signed = false) {
  const sign = amount < 0 ? '−' : signed && amount > 0 ? '+' : '';
  const abs = Math.abs(amount);
  const fmt = (val: number, suffix: string) => {
    const decimals = val < 10 ? 2 : 1;
    let s = val.toFixed(decimals);
    if (s.endsWith('.0') || s.endsWith('.00')) s = s.slice(0, s.indexOf('.'));
    return `${sign}${symbol}${s}${suffix}`;
  };
  if (abs >= 1e7) return fmt(abs / 1e7, 'Cr');
  if (abs >= 1e5) return fmt(abs / 1e5, 'L');
  if (abs >= 1e3) return fmt(abs / 1e3, 'k');
  return `${sign}${symbol}${groupIndian(Math.round(abs).toString())}`;
}

export function monthKey(d: Date) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}
export function monthLabel(d: Date) {
  return d.toLocaleString(undefined, { month: 'long', year: 'numeric' });
}
export function dayLabel(iso: string) {
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { month: 'short', day: '2-digit', weekday: 'long' });
}
export function isSameMonth(iso: string, ref: Date) {
  const d = new Date(iso);
  return d.getFullYear() === ref.getFullYear() && d.getMonth() === ref.getMonth();
}
export function shiftMonth(d: Date, delta: number) {
  const n = new Date(d);
  n.setMonth(n.getMonth() + delta);
  return n;
}
