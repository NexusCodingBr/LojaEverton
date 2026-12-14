import type {
  Activity, Address, Campaign, CashSession, Coupon, Customer, FinanceEntry, Notification, Order, OrderItem, OrderStatus,
  PageSeo, PaymentGateway, PaymentMethod, Redirect, Review, ShippingMethod, StaffUser, StockMovement, StoreSettings, Supplier,
} from '@/types';
import { rng, daysAgo, finalPrice } from '@/lib/utils';
import { PRODUCTS, CATEGORIES } from './catalog';
import { u, EDITORIAL } from './images';

const R = rng(20261209);
const pick = <T,>(a: T[]) => a[Math.floor(R() * a.length)];
const between = (a: number, b: number) => a + Math.floor(R() * (b - a + 1));

/* ------------------------------ EQUIPE ------------------------------ */
const av = (n: number) => `https://i.pravatar.cc/120?img=${n}`;
export const STAFF: StaffUser[] = [
  { id: 'u-1', name: 'Everton Albuquerque', email: 'everton@customstore.demo', role: 'admin', commission: 0, active: true, avatar: av(12), goal: 0, lastAccess: daysAgo(0).toISOString() },
  { id: 'u-2', name: 'Camila Duarte', email: 'camila@customstore.demo', role: 'manager', commission: 2, active: true, avatar: av(47), goal: 60000, lastAccess: daysAgo(0).toISOString() },
  { id: 'u-3', name: 'Rafael Monteiro', email: 'rafael@customstore.demo', role: 'seller', commission: 4, active: true, avatar: av(33), goal: 45000, lastAccess: daysAgo(1).toISOString() },
  { id: 'u-4', name: 'Juliana Prado', email: 'juliana@customstore.demo', role: 'seller', commission: 4, active: true, avatar: av(45), goal: 45000, lastAccess: daysAgo(0).toISOString() },
  { id: 'u-5', name: 'Bruno Tavares', email: 'bruno@customstore.demo', role: 'cashier', commission: 1.5, active: true, avatar: av(59), goal: 30000, lastAccess: daysAgo(0).toISOString() },
  { id: 'u-6', name: 'Larissa Nunes', email: 'larissa@customstore.demo', role: 'marketing', commission: 0, active: true, avatar: av(44), goal: 0, lastAccess: daysAgo(2).toISOString() },
  { id: 'u-7', name: 'Diego Ferraz', email: 'diego@customstore.demo', role: 'seller', commission: 3.5, active: false, avatar: av(53), goal: 35000, lastAccess: daysAgo(40).toISOString() },
];
const SELLERS = ['u-3', 'u-4', 'u-5', 'u-2'];

/* ------------------------------ FORNECEDORES ------------------------------ */
export const SUPPLIERS: Supplier[] = [
  { id: 'sup-1', name: 'Têxtil Bellagio Ltda.', contact: 'Marina Costa', email: 'comercial@bellagio.demo', phone: '(11) 3456-7788', cnpj: '12.345.678/0001-90', category: 'Moda feminina', city: 'São Paulo/SP', leadTime: 15, rating: 4.8, active: true },
  { id: 'sup-2', name: 'Confecções Alpha Homme', contact: 'Ricardo Lemos', email: 'vendas@alphahomme.demo', phone: '(47) 3322-1100', cnpj: '23.456.789/0001-01', category: 'Moda masculina', city: 'Blumenau/SC', leadTime: 20, rating: 4.6, active: true },
  { id: 'sup-3', name: 'Mundo Kids Indústria', contact: 'Patrícia Rocha', email: 'pedidos@mundokids.demo', phone: '(19) 3211-4455', cnpj: '34.567.890/0001-12', category: 'Infantil', city: 'Americana/SP', leadTime: 12, rating: 4.5, active: true },
  { id: 'sup-4', name: 'Couros Franca Premium', contact: 'Antônio Mello', email: 'contato@courosfranca.demo', phone: '(16) 3722-8899', cnpj: '45.678.901/0001-23', category: 'Calçados', city: 'Franca/SP', leadTime: 25, rating: 4.9, active: true },
  { id: 'sup-5', name: 'Sneaker Lab Distribuidora', contact: 'Felipe Andrade', email: 'b2b@sneakerlab.demo', phone: '(51) 3030-2020', cnpj: '56.789.012/0001-34', category: 'Tênis', city: 'Novo Hamburgo/RS', leadTime: 18, rating: 4.4, active: true },
  { id: 'sup-6', name: 'Aurum Joias & Relógios', contact: 'Helena Vasconcelos', email: 'atacado@aurum.demo', phone: '(31) 3555-6677', cnpj: '67.890.123/0001-45', category: 'Relógios e acessórios', city: 'Belo Horizonte/MG', leadTime: 30, rating: 4.7, active: true },
  { id: 'sup-7', name: 'Essenza Perfumaria Fina', contact: 'Gustavo Pires', email: 'trade@essenza.demo', phone: '(21) 2555-3344', cnpj: '78.901.234/0001-56', category: 'Perfumes', city: 'Rio de Janeiro/RJ', leadTime: 10, rating: 4.8, active: true },
  { id: 'sup-8', name: 'Maison Bolsas Artesanais', contact: 'Sofia Ribeiro', email: 'loja@maisonbolsas.demo', phone: '(54) 3211-9090', cnpj: '89.012.345/0001-67', category: 'Bolsas', city: 'Caxias do Sul/RS', leadTime: 22, rating: 4.6, active: true },
];

