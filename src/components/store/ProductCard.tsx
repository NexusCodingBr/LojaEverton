import { Link } from 'react-router-dom';
import { Heart, ShoppingBag, Eye } from 'lucide-react';
import type { Product } from '@/types';
import { brl, cn, discountPct, finalPrice } from '@/lib/utils';
import { Stars } from '@/components/ui';
import { useStore } from '@/store/useStore';
import { toast } from '@/store/toast';

export function ProductCard({ p, className, compact }: { p: Product; className?: string; compact?: boolean }) {
  const fav = useStore((s) => s.favorites.includes(p.id));
  const toggleFavorite = useStore((s) => s.toggleFavorite);
  const addToCart = useStore((s) => s.addToCart);
  const off = discountPct(p);
  const price = finalPrice(p);
  const isNew = +new Date() - +new Date(p.createdAt) < 21 * 864e5;
  const soldOut = p.stock <= 0;

  return (
    <div className={cn('group relative flex flex-col', className)}>
      <Link to={`/loja/produto/${p.slug}`} className="relative block overflow-hidden rounded-xl bg-mist">
        <div className="aspect-[4/5] w-full">
          <img src={p.images[0]} alt={p.seo.alt ?? p.name} loading="lazy" className="h-full w-full object-cover transition-all duration-700 group-hover:scale-[1.04] group-hover:opacity-0" />
          <img src={p.images[1] ?? p.images[0]} alt="" loading="lazy" className="absolute inset-0 h-full w-full scale-[1.04] object-cover opacity-0 transition-all duration-700 group-hover:scale-100 group-hover:opacity-100" />
        </div>
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          {off > 0 && <span className="rounded-full bg-ink px-2.5 py-1 text-[10px] font-semibold tracking-wide text-white">-{off}%</span>}
          {isNew && <span className="rounded-full bg-white px-2.5 py-1 text-[10px] font-semibold tracking-wide text-ink">NOVO</span>}
          {soldOut && <span className="rounded-full bg-neutral-500 px-2.5 py-1 text-[10px] font-semibold text-white">ESGOTADO</span>}
        </div>
        {!compact && (
          <div className="absolute inset-x-3 bottom-3 flex translate-y-3 gap-2 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
            <button
              onClick={(e) => {
                e.preventDefault();
                if (soldOut) return toast.error('Produto esgotado', 'Avise-me quando chegar está disponível na página do produto.');
                addToCart(p.id, 1, p.sizes[Math.floor(p.sizes.length / 2)], p.colors[0]?.name);
                toast.success('Adicionado à sacola', p.name);
              }}
              className="flex h-10 flex-1 items-center justify-center gap-2 rounded-lg bg-white/95 text-xs font-semibold text-ink backdrop-blur transition hover:bg-ink hover:text-white"
            >
              <ShoppingBag className="h-4 w-4" /> Comprar
            </button>
            <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white/95 text-ink backdrop-blur"><Eye className="h-4 w-4" /></span>
          </div>
        )}
      </Link>
      <button
        aria-label="Favoritar"
        onClick={() => { toggleFavorite(p.id); toast.info(fav ? 'Removido dos favoritos' : 'Salvo nos favoritos', p.name); }}
        className="absolute right-3 top-3 flex h-9 w-9 items-center justify-center rounded-full bg-white/90 shadow-sm backdrop-blur transition hover:scale-110"
      >
        <Heart className={cn('h-4 w-4 transition', fav ? 'fill-red-500 text-red-500' : 'text-ink')} />
      </button>
      <div className="mt-3 flex flex-1 flex-col">
        <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-graphite">{p.brand}</p>
        <Link to={`/loja/produto/${p.slug}`} className="mt-1 line-clamp-1 text-sm font-medium text-ink hover:underline">{p.name}</Link>
        <div className="mt-1 flex items-center gap-1.5">
          <Stars value={p.rating} size={11} />
          <span className="text-[11px] text-graphite">({p.reviewsCount})</span>
        </div>
        <div className="mt-1.5 flex flex-wrap items-baseline gap-2">
          <span className="text-[15px] font-semibold">{brl(price)}</span>
          {off > 0 && <span className="text-xs text-neutral-400 line-through">{brl(p.price)}</span>}
        </div>
        {!compact && <p className="text-[11px] text-graphite">ou 10x de {brl(price / 10)} sem juros</p>}
      </div>
    </div>
  );
}
