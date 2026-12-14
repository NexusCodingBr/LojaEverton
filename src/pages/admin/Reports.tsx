import { useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Download, Printer, ShoppingBag, Package, Boxes, Users, ShoppingCart, Wallet, Megaphone, Globe, Ticket, GitCompare } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { Badge, Button, Card, Select, StatCard, Tabs, DemoNotice } from '@/components/ui';
import { AreaSeries, BarSeries, Donut, LineSeries, PageHeader } from '@/components/admin/Charts';
import { PERIODS, type Period, periodRange, inRange, valid, revenueSeries, byCategory, topProducts, paymentMix, trafficSources, financeMonthly, expenseDistribution, kpis } from '@/lib/metrics';
import { brl, compact, exportCSV, num, pct } from '@/lib/utils';
import { ORDER_STATUS } from '@/lib/labels';
import { toast } from '@/store/toast';
import type { OrderStatus } from '@/types';

const TABS = [
  { id: 'vendas', label: 'Vendas', icon: ShoppingBag }, { id: 'canais', label: 'Canais', icon: GitCompare }, { id: 'produtos', label: 'Produtos', icon: Package },
  { id: 'estoque', label: 'Estoque', icon: Boxes }, { id: 'clientes', label: 'Clientes', icon: Users }, { id: 'pedidos', label: 'Pedidos', icon: ShoppingCart },
  { id: 'financeiro', label: 'Financeiro', icon: Wallet }, { id: 'anuncios', label: 'Anúncios', icon: Megaphone }, { id: 'trafego', label: 'Tráfego', icon: Globe }, { id: 'cupons', label: 'Cupons', icon: Ticket },
] as const;
type TabId = (typeof TABS)[number]['id'];

