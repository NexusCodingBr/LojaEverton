import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import type {
  Activity, Campaign, CartItem, CashMove, CashSession, Category, Coupon, Customer, FinanceEntry, Notification, Order,
  OrderStatus, PageSeo, PaymentGateway, Product, Redirect, Review, ShippingMethod, StaffUser, StockMovement, StoreSettings, Supplier,
  Channel, MovementOrigin, PaymentPart, OrderItem, Address,
} from '@/types';
import { CATEGORIES, PRODUCTS } from '@/data/catalog';
import * as seed from '@/data/seed';
import { uid } from '@/lib/utils';

export interface CheckoutInput {
  channel: Channel;
  customerId: string | null;
  customerName: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  payments: PaymentPart[];
  shippingMethod?: string;
  carrier?: string;
  address?: Address;
  sellerId?: string;
  coupon?: string;
  change?: number;
  notes?: string;
}

interface Data {
  products: Product[];
  categories: Category[];
  customers: Customer[];
  orders: Order[];
  movements: StockMovement[];
  finance: FinanceEntry[];
  campaigns: Campaign[];
  coupons: Coupon[];
  reviews: Review[];
  suppliers: Supplier[];
  staff: StaffUser[];
  shipping: ShippingMethod[];
  gateways: PaymentGateway[];
  settings: StoreSettings;
  pageSeo: PageSeo[];
  categorySeo: typeof seed.CATEGORY_SEO;
  redirects: Redirect[];
  cashSessions: CashSession[];
  notifications: Notification[];
  activities: Activity[];
  // loja
  cart: CartItem[];
  cartCoupon: string | null;
  favorites: string[];
  customerId: string | null; // cliente logado (demo)
  recent: string[];
  // admin
  adminLogged: boolean;
  currentOperator: string;
  sidebarCollapsed: boolean;
}

interface Actions {
  // loja
  addToCart: (productId: string, qty?: number, size?: string, color?: string) => void;
  setCartQty: (key: string, qty: number) => void;
  removeFromCart: (key: string) => void;
  clearCart: () => void;
  setCartCoupon: (c: string | null) => void;
  toggleFavorite: (id: string) => void;
  pushRecent: (id: string) => void;
  loginCustomer: (email: string) => Customer | null;
  registerCustomer: (c: Omit<Customer, 'id' | 'createdAt' | 'addresses' | 'tags'>) => Customer;
  logoutCustomer: () => void;
  // pedidos
  createOrder: (input: CheckoutInput) => Order;
  setOrderStatus: (id: string, status: OrderStatus, note?: string) => void;
  // catálogo
  upsertProduct: (p: Product) => void;
  deleteProduct: (id: string) => void;
  upsertCategory: (c: Category) => void;
  deleteCategory: (id: string) => void;
  // estoque
  moveStock: (productId: string, type: StockMovement['type'], qty: number, origin: MovementOrigin, note: string, user?: string) => void;
  // clientes
  upsertCustomer: (c: Customer) => void;
  // financeiro
  upsertFinance: (f: FinanceEntry) => void;
  deleteFinance: (id: string) => void;
  // marketing
  upsertCampaign: (c: Campaign) => void;
  deleteCampaign: (id: string) => void;
  upsertCoupon: (c: Coupon) => void;
  deleteCoupon: (id: string) => void;
  upsertReview: (r: Review) => void;
  deleteReview: (id: string) => void;
  upsertSupplier: (s: Supplier) => void;
  deleteSupplier: (id: string) => void;
  upsertStaff: (s: StaffUser) => void;
  upsertShipping: (s: ShippingMethod) => void;
  upsertGateway: (g: PaymentGateway) => void;
  updateSettings: (s: Partial<StoreSettings>) => void;
  upsertPageSeo: (p: PageSeo) => void;
  setCategorySeo: (id: string, seo: Data['categorySeo'][number]['seo']) => void;
  upsertRedirect: (r: Redirect) => void;
  deleteRedirect: (id: string) => void;
  // caixa
  openCash: (operatorId: string, initial: number, notes: string) => void;
  addCashMove: (m: Omit<CashMove, 'id' | 'date'>) => void;
  closeCash: (informed: number) => CashSession | undefined;
  setOperator: (id: string) => void;
  // geral
  markNotificationsRead: () => void;
  log: (text: string, kind: Activity['kind'], user?: string) => void;
  setAdminLogged: (v: boolean) => void;
  toggleSidebar: () => void;
  resetDemo: () => void;
}

