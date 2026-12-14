import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ChevronRight, Heart, Minus, Plus, Ruler, Share2, ShieldCheck, Truck, RefreshCcw, ZoomIn, Check, Bell, MapPin } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { Badge, Button, Empty, Modal, Stars, Tabs, Progress, Textarea, Input } from '@/components/ui';
import { ProductCard } from '@/components/store/ProductCard';
import { SectionTitle } from './Home';
import { brl, cn, discountPct, fdate, finalPrice, maskCep } from '@/lib/utils';
import { simulateShipping } from '@/hooks/useCart';
import { toast } from '@/store/toast';
import { uid } from '@/lib/utils';

export default function ProductDetail() {
  const { slug } = useParams();
  const products = useStore((s) => s.products);
  const categories = useStore((s) => s.categories);
  const allReviews = useStore((s) => s.reviews);
  const favorites = useStore((s) => s.favorites);
  const toggleFavorite = useStore((s) => s.toggleFavorite);
  const addToCart = useStore((s) => s.addToCart);
  const pushRecent = useStore((s) => s.pushRecent);
  const upsertReview = useStore((s) => s.upsertReview);
  const freeAbove = useStore((s) => s.settings.freeShippingAbove);
  const nav = useNavigate();
  const p = products.find((x) => x.slug === slug);

  const [img, setImg] = useState(0);
  const [size, setSize] = useState<string>();
  const [color, setColor] = useState<string>();
  const [qty, setQty] = useState(1);
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const [cep, setCep] = useState('');
  const [quotes, setQuotes] = useState<ReturnType<typeof simulateShipping> | null>(null);
  const [tab, setTab] = useState<'desc' | 'tech' | 'size'>('desc');
  const [guideOpen, setGuideOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [sizeError, setSizeError] = useState(false);

  useEffect(() => {
    if (!p) return;
    pushRecent(p.id);
    setImg(0); setQty(1); setQuotes(null);
    setSize(p.sizes.length === 1 ? p.sizes[0] : undefined);
    setColor(p.colors[0]?.name);
  }, [p?.id]);

  const reviews = useMemo(() => allReviews.filter((r) => r.productId === p?.id && r.status === 'approved'), [allReviews, p?.id]);
  const related = useMemo(() => (p ? products.filter((x) => x.categoryId === p.categoryId && x.id !== p.id && x.status === 'active').slice(0, 4) : []), [products, p]);

  if (!p) return <div className="container-x py-20"><Empty title="Produto não encontrado" action={<Link to="/loja"><Button>Voltar à loja</Button></Link>} /></div>;

  const cat = categories.find((c) => c.id === p.categoryId);
  const price = finalPrice(p);
  const off = discountPct(p);
  const fav = favorites.includes(p.id);
  const soldOut = p.stock <= 0;

  const add = (buyNow = false) => {
    if (soldOut) return;
    if (p.sizes.length > 1 && !size) { setSizeError(true); toast.error('Selecione um tamanho'); return; }
    addToCart(p.id, qty, size, color);
    if (buyNow) nav('/loja/checkout');
    else { toast.success('Adicionado à sacola', `${qty}x ${p.name}`); window.dispatchEvent(new Event('open-cart')); }
  };

  const dist = [5, 4, 3, 2, 1].map((s) => ({ s, n: reviews.filter((r) => r.rating === s).length }));

  return (
    <div className="container-x pt-6">
      <nav className="flex flex-wrap items-center gap-1 text-xs text-graphite">
        <Link to="/loja" className="hover:text-ink">Início</Link><ChevronRight className="h-3 w-3" />
        {cat && <><Link to={`/loja/categoria/${cat.slug}`} className="hover:text-ink">{cat.name}</Link><ChevronRight className="h-3 w-3" /></>}
        <span className="text-ink">{p.name}</span>
      </nav>

      <div className="mt-6 grid gap-10 lg:grid-cols-[1.15fr_1fr] xl:gap-16">
        {/* Galeria */}
        <div className="flex flex-col-reverse gap-3 sm:flex-row">
          <div className="no-scrollbar flex gap-3 overflow-x-auto sm:w-20 sm:flex-col">
            {p.images.map((src, i) => (
              <button key={i} onClick={() => setImg(i)} className={cn('aspect-[4/5] w-16 shrink-0 overflow-hidden rounded-lg ring-offset-2 transition sm:w-full', img === i ? 'ring-2 ring-ink' : 'opacity-70 ring-1 ring-line hover:opacity-100')}>
                <img src={src.replace('w=1000', 'w=200').replace('h=1250', 'h=250')} alt="" className="h-full w-full object-cover" />
              </button>
            ))}
          </div>
          <div
            className="relative aspect-[4/5] flex-1 cursor-zoom-in overflow-hidden rounded-2xl bg-mist"
            onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 }); }}
            onMouseLeave={() => setZoom(null)}
          >
            <img src={p.images[img]} alt={p.seo.alt ?? p.name} className="h-full w-full object-cover transition-transform duration-200" style={zoom ? { transform: 'scale(1.9)', transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined} />
            {!zoom && <span className="pointer-events-none absolute bottom-4 right-4 flex items-center gap-1.5 rounded-full bg-white/90 px-3 py-1.5 text-xs backdrop-blur"><ZoomIn className="h-3.5 w-3.5" /> Passe o mouse para ampliar</span>}
            <div className="absolute left-4 top-4 flex flex-col gap-1.5">
              {off > 0 && <span className="rounded-full bg-ink px-3 py-1 text-xs font-semibold text-white">-{off}%</span>}
            </div>
          </div>
        </div>

        {/* Info */}
        <div className="lg:sticky lg:top-36 lg:self-start">
          <p className="eyebrow">{p.brand}</p>
          <h1 className="h-display mt-2 text-4xl leading-tight sm:text-[42px]">{p.name}</h1>
          <div className="mt-3 flex items-center gap-3 text-sm">
            <Stars value={p.rating} />
            <a href="#avaliacoes" className="text-graphite underline-offset-2 hover:underline">{p.rating.toFixed(1)} · {p.reviewsCount} avaliações</a>
            <span className="text-neutral-300">|</span>
            <span className="text-xs text-graphite">SKU {p.sku}</span>
          </div>

          <div className="mt-6 flex flex-wrap items-baseline gap-3">
            <span className="text-3xl font-semibold">{brl(price)}</span>
            {off > 0 && <><span className="text-base text-neutral-400 line-through">{brl(p.price)}</span><Badge tone="red">-{off}% OFF</Badge></>}
          </div>
          <p className="mt-1 text-sm text-graphite">ou <b className="text-ink">10x de {brl(price / 10)}</b> sem juros · <b className="text-emerald-700">{brl(price * 0.95)}</b> no PIX (5% off)</p>

          {p.colors.length > 0 && (
            <div className="mt-7">
              <p className="mb-2.5 text-sm">Cor: <b>{color}</b></p>
              <div className="flex gap-2.5">
                {p.colors.map((c) => (
                  <button key={c.name} title={c.name} onClick={() => setColor(c.name)} className={cn('h-9 w-9 rounded-full ring-offset-2 transition', color === c.name ? 'ring-2 ring-ink' : 'ring-1 ring-line hover:ring-ink')} style={{ background: c.hex }} />
                ))}
              </div>
            </div>
          )}

          {p.sizes.length > 1 && (
            <div className="mt-6">
              <div className="mb-2.5 flex items-center justify-between text-sm">
                <p>Tamanho: <b>{size ?? '—'}</b></p>
                <button onClick={() => setGuideOpen(true)} className="flex items-center gap-1 text-xs underline underline-offset-2"><Ruler className="h-3.5 w-3.5" /> Guia de medidas</button>
              </div>
              <div className={cn('flex flex-wrap gap-2 rounded-xl', sizeError && 'animate-[fadeIn_.2s] ring-2 ring-red-200 ring-offset-4')}>
                {p.sizes.map((s) => (
                  <button key={s} onClick={() => { setSize(s); setSizeError(false); }} className={cn('h-11 min-w-[48px] rounded-lg border px-3 text-sm font-medium transition', size === s ? 'border-ink bg-ink text-white' : 'border-line hover:border-ink')}>{s}</button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6 flex items-center gap-3">
            <div className="flex h-12 items-center rounded-xl border border-line">
              <button className="px-3.5 hover:text-gold" onClick={() => setQty(Math.max(1, qty - 1))}><Minus className="h-4 w-4" /></button>
              <span className="w-8 text-center font-medium">{qty}</span>
              <button className="px-3.5 hover:text-gold" onClick={() => setQty(Math.min(Math.max(1, p.stock), qty + 1))}><Plus className="h-4 w-4" /></button>
            </div>
            <p className={cn('text-xs', p.stock <= p.minStock ? 'text-amber-700' : 'text-emerald-700')}>
              {soldOut ? 'Esgotado' : p.stock <= p.minStock ? `Últimas ${p.stock} unidades!` : 'Em estoque · pronta entrega'}
            </p>
          </div>

          <div className="mt-5 grid grid-cols-[1fr_auto] gap-2">
            {soldOut ? (
              <Button size="lg" variant="outline" icon={<Bell className="h-4 w-4" />} onClick={() => toast.success('Pronto!', 'Avisaremos por e-mail quando o produto voltar.')}>Avise-me quando chegar</Button>
            ) : (
              <Button size="lg" onClick={() => add(false)}>Adicionar à sacola</Button>
            )}
            <Button size="lg" variant="outline" className="w-14 px-0" onClick={() => { toggleFavorite(p.id); toast.info(fav ? 'Removido dos favoritos' : 'Adicionado aos favoritos'); }} aria-label="Favoritar">
              <Heart className={cn('h-5 w-5', fav && 'fill-red-500 text-red-500')} />
            </Button>
            {!soldOut && <Button size="lg" variant="gold" className="col-span-2" onClick={() => add(true)}>Comprar agora</Button>}
          </div>

          <div className="mt-6 rounded-xl border border-line p-4">
            <p className="flex items-center gap-2 text-sm font-medium"><Truck className="h-4 w-4 text-gold" /> Calcular frete e prazo</p>
            <form onSubmit={(e) => { e.preventDefault(); if (cep.replace(/\D/g, '').length !== 8) return toast.error('CEP inválido', 'Digite os 8 dígitos do CEP.'); setQuotes(simulateShipping(cep, price * qty, freeAbove)); }} className="mt-3 flex gap-2">
              <Input value={cep} onChange={(e) => setCep(maskCep(e.target.value))} placeholder="00000-000" className="h-10" leading={<MapPin className="h-4 w-4" />} />
              <Button type="submit" variant="secondary" className="h-10">Calcular</Button>
            </form>
            {quotes && (
              <ul className="mt-3 divide-y divide-line text-sm">
                {quotes.map((q) => (
                  <li key={q.id} className="flex items-center justify-between py-2">
                    <span><b className="font-medium">{q.name}</b> <span className="text-xs text-graphite">· {q.days}</span></span>
                    <span className={q.price === 0 ? 'font-semibold text-emerald-700' : ''}>{q.price === 0 ? 'Grátis' : brl(q.price)}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-5 grid grid-cols-3 gap-2 text-center text-[11px] text-graphite">
            <div className="rounded-xl bg-mist p-3"><ShieldCheck className="mx-auto mb-1 h-4 w-4 text-ink" />Compra segura</div>
            <div className="rounded-xl bg-mist p-3"><RefreshCcw className="mx-auto mb-1 h-4 w-4 text-ink" />1ª troca grátis</div>
            <button onClick={() => { navigator.clipboard?.writeText(window.location.href); toast.success('Link copiado!'); }} className="rounded-xl bg-mist p-3 hover:bg-line"><Share2 className="mx-auto mb-1 h-4 w-4 text-ink" />Compartilhar</button>
          </div>

          <div className="mt-8">
            <Tabs tabs={[{ id: 'desc', label: 'Descrição' }, { id: 'tech', label: 'Informações técnicas' }, { id: 'size', label: 'Medidas' }]} value={tab} onChange={setTab} />
            <div className="py-5 text-sm leading-relaxed text-graphite">
              {tab === 'desc' && <p>{p.description} Peça selecionada pela curadoria CustomStore, produzida com matéria-prima de alta qualidade e acabamento impecável.</p>}
              {tab === 'tech' && (
                <ul className="space-y-2">
                  {[...p.details, `Peso: ${p.weight} kg`, `Dimensões da embalagem: ${p.dimensions}`, `Código de barras: ${p.barcode}`].map((d) => <li key={d} className="flex gap-2"><Check className="mt-0.5 h-4 w-4 shrink-0 text-gold" />{d}</li>)}
                </ul>
              )}
              {tab === 'size' && <SizeTable compact />}
            </div>
          </div>
        </div>
      </div>

      {/* Avaliações */}
      <section id="avaliacoes" className="mt-20 scroll-mt-40">
        <SectionTitle eyebrow="O que dizem" title="Avaliações de clientes" />
        <div className="grid gap-10 lg:grid-cols-[320px_1fr]">
          <div className="rounded-2xl bg-mist p-6">
            <p className="text-5xl font-semibold">{p.rating.toFixed(1)}</p>
            <Stars value={p.rating} size={18} className="mt-2" />
            <p className="mt-1 text-sm text-graphite">{p.reviewsCount} avaliações</p>
            <div className="mt-5 space-y-2">
              {dist.map(({ s, n }) => (
                <div key={s} className="flex items-center gap-3 text-xs">
                  <span className="w-3">{s}</span>
                  <Progress value={reviews.length ? (n / reviews.length) * 100 : 0} tone="gold" />
                  <span className="w-5 text-right text-graphite">{n}</span>
                </div>
              ))}
            </div>
            <Button variant="outline" block className="mt-6" onClick={() => setReviewOpen(true)}>Escrever avaliação</Button>
          </div>
          <div className="divide-y divide-line">
            {reviews.length ? reviews.slice(0, 6).map((r) => (
              <div key={r.id} className="py-5 first:pt-0">
                <div className="flex items-center justify-between">
                  <Stars value={r.rating} />
                  <span className="text-xs text-graphite">{fdate(r.date)}</span>
                </div>
                <p className="mt-2 font-medium">{r.title}</p>
                <p className="mt-1 text-sm text-graphite">{r.comment}</p>
                <p className="mt-2 text-xs text-graphite">{r.customerName} · <span className="text-emerald-700">Compra verificada</span></p>
                {r.reply && <p className="mt-3 rounded-lg bg-mist p-3 text-xs text-graphite"><b className="text-ink">Resposta da loja:</b> {r.reply}</p>}
              </div>
            )) : <Empty title="Ainda sem avaliações" description="Seja a primeira pessoa a avaliar este produto." />}
          </div>
        </div>
      </section>

      {related.length > 0 && (
        <section className="mt-20">
          <SectionTitle eyebrow="Combine com" title="Produtos relacionados" link={cat ? `/loja/categoria/${cat.slug}` : undefined} />
          <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4">{related.map((r) => <ProductCard key={r.id} p={r} />)}</div>
        </section>
      )}

      <Modal open={guideOpen} onClose={() => setGuideOpen(false)} title="Guia de medidas" subtitle="Medidas do corpo em centímetros" size="lg"><SizeTable /></Modal>
      <ReviewModal open={reviewOpen} onClose={() => setReviewOpen(false)} onSubmit={(r) => { upsertReview({ id: uid('rv-'), productId: p.id, date: new Date().toISOString(), status: 'pending', ...r }); toast.success('Avaliação enviada!', 'Ela será publicada após moderação.'); }} />
    </div>
  );
}

function SizeTable({ compact }: { compact?: boolean }) {
  const rows = [['PP', '34', '80-84', '62-66', '86-90'], ['P', '36', '84-88', '66-70', '90-94'], ['M', '38-40', '88-94', '70-76', '94-100'], ['G', '42', '94-100', '76-82', '100-106'], ['GG', '44-46', '100-108', '82-90', '106-114']];
  return (
    <div>
      <table className="w-full text-sm">
        <thead><tr className="border-b border-line text-left text-xs uppercase tracking-wider text-graphite"><th className="py-2">Tam.</th><th>Numeração</th><th>Busto</th><th>Cintura</th><th>Quadril</th></tr></thead>
        <tbody>{rows.map((r) => <tr key={r[0]} className="border-b border-line">{r.map((c, i) => <td key={i} className={cn('py-2.5', i === 0 && 'font-semibold text-ink')}>{c}</td>)}</tr>)}</tbody>
      </table>
      {!compact && <p className="mt-4 text-xs text-graphite">Dica: em caso de dúvida entre dois tamanhos, escolha o maior. Fale com nosso atendimento pelo WhatsApp para uma consultoria de caimento.</p>}
    </div>
  );
}

function ReviewModal({ open, onClose, onSubmit }: { open: boolean; onClose: () => void; onSubmit: (r: { rating: number; title: string; comment: string; customerName: string }) => void }) {
  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');
  const [name, setName] = useState('');
  return (
    <Modal open={open} onClose={onClose} title="Avaliar produto" footer={<><Button variant="outline" size="sm" onClick={onClose}>Cancelar</Button><Button size="sm" onClick={() => { if (!title || !comment || !name) return toast.error('Preencha todos os campos'); onSubmit({ rating, title, comment, customerName: name }); setTitle(''); setComment(''); onClose(); }}>Enviar avaliação</Button></>}>
      <div className="space-y-4">
        <div className="flex gap-1">{[1, 2, 3, 4, 5].map((i) => <button key={i} onClick={() => setRating(i)} className={cn('text-3xl', i <= rating ? 'text-gold' : 'text-line')}>★</button>)}</div>
        <Input placeholder="Seu nome" value={name} onChange={(e) => setName(e.target.value)} />
        <Input placeholder="Título da avaliação" value={title} onChange={(e) => setTitle(e.target.value)} />
        <Textarea placeholder="Conte o que achou do produto" value={comment} onChange={(e) => setComment(e.target.value)} />
      </div>
    </Modal>
  );
}