/* ------------------------------ CLIENTES ------------------------------ */
const CITIES: [string, string, string][] = [
  ['São Paulo', 'SP', 'Jardins'], ['Rio de Janeiro', 'RJ', 'Leblon'], ['Belo Horizonte', 'MG', 'Savassi'], ['Curitiba', 'PR', 'Batel'],
  ['Porto Alegre', 'RS', 'Moinhos de Vento'], ['Florianópolis', 'SC', 'Jurerê'], ['Brasília', 'DF', 'Asa Sul'], ['Salvador', 'BA', 'Barra'],
  ['Recife', 'PE', 'Boa Viagem'], ['Campinas', 'SP', 'Cambuí'], ['Goiânia', 'GO', 'Setor Bueno'], ['Fortaleza', 'CE', 'Meireles'],
];
const STREETS = ['Rua Oscar Freire', 'Av. Atlântica', 'Rua Pernambuco', 'Av. Batel', 'Rua Padre Chagas', 'Av. dos Búzios', 'SQS 308', 'Av. Oceânica', 'Rua dos Navegantes', 'Rua Coronel Quirino', 'Av. T-10', 'Av. Beira-Mar'];
const NAMES = [
  'Ana Beatriz Lima', 'Mariana Albuquerque', 'Fernanda Costa', 'Lucas Martins', 'Gabriel Souza', 'Isabela Ferreira', 'Pedro Henrique Alves',
  'Beatriz Carvalho', 'Thiago Ribeiro', 'Juliana Mendes', 'Rafaela Gomes', 'Carolina Barros', 'Eduardo Pacheco', 'Letícia Moura',
  'Gustavo Teixeira', 'Amanda Rocha', 'Vinícius Cardoso', 'Natália Freitas', 'Bruna Azevedo', 'Felipe Nogueira', 'Larissa Pinto',
  'Rodrigo Siqueira', 'Helena Duarte', 'Marcelo Vieira',
];
const emailOf = (n: string) => n.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/\s+/g, '.') + '@email.demo';
const cpfOf = (i: number) => {
  const b = String(100000000 + i * 37171).slice(0, 9);
  return `${b.slice(0, 3)}.${b.slice(3, 6)}.${b.slice(6, 9)}-${String((i * 13) % 100).padStart(2, '0')}`;
};

export const CUSTOMERS: Customer[] = NAMES.map((name, i) => {
  const [city, state, district] = CITIES[i % CITIES.length];
  const addr: Address = {
    id: `a-${i + 1}-1`, label: 'Casa', recipient: name, zip: `${String(10000 + i * 3713).slice(0, 5)}-${String(100 + i * 7).slice(0, 3)}`,
    street: STREETS[i % STREETS.length], number: String(between(10, 2500)), complement: i % 3 === 0 ? `Apto ${between(11, 182)}` : '',
    district, city, state, main: true,
  };
  const addresses = [addr];
  if (i % 4 === 0) addresses.push({ ...addr, id: `a-${i + 1}-2`, label: 'Trabalho', street: 'Av. Paulista', number: String(between(100, 2000)), complement: `Conj. ${between(10, 99)}`, district: 'Bela Vista', city: 'São Paulo', state: 'SP', zip: '01310-100', main: false });
  return {
    id: `c-${String(i + 1).padStart(3, '0')}`,
    name,
    email: emailOf(name),
    phone: `(${11 + (i % 8) * 10}) 9${between(1000, 9999)}-${between(1000, 9999)}`,
    cpf: cpfOf(i + 1),
    createdAt: daysAgo(between(20, 720)).toISOString(),
    birth: `${1975 + (i % 25)}-${String((i % 12) + 1).padStart(2, '0')}-${String((i % 27) + 1).padStart(2, '0')}`,
    addresses,
    tags: i % 5 === 0 ? ['VIP'] : i % 7 === 0 ? ['Atacado'] : [],
  };
});

/* ------------------------------ PEDIDOS ------------------------------ */
const CARRIERS = [
  { name: 'Correios SEDEX', method: 'Expressa' },
  { name: 'Jadlog Express', method: 'Expressa' },
  { name: 'Loggi', method: 'Econômica' },
  { name: 'Correios PAC', method: 'Econômica' },
];

const onlinePayment = (): PaymentMethod => { const r = R(); return r < 0.42 ? 'pix' : r < 0.9 ? 'credit' : 'boleto'; };
const pdvPayment = (): PaymentMethod => { const r = R(); return r < 0.25 ? 'cash' : r < 0.55 ? 'pix' : r < 0.75 ? 'debit' : 'credit'; };

function statusFor(daysOld: number, channel: 'online' | 'pdv'): OrderStatus {
  if (channel === 'pdv') return R() < 0.02 ? 'cancelled' : 'delivered';
  if (R() < 0.035) return 'cancelled';
  if (daysOld > 9) return 'delivered';
  if (daysOld > 5) return R() < 0.6 ? 'delivered' : 'shipped';
  if (daysOld > 2) return pick(['shipped', 'preparing', 'paid'] as OrderStatus[]);
  return pick(['pending', 'paid', 'paid', 'preparing'] as OrderStatus[]);
}

