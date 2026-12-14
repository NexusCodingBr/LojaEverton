import { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Package, FolderTree, Boxes, ShoppingCart, Users, Wallet, BarChart3, Megaphone, Image, Search, Ticket, Star,
  Factory, Truck, CreditCard, UserCog, Settings, Monitor, Bell, Menu, ChevronsLeft, ExternalLink, LogOut, Calculator, X, Store,
} from 'lucide-react';
import { ProLogo } from '@/components/store/Logo';
import { Avatar, Badge, Dropdown, MenuItem } from '@/components/ui';
import { DemoSwitch } from '@/components/DemoSwitch';
import { useStore } from '@/store/useStore';
import { cn, fdate, brl } from '@/lib/utils';

export const ADMIN_NAV = [
  { group: 'Visão geral', items: [{ to: '/admin', icon: LayoutDashboard, label: 'Dashboard', end: true }] },
  { group: 'Vendas', items: [
    { to: '/admin/pedidos', icon: ShoppingCart, label: 'Pedidos' },
    { to: '/admin/pdv', icon: Monitor, label: 'PDV · Frente de caixa' },
    { to: '/admin/caixa', icon: Calculator, label: 'Caixa & vendedores' },
    { to: '/admin/clientes', icon: Users, label: 'Clientes' },
  ] },
  { group: 'Catálogo', items: [
    { to: '/admin/produtos', icon: Package, label: 'Produtos' },
    { to: '/admin/categorias', icon: FolderTree, label: 'Categorias' },
    { to: '/admin/estoque', icon: Boxes, label: 'Estoque' },
    { to: '/admin/fornecedores', icon: Factory, label: 'Fornecedores' },
    { to: '/admin/avaliacoes', icon: Star, label: 'Avaliações' },
  ] },
  { group: 'Gestão', items: [
    { to: '/admin/financeiro', icon: Wallet, label: 'Financeiro' },
    { to: '/admin/relatorios', icon: BarChart3, label: 'Relatórios' },
    { to: '/admin/pagamentos', icon: CreditCard, label: 'Pagamentos' },
    { to: '/admin/frete', icon: Truck, label: 'Frete' },
  ] },
  { group: 'Marketing', items: [
    { to: '/admin/marketing', icon: Megaphone, label: 'Marketing' },
    { to: '/admin/anuncios', icon: Image, label: 'Anúncios' },
    { to: '/admin/cupons', icon: Ticket, label: 'Cupons' },
    { to: '/admin/seo', icon: Search, label: 'SEO' },
  ] },
  { group: 'Sistema', items: [
    { to: '/admin/usuarios', icon: UserCog, label: 'Usuários' },
    { to: '/admin/configuracoes', icon: Settings, label: 'Configurações' },
  ] },
];

