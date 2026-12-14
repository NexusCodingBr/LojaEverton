import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Lock, Unlock, Monitor, Plus, ArrowDownCircle, ArrowUpCircle, Printer, FileText, Users, BarChart3, Wallet, Banknote, QrCode, CreditCard, Percent, Trophy, Target, Download, RotateCcw } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { Avatar, Badge, Button, Card, Empty, Field, Input, Modal, Progress, Select, StatCard, Tabs, Textarea, DemoNotice } from '@/components/ui';
import { BarSeries, Donut, PageHeader } from '@/components/admin/Charts';
import { OpenCashModal } from './Pos';
import { cashSummary } from '@/lib/cash';
import { CASH_MOVE, PAYMENT, ROLES } from '@/lib/labels';
import { PERIODS, type Period, periodRange, inRange, valid, paymentMix, topProducts } from '@/lib/metrics';
import { brl, cn, exportCSV, fdate, ftime, uid } from '@/lib/utils';
import { toast } from '@/store/toast';
import type { CashMoveType, CashSession, StaffUser } from '@/types';

export default function Cash() {
  const [tab, setTab] = useState<'current' | 'closings' | 'reports' | 'sellers'>('current');
  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Loja física" title="Caixa & vendedores" subtitle="Controle de abertura e fechamento, movimentações, relatórios do PDV e desempenho da equipe" actions={<Link to="/admin/pdv"><Button size="sm" variant="gold" icon={<Monitor className="h-4 w-4" />}>Abrir PDV</Button></Link>} />
      <Tabs variant="pill" value={tab} onChange={setTab} tabs={[{ id: 'current', label: 'Caixa atual' }, { id: 'closings', label: 'Fechamentos' }, { id: 'reports', label: 'Relatórios do PDV' }, { id: 'sellers', label: 'Vendedores & comissões' }]} />
      {tab === 'current' && <CurrentCash />}
      {tab === 'closings' && <Closings />}
      {tab === 'reports' && <PdvReports />}
      {tab === 'sellers' && <Sellers />}
    </div>
  );
}

