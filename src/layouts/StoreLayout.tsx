import { useEffect, useMemo, useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { Heart, Menu, Search, ShoppingBag, User, X, Camera as Instagram, ThumbsUp as Facebook, PlaySquare as Youtube, Truck, CreditCard, ShieldCheck, RefreshCcw, ChevronRight, Music2, MapPin, Phone, Mail } from 'lucide-react';
import { StoreLogo } from '@/components/store/Logo';
import { CartDrawer } from '@/components/store/CartDrawer';
import { Drawer } from '@/components/ui';
import { useStore } from '@/store/useStore';
import { useCart } from '@/hooks/useCart';
import { brl, cn, finalPrice } from '@/lib/utils';
import { EDITORIAL } from '@/data/images';
import { DemoSwitch } from '@/components/DemoSwitch';
import { toast } from '@/store/toast';

const NAV = [
  { label: 'Novidades', to: '/loja/novidades' },
  { label: 'Feminino', to: '/loja/categoria/feminino', mega: true },
  { label: 'Masculino', to: '/loja/categoria/masculino', mega: true },
  { label: 'Infantil', to: '/loja/categoria/infantil' },
  { label: 'Calçados', to: '/loja/categoria/calcados' },
  { label: 'Tênis', to: '/loja/categoria/tenis' },
  { label: 'Relógios', to: '/loja/categoria/relogios' },
  { label: 'Perfumes', to: '/loja/categoria/perfumes' },
  { label: 'Bolsas', to: '/loja/categoria/bolsas' },
  { label: 'Acessórios', to: '/loja/categoria/acessorios' },
  { label: 'Ofertas', to: '/loja/ofertas', accent: true },
];

const ANNOUNCEMENTS = ['Frete grátis acima de R$ 499', '10x sem juros no cartão', '5% de desconto no PIX', 'Primeira troca grátis'];

export function StoreLayout() {
  const [cartOpen, setCartOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [ann, setAnn] = useState(0);
  const { count } = useCart();
  const favCount = useStore((s) => s.favorites.length);
  const customerId = useStore((s) => s.customerId);
  const loc = useLocation();

  useEffect(() => { window.scrollTo(0, 0); setMenuOpen(false); setSearchOpen(false); }, [loc.pathname]);
  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', h);
    const t = setInterval(() => setAnn((a) => (a + 1) % ANNOUNCEMENTS.length), 3500);
    return () => { window.removeEventListener('scroll', h); clearInterval(t); };
  }, []);
  useEffect(() => {
    const h = () => setCartOpen(true);
    window.addEventListener('open-cart', h);
    return () => window.removeEventListener('open-cart', h);
  }, []);

  return (
    <div className="min-h-screen bg-white">
      <div className="bg-ink text-white">
        <div className="container-x flex h-9 items-center justify-center text-[11px] tracking-[0.18em] sm:justify-between">
          <span className="hidden text-white/60 sm:block">LOJA DEMONSTRATIVA · CUSTOMSTORE</span>
          <span key={ann} className="animate-fadeIn uppercase">{ANNOUNCEMENTS[ann]}</span>
          <Link to="/loja/rastreio" className="hidden text-white/60 hover:text-white sm:block">RASTREAR PEDIDO</Link>
        </div>
      </div>

      <header className={cn('sticky top-0 z-40 border-b bg-white/95 backdrop-blur transition-shadow', scrolled ? 'border-line shadow-soft' : 'border-transparent')}>
        <div className="container-x grid h-[72px] grid-cols-[1fr_auto_1fr] items-center">
          <div className="flex items-center gap-1">
            <button className="rounded-lg p-2 hover:bg-mist lg:hidden" onClick={() => setMenuOpen(true)} aria-label="Menu"><Menu className="h-5 w-5" /></button>
            <button onClick={() => setSearchOpen(true)} className="hidden h-10 w-full max-w-[260px] items-center gap-2 rounded-full border border-line px-4 text-sm text-neutral-400 transition hover:border-ink md:flex">
              <Search className="h-4 w-4" /> Buscar produtos, marcas...
            </button>
            <button className="rounded-lg p-2 hover:bg-mist md:hidden" onClick={() => setSearchOpen(true)} aria-label="Buscar"><Search className="h-5 w-5" /></button>
          </div>
          <Link to="/loja" aria-label="CustomStore"><StoreLogo /></Link>
          <div className="flex items-center justify-end gap-0.5 sm:gap-1">
            <Link to={customerId ? '/loja/conta' : '/loja/entrar'} className="hidden items-center gap-2 rounded-lg p-2 text-sm hover:bg-mist sm:flex" aria-label="Conta">
              <User className="h-5 w-5" /><span className="hidden xl:inline">{customerId ? 'Minha conta' : 'Entrar'}</span>
            </Link>
            <Link to="/loja/favoritos" className="relative rounded-lg p-2 hover:bg-mist" aria-label="Favoritos">
              <Heart className="h-5 w-5" />
              {favCount > 0 && <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-semibold text-white">{favCount}</span>}
            </Link>
            <button onClick={() => setCartOpen(true)} className="relative rounded-lg p-2 hover:bg-mist" aria-label="Sacola">
              <ShoppingBag className="h-5 w-5" />
              {count > 0 && <span className="absolute right-0.5 top-0.5 flex h-4 min-w-4 animate-scaleIn items-center justify-center rounded-full bg-ink px-1 text-[10px] font-semibold text-white">{count}</span>}
            </button>
          </div>
        </div>
        <nav className="hidden border-t border-line lg:block">
          <ul className="container-x flex items-center justify-center gap-7">
            {NAV.map((n) => (
              <li key={n.to} className="group">
                <NavLink to={n.to} className={({ isActive }) => cn('relative block py-3.5 text-[12px] font-medium uppercase tracking-[0.16em] transition after:absolute after:bottom-0 after:left-0 after:h-0.5 after:bg-ink after:transition-all', isActive ? 'after:w-full' : 'after:w-0 hover:after:w-full', n.accent && 'text-red-700')}>
                  {n.label}
                </NavLink>
                {n.mega && <MegaMenu kind={n.label} />}
              </li>
            ))}
          </ul>
        </nav>
      </header>

      <main className="min-h-[60vh]"><Outlet /></main>

      <StoreFooter />

      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
      <SearchOverlay open={searchOpen} onClose={() => setSearchOpen(false)} />
      <Drawer open={menuOpen} onClose={() => setMenuOpen(false)} side="left" title={<StoreLogo small />} width="max-w-xs">
        <ul className="py-2">
          {NAV.map((n) => (
            <li key={n.to}><Link to={n.to} className={cn('flex items-center justify-between px-5 py-3.5 text-sm font-medium uppercase tracking-wider hover:bg-mist', n.accent && 'text-red-700')}>{n.label}<ChevronRight className="h-4 w-4 text-neutral-400" /></Link></li>
          ))}
        </ul>
        <div className="border-t border-line p-5 space-y-3 text-sm">
          <Link to={customerId ? '/loja/conta' : '/loja/entrar'} className="flex items-center gap-2"><User className="h-4 w-4" /> {customerId ? 'Minha conta' : 'Entrar / Cadastrar'}</Link>
          <Link to="/loja/rastreio" className="flex items-center gap-2"><Truck className="h-4 w-4" /> Rastrear pedido</Link>
        </div>
      </Drawer>
      <DemoSwitch />
    </div>
  );
}

function MegaMenu({ kind }: { kind: string }) {
  const fem = kind === 'Feminino';
  const cols = fem
    ? [
        ['Roupas', [['Vestidos', '/loja/categoria/feminino'], ['Casacos e jaquetas', '/loja/categoria/feminino'], ['Tricôs', '/loja/categoria/feminino'], ['Conjuntos', '/loja/categoria/feminino']]],
        ['Calçados & Bolsas', [['Scarpins', '/loja/categoria/calcados'], ['Sandálias', '/loja/categoria/calcados'], ['Bolsas', '/loja/categoria/bolsas'], ['Tênis', '/loja/categoria/tenis']]],
        ['Beleza & Joias', [['Perfumes', '/loja/categoria/perfumes'], ['Joias', '/loja/categoria/acessorios'], ['Relógios', '/loja/categoria/relogios'], ['Ofertas', '/loja/ofertas']]],
      ]
    : [
        ['Roupas', [['Camisetas', '/loja/categoria/masculino'], ['Jaquetas', '/loja/categoria/masculino'], ['Calças', '/loja/categoria/masculino'], ['Alfaiataria', '/loja/categoria/masculino']]],
        ['Calçados', [['Mocassins', '/loja/categoria/calcados'], ['Botas', '/loja/categoria/calcados'], ['Tênis', '/loja/categoria/tenis'], ['Oxford', '/loja/categoria/calcados']]],
        ['Acessórios', [['Relógios', '/loja/categoria/relogios'], ['Carteiras', '/loja/categoria/acessorios'], ['Óculos', '/loja/categoria/acessorios'], ['Perfumes', '/loja/categoria/perfumes']]],
      ];
  return (
    <div className="invisible absolute inset-x-0 top-full z-30 border-t border-line bg-white opacity-0 shadow-lift transition-all duration-200 group-hover:visible group-hover:opacity-100">
      <div className="container-x grid grid-cols-5 gap-10 py-10">
        {cols.map(([title, links]) => (
          <div key={title as string}>
            <p className="eyebrow mb-4 text-ink">{title as string}</p>
            <ul className="space-y-2.5">
              {(links as string[][]).map(([l, to]) => <li key={l}><Link to={to} className="text-sm text-graphite hover:text-ink">{l}</Link></li>)}
            </ul>
          </div>
        ))}
        <Link to={fem ? '/loja/categoria/feminino' : '/loja/categoria/masculino'} className="group/img relative col-span-2 h-56 overflow-hidden rounded-xl">
          <img src={fem ? EDITORIAL.women2 : EDITORIAL.men2} alt="" className="h-full w-full object-cover transition duration-700 group-hover/img:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/70 to-transparent" />
          <div className="absolute bottom-5 left-5 text-white">
            <p className="eyebrow text-white/70">Nova coleção</p>
            <p className="font-serif text-2xl">{fem ? 'Elegância atemporal' : 'Homem moderno'}</p>
          </div>
        </Link>
      </div>
    </div>
  );
}

function SearchOverlay({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [q, setQ] = useState('');
  const products = useStore((s) => s.products);
  const nav = useNavigate();
  const results = useMemo(() => {
    const t = q.toLowerCase().trim();
    if (t.length < 2) return [];
    return products.filter((p) => p.status === 'active' && (p.name.toLowerCase().includes(t) || p.brand.toLowerCase().includes(t) || p.sku.toLowerCase().includes(t))).slice(0, 6);
  }, [q, products]);
  if (!open) return null;
  const submit = () => { if (q.trim()) { nav(`/loja/busca?q=${encodeURIComponent(q.trim())}`); onClose(); } };
  return (
    <div className="fixed inset-0 z-[75]">
      <div className="absolute inset-0 animate-fadeIn bg-ink/40" onClick={onClose} />
      <div className="relative animate-fadeUp bg-white shadow-lift">
        <div className="container-x py-6">
          <div className="flex items-center gap-3 border-b-2 border-ink pb-3">
            <Search className="h-5 w-5" />
            <input autoFocus value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && submit()} placeholder="O que você procura?" className="flex-1 bg-transparent font-serif text-2xl placeholder:text-neutral-300 sm:text-3xl" />
            <button onClick={onClose} className="rounded-lg p-2 hover:bg-mist"><X className="h-5 w-5" /></button>
          </div>
          {results.length > 0 ? (
            <div className="grid grid-cols-2 gap-4 py-6 sm:grid-cols-3 lg:grid-cols-6">
              {results.map((p) => (
                <Link key={p.id} to={`/loja/produto/${p.slug}`} onClick={onClose} className="group">
                  <div className="aspect-[4/5] overflow-hidden rounded-lg bg-mist"><img src={p.images[0]} className="h-full w-full object-cover transition group-hover:scale-105" alt="" /></div>
                  <p className="mt-2 line-clamp-1 text-sm">{p.name}</p>
                  <p className="text-sm font-semibold">{brl(finalPrice(p))}</p>
                </Link>
              ))}
            </div>
          ) : (
            <div className="flex flex-wrap gap-2 py-6">
              <span className="mr-2 text-sm text-graphite">Buscas populares:</span>
              {['Vestido', 'Relógio', 'Tênis', 'Bolsa', 'Perfume', 'Jaqueta'].map((t) => (
                <button key={t} onClick={() => setQ(t)} className="rounded-full border border-line px-3.5 py-1.5 text-sm hover:border-ink">{t}</button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StoreFooter() {
  const s = useStore((x) => x.settings);
  const [email, setEmail] = useState('');
  return (
    <footer className="mt-24 bg-ink text-white">
      <div className="border-b border-white/10">
        <div className="container-x grid grid-cols-2 gap-6 py-8 md:grid-cols-4">
          {[[Truck, 'Frete grátis', `Acima de ${brl(s.freeShippingAbove)}`], [CreditCard, 'Até 10x sem juros', 'Em todos os cartões'], [ShieldCheck, 'Compra segura', 'Certificado SSL'], [RefreshCcw, 'Troca fácil', 'Primeira troca grátis']].map(([Icon, t, d]) => {
            const I = Icon as typeof Truck;
            return (
              <div key={t as string} className="flex items-center gap-3">
                <I className="h-6 w-6 shrink-0 text-gold" />
                <div><p className="text-sm font-medium">{t as string}</p><p className="text-xs text-white/50">{d as string}</p></div>
              </div>
            );
          })}
        </div>
      </div>
      <div className="container-x grid gap-10 py-14 lg:grid-cols-[1.3fr_1fr_1fr_1fr_1.4fr]">
        <div>
          <StoreLogo light />
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/60">Curadoria de moda premium desde 2012. Peças atemporais, tecidos nobres e atendimento exclusivo.</p>
          <div className="mt-6 flex gap-2">
            {[Instagram, Facebook, Youtube, Music2].map((I, i) => <a key={i} href="#" onClick={(e) => e.preventDefault()} className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white/70 transition hover:border-gold hover:text-gold"><I className="h-4 w-4" /></a>)}
          </div>
        </div>
        {[
          ['Comprar', [['Novidades', '/loja/novidades'], ['Feminino', '/loja/categoria/feminino'], ['Masculino', '/loja/categoria/masculino'], ['Infantil', '/loja/categoria/infantil'], ['Ofertas', '/loja/ofertas']]],
          ['Ajuda', [['Minha conta', '/loja/conta'], ['Rastrear pedido', '/loja/rastreio'], ['Trocas e devoluções', '/loja/institucional/trocas'], ['Guia de medidas', '/loja/institucional/medidas'], ['Fale conosco', '/loja/institucional/contato']]],
          ['Institucional', [['Sobre a CustomStore', '/loja/institucional/sobre'], ['Nossas lojas', '/loja/institucional/lojas'], ['Privacidade', '/loja/institucional/privacidade'], ['Termos de uso', '/loja/institucional/termos'], ['Painel do lojista', '/admin']]],
        ].map(([t, links]) => (
          <div key={t as string}>
            <p className="eyebrow mb-5 text-gold">{t as string}</p>
            <ul className="space-y-2.5">{(links as string[][]).map(([l, to]) => <li key={l}><Link to={to} className="text-sm text-white/70 transition hover:text-white">{l}</Link></li>)}</ul>
          </div>
        ))}
        <div>
          <p className="eyebrow mb-5 text-gold">Atendimento</p>
          <ul className="space-y-2.5 text-sm text-white/70">
            <li className="flex gap-2"><Phone className="h-4 w-4 shrink-0" /> {s.phone} · WhatsApp {s.whatsapp}</li>
            <li className="flex gap-2"><Mail className="h-4 w-4 shrink-0" /> {s.email}</li>
            <li className="flex gap-2"><MapPin className="h-4 w-4 shrink-0" /> {s.address}</li>
          </ul>
          <form onSubmit={(e) => { e.preventDefault(); if (!/\S+@\S+\.\S+/.test(email)) return toast.error('E-mail inválido'); toast.success('Inscrição confirmada!', 'Você receberá novidades exclusivas.'); setEmail(''); }} className="mt-5 flex overflow-hidden rounded-lg border border-white/15">
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Seu e-mail" className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-sm placeholder:text-white/40" />
            <button className="bg-gold px-4 text-xs font-semibold uppercase tracking-wider text-ink hover:bg-gold-light">Assinar</button>
          </form>
        </div>
      </div>
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-4 py-6 text-xs text-white/40 md:flex-row">
          <p>© {new Date().getFullYear()} {s.legalName} · CNPJ {s.cnpj}</p>
          <div className="flex flex-wrap items-center gap-2">
            {['PIX', 'VISA', 'MASTER', 'ELO', 'AMEX', 'BOLETO'].map((b) => <span key={b} className="rounded border border-white/15 px-2 py-1 text-[10px] font-semibold tracking-wider text-white/60">{b}</span>)}
          </div>
          <p><span className="text-gold">CustomStore</span> · Versão de demonstração</p>
        </div>
      </div>
    </footer>
  );
}
