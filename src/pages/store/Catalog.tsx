import { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useParams, useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, X, LayoutGrid, Grid3x3, ChevronRight, Star } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { ProductCard } from '@/components/store/ProductCard';
import { Button, Checkbox, Drawer, Empty, Select } from '@/components/ui';
import { brl, cn, discountPct, finalPrice } from '@/lib/utils';
import { EDITORIAL } from '@/data/images';

type Sort = 'recent' | 'price-asc' | 'price-desc' | 'best' | 'rating';
const SORTS: { id: Sort; label: string }[] = [
  { id: 'recent', label: 'Mais recentes' },
  { id: 'price-asc', label: 'Menor preço' },
  { id: 'price-desc', label: 'Maior preço' },
  { id: 'best', label: 'Mais vendidos' },
  { id: 'rating', label: 'Mais bem avaliados' },
];
const PRICES = [[0, 300], [300, 600], [600, 1000], [1000, 2000], [2000, 99999]] as const;

interface Filters { cats: string[]; brands: string[]; price: number | null; sizes: string[]; colors: string[]; rating: number; promo: boolean; inStock: boolean }
const EMPTY: Filters = { cats: [], brands: [], price: null, sizes: [], colors: [], rating: 0, promo: false, inStock: false };

export default function Catalog({ mode }: { mode: 'category' | 'offers' | 'new' | 'search' }) {
  const { slug } = useParams();
  const [params] = useSearchParams();
  const loc = useLocation();
  const allProducts = useStore((s) => s.products);
  const categories = useStore((s) => s.categories);
  const category = categories.find((c) => c.slug === slug);
  const q = params.get('q') ?? '';
  const [sort, setSort] = useState<Sort>((params.get('ordem') === 'vendidos' ? 'best' : 'recent') as Sort);
  const [f, setF] = useState<Filters>({ ...EMPTY, brands: params.get('marca') ? [params.get('marca')!] : [] });
  const [dense, setDense] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => { setF({ ...EMPTY, brands: params.get('marca') ? [params.get('marca')!] : [] }); }, [loc.pathname, params]);

  const base = useMemo(() => {
    let list = allProducts.filter((p) => p.status === 'active');
    if (mode === 'category' && category) list = list.filter((p) => p.categoryId === category.id);
    if (mode === 'offers') list = list.filter((p) => discountPct(p) > 0);
    if (mode === 'search' && q) {
      const t = q.toLowerCase();
      list = list.filter((p) => [p.name, p.brand, p.description, p.sku].join(' ').toLowerCase().includes(t));
    }
    return list;
  }, [allProducts, mode, category, q]);

  const options = useMemo(() => ({
    cats: categories.filter((c) => base.some((p) => p.categoryId === c.id)),
    brands: Array.from(new Set(base.map((p) => p.brand))).sort(),
    sizes: Array.from(new Set(base.flatMap((p) => p.sizes))),
    colors: Array.from(new Map(base.flatMap((p) => p.colors).map((c) => [c.name, c])).values()),
  }), [base, categories]);

  const list = useMemo(() => {
    let l = base.filter((p) => {
      if (f.cats.length && !f.cats.includes(p.categoryId)) return false;
      if (f.brands.length && !f.brands.includes(p.brand)) return false;
      if (f.price !== null) { const [a, b] = PRICES[f.price]; const v = finalPrice(p); if (v < a || v > b) return false; }
      if (f.sizes.length && !p.sizes.some((s) => f.sizes.includes(s))) return false;
      if (f.colors.length && !p.colors.some((c) => f.colors.includes(c.name))) return false;
      if (f.rating && p.rating < f.rating) return false;
      if (f.promo && !discountPct(p)) return false;
      if (f.inStock && p.stock <= 0) return false;
      return true;
    });
    const by: Record<Sort, (a: typeof l[0], b: typeof l[0]) => number> = {
      recent: (a, b) => +new Date(b.createdAt) - +new Date(a.createdAt),
      'price-asc': (a, b) => finalPrice(a) - finalPrice(b),
      'price-desc': (a, b) => finalPrice(b) - finalPrice(a),
      best: (a, b) => b.sold - a.sold,
      rating: (a, b) => b.rating - a.rating || b.reviewsCount - a.reviewsCount,
    };
    l = [...l].sort(by[sort]);
    return l;
  }, [base, f, sort]);

  const title = mode === 'category' ? category?.name ?? 'Categoria' : mode === 'offers' ? 'Ofertas' : mode === 'new' ? 'Novidades' : `Resultados para “${q}”`;
  const subtitle = mode === 'category' ? category?.description : mode === 'offers' ? 'Peças selecionadas com descontos especiais por tempo limitado.' : mode === 'new' ? 'Os lançamentos mais recentes da nossa curadoria.' : `${list.length} produto(s) encontrado(s)`;
  const banner = mode === 'category' ? category?.image.replace('w=900', 'w=1800') : mode === 'offers' ? EDITORIAL.shopping : EDITORIAL.rack;
  const activeCount = f.cats.length + f.brands.length + (f.price !== null ? 1 : 0) + f.sizes.length + f.colors.length + (f.rating ? 1 : 0) + (f.promo ? 1 : 0) + (f.inStock ? 1 : 0);

  const toggle = (k: 'cats' | 'brands' | 'sizes' | 'colors', v: string) => setF((x) => ({ ...x, [k]: x[k].includes(v) ? x[k].filter((y) => y !== v) : [...x[k], v] }));

  const panel = (
    <div className="space-y-7">
      {mode !== 'category' && options.cats.length > 1 && (
        <FilterGroup title="Categoria">
          {options.cats.map((c) => <Checkbox key={c.id} checked={f.cats.includes(c.id)} onChange={() => toggle('cats', c.id)} label={<span className="flex-1">{c.name} <span className="text-neutral-400">({base.filter((p) => p.categoryId === c.id).length})</span></span>} />)}
        </FilterGroup>
      )}
      <FilterGroup title="Marca">
        {options.brands.map((b) => <Checkbox key={b} checked={f.brands.includes(b)} onChange={() => toggle('brands', b)} label={b} />)}
      </FilterGroup>
      <FilterGroup title="Preço">
        {PRICES.map(([a, b], i) => (
          <label key={i} className="flex cursor-pointer items-center gap-2.5 text-sm">
            <input type="radio" name="price" checked={f.price === i} onChange={() => setF((x) => ({ ...x, price: i }))} className="accent-ink" />
            {b > 9999 ? `Acima de ${brl(a)}` : `${brl(a)} a ${brl(b)}`}
          </label>
        ))}
        {f.price !== null && <button className="text-xs text-graphite underline" onClick={() => setF((x) => ({ ...x, price: null }))}>Limpar preço</button>}
      </FilterGroup>
      {options.sizes.length > 1 && (
        <FilterGroup title="Tamanho">
          <div className="flex flex-wrap gap-2">
            {options.sizes.map((s) => <button key={s} onClick={() => toggle('sizes', s)} className={cn('min-w-10 rounded-lg border px-2.5 py-1.5 text-xs transition', f.sizes.includes(s) ? 'border-ink bg-ink text-white' : 'border-line hover:border-ink')}>{s}</button>)}
          </div>
        </FilterGroup>
      )}
      <FilterGroup title="Cor">
        <div className="flex flex-wrap gap-2.5">
          {options.colors.map((c) => (
            <button key={c.name} title={c.name} onClick={() => toggle('colors', c.name)} className={cn('h-8 w-8 rounded-full ring-offset-2 transition', f.colors.includes(c.name) ? 'ring-2 ring-ink' : 'ring-1 ring-line hover:ring-ink')} style={{ background: c.hex }} />
          ))}
        </div>
      </FilterGroup>
      <FilterGroup title="Avaliação">
        {[4.5, 4, 3].map((r) => (
          <label key={r} className="flex cursor-pointer items-center gap-2.5 text-sm">
            <input type="radio" name="rating" checked={f.rating === r} onChange={() => setF((x) => ({ ...x, rating: r }))} className="accent-ink" />
            <Star className="h-3.5 w-3.5 fill-gold text-gold" /> {r} ou mais
          </label>
        ))}
      </FilterGroup>
      <FilterGroup title="Disponibilidade & promoções">
        <Checkbox checked={f.promo} onChange={(v) => setF((x) => ({ ...x, promo: v }))} label="Somente em promoção" />
        <Checkbox checked={f.inStock} onChange={(v) => setF((x) => ({ ...x, inStock: v }))} label="Somente disponíveis em estoque" />
      </FilterGroup>
      {activeCount > 0 && <Button variant="outline" block onClick={() => setF(EMPTY)}>Limpar todos os filtros ({activeCount})</Button>}
    </div>
  );

  return (
    <div>
      <section className="relative h-[260px] overflow-hidden bg-ink sm:h-[300px]">
        {banner && <img src={banner} alt="" className="absolute inset-0 h-full w-full object-cover opacity-60" />}
        <div className="absolute inset-0 bg-gradient-to-r from-ink/80 to-ink/10" />
        <div className="container-x relative flex h-full flex-col justify-end pb-10 text-white">
          <nav className="mb-4 flex items-center gap-1 text-xs text-white/60">
            <Link to="/loja" className="hover:text-white">Início</Link><ChevronRight className="h-3 w-3" /><span className="text-white">{title}</span>
          </nav>
          <h1 className="h-display text-5xl sm:text-6xl">{title}</h1>
          {subtitle && <p className="mt-2 max-w-xl text-sm text-white/75">{subtitle}</p>}
        </div>
      </section>

      <div className="container-x mt-8">
        <div className="sticky top-[72px] z-20 -mx-4 flex flex-wrap items-center justify-between gap-3 border-b border-line bg-white/95 px-4 py-3 backdrop-blur sm:mx-0 sm:px-0 lg:top-[121px]">
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" className="lg:hidden" onClick={() => setMobileOpen(true)} icon={<SlidersHorizontal className="h-4 w-4" />}>Filtros {activeCount > 0 && `(${activeCount})`}</Button>
            <p className="text-sm text-graphite"><b className="text-ink">{list.length}</b> produtos</p>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-48"><Select value={sort} onChange={(e) => setSort(e.target.value as Sort)} className="h-9 py-1.5">{SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}</Select></div>
            <div className="hidden rounded-lg border border-line p-0.5 sm:flex">
              <button onClick={() => setDense(false)} className={cn('rounded-md p-1.5', !dense && 'bg-mist')}><LayoutGrid className="h-4 w-4" /></button>
              <button onClick={() => setDense(true)} className={cn('rounded-md p-1.5', dense && 'bg-mist')}><Grid3x3 className="h-4 w-4" /></button>
            </div>
          </div>
        </div>

        {activeCount > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {f.brands.map((b) => <Chip key={b} onRemove={() => toggle('brands', b)}>{b}</Chip>)}
            {f.cats.map((c) => <Chip key={c} onRemove={() => toggle('cats', c)}>{categories.find((x) => x.id === c)?.name}</Chip>)}
            {f.sizes.map((s) => <Chip key={s} onRemove={() => toggle('sizes', s)}>Tam. {s}</Chip>)}
            {f.colors.map((s) => <Chip key={s} onRemove={() => toggle('colors', s)}>{s}</Chip>)}
            {f.price !== null && <Chip onRemove={() => setF((x) => ({ ...x, price: null }))}>Faixa de preço</Chip>}
            {f.rating > 0 && <Chip onRemove={() => setF((x) => ({ ...x, rating: 0 }))}>{f.rating}+ estrelas</Chip>}
            {f.promo && <Chip onRemove={() => setF((x) => ({ ...x, promo: false }))}>Em promoção</Chip>}
            {f.inStock && <Chip onRemove={() => setF((x) => ({ ...x, inStock: false }))}>Em estoque</Chip>}
          </div>
        )}

        <div className="mt-8 grid gap-10 lg:grid-cols-[240px_1fr]">
          <aside className="hidden lg:block">{panel}</aside>
          <div>
            {list.length ? (
              <div className={cn('grid gap-x-4 gap-y-10', dense ? 'grid-cols-2 sm:grid-cols-3 xl:grid-cols-5' : 'grid-cols-2 md:grid-cols-3 xl:grid-cols-4')}>
                {list.map((p) => <ProductCard key={p.id} p={p} compact={dense} />)}
              </div>
            ) : (
              <Empty title="Nenhum produto encontrado" description="Tente remover alguns filtros ou buscar por outro termo." action={<Button onClick={() => setF(EMPTY)}>Limpar filtros</Button>} />
            )}
          </div>
        </div>
      </div>

      <Drawer open={mobileOpen} onClose={() => setMobileOpen(false)} title="Filtrar produtos" side="left" width="max-w-sm" footer={<Button block onClick={() => setMobileOpen(false)}>Ver {list.length} produtos</Button>}>
        <div className="p-5">{panel}</div>
      </Drawer>
    </div>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-3 text-[11px] font-semibold uppercase tracking-[0.18em]">{title}</p>
      <div className="space-y-2.5">{children}</div>
    </div>
  );
}

const Chip = ({ children, onRemove }: { children: React.ReactNode; onRemove: () => void }) => (
  <button onClick={onRemove} className="inline-flex items-center gap-1.5 rounded-full bg-mist px-3 py-1 text-xs hover:bg-line">{children}<X className="h-3 w-3" /></button>
);