export function AdminLayout() {
  const collapsed = useStore((s) => s.sidebarCollapsed);
  const toggle = useStore((s) => s.toggleSidebar);
  const [mobile, setMobile] = useState(false);
  const loc = useLocation();
  useEffect(() => { setMobile(false); window.scrollTo(0, 0); }, [loc.pathname]);
  const pending = useStore((s) => s.orders);
  const pendingCount = useMemo(() => pending.filter((o) => ['pending', 'paid', 'preparing'].includes(o.status)).length, [pending]);
  const reviews = useStore((s) => s.reviews);
  const pendingReviews = useMemo(() => reviews.filter((r) => r.status === 'pending').length, [reviews]);
  const badges: Record<string, number> = { '/admin/pedidos': pendingCount, '/admin/avaliacoes': pendingReviews };

  const sidebar = (isMobile: boolean) => (
    <div className="flex h-full flex-col">
      <div className={cn('flex h-16 shrink-0 items-center border-b border-white/5 px-4', collapsed && !isMobile ? 'justify-center' : 'justify-between')}>
        <Link to="/admin"><ProLogo collapsed={collapsed && !isMobile} /></Link>
        {isMobile ? <button onClick={() => setMobile(false)} className="text-white/60"><X className="h-5 w-5" /></button> : !collapsed && <button onClick={toggle} className="rounded-md p-1 text-white/40 hover:bg-white/5 hover:text-white"><ChevronsLeft className="h-4 w-4" /></button>}
      </div>
      <div className="px-3 pt-4">
        <Link to="/admin/pdv" className={cn('flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-gold to-gold-dark text-sm font-semibold text-ink shadow-lg shadow-gold/20 transition hover:brightness-110', collapsed && !isMobile ? 'h-10 w-10 justify-center' : 'h-11 px-4')}>
          <Monitor className="h-4 w-4" />{(!collapsed || isMobile) && 'Abrir PDV'}
        </Link>
      </div>
      <nav className="flex-1 overflow-y-auto px-3 py-4 scrollbar-thin">
        {ADMIN_NAV.map((g) => (
          <div key={g.group} className="mb-5">
            {(!collapsed || isMobile) && <p className="mb-1.5 px-3 text-[10px] font-semibold uppercase tracking-[0.18em] text-white/30">{g.group}</p>}
            <ul className="space-y-0.5">
              {g.items.map((it) => (
                <li key={it.to}>
                  <NavLink
                    to={it.to}
                    end={'end' in it}
                    title={it.label}
                    className={({ isActive }) => cn('group flex items-center gap-3 rounded-lg px-3 py-2 text-[13px] transition', isActive ? 'bg-white/10 text-white' : 'text-white/55 hover:bg-white/5 hover:text-white', collapsed && !isMobile && 'justify-center px-0')}
                  >
                    {({ isActive }) => (
                      <>
                        <it.icon className={cn('h-[18px] w-[18px] shrink-0', isActive && 'text-gold')} />
                        {(!collapsed || isMobile) && <span className="flex-1 truncate">{it.label}</span>}
                        {(!collapsed || isMobile) && badges[it.to] ? <span className="rounded-full bg-gold/20 px-1.5 text-[10px] font-semibold text-gold-light">{badges[it.to]}</span> : null}
                      </>
                    )}
                  </NavLink>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </nav>
      {(!collapsed || isMobile) ? (
        <div className="m-3 rounded-xl border border-white/10 bg-white/5 p-3 text-xs text-white/60">
          <p className="flex items-center gap-1.5 font-semibold text-white"><Store className="h-3.5 w-3.5 text-gold" /> CustomStore</p>
          <p className="mt-0.5">Plano Enterprise · Demonstração</p>
          <Link to="/loja" className="mt-2 inline-flex items-center gap-1 text-gold-light hover:underline">Ver loja <ExternalLink className="h-3 w-3" /></Link>
        </div>
      ) : (
        <button onClick={toggle} className="m-3 flex h-10 items-center justify-center rounded-lg text-white/40 hover:bg-white/5 hover:text-white"><ChevronsLeft className="h-4 w-4 rotate-180" /></button>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f6f6f4]">
      <aside className={cn('fixed inset-y-0 left-0 z-40 hidden bg-ink transition-all duration-300 lg:block', collapsed ? 'w-[72px]' : 'w-[260px]')}>{sidebar(false)}</aside>
      {mobile && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 animate-fadeIn bg-ink/60" onClick={() => setMobile(false)} />
          <aside className="absolute inset-y-0 left-0 w-[280px] animate-fadeIn bg-ink">{sidebar(true)}</aside>
        </div>
      )}
      <div className={cn('transition-all duration-300', collapsed ? 'lg:pl-[72px]' : 'lg:pl-[260px]')}>
        <AdminHeader onMenu={() => setMobile(true)} />
        <main className="mx-auto max-w-[1600px] p-4 pb-24 sm:p-6 lg:p-8"><Outlet /></main>
      </div>
      <MobileTabBar />
      <DemoSwitch />
    </div>
  );
}

function AdminHeader({ onMenu }: { onMenu: () => void }) {
  const nav = useNavigate();
  const notifications = useStore((s) => s.notifications);
  const markRead = useStore((s) => s.markNotificationsRead);
  const products = useStore((s) => s.products);
  const orders = useStore((s) => s.orders);
  const customers = useStore((s) => s.customers);
  const unread = notifications.filter((n) => !n.read).length;
  const [q, setQ] = useState('');
  const [focus, setFocus] = useState(false);
  const results = useMemo(() => {
    const t = q.toLowerCase().trim();
    if (t.length < 2) return null;
    return {
      products: products.filter((p) => p.name.toLowerCase().includes(t) || p.sku.toLowerCase().includes(t)).slice(0, 4),
      orders: orders.filter((o) => o.number.toLowerCase().includes(t) || o.customerName.toLowerCase().includes(t)).slice(0, 4),
      customers: customers.filter((c) => c.name.toLowerCase().includes(t) || c.email.includes(t)).slice(0, 3),
    };
  }, [q, products, orders, customers]);
  const go = (to: string) => { setQ(''); setFocus(false); nav(to); };

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-line bg-white/90 px-4 backdrop-blur sm:px-6 lg:px-8">
      <button onClick={onMenu} className="rounded-lg p-2 hover:bg-mist lg:hidden"><Menu className="h-5 w-5" /></button>
      <div className="relative max-w-md flex-1">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
        <input value={q} onChange={(e) => setQ(e.target.value)} onFocus={() => setFocus(true)} onBlur={() => setTimeout(() => setFocus(false), 150)} placeholder="Buscar produtos, pedidos, clientes..." className="h-10 w-full rounded-xl border border-line bg-mist/60 pl-9 pr-3 text-sm transition focus:border-ink focus:bg-white" />
        {focus && results && (
          <div className="absolute left-0 right-0 top-12 z-50 max-h-[70vh] animate-scaleIn overflow-y-auto rounded-xl border border-line bg-white p-2 shadow-lift">
            {!results.products.length && !results.orders.length && !results.customers.length && <p className="p-4 text-sm text-graphite">Nenhum resultado para “{q}”.</p>}
            {results.products.length > 0 && <p className="px-2 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-wider text-graphite">Produtos</p>}
            {results.products.map((p) => <button key={p.id} onMouseDown={() => go(`/admin/produtos?editar=${p.id}`)} className="flex w-full items-center gap-3 rounded-lg p-2 text-left text-sm hover:bg-mist"><img src={p.images[0]} className="h-8 w-8 rounded object-cover" alt="" /><span className="flex-1 truncate">{p.name}</span><span className="text-xs text-graphite">{p.sku}</span></button>)}
            {results.orders.length > 0 && <p className="px-2 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-wider text-graphite">Pedidos</p>}
            {results.orders.map((o) => <button key={o.id} onMouseDown={() => go(`/admin/pedidos/${o.id}`)} className="flex w-full items-center justify-between rounded-lg p-2 text-left text-sm hover:bg-mist"><span>{o.number} · {o.customerName}</span><span className="text-xs text-graphite">{brl(o.total)}</span></button>)}
            {results.customers.length > 0 && <p className="px-2 pb-1 pt-2 text-[10px] font-semibold uppercase tracking-wider text-graphite">Clientes</p>}
            {results.customers.map((c) => <button key={c.id} onMouseDown={() => go(`/admin/clientes/${c.id}`)} className="flex w-full items-center gap-3 rounded-lg p-2 text-left text-sm hover:bg-mist"><Avatar name={c.name} size={26} />{c.name}<span className="ml-auto text-xs text-graphite">{c.email}</span></button>)}
          </div>
        )}
      </div>
      <div className="ml-auto flex items-center gap-1.5">
        <Badge tone="gold" className="hidden md:inline-flex">Dados demonstrativos</Badge>
        <Link to="/loja" className="hidden items-center gap-1.5 rounded-lg px-3 py-2 text-sm text-graphite hover:bg-mist hover:text-ink sm:flex"><ExternalLink className="h-4 w-4" /> Ver loja</Link>
        <Dropdown width="w-80" trigger={() => (
          <button className="relative rounded-lg p-2 hover:bg-mist" aria-label="Notificações">
            <Bell className="h-5 w-5" />
            {unread > 0 && <span className="absolute right-1 top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-red-500 px-1 text-[9px] font-bold text-white">{unread}</span>}
          </button>
        )}>
          {(close) => (
            <div>
              <div className="flex items-center justify-between border-b border-line px-4 pb-2 pt-1"><p className="text-sm font-semibold">Notificações</p><button onClick={markRead} className="text-xs text-graphite hover:text-ink">Marcar como lidas</button></div>
              <div className="max-h-80 overflow-y-auto">
                {notifications.slice(0, 10).map((n) => (
                  <button key={n.id} onClick={() => { close(); if (n.link) nav(n.link); }} className="flex w-full gap-3 border-b border-line px-4 py-3 text-left last:border-0 hover:bg-mist">
                    <span className={cn('mt-1.5 h-2 w-2 shrink-0 rounded-full', n.read ? 'bg-transparent' : 'bg-gold')} />
                    <span className="min-w-0"><span className="block text-sm font-medium">{n.title}</span><span className="block truncate text-xs text-graphite">{n.body}</span><span className="text-[10px] text-neutral-400">{fdate(n.date, true)}</span></span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </Dropdown>
        <Dropdown trigger={() => (
          <button className="flex items-center gap-2.5 rounded-lg py-1 pl-1 pr-2 hover:bg-mist">
            <Avatar name="Everton Albuquerque" size={32} />
            <span className="hidden text-left leading-tight md:block"><span className="block text-sm font-medium">Everton A.</span><span className="block text-[11px] text-graphite">Administrador</span></span>
          </button>
        )}>
          {(close) => (
            <>
              <MenuItem icon={<UserCog />} onClick={() => { close(); nav('/admin/usuarios'); }}>Meu perfil</MenuItem>
              <MenuItem icon={<Settings />} onClick={() => { close(); nav('/admin/configuracoes'); }}>Configurações</MenuItem>
              <MenuItem icon={<Store />} onClick={() => { close(); nav('/loja'); }}>Ir para a loja</MenuItem>
              <div className="my-1 border-t border-line" />
              <MenuItem icon={<LogOut />} onClick={() => { close(); nav('/'); }}>Sair</MenuItem>
            </>
          )}
        </Dropdown>
      </div>
    </header>
  );
}

function MobileTabBar() {
  const items = [
    ['/admin', LayoutDashboard, 'Início'],
    ['/admin/pedidos', ShoppingCart, 'Pedidos'],
    ['/admin/pdv', Monitor, 'PDV'],
    ['/admin/produtos', Package, 'Produtos'],
    ['/admin/financeiro', Wallet, 'Financeiro'],
  ] as const;
  return (
    <nav className="fixed inset-x-0 bottom-0 z-40 grid grid-cols-5 border-t border-line bg-white/95 backdrop-blur lg:hidden">
      {items.map(([to, I, l]) => (
        <NavLink key={to} to={to} end={to === '/admin'} className={({ isActive }) => cn('flex flex-col items-center gap-0.5 py-2 text-[10px]', isActive ? 'text-ink' : 'text-neutral-400')}>
          <I className="h-5 w-5" />{l}
        </NavLink>
      ))}
    </nav>
  );
}