function historyFor(status: OrderStatus, date: Date, channel: 'online' | 'pdv') {
  const h: Order['history'] = [];
  const at = (hours: number) => new Date(date.getTime() + hours * 3600_000).toISOString();
  if (channel === 'pdv') {
    h.push({ status: 'paid', date: date.toISOString(), note: 'Venda presencial registrada no PDV' });
    h.push({ status: 'delivered', date: at(0.05), note: 'Produto entregue ao cliente na loja' });
    if (status === 'cancelled') h.push({ status: 'cancelled', date: at(2), note: 'Venda estornada no caixa' });
    return h;
  }
  h.push({ status: 'pending', date: date.toISOString(), note: 'Pedido recebido pela loja virtual' });
  const flow: OrderStatus[] = ['paid', 'preparing', 'shipped', 'delivered'];
  const notes: Record<string, string> = { paid: 'Pagamento aprovado', preparing: 'Pedido em separação no estoque', shipped: 'Pedido enviado à transportadora', delivered: 'Pedido entregue ao destinatário' };
  const hrs = [0.4, 20, 44, 120];
  if (status === 'cancelled') { h.push({ status: 'cancelled', date: at(6), note: 'Pedido cancelado — pagamento não confirmado' }); return h; }
  const idx = flow.indexOf(status);
  for (let i = 0; i <= idx; i++) h.push({ status: flow[i], date: at(hrs[i]), note: notes[flow[i]] });
  return h;
}

const ACTIVE = PRODUCTS.filter((p) => p.status === 'active');
// pesos: produtos mais vendidos aparecem mais
const WEIGHTED: typeof ACTIVE = ACTIVE.flatMap((p) => Array(Math.max(1, Math.round(p.sold / 60))).fill(p));

const NOW = new Date();
export const ORDERS: Order[] = [];
let seq = 10420;

for (let d = 364; d >= 0; d--) {
  const day = daysAgo(d, NOW);
  const month = day.getMonth();
  const season = [0.85, 0.75, 0.85, 0.9, 1.15, 1.05, 0.95, 1.0, 0.95, 1.05, 1.45, 1.6][month];
  const growth = 0.7 + (364 - d) / 364 * 0.5;
  const base = 2.1 * season * growth;
  const count = Math.max(0, Math.round(base + (R() - 0.5) * 2.2));
  for (let k = 0; k < count; k++) {
    const channel: 'online' | 'pdv' = R() < 0.66 ? 'online' : 'pdv';
    const date = new Date(day);
    date.setHours(channel === 'pdv' ? between(10, 20) : between(7, 23), between(0, 59), between(0, 59));
    if (d === 0 && date > NOW) date.setTime(NOW.getTime() - between(5, 300) * 60_000);
    const nItems = R() < 0.6 ? 1 : R() < 0.75 ? 2 : 3;
    const items: OrderItem[] = [];
    for (let j = 0; j < nItems; j++) {
      const p = pick(WEIGHTED);
      if (items.some((x) => x.productId === p.id)) continue;
      const qty = R() < 0.85 ? 1 : 2;
      const price = finalPrice(p);
      items.push({ productId: p.id, name: p.name, image: p.images[0], sku: p.sku, qty, price, discount: 0, size: pick(p.sizes), color: pick(p.colors).name });
    }
    const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
    const customer = channel === 'pdv' && R() < 0.4 ? null : pick(CUSTOMERS);
    const method = channel === 'online' ? onlinePayment() : pdvPayment();
    let discount = 0;
    let coupon: string | undefined;
    if (channel === 'online' && R() < 0.22) { coupon = pick(['CUSTOM10', 'BEMVINDO15', 'VIP20']); discount = Math.round(subtotal * (coupon === 'VIP20' ? 0.2 : coupon === 'BEMVINDO15' ? 0.15 : 0.1)); }
    if (channel === 'pdv' && R() < 0.25) discount = Math.round(subtotal * 0.05);
    if (method === 'pix' && channel === 'online') discount += Math.round((subtotal - discount) * 0.05);
    const carrier = pick(CARRIERS);
    const shipping = channel === 'online' ? (subtotal > 499 ? 0 : carrier.method === 'Expressa' ? 39.9 : 24.9) : 0;
    const total = Math.round((subtotal - discount + shipping) * 100) / 100;
    const daysOld = d;
    const status = statusFor(daysOld, channel);
    const cashGiven = method === 'cash' ? Math.ceil(total / 50) * 50 : 0;
    const order: Order = {
      id: `o-${seq}`,
      number: channel === 'online' ? `#CST-${seq}` : `#PDV-${seq}`,
      channel,
      customerId: customer?.id ?? null,
      customerName: customer?.name ?? 'Consumidor não identificado',
      date: date.toISOString(),
      items,
      subtotal,
      discount,
      shipping,
      total,
      payments: [{ method, amount: total, installments: method === 'credit' ? pick([1, 2, 3, 4, 6, 10]) : undefined }],
      status,
      shippingMethod: channel === 'online' ? carrier.method : 'Retirada na loja',
      carrier: channel === 'online' ? carrier.name : undefined,
      tracking: channel === 'online' && ['shipped', 'delivered'].includes(status) ? `LM${between(100000000, 999999999)}BR` : undefined,
      address: channel === 'online' && customer ? customer.addresses[0] : undefined,
      sellerId: channel === 'pdv' ? pick(SELLERS) : undefined,
      coupon,
      change: cashGiven ? Math.round((cashGiven - total) * 100) / 100 : undefined,
      history: historyFor(status, date, channel),
    };
    ORDERS.push(order);
    seq++;
  }
}
ORDERS.sort((a, b) => +new Date(b.date) - +new Date(a.date));

