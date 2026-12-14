import type { Order, FinanceEntry, Product, Channel } from '@/types';
import { MONTHS, startOfDay } from './utils';

export type Period = 'today' | '7d' | '30d' | '90d' | 'month' | 'year';
export const PERIODS: { id: Period; label: string }[] = [
  { id: 'today', label: 'Hoje' },
  { id: '7d', label: 'Últimos 7 dias' },
  { id: '30d', label: 'Últimos 30 dias' },
  { id: '90d', label: 'Últimos 90 dias' },
  { id: 'month', label: 'Este mês' },
  { id: 'year', label: 'Ano atual' },
];

export function periodRange(p: Period, now = new Date()): { start: Date; end: Date; prevStart: Date; prevEnd: Date } {
  const end = now;
  let start: Date;
  switch (p) {
    case 'today': start = startOfDay(now); break;
    case '7d': start = startOfDay(new Date(+now - 6 * 864e5)); break;
    case '30d': start = startOfDay(new Date(+now - 29 * 864e5)); break;
    case '90d': start = startOfDay(new Date(+now - 89 * 864e5)); break;
    case 'month': start = new Date(now.getFullYear(), now.getMonth(), 1); break;
    case 'year': start = new Date(now.getFullYear(), 0, 1); break;
  }
  const span = +end - +start;
  const prevEnd = new Date(+start - 1);
  const prevStart = new Date(+start - span);
  return { start, end, prevStart, prevEnd };
}

export const inRange = (iso: string, a: Date, b: Date) => { const t = +new Date(iso); return t >= +a && t <= +b; };
export const valid = (o: Order) => o.status !== 'cancelled';

export function kpis(orders: Order[], p: Period, products: Product[], channel?: Channel) {
  const { start, end, prevStart, prevEnd } = periodRange(p);
  const base = channel ? orders.filter((o) => o.channel === channel) : orders;
  const cur = base.filter((o) => inRange(o.date, start, end));
  const prev = base.filter((o) => inRange(o.date, prevStart, prevEnd));
  const calc = (list: Order[]) => {
    const ok = list.filter(valid);
    const revenue = ok.reduce((s, o) => s + o.total, 0);
    const cost = ok.reduce((s, o) => s + o.items.reduce((a, i) => a + (products.find((p) => p.id === i.productId)?.cost ?? i.price * 0.45) * i.qty, 0), 0);
    const units = ok.reduce((s, o) => s + o.items.reduce((a, i) => a + i.qty, 0), 0);
    const online = ok.filter((o) => o.channel === 'online');
    const visitors = Math.round(online.length / 0.021 + list.length * 3);
    return {
      revenue,
      sales: ok.length,
      pending: list.filter((o) => o.status === 'pending' || o.status === 'paid' || o.status === 'preparing').length,
      ticket: ok.length ? revenue / ok.length : 0,
      profit: revenue - cost - revenue * 0.12,
      units,
      visitors,
      conversion: visitors ? (online.length / visitors) * 100 : 0,
      discounts: ok.reduce((s, o) => s + o.discount, 0),
    };
  };
  const a = calc(cur);
  const b = calc(prev);
  const delta = (x: number, y: number) => (y ? ((x - y) / y) * 100 : 0);
  return {
    cur: a,
    prev: b,
    delta: {
      revenue: delta(a.revenue, b.revenue), sales: delta(a.sales, b.sales), pending: delta(a.pending, b.pending), ticket: delta(a.ticket, b.ticket),
      profit: delta(a.profit, b.profit), visitors: delta(a.visitors, b.visitors), conversion: delta(a.conversion, b.conversion),
    },
    orders: cur,
  };
}

export function revenueSeries(orders: Order[], p: Period) {
  const { start, end } = periodRange(p);
  const list = orders.filter((o) => valid(o) && inRange(o.date, start, end));
  type Row = { label: string; online: number; pdv: number; total: number; pedidos: number; key: string };
  const buckets = new Map<string, Row>();
  const add = (key: string, label: string) => { if (!buckets.has(key)) buckets.set(key, { key, label, online: 0, pdv: 0, total: 0, pedidos: 0 }); };
  if (p === 'today') {
    for (let h = 0; h <= end.getHours(); h++) add(String(h), `${String(h).padStart(2, '0')}h`);
  } else if (p === 'year') {
    for (let m = 0; m <= end.getMonth(); m++) add(String(m), MONTHS[m]);
  } else if (p === '90d') {
    for (let w = 0; w < 13; w++) { const d = new Date(+start + w * 7 * 864e5); add(String(w), `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`); }
  } else {
    for (let t = +startOfDay(start); t <= +end; t += 864e5) { const d = new Date(t); add(d.toDateString(), `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`); }
  }
  for (const o of list) {
    const d = new Date(o.date);
    const key = p === 'today' ? String(d.getHours()) : p === 'year' ? String(d.getMonth()) : p === '90d' ? String(Math.min(12, Math.floor((+d - +start) / (7 * 864e5)))) : startOfDay(d).toDateString();
    const b = buckets.get(key);
    if (!b) continue;
    b[o.channel] += o.total;
    b.total += o.total;
    b.pedidos += 1;
  }
  return Array.from(buckets.values()).map((r) => ({ ...r, online: Math.round(r.online), pdv: Math.round(r.pdv), total: Math.round(r.total) }));
}

