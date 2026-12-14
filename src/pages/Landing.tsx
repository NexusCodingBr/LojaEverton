import { Link } from 'react-router-dom';
import { ArrowRight, LayoutDashboard, Store, Monitor, BarChart3, Package, Wallet, Megaphone, Search, ShieldCheck, Smartphone } from 'lucide-react';
import { ProLogo, StoreLogo, CustomStoreBadge } from '@/components/store/Logo';
import { EDITORIAL } from '@/data/images';

export default function Landing() {
  return (
    <div className="relative min-h-screen overflow-hidden bg-ink text-white">
      <div className="pointer-events-none absolute inset-0 opacity-[0.07]" style={{ backgroundImage: 'radial-gradient(circle at 1px 1px, #fff 1px, transparent 0)', backgroundSize: '28px 28px' }} />
      <div className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full bg-gold/20 blur-[120px]" />
      <div className="pointer-events-none absolute -bottom-52 -left-40 h-[480px] w-[480px] rounded-full bg-gold/10 blur-[120px]" />

      <div className="container-x relative flex min-h-screen flex-col py-8">
        <header className="flex items-center justify-between">
          <ProLogo />
          <span className="hidden rounded-full border border-white/15 px-3 py-1 text-[11px] uppercase tracking-[0.2em] text-white/60 sm:inline-block">Protótipo · Versão demonstrativa</span>
        </header>

        <div className="grid flex-1 items-center gap-14 py-14 lg:grid-cols-[1.05fr_1fr]">
          <div className="animate-fadeUp">
            <CustomStoreBadge size={112} className="mb-8 shadow-[0_10px_40px_rgba(0,0,0,0.5)]" />
            <p className="eyebrow text-gold">Plataforma completa de varejo de moda</p>
            <h1 className="h-display mt-5 text-5xl leading-[1.02] sm:text-6xl xl:text-7xl">
              Loja virtual, gestão e <em className="text-gold">frente de caixa</em> em uma só plataforma.
            </h1>
            <p className="mt-6 max-w-xl text-base leading-relaxed text-white/60">
              Conheça a <b className="text-white">CustomStore</b> na prática: catálogo, carrinho, checkout, área do cliente, painel administrativo com financeiro, marketing, SEO, estoque compartilhado e PDV para lojas físicas.
            </p>
            <div className="mt-9 flex flex-wrap gap-3">
              <Link to="/loja" className="group inline-flex h-13 items-center gap-2 rounded-xl bg-white px-6 py-3.5 text-sm font-semibold text-ink transition hover:bg-gold-light">
                <Store className="h-4 w-4" /> Entrar na loja demonstrativa <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
              </Link>
              <Link to="/admin" className="group inline-flex h-13 items-center gap-2 rounded-xl border border-white/20 px-6 py-3.5 text-sm font-semibold transition hover:border-gold hover:text-gold">
                <LayoutDashboard className="h-4 w-4" /> Acessar painel administrativo
              </Link>
              <Link to="/admin/pdv" className="inline-flex h-13 items-center gap-2 rounded-xl px-4 py-3.5 text-sm font-medium text-white/70 transition hover:text-white">
                <Monitor className="h-4 w-4" /> Abrir PDV
              </Link>
            </div>
            <div className="mt-12 grid max-w-xl grid-cols-2 gap-x-6 gap-y-4 sm:grid-cols-4">
              {[[Package, 'Catálogo & estoque'], [Wallet, 'Financeiro'], [Megaphone, 'Marketing & anúncios'], [Search, 'SEO'], [BarChart3, 'Relatórios'], [Monitor, 'PDV & caixa'], [Smartphone, 'Responsivo'], [ShieldCheck, 'Pronto p/ APIs']].map(([I, l]) => {
                const Icon = I as typeof Package;
                return <div key={l as string} className="flex items-center gap-2 text-xs text-white/60"><Icon className="h-4 w-4 text-gold" /> {l as string}</div>;
              })}
            </div>
          </div>

          <div className="relative hidden h-[620px] lg:block">
            <Link to="/loja" className="group absolute left-0 top-6 h-[440px] w-[62%] overflow-hidden rounded-3xl shadow-2xl ring-1 ring-white/10">
              <img src={EDITORIAL.heroWoman} alt="" className="h-full w-full object-cover transition duration-1000 group-hover:scale-105" />
              <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-transparent" />
              <div className="absolute bottom-6 left-6"><StoreLogo light /><p className="mt-3 text-xs text-white/70">Loja virtual demonstrativa →</p></div>
            </Link>
            <Link to="/admin" className="group absolute bottom-0 right-0 w-[60%] overflow-hidden rounded-3xl bg-white p-5 text-ink shadow-2xl ring-1 ring-white/10 transition hover:-translate-y-1">
              <div className="flex items-center justify-between">
                <ProLogo light={false} />
                <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-medium text-emerald-700">● ao vivo</span>
              </div>
              <div className="mt-5 grid grid-cols-2 gap-3">
                {[['Faturamento', 'R$ 128,4 mil', '+18%'], ['Pedidos', '214', '+9%'], ['Ticket médio', 'R$ 612', '+4%'], ['Conversão', '2,4%', '+0,3pp']].map(([l, v, d]) => (
                  <div key={l} className="rounded-xl border border-line p-3">
                    <p className="text-[10px] text-graphite">{l}</p>
                    <p className="mt-1 text-base font-semibold">{v}</p>
                    <p className="text-[10px] font-medium text-emerald-600">{d}</p>
                  </div>
                ))}
              </div>
              <div className="mt-4 flex h-20 items-end gap-1.5">
                {[38, 52, 44, 61, 58, 72, 66, 80, 74, 92, 86, 100].map((h, i) => <span key={i} className="flex-1 rounded-t bg-ink/90 transition-all group-hover:bg-gold" style={{ height: `${h}%`, transitionDelay: `${i * 25}ms` }} />)}
              </div>
              <p className="mt-3 text-xs text-graphite">Painel administrativo →</p>
            </Link>
            <div className="absolute right-6 top-0 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-xl">
              <p className="text-[10px] uppercase tracking-[0.2em] text-gold">Canais unificados</p>
              <div className="mt-2 flex gap-5 text-sm">
                <div><p className="text-white/50 text-[11px]">Online</p><p className="font-semibold">66%</p></div>
                <div><p className="text-white/50 text-[11px]">Loja física</p><p className="font-semibold">34%</p></div>
              </div>
            </div>
          </div>
        </div>

        <footer className="flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-white/40 sm:flex-row">
          <span>Todos os dados exibidos são fictícios e servem apenas para demonstração.</span>
          <span>© {new Date().getFullYear()} CustomStore</span>
        </footer>
      </div>
    </div>
  );
}
