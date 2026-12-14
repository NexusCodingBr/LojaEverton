import { useMemo, useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useNavigate, useParams } from 'react-router-dom';
import { Heart, LogOut, MapPin, Package, User, LayoutGrid, Plus, Pencil, Trash2, Truck, ChevronRight, Star } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { Avatar, Badge, Button, ConfirmDialog, Empty, Field, Input, Modal } from '@/components/ui';
import { ProductCard } from '@/components/store/ProductCard';
import { OrderSummaryCard, TrackingTimeline } from '@/components/store/OrderTracking';
import { ORDER_STATUS } from '@/lib/labels';
import { brl, cn, fdate, maskCep, maskPhone, uid } from '@/lib/utils';
import { toast } from '@/store/toast';
import type { Address } from '@/types';

function useMe() {
  const id = useStore((s) => s.customerId);
  return useStore((s) => s.customers.find((c) => c.id === id));
}

export function AccountLayout() {
  const me = useMe();
  const logout = useStore((s) => s.logoutCustomer);
  const nav = useNavigate();
  if (!me) return <Navigate to="/loja/entrar?next=/loja/conta" replace />;
  const links = [
    ['/loja/conta', LayoutGrid, 'Visão geral', true],
    ['/loja/conta/pedidos', Package, 'Meus pedidos'],
    ['/loja/conta/enderecos', MapPin, 'Meus endereços'],
    ['/loja/conta/favoritos', Heart, 'Favoritos'],
    ['/loja/conta/perfil', User, 'Meu perfil'],
  ] as const;
  return (
    <div className="container-x py-10">
      <div className="flex items-center gap-4">
        <Avatar name={me.name} size={56} />
        <div>
          <p className="text-sm text-graphite">Olá,</p>
          <h1 className="h-display text-3xl">{me.name}</h1>
        </div>
        {me.tags.includes('VIP') && <Badge tone="gold" className="ml-2">Cliente VIP</Badge>}
      </div>
      <div className="mt-8 grid gap-8 lg:grid-cols-[240px_1fr]">
        <nav className="no-scrollbar flex gap-1 overflow-x-auto lg:flex-col">
          {links.map(([to, I, l, end]) => (
            <NavLink key={to} to={to} end={!!end} className={({ isActive }) => cn('flex shrink-0 items-center gap-3 rounded-lg px-4 py-2.5 text-sm transition', isActive ? 'bg-ink text-white' : 'hover:bg-mist')}>
              <I className="h-4 w-4" /> {l}
            </NavLink>
          ))}
          <button onClick={() => { logout(); toast.info('Você saiu da sua conta'); nav('/loja'); }} className="flex shrink-0 items-center gap-3 rounded-lg px-4 py-2.5 text-sm text-graphite hover:bg-mist"><LogOut className="h-4 w-4" /> Sair</button>
        </nav>
        <div className="min-w-0 animate-fadeUp"><Outlet /></div>
      </div>
    </div>
  );
}

export function AccountOverview() {
  const me = useMe()!;
  const allOrders = useStore((s) => s.orders);
  const favs = useStore((s) => s.favorites);
  const orders = useMemo(() => allOrders.filter((o) => o.customerId === me.id), [allOrders, me.id]);
  const spent = orders.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0);
  const active = orders.find((o) => ['paid', 'preparing', 'shipped', 'pending'].includes(o.status));
  return (
    <div className="space-y-6">
      <div className="grid gap-4 sm:grid-cols-3">
        {[[Package, 'Pedidos realizados', orders.length], [Star, 'Total em compras', brl(spent)], [Heart, 'Favoritos', favs.length]].map(([I, l, v]) => {
          const Icon = I as typeof Package;
          return <div key={l as string} className="rounded-2xl border border-line p-5"><Icon className="h-5 w-5 text-gold" /><p className="mt-3 text-2xl font-semibold">{v as string}</p><p className="text-xs text-graphite">{l as string}</p></div>;
        })}
      </div>
      {active && (
        <div className="rounded-2xl border border-line p-6">
          <div className="mb-6 flex items-center justify-between"><h3 className="flex items-center gap-2 font-semibold"><Truck className="h-4 w-4" /> Pedido em andamento · {active.number}</h3><Link to={`/loja/conta/pedidos/${active.id}`} className="text-sm underline">Detalhes</Link></div>
          <TrackingTimeline order={active} />
        </div>
      )}
      <div className="rounded-2xl border border-line">
        <div className="flex items-center justify-between border-b border-line px-6 py-4"><h3 className="font-semibold">Pedidos recentes</h3><Link to="/loja/conta/pedidos" className="text-sm underline">Ver todos</Link></div>
        <OrderList orders={orders.slice(0, 4)} />
      </div>
    </div>
  );
}

