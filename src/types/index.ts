export type ID = string;

export interface Category {
  id: ID;
  slug: string;
  name: string;
  description: string;
  image: string;
  active: boolean;
}

export interface ColorOption { name: string; hex: string }

export interface SeoMeta { title: string; description: string; slug: string; keywords: string; image?: string; alt?: string }

export type ProductStatus = 'active' | 'draft' | 'inactive';

export interface Product {
  id: ID;
  slug: string;
  name: string;
  brand: string;
  categoryId: ID;
  gender: 'feminino' | 'masculino' | 'infantil' | 'unissex';
  price: number;
  promoPrice?: number;
  cost: number;
  stock: number;
  minStock: number;
  sku: string;
  barcode: string;
  sizes: string[];
  colors: ColorOption[];
  images: string[];
  rating: number;
  reviewsCount: number;
  sold: number;
  createdAt: string;
  description: string;
  details: string[];
  status: ProductStatus;
  weight: number;
  dimensions: string;
  supplierId?: ID;
  seo: SeoMeta;
}

export interface Address {
  id: ID;
  label: string;
  recipient: string;
  zip: string;
  street: string;
  number: string;
  complement?: string;
  district: string;
  city: string;
  state: string;
  main?: boolean;
}

export interface Customer {
  id: ID;
  name: string;
  email: string;
  phone: string;
  cpf: string;
  createdAt: string;
  birth?: string;
  addresses: Address[];
  tags: string[];
}

export type Channel = 'online' | 'pdv';
export type OrderStatus = 'pending' | 'paid' | 'preparing' | 'shipped' | 'delivered' | 'cancelled';
export type PaymentMethod = 'pix' | 'credit' | 'debit' | 'boleto' | 'cash' | 'other';

export interface OrderItem {
  productId: ID;
  name: string;
  image: string;
  sku: string;
  qty: number;
  price: number;
  discount: number; // valor total de desconto no item
  size?: string;
  color?: string;
}

export interface PaymentPart { method: PaymentMethod; amount: number; installments?: number }

export interface OrderEvent { status: OrderStatus | 'note'; date: string; note: string }

export interface Order {
  id: ID;
  number: string;
  channel: Channel;
  customerId: ID | null;
  customerName: string;
  date: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  shipping: number;
  total: number;
  payments: PaymentPart[];
  status: OrderStatus;
  shippingMethod?: string;
  carrier?: string;
  tracking?: string;
  address?: Address;
  sellerId?: ID;
  cashSessionId?: ID;
  coupon?: string;
  change?: number;
  notes?: string;
  history: OrderEvent[];
}

export type MovementOrigin = 'online' | 'pdv' | 'manual' | 'supplier';
export type MovementType = 'in' | 'out' | 'adjust';

export interface StockMovement {
  id: ID;
  date: string;
  productId: ID;
  type: MovementType;
  qty: number;
  origin: MovementOrigin;
  note: string;
  user: string;
  ref?: string;
}

export type FinanceType = 'income' | 'expense';
export type FinanceStatus = 'paid' | 'pending' | 'overdue';

export interface FinanceEntry {
  id: ID;
  type: FinanceType;
  description: string;
  category: string;
  amount: number;
  date: string; // competência
  dueDate: string;
  status: FinanceStatus;
  method?: string;
  supplierId?: ID;
}

export interface Campaign {
  id: ID;
  kind: 'campaign' | 'ad';
  name: string;
  title: string;
  description: string;
  banner: string;
  link: string;
  position: 'hero' | 'secondary' | 'sidebar' | 'between' | 'footer' | 'popup';
  start: string;
  end: string;
  impressions: number;
  clicks: number;
  conversions: number;
  budget: number;
  status: 'active' | 'scheduled' | 'paused' | 'ended';
  advertiser?: string;
  cta?: string;
}

export type CouponType = 'percent' | 'fixed' | 'freeship' | 'first';

export interface Coupon {
  id: ID;
  code: string;
  type: CouponType;
  value: number;
  minValue: number;
  uses: number;
  maxUses: number;
  validUntil: string;
  status: 'active' | 'inactive' | 'expired';
  description: string;
}

export interface Review {
  id: ID;
  productId: ID;
  customerName: string;
  rating: number;
  title: string;
  comment: string;
  date: string;
  status: 'approved' | 'pending' | 'rejected';
  reply?: string;
}

export interface Supplier {
  id: ID;
  name: string;
  contact: string;
  email: string;
  phone: string;
  cnpj: string;
  category: string;
  city: string;
  leadTime: number;
  rating: number;
  active: boolean;
}

export type UserRole = 'admin' | 'manager' | 'seller' | 'cashier' | 'marketing';

export interface StaffUser {
  id: ID;
  name: string;
  email: string;
  role: UserRole;
  commission: number; // %
  active: boolean;
  avatar: string;
  goal: number;
  lastAccess: string;
}

export type CashMoveType = 'sale_cash' | 'sale_other' | 'in' | 'withdraw' | 'sangria' | 'suprimento' | 'refund';

export interface CashMove { id: ID; type: CashMoveType; amount: number; note: string; date: string; method?: PaymentMethod; orderId?: ID }

export interface CashSession {
  id: ID;
  operatorId: ID;
  openedAt: string;
  closedAt?: string;
  initial: number;
  notes: string;
  moves: CashMove[];
  informed?: number;
  status: 'open' | 'closed';
}

export interface ShippingMethod { id: ID; name: string; carrier: string; days: string; price: number; freeAbove?: number; active: boolean }
export interface PaymentGateway { id: ID; name: string; methods: string[]; fee: number; active: boolean; sandbox: boolean }

export interface Redirect { id: ID; from: string; to: string; type: 301 | 302; hits: number }

export interface StoreSettings {
  storeName: string;
  legalName: string;
  cnpj: string;
  email: string;
  phone: string;
  whatsapp: string;
  address: string;
  primaryColor: string;
  accentColor: string;
  logoText: string;
  tagline: string;
  instagram: string;
  facebook: string;
  tiktok: string;
  pinterest: string;
  youtube: string;
  maxInstallments: number;
  pixDiscount: number;
  freeShippingAbove: number;
  notifications: Record<string, boolean>;
  policies: { privacy: string; returns: string; terms: string; shipping: string };
  seo: SeoMeta;
}

export interface Notification { id: ID; title: string; body: string; date: string; read: boolean; link?: string; kind: 'order' | 'stock' | 'review' | 'finance' | 'system' }

export interface Activity { id: ID; date: string; user: string; text: string; kind: 'order' | 'product' | 'stock' | 'finance' | 'pdv' | 'marketing' | 'system' }

export interface CartItem { key: string; productId: ID; qty: number; size?: string; color?: string }

export interface PageSeo { id: ID; page: string; path: string; seo: SeoMeta }