export function monthlyComparison(orders: Order[], now = new Date()) {
  const y = now.getFullYear();
  return MONTHS.map((m, i) => {
    const sum = (year: number) => orders.filter((o) => { const d = new Date(o.date); return valid(o) && d.getFullYear() === year && d.getMonth() === i; }).reduce((s, o) => s + o.total, 0);
    return { label: m, atual: Math.round(sum(y)), anterior: Math.round(sum(y - 1)) };
  });
}

export function byCategory(orders: Order[], products: Product[], categories: { id: string; name: string }[]) {
  const map = new Map<string, number>();
  orders.filter(valid).forEach((o) => o.items.forEach((i) => {
    const cat = products.find((p) => p.id === i.productId)?.categoryId ?? 'outros';
    map.set(cat, (map.get(cat) ?? 0) + i.price * i.qty);
  }));
  return categories.map((c) => ({ name: c.name, value: Math.round(map.get(c.id) ?? 0) })).filter((x) => x.value > 0).sort((a, b) => b.value - a.value);
}

export function topProducts(orders: Order[], products: Product[], limit = 5) {
  const map = new Map<string, { qty: number; revenue: number }>();
  orders.filter(valid).forEach((o) => o.items.forEach((i) => {
    const r = map.get(i.productId) ?? { qty: 0, revenue: 0 };
    r.qty += i.qty; r.revenue += i.price * i.qty;
    map.set(i.productId, r);
  }));
  return Array.from(map.entries())
    .map(([id, v]) => ({ product: products.find((p) => p.id === id)!, ...v }))
    .filter((x) => x.product)
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, limit);
}

export function paymentMix(orders: Order[]) {
  const labels: Record<string, string> = { pix: 'PIX', credit: 'Crédito', debit: 'Débito', boleto: 'Boleto', cash: 'Dinheiro', other: 'Outros' };
  const map = new Map<string, number>();
  orders.filter(valid).forEach((o) => o.payments.forEach((p) => map.set(p.method, (map.get(p.method) ?? 0) + p.amount)));
  return Array.from(map.entries()).map(([k, v]) => ({ name: labels[k] ?? k, key: k, value: Math.round(v) })).sort((a, b) => b.value - a.value);
}

export function trafficSources(seedTotal: number) {
  const parts = [
    ['Busca orgânica', 0.31], ['Instagram', 0.24], ['Google Ads', 0.16], ['Direto', 0.13], ['E-mail', 0.07], ['TikTok', 0.05], ['Indicações', 0.04],
  ] as const;
  return parts.map(([name, w]) => ({ name, value: Math.round(seedTotal * w) }));
}

/* ---------------- Financeiro ---------------- */
export function financeMonthly(orders: Order[], finance: FinanceEntry[], now = new Date()) {
  const rows = [] as { label: string; receitas: number; despesas: number; lucro: number; saldo: number; key: string }[];
  let saldo = 48000;
  for (let m = 11; m >= 0; m--) {
    const ref = new Date(now.getFullYear(), now.getMonth() - m, 1);
    const same = (iso: string) => { const d = new Date(iso); return d.getFullYear() === ref.getFullYear() && d.getMonth() === ref.getMonth(); };
    const sales = orders.filter((o) => valid(o) && same(o.date)).reduce((s, o) => s + o.total, 0);
    const other = finance.filter((f) => f.type === 'income' && same(f.date) && f.status === 'paid').reduce((s, f) => s + f.amount, 0);
    const exp = finance.filter((f) => f.type === 'expense' && same(f.date)).reduce((s, f) => s + f.amount, 0);
    const receitas = Math.round(sales + other);
    const despesas = Math.round(exp);
    saldo += receitas - despesas;
    rows.push({ key: `${ref.getFullYear()}-${ref.getMonth()}`, label: `${MONTHS[ref.getMonth()]}/${String(ref.getFullYear()).slice(2)}`, receitas, despesas, lucro: receitas - despesas, saldo: Math.round(saldo) });
  }
  return rows;
}

export function expenseDistribution(finance: FinanceEntry[], from?: Date) {
  const map = new Map<string, number>();
  finance.filter((f) => f.type === 'expense' && (!from || new Date(f.date) >= from)).forEach((f) => map.set(f.category, (map.get(f.category) ?? 0) + f.amount));
  return Array.from(map.entries()).map(([name, value]) => ({ name, value: Math.round(value) })).sort((a, b) => b.value - a.value);
}