/* ------------------------------ CAIXA (sessões anteriores) ------------------------------ */
export const CASH_SESSIONS: CashSession[] = [];
for (let d = 6; d >= 1; d--) {
  const day = daysAgo(d, NOW);
  const dayOrders = ORDERS.filter((o) => o.channel === 'pdv' && new Date(o.date).toDateString() === day.toDateString());
  const opened = new Date(day); opened.setHours(9, 50, 0, 0);
  const closed = new Date(day); closed.setHours(20, 15, 0, 0);
  const operatorId = d % 2 ? 'u-5' : 'u-4';
  const sid = `cx-${d}`;
  const moves: CashSession['moves'] = dayOrders.filter((o) => o.status !== 'cancelled').map((o) => ({
    id: `mv-${o.id}`, type: o.payments[0].method === 'cash' ? 'sale_cash' : 'sale_other', amount: o.total, note: `Venda ${o.number}`, date: o.date, method: o.payments[0].method, orderId: o.id,
  }));
  dayOrders.forEach((o) => (o.cashSessionId = sid));
  moves.push({ id: `mv-s-${d}`, type: 'suprimento', amount: 100, note: 'Reforço de troco', date: new Date(opened.getTime() + 3 * 3600_000).toISOString() });
  moves.push({ id: `mv-g-${d}`, type: 'sangria', amount: 300, note: 'Sangria para cofre', date: new Date(opened.getTime() + 7 * 3600_000).toISOString() });
  if (d % 3 === 0) moves.push({ id: `mv-w-${d}`, type: 'withdraw', amount: 45, note: 'Compra de material de limpeza', date: new Date(opened.getTime() + 5 * 3600_000).toISOString() });
  const cashIn = moves.filter((m) => m.type === 'sale_cash' || m.type === 'suprimento' || m.type === 'in').reduce((s, m) => s + m.amount, 0);
  const cashOut = moves.filter((m) => ['withdraw', 'sangria', 'refund'].includes(m.type)).reduce((s, m) => s + m.amount, 0);
  const expected = 200 + cashIn - cashOut;
  CASH_SESSIONS.push({
    id: sid, operatorId, openedAt: opened.toISOString(), closedAt: closed.toISOString(), initial: 200, notes: 'Abertura padrão', moves,
    informed: Math.round((expected + (d === 4 ? -12.5 : d === 2 ? 5 : 0)) * 100) / 100, status: 'closed',
  });
}

/* ------------------------------ ESTOQUE ------------------------------ */
export const MOVEMENTS: StockMovement[] = [];
ORDERS.filter((o) => +NOW - +new Date(o.date) < 21 * 86400_000 && o.status !== 'cancelled').forEach((o) => {
  o.items.forEach((it, j) => MOVEMENTS.push({
    id: `sm-${o.id}-${j}`, date: o.date, productId: it.productId, type: 'out', qty: it.qty, origin: o.channel, note: `Venda ${o.number}`, user: o.channel === 'pdv' ? (STAFF.find((s) => s.id === o.sellerId)?.name ?? 'PDV') : 'Loja virtual', ref: o.id,
  }));
});
[3, 7, 11, 15, 19].forEach((d, i) => {
  const p = ACTIVE[(i * 9) % ACTIVE.length];
  MOVEMENTS.push({ id: `sm-in-${i}`, date: daysAgo(d, NOW).toISOString(), productId: p.id, type: 'in', qty: between(10, 40), origin: 'supplier', note: `NF-e ${between(10000, 99999)} — ${SUPPLIERS.find((s) => s.id === p.supplierId)?.name}`, user: 'Camila Duarte' });
});
[2, 9, 16].forEach((d, i) => {
  const p = ACTIVE[(i * 13 + 4) % ACTIVE.length];
  MOVEMENTS.push({ id: `sm-adj-${i}`, date: daysAgo(d, NOW).toISOString(), productId: p.id, type: 'adjust', qty: -between(1, 3), origin: 'manual', note: pick(['Avaria identificada no inventário', 'Divergência de contagem', 'Peça para vitrine']), user: 'Camila Duarte' });
});
MOVEMENTS.sort((a, b) => +new Date(b.date) - +new Date(a.date));

