import { useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { Heart, Search, Package, MapPin, Clock, Phone } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { Button, Empty, Input } from '@/components/ui';
import { ProductCard } from '@/components/store/ProductCard';
import { OrderSummaryCard, TrackingTimeline } from '@/components/store/OrderTracking';
import { toast } from '@/store/toast';
import { EDITORIAL } from '@/data/images';

export function TrackOrder() {
  const [params] = useSearchParams();
  const orders = useStore((s) => s.orders);
  const [q, setQ] = useState(params.get('pedido') ?? '');
  const [query, setQuery] = useState(params.get('pedido') ?? '');
  const order = useMemo(() => {
    const t = query.trim().toUpperCase().replace('#', '');
    if (!t) return undefined;
    return orders.find((o) => o.number.replace('#', '') === t || o.number.replace(/\D/g, '') === t.replace(/\D/g, '') || o.tracking === t);
  }, [orders, query]);
  const sample = orders.find((o) => o.channel === 'online' && o.status === 'shipped');
  return (
    <div className="container-x max-w-4xl py-12">
      <div className="text-center">
        <Package className="mx-auto h-8 w-8 text-gold" />
        <h1 className="h-display mt-4 text-4xl">Acompanhe seu pedido</h1>
        <p className="mt-2 text-sm text-graphite">Digite o número do pedido ou o código de rastreamento.</p>
      </div>
      <form onSubmit={(e) => { e.preventDefault(); setQuery(q); if (q && !orders.length) toast.error('Pedido não encontrado'); }} className="mx-auto mt-8 flex max-w-lg gap-2">
        <Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ex.: CST-10842 ou LM123456789BR" leading={<Search className="h-4 w-4" />} className="h-12" />
        <Button type="submit" size="lg">Rastrear</Button>
      </form>
      {sample && !query && <p className="mt-3 text-center text-xs text-graphite">Exemplo demonstrativo: <button className="underline" onClick={() => { setQ(sample.number); setQuery(sample.number); }}>{sample.number}</button></p>}
      {query && (order ? (
        <div className="mt-10 space-y-6 animate-fadeUp">
          <div className="rounded-2xl border border-line bg-white p-6 shadow-soft"><h3 className="mb-6 font-semibold">Linha do tempo da entrega</h3><TrackingTimeline order={order} /></div>
          <div className="rounded-2xl border border-line bg-white p-6 shadow-soft"><OrderSummaryCard order={order} /></div>
        </div>
      ) : <Empty title="Pedido não encontrado" description="Confira o número digitado e tente novamente." />)}
    </div>
  );
}

export function Favorites() {
  const favs = useStore((s) => s.favorites);
  const products = useStore((s) => s.products);
  const list = useMemo(() => products.filter((p) => favs.includes(p.id)), [products, favs]);
  return (
    <div className="container-x py-12">
      <h1 className="h-display text-4xl">Lista de favoritos</h1>
      <p className="mt-1 text-sm text-graphite">{list.length} produto(s) salvo(s)</p>
      <div className="mt-8">
        {list.length ? <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 lg:grid-cols-4">{list.map((p) => <ProductCard key={p.id} p={p} />)}</div>
          : <Empty icon={<Heart className="h-6 w-6" />} title="Nenhum favorito ainda" description="Toque no coração dos produtos para salvá-los." action={<Link to="/loja/novidades"><Button>Explorar novidades</Button></Link>} />}
      </div>
    </div>
  );
}

const PAGES: Record<string, { title: string; body: string[] }> = {
  sobre: { title: 'Sobre a CustomStore', body: ['Fundada em 2012 no coração dos Jardins, em São Paulo, a CustomStore nasceu da paixão por peças atemporais e tecidos nobres.', 'Nossa curadoria reúne marcas autorais brasileiras e internacionais, sempre com foco em qualidade, caimento impecável e atendimento personalizado.', 'Hoje atendemos clientes em todo o Brasil por meio da loja virtual e recebemos você na nossa flagship store, com atelier de ajustes e consultoria de estilo.'] },
  trocas: { title: 'Trocas e devoluções', body: ['A primeira troca é gratuita em até 30 dias após o recebimento.', 'Para devoluções por arrependimento, o prazo é de 7 dias corridos, conforme o Código de Defesa do Consumidor.', 'As peças devem estar sem sinais de uso, com etiqueta e na embalagem original. Solicite pela área Minha conta > Meus pedidos.'] },
  medidas: { title: 'Guia de medidas', body: ['Utilize uma fita métrica e meça o corpo sem apertar.', 'Busto: contorne a parte mais volumosa. Cintura: a parte mais estreita do tronco. Quadril: a parte mais larga.', 'Cada página de produto possui uma tabela específica de medidas. Em caso de dúvida, fale com nosso atendimento.'] },
  contato: { title: 'Fale conosco', body: ['Atendimento de segunda a sábado, das 9h às 21h.', 'WhatsApp, telefone e e-mail disponíveis no rodapé.', 'Para pedidos já realizados, informe o número do pedido para agilizar o atendimento.'] },
  lojas: { title: 'Nossas lojas', body: ['CustomStore Jardins — Rua Oscar Freire, 1000, São Paulo/SP. Seg. a sáb., 10h às 20h.', 'Retire suas compras online em até 2 horas na loja física.', 'Estoque unificado: o que você vê no site está disponível também na loja.'] },
  privacidade: { title: 'Política de privacidade', body: ['Seus dados são tratados conforme a Lei Geral de Proteção de Dados (LGPD).', 'Utilizamos suas informações apenas para processar pedidos, prestar atendimento e, com seu consentimento, enviar comunicações.', 'Você pode solicitar a exclusão dos seus dados a qualquer momento.'] },
  termos: { title: 'Termos de uso', body: ['Este site é uma demonstração da plataforma CustomStore.', 'Os produtos, preços, clientes e pedidos exibidos são fictícios.', 'Nenhuma transação financeira real é realizada.'] },
};

export function Institutional() {
  const { page = 'sobre' } = useParams();
  const settings = useStore((s) => s.settings);
  const p = PAGES[page] ?? PAGES.sobre;
  return (
    <div>
      <section className="relative h-64 overflow-hidden bg-ink">
        <img src={EDITORIAL.boutique} alt="" className="absolute inset-0 h-full w-full object-cover opacity-50" />
        <div className="container-x relative flex h-full items-end pb-10"><h1 className="h-display text-5xl text-white">{p.title}</h1></div>
      </section>
      <div className="container-x grid gap-12 py-14 lg:grid-cols-[220px_1fr_300px]">
        <nav className="space-y-1">
          {Object.entries(PAGES).map(([k, v]) => <Link key={k} to={`/loja/institucional/${k}`} className={`block rounded-lg px-3 py-2 text-sm ${k === page ? 'bg-ink text-white' : 'hover:bg-mist'}`}>{v.title}</Link>)}
        </nav>
        <article className="space-y-5 text-[15px] leading-relaxed text-graphite">{p.body.map((b, i) => <p key={i}>{b}</p>)}</article>
        <aside className="h-fit space-y-3 rounded-2xl bg-mist p-6 text-sm">
          <p className="font-semibold">Atendimento</p>
          <p className="flex gap-2"><Phone className="h-4 w-4" />{settings.phone}</p>
          <p className="flex gap-2"><MapPin className="h-4 w-4" />{settings.address}</p>
          <p className="flex gap-2"><Clock className="h-4 w-4" />Seg. a sáb. — 9h às 21h</p>
        </aside>
      </div>
    </div>
  );
}