const initial = (): Data => ({
  products: structuredClone(PRODUCTS),
  categories: structuredClone(CATEGORIES),
  customers: structuredClone(seed.CUSTOMERS),
  orders: structuredClone(seed.ORDERS),
  movements: structuredClone(seed.MOVEMENTS),
  finance: structuredClone(seed.FINANCE),
  campaigns: structuredClone(seed.CAMPAIGNS),
  coupons: structuredClone(seed.COUPONS),
  reviews: structuredClone(seed.REVIEWS),
  suppliers: structuredClone(seed.SUPPLIERS),
  staff: structuredClone(seed.STAFF),
  shipping: structuredClone(seed.SHIPPING),
  gateways: structuredClone(seed.GATEWAYS),
  settings: structuredClone(seed.SETTINGS),
  pageSeo: structuredClone(seed.PAGE_SEO),
  categorySeo: structuredClone(seed.CATEGORY_SEO),
  redirects: structuredClone(seed.REDIRECTS),
  cashSessions: structuredClone(seed.CASH_SESSIONS),
  notifications: structuredClone(seed.NOTIFICATIONS),
  activities: structuredClone(seed.ACTIVITIES),
  cart: [],
  cartCoupon: null,
  favorites: ['p-001', 'p-032', 'p-042'],
  customerId: null,
  recent: [],
  adminLogged: true,
  currentOperator: 'u-5',
  sidebarCollapsed: false,
});

const upsert = <T extends { id: string }>(list: T[], item: T) =>
  list.some((x) => x.id === item.id) ? list.map((x) => (x.id === item.id ? item : x)) : [item, ...list];

let orderSeq = 0;