/* ------------------------------ FINANCEIRO ------------------------------ */
export const FINANCE: FinanceEntry[] = [];
let fid = 1;
const addF = (e: Omit<FinanceEntry, 'id'>) => FINANCE.push({ id: `f-${fid++}`, ...e });
for (let m = 11; m >= 0; m--) {
  const ref = new Date(NOW.getFullYear(), NOW.getMonth() - m, 1);
  const monthRevenue = ORDERS.filter((o) => { const d = new Date(o.date); return o.status !== 'cancelled' && d.getMonth() === ref.getMonth() && d.getFullYear() === ref.getFullYear(); }).reduce((s, o) => s + o.total, 0);
  const isCurrent = m === 0;
  const due = (day: number) => new Date(ref.getFullYear(), ref.getMonth(), day).toISOString();
  const st = (day: number): FinanceEntry['status'] => (!isCurrent ? 'paid' : day < NOW.getDate() ? (day % 2 ? 'paid' : 'overdue') : 'pending');
  const r = (v: number) => Math.round(v * 100) / 100;
  addF({ type: 'expense', description: 'Aluguel loja Jardins', category: 'Aluguel', amount: 12500, date: due(5), dueDate: due(5), status: isCurrent ? 'paid' : 'paid', method: 'Boleto' });
  addF({ type: 'expense', description: 'Folha de pagamento', category: 'Funcionários', amount: r(26800 + between(0, 2400)), date: due(5), dueDate: due(5), status: isCurrent ? 'paid' : 'paid', method: 'Transferência' });
  addF({ type: 'expense', description: 'Reposição de mercadorias', category: 'Mercadorias', amount: r(monthRevenue * 0.36), date: due(10), dueDate: due(10), status: st(10), method: 'Boleto', supplierId: pick(SUPPLIERS).id });
  addF({ type: 'expense', description: 'Energia elétrica', category: 'Energia', amount: r(1500 + between(0, 700)), date: due(12), dueDate: due(12), status: st(12), method: 'Débito automático' });
  addF({ type: 'expense', description: 'Internet fibra + telefonia', category: 'Internet', amount: 389.9, date: due(15), dueDate: due(15), status: st(15), method: 'Débito automático' });
  addF({ type: 'expense', description: 'Campanhas Meta & Google', category: 'Anúncios', amount: r(3800 + between(0, 2600)), date: due(18), dueDate: due(18), status: st(18), method: 'Cartão corporativo' });
  addF({ type: 'expense', description: 'Agência de marketing', category: 'Marketing', amount: 4200, date: due(20), dueDate: due(20), status: st(20), method: 'Transferência' });
  addF({ type: 'expense', description: 'Fretes e logística reversa', category: 'Frete', amount: r(monthRevenue * 0.025 + 600), date: due(22), dueDate: due(22), status: st(22), method: 'Boleto' });
  addF({ type: 'expense', description: 'Embalagens personalizadas', category: 'Embalagens', amount: r(900 + between(0, 800)), date: due(8), dueDate: due(8), status: st(8), method: 'PIX' });
  addF({ type: 'expense', description: 'Taxas de gateway e adquirência', category: 'Taxas', amount: r(monthRevenue * 0.028), date: due(25), dueDate: due(25), status: st(25), method: 'Retenção' });
  addF({ type: 'expense', description: 'Simples Nacional (DAS)', category: 'Impostos', amount: r(monthRevenue * 0.062), date: due(20), dueDate: due(20), status: st(20), method: 'Boleto' });
  if (m % 3 === 0) addF({ type: 'income', description: 'Venda atacado — parceiro multimarcas', category: 'Atacado', amount: r(6000 + between(0, 5000)), date: due(14), dueDate: due(14 + 30 > 28 ? 28 : 14), status: isCurrent ? 'pending' : 'paid', method: 'Boleto' });
  if (m % 4 === 1) addF({ type: 'income', description: 'Locação de espaço para evento', category: 'Outros', amount: 2500, date: due(9), dueDate: due(9), status: 'paid', method: 'PIX' });
}
// contas futuras
const next = (dd: number) => { const x = new Date(NOW); x.setDate(x.getDate() + dd); return x.toISOString(); };
addF({ type: 'expense', description: 'Coleção Verão — Têxtil Bellagio (parcela 2/3)', category: 'Fornecedores', amount: 18400, date: next(3), dueDate: next(3), status: 'pending', method: 'Boleto', supplierId: 'sup-1' });
addF({ type: 'expense', description: 'Couros Franca — pedido 8821', category: 'Fornecedores', amount: 9600, date: next(8), dueDate: next(8), status: 'pending', method: 'Boleto', supplierId: 'sup-4' });
addF({ type: 'expense', description: '13º salário — 2ª parcela', category: 'Funcionários', amount: 14200, date: next(11), dueDate: next(11), status: 'pending', method: 'Transferência' });
addF({ type: 'expense', description: 'Seguro patrimonial anual', category: 'Outros', amount: 3480, date: next(16), dueDate: next(16), status: 'pending', method: 'Boleto' });
addF({ type: 'income', description: 'Recebíveis cartão — antecipação', category: 'Cartão', amount: 22850, date: next(2), dueDate: next(2), status: 'pending', method: 'Adquirente' });
addF({ type: 'income', description: 'Recebíveis cartão — lote semanal', category: 'Cartão', amount: 17320, date: next(9), dueDate: next(9), status: 'pending', method: 'Adquirente' });
addF({ type: 'income', description: 'Boletos a compensar', category: 'Boleto', amount: 4190, date: next(1), dueDate: next(1), status: 'pending', method: 'Banco' });

export const EXPENSE_CATEGORIES = ['Fornecedores', 'Mercadorias', 'Funcionários', 'Marketing', 'Anúncios', 'Frete', 'Embalagens', 'Aluguel', 'Energia', 'Internet', 'Taxas', 'Impostos', 'Outros'];
export const INCOME_CATEGORIES = ['Atacado', 'Cartão', 'Boleto', 'Serviços', 'Outros'];

