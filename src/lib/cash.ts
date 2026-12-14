import type { CashSession, Order } from '@/types';

export function cashSummary(s: CashSession, orders: Order[]) {
  const sum = (types: string[]) => s.moves.filter((m) => types.includes(m.type)).reduce((a, m) => a + m.amount, 0);
  const sales = s.moves.filter((m) => m.type === 'sale_cash' || m.type === 'sale_other');
  const by = (methods: string[]) => sales.filter((m) => methods.includes(m.method ?? '')).reduce((a, m) => a + m.amount, 0);
  const cashSales = sum(['sale_cash']);
  const entries = sum(['in', 'suprimento']);
  const exits = sum(['withdraw', 'sangria', 'refund']);
  const expected = s.initial + cashSales + entries - exits;
  const orderIds = new Set(sales.map((m) => m.orderId).filter(Boolean));
  const sessionOrders = orders.filter((o) => orderIds.has(o.id));
  return {
    initial: s.initial,
    totalSold: sales.reduce((a, m) => a + m.amount, 0),
    cashSales,
    pix: by(['pix']),
    card: by(['credit', 'debit']),
    credit: by(['credit']),
    debit: by(['debit']),
    other: by(['other']),
    entries,
    exits,
    sangria: sum(['sangria']),
    suprimento: sum(['suprimento']),
    withdraw: sum(['withdraw']),
    refund: sum(['refund']),
    expected,
    informed: s.informed,
    diff: s.informed !== undefined ? s.informed - expected : undefined,
    salesCount: orderIds.size,
    discounts: sessionOrders.reduce((a, o) => a + o.discount, 0),
  };
}