export const useStore = create<Data & Actions>()(
  persist(
    (set, get) => ({
      ...initial(),

      addToCart: (productId, qty = 1, size, color) =>
        set((s) => {
          const key = `${productId}|${size ?? ''}|${color ?? ''}`;
          const ex = s.cart.find((c) => c.key === key);
          return { cart: ex ? s.cart.map((c) => (c.key === key ? { ...c, qty: c.qty + qty } : c)) : [...s.cart, { key, productId, qty, size, color }] };
        }),
      setCartQty: (key, qty) => set((s) => ({ cart: s.cart.map((c) => (c.key === key ? { ...c, qty: Math.max(1, qty) } : c)) })),
      removeFromCart: (key) => set((s) => ({ cart: s.cart.filter((c) => c.key !== key) })),
      clearCart: () => set({ cart: [], cartCoupon: null }),
      setCartCoupon: (c) => set({ cartCoupon: c }),
      toggleFavorite: (id) => set((s) => ({ favorites: s.favorites.includes(id) ? s.favorites.filter((f) => f !== id) : [...s.favorites, id] })),
      pushRecent: (id) => set((s) => ({ recent: [id, ...s.recent.filter((r) => r !== id)].slice(0, 12) })),
      loginCustomer: (email) => {
        const c = get().customers.find((x) => x.email.toLowerCase() === email.toLowerCase().trim()) ?? get().customers[0];
        set({ customerId: c.id });
        return c;
      },
      registerCustomer: (c) => {
        const cust: Customer = { ...c, id: uid('c-'), createdAt: new Date().toISOString(), addresses: [], tags: ['Novo'] };
        set((s) => ({ customers: [cust, ...s.customers], customerId: cust.id }));
        get().log(`Novo cliente cadastrado: ${cust.name}`, 'system', 'Loja virtual');
        return cust;
      },
      logoutCustomer: () => set({ customerId: null }),

      createOrder: (input) => {
        const s = get();
        orderSeq++;
        const maxNum = Math.max(...s.orders.map((o) => Number(o.number.replace(/\D/g, '')) || 0), 10000);
        const n = maxNum + 1;
        const now = new Date().toISOString();
        const status: OrderStatus = input.channel === 'pdv' ? 'delivered' : input.payments[0]?.method === 'boleto' ? 'pending' : 'paid';
        const order: Order = {
          id: `o-${n}-${orderSeq}`,
          number: input.channel === 'pdv' ? `#PDV-${n}` : `#CST-${n}`,
          channel: input.channel,
          customerId: input.customerId,
          customerName: input.customerName,
          date: now,
          items: input.items,
          subtotal: input.subtotal,
          discount: input.discount,
          shipping: input.shipping,
          total: input.total,
          payments: input.payments,
          status,
          shippingMethod: input.shippingMethod,
          carrier: input.carrier,
          address: input.address,
          sellerId: input.sellerId,
          coupon: input.coupon,
          change: input.change,
          notes: input.notes,
          cashSessionId: input.channel === 'pdv' ? s.cashSessions.find((c) => c.status === 'open')?.id : undefined,
          history:
            input.channel === 'pdv'
              ? [{ status: 'paid', date: now, note: 'Venda presencial registrada no PDV' }, { status: 'delivered', date: now, note: 'Produto entregue ao cliente na loja' }]
              : [{ status: 'pending', date: now, note: 'Pedido recebido pela loja virtual' }, ...(status === 'paid' ? [{ status: 'paid' as const, date: now, note: 'Pagamento aprovado (simulação)' }] : [])],
        };
        const user = input.channel === 'pdv' ? s.staff.find((u) => u.id === input.sellerId)?.name ?? 'PDV' : 'Loja virtual';
        const movements: StockMovement[] = input.items.map((it, i) => ({
          id: uid('sm-'), date: now, productId: it.productId, type: 'out', qty: it.qty, origin: input.channel, note: `Venda ${order.number}`, user, ref: order.id,
        }));
        const products = s.products.map((p) => {
          const sold = input.items.filter((i) => i.productId === p.id).reduce((a, i) => a + i.qty, 0);
          return sold ? { ...p, stock: Math.max(0, p.stock - sold), sold: p.sold + sold } : p;
        });
        let cashSessions = s.cashSessions;
        if (input.channel === 'pdv') {
          const open = s.cashSessions.find((c) => c.status === 'open');
          if (open) {
            const moves: CashMove[] = input.payments.map((p) => ({
              id: uid('mv-'), type: p.method === 'cash' ? 'sale_cash' : 'sale_other', amount: p.method === 'cash' ? p.amount : p.amount, note: `Venda ${order.number}`, date: now, method: p.method, orderId: order.id,
            }));
            cashSessions = s.cashSessions.map((c) => (c.id === open.id ? { ...c, moves: [...c.moves, ...moves] } : c));
          }
        }
        const coupons = input.coupon ? s.coupons.map((c) => (c.code === input.coupon ? { ...c, uses: c.uses + 1 } : c)) : s.coupons;
        const lowNotifs: Notification[] = products
          .filter((p) => input.items.some((i) => i.productId === p.id) && p.stock <= p.minStock)
          .map((p) => ({ id: uid('n-'), title: p.stock === 0 ? 'Produto esgotado' : 'Estoque baixo', body: `${p.name} — ${p.stock} un.`, date: now, read: false, link: '/admin/estoque', kind: 'stock' as const }));
        set({
          orders: [order, ...s.orders],
          products,
          movements: [...movements, ...s.movements],
          cashSessions,
          coupons,
          notifications: [
            { id: uid('n-'), title: input.channel === 'pdv' ? `Venda PDV ${order.number}` : `Novo pedido ${order.number}`, body: `${order.customerName} — ${order.items.length} item(ns)`, date: now, read: false, link: `/admin/pedidos/${order.id}`, kind: 'order' as const },
            ...lowNotifs,
            ...s.notifications,
          ].slice(0, 40),
        });
        get().log(input.channel === 'pdv' ? `Venda presencial ${order.number} registrada` : `Novo pedido ${order.number} recebido`, input.channel === 'pdv' ? 'pdv' : 'order', user);
        return order;
      },
      setOrderStatus: (id, status, note) =>
        set((s) => {
          const o = s.orders.find((x) => x.id === id);
          if (!o) return {};
          const labels: Record<OrderStatus, string> = { pending: 'Aguardando pagamento', paid: 'Pagamento aprovado', preparing: 'Pedido em separação', shipped: 'Pedido enviado à transportadora', delivered: 'Pedido entregue', cancelled: 'Pedido cancelado' };
          const now = new Date().toISOString();
          const updated: Order = {
            ...o,
            status,
            tracking: status === 'shipped' && !o.tracking ? `LM${Math.floor(100000000 + Math.random() * 899999999)}BR` : o.tracking,
            history: [...o.history, { status, date: now, note: note || labels[status] }],
          };
          // cancelamento devolve estoque
          let products = s.products;
          let movements = s.movements;
          if (status === 'cancelled' && o.status !== 'cancelled') {
            products = s.products.map((p) => {
              const q = o.items.filter((i) => i.productId === p.id).reduce((a, i) => a + i.qty, 0);
              return q ? { ...p, stock: p.stock + q } : p;
            });
            movements = [...o.items.map((it) => ({ id: uid('sm-'), date: now, productId: it.productId, type: 'in' as const, qty: it.qty, origin: 'manual' as const, note: `Estorno — cancelamento ${o.number}`, user: 'Everton Albuquerque', ref: o.id })), ...s.movements];
          }
          return { orders: s.orders.map((x) => (x.id === id ? updated : x)), products, movements };
        }),

      upsertProduct: (p) => set((s) => ({ products: upsert(s.products, p) })),
      deleteProduct: (id) => set((s) => ({ products: s.products.filter((p) => p.id !== id) })),
      upsertCategory: (c) => set((s) => ({ categories: upsert(s.categories, c) })),
      deleteCategory: (id) => set((s) => ({ categories: s.categories.filter((c) => c.id !== id) })),

      moveStock: (productId, type, qty, origin, note, user = 'Everton Albuquerque') =>
        set((s) => {
          const delta = type === 'in' ? Math.abs(qty) : type === 'out' ? -Math.abs(qty) : qty;
          const mv: StockMovement = { id: uid('sm-'), date: new Date().toISOString(), productId, type, qty: type === 'adjust' ? qty : Math.abs(qty), origin, note, user };
          return {
            products: s.products.map((p) => (p.id === productId ? { ...p, stock: Math.max(0, p.stock + delta) } : p)),
            movements: [mv, ...s.movements],
          };
        }),

      upsertCustomer: (c) => set((s) => ({ customers: upsert(s.customers, c) })),
      upsertFinance: (f) => set((s) => ({ finance: upsert(s.finance, f) })),
      deleteFinance: (id) => set((s) => ({ finance: s.finance.filter((f) => f.id !== id) })),
      upsertCampaign: (c) => set((s) => ({ campaigns: upsert(s.campaigns, c) })),
      deleteCampaign: (id) => set((s) => ({ campaigns: s.campaigns.filter((c) => c.id !== id) })),
      upsertCoupon: (c) => set((s) => ({ coupons: upsert(s.coupons, c) })),
      deleteCoupon: (id) => set((s) => ({ coupons: s.coupons.filter((c) => c.id !== id) })),
      upsertReview: (r) => set((s) => ({ reviews: upsert(s.reviews, r) })),
      deleteReview: (id) => set((s) => ({ reviews: s.reviews.filter((r) => r.id !== id) })),
      upsertSupplier: (x) => set((s) => ({ suppliers: upsert(s.suppliers, x) })),
      deleteSupplier: (id) => set((s) => ({ suppliers: s.suppliers.filter((x) => x.id !== id) })),
      upsertStaff: (x) => set((s) => ({ staff: upsert(s.staff, x) })),
      upsertShipping: (x) => set((s) => ({ shipping: upsert(s.shipping, x) })),
      upsertGateway: (x) => set((s) => ({ gateways: upsert(s.gateways, x) })),
      updateSettings: (x) => set((s) => ({ settings: { ...s.settings, ...x } })),
      upsertPageSeo: (p) => set((s) => ({ pageSeo: upsert(s.pageSeo, p) })),
      setCategorySeo: (id, seo) => set((s) => ({ categorySeo: s.categorySeo.map((c) => (c.id === id ? { ...c, seo } : c)) })),
      upsertRedirect: (r) => set((s) => ({ redirects: upsert(s.redirects, r) })),
      deleteRedirect: (id) => set((s) => ({ redirects: s.redirects.filter((r) => r.id !== id) })),

      openCash: (operatorId, initialValue, notes) =>
        set((s) => ({
          cashSessions: [{ id: uid('cx-'), operatorId, openedAt: new Date().toISOString(), initial: initialValue, notes, moves: [], status: 'open' }, ...s.cashSessions],
          currentOperator: operatorId,
        })),
      addCashMove: (m) =>
        set((s) => ({
          cashSessions: s.cashSessions.map((c) => (c.status === 'open' ? { ...c, moves: [...c.moves, { ...m, id: uid('mv-'), date: new Date().toISOString() }] } : c)),
        })),
      closeCash: (informed) => {
        const open = get().cashSessions.find((c) => c.status === 'open');
        if (!open) return undefined;
        const closed: CashSession = { ...open, status: 'closed', closedAt: new Date().toISOString(), informed };
        set((s) => ({ cashSessions: s.cashSessions.map((c) => (c.id === open.id ? closed : c)) }));
        return closed;
      },
      setOperator: (id) => set({ currentOperator: id }),

      markNotificationsRead: () => set((s) => ({ notifications: s.notifications.map((n) => ({ ...n, read: true })) })),
      log: (text, kind, user = 'Everton Albuquerque') =>
        set((s) => ({ activities: [{ id: uid('ac-'), date: new Date().toISOString(), user, text, kind }, ...s.activities].slice(0, 60) })),
      setAdminLogged: (v) => set({ adminLogged: v }),
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      resetDemo: () => set(initial()),
    }),
    {
      name: 'customstore-demo-v1',
      storage: createJSONStorage(() => localStorage),
      version: 1,
    },
  ),
);

// helpers
export const useProduct = (id?: string) => useStore((s) => s.products.find((p) => p.id === id));
export const getOpenCash = () => useStore.getState().cashSessions.find((c) => c.status === 'open');