/* ------------------------------ MARKETING ------------------------------ */
export const CAMPAIGNS: Campaign[] = [
  { id: 'cp-1', kind: 'campaign', name: 'Coleção Alto Verão 2027', title: 'Alto Verão 2027', description: 'Leveza, linho e cores solares na nova coleção.', banner: EDITORIAL.heroWoman, link: '/loja/categoria/feminino', position: 'hero', start: daysAgo(12).toISOString(), end: next(40), impressions: 184320, clicks: 7412, conversions: 312, budget: 8000, status: 'active', cta: 'Descobrir coleção' },
  { id: 'cp-2', kind: 'campaign', name: 'Black Friday CustomStore', title: 'Black Friday', description: 'Até 40% off em peças selecionadas.', banner: EDITORIAL.heroWoman2, link: '/loja/ofertas', position: 'hero', start: daysAgo(20).toISOString(), end: daysAgo(10).toISOString(), impressions: 412900, clicks: 22140, conversions: 1180, budget: 15000, status: 'ended', cta: 'Ver ofertas' },
  { id: 'cp-3', kind: 'campaign', name: 'Natal Sofisticado', title: 'Presentes de Natal', description: 'Relógios, perfumes e joias para presentear.', banner: EDITORIAL.watches, link: '/loja/categoria/relogios', position: 'secondary', start: daysAgo(5).toISOString(), end: next(16), impressions: 96540, clicks: 4210, conversions: 198, budget: 6000, status: 'active', cta: 'Presentear' },
  { id: 'cp-4', kind: 'campaign', name: 'Essenciais Masculinos', title: 'Homem Moderno', description: 'Alfaiataria e básicos premium.', banner: EDITORIAL.heroMan, link: '/loja/categoria/masculino', position: 'secondary', start: daysAgo(30).toISOString(), end: next(5), impressions: 120880, clicks: 3920, conversions: 141, budget: 4500, status: 'active', cta: 'Comprar agora' },
  { id: 'cp-5', kind: 'campaign', name: 'Sneakers Week', title: 'Sneakers Week', description: 'Os tênis mais desejados da temporada.', banner: EDITORIAL.sneakers, link: '/loja/categoria/tenis', position: 'between', start: next(10), end: next(17), impressions: 0, clicks: 0, conversions: 0, budget: 3500, status: 'scheduled', cta: 'Ver tênis' },
  { id: 'cp-6', kind: 'campaign', name: 'Fragrâncias de Inverno', title: 'Fragrâncias', description: 'Notas amadeiradas para noites frias.', banner: EDITORIAL.perfume, link: '/loja/categoria/perfumes', position: 'between', start: daysAgo(120).toISOString(), end: daysAgo(60).toISOString(), impressions: 88410, clicks: 2650, conversions: 97, budget: 3000, status: 'ended', cta: 'Explorar' },
  { id: 'ad-1', kind: 'ad', name: 'Café CustomStore — Brunch', title: 'Café CustomStore', description: 'Brunch artesanal no mezanino da loja. Sábados e domingos.', banner: u(106, 1200), link: 'https://cafe-customstore.demo', position: 'between', start: daysAgo(15).toISOString(), end: next(45), impressions: 38400, clicks: 1290, conversions: 210, budget: 0, status: 'active', advertiser: 'Café CustomStore (negócio próprio)', cta: 'Reservar mesa' },
  { id: 'ad-2', kind: 'ad', name: 'Atelier de Ajustes', title: 'Atelier de Ajustes', description: 'Ajustes de alfaiataria em até 48h para clientes CustomStore.', banner: u(62, 1200), link: '/loja/conta', position: 'sidebar', start: daysAgo(40).toISOString(), end: next(60), impressions: 21500, clicks: 860, conversions: 95, budget: 0, status: 'active', advertiser: 'Serviço próprio', cta: 'Agendar' },
  { id: 'ad-3', kind: 'ad', name: 'Personal Stylist', title: 'Consultoria de Estilo', description: 'Sessões com personal stylist. Primeira consulta gratuita.', banner: u(63, 1200), link: '/loja', position: 'footer', start: daysAgo(3).toISOString(), end: next(30), impressions: 9200, clicks: 412, conversions: 38, budget: 0, status: 'paused', advertiser: 'Serviço próprio', cta: 'Saiba mais' },
];

export const COUPONS: Coupon[] = [
  { id: 'cu-1', code: 'CUSTOM10', type: 'percent', value: 10, minValue: 0, uses: 842, maxUses: 5000, validUntil: next(60), status: 'active', description: '10% em todo o site' },
  { id: 'cu-2', code: 'BEMVINDO15', type: 'first', value: 15, minValue: 199, uses: 431, maxUses: 0, validUntil: next(365), status: 'active', description: '15% na primeira compra' },
  { id: 'cu-3', code: 'VIP20', type: 'percent', value: 20, minValue: 800, uses: 129, maxUses: 500, validUntil: next(30), status: 'active', description: 'Clientes VIP — 20% acima de R$ 800' },
  { id: 'cu-4', code: 'FRETEGRATIS', type: 'freeship', value: 0, minValue: 199, uses: 1204, maxUses: 0, validUntil: next(90), status: 'active', description: 'Frete grátis acima de R$ 199' },
  { id: 'cu-5', code: 'DESCONTO50', type: 'fixed', value: 50, minValue: 350, uses: 318, maxUses: 1000, validUntil: next(20), status: 'active', description: 'R$ 50 off acima de R$ 350' },
  { id: 'cu-6', code: 'NATAL100', type: 'fixed', value: 100, minValue: 900, uses: 54, maxUses: 300, validUntil: next(16), status: 'active', description: 'R$ 100 off no Natal' },
  { id: 'cu-7', code: 'BLACK40', type: 'percent', value: 40, minValue: 0, uses: 2210, maxUses: 2500, validUntil: daysAgo(10).toISOString(), status: 'expired', description: 'Black Friday 2026' },
  { id: 'cu-8', code: 'ANIVER25', type: 'percent', value: 25, minValue: 300, uses: 76, maxUses: 0, validUntil: next(180), status: 'inactive', description: 'Cupom de aniversário do cliente' },
  { id: 'cu-9', code: 'PDV5', type: 'percent', value: 5, minValue: 0, uses: 512, maxUses: 0, validUntil: next(365), status: 'active', description: 'Desconto padrão no balcão' },
];

