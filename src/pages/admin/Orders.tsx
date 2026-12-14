import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Search, Download, ArrowLeft, Printer, CheckCircle2, Package, Truck, Home, XCircle, CreditCard, MapPin, User, Mail, Phone, Monitor, Globe, MessageSquare, ShoppingCart } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { Avatar, Badge, Button, Card, ConfirmDialog, Empty, Input, Pagination, Select, StatCard, Tabs, Textarea, usePaged } from '@/components/ui';
import { PageHeader } from '@/components/admin/Charts';
import { ORDER_STATUS, PAYMENT } from '@/lib/labels';
import { PERIODS, type Period, periodRange, inRange } from '@/lib/metrics';
import { brl, cn, exportCSV, fdate } from '@/lib/utils';
import { toast } from '@/store/toast';
import type { OrderStatus, PaymentMethod } from '@/types';
import { StoreLogo } from '@/components/store/Logo';

export default function Orders() {
  const orders = useStore((s) => s.orders);
  const nav = useNavigate();
  const [status, setStatus] = useState<'all' | OrderStatus>('all');
  const [period, setPeriod] = useState<Period | 'all'>('30d');
  const [q, setQ] = useState('');
  const [pay, setPay] = useState<'all' | PaymentMethod>('all');
  const [channel, setChannel] = useState<'all' | 'online' | 'pdv'>('all');

  const base = useMemo(() => {
    if (period === 'all') return orders;
    const { start, end } = periodRange(period);
    return orders.filter((o) => inRange(o.date, start, end));
  }, [orders, period]);

  const list = useMemo(() => base.filter((o) => {
    if (status !== 'all' && o.status !== status) return false;
    if (pay !== 'all' && !o.payments.some((p) => p.method === pay)) return false;
    if (channel !== 'all' && o.channel !== channel) return false;
    const t = q.toLowerCase();
    if (t && !(o.number.toLowerCase().includes(t) || o.customerName.toLowerCase().includes(t))) return false;
    return true;
  }), [base, status, pay, channel, q]);
  const pg = usePaged(list, 15);
  const count = (s: OrderStatus) => base.filter((o) => o.status === s).length;
  const sum = list.filter((o) => o.status !== 'cancelled').reduce((s, o) => s + o.total, 0);

  return (
    <div className="space-y-6">
      <PageHeader title="Pedidos" subtitle="Central unificada de pedidos online e vendas presenciais" actions={<>
        <Button variant="outline" size="sm" icon={<Download className="h-4 w-4" />} onClick={() => { exportCSV('pedidos', list.map((o) => ({ pedido: o.number, canal: o.channel === 'pdv' ? 'Loja física' : 'Online', cliente: o.customerName, data: fdate(o.date, true), valor: o.total, pagamento: o.payments.map((p) => PAYMENT[p.method]).join(' + '), status: ORDER_STATUS[o.status].label }))); toast.success('CSV exportado', `${list.length} pedidos`); }}>Exportar</Button>
        <Link to="/admin/pdv"><Button size="sm" icon={<Monitor className="h-4 w-4" />}>Nova venda no PDV</Button></Link>
      </>} />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Pedidos no filtro" value={list.length} icon={<ShoppingCart className="h-4 w-4" />} />
        <StatCard label="Valor total" value={brl(sum)} />
        <StatCard label="Aguardando ação" value={count('pending') + count('paid') + count('preparing')} hint="pendentes, pagos e em separação" />
        <StatCard label="Em transporte" value={count('shipped')} />
      </div>

      <Card padded={false}>
        <div className="px-4 pt-2">
          <Tabs value={status} onChange={setStatus} className="border-0" tabs={[
            { id: 'all', label: 'Todos', count: base.length },
            ...(['pending', 'paid', 'preparing', 'shipped', 'delivered', 'cancelled'] as OrderStatus[]).map((s) => ({ id: s, label: ORDER_STATUS[s].label, count: count(s) })),
          ]} />
        </div>
        <div className="grid gap-3 border-t border-line p-4 sm:grid-cols-2 lg:grid-cols-[1fr_180px_180px_180px]">
          <Input leading={<Search className="h-4 w-4" />} placeholder="Nº do pedido ou cliente" value={q} onChange={(e) => setQ(e.target.value)} className="h-10" />
          <Select value={period} onChange={(e) => setPeriod(e.target.value as Period)} className="h-10 py-2"><option value="all">Todo o período</option>{PERIODS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}</Select>
          <Select value={pay} onChange={(e) => setPay(e.target.value as PaymentMethod)} className="h-10 py-2"><option value="all">Todas as formas</option>{Object.entries(PAYMENT).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select>
          <Select value={channel} onChange={(e) => setChannel(e.target.value as typeof channel)} className="h-10 py-2"><option value="all">Todos os canais</option><option value="online">Loja virtual</option><option value="pdv">Loja física (PDV)</option></Select>
        </div>
        <div className="overflow-x-auto">
          <table className="table-x w-full">
            <thead className="bg-mist/50"><tr><th>Pedido</th><th>Cliente</th><th>Data</th><th>Canal</th><th>Pagamento</th><th>Entrega</th><th>Status</th><th className="text-right">Valor</th></tr></thead>
            <tbody>
              {pg.rows.map((o) => (
                <tr key={o.id} className="cursor-pointer" onClick={() => nav(`/admin/pedidos/${o.id}`)}>
                  <td className="font-medium">{o.number}</td>
                  <td><span className="flex items-center gap-2"><Avatar name={o.customerName} size={26} /><span className="max-w-[180px] truncate">{o.customerName}</span></span></td>
                  <td className="text-graphite">{fdate(o.date, true)}</td>
                  <td>{o.channel === 'pdv' ? <Badge tone="gold"><Monitor className="h-3 w-3" /> Loja física</Badge> : <Badge><Globe className="h-3 w-3" /> Online</Badge>}</td>
                  <td>{o.payments.map((p) => PAYMENT[p.method]).join(' + ')}</td>
                  <td className="text-graphite">{o.shippingMethod}</td>
                  <td><Badge tone={ORDER_STATUS[o.status].tone} dot>{ORDER_STATUS[o.status].label}</Badge></td>
                  <td className="text-right font-semibold">{brl(o.total)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!list.length && <Empty title="Nenhum pedido encontrado" description="Altere os filtros para ver outros pedidos." />}
        </div>
        <Pagination page={pg.page} pages={pg.pages} onChange={pg.setPage} total={pg.total} label="pedidos" />
      </Card>
    </div>
  );
}

const NEXT: Partial<Record<OrderStatus, { to: OrderStatus; label: string; icon: typeof CheckCircle2 }>> = {
  pending: { to: 'paid', label: 'Aprovar pagamento', icon: CheckCircle2 },
  paid: { to: 'preparing', label: 'Iniciar separação', icon: Package },
  preparing: { to: 'shipped', label: 'Marcar como enviado', icon: Truck },
  shipped: { to: 'delivered', label: 'Confirmar entrega', icon: Home },
};

export function OrderDetail() {
  const { id } = useParams();
  const order = useStore((s) => s.orders.find((o) => o.id === id));
  const customers = useStore((s) => s.customers);
  const staff = useStore((s) => s.staff);
  const products = useStore((s) => s.products);
  const setStatus = useStore((s) => s.setOrderStatus);
  const log = useStore((s) => s.log);
  const [cancel, setCancel] = useState(false);
  const [note, setNote] = useState('');
  if (!order) return <Empty title="Pedido não encontrado" action={<Link to="/admin/pedidos"><Button>Voltar</Button></Link>} />;
  const customer = customers.find((c) => c.id === order.customerId);
  const seller = staff.find((s) => s.id === order.sellerId);
  const next = NEXT[order.status];
  const cost = order.items.reduce((s, i) => s + (products.find((p) => p.id === i.productId)?.cost ?? 0) * i.qty, 0);
  const advance = (to: OrderStatus, label: string) => { setStatus(order.id, to); log(`${label} — pedido ${order.number}`, 'order'); toast.success(label, order.number); };

  const steps: OrderStatus[] = ['pending', 'paid', 'preparing', 'shipped', 'delivered'];
  const idx = steps.indexOf(order.status);

  return (
    <div className="space-y-6">
      <Link to="/admin/pedidos" className="no-print inline-flex items-center gap-1.5 text-sm text-graphite hover:text-ink"><ArrowLeft className="h-4 w-4" /> Pedidos</Link>
      <PageHeader title={`Pedido ${order.number}`} subtitle={<span className="flex flex-wrap items-center gap-2">{fdate(order.date, true)} · <Badge tone={ORDER_STATUS[order.status].tone} dot>{ORDER_STATUS[order.status].label}</Badge>{order.channel === 'pdv' ? <Badge tone="gold">Loja física · PDV</Badge> : <Badge>Loja virtual</Badge>}</span>} actions={<div className="no-print flex flex-wrap gap-2">
        <Button variant="outline" size="sm" icon={<Printer className="h-4 w-4" />} onClick={() => window.print()}>Imprimir</Button>
        {order.status !== 'cancelled' && order.status !== 'delivered' && <Button variant="outline" size="sm" className="text-red-600" icon={<XCircle className="h-4 w-4" />} onClick={() => setCancel(true)}>Cancelar</Button>}
        {next && <Button size="sm" icon={<next.icon className="h-4 w-4" />} onClick={() => advance(next.to, next.label)}>{next.label}</Button>}
      </div>} />

      {order.status !== 'cancelled' && order.channel === 'online' && (
        <Card className="no-print">
          <div className="grid grid-cols-5 gap-2">
            {steps.map((s, i) => {
              const labels = { pending: 'Aprovar', paid: 'Preparar', preparing: 'Enviar', shipped: 'Entregar', delivered: 'Concluído' } as Record<string, string>;
              return (
                <button key={s} disabled={i !== idx + 1} onClick={() => advance(s, ORDER_STATUS[s].label)} className={cn('rounded-xl border p-3 text-left transition', i <= idx ? 'border-ink bg-ink text-white' : i === idx + 1 ? 'border-gold bg-gold-soft hover:shadow-soft' : 'border-line text-neutral-400')}>
                  <p className="text-[10px] uppercase tracking-wider opacity-70">Etapa {i + 1}</p>
                  <p className="text-sm font-medium">{ORDER_STATUS[s].label}</p>
                  {i === idx + 1 && <p className="mt-1 text-[11px] font-semibold text-gold-dark">Clique para {labels[steps[i - 1]]?.toLowerCase() ?? 'avançar'} →</p>}
                </button>
              );
            })}
          </div>
        </Card>
      )}

      <div className="print-area grid gap-6 xl:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <div className="hidden print:block"><StoreLogo /><p className="mt-2 text-sm">Pedido {order.number} · {fdate(order.date, true)}</p></div>
          <Card title="Produtos" padded={false}>
            <table className="table-x w-full">
              <thead className="bg-mist/50"><tr><th>Produto</th><th>Variação</th><th className="text-center">Qtd.</th><th className="text-right">Unitário</th><th className="text-right">Total</th></tr></thead>
              <tbody>
                {order.items.map((i, k) => (
                  <tr key={k}>
                    <td><span className="flex items-center gap-3"><img src={i.image} className="h-12 w-10 rounded object-cover" alt="" /><span><span className="block font-medium">{i.name}</span><span className="font-mono text-xs text-graphite">{i.sku}</span></span></span></td>
                    <td className="text-graphite">{[i.size, i.color].filter(Boolean).join(' · ')}</td>
                    <td className="text-center">{i.qty}</td>
                    <td className="text-right">{brl(i.price)}</td>
                    <td className="text-right font-medium">{brl(i.price * i.qty - i.discount)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <dl className="ml-auto max-w-xs space-y-2 p-5 text-sm">
              <div className="flex justify-between"><dt className="text-graphite">Subtotal</dt><dd>{brl(order.subtotal)}</dd></div>
              {order.discount > 0 && <div className="flex justify-between text-emerald-700"><dt>Descontos {order.coupon && `(${order.coupon})`}</dt><dd>- {brl(order.discount)}</dd></div>}
              <div className="flex justify-between"><dt className="text-graphite">Frete</dt><dd>{order.shipping ? brl(order.shipping) : 'Grátis'}</dd></div>
              <div className="flex justify-between border-t border-line pt-2 text-base font-semibold"><dt>Total</dt><dd>{brl(order.total)}</dd></div>
              <div className="flex justify-between text-xs text-graphite"><dt>Custo das mercadorias</dt><dd>{brl(cost)}</dd></div>
              <div className="flex justify-between text-xs text-graphite"><dt>Margem bruta estimada</dt><dd>{brl(order.total - cost)} ({order.total ? (((order.total - cost) / order.total) * 100).toFixed(0) : 0}%)</dd></div>
            </dl>
          </Card>

          <Card title="Histórico e linha do tempo">
            <ol className="relative space-y-5 border-l border-line pl-6">
              {[...order.history].reverse().map((h, i) => (
                <li key={i} className="relative">
                  <span className={cn('absolute -left-[31px] top-0.5 flex h-4 w-4 items-center justify-center rounded-full ring-4 ring-white', i === 0 ? 'bg-gold' : 'bg-neutral-300')} />
                  <p className="text-sm font-medium">{h.note}</p>
                  <p className="text-xs text-graphite">{fdate(h.date, true)} {h.status !== 'note' && `· ${ORDER_STATUS[h.status as OrderStatus]?.label}`}</p>
                </li>
              ))}
            </ol>
            <div className="no-print mt-6 flex gap-2">
              <Textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} placeholder="Adicionar observação interna ao pedido..." className="min-h-[44px]" />
              <Button variant="secondary" icon={<MessageSquare className="h-4 w-4" />} onClick={() => { if (!note.trim()) return; setStatus(order.id, order.status, note); setNote(''); toast.success('Observação registrada'); }}>Salvar</Button>
            </div>
          </Card>
        </div>

        <div className="space-y-6">
          <Card title="Cliente">
            <div className="flex items-center gap-3"><Avatar name={order.customerName} size={44} /><div><p className="font-medium">{order.customerName}</p>{customer && <Link to={`/admin/clientes/${customer.id}`} className="no-print text-xs text-graphite underline">Ver perfil do cliente</Link>}</div></div>
            {customer && <ul className="mt-4 space-y-2 text-sm text-graphite"><li className="flex gap-2"><Mail className="h-4 w-4" />{customer.email}</li><li className="flex gap-2"><Phone className="h-4 w-4" />{customer.phone}</li><li className="flex gap-2"><User className="h-4 w-4" />CPF {customer.cpf}</li></ul>}
          </Card>
          <Card title="Pagamento">
            {order.payments.map((p, i) => (
              <div key={i} className="flex items-center justify-between py-1 text-sm"><span className="flex items-center gap-2"><CreditCard className="h-4 w-4 text-graphite" />{PAYMENT[p.method]}{p.installments && p.installments > 1 ? ` · ${p.installments}x` : ''}</span><span className="font-medium">{brl(p.amount)}</span></div>
            ))}
            {order.change ? <p className="mt-2 text-xs text-graphite">Troco entregue: {brl(order.change)}</p> : null}
            <p className="mt-3 text-xs text-graphite">Status: {order.status === 'pending' ? 'Aguardando confirmação' : order.status === 'cancelled' ? 'Estornado' : 'Aprovado (simulação)'}</p>
          </Card>
          <Card title={order.channel === 'pdv' ? 'Venda presencial' : 'Entrega'}>
            {order.channel === 'pdv' ? (
              <ul className="space-y-2 text-sm"><li className="flex justify-between"><span className="text-graphite">Vendedor(a)</span><span>{seller?.name ?? '—'}</span></li><li className="flex justify-between"><span className="text-graphite">Retirada</span><span>Na loja</span></li>{order.notes && <li className="text-graphite">Obs.: {order.notes}</li>}</ul>
            ) : (
              <div className="space-y-3 text-sm">
                <div className="flex justify-between"><span className="text-graphite">Modalidade</span><span>{order.shippingMethod}</span></div>
                <div className="flex justify-between"><span className="text-graphite">Transportadora</span><span>{order.carrier}</span></div>
                <div className="flex justify-between"><span className="text-graphite">Frete</span><span>{order.shipping ? brl(order.shipping) : 'Grátis'}</span></div>
                <div className="flex justify-between"><span className="text-graphite">Rastreio</span><span className="font-mono">{order.tracking ?? '—'}</span></div>
                {order.address && <p className="flex gap-2 rounded-lg bg-mist p-3 text-graphite"><MapPin className="h-4 w-4 shrink-0" />{order.address.street}, {order.address.number} {order.address.complement} — {order.address.district}, {order.address.city}/{order.address.state} · {order.address.zip}</p>}
              </div>
            )}
          </Card>
        </div>
      </div>
      <ConfirmDialog open={cancel} onClose={() => setCancel(false)} onConfirm={() => { setStatus(order.id, 'cancelled', 'Pedido cancelado pelo administrador'); log(`Cancelou o pedido ${order.number}`, 'order'); toast.success('Pedido cancelado', 'Os itens retornaram ao estoque.'); }} title="Cancelar este pedido?" description="O pagamento será estornado (simulação) e os produtos voltarão ao estoque compartilhado." confirmLabel="Cancelar pedido" />
    </div>
  );
}
