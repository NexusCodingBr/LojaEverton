import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { DollarSign, ShoppingBag, Clock, Users, Receipt, TrendingUp, Eye, Percent, Monitor, Globe, AlertTriangle, ArrowRight, Download, Activity as ActivityIcon, Package, Wallet, Megaphone, Boxes } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { Badge, Button, Card, DemoNotice, Progress, StatCard, Tabs, Avatar } from '@/components/ui';
import { AreaSeries, BarSeries, Donut, PageHeader } from '@/components/admin/Charts';
import { PERIODS, type Period, kpis, revenueSeries, monthlyComparison, byCategory, topProducts, trafficSources, financeMonthly, periodRange, inRange, valid } from '@/lib/metrics';
import { brl, compact, fdate, num, pct, exportCSV, cn } from '@/lib/utils';
import { ORDER_STATUS } from '@/lib/labels';

export default function Dashboard() {
  const [period, setPeriod] = useState<Period>('30d');
  const orders = useStore((s) => s.orders);
  const products = useStore((s) => s.products);
  const categories = useStore((s) => s.categories);
  const customers = useStore((s) => s.customers);
  const activities = useStore((s) => s.activities);
  const finance = useStore((s) => s.finance);
  const [chartMode, setChartMode] = useState<'revenue' | 'orders'>('revenue');

  const k = useMemo(() => kpis(orders, period, products), [orders, period, products]);
  const kOn = useMemo(() => kpis(orders, period, products, 'online'), [orders, period, products]);
  const kPdv = useMemo(() => kpis(orders, period, products, 'pdv'), [orders, period, products]);
  const series = useMemo(() => revenueSeries(orders, period), [orders, period]);
  const monthly = useMemo(() => monthlyComparison(orders), [orders]);
  const cats = useMemo(() => byCategory(k.orders, products, categories), [k.orders, products, categories]);
  const top = useMemo(() => topProducts(k.orders, products, 5), [k.orders, products]);
  const traffic = useMemo(() => trafficSources(k.cur.visitors), [k.cur.visitors]);
  const fin = useMemo(() => financeMonthly(orders, finance).slice(-1)[0], [orders, finance]);
  const lowStock = useMemo(() => products.filter((p) => p.stock <= p.minStock).sort((a, b) => a.stock - b.stock).slice(0, 6), [products]);
  const { start } = periodRange(period);
  const newCustomers = customers.filter((c) => new Date(c.createdAt) >= start).length;
  const totalRev = kOn.cur.revenue + kPdv.cur.revenue || 1;
  const pendingPay = finance.filter((f) => f.type === 'expense' && f.status !== 'paid').reduce((s, f) => s + f.amount, 0);
  const toReceive = finance.filter((f) => f.type === 'income' && f.status !== 'paid').reduce((s, f) => s + f.amount, 0);
  const periodLabel = PERIODS.find((p) => p.id === period)!.label.toLowerCase();

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="CustomStore"
        title="Bom dia, Everton 👋"
        subtitle={`Resumo da operação · ${periodLabel} · loja virtual + loja física`}
        actions={<>
          <Button variant="outline" size="sm" icon={<Download className="h-4 w-4" />} onClick={() => exportCSV(`dashboard-${period}`, series.map((s) => ({ periodo: s.label, online: s.online, pdv: s.pdv, total: s.total, pedidos: s.pedidos })))}>Exportar</Button>
          <Link to="/admin/pdv"><Button size="sm" variant="gold" icon={<Monitor className="h-4 w-4" />}>Abrir PDV</Button></Link>
        </>}
      />
      <Tabs variant="pill" tabs={PERIODS.map((p) => ({ id: p.id, label: p.label }))} value={period} onChange={setPeriod} className="w-full sm:w-fit" />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <StatCard tone="dark" label="Faturamento total" value={brl(k.cur.revenue)} delta={k.delta.revenue} icon={<DollarSign className="h-4 w-4" />} hint="vs. período anterior" />
        <StatCard label="Vendas realizadas" value={num(k.cur.sales)} delta={k.delta.sales} icon={<ShoppingBag className="h-4 w-4" />} hint={`${num(k.cur.units)} peças`} />
        <StatCard label="Pedidos pendentes" value={num(k.cur.pending)} icon={<Clock className="h-4 w-4" />} hint="aguardando ação" />
        <StatCard label="Clientes cadastrados" value={num(customers.length)} icon={<Users className="h-4 w-4" />} hint={`+${newCustomers} no período`} />
        <StatCard label="Ticket médio" value={brl(k.cur.ticket)} delta={k.delta.ticket} icon={<Receipt className="h-4 w-4" />} />
        <StatCard tone="gold" label="Lucro estimado" value={brl(k.cur.profit)} delta={k.delta.profit} icon={<TrendingUp className="h-4 w-4" />} hint="margem após CMV e taxas" />
        <StatCard label="Visitantes do site" value={compact(k.cur.visitors)} delta={k.delta.visitors} icon={<Eye className="h-4 w-4" />} />
        <StatCard label="Taxa de conversão" value={pct(k.cur.conversion, 2)} delta={k.delta.conversion} icon={<Percent className="h-4 w-4" />} />
      </div>

      {/* Canais */}
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2" title="Desempenho por canal" subtitle="Operação unificada: loja virtual e loja física (PDV) com estoque compartilhado" action={<Link to="/admin/relatorios?aba=canais" className="text-xs font-medium text-graphite hover:text-ink">Relatório de canais →</Link>}>
          <div className="grid gap-4 sm:grid-cols-2">
            {[[Globe, 'Loja virtual', kOn, 'bg-ink'], [Monitor, 'Loja física · PDV', kPdv, 'bg-gold']].map(([I, l, kk, c]) => {
              const Icon = I as typeof Globe; const x = kk as typeof kOn;
              return (
                <div key={l as string} className="rounded-xl border border-line p-4">
                  <div className="flex items-center justify-between"><p className="flex items-center gap-2 text-sm font-medium"><Icon className="h-4 w-4" />{l as string}</p><Badge tone={x.delta.revenue >= 0 ? 'green' : 'red'}>{x.delta.revenue >= 0 ? '+' : ''}{x.delta.revenue.toFixed(1)}%</Badge></div>
                  <p className="mt-2 text-2xl font-semibold">{brl(x.cur.revenue)}</p>
                  <div className="mt-3 grid grid-cols-3 gap-2 text-xs">
                    <div><p className="text-graphite">Vendas</p><p className="font-semibold">{x.cur.sales}</p></div>
                    <div><p className="text-graphite">Ticket</p><p className="font-semibold">{brl(x.cur.ticket)}</p></div>
                    <div><p className="text-graphite">Peças</p><p className="font-semibold">{x.cur.units}</p></div>
                  </div>
                  <div className="mt-3 flex items-center gap-2"><Progress value={(x.cur.revenue / totalRev) * 100} tone={c === 'bg-ink' ? 'ink' : 'gold'} /><span className="text-xs font-semibold">{((x.cur.revenue / totalRev) * 100).toFixed(0)}%</span></div>
                </div>
              );
            })}
          </div>
        </Card>
        <Card title="Participação nas vendas" subtitle="Faturamento por canal">
          <Donut data={[{ name: 'Loja virtual', value: Math.round(kOn.cur.revenue) }, { name: 'Loja física (PDV)', value: Math.round(kPdv.cur.revenue) }]} height={180} />
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2" title={chartMode === 'revenue' ? 'Faturamento por período' : 'Quantidade de pedidos'} subtitle={`${periodLabel} · online x loja física`} action={<Tabs variant="pill" tabs={[{ id: 'revenue', label: 'Faturamento' }, { id: 'orders', label: 'Pedidos' }]} value={chartMode} onChange={setChartMode} />}>
          {chartMode === 'revenue'
            ? <AreaSeries data={series} series={[{ key: 'online', name: 'Loja virtual', color: '#0e0e10' }, { key: 'pdv', name: 'Loja física', color: '#b8965a' }]} />
            : <BarSeries data={series} series={[{ key: 'pedidos', name: 'Pedidos', color: '#0e0e10' }]} money={false} />}
        </Card>
        <Card title="Vendas por categoria" subtitle={periodLabel}>
          {cats.length ? <Donut data={cats} height={200} /> : <p className="py-16 text-center text-sm text-graphite">Sem vendas no período.</p>}
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2" title="Comparativo mensal" subtitle={`${new Date().getFullYear()} x ${new Date().getFullYear() - 1}`}>
          <BarSeries data={monthly} series={[{ key: 'anterior', name: String(new Date().getFullYear() - 1), color: '#d9c39a' }, { key: 'atual', name: String(new Date().getFullYear()), color: '#0e0e10' }]} />
        </Card>
        <Card title="Origem dos visitantes" subtitle="Tráfego estimado (demo)">
          <Donut data={traffic} height={200} money={false} />
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2" padded={false} title="Últimos pedidos" action={<Link to="/admin/pedidos"><Button size="xs" variant="outline">Ver todos</Button></Link>}>
          <div className="overflow-x-auto">
            <table className="table-x w-full">
              <thead><tr><th>Pedido</th><th>Cliente</th><th>Canal</th><th>Data</th><th>Status</th><th className="text-right">Valor</th></tr></thead>
              <tbody>
                {orders.slice(0, 7).map((o) => (
                  <tr key={o.id}>
                    <td><Link to={`/admin/pedidos/${o.id}`} className="font-medium hover:underline">{o.number}</Link></td>
                    <td><span className="flex items-center gap-2"><Avatar name={o.customerName} size={24} />{o.customerName}</span></td>
                    <td><Badge tone={o.channel === 'pdv' ? 'gold' : 'neutral'}>{o.channel === 'pdv' ? 'Loja física' : 'Online'}</Badge></td>
                    <td className="text-graphite">{fdate(o.date, true)}</td>
                    <td><Badge tone={ORDER_STATUS[o.status].tone} dot>{ORDER_STATUS[o.status].label}</Badge></td>
                    <td className="text-right font-semibold">{brl(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
        <Card title="Produtos mais vendidos" subtitle={periodLabel} action={<Link to="/admin/relatorios?aba=produtos" className="text-xs text-graphite hover:text-ink">Ver relatório</Link>}>
          <ul className="space-y-4">
            {top.map((t, i) => (
              <li key={t.product.id} className="flex items-center gap-3">
                <span className="w-4 text-xs font-semibold text-graphite">{i + 1}</span>
                <img src={t.product.images[0]} className="h-11 w-11 rounded-lg object-cover" alt="" />
                <div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{t.product.name}</p><p className="text-xs text-graphite">{t.qty} vendidos</p></div>
                <span className="text-sm font-semibold">{brl(t.revenue)}</span>
              </li>
            ))}
            {!top.length && <p className="py-8 text-center text-sm text-graphite">Sem vendas no período.</p>}
          </ul>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card title={<span className="flex items-center gap-2"><AlertTriangle className="h-4 w-4 text-amber-500" /> Estoque baixo</span>} action={<Link to="/admin/estoque" className="text-xs text-graphite hover:text-ink">Gerenciar</Link>}>
          <ul className="space-y-3">
            {lowStock.map((p) => (
              <li key={p.id} className="flex items-center gap-3">
                <img src={p.images[0]} className="h-10 w-10 rounded-lg object-cover" alt="" />
                <div className="min-w-0 flex-1"><p className="truncate text-sm">{p.name}</p><Progress value={(p.stock / (p.minStock * 2)) * 100} tone={p.stock === 0 ? 'red' : 'amber'} className="mt-1.5" /></div>
                <Badge tone={p.stock === 0 ? 'red' : 'amber'}>{p.stock === 0 ? 'Esgotado' : `${p.stock} un.`}</Badge>
              </li>
            ))}
          </ul>
        </Card>
        <Card title="Resumo financeiro" subtitle="Mês atual" action={<Link to="/admin/financeiro" className="text-xs text-graphite hover:text-ink">Abrir financeiro</Link>}>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between"><dt className="text-graphite">Receitas</dt><dd className="font-semibold text-emerald-700">{brl(fin.receitas)}</dd></div>
            <div className="flex justify-between"><dt className="text-graphite">Despesas</dt><dd className="font-semibold text-red-600">- {brl(fin.despesas)}</dd></div>
            <div className="flex justify-between border-t border-line pt-3"><dt className="font-medium">Resultado</dt><dd className={cn('font-semibold', fin.lucro >= 0 ? 'text-ink' : 'text-red-600')}>{brl(fin.lucro)}</dd></div>
            <div className="flex justify-between"><dt className="text-graphite">Contas a pagar</dt><dd>{brl(pendingPay)}</dd></div>
            <div className="flex justify-between"><dt className="text-graphite">Contas a receber</dt><dd>{brl(toReceive)}</dd></div>
            <div className="flex justify-between"><dt className="text-graphite">Saldo em caixa (proj.)</dt><dd className="font-semibold">{brl(fin.saldo)}</dd></div>
          </dl>
        </Card>
        <Card title={<span className="flex items-center gap-2"><ActivityIcon className="h-4 w-4" /> Atividades recentes</span>}>
          <ul className="space-y-3.5">
            {activities.slice(0, 7).map((a) => {
              const I = { order: ShoppingBag, product: Package, stock: Boxes, finance: Wallet, pdv: Monitor, marketing: Megaphone, system: Users }[a.kind];
              return (
                <li key={a.id} className="flex gap-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-mist"><I className="h-4 w-4 text-graphite" /></span>
                  <div className="min-w-0"><p className="text-sm leading-snug">{a.text}</p><p className="text-[11px] text-graphite">{a.user} · {fdate(a.date, true)}</p></div>
                </li>
              );
            })}
          </ul>
        </Card>
      </div>

      <DemoNotice />
    </div>
  );
}