/* ------------------------------ AVALIAÇÕES ------------------------------ */
const REVIEW_TXT: [number, string, string][] = [
  [5, 'Perfeito!', 'Qualidade impecável, caimento perfeito e entrega antes do prazo. Embalagem linda.'],
  [5, 'Superou expectativas', 'O tecido é ainda mais bonito pessoalmente. Já quero outras cores.'],
  [4, 'Muito bom', 'Gostei bastante, só achei a forma um pouco pequena. Recomendo pegar um número acima.'],
  [5, 'Atendimento excelente', 'Tive dúvida no tamanho e a equipe me ajudou pelo WhatsApp. Produto maravilhoso.'],
  [4, 'Bonito e confortável', 'Peça de ótima qualidade, entrega rápida. Só a cor é levemente diferente da foto.'],
  [3, 'Razoável', 'O produto é bom, mas a entrega atrasou dois dias.'],
  [5, 'Virou meu favorito', 'Uso quase todos os dias. Acabamento de marca de luxo.'],
];
export const REVIEWS: Review[] = Array.from({ length: 42 }, (_, i) => {
  const [rating, title, comment] = REVIEW_TXT[i % REVIEW_TXT.length];
  return {
    id: `rv-${i + 1}`, productId: ACTIVE[(i * 5) % ACTIVE.length].id, customerName: NAMES[(i * 3) % NAMES.length],
    rating, title, comment, date: daysAgo(between(0, 120)).toISOString(), status: i < 6 ? 'pending' : i % 13 === 0 ? 'rejected' : 'approved',
    reply: i % 4 === 0 && i >= 6 ? 'Obrigada pelo carinho! Ficamos felizes em fazer parte do seu estilo. — Equipe CustomStore' : undefined,
  };
});

/* ------------------------------ FRETE / PAGAMENTOS ------------------------------ */
export const SHIPPING: ShippingMethod[] = [
  { id: 'sh-1', name: 'Econômica', carrier: 'Correios PAC', days: '6 a 9 dias úteis', price: 24.9, freeAbove: 499, active: true },
  { id: 'sh-2', name: 'Expressa', carrier: 'Correios SEDEX', days: '2 a 4 dias úteis', price: 39.9, freeAbove: 999, active: true },
  { id: 'sh-3', name: 'Expressa Jadlog', carrier: 'Jadlog Express', days: '3 a 5 dias úteis', price: 34.9, active: true },
  { id: 'sh-4', name: 'Entrega no mesmo dia', carrier: 'Loggi', days: 'Hoje até 22h (capitais)', price: 49.9, active: true },
  { id: 'sh-5', name: 'Retirar na loja', carrier: 'CustomStore Jardins', days: 'Pronto em 2 horas', price: 0, active: true },
];

export const GATEWAYS: PaymentGateway[] = [
  { id: 'gw-1', name: 'PIX (Banco demonstrativo)', methods: ['PIX'], fee: 0.99, active: true, sandbox: true },
  { id: 'gw-2', name: 'Gateway de Cartões (sandbox)', methods: ['Crédito', 'Débito'], fee: 3.49, active: true, sandbox: true },
  { id: 'gw-3', name: 'Boleto Bancário (sandbox)', methods: ['Boleto'], fee: 2.9, active: true, sandbox: true },
  { id: 'gw-4', name: 'Carteiras digitais', methods: ['Apple Pay', 'Google Pay'], fee: 3.2, active: false, sandbox: true },
  { id: 'gw-5', name: 'Maquininha PDV (simulada)', methods: ['Crédito', 'Débito', 'Contactless'], fee: 1.99, active: true, sandbox: true },
];

/* ------------------------------ CONFIGURAÇÕES / SEO ------------------------------ */
export const SETTINGS: StoreSettings = {
  storeName: 'CustomStore',
  legalName: 'CustomStore Moda e Acessórios Ltda. (demonstração)',
  cnpj: '00.000.000/0001-00',
  email: 'atendimento@customstore.demo',
  phone: '(11) 3000-0000',
  whatsapp: '(11) 99000-0000',
  address: 'Rua Oscar Freire, 1000 — Jardins, São Paulo/SP — 01426-000',
  primaryColor: '#0e0e10',
  accentColor: '#b8965a',
  logoText: 'CUSTOMSTORE',
  tagline: 'Fashion · Since 2012',
  instagram: '@customstore',
  facebook: 'facebook.com/customstorefashion',
  tiktok: '@customstorefashion',
  pinterest: 'pinterest.com/customstore',
  youtube: 'youtube.com/@customstore',
  maxInstallments: 10,
  pixDiscount: 5,
  freeShippingAbove: 499,
  notifications: { newOrder: true, lowStock: true, newReview: true, dailyReport: false, cashClosing: true, paymentFailed: true },
  policies: {
    privacy: 'Seus dados são tratados conforme a LGPD e utilizados apenas para processar pedidos e melhorar sua experiência.',
    returns: 'Primeira troca grátis em até 30 dias. Devoluções por arrependimento em até 7 dias após o recebimento.',
    terms: 'Ao utilizar este site você concorda com os termos de uso. Este é um ambiente de demonstração.',
    shipping: 'Enviamos para todo o Brasil. Frete grátis em compras acima de R$ 499.',
  },
  seo: {
    title: 'CustomStore | Moda Premium, Relógios, Perfumes e Acessórios',
    description: 'Descubra a nova coleção CustomStore: alfaiataria, vestidos, tênis, relógios, perfumes e bolsas com entrega para todo o Brasil e parcelamento em até 10x.',
    slug: '',
    keywords: 'moda feminina, moda masculina, relógios, perfumes, bolsas de couro, loja de roupas premium',
    image: EDITORIAL.heroWoman,
    alt: 'Coleção CustomStore',
  },
};

