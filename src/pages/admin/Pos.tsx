import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowLeft, Barcode, Search, Minus, Plus, Trash2, User, UserPlus, X, Percent, StickyNote, Banknote, QrCode, CreditCard, Wallet, Printer,
  CheckCircle2, Lock, Unlock, Calculator, ScanLine, History, Clock, Receipt, Tag, LayoutGrid,
} from 'lucide-react';
import { useStore } from '@/store/useStore';
import { Avatar, Badge, Button, Field, Input, Modal, Select, Textarea, Tabs } from '@/components/ui';
import { ProLogo } from '@/components/store/Logo';
import { ThermalReceipt } from '@/components/admin/Receipt';
import { CustomerModal } from './Customers';
import { brl, cn, fdate, finalPrice, ftime } from '@/lib/utils';
import { PAYMENT } from '@/lib/labels';
import { cashSummary } from '@/lib/cash';
import { toast } from '@/store/toast';
import type { Order, PaymentMethod, PaymentPart, Product } from '@/types';

interface Line { key: string; product: Product; qty: number; size?: string; color?: string; discount: number }
type Disc = { type: '%' | 'R$'; value: number };

export default function Pos() {
  const products = useStore((s) => s.products);
  const categories = useStore((s) => s.categories);
  const customers = useStore((s) => s.customers);
  const staff = useStore((s) => s.staff);
  const orders = useStore((s) => s.orders);
  const sessions = useStore((s) => s.cashSessions);
  const operator = useStore((s) => s.currentOperator);
  const setOperator = useStore((s) => s.setOperator);
  const openCash = useStore((s) => s.openCash);
  const createOrder = useStore((s) => s.createOrder);
  const upsertCustomer = useStore((s) => s.upsertCustomer);
  const session = sessions.find((s) => s.status === 'open');

  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [lines, setLines] = useState<Line[]>([]);
  const [customerId, setCustomerId] = useState<string | null>(null);
  const [sellerId, setSellerId] = useState(operator);
  const [totalDisc, setTotalDisc] = useState<Disc>({ type: '%', value: 0 });
  const [notes, setNotes] = useState('');
  const [variant, setVariant] = useState<Product | null>(null);
  const [custOpen, setCustOpen] = useState(false);
  const [newCust, setNewCust] = useState(false);
  const [discOpen, setDiscOpen] = useState<string | 'total' | null>(null);
  const [notesOpen, setNotesOpen] = useState(false);
  const [payOpen, setPayOpen] = useState(false);
  const [receipt, setReceipt] = useState<Order | null>(null);
  const [openCashModal, setOpenCashModal] = useState(false);
  const [mobileCart, setMobileCart] = useState(false);
  const [clock, setClock] = useState(new Date());
  const searchRef = useRef<HTMLInputElement>(null);

  useEffect(() => { const t = setInterval(() => setClock(new Date()), 30000); return () => clearInterval(t); }, []);
  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === 'F2') { e.preventDefault(); if (lines.length) setPayOpen(true); }
      if (e.key === 'F4') { e.preventDefault(); searchRef.current?.focus(); }
      if (e.key === 'F8') { e.preventDefault(); scan(); }
    };
    window.addEventListener('keydown', h);
    return () => window.removeEventListener('keydown', h);
  });

  const sellable = useMemo(() => products.filter((p) => p.status === 'active'), [products]);
  const grid = useMemo(() => {
    const t = q.toLowerCase().trim();
    return sellable.filter((p) => (!cat || p.categoryId === cat) && (!t || p.name.toLowerCase().includes(t) || p.sku.toLowerCase().includes(t) || p.barcode.includes(t) || p.brand.toLowerCase().includes(t)));
  }, [sellable, q, cat]);

  const subtotal = lines.reduce((s, l) => s + finalPrice(l.product) * l.qty, 0);
  const itemDisc = lines.reduce((s, l) => s + l.discount, 0);
  const afterItems = subtotal - itemDisc;
  const globalDisc = totalDisc.type === '%' ? Math.round(afterItems * (totalDisc.value / 100) * 100) / 100 : Math.min(totalDisc.value, afterItems);
  const total = Math.max(0, Math.round((afterItems - globalDisc) * 100) / 100);
  const count = lines.reduce((s, l) => s + l.qty, 0);
  const customer = customers.find((c) => c.id === customerId);
  const sellers = staff.filter((s) => s.active && ['seller', 'cashier', 'manager', 'admin'].includes(s.role));

  const inCart = (pid: string) => lines.filter((l) => l.product.id === pid).reduce((s, l) => s + l.qty, 0);

  const add = (p: Product, size?: string, color?: string) => {
    if (!session) { setOpenCashModal(true); return toast.error('Caixa fechado', 'Abra o caixa para iniciar as vendas.'); }
    if (inCart(p.id) >= p.stock) return toast.error('Estoque insuficiente', `${p.name}: ${p.stock} un. disponíveis`);
    if (!size && (p.sizes.length > 1 || p.colors.length > 1)) { setVariant(p); return; }
    const s = size ?? p.sizes[0]; const c = color ?? p.colors[0]?.name;
    const key = `${p.id}|${s}|${c}`;
    setLines((ls) => ls.some((l) => l.key === key) ? ls.map((l) => (l.key === key ? { ...l, qty: l.qty + 1 } : l)) : [...ls, { key, product: p, qty: 1, size: s, color: c, discount: 0 }]);
  };

  const scan = () => {
    const pool = sellable.filter((p) => p.stock > 0);
    const p = pool[Math.floor(Math.random() * pool.length)];
    toast.info('Leitura de código simulada', `${p.barcode} · ${p.name}`);
    add(p, p.sizes[Math.floor(p.sizes.length / 2)], p.colors[0]?.name);
  };

  const onSearchEnter = () => {
    const t = q.trim();
    const exact = sellable.find((p) => p.barcode === t || p.sku.toLowerCase() === t.toLowerCase());
    if (exact) { add(exact); setQ(''); return; }
    if (grid.length === 1) { add(grid[0]); setQ(''); }
  };

  const reset = () => { setLines([]); setCustomerId(null); setTotalDisc({ type: '%', value: 0 }); setNotes(''); };

  const finish = (payments: PaymentPart[], change: number) => {
    const order = createOrder({
      channel: 'pdv',
      customerId,
      customerName: customer?.name ?? 'Consumidor não identificado',
      items: lines.map((l) => ({ productId: l.product.id, name: l.product.name, image: l.product.images[0], sku: l.product.sku, qty: l.qty, price: finalPrice(l.product), discount: l.discount, size: l.size, color: l.color })),
      subtotal,
      discount: Math.round((itemDisc + globalDisc) * 100) / 100,
      shipping: 0,
      total,
      payments,
      shippingMethod: 'Retirada na loja',
      sellerId,
      change: change || undefined,
      notes: notes || undefined,
    });
    setPayOpen(false);
    setReceipt(order);
    reset();
    toast.success('Venda concluída!', `${order.number} · ${brl(order.total)}`);
  };

  const sessionSum = session ? cashSummary(session, orders) : null;
  const opName = staff.find((s) => s.id === (session?.operatorId ?? operator))?.name ?? '—';

  const cartPanel = (
    <div className="flex h-full flex-col bg-white">
      {/* cliente */}
      <div className="border-b border-line p-4">
        <button onClick={() => setCustOpen(true)} className="flex w-full items-center gap-3 rounded-xl border border-dashed border-line p-3 text-left transition hover:border-ink">
          {customer ? <Avatar name={customer.name} size={36} /> : <span className="flex h-9 w-9 items-center justify-center rounded-full bg-mist"><User className="h-4 w-4 text-graphite" /></span>}
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-medium">{customer?.name ?? 'Consumidor não identificado'}</span>
            <span className="block text-xs text-graphite">{customer ? `CPF ${customer.cpf}` : 'Toque para identificar o cliente (F6)'}</span>
          </span>
          {customer ? <X className="h-4 w-4 text-neutral-400 hover:text-red-600" onClick={(e) => { e.stopPropagation(); setCustomerId(null); }} /> : <UserPlus className="h-4 w-4 text-graphite" />}
        </button>
        <div className="mt-3 flex items-center gap-2 text-xs">
          <span className="text-graphite">Vendedor(a):</span>
          <select value={sellerId} onChange={(e) => setSellerId(e.target.value)} className="flex-1 rounded-lg border border-line bg-white px-2 py-1.5 text-xs">{sellers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</select>
        </div>
      </div>
      {/* itens */}
      <div className="flex-1 overflow-y-auto p-3 scrollbar-thin">
        {!lines.length ? (
          <div className="flex h-full flex-col items-center justify-center px-6 text-center text-sm text-graphite">
            <ScanLine className="mb-3 h-10 w-10 text-line" />
            <p className="font-medium text-ink">Nenhum item na venda</p>
            <p className="mt-1 text-xs">Leia o código de barras, busque pelo nome/SKU ou toque em um produto.</p>
          </div>
        ) : (
          <ul className="space-y-2">
            {lines.map((l) => (
              <li key={l.key} className="animate-fadeUp rounded-xl border border-line p-2.5">
                <div className="flex gap-3">
                  <img src={l.product.images[0]} className="h-14 w-12 rounded-lg object-cover" alt="" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-sm font-medium">{l.product.name}</p>
                    <p className="text-[11px] text-graphite">{l.product.sku} · {[l.size, l.color].filter(Boolean).join(' · ')}</p>
                    <div className="mt-1.5 flex items-center justify-between">
                      <div className="flex items-center rounded-lg border border-line">
                        <button className="p-1 hover:bg-mist" onClick={() => setLines((ls) => ls.map((x) => (x.key === l.key ? { ...x, qty: Math.max(1, x.qty - 1) } : x)))}><Minus className="h-3 w-3" /></button>
                        <span className="w-7 text-center text-xs font-semibold">{l.qty}</span>
                        <button className="p-1 hover:bg-mist" onClick={() => { if (inCart(l.product.id) >= l.product.stock) return toast.error('Estoque insuficiente'); setLines((ls) => ls.map((x) => (x.key === l.key ? { ...x, qty: x.qty + 1 } : x))); }}><Plus className="h-3 w-3" /></button>
                      </div>
                      <div className="text-right">
                        {l.discount > 0 && <p className="text-[10px] text-emerald-700">-{brl(l.discount)}</p>}
                        <p className="text-sm font-semibold">{brl(finalPrice(l.product) * l.qty - l.discount)}</p>
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1">
                    <button title="Remover" onClick={() => setLines((ls) => ls.filter((x) => x.key !== l.key))} className="rounded-md p-1 text-neutral-400 hover:bg-red-50 hover:text-red-600"><Trash2 className="h-3.5 w-3.5" /></button>
                    <button title="Desconto no item" onClick={() => setDiscOpen(l.key)} className={cn('rounded-md p-1 hover:bg-mist', l.discount ? 'text-emerald-700' : 'text-neutral-400')}><Percent className="h-3.5 w-3.5" /></button>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
      {/* totais */}
      <div className="border-t border-line bg-mist/50 p-4">
        <div className="mb-3 flex gap-2">
          <Button size="xs" variant="outline" icon={<Tag className="h-3 w-3" />} onClick={() => setDiscOpen('total')} disabled={!lines.length}>Desconto total</Button>
          <Button size="xs" variant="outline" icon={<StickyNote className="h-3 w-3" />} onClick={() => setNotesOpen(true)}>{notes ? 'Obs. ✓' : 'Observações'}</Button>
          <Button size="xs" variant="ghost" className="ml-auto text-red-600" onClick={reset} disabled={!lines.length}>Limpar</Button>
        </div>
        <dl className="space-y-1 text-sm">
          <div className="flex justify-between"><dt className="text-graphite">Subtotal ({count} {count === 1 ? 'item' : 'itens'})</dt><dd>{brl(subtotal)}</dd></div>
          {itemDisc > 0 && <div className="flex justify-between text-emerald-700"><dt>Descontos nos itens</dt><dd>- {brl(itemDisc)}</dd></div>}
          {globalDisc > 0 && <div className="flex justify-between text-emerald-700"><dt>Desconto no total ({totalDisc.type === '%' ? `${totalDisc.value}%` : 'R$'})</dt><dd>- {brl(globalDisc)}</dd></div>}
          <div className="flex items-baseline justify-between pt-1"><dt className="font-semibold">Total</dt><dd className="text-3xl font-bold tracking-tight">{brl(total)}</dd></div>
        </dl>
        <Button block size="lg" variant="gold" className="mt-3 h-14 text-base" disabled={!lines.length} onClick={() => setPayOpen(true)}>Finalizar venda <kbd className="ml-2 rounded bg-black/10 px-1.5 text-xs">F2</kbd></Button>
      </div>
    </div>
  );

  return (
    <div className="flex h-screen flex-col bg-[#f1f0ec]">
      {/* top bar */}
      <header className="flex h-16 shrink-0 items-center gap-3 bg-ink px-4 text-white">
        <Link to="/admin" className="flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm text-white/70 hover:bg-white/10 hover:text-white"><ArrowLeft className="h-4 w-4" /><span className="hidden sm:inline">Painel</span></Link>
        <ProLogo collapsed />
        <div className="hidden leading-tight sm:block"><p className="text-sm font-semibold">PDV · Frente de caixa</p><p className="text-[11px] text-white/50">CustomStore Jardins · Caixa 01</p></div>
        <div className="ml-auto flex items-center gap-2">
          <span className="hidden items-center gap-1.5 text-xs text-white/60 md:flex"><Clock className="h-3.5 w-3.5" />{fdate(clock.toISOString())} {ftime(clock.toISOString())}</span>
          {session ? (
            <Link to="/admin/caixa" className="flex items-center gap-2 rounded-lg bg-emerald-500/15 px-3 py-1.5 text-xs text-emerald-300 hover:bg-emerald-500/25"><Unlock className="h-3.5 w-3.5" /><span className="hidden sm:inline">Caixa aberto · {opName.split(' ')[0]} ·</span> {brl(sessionSum!.expected)}</Link>
          ) : (
            <button onClick={() => setOpenCashModal(true)} className="flex items-center gap-2 rounded-lg bg-red-500/15 px-3 py-1.5 text-xs text-red-300 hover:bg-red-500/25"><Lock className="h-3.5 w-3.5" /> Caixa fechado — abrir</button>
          )}
          <Link to="/admin/caixa" className="hidden rounded-lg p-2 text-white/70 hover:bg-white/10 hover:text-white sm:block" title="Caixa e relatórios"><Calculator className="h-4 w-4" /></Link>
          <Link to="/admin/pedidos" className="hidden rounded-lg p-2 text-white/70 hover:bg-white/10 hover:text-white sm:block" title="Histórico de vendas"><History className="h-4 w-4" /></Link>
        </div>
      </header>

      <div className="flex min-h-0 flex-1">
        {/* catálogo */}
        <section className="flex min-w-0 flex-1 flex-col">
          <div className="space-y-3 p-4">
            <div className="flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-neutral-400" />
                <input ref={searchRef} autoFocus value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && onSearchEnter()} placeholder="Buscar por nome, SKU ou código de barras (F4)" className="h-12 w-full rounded-xl border border-line bg-white pl-11 pr-4 text-[15px] shadow-sm focus:border-ink" />
              </div>
              <Button size="lg" variant="primary" className="h-12" icon={<Barcode className="h-5 w-5" />} onClick={scan}><span className="hidden md:inline">Ler código</span> <kbd className="ml-1 hidden rounded bg-white/15 px-1.5 text-[10px] md:inline">F8</kbd></Button>
            </div>
            <div className="no-scrollbar flex gap-2 overflow-x-auto">
              <button onClick={() => setCat('')} className={cn('flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-sm font-medium transition', !cat ? 'bg-ink text-white' : 'bg-white text-graphite hover:text-ink')}><LayoutGrid className="h-4 w-4" />Todos</button>
              {categories.map((c) => <button key={c.id} onClick={() => setCat(c.id)} className={cn('shrink-0 rounded-full px-4 py-2 text-sm font-medium transition', cat === c.id ? 'bg-ink text-white' : 'bg-white text-graphite hover:text-ink')}>{c.name}</button>)}
            </div>
          </div>
          <div className="flex-1 overflow-y-auto px-4 pb-24 scrollbar-thin lg:pb-4">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5">
              {grid.map((p) => {
                const available = p.stock - inCart(p.id);
                return (
                  <button key={p.id} onClick={() => add(p)} disabled={available <= 0} className="group overflow-hidden rounded-2xl bg-white text-left shadow-sm ring-1 ring-line transition hover:-translate-y-0.5 hover:shadow-lift hover:ring-ink disabled:opacity-50">
                    <div className="relative aspect-[4/3] overflow-hidden bg-mist">
                      <img src={p.images[0].replace('w=1000', 'w=400').replace('h=1250', 'h=300')} alt="" loading="lazy" className="h-full w-full object-cover transition duration-500 group-hover:scale-105" />
                      <span className={cn('absolute right-2 top-2 rounded-full px-2 py-0.5 text-[10px] font-semibold', available <= 0 ? 'bg-red-600 text-white' : available <= p.minStock ? 'bg-amber-400 text-ink' : 'bg-white/90 text-ink')}>{available <= 0 ? 'Sem estoque' : `${available} un.`}</span>
                      {inCart(p.id) > 0 && <span className="absolute left-2 top-2 flex h-6 min-w-6 items-center justify-center rounded-full bg-gold px-1.5 text-xs font-bold text-ink">{inCart(p.id)}</span>}
                    </div>
                    <div className="p-3">
                      <p className="line-clamp-1 text-sm font-medium">{p.name}</p>
                      <p className="text-[11px] text-graphite">{p.sku}</p>
                      <div className="mt-1 flex items-baseline gap-1.5"><span className="font-semibold">{brl(finalPrice(p))}</span>{p.promoPrice && <span className="text-[11px] text-neutral-400 line-through">{brl(p.price)}</span>}</div>
                    </div>
                  </button>
                );
              })}
            </div>
            {!grid.length && <p className="py-20 text-center text-sm text-graphite">Nenhum produto encontrado para “{q}”.</p>}
          </div>
        </section>

        {/* carrinho desktop */}
        <aside className="hidden w-[400px] shrink-0 border-l border-line lg:block">{cartPanel}</aside>
      </div>

      {/* barra mobile */}
      <div className="fixed inset-x-0 bottom-0 z-30 flex items-center gap-3 border-t border-line bg-white p-3 lg:hidden">
        <div className="flex-1"><p className="text-xs text-graphite">{count} {count === 1 ? 'item' : 'itens'}</p><p className="text-xl font-bold">{brl(total)}</p></div>
        <Button variant="outline" onClick={() => setMobileCart(true)}>Ver venda</Button>
        <Button variant="gold" disabled={!lines.length} onClick={() => setPayOpen(true)}>Finalizar</Button>
      </div>
      {mobileCart && (
        <div className="fixed inset-0 z-40 lg:hidden">
          <div className="absolute inset-0 bg-ink/50" onClick={() => setMobileCart(false)} />
          <div className="absolute inset-y-0 right-0 w-full max-w-md animate-slideIn">
            <button onClick={() => setMobileCart(false)} className="absolute right-3 top-3 z-10 rounded-full bg-white p-1.5 shadow"><X className="h-4 w-4" /></button>
            {cartPanel}
          </div>
        </div>
      )}

      {/* modais */}
      {variant && <VariantModal product={variant} onClose={() => setVariant(null)} onPick={(s, c) => { add(variant, s, c); setVariant(null); }} />}
      <Modal open={custOpen} onClose={() => setCustOpen(false)} title="Identificar cliente" subtitle="Pesquise por nome ou CPF" size="md">
        <CustomerPicker onPick={(id) => { setCustomerId(id); setCustOpen(false); }} onNew={() => { setCustOpen(false); setNewCust(true); }} />
      </Modal>
      {newCust && <CustomerModal onClose={() => setNewCust(false)} onSave={(c) => { upsertCustomer(c); setCustomerId(c.id); setNewCust(false); toast.success('Cliente cadastrado e vinculado à venda'); }} />}
      {discOpen && <DiscountModal title={discOpen === 'total' ? 'Desconto no total da venda' : 'Desconto no item'} base={discOpen === 'total' ? afterItems : (() => { const l = lines.find((x) => x.key === discOpen)!; return finalPrice(l.product) * l.qty; })()} initial={discOpen === 'total' ? totalDisc : { type: 'R$', value: lines.find((x) => x.key === discOpen)?.discount ?? 0 }} onClose={() => setDiscOpen(null)} onApply={(d, value) => {
        if (discOpen === 'total') setTotalDisc(d); else setLines((ls) => ls.map((l) => (l.key === discOpen ? { ...l, discount: value } : l)));
        setDiscOpen(null); toast.success('Desconto aplicado', brl(value));
      }} />}
      <Modal open={notesOpen} onClose={() => setNotesOpen(false)} title="Observações da venda" footer={<Button size="sm" onClick={() => setNotesOpen(false)}>Salvar</Button>}>
        <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Ex.: embalar para presente, ajuste de barra agendado..." rows={4} />
      </Modal>
      {payOpen && <PaymentModal total={total} onClose={() => setPayOpen(false)} onConfirm={finish} />}
      {receipt && <ReceiptModal order={receipt} onClose={() => { setReceipt(null); searchRef.current?.focus(); }} />}
      {openCashModal && <OpenCashModal onClose={() => setOpenCashModal(false)} onOpen={(op, v, n) => { openCash(op, v, n); setOperator(op); setSellerId(op); setOpenCashModal(false); toast.success('Caixa aberto', `Fundo de troco: ${brl(v)}`); }} />}
      {!session && !openCashModal && (
        <div className="pointer-events-none fixed inset-x-0 bottom-24 z-20 flex justify-center px-4 lg:bottom-8 lg:right-[400px]">
          <div className="pointer-events-auto flex animate-fadeUp items-center gap-3 rounded-2xl bg-white p-3 pl-4 shadow-lift ring-1 ring-line">
            <Lock className="h-5 w-5 text-red-500" />
            <p className="text-sm"><b>Caixa fechado.</b> Abra o caixa para registrar vendas.</p>
            <Button size="sm" onClick={() => setOpenCashModal(true)}>Abrir caixa</Button>
          </div>
        </div>
      )}
    </div>
  );
}

function VariantModal({ product, onClose, onPick }: { product: Product; onClose: () => void; onPick: (s?: string, c?: string) => void }) {
  const [s, setS] = useState(product.sizes.length === 1 ? product.sizes[0] : undefined);
  const [c, setC] = useState(product.colors[0]?.name);
  return (
    <Modal open onClose={onClose} title={product.name} subtitle={`${product.sku} · ${brl(finalPrice(product))}`} size="sm" footer={<Button size="sm" disabled={!s} onClick={() => onPick(s, c)}>Adicionar à venda</Button>}>
      <div className="flex gap-4">
        <img src={product.images[0]} className="h-28 w-24 rounded-xl object-cover" alt="" />
        <div className="flex-1 space-y-4">
          <div><p className="label">Tamanho</p><div className="flex flex-wrap gap-2">{product.sizes.map((x) => <button key={x} onClick={() => setS(x)} className={cn('h-10 min-w-10 rounded-lg border px-3 text-sm font-medium', s === x ? 'border-ink bg-ink text-white' : 'border-line hover:border-ink')}>{x}</button>)}</div></div>
          <div><p className="label">Cor: {c}</p><div className="flex gap-2">{product.colors.map((x) => <button key={x.name} title={x.name} onClick={() => setC(x.name)} className={cn('h-8 w-8 rounded-full ring-offset-2', c === x.name ? 'ring-2 ring-ink' : 'ring-1 ring-line')} style={{ background: x.hex }} />)}</div></div>
        </div>
      </div>
    </Modal>
  );
}

function CustomerPicker({ onPick, onNew }: { onPick: (id: string | null) => void; onNew: () => void }) {
  const customers = useStore((s) => s.customers);
  const orders = useStore((s) => s.orders);
  const [q, setQ] = useState('');
  const [sel, setSel] = useState<string | null>(null);
  const t = q.toLowerCase().replace(/[.\-]/g, '');
  const list = customers.filter((c) => !t || c.name.toLowerCase().includes(t) || c.cpf.replace(/[.\-]/g, '').includes(t)).slice(0, 8);
  const selC = customers.find((c) => c.id === sel);
  const hist = sel ? orders.filter((o) => o.customerId === sel).slice(0, 5) : [];
  return (
    <div>
      <div className="flex gap-2"><Input autoFocus leading={<Search className="h-4 w-4" />} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Nome ou CPF" /><Button variant="outline" icon={<UserPlus className="h-4 w-4" />} onClick={onNew}>Novo</Button></div>
      <button onClick={() => onPick(null)} className="mt-3 w-full rounded-lg border border-dashed border-line p-2.5 text-sm text-graphite hover:border-ink">Continuar sem identificar (consumidor final)</button>
      <ul className="mt-3 max-h-64 divide-y divide-line overflow-y-auto rounded-xl border border-line">
        {list.map((c) => (
          <li key={c.id}><button onClick={() => setSel(c.id)} onDoubleClick={() => onPick(c.id)} className={cn('flex w-full items-center gap-3 p-3 text-left text-sm hover:bg-mist', sel === c.id && 'bg-gold-soft')}><Avatar name={c.name} size={32} /><span className="flex-1"><b className="font-medium">{c.name}</b><span className="block text-xs text-graphite">CPF {c.cpf} · {c.phone}</span></span>{c.tags.includes('VIP') && <Badge tone="gold">VIP</Badge>}</button></li>
        ))}
      </ul>
      {selC && (
        <div className="mt-4 rounded-xl bg-mist p-4">
          <p className="text-sm font-semibold">Histórico de compras de {selC.name.split(' ')[0]}</p>
          <ul className="mt-2 space-y-1 text-xs">
            {hist.map((o) => <li key={o.id} className="flex justify-between"><span>{o.number} · {fdate(o.date)} · {o.channel === 'pdv' ? 'Loja' : 'Online'}</span><span className="font-medium">{brl(o.total)}</span></li>)}
            {!hist.length && <li className="text-graphite">Nenhuma compra anterior.</li>}
          </ul>
          <Button size="sm" className="mt-3" block onClick={() => onPick(selC.id)}>Vincular à venda</Button>
        </div>
      )}
    </div>
  );
}

function DiscountModal({ title, base, initial, onClose, onApply }: { title: string; base: number; initial: Disc; onClose: () => void; onApply: (d: Disc, value: number) => void }) {
  const [d, setD] = useState<Disc>(initial);
  const value = Math.min(base, d.type === '%' ? Math.round(base * (d.value / 100) * 100) / 100 : d.value);
  return (
    <Modal open onClose={onClose} title={title} size="sm" footer={<><Button variant="outline" size="sm" onClick={() => onApply({ type: '%', value: 0 }, 0)}>Remover</Button><Button size="sm" onClick={() => { if (d.type === '%' && d.value > 50) return toast.error('Desconto acima de 50% requer autorização do gerente'); onApply(d, value); }}>Aplicar</Button></>}>
      <Tabs variant="pill" value={d.type} onChange={(t) => setD({ ...d, type: t })} tabs={[{ id: '%', label: 'Percentual (%)' }, { id: 'R$', label: 'Valor (R$)' }]} />
      <Input type="number" min={0} autoFocus value={d.value || ''} onChange={(e) => setD({ ...d, value: Number(e.target.value) })} className="mt-4 h-14 text-center text-2xl font-semibold" />
      <div className="mt-3 flex gap-2">{(d.type === '%' ? [5, 10, 15, 20] : [10, 20, 50, 100]).map((v) => <button key={v} onClick={() => setD({ ...d, value: v })} className="flex-1 rounded-lg border border-line py-2 text-sm hover:border-ink">{d.type === '%' ? `${v}%` : `R$ ${v}`}</button>)}</div>
      <div className="mt-4 flex justify-between rounded-xl bg-mist p-3 text-sm"><span>Base: {brl(base)}</span><span className="font-semibold text-emerald-700">Desconto: {brl(value)}</span></div>
    </Modal>
  );
}

const METHODS: { id: PaymentMethod; label: string; icon: typeof Banknote }[] = [
  { id: 'cash', label: 'Dinheiro', icon: Banknote },
  { id: 'pix', label: 'PIX', icon: QrCode },
  { id: 'debit', label: 'Débito', icon: CreditCard },
  { id: 'credit', label: 'Crédito', icon: CreditCard },
  { id: 'other', label: 'Outros', icon: Wallet },
];

function PaymentModal({ total, onClose, onConfirm }: { total: number; onClose: () => void; onConfirm: (p: PaymentPart[], change: number) => void }) {
  const [parts, setParts] = useState<(PaymentPart & { tendered?: number })[]>([]);
  const [method, setMethod] = useState<PaymentMethod>('cash');
  const [amount, setAmount] = useState<string>(total.toFixed(2));
  const [inst, setInst] = useState(1);
  const [processing, setProcessing] = useState(false);
  const paid = parts.reduce((s, p) => s + p.amount, 0);
  const remaining = Math.max(0, Math.round((total - paid) * 100) / 100);
  const cashPart = parts.find((p) => p.method === 'cash');
  const change = cashPart?.tendered ? Math.round((cashPart.tendered - cashPart.amount) * 100) / 100 : 0;

  const addPart = () => {
    const v = Math.round(Number(amount.replace(',', '.')) * 100) / 100;
    if (!v || v <= 0) return toast.error('Informe um valor válido');
    if (remaining <= 0) return toast.error('Valor total já coberto');
    let applied = v;
    let tendered: number | undefined;
    if (method === 'cash') { applied = Math.min(v, remaining); tendered = v; }
    else if (v > remaining + 0.001) return toast.error('Valor acima do restante', 'Troco só é permitido em dinheiro.');
    setParts((ps) => [...ps, { method, amount: applied, installments: method === 'credit' ? inst : undefined, tendered }]);
    const rest = Math.max(0, Math.round((remaining - applied) * 100) / 100);
    setAmount(rest.toFixed(2));
    if (rest > 0 && method === 'cash') setMethod('pix');
  };

  const confirm = () => {
    if (remaining > 0) return toast.error('Pagamento incompleto', `Faltam ${brl(remaining)}`);
    setProcessing(true);
    setTimeout(() => onConfirm(parts.map(({ tendered, ...p }) => p), change), 900);
  };

  return (
    <Modal open onClose={onClose} size="lg" title="Pagamento" subtitle="Pagamento simulado — combine diferentes formas se necessário">
      <div className="grid gap-6 md:grid-cols-[1fr_280px]">
        <div>
          <div className="grid grid-cols-5 gap-2">
            {METHODS.map((m) => (
              <button key={m.id} onClick={() => { setMethod(m.id); setAmount(remaining.toFixed(2)); }} className={cn('flex flex-col items-center gap-1.5 rounded-xl border p-3 text-xs font-medium transition', method === m.id ? 'border-ink bg-ink text-white' : 'border-line hover:border-ink')}>
                <m.icon className="h-5 w-5" />{m.label}
              </button>
            ))}
          </div>
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            <Field label={method === 'cash' ? 'Valor recebido em dinheiro' : 'Valor nesta forma'}><Input value={amount} onChange={(e) => setAmount(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && addPart()} className="h-12 text-lg font-semibold" inputMode="decimal" /></Field>
            {method === 'credit' && <Field label="Parcelas"><Select value={inst} onChange={(e) => setInst(Number(e.target.value))} className="h-12">{Array.from({ length: 10 }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n}x de {brl(Number(amount) / n || 0)}</option>)}</Select></Field>}
            {method === 'cash' && <div className="flex flex-wrap items-end gap-1.5">{[remaining, Math.ceil(remaining / 10) * 10, Math.ceil(remaining / 50) * 50, Math.ceil(remaining / 100) * 100].filter((v, i, a) => v > 0 && a.indexOf(v) === i).map((v) => <button key={v} onClick={() => setAmount(v.toFixed(2))} className="rounded-lg border border-line px-2.5 py-2 text-xs hover:border-ink">{brl(v)}</button>)}</div>}
          </div>
          {method === 'pix' && <div className="mt-4 flex items-center gap-3 rounded-xl bg-mist p-3 text-xs text-graphite"><QrCode className="h-8 w-8 text-ink" />QR Code dinâmico exibido no display do cliente (simulação). Confirmação automática.</div>}
          {(method === 'debit' || method === 'credit') && <div className="mt-4 flex items-center gap-3 rounded-xl bg-mist p-3 text-xs text-graphite"><CreditCard className="h-8 w-8 text-ink" />Insira ou aproxime o cartão na maquininha (integração simulada).</div>}
          <Button className="mt-4" variant="secondary" block icon={<Plus className="h-4 w-4" />} onClick={addPart} disabled={remaining <= 0}>Adicionar pagamento</Button>

          {parts.length > 0 && (
            <ul className="mt-4 divide-y divide-line rounded-xl border border-line">
              {parts.map((p, i) => (
                <li key={i} className="flex items-center justify-between p-3 text-sm">
                  <span className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-emerald-600" />{PAYMENT[p.method]}{p.installments && p.installments > 1 ? ` · ${p.installments}x` : ''}{p.tendered && p.tendered > p.amount ? <span className="text-xs text-graphite">(recebido {brl(p.tendered)})</span> : null}</span>
                  <span className="flex items-center gap-3"><b>{brl(p.amount)}</b><button onClick={() => { setParts(parts.filter((_, k) => k !== i)); setAmount((remaining + p.amount).toFixed(2)); }} className="text-neutral-400 hover:text-red-600"><X className="h-4 w-4" /></button></span>
                </li>
              ))}
            </ul>
          )}
        </div>
        <div className="flex flex-col rounded-2xl bg-ink p-5 text-white">
          <p className="text-xs uppercase tracking-wider text-white/50">Total da venda</p>
          <p className="text-3xl font-bold">{brl(total)}</p>
          <div className="mt-5 space-y-2 border-t border-white/10 pt-4 text-sm">
            <div className="flex justify-between"><span className="text-white/60">Pago</span><span>{brl(paid)}</span></div>
            <div className="flex justify-between"><span className="text-white/60">Restante</span><span className={remaining > 0 ? 'text-amber-300' : 'text-emerald-300'}>{brl(remaining)}</span></div>
          </div>
          {change > 0 && (
            <div className="mt-4 rounded-xl bg-gold p-4 text-ink">
              <p className="text-xs font-semibold uppercase tracking-wider">Troco</p>
              <p className="text-3xl font-bold">{brl(change)}</p>
            </div>
          )}
          <Button className="mt-auto h-14 text-base" variant="gold" block disabled={remaining > 0} loading={processing} onClick={confirm} icon={<CheckCircle2 className="h-5 w-5" />}>Confirmar venda</Button>
        </div>
      </div>
    </Modal>
  );
}

function ReceiptModal({ order, onClose }: { order: Order; onClose: () => void }) {
  const [view, setView] = useState<'thermal' | 'a4'>('thermal');
  return (
    <Modal open onClose={onClose} size="lg" title={<span className="flex items-center gap-2"><CheckCircle2 className="h-5 w-5 text-emerald-600" /> Venda {order.number} concluída</span>} subtitle="Estoque, faturamento, caixa e dashboard atualizados" footer={<>
      <Tabs variant="pill" value={view} onChange={setView} tabs={[{ id: 'thermal', label: 'Cupom 80 mm' }, { id: 'a4', label: 'Resumo' }]} className="mr-auto" />
      <Button variant="outline" size="sm" icon={<Printer className="h-4 w-4" />} onClick={() => window.print()}>Imprimir comprovante</Button>
      <Button size="sm" icon={<Receipt className="h-4 w-4" />} onClick={onClose}>Nova venda</Button>
    </>}>
      <div className="flex justify-center bg-mist py-6">
        {view === 'thermal' ? <ThermalReceipt order={order} /> : (
          <div className="print-area w-full max-w-lg rounded-xl bg-white p-6 text-sm shadow-soft">
            <p className="text-lg font-semibold">Resumo da venda {order.number}</p>
            <p className="text-graphite">{fdate(order.date, true)} · {order.customerName}</p>
            <ul className="mt-4 divide-y divide-line">{order.items.map((i, k) => <li key={k} className="flex justify-between py-2"><span>{i.qty}x {i.name}</span><span>{brl(i.price * i.qty - i.discount)}</span></li>)}</ul>
            <div className="mt-3 flex justify-between border-t border-line pt-3 text-base font-semibold"><span>Total</span><span>{brl(order.total)}</span></div>
            <p className="mt-2 text-graphite">{order.payments.map((p) => `${PAYMENT[p.method]} ${brl(p.amount)}`).join(' + ')}{order.change ? ` · Troco ${brl(order.change)}` : ''}</p>
          </div>
        )}
      </div>
    </Modal>
  );
}

export function OpenCashModal({ onClose, onOpen }: { onClose: () => void; onOpen: (operatorId: string, initial: number, notes: string) => void }) {
  const staff = useStore((s) => s.staff);
  const current = useStore((s) => s.currentOperator);
  const [op, setOp] = useState(current);
  const [v, setV] = useState('200');
  const [notes, setNotes] = useState('');
  return (
    <Modal open onClose={onClose} title="Abertura de caixa" subtitle={`Caixa 01 · ${fdate(new Date().toISOString(), true)}`} footer={<><Button variant="outline" size="sm" onClick={onClose}>Cancelar</Button><Button size="sm" icon={<Unlock className="h-4 w-4" />} onClick={() => { const n = Number(v.replace(',', '.')); if (isNaN(n) || n < 0) return toast.error('Valor inválido'); onOpen(op, n, notes); }}>Abrir caixa</Button></>}>
      <div className="grid gap-4">
        <Field label="Operador(a) do caixa"><Select value={op} onChange={(e) => setOp(e.target.value)}>{staff.filter((s) => s.active).map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</Select></Field>
        <Field label="Valor inicial em dinheiro (fundo de troco)"><Input value={v} onChange={(e) => setV(e.target.value)} className="h-12 text-lg font-semibold" inputMode="decimal" /></Field>
        <Field label="Observações"><Textarea rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="Ex.: troco conferido com o gerente" /></Field>
      </div>
    </Modal>
  );
}