function OrderList({ orders }: { orders: ReturnType<typeof useStore.getState>['orders'] }) {
  if (!orders.length) return <Empty title="Nenhum pedido ainda" description="Seus pedidos aparecerão aqui." action={<Link to="/loja"><Button>Começar a comprar</Button></Link>} />;
  return (
    <ul className="divide-y divide-line">
      {orders.map((o) => (
        <li key={o.id}>
          <Link to={`/loja/conta/pedidos/${o.id}`} className="flex flex-wrap items-center gap-4 px-6 py-4 transition hover:bg-mist/60">
            <div className="flex -space-x-3">{o.items.slice(0, 3).map((i, k) => <img key={k} src={i.image} className="h-12 w-12 rounded-full border-2 border-white object-cover" alt="" />)}</div>
            <div className="min-w-0 flex-1">
              <p className="font-medium">{o.number} <span className="ml-2 text-xs font-normal text-graphite">{o.channel === 'pdv' ? 'Loja física' : 'Loja virtual'}</span></p>
              <p className="text-xs text-graphite">{fdate(o.date)} · {o.items.reduce((a, i) => a + i.qty, 0)} item(ns)</p>
            </div>
            <Badge tone={ORDER_STATUS[o.status].tone} dot>{ORDER_STATUS[o.status].label}</Badge>
            <span className="w-28 text-right font-semibold">{brl(o.total)}</span>
            <ChevronRight className="h-4 w-4 text-neutral-400" />
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function AccountOrders() {
  const me = useMe()!;
  const all = useStore((s) => s.orders);
  const orders = useMemo(() => all.filter((o) => o.customerId === me.id), [all, me.id]);
  return (
    <div className="rounded-2xl border border-line">
      <div className="border-b border-line px-6 py-4"><h2 className="font-semibold">Meus pedidos</h2><p className="text-xs text-graphite">Compras na loja virtual e na loja física</p></div>
      <OrderList orders={orders} />
    </div>
  );
}

export function AccountOrderDetail() {
  const { id } = useParams();
  const order = useStore((s) => s.orders.find((o) => o.id === id));
  if (!order) return <Empty title="Pedido não encontrado" />;
  return (
    <div className="space-y-6">
      <Link to="/loja/conta/pedidos" className="text-sm text-graphite hover:text-ink">← Voltar aos pedidos</Link>
      <div className="rounded-2xl border border-line p-6"><h3 className="mb-6 font-semibold">Acompanhamento da entrega</h3><TrackingTimeline order={order} /></div>
      <div className="rounded-2xl border border-line p-6"><OrderSummaryCard order={order} /></div>
    </div>
  );
}

export function AccountAddresses() {
  const me = useMe()!;
  const upsert = useStore((s) => s.upsertCustomer);
  const [edit, setEdit] = useState<Address | null>(null);
  const [del, setDel] = useState<Address | null>(null);
  const blank: Address = { id: '', label: 'Casa', recipient: me.name, zip: '', street: '', number: '', complement: '', district: '', city: '', state: '' };
  const save = (a: Address) => {
    const addresses = a.id ? me.addresses.map((x) => (x.id === a.id ? a : x)) : [...me.addresses, { ...a, id: uid('a-'), main: me.addresses.length === 0 }];
    upsert({ ...me, addresses });
    toast.success('Endereço salvo');
    setEdit(null);
  };
  return (
    <div>
      <div className="mb-5 flex items-center justify-between"><h2 className="text-lg font-semibold">Meus endereços</h2><Button size="sm" icon={<Plus className="h-4 w-4" />} onClick={() => setEdit(blank)}>Novo endereço</Button></div>
      <div className="grid gap-4 sm:grid-cols-2">
        {me.addresses.map((a) => (
          <div key={a.id} className={cn('rounded-2xl border p-5', a.main ? 'border-ink' : 'border-line')}>
            <div className="flex items-center justify-between"><p className="font-semibold">{a.label}</p>{a.main ? <Badge tone="dark">Principal</Badge> : <button className="text-xs underline" onClick={() => { upsert({ ...me, addresses: me.addresses.map((x) => ({ ...x, main: x.id === a.id })) }); toast.success('Endereço principal atualizado'); }}>Tornar principal</button>}</div>
            <p className="mt-2 text-sm text-graphite">{a.recipient}<br />{a.street}, {a.number} {a.complement}<br />{a.district} · {a.city}/{a.state}<br />CEP {a.zip}</p>
            <div className="mt-4 flex gap-2"><Button size="xs" variant="outline" icon={<Pencil className="h-3 w-3" />} onClick={() => setEdit(a)}>Editar</Button><Button size="xs" variant="ghost" icon={<Trash2 className="h-3 w-3" />} onClick={() => setDel(a)}>Excluir</Button></div>
          </div>
        ))}
        {!me.addresses.length && <div className="sm:col-span-2"><Empty title="Nenhum endereço cadastrado" icon={<MapPin className="h-6 w-6" />} /></div>}
      </div>
      {edit && <AddressModal value={edit} onClose={() => setEdit(null)} onSave={save} />}
      <ConfirmDialog open={!!del} onClose={() => setDel(null)} onConfirm={() => { upsert({ ...me, addresses: me.addresses.filter((x) => x.id !== del!.id) }); toast.success('Endereço removido'); }} title="Excluir endereço?" description={del ? `${del.street}, ${del.number}` : ''} confirmLabel="Excluir" />
    </div>
  );
}

function AddressModal({ value, onClose, onSave }: { value: Address; onClose: () => void; onSave: (a: Address) => void }) {
  const [a, setA] = useState(value);
  const set = (k: keyof Address, v: string) => setA((x) => ({ ...x, [k]: v }));
  return (
    <Modal open onClose={onClose} title={value.id ? 'Editar endereço' : 'Novo endereço'} footer={<><Button variant="outline" size="sm" onClick={onClose}>Cancelar</Button><Button size="sm" onClick={() => { if (!a.zip || !a.street || !a.number || !a.city) return toast.error('Preencha os campos obrigatórios'); onSave(a); }}>Salvar</Button></>}>
      <div className="grid gap-4 sm:grid-cols-6">
        <Field label="Identificação" className="sm:col-span-3"><Input value={a.label} onChange={(e) => set('label', e.target.value)} /></Field>
        <Field label="Destinatário" className="sm:col-span-3"><Input value={a.recipient} onChange={(e) => set('recipient', e.target.value)} /></Field>
        <Field label="CEP *" className="sm:col-span-2"><Input value={a.zip} onChange={(e) => set('zip', maskCep(e.target.value))} /></Field>
        <Field label="Rua *" className="sm:col-span-4"><Input value={a.street} onChange={(e) => set('street', e.target.value)} /></Field>
        <Field label="Número *" className="sm:col-span-2"><Input value={a.number} onChange={(e) => set('number', e.target.value)} /></Field>
        <Field label="Complemento" className="sm:col-span-4"><Input value={a.complement} onChange={(e) => set('complement', e.target.value)} /></Field>
        <Field label="Bairro" className="sm:col-span-2"><Input value={a.district} onChange={(e) => set('district', e.target.value)} /></Field>
        <Field label="Cidade *" className="sm:col-span-3"><Input value={a.city} onChange={(e) => set('city', e.target.value)} /></Field>
        <Field label="UF" className="sm:col-span-1"><Input value={a.state} maxLength={2} onChange={(e) => set('state', e.target.value.toUpperCase())} /></Field>
      </div>
    </Modal>
  );
}

export function AccountFavorites() {
  const favs = useStore((s) => s.favorites);
  const products = useStore((s) => s.products);
  const list = useMemo(() => products.filter((p) => favs.includes(p.id)), [products, favs]);
  return (
    <div>
      <h2 className="mb-5 text-lg font-semibold">Favoritos ({list.length})</h2>
      {list.length ? <div className="grid grid-cols-2 gap-x-4 gap-y-8 md:grid-cols-3">{list.map((p) => <ProductCard key={p.id} p={p} />)}</div> : <Empty icon={<Heart className="h-6 w-6" />} title="Sua lista está vazia" description="Toque no coração dos produtos para salvá-los aqui." />}
    </div>
  );
}

export function AccountProfile() {
  const me = useMe()!;
  const upsert = useStore((s) => s.upsertCustomer);
  const [d, setD] = useState({ name: me.name, email: me.email, phone: me.phone, birth: me.birth ?? '' });
  const [prefs, setPrefs] = useState({ news: true, sms: false, whatsapp: true });
  return (
    <div className="space-y-6">
      <div className="rounded-2xl border border-line p-6">
        <h2 className="font-semibold">Dados pessoais</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <Field label="Nome completo"><Input value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} /></Field>
          <Field label="E-mail"><Input value={d.email} onChange={(e) => setD({ ...d, email: e.target.value })} /></Field>
          <Field label="Celular"><Input value={d.phone} onChange={(e) => setD({ ...d, phone: maskPhone(e.target.value) })} /></Field>
          <Field label="Data de nascimento"><Input type="date" value={d.birth} onChange={(e) => setD({ ...d, birth: e.target.value })} /></Field>
          <Field label="CPF" hint="Para alterar o CPF, fale com o atendimento."><Input value={me.cpf} disabled /></Field>
        </div>
        <Button className="mt-6" onClick={() => { upsert({ ...me, ...d }); toast.success('Perfil atualizado'); }}>Salvar alterações</Button>
      </div>
      <div className="rounded-2xl border border-line p-6">
        <h2 className="font-semibold">Preferências de comunicação</h2>
        <div className="mt-4 space-y-3 text-sm">
          {([['news', 'Receber newsletter por e-mail'], ['sms', 'Receber ofertas por SMS'], ['whatsapp', 'Atualizações de pedidos pelo WhatsApp']] as const).map(([k, l]) => (
            <label key={k} className="flex items-center gap-3"><input type="checkbox" className="accent-ink" checked={prefs[k]} onChange={(e) => { setPrefs({ ...prefs, [k]: e.target.checked }); toast.success('Preferência atualizada'); }} />{l}</label>
          ))}
        </div>
      </div>
      <div className="rounded-2xl border border-line p-6">
        <h2 className="font-semibold">Segurança</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-3">
          <Input type="password" placeholder="Senha atual" /><Input type="password" placeholder="Nova senha" /><Input type="password" placeholder="Confirmar nova senha" />
        </div>
        <Button variant="outline" className="mt-4" onClick={() => toast.success('Senha alterada (simulação)')}>Alterar senha</Button>
      </div>
    </div>
  );
}