export const PAGE_SEO: PageSeo[] = [
  { id: 'ps-1', page: 'Sobre nós', path: '/loja/sobre', seo: { title: 'Sobre a CustomStore', description: 'Conheça a história da CustomStore, curadoria de moda premium desde 2012.', slug: 'sobre', keywords: 'sobre, história, customstore' } },
  { id: 'ps-2', page: 'Trocas e devoluções', path: '/loja/trocas', seo: { title: 'Trocas e Devoluções | CustomStore', description: 'Primeira troca grátis em até 30 dias. Veja como solicitar.', slug: 'trocas', keywords: 'trocas, devolução' } },
  { id: 'ps-3', page: 'Contato', path: '/loja/contato', seo: { title: 'Fale com a CustomStore', description: 'Atendimento por WhatsApp, e-mail e telefone.', slug: 'contato', keywords: 'contato, atendimento' } },
  { id: 'ps-4', page: 'Ofertas', path: '/loja/ofertas', seo: { title: 'Ofertas | CustomStore', description: 'Peças selecionadas com até 40% de desconto.', slug: 'ofertas', keywords: 'ofertas, promoção, desconto' } },
];

export const CATEGORY_SEO = CATEGORIES.map((c) => ({ id: c.id, seo: { title: `${c.name} | CustomStore`, description: c.description, slug: c.slug, keywords: `${c.name.toLowerCase()}, moda, customstore` } }));

export const REDIRECTS: Redirect[] = [
  { id: 'rd-1', from: '/colecao-verao-2025', to: '/loja/categoria/feminino', type: 301, hits: 1240 },
  { id: 'rd-2', from: '/produtos/relogio-classic', to: '/loja/produto/relogio-classic-rose-36mm', type: 301, hits: 312 },
  { id: 'rd-3', from: '/black-friday', to: '/loja/ofertas', type: 302, hits: 5890 },
  { id: 'rd-4', from: '/masc', to: '/loja/categoria/masculino', type: 301, hits: 88 },
];

/* ------------------------------ NOTIFICAÇÕES / ATIVIDADES ------------------------------ */
const recentOnline = ORDERS.filter((o) => o.channel === 'online').slice(0, 3);
export const NOTIFICATIONS: Notification[] = [
  ...recentOnline.map((o, i) => ({ id: `n-o-${i}`, title: `Novo pedido ${o.number}`, body: `${o.customerName} — ${o.items.length} item(ns)`, date: o.date, read: i > 0, link: `/admin/pedidos/${o.id}`, kind: 'order' as const })),
  { id: 'n-s-1', title: 'Estoque baixo', body: 'Relógio Diver Black 300 está com 1 unidade', date: daysAgo(0).toISOString(), read: false, link: '/admin/estoque', kind: 'stock' },
  { id: 'n-r-1', title: 'Nova avaliação aguardando moderação', body: '6 avaliações pendentes', date: daysAgo(1).toISOString(), read: false, link: '/admin/avaliacoes', kind: 'review' },
  { id: 'n-f-1', title: 'Conta a vencer', body: 'Coleção Verão — Têxtil Bellagio vence em 3 dias', date: daysAgo(1).toISOString(), read: true, link: '/admin/financeiro', kind: 'finance' },
];

export const ACTIVITIES: Activity[] = [
  ...ORDERS.slice(0, 5).map((o, i) => ({ id: `ac-o-${i}`, date: o.date, user: o.channel === 'pdv' ? (STAFF.find((s) => s.id === o.sellerId)?.name ?? 'PDV') : 'Loja virtual', text: o.channel === 'pdv' ? `Venda presencial ${o.number} registrada` : `Novo pedido ${o.number} recebido`, kind: (o.channel === 'pdv' ? 'pdv' : 'order') as Activity['kind'] })),
  { id: 'ac-1', date: daysAgo(0).toISOString(), user: 'Camila Duarte', text: 'Atualizou o preço de Vestido Longo Seda Rubi', kind: 'product' },
  { id: 'ac-2', date: daysAgo(1).toISOString(), user: 'Larissa Nunes', text: 'Ativou a campanha Natal Sofisticado', kind: 'marketing' },
  { id: 'ac-3', date: daysAgo(2).toISOString(), user: 'Camila Duarte', text: 'Registrou entrada de 24 unidades (NF-e 48211)', kind: 'stock' },
  { id: 'ac-4', date: daysAgo(2).toISOString(), user: 'Everton Albuquerque', text: 'Pagou conta Energia elétrica', kind: 'finance' },
];