function CurrentCash() {
  const sessions = useStore((s) => s.cashSessions);
  const orders = useStore((s) => s.orders);
  const staff = useStore((s) => s.staff);
  const openCash = useStore((s) => s.openCash);
  const addMove = useStore((s) => s.addCashMove);
  const closeCash = useStore((s) => s.closeCash);
  const log = useStore((s) => s.log);
  const session = sessions.find((s) => s.status === 'open');
  const [openM, setOpenM] = useState(false);
  const [moveM, setMoveM] = useState<CashMoveType | null>(null);
  const [closeM, setCloseM] = useState(false);
  const [report, setReport] = useState<CashSession | null>(null);

  if (!session) {
    const last = sessions.find((s) => s.status === 'closed');
    return (
      <Card>
        <div className="flex flex-col items-center py-10 text-center">
          <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-mist"><Lock className="h-7 w-7 text-graphite" /></span>
          <h3 className="mt-4 text-lg font-semibold">Caixa fechado</h3>
          <p className="mt-1 max-w-sm text-sm text-graphite">Abra o caixa informando o operador e o valor inicial em dinheiro para começar a registrar vendas presenciais.</p>
          {last && <p className="mt-2 text-xs text-graphite">Último fechamento: {fdate(last.closedAt!, true)} por {staff.find((s) => s.id === last.operatorId)?.name}</p>}
          <div className="mt-6 flex gap-2"><Button icon={<Unlock className="h-4 w-4" />} onClick={() => setOpenM(true)}>Abrir caixa</Button>{last && <Button variant="outline" onClick={() => setReport(last)}>Ver último fechamento</Button>}</div>
        </div>
        {openM && <OpenCashModal onClose={() => setOpenM(false)} onOpen={(op, v, n) => { openCash(op, v, n); log(`Abriu o caixa com ${brl(v)}`, 'pdv', staff.find((s) => s.id === op)?.name); toast.success('Caixa aberto'); setOpenM(false); }} />}
        {report && <ClosingReport session={report} onClose={() => setReport(null)} />}
      </Card>
    );
  }

  const s = cashSummary(session, orders);
  const op = staff.find((x) => x.id === session.operatorId);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
        <Unlock className="h-5 w-5 text-emerald-700" />
        <div className="flex-1 text-sm"><b className="text-emerald-800">Caixa aberto</b> <span className="text-emerald-700">desde {fdate(session.openedAt, true)} · Operador(a): {op?.name}</span></div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="outline" icon={<ArrowUpCircle className="h-4 w-4" />} onClick={() => setMoveM('suprimento')}>Suprimento</Button>
          <Button size="sm" variant="outline" icon={<Plus className="h-4 w-4" />} onClick={() => setMoveM('in')}>Entrada</Button>
          <Button size="sm" variant="outline" icon={<ArrowDownCircle className="h-4 w-4" />} onClick={() => setMoveM('sangria')}>Sangria</Button>
          <Button size="sm" variant="outline" icon={<ArrowDownCircle className="h-4 w-4" />} onClick={() => setMoveM('withdraw')}>Retirada</Button>
          <Button size="sm" variant="outline" icon={<RotateCcw className="h-4 w-4" />} onClick={() => setMoveM('refund')}>Estorno</Button>
          <Button size="sm" variant="danger" icon={<Lock className="h-4 w-4" />} onClick={() => setCloseM(true)}>Fechar caixa</Button>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard tone="dark" label="Valor esperado em caixa" value={brl(s.expected)} icon={<Wallet className="h-4 w-4" />} hint="dinheiro na gaveta" />
        <StatCard label="Total vendido" value={brl(s.totalSold)} hint={`${s.salesCount} venda(s)`} />
        <StatCard label="Vendas em dinheiro" value={brl(s.cashSales)} icon={<Banknote className="h-4 w-4" />} />
        <StatCard label="PIX + cartões" value={brl(s.pix + s.card + s.other)} icon={<CreditCard className="h-4 w-4" />} />
      </div>
      <div className="grid gap-6 xl:grid-cols-[1fr_340px]">
        <Card title="Movimentações do caixa" padded={false}>
          <table className="table-x w-full">
            <thead className="bg-mist/50"><tr><th>Horário</th><th>Tipo</th><th>Descrição</th><th>Forma</th><th className="text-right">Valor</th></tr></thead>
            <tbody>
              <tr><td>{ftime(session.openedAt)}</td><td><Badge tone="dark">Abertura</Badge></td><td>{session.notes || 'Fundo de troco'}</td><td>Dinheiro</td><td className="text-right font-semibold">{brl(session.initial)}</td></tr>
              {session.moves.map((m) => (
                <tr key={m.id}>
                  <td>{ftime(m.date)}</td>
                  <td><Badge tone={CASH_MOVE[m.type].sign > 0 ? 'green' : CASH_MOVE[m.type].sign < 0 ? 'red' : 'blue'}>{CASH_MOVE[m.type].label}</Badge></td>
                  <td>{m.orderId ? <Link to={`/admin/pedidos/${m.orderId}`} className="hover:underline">{m.note}</Link> : m.note}</td>
                  <td className="text-graphite">{m.method ? PAYMENT[m.method] : 'Dinheiro'}</td>
                  <td className={cn('text-right font-semibold', CASH_MOVE[m.type].sign < 0 && 'text-red-600')}>{CASH_MOVE[m.type].sign < 0 ? '- ' : ''}{brl(m.amount)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          {!session.moves.length && <Empty title="Nenhuma movimentação ainda" description="As vendas do PDV aparecem aqui automaticamente." action={<Link to="/admin/pdv"><Button size="sm">Ir para o PDV</Button></Link>} />}
        </Card>
        <Card title="Resumo do caixa">
          <SummaryList s={s} />
        </Card>
      </div>
      {moveM && <MoveModal type={moveM} onClose={() => setMoveM(null)} onSave={(amount, note) => { addMove({ type: moveM, amount, note }); log(`${CASH_MOVE[moveM].label} de ${brl(amount)} no caixa`, 'pdv'); toast.success(`${CASH_MOVE[moveM].label} registrada`, brl(amount)); setMoveM(null); }} />}
      {closeM && <CloseModal session={session} onClose={() => setCloseM(false)} onConfirm={(informed) => { const c = closeCash(informed); log(`Fechou o caixa — informado ${brl(informed)}`, 'pdv'); toast.success('Caixa fechado'); setCloseM(false); if (c) setReport(c); }} />}
      {report && <ClosingReport session={report} onClose={() => setReport(null)} />}
    </div>
  );
}

function SummaryList({ s }: { s: ReturnType<typeof cashSummary> }) {
  const rows: [string, number, string?][] = [
    ['Valor inicial', s.initial], ['Total vendido', s.totalSold], ['Vendas em dinheiro', s.cashSales], ['Vendas no PIX', s.pix], ['Vendas no cartão (débito + crédito)', s.card], ['Outros meios', s.other],
    ['Entradas / suprimentos', s.entries, 'green'], ['Saídas (sangrias, retiradas, estornos)', s.exits, 'red'],
  ];
  return (
    <dl className="space-y-2.5 text-sm">
      {rows.map(([l, v, t]) => <div key={l} className="flex justify-between"><dt className="text-graphite">{l}</dt><dd className={cn(t === 'green' && 'text-emerald-700', t === 'red' && 'text-red-600')}>{t === 'red' ? '- ' : ''}{brl(v)}</dd></div>)}
      <div className="flex justify-between border-t border-line pt-3 font-semibold"><dt>Valor esperado em caixa</dt><dd>{brl(s.expected)}</dd></div>
      {s.informed !== undefined && <>
        <div className="flex justify-between"><dt className="text-graphite">Valor informado pelo operador</dt><dd>{brl(s.informed)}</dd></div>
        <div className={cn('flex justify-between rounded-lg px-3 py-2 font-semibold', Math.abs(s.diff!) < 0.01 ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700')}><dt>Diferença de caixa</dt><dd>{s.diff! > 0 ? '+' : ''}{brl(s.diff!)}</dd></div>
      </>}
      {s.discounts > 0 && <div className="flex justify-between text-xs text-graphite"><dt>Descontos concedidos</dt><dd>{brl(s.discounts)}</dd></div>}
    </dl>
  );
}

function MoveModal({ type, onClose, onSave }: { type: CashMoveType; onClose: () => void; onSave: (amount: number, note: string) => void }) {
  const [v, setV] = useState('');
  const [note, setNote] = useState('');
  const hints: Partial<Record<CashMoveType, string>> = { sangria: 'Retirada de excesso de dinheiro para o cofre', suprimento: 'Reforço de troco na gaveta', withdraw: 'Pagamento de pequenas despesas', in: 'Entrada avulsa de dinheiro', refund: 'Devolução de valor ao cliente (estorno demonstrativo)' };
  return (
    <Modal open onClose={onClose} title={CASH_MOVE[type].label} subtitle={hints[type]} size="sm" footer={<><Button variant="outline" size="sm" onClick={onClose}>Cancelar</Button><Button size="sm" onClick={() => { const n = Number(v.replace(',', '.')); if (!n || n <= 0) return toast.error('Informe um valor válido'); if (!note.trim()) return toast.error('Informe o motivo'); onSave(n, note); }}>Registrar</Button></>}>
      <div className="space-y-4">
        <Field label="Valor (R$)"><Input autoFocus value={v} onChange={(e) => setV(e.target.value)} className="h-12 text-lg font-semibold" inputMode="decimal" /></Field>
        <Field label="Motivo / observação"><Textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} /></Field>
      </div>
    </Modal>
  );
}

function CloseModal({ session, onClose, onConfirm }: { session: CashSession; onClose: () => void; onConfirm: (informed: number) => void }) {
  const orders = useStore((s) => s.orders);
  const s = cashSummary(session, orders);
  const notes = [200, 100, 50, 20, 10, 5, 2];
  const [count, setCount] = useState<Record<number, string>>({});
  const [coins, setCoins] = useState('');
  const counted = notes.reduce((a, n) => a + n * (Number(count[n]) || 0), 0) + (Number(coins.replace(',', '.')) || 0);
  const diff = counted - s.expected;
  return (
    <Modal open onClose={onClose} size="lg" title="Fechamento de caixa" subtitle="Conte o dinheiro da gaveta e informe os valores" footer={<><Button variant="outline" size="sm" onClick={onClose}>Cancelar</Button><Button variant="danger" size="sm" icon={<Lock className="h-4 w-4" />} onClick={() => onConfirm(Math.round(counted * 100) / 100)}>Confirmar fechamento</Button></>}>
      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <p className="label">Contagem de cédulas</p>
          <div className="space-y-2">
            {notes.map((n) => (
              <div key={n} className="flex items-center gap-3 text-sm">
                <span className="w-20 rounded-md bg-emerald-50 px-2 py-1 text-center font-medium text-emerald-800">R$ {n}</span>
                <span className="text-graphite">×</span>
                <input type="number" min={0} value={count[n] ?? ''} onChange={(e) => setCount({ ...count, [n]: e.target.value })} className="input h-8 w-20 py-1 text-center" />
                <span className="ml-auto font-medium">{brl(n * (Number(count[n]) || 0))}</span>
              </div>
            ))}
            <div className="flex items-center gap-3 text-sm"><span className="w-20 rounded-md bg-mist px-2 py-1 text-center font-medium">Moedas</span><input value={coins} onChange={(e) => setCoins(e.target.value)} className="input h-8 w-32 py-1" placeholder="0,00" /></div>
          </div>
        </div>
        <div className="space-y-3">
          <SummaryList s={s} />
          <div className="rounded-xl bg-ink p-4 text-white">
            <div className="flex justify-between text-sm"><span className="text-white/60">Valor contado</span><b>{brl(counted)}</b></div>
            <div className={cn('mt-2 flex justify-between text-lg font-semibold', Math.abs(diff) < 0.01 ? 'text-emerald-300' : diff > 0 ? 'text-sky-300' : 'text-red-300')}><span>Diferença</span><span>{diff > 0 ? '+' : ''}{brl(diff)}</span></div>
            <p className="mt-1 text-[11px] text-white/50">{Math.abs(diff) < 0.01 ? 'Caixa conferido sem divergências.' : diff > 0 ? 'Sobra de caixa.' : 'Falta de caixa — registre uma justificativa.'}</p>
          </div>
        </div>
      </div>
    </Modal>
  );
}

function ClosingReport({ session, onClose }: { session: CashSession; onClose: () => void }) {
  const orders = useStore((s) => s.orders);
  const staff = useStore((s) => s.staff);
  const settings = useStore((s) => s.settings);
  const s = cashSummary(session, orders);
  return (
    <Modal open onClose={onClose} size="md" title="Relatório de fechamento de caixa" footer={<Button size="sm" variant="outline" icon={<Printer className="h-4 w-4" />} onClick={() => window.print()}>Imprimir relatório</Button>}>
      <div className="print-area space-y-4 text-sm">
        <div className="text-center"><p className="font-serif text-xl tracking-[0.3em]">CUSTOMSTORE</p><p className="text-xs text-graphite">{settings.legalName}</p></div>
        <div className="grid grid-cols-2 gap-3 rounded-xl bg-mist p-4 text-xs">
          <div><p className="text-graphite">Operador(a)</p><p className="font-medium">{staff.find((x) => x.id === session.operatorId)?.name}</p></div>
          <div><p className="text-graphite">Caixa</p><p className="font-medium">01 · CustomStore Jardins</p></div>
          <div><p className="text-graphite">Abertura</p><p className="font-medium">{fdate(session.openedAt, true)}</p></div>
          <div><p className="text-graphite">Fechamento</p><p className="font-medium">{session.closedAt ? fdate(session.closedAt, true) : '—'}</p></div>
        </div>
        <SummaryList s={s} />
        <p className="text-center text-[11px] text-graphite">Relatório demonstrativo · {s.salesCount} vendas registradas</p>
      </div>
    </Modal>
  );
}

function Closings() {
  const sessions = useStore((s) => s.cashSessions);
  const orders = useStore((s) => s.orders);
  const staff = useStore((s) => s.staff);
  const [report, setReport] = useState<CashSession | null>(null);
  const closed = sessions.filter((s) => s.status === 'closed');
  return (
    <Card padded={false} title="Histórico de fechamentos" action={<Button size="xs" variant="outline" icon={<Download className="h-3 w-3" />} onClick={() => exportCSV('fechamentos-caixa', closed.map((c) => { const s = cashSummary(c, orders); return { abertura: fdate(c.openedAt, true), fechamento: fdate(c.closedAt!, true), operador: staff.find((x) => x.id === c.operatorId)?.name, inicial: s.initial, vendido: s.totalSold.toFixed(2), esperado: s.expected.toFixed(2), informado: s.informed, diferenca: s.diff?.toFixed(2) }; }))}>CSV</Button>}>
      <div className="overflow-x-auto">
        <table className="table-x w-full">
          <thead className="bg-mist/50"><tr><th>Data</th><th>Operador(a)</th><th className="text-right">Inicial</th><th className="text-right">Vendido</th><th className="text-right">Dinheiro</th><th className="text-right">Esperado</th><th className="text-right">Informado</th><th className="text-right">Diferença</th><th /></tr></thead>
          <tbody>
            {closed.map((c) => { const s = cashSummary(c, orders); return (
              <tr key={c.id}>
                <td>{fdate(c.openedAt)} <span className="text-xs text-graphite">{ftime(c.openedAt)}–{ftime(c.closedAt!)}</span></td>
                <td>{staff.find((x) => x.id === c.operatorId)?.name}</td>
                <td className="text-right">{brl(s.initial)}</td>
                <td className="text-right font-medium">{brl(s.totalSold)}</td>
                <td className="text-right">{brl(s.cashSales)}</td>
                <td className="text-right">{brl(s.expected)}</td>
                <td className="text-right">{brl(s.informed ?? 0)}</td>
                <td className="text-right"><Badge tone={Math.abs(s.diff ?? 0) < 0.01 ? 'green' : 'red'}>{(s.diff ?? 0) > 0 ? '+' : ''}{brl(s.diff ?? 0)}</Badge></td>
                <td className="text-right"><Button size="xs" variant="ghost" icon={<FileText className="h-3 w-3" />} onClick={() => setReport(c)}>Relatório</Button></td>
              </tr>
            ); })}
          </tbody>
        </table>
      </div>
      {report && <ClosingReport session={report} onClose={() => setReport(null)} />}
    </Card>
  );
}

function PdvReports() {
  const orders = useStore((s) => s.orders);
  const products = useStore((s) => s.products);
  const staff = useStore((s) => s.staff);
  const sessions = useStore((s) => s.cashSessions);
  const [period, setPeriod] = useState<Period>('30d');
  const pdv = useMemo(() => { const { start, end } = periodRange(period); return orders.filter((o) => o.channel === 'pdv' && valid(o) && inRange(o.date, start, end)); }, [orders, period]);
  const byDay = useMemo(() => {
    const m = new Map<string, { label: string; vendas: number; valor: number }>();
    [...pdv].reverse().forEach((o) => { const d = new Date(o.date); const k = d.toDateString(); const r = m.get(k) ?? { label: `${String(d.getDate()).padStart(2, '0')}/${String(d.getMonth() + 1).padStart(2, '0')}`, vendas: 0, valor: 0 }; r.vendas++; r.valor += o.total; m.set(k, r); });
    return Array.from(m.values()).map((r) => ({ ...r, valor: Math.round(r.valor) }));
  }, [pdv]);
  const bySeller = useMemo(() => staff.map((s) => ({ label: s.name.split(' ')[0], valor: Math.round(pdv.filter((o) => o.sellerId === s.id).reduce((a, o) => a + o.total, 0)) })).filter((x) => x.valor > 0).sort((a, b) => b.valor - a.valor), [pdv, staff]);
  const total = pdv.reduce((s, o) => s + o.total, 0);
  const disc = pdv.reduce((s, o) => s + o.discount, 0);
  const top = topProducts(pdv, products, 6);
  return (
    <div className="space-y-6">
      <Tabs variant="pill" value={period} onChange={setPeriod} tabs={PERIODS.map((p) => ({ id: p.id, label: p.label }))} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard tone="dark" label="Total movimentado (PDV)" value={brl(total)} icon={<BarChart3 className="h-4 w-4" />} />
        <StatCard label="Vendas presenciais" value={pdv.length} hint={`ticket ${brl(pdv.length ? total / pdv.length : 0)}`} />
        <StatCard label="Descontos concedidos" value={brl(disc)} icon={<Percent className="h-4 w-4" />} hint={`${total ? ((disc / (total + disc)) * 100).toFixed(1) : 0}% do bruto`} />
        <StatCard label="Fechamentos de caixa" value={sessions.filter((s) => s.status === 'closed').length} />
      </div>
      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2" title="Vendas presenciais por dia"><BarSeries data={byDay} series={[{ key: 'valor', name: 'Valor', color: '#b8965a' }]} height={260} /></Card>
        <Card title="Formas de pagamento"><Donut data={paymentMix(pdv)} height={200} /></Card>
      </div>
      <div className="grid gap-4 xl:grid-cols-2">
        <Card title="Vendas por vendedor"><BarSeries data={bySeller} series={[{ key: 'valor', name: 'Vendido', color: '#0e0e10' }]} layout="vertical" height={220} /></Card>
        <Card title="Produtos mais vendidos na loja física">
          <ul className="space-y-3">{top.map((t, i) => <li key={t.product.id} className="flex items-center gap-3"><span className="w-4 text-xs text-graphite">{i + 1}</span><img src={t.product.images[0]} className="h-10 w-10 rounded-lg object-cover" alt="" /><span className="flex-1 truncate text-sm">{t.product.name}</span><span className="text-xs text-graphite">{t.qty} un.</span><span className="w-24 text-right text-sm font-semibold">{brl(t.revenue)}</span></li>)}</ul>
        </Card>
      </div>
      <Card title="Histórico de operações do PDV" padded={false}>
        <div className="max-h-96 overflow-y-auto">
          <table className="table-x w-full">
            <thead className="sticky top-0 bg-white"><tr><th>Venda</th><th>Data</th><th>Vendedor</th><th>Cliente</th><th>Pagamento</th><th className="text-right">Desconto</th><th className="text-right">Total</th></tr></thead>
            <tbody>{pdv.slice(0, 60).map((o) => (
              <tr key={o.id}><td><Link to={`/admin/pedidos/${o.id}`} className="font-medium hover:underline">{o.number}</Link></td><td className="text-graphite">{fdate(o.date, true)}</td><td>{staff.find((s) => s.id === o.sellerId)?.name}</td><td className="max-w-[160px] truncate">{o.customerName}</td><td>{o.payments.map((p) => PAYMENT[p.method]).join(' + ')}</td><td className="text-right text-emerald-700">{o.discount ? brl(o.discount) : '—'}</td><td className="text-right font-semibold">{brl(o.total)}</td></tr>
            ))}</tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function Sellers() {
  const staff = useStore((s) => s.staff);
  const orders = useStore((s) => s.orders);
  const upsert = useStore((s) => s.upsertStaff);
  const [period, setPeriod] = useState<Period>('month');
  const [edit, setEdit] = useState<StaffUser | null>(null);
  const rows = useMemo(() => {
    const { start, end } = periodRange(period);
    const pdv = orders.filter((o) => o.channel === 'pdv' && valid(o) && inRange(o.date, start, end));
    return staff.filter((s) => ['seller', 'cashier', 'manager'].includes(s.role)).map((s) => {
      const mine = pdv.filter((o) => o.sellerId === s.id);
      const total = mine.reduce((a, o) => a + o.total, 0);
      return { s, count: mine.length, total, ticket: mine.length ? total / mine.length : 0, items: mine.reduce((a, o) => a + o.items.reduce((b, i) => b + i.qty, 0), 0), commission: total * (s.commission / 100) };
    }).sort((a, b) => b.total - a.total);
  }, [staff, orders, period]);
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Tabs variant="pill" value={period} onChange={setPeriod} tabs={PERIODS.map((p) => ({ id: p.id, label: p.label }))} />
        <Button size="sm" icon={<Plus className="h-4 w-4" />} onClick={() => setEdit({ id: '', name: '', email: '', role: 'seller', commission: 4, active: true, avatar: '', goal: 40000, lastAccess: new Date().toISOString() })}>Cadastrar vendedor(a)</Button>
      </div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        {rows.map((r, i) => (
          <Card key={r.s.id} className={cn(i === 0 && r.total > 0 && 'ring-2 ring-gold')}>
            <div className="flex items-center gap-3">
              <Avatar name={r.s.name} size={44} />
              <div className="min-w-0 flex-1"><p className="truncate font-semibold">{r.s.name}</p><p className="text-xs text-graphite">{ROLES[r.s.role]} · {r.s.commission}% comissão</p></div>
              {i === 0 && r.total > 0 && <Trophy className="h-5 w-5 text-gold" />}
            </div>
            <p className="mt-4 text-2xl font-semibold">{brl(r.total)}</p>
            <div className="mt-1 flex justify-between text-xs text-graphite"><span>{r.count} vendas · ticket {brl(r.ticket)}</span></div>
            {period === 'month' && r.s.goal > 0 && <div className="mt-3"><div className="mb-1 flex justify-between text-[11px]"><span className="flex items-center gap-1 text-graphite"><Target className="h-3 w-3" />Meta {brl(r.s.goal)}</span><span className="font-semibold">{((r.total / r.s.goal) * 100).toFixed(0)}%</span></div><Progress value={(r.total / r.s.goal) * 100} tone="gold" /></div>}
            <div className="mt-4 flex items-center justify-between rounded-lg bg-mist px-3 py-2 text-sm"><span className="text-graphite">Comissão</span><b>{brl(r.commission)}</b></div>
            <Button size="xs" variant="ghost" className="mt-2" onClick={() => setEdit(r.s)}>Editar</Button>
          </Card>
        ))}
      </div>
      <Card title="Comissões demonstrativas" padded={false}>
        <table className="table-x w-full">
          <thead className="bg-mist/50"><tr><th>Vendedor(a)</th><th className="text-center">Vendas</th><th className="text-center">Peças</th><th className="text-right">Total vendido</th><th className="text-center">% comissão</th><th className="text-right">Comissão</th></tr></thead>
          <tbody>{rows.map((r) => <tr key={r.s.id}><td>{r.s.name}</td><td className="text-center">{r.count}</td><td className="text-center">{r.items}</td><td className="text-right">{brl(r.total)}</td><td className="text-center">{r.s.commission}%</td><td className="text-right font-semibold">{brl(r.commission)}</td></tr>)}</tbody>
          <tfoot><tr className="border-t border-line bg-mist/50 font-semibold"><td className="px-4 py-3">Total</td><td /><td /><td className="px-4 py-3 text-right">{brl(rows.reduce((a, r) => a + r.total, 0))}</td><td /><td className="px-4 py-3 text-right">{brl(rows.reduce((a, r) => a + r.commission, 0))}</td></tr></tfoot>
        </table>
      </Card>
      <DemoNotice>Comissões calculadas sobre vendas presenciais registradas no PDV. Valores demonstrativos.</DemoNotice>
      {edit && <StaffModal value={edit} onClose={() => setEdit(null)} onSave={(s) => { upsert(s); toast.success('Vendedor(a) salvo(a)', s.name); setEdit(null); }} />}
    </div>
  );
}

export function StaffModal({ value, onClose, onSave }: { value: StaffUser; onClose: () => void; onSave: (s: StaffUser) => void }) {
  const [s, setS] = useState(value);
  return (
    <Modal open onClose={onClose} title={value.id ? 'Editar usuário' : 'Novo usuário'} footer={<><Button variant="outline" size="sm" onClick={onClose}>Cancelar</Button><Button size="sm" onClick={() => { if (!s.name.trim() || !/\S+@\S+/.test(s.email)) return toast.error('Informe nome e e-mail'); onSave({ ...s, id: s.id || uid('u-') }); }}>Salvar</Button></>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nome" className="sm:col-span-2"><Input value={s.name} onChange={(e) => setS({ ...s, name: e.target.value })} /></Field>
        <Field label="E-mail" className="sm:col-span-2"><Input value={s.email} onChange={(e) => setS({ ...s, email: e.target.value })} /></Field>
        <Field label="Perfil"><Select value={s.role} onChange={(e) => setS({ ...s, role: e.target.value as StaffUser['role'] })}>{Object.entries(ROLES).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select></Field>
        <Field label="Comissão (%)"><Input type="number" step="0.5" value={s.commission} onChange={(e) => setS({ ...s, commission: Number(e.target.value) })} /></Field>
        <Field label="Meta mensal (R$)"><Input type="number" value={s.goal} onChange={(e) => setS({ ...s, goal: Number(e.target.value) })} /></Field>
        <Field label="Status"><Select value={s.active ? '1' : '0'} onChange={(e) => setS({ ...s, active: e.target.value === '1' })}><option value="1">Ativo</option><option value="0">Inativo</option></Select></Field>
      </div>
    </Modal>
  );
}
