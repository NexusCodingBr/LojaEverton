import { useEffect, useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronLeft, ChevronRight, Sparkles, Gift, ExternalLink } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { ProductCard } from '@/components/store/ProductCard';
import { Button } from '@/components/ui';
import { EDITORIAL } from '@/data/images';
import { cn, discountPct } from '@/lib/utils';
import { toast } from '@/store/toast';
import type { Product } from '@/types';

export default function Home() {
  const allProducts = useStore((s) => s.products);
  const allCategories = useStore((s) => s.categories);
  const products = useMemo(() => allProducts.filter((p) => p.status === 'active'), [allProducts]);
  const categories = useMemo(() => allCategories.filter((c) => c.active), [allCategories]);
  const campaigns = useStore((s) => s.campaigns);
  const recent = useStore((s) => s.recent);

  const heroes = campaigns.filter((c) => c.position === 'hero' && c.status === 'active');
  const slides = [
    ...heroes.map((c) => ({ img: c.banner, eyebrow: 'Nova coleção', title: c.title, text: c.description, cta: c.cta ?? 'Comprar', link: c.link })),
    { img: EDITORIAL.heroWoman2, eyebrow: 'Edição limitada', title: 'A arte de vestir bem', text: 'Peças de alfaiataria e tecidos nobres selecionados para a estação.', cta: 'Explorar feminino', link: '/loja/categoria/feminino' },
    { img: EDITORIAL.heroMan, eyebrow: 'Masculino', title: 'Essenciais com presença', text: 'Alfaiataria contemporânea e básicos premium.', cta: 'Ver masculino', link: '/loja/categoria/masculino' },
  ];
  const ads = campaigns.filter((c) => c.kind === 'ad' && c.status === 'active' && c.position === 'between');
  const secondary = campaigns.filter((c) => c.position === 'secondary' && c.status === 'active');

  const sorted = useMemo(() => {
    const newest = [...products].sort((a, b) => +new Date(b.createdAt) - +new Date(a.createdAt)).slice(0, 10);
    const best = [...products].sort((a, b) => b.sold - a.sold).slice(0, 8);
    const promo = products.filter((p) => discountPct(p) > 0).sort((a, b) => discountPct(b) - discountPct(a)).slice(0, 10);
    const fem = products.filter((p) => p.categoryId === 'cat-fem').slice(0, 4);
    const masc = products.filter((p) => p.categoryId === 'cat-masc').slice(0, 4);
    const recs = (recent.length ? recent.map((id) => products.find((p) => p.id === id)).filter(Boolean) as Product[] : [])
      .concat([...products].sort((a, b) => b.rating - a.rating)).filter((p, i, a) => a.findIndex((x) => x.id === p.id) === i).slice(0, 8);
    return { newest, best, promo, fem, masc, recs };
  }, [products, recent]);

  return (
    <div>
      <Hero slides={slides} />

      {/* Categorias */}
      <section className="container-x mt-16">
        <SectionTitle eyebrow="Explore" title="Categorias em destaque" link="/loja/novidades" />
        <div className="no-scrollbar -mx-4 flex snap-x gap-4 overflow-x-auto px-4 pb-2 sm:mx-0 sm:grid sm:grid-cols-3 sm:px-0 lg:grid-cols-9">
          {categories.map((c) => (
            <Link key={c.id} to={`/loja/categoria/${c.slug}`} className="group w-32 shrink-0 snap-start text-center sm:w-auto">
              <div className="aspect-square overflow-hidden rounded-full bg-mist ring-1 ring-line transition group-hover:ring-2 group-hover:ring-gold">
                <img src={c.image} alt={c.name} loading="lazy" className="h-full w-full object-cover transition duration-700 group-hover:scale-110" />
              </div>
              <p className="mt-3 text-xs font-medium uppercase tracking-[0.15em]">{c.name}</p>
            </Link>
          ))}
        </div>
      </section>

      {/* Coleção feminina */}
      <section className="container-x mt-20 grid gap-8 lg:grid-cols-[1fr_1.4fr] lg:gap-12">
        <Link to="/loja/categoria/feminino" className="group relative min-h-[460px] overflow-hidden rounded-2xl">
          <img src={EDITORIAL.women} alt="Coleção feminina" className="absolute inset-0 h-full w-full object-cover transition duration-1000 group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent" />
          <div className="absolute bottom-8 left-8 right-8 text-white">
            <p className="eyebrow text-gold-light">Coleção feminina</p>
            <h3 className="h-display mt-2 text-4xl">Feminilidade com atitude</h3>
            <span className="mt-5 inline-flex items-center gap-2 border-b border-white pb-1 text-sm">Ver coleção <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span>
          </div>
        </Link>
        <div className="grid grid-cols-2 gap-x-4 gap-y-8">{sorted.fem.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      </section>

      {/* Novidades */}
      <section className="mt-20">
        <div className="container-x"><SectionTitle eyebrow="Acabou de chegar" title="Novidades" link="/loja/novidades" /></div>
        <ProductRail products={sorted.newest} />
      </section>

      {/* Banner secundário duplo */}
      <section className="container-x mt-20 grid gap-4 md:grid-cols-2">
        {(secondary.length ? secondary.slice(0, 2) : []).map((c) => (
          <Link key={c.id} to={c.link} className="group relative h-[360px] overflow-hidden rounded-2xl">
            <img src={c.banner} alt={c.title} className="absolute inset-0 h-full w-full object-cover transition duration-1000 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-r from-ink/75 to-transparent" />
            <div className="absolute left-8 top-1/2 max-w-xs -translate-y-1/2 text-white">
              <p className="eyebrow text-gold-light">Campanha</p>
              <h3 className="h-display mt-2 text-4xl">{c.title}</h3>
              <p className="mt-2 text-sm text-white/75">{c.description}</p>
              <Button variant="light" size="sm" className="mt-5">{c.cta ?? 'Comprar'} <ArrowRight className="h-4 w-4" /></Button>
            </div>
          </Link>
        ))}
      </section>

      {/* Masculino */}
      <section className="container-x mt-20 grid gap-8 lg:grid-cols-[1.4fr_1fr] lg:gap-12">
        <div className="order-2 grid grid-cols-2 gap-x-4 gap-y-8 lg:order-1">{sorted.masc.map((p) => <ProductCard key={p.id} p={p} />)}</div>
        <Link to="/loja/categoria/masculino" className="group relative order-1 min-h-[460px] overflow-hidden rounded-2xl lg:order-2">
          <img src={EDITORIAL.men} alt="Coleção masculina" className="absolute inset-0 h-full w-full object-cover transition duration-1000 group-hover:scale-105" />
          <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent" />
          <div className="absolute bottom-8 left-8 right-8 text-white">
            <p className="eyebrow text-gold-light">Coleção masculina</p>
            <h3 className="h-display mt-2 text-4xl">Alfaiataria contemporânea</h3>
            <span className="mt-5 inline-flex items-center gap-2 border-b border-white pb-1 text-sm">Ver coleção <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" /></span>
          </div>
        </Link>
      </section>

      {/* Mais vendidos */}
      <section className="container-x mt-20">
        <SectionTitle eyebrow="Os favoritos" title="Mais vendidos" link="/loja/novidades?ordem=vendidos" />
        <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">{sorted.best.map((p) => <ProductCard key={p.id} p={p} />)}</div>
      </section>

      {/* Banner publicitário (anúncio) */}
      {ads[0] && (
        <section className="container-x mt-20">
          <a href={ads[0].link} onClick={(e) => { e.preventDefault(); toast.info('Anúncio demonstrativo', `Link: ${ads[0].link}`); }} className="group relative flex min-h-[220px] items-center overflow-hidden rounded-2xl bg-mist">
            <img src={ads[0].banner} alt="" className="absolute inset-y-0 right-0 h-full w-full object-cover opacity-90 transition duration-1000 group-hover:scale-105 md:w-1/2" />
            <div className="absolute inset-0 bg-gradient-to-r from-mist via-mist/95 to-transparent md:via-mist" />
            <div className="relative p-8 md:p-12">
              <span className="rounded-full border border-line bg-white px-2.5 py-1 text-[10px] uppercase tracking-[0.2em] text-graphite">Publicidade · {ads[0].advertiser}</span>
              <h3 className="h-display mt-4 text-3xl md:text-4xl">{ads[0].title}</h3>
              <p className="mt-2 max-w-md text-sm text-graphite">{ads[0].description}</p>
              <span className="mt-5 inline-flex items-center gap-2 text-sm font-semibold">{ads[0].cta ?? 'Saiba mais'} <ExternalLink className="h-4 w-4" /></span>
            </div>
          </a>
        </section>
      )}

      {/* Promoções */}
      <section className="mt-20 bg-mist py-16">
        <div className="container-x flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="eyebrow text-red-700">Até 30% off</p>
            <h2 className="h-display mt-2 text-4xl">Ofertas da semana</h2>
          </div>
          <Countdown />
        </div>
        <ProductRail products={sorted.promo} />
      </section>

      {/* Marcas */}
      <section className="container-x mt-20">
        <p className="eyebrow text-center">Marcas que você encontra aqui</p>
        <div className="mt-8 grid grid-cols-2 items-center gap-6 sm:grid-cols-4 lg:grid-cols-8">
          {['Maison Ébène', 'Atelier Noir', 'Aurum', 'Essenza', 'Orion Time', 'Cuoio', 'Velours', 'Solenne'].map((b) => (
            <Link key={b} to={`/loja/novidades?marca=${encodeURIComponent(b)}`} className="flex h-16 items-center justify-center rounded-xl border border-line font-serif text-lg tracking-wider text-graphite transition hover:border-ink hover:text-ink">{b}</Link>
          ))}
        </div>
      </section>

      {/* Editorial presentes */}
      <section className="container-x mt-20 grid gap-4 md:grid-cols-3">
        {[[EDITORIAL.watches, 'Relógios', 'Precisão e elegância', '/loja/categoria/relogios'], [EDITORIAL.perfume, 'Perfumes', 'Fragrâncias autorais', '/loja/categoria/perfumes'], [EDITORIAL.bags, 'Bolsas', 'Couro legítimo', '/loja/categoria/bolsas']].map(([img, t, d, to]) => (
          <Link key={t} to={to} className="group relative h-[420px] overflow-hidden rounded-2xl">
            <img src={img} alt={t} className="absolute inset-0 h-full w-full object-cover transition duration-1000 group-hover:scale-105" />
            <div className="absolute inset-0 bg-gradient-to-t from-ink/70 to-transparent" />
            <div className="absolute bottom-6 left-6 text-white">
              <p className="eyebrow text-white/70">{d}</p>
              <p className="h-display text-3xl">{t}</p>
            </div>
          </Link>
        ))}
      </section>

      {/* Recomendados */}
      <section className="mt-20">
        <div className="container-x"><SectionTitle eyebrow={recent.length ? 'Baseado na sua navegação' : 'Curadoria CustomStore'} title="Recomendados para você" /></div>
        <ProductRail products={sorted.recs} />
      </section>

      {/* Newsletter */}
      <Newsletter />
    </div>
  );
}

function Hero({ slides }: { slides: { img: string; eyebrow: string; title: string; text: string; cta: string; link: string }[] }) {
  const [i, setI] = useState(0);
  useEffect(() => { const t = setInterval(() => setI((x) => (x + 1) % slides.length), 6500); return () => clearInterval(t); }, [slides.length]);
  return (
    <section className="relative h-[78vh] min-h-[520px] overflow-hidden bg-ink">
      {slides.map((s, k) => (
        <div key={k} className={cn('absolute inset-0 transition-opacity duration-1000', k === i ? 'opacity-100' : 'pointer-events-none opacity-0')}>
          <img src={s.img} alt={s.title} className={cn('h-full w-full object-cover object-top transition-transform duration-[7000ms]', k === i ? 'scale-105' : 'scale-100')} />
          <div className="absolute inset-0 bg-gradient-to-r from-ink/70 via-ink/25 to-transparent" />
          <div className="container-x absolute inset-0 flex items-center">
            <div key={i} className="max-w-xl animate-fadeUp text-white">
              <p className="eyebrow text-gold-light">{s.eyebrow}</p>
              <h1 className="h-display mt-4 text-5xl leading-[1.02] sm:text-7xl">{s.title}</h1>
              <p className="mt-5 max-w-md text-base text-white/80">{s.text}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link to={s.link}><Button variant="light" size="lg">{s.cta} <ArrowRight className="h-4 w-4" /></Button></Link>
                <Link to="/loja/ofertas"><Button variant="ghost" size="lg" className="border border-white/40 text-white hover:border-white hover:bg-white/10">Ver ofertas</Button></Link>
              </div>
            </div>
          </div>
        </div>
      ))}
      <div className="absolute bottom-8 left-1/2 flex -translate-x-1/2 gap-2">
        {slides.map((_, k) => <button key={k} onClick={() => setI(k)} className={cn('h-1 rounded-full transition-all', k === i ? 'w-10 bg-white' : 'w-5 bg-white/40')} aria-label={`Slide ${k + 1}`} />)}
      </div>
      <button onClick={() => setI((i - 1 + slides.length) % slides.length)} className="absolute left-4 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 text-white backdrop-blur hover:bg-white/10 md:flex"><ChevronLeft className="h-5 w-5" /></button>
      <button onClick={() => setI((i + 1) % slides.length)} className="absolute right-4 top-1/2 hidden h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full border border-white/30 text-white backdrop-blur hover:bg-white/10 md:flex"><ChevronRight className="h-5 w-5" /></button>
    </section>
  );
}

export function SectionTitle({ eyebrow, title, link }: { eyebrow?: string; title: string; link?: string }) {
  return (
    <div className="mb-8 flex items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h2 className="h-display mt-2 text-3xl sm:text-4xl">{title}</h2>
      </div>
      {link && <Link to={link} className="link-underline hidden shrink-0 items-center gap-1 text-sm font-medium sm:inline-flex">Ver tudo <ArrowRight className="h-4 w-4" /></Link>}
    </div>
  );
}

export function ProductRail({ products }: { products: Product[] }) {
  const ref = useRef<HTMLDivElement>(null);
  const scroll = (d: number) => ref.current?.scrollBy({ left: d * ref.current.clientWidth * 0.8, behavior: 'smooth' });
  return (
    <div className="relative">
      <div ref={ref} className="no-scrollbar container-x mt-8 flex snap-x gap-4 overflow-x-auto pb-2">
        {products.map((p) => <ProductCard key={p.id} p={p} className="w-[46%] shrink-0 snap-start sm:w-[31%] lg:w-[23%] xl:w-[19%]" />)}
      </div>
      <button onClick={() => scroll(-1)} className="absolute left-2 top-[38%] hidden h-11 w-11 items-center justify-center rounded-full bg-white shadow-lift transition hover:scale-105 lg:flex"><ChevronLeft className="h-5 w-5" /></button>
      <button onClick={() => scroll(1)} className="absolute right-2 top-[38%] hidden h-11 w-11 items-center justify-center rounded-full bg-white shadow-lift transition hover:scale-105 lg:flex"><ChevronRight className="h-5 w-5" /></button>
    </div>
  );
}

function Countdown() {
  const [t, setT] = useState(() => { const e = new Date(); e.setHours(23, 59, 59, 999); return +e - Date.now(); });
  useEffect(() => { const i = setInterval(() => setT((x) => Math.max(0, x - 1000)), 1000); return () => clearInterval(i); }, []);
  const h = Math.floor(t / 3600000), m = Math.floor((t % 3600000) / 60000), s = Math.floor((t % 60000) / 1000);
  return (
    <div className="flex items-center gap-3">
      <span className="text-xs uppercase tracking-[0.2em] text-graphite">Termina em</span>
      {[h, m, s].map((v, i) => <span key={i} className="flex h-12 w-12 items-center justify-center rounded-lg bg-ink font-mono text-lg font-semibold text-white">{String(v).padStart(2, '0')}</span>)}
      <Link to="/loja/ofertas" className="ml-2"><Button variant="outline" size="sm">Ver todas</Button></Link>
    </div>
  );
}

function Newsletter() {
  const [email, setEmail] = useState('');
  return (
    <section className="container-x mt-20">
      <div className="relative overflow-hidden rounded-3xl bg-ink px-6 py-16 text-center text-white sm:px-16">
        <img src={EDITORIAL.rack2} alt="" className="absolute inset-0 h-full w-full object-cover opacity-20" />
        <div className="relative mx-auto max-w-xl">
          <Gift className="mx-auto h-8 w-8 text-gold" />
          <h2 className="h-display mt-4 text-4xl sm:text-5xl">Ganhe 15% na primeira compra</h2>
          <p className="mt-3 text-sm text-white/70">Assine a newsletter e receba lançamentos, convites para eventos e ofertas exclusivas.</p>
          <form onSubmit={(e) => { e.preventDefault(); if (!/\S+@\S+\.\S+/.test(email)) return toast.error('Informe um e-mail válido'); toast.success('Bem-vinda(o) à CustomStore!', 'Use o cupom BEMVINDO15 na sua primeira compra.'); setEmail(''); }} className="mx-auto mt-8 flex max-w-md flex-col gap-2 sm:flex-row">
            <input value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Digite seu melhor e-mail" className="h-12 flex-1 rounded-xl bg-white/10 px-4 text-sm text-white ring-1 ring-white/20 placeholder:text-white/40 focus:ring-gold" />
            <Button variant="gold" size="lg" type="submit"><Sparkles className="h-4 w-4" /> Quero meu cupom</Button>
          </form>
        </div>
      </div>
    </section>
  );
}
