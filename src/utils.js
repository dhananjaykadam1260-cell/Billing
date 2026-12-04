// ---------- Amount in words (Indian numbering: lakh, crore) ----------
const ONES = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten',
  'Eleven', 'Twelve', 'Thirteen', 'Fourteen', 'Fifteen', 'Sixteen', 'Seventeen', 'Eighteen', 'Nineteen'];
const TENS = ['', '', 'Twenty', 'Thirty', 'Forty', 'Fifty', 'Sixty', 'Seventy', 'Eighty', 'Ninety'];

function two(n) {
  return n < 20 ? ONES[n] : TENS[Math.floor(n / 10)] + (n % 10 ? ' ' + ONES[n % 10] : '');
}

function three(n) {
  const h = Math.floor(n / 100);
  const r = n % 100;
  let s = h ? ONES[h] + ' Hundred' : '';
  if (r) s += (s ? ' ' : '') + two(r);
  return s;
}

function words(n) {
  if (n === 0) return 'Zero';
  const cr = Math.floor(n / 1e7);
  const lk = Math.floor(n / 1e5) % 100;
  const th = Math.floor(n / 1000) % 100;
  const rest = n % 1000;
  const parts = [];
  if (cr) parts.push(three(cr) + ' Crore');
  if (lk) parts.push(two(lk) + ' Lakh');
  if (th) parts.push(two(th) + ' Thousand');
  if (rest) parts.push(three(rest));
  return parts.join(' ');
}

export function amountInWords(total) {
  if (total < 0) return 'Negative amount';
  const paise = Math.round(total * 100);
  const rupees = Math.floor(paise / 100);
  const p = paise % 100;
  let s = 'INR ' + words(rupees);
  if (p) s += ' and ' + two(p) + ' Paise';
  return s + ' Only';
}

// ---------- Number & date formatting ----------
export const num = v => parseFloat(v) || 0;
const round2 = n => Math.round(n * 100) / 100;

export const fmt = n =>
  Number(n || 0).toLocaleString('en-IN', { minimumFractionDigits: 2, maximumFractionDigits: 2 });

export const fmtQty = n =>
  Number(n || 0).toLocaleString('en-IN', { maximumFractionDigits: 3 });

export function fmtDate(iso) {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d)
    .toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: '2-digit' })
    .replace(/ /g, '-');
}

export function todayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function nextInvNo(bills) {
  const nums = bills.map(b => parseInt(b.invNo, 10)).filter(n => !isNaN(n));
  return String((nums.length ? Math.max(...nums) : 0) + 1);
}

// ---------- Totals ----------
export function computeTotals(bill) {
  const lines = bill.items
    .filter(it => it.desc || num(it.qty) || num(it.rate))
    .map(it => ({
      ...it,
      q: num(it.qty),
      r: num(it.rate),
      amt: round2(num(it.qty) * num(it.rate)),
    }));

  const sub = round2(lines.reduce((s, l) => s + l.amt, 0));
  const other = round2(num(bill.other.amount));
  const adjust = bill.other.type === 'less' ? -other : other;
  const total = round2(sub + adjust);
  const qty = round2(lines.reduce((s, l) => s + l.q, 0));
  const units = [...new Set(lines.map(l => (l.unit || '').trim()).filter(Boolean))];

  return {
    lines,
    other,
    total,
    qty,
    unit: units.length === 1 ? units[0] : '',
    words: amountInWords(total),
  };
}