export default function Reports() {
  const [params, setParams] = useSearchParams();
  const tab = (params.get('aba') as TabId) || 'vendas';
  const [period, setPeriod] = useState<Period>('30d');
  const [cat, setCat] = useState('');
  const orders = useStore((s) => s.orders);
  const products = useStore((s) => s.products);
  const categories = useStore((s) => s.categories);
  const customers = useStore((s) => s.customers);
  const finance = useStore((s) => s.finance);
  const campaigns = useStore((s) => s.campaigns);
  const coupons = useStore((s) => s.coupons);

  const filtered = useMemo(() => {
    const { start, end } = periodRange(period);
    return orders.filter((o) => inRange(o.date, start, end)).map((o) => cat ? { ...o, items: o.items.filter((i) => products.find((p) => p.id === i.productId)?.categoryId === cat) } : o).filter((o) => o.items.length);
  }, [orders, period, cat, products]);
  const ok = filtered.filter(valid);
  const revenue = ok.reduce((s, o) => s + (cat ? o.items.reduce((a, i) => a + i.price * i.qty, 0) : o.total), 0);

  let rows: Record<string, unknown>[] = [];
  let content: React.ReactNode = null;

  if (tab === 'vendas') {
    const series = revenueSeries(ok, period);
    rows = series.map((s) => ({ periodo: s.label, online: s.online, loja_fisica: s.pdv, total: s.total, pedidos: s.pedidos }));
    content = (<>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard tone="dark" label="Faturamento" value={brl(revenue)} /><StatCard label="Pedidos" value={ok.length} /><StatCard label="Ticket médio" value={brl(ok.length ? revenue / ok.length : 0)} /><StatCard label="Peças vendidas" value={ok.reduce((s, o) => s + o.items.reduce((a, i) => a + i.qty, 0), 0)} />
      </div>
      <Card title="Evolução das vendas"><AreaSeries data={series} series={[{ key: 'online', name: 'Online', color: '#0e0e10' }, { key: 'pdv', name: 'Loja física', color: '#b8965a' }]} /></Card>
      <div className="grid gap-4 lg:grid-cols-2"><Card title="Por categoria"><Donut data={byCategory(ok, products, categories)} /></Card><Card title="Por forma de pagamento"><Donut data={paymentMix(ok)} /></Card></div>
    </>);
  } else if (tab === 'canais') {
    const on = kpis(orders, period, products, 'online'), pdv = kpis(orders, period, products, 'pdv');
    const series = revenueSeries(ok, period);
    const prodByChannel = topProducts(ok, products, 8).map((t) => {
      const q = (ch: string) => ok.filter((o) => o.channel === ch).reduce((s, o) => s + o.items.filter((i) => i.productId === t.product.id).reduce((a, i) => a + i.qty, 0), 0);
      return { label: t.product.name.split(' ').slice(0, 3).join(' '), online: q('online'), pdv: q('pdv') };
    });
    rows = [{ canal: 'Loja virtual', faturamento: on.cur.revenue.toFixed(2), vendas: on.cur.sales, ticket: on.cur.ticket.toFixed(2), pecas: on.cur.units }, { canal: 'Loja física', faturamento: pdv.cur.revenue.toFixed(2), vendas: pdv.cur.sales, ticket: pdv.cur.ticket.toFixed(2), pecas: pdv.cur.units }];
    const tot = on.cur.revenue + pdv.cur.revenue || 1;
    content = (<>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard tone="dark" label="Faturamento online" value={brl(on.cur.revenue)} delta={on.delta.revenue} hint={`${pct((on.cur.revenue / tot) * 100, 0)} do total`} />
        <StatCard tone="gold" label="Faturamento presencial" value={brl(pdv.cur.revenue)} delta={pdv.delta.revenue} hint={`${pct((pdv.cur.revenue / tot) * 100, 0)} do total`} />
        <StatCard label="Vendas online" value={on.cur.sales} hint={`ticket ${brl(on.cur.ticket)}`} />
        <StatCard label="Vendas presenciais" value={pdv.cur.sales} hint={`ticket ${brl(pdv.cur.ticket)}`} />
      </div>
      <Card title="Desempenho por canal"><BarSeries data={series} series={[{ key: 'online', name: 'Online', color: '#0e0e10' }, { key: 'pdv', name: 'Loja física', color: '#b8965a' }]} stacked /></Card>
      <div className="grid gap-4 lg:grid-cols-2">
        <Card title="Produtos vendidos por canal (unidades)"><BarSeries data={prodByChannel} series={[{ key: 'online', name: 'Online', color: '#0e0e10' }, { key: 'pdv', name: 'Loja física', color: '#b8965a' }]} money={false} layout="vertical" height={300} /></Card>
        <Card title="Estoque compartilhado"><p className="mb-4 text-sm text-graphite">Os dois canais consomem o mesmo estoque. Unidades vendidas no período:</p><Donut data={[{ name: 'Online', value: on.cur.units }, { name: 'Loja física', value: pdv.cur.units }]} money={false} /><p className="mt-4 text-sm">Estoque atual disponível: <b>{num(products.reduce((s, p) => s + p.stock, 0))} unidades</b></p></Card>
      </div>
    </>);
  } else if (tab === 'produtos') {
    const top = topProducts(ok, products, 20).filter((t) => !cat || t.product.categoryId === cat);
    rows = top.map((t) => ({ produto: t.product.name, sku: t.product.sku, unidades: t.qty, faturamento: t.revenue.toFixed(2), margem: `${(((t.product.promoPrice ?? t.product.price) - t.product.cost) / (t.product.promoPrice ?? t.product.price) * 100).toFixed(0)}%` }));
    content = (<>
      <Card title="Ranking de produtos por faturamento"><BarSeries data={top.slice(0, 10).map((t) => ({ label: t.product.name.split(' ').slice(0, 3).join(' '), valor: Math.round(t.revenue) }))} series={[{ key: 'valor', name: 'Faturamento', color: '#0e0e10' }]} layout="vertical" height={340} /></Card>
      <Table cols={['Produto', 'SKU', 'Unidades', 'Faturamento', 'Margem']} rows={rows} />
    </>);
  } else if (tab === 'estoque') {
    const list = products.filter((p) => !cat || p.categoryId === cat);
    const data = categories.map((c) => ({ label: c.name, custo: Math.round(list.filter((p) => p.categoryId === c.id).reduce((s, p) => s + p.stock * p.cost, 0)), venda: Math.round(list.filter((p) => p.categoryId === c.id).reduce((s, p) => s + p.stock * (p.promoPrice ?? p.price), 0)) }));
    rows = list.map((p) => ({ produto: p.name, sku: p.sku, estoque: p.stock, minimo: p.minStock, valor_custo: (p.stock * p.cost).toFixed(2), giro_12m: p.sold, situacao: p.stock === 0 ? 'Esgotado' : p.stock <= p.minStock ? 'Baixo' : 'Normal' }));
    content = (<>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4"><StatCard label="Unidades" value={num(list.reduce((s, p) => s + p.stock, 0))} /><StatCard tone="dark" label="Valor a custo" value={brl(list.reduce((s, p) => s + p.stock * p.cost, 0))} /><StatCard label="Estoque baixo" value={list.filter((p) => p.stock > 0 && p.stock <= p.minStock).length} /><StatCard label="Esgotados" value={list.filter((p) => p.stock === 0).length} /></div>
      <Card title="Valor de estoque por categoria"><BarSeries data={data} series={[{ key: 'custo', name: 'A custo', color: '#0e0e10' }, { key: 'venda', name: 'A preço de venda', color: '#d9c39a' }]} /></Card>
      <Table cols={['Produto', 'SKU', 'Estoque', 'Mínimo', 'Valor custo', 'Giro 12m', 'Situação']} rows={rows.slice(0, 25)} />
    </>);
  } else if (tab === 'clientes') {
    const map = new Map<string, number>(); ok.forEach((o) => o.customerId && map.set(o.customerId, (map.get(o.customerId) ?? 0) + o.total));
    const top = Array.from(map.entries()).sort((a, b) => b[1] - a[1]).slice(0, 15).map(([id, v]) => ({ c: customers.find((c) => c.id === id)!, v })).filter((x) => x.c);
    const byState = new Map<string, number>(); customers.forEach((c) => { const st = c.addresses[0]?.state ?? '—'; byState.set(st, (byState.get(st) ?? 0) + 1); });
    rows = top.map((t) => ({ cliente: t.c.name, email: t.c.email, cidade: t.c.addresses[0]?.city, valor: t.v.toFixed(2) }));
    const anon = ok.filter((o) => !o.customerId).length;
    content = (<>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4"><StatCard label="Clientes compradores" value={map.size} /><StatCard label="Vendas identificadas" value={`${ok.length ? (((ok.length - anon) / ok.length) * 100).toFixed(0) : 0}%`} /><StatCard label="Vendas sem identificação" value={anon} hint="consumidor final (PDV)" /><StatCard tone="dark" label="Valor médio por cliente" value={brl(map.size ? Array.from(map.values()).reduce((a, b) => a + b, 0) / map.size : 0)} /></div>
      <div className="grid gap-4 lg:grid-cols-2"><Card title="Top clientes no período"><BarSeries data={top.slice(0, 8).map((t) => ({ label: t.c.name.split(' ')[0], valor: Math.round(t.v) }))} series={[{ key: 'valor', name: 'Compras', color: '#b8965a' }]} layout="vertical" height={280} /></Card><Card title="Clientes por estado"><Donut data={Array.from(byState.entries()).map(([name, value]) => ({ name, value }))} money={false} /></Card></div>
      <Table cols={['Cliente', 'E-mail', 'Cidade', 'Valor']} rows={rows} />
    </>);
  } else if (tab === 'pedidos') {
    const st = (['pending', 'paid', 'preparing', 'shipped', 'delivered', 'cancelled'] as OrderStatus[]).map((s) => ({ name: ORDER_STATUS[s].label, value: filtered.filter((o) => o.status === s).length }));
    const series = revenueSeries(ok, period);
    rows = st.map((s) => ({ status: s.name, pedidos: s.value }));
    const cancel = filtered.filter((o) => o.status === 'cancelled').length;
    content = (<>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4"><StatCard label="Pedidos totais" value={filtered.length} /><StatCard label="Taxa de cancelamento" value={pct(filtered.length ? (cancel / filtered.length) * 100 : 0)} /><StatCard label="Itens por pedido" value={num(ok.length ? ok.reduce((s, o) => s + o.items.length, 0) / ok.length : 0, 2)} /><StatCard label="Frete médio (online)" value={brl(ok.filter((o) => o.channel === 'online').reduce((s, o) => s + o.shipping, 0) / Math.max(1, ok.filter((o) => o.channel === 'online').length))} /></div>
      <div className="grid gap-4 lg:grid-cols-3"><Card className="lg:col-span-2" title="Pedidos por período"><BarSeries data={series} series={[{ key: 'pedidos', name: 'Pedidos', color: '#0e0e10' }]} money={false} /></Card><Card title="Por status"><Donut data={st.filter((s) => s.value)} money={false} /></Card></div>
    </>);
  } else if (tab === 'financeiro') {
    const m = financeMonthly(orders, finance);
    rows = m.map((r) => ({ mes: r.label, receitas: r.receitas, despesas: r.despesas, lucro: r.lucro, saldo: r.saldo }));
    content = (<>
      <Card title="Receitas x despesas x lucro (12 meses)"><LineSeries data={m} series={[{ key: 'receitas', name: 'Receitas', color: '#0e0e10' }, { key: 'despesas', name: 'Despesas', color: '#a8a8ae' }, { key: 'lucro', name: 'Lucro', color: '#b8965a' }]} /></Card>
      <div className="grid gap-4 lg:grid-cols-2"><Card title="Despesas por categoria"><Donut data={expenseDistribution(finance)} /></Card><Table cols={['Mês', 'Receitas', 'Despesas', 'Lucro', 'Saldo']} rows={rows.map((r) => ({ ...r, receitas: brl(r.receitas as number), despesas: brl(r.despesas as number), lucro: brl(r.lucro as number), saldo: brl(r.saldo as number) }))} /></div>
    </>);
  } else if (tab === 'anuncios') {
    rows = campaigns.map((c) => ({ campanha: c.name, tipo: c.kind === 'ad' ? 'Anúncio' : 'Campanha', impressoes: c.impressions, cliques: c.clicks, ctr: `${c.impressions ? ((c.clicks / c.impressions) * 100).toFixed(2) : 0}%`, conversoes: c.conversions }));
    content = (<>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4"><StatCard label="Impressões" value={compact(campaigns.reduce((s, c) => s + c.impressions, 0))} /><StatCard label="Cliques" value={compact(campaigns.reduce((s, c) => s + c.clicks, 0))} /><StatCard label="CTR médio" value={pct((campaigns.reduce((s, c) => s + c.clicks, 0) / Math.max(1, campaigns.reduce((s, c) => s + c.impressions, 0))) * 100, 2)} /><StatCard tone="dark" label="Conversões" value={num(campaigns.reduce((s, c) => s + c.conversions, 0))} /></div>
      <Card title="Cliques e conversões por campanha"><BarSeries data={campaigns.map((c) => ({ label: c.name.split(' ').slice(0, 2).join(' '), cliques: c.clicks, conversoes: c.conversions }))} series={[{ key: 'cliques', name: 'Cliques', color: '#0e0e10' }, { key: 'conversoes', name: 'Conversões', color: '#b8965a' }]} money={false} /></Card>
      <Table cols={['Campanha', 'Tipo', 'Impressões', 'Cliques', 'CTR', 'Conversões']} rows={rows} />
    </>);
  } else if (tab === 'trafego') {
    const k = kpis(orders, period, products);
    const t = trafficSources(k.cur.visitors);
    const days = revenueSeries(ok, period).map((r) => ({ label: r.label, visitas: Math.round(r.pedidos / 0.021 + 40) }));
    rows = t.map((x) => ({ origem: x.name, visitantes: x.value, participacao: `${((x.value / Math.max(1, k.cur.visitors)) * 100).toFixed(1)}%` }));
    content = (<>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4"><StatCard label="Visitantes" value={compact(k.cur.visitors)} delta={k.delta.visitors} /><StatCard label="Conversão" value={pct(k.cur.conversion, 2)} /><StatCard label="Páginas por sessão" value="4,7" /><StatCard label="Tempo médio" value="3m 42s" /></div>
      <div className="grid gap-4 lg:grid-cols-3"><Card className="lg:col-span-2" title="Visitas estimadas"><AreaSeries data={days} series={[{ key: 'visitas', name: 'Visitas', color: '#0e0e10' }]} money={false} /></Card><Card title="Origem do tráfego"><Donut data={t} money={false} /></Card></div>
    </>);
  } else if (tab === 'cupons') {
    rows = coupons.map((c) => ({ codigo: c.code, tipo: c.type, utilizacoes: c.uses, limite: c.maxUses || 'ilimitado', receita_gerada: brl(ok.filter((o) => o.coupon === c.code).reduce((s, o) => s + o.total, 0)), desconto: brl(ok.filter((o) => o.coupon === c.code).reduce((s, o) => s + o.discount, 0)), status: c.status }));
    content = (<>
      <Card title="Utilizações por cupom"><BarSeries data={coupons.map((c) => ({ label: c.code, uso: c.uses }))} series={[{ key: 'uso', name: 'Utilizações', color: '#b8965a' }]} money={false} /></Card>
      <Table cols={['Código', 'Tipo', 'Utilizações', 'Limite', 'Receita no período', 'Desconto no período', 'Status']} rows={rows} />
    </>);
  }

  return (
    <div className="space-y-6">
      <PageHeader title="Relatórios" subtitle="Central de relatórios gerenciais com exportação" actions={<>
        <Button variant="outline" size="sm" icon={<Printer className="h-4 w-4" />} onClick={() => window.print()}>Imprimir</Button>
        <Button size="sm" icon={<Download className="h-4 w-4" />} onClick={() => { exportCSV(`relatorio-${tab}-${period}`, rows); toast.success('CSV exportado', `${rows.length} linha(s)`); }}>Exportar CSV</Button>
      </>} />
      <div className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1">
        {TABS.map((t) => (
          <button key={t.id} onClick={() => setParams({ aba: t.id })} className={`flex shrink-0 items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-medium transition ${tab === t.id ? 'border-ink bg-ink text-white' : 'border-line bg-white text-graphite hover:text-ink'}`}><t.icon className="h-4 w-4" />{t.label}</button>
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Tabs variant="pill" value={period} onChange={setPeriod} tabs={PERIODS.map((p) => ({ id: p.id, label: p.label }))} />
        <div className="w-52"><Select value={cat} onChange={(e) => setCat(e.target.value)} className="h-9 py-1.5"><option value="">Todas as categorias</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></div>
        {cat && <Badge tone="gold">Filtrado por categoria</Badge>}
      </div>
      <div className="print-area space-y-6">{content}</div>
      <DemoNotice />
    </div>
  );
}

function Table({ cols, rows }: { cols: string[]; rows: Record<string, unknown>[] }) {
  return (
    <Card padded={false}>
      <div className="overflow-x-auto">
        <table className="table-x w-full">
          <thead className="bg-mist/50"><tr>{cols.map((c) => <th key={c}>{c}</th>)}</tr></thead>
          <tbody>{rows.map((r, i) => <tr key={i}>{Object.values(r).map((v, k) => <td key={k} className={k === 0 ? 'max-w-[280px] truncate font-medium' : ''}>{String(v)}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </Card>
  );
}
