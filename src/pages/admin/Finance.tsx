import { useMemo, useState } from 'react';
import { Plus, Download, TrendingUp, TrendingDown, Wallet, Landmark, ArrowDownCircle, ArrowUpCircle, PiggyBank, CheckCircle2, Trash2, Search, Printer, FileBarChart, AlertCircle } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { Badge, Button, Card, ConfirmDialog, DemoNotice, Empty, Field, Input, Modal, Pagination, Select, StatCard, Tabs, usePaged } from '@/components/ui';
import { BarSeries, ComboSeries, Donut, LineSeries, AreaSeries, PageHeader } from '@/components/admin/Charts';
import { financeMonthly, expenseDistribution, valid } from '@/lib/metrics';
import { brl, cn, exportCSV, fdate, uid, startOfDay } from '@/lib/utils';
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '@/data/seed';
import { toast } from '@/store/toast';
import type { FinanceEntry, FinanceType } from '@/types';

type Tab = 'overview' | 'income' | 'expense' | 'payable' | 'receivable' | 'cashflow' | 'reports';

export default function Finance() {
  const orders = useStore((s) => s.orders);
  const finance = useStore((s) => s.finance);
  const suppliers = useStore((s) => s.suppliers);
  const upsert = useStore((s) => s.upsertFinance);
  const remove = useStore((s) => s.deleteFinance);
  const log = useStore((s) => s.log);
  const [tab, setTab] = useState<Tab>('overview');
  const [form, setForm] = useState<FinanceEntry | null>(null);
  const [del, setDel] = useState<FinanceEntry | null>(null);

  const monthly = useMemo(() => financeMonthly(orders, finance), [orders, finance]);
  const cur = monthly[monthly.length - 1];
  const prev = monthly[monthly.length - 2];
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const inMonth = (iso: string) => new Date(iso) >= monthStart;
  const grossSales = orders.filter((o) => valid(o) && inMonth(o.date)).reduce((s, o) => s + o.total, 0);
  const otherIncome = finance.filter((f) => f.type === 'income' && inMonth(f.date) && f.status === 'paid').reduce((s, f) => s + f.amount, 0);
  const gross = grossSales + otherIncome;
  const monthExp = finance.filter((f) => f.type === 'expense' && inMonth(f.date));
  const taxes = monthExp.filter((f) => f.category === 'Impostos' || f.category === 'Taxas').reduce((s, f) => s + f.amount, 0);
  const expenses = monthExp.reduce((s, f) => s + f.amount, 0);
  const payable = finance.filter((f) => f.type === 'expense' && f.status !== 'paid');
  const receivable = finance.filter((f) => f.type === 'income' && f.status !== 'paid');
  const dist = useMemo(() => expenseDistribution(finance, new Date(now.getFullYear(), now.getMonth() - 11, 1)), [finance]);
  const delta = (a: number, b: number) => (b ? ((a - b) / Math.abs(b)) * 100 : 0);

  const markPaid = (f: FinanceEntry) => { upsert({ ...f, status: 'paid' }); log(`${f.type === 'expense' ? 'Pagou' : 'Recebeu'} ${f.description} (${brl(f.amount)})`, 'finance'); toast.success(f.type === 'expense' ? 'Conta paga' : 'Recebimento confirmado', f.description); };

  return (
    <div className="space-y-6">
      <PageHeader eyebrow="Gestão financeira" title="Financeiro" subtitle="Receitas, despesas, contas e fluxo de caixa integrados às vendas online e presenciais" actions={<>
        <Button variant="outline" size="sm" icon={<Download className="h-4 w-4" />} onClick={() => { exportCSV('financeiro', finance.map((f) => ({ tipo: f.type === 'income' ? 'Receita' : 'Despesa', descricao: f.description, categoria: f.category, valor: f.amount, competencia: fdate(f.date), vencimento: fdate(f.dueDate), status: f.status }))); toast.success('Lançamentos exportados'); }}>Exportar</Button>
        <Button variant="outline" size="sm" icon={<ArrowUpCircle className="h-4 w-4 text-emerald-600" />} onClick={() => setForm(blank('income'))}>Nova receita</Button>
        <Button size="sm" icon={<ArrowDownCircle className="h-4 w-4" />} onClick={() => setForm(blank('expense'))}>Nova despesa</Button>
      </>} />

      <Tabs value={tab} onChange={setTab} variant="pill" className="w-full" tabs={[
        { id: 'overview', label: 'Visão geral' }, { id: 'income', label: 'Receitas' }, { id: 'expense', label: 'Despesas' },
        { id: 'payable', label: 'Contas a pagar', count: payable.length }, { id: 'receivable', label: 'Contas a receber', count: receivable.length },
        { id: 'cashflow', label: 'Fluxo de caixa' }, { id: 'reports', label: 'Relatórios (DRE)' },
      ]} />

      {tab === 'overview' && (
        <>
          <div className="grid grid-cols-2 gap-3 lg:grid-cols-4 xl:grid-cols-7">
            <StatCard tone="dark" label="Receita bruta" value={brl(gross)} delta={delta(cur.receitas, prev.receitas)} icon={<TrendingUp className="h-4 w-4" />} hint="mês atual" />
            <StatCard label="Receita líquida" value={brl(gross - taxes)} icon={<Landmark className="h-4 w-4" />} hint="após impostos e taxas" />
            <StatCard label="Despesas" value={brl(expenses)} delta={delta(cur.despesas, prev.despesas)} invert icon={<TrendingDown className="h-4 w-4" />} />
            <StatCard tone="gold" label="Lucro estimado" value={brl(cur.lucro)} delta={delta(cur.lucro, prev.lucro)} icon={<PiggyBank className="h-4 w-4" />} />
            <StatCard label="Contas a pagar" value={brl(payable.reduce((s, f) => s + f.amount, 0))} hint={`${payable.length} em aberto`} icon={<ArrowDownCircle className="h-4 w-4" />} />
            <StatCard label="Contas a receber" value={brl(receivable.reduce((s, f) => s + f.amount, 0))} hint={`${receivable.length} previstos`} icon={<ArrowUpCircle className="h-4 w-4" />} />
            <StatCard label="Saldo em caixa" value={brl(cur.saldo)} icon={<Wallet className="h-4 w-4" />} hint="projetado" />
          </div>
          <div className="grid gap-4 xl:grid-cols-3">
            <Card className="xl:col-span-2" title="Receitas, despesas e lucro por mês" subtitle="Últimos 12 meses"><ComboSeries data={monthly} bars={[{ key: 'receitas', name: 'Receitas', color: '#0e0e10' }, { key: 'despesas', name: 'Despesas', color: '#c9c7c0' }]} line={{ key: 'lucro', name: 'Lucro', color: '#b8965a' }} /></Card>
            <Card title="Distribuição de despesas" subtitle="12 meses por categoria"><Donut data={dist} height={200} /></Card>
          </div>
          <div className="grid gap-4 xl:grid-cols-3">
            <Card title="Receitas por mês"><BarSeries data={monthly} series={[{ key: 'receitas', name: 'Receitas', color: '#0e0e10' }]} height={220} /></Card>
            <Card title="Despesas por mês"><BarSeries data={monthly} series={[{ key: 'despesas', name: 'Despesas', color: '#a8a8ae' }]} height={220} /></Card>
            <Card title="Lucro por mês"><BarSeries data={monthly} series={[{ key: 'lucro', name: 'Lucro', color: '#b8965a' }]} height={220} /></Card>
          </div>
          <Card title="Fluxo de caixa acumulado" subtitle="Saldo projetado ao final de cada mês"><AreaSeries data={monthly} series={[{ key: 'saldo', name: 'Saldo', color: '#0e0e10' }]} height={240} /></Card>
          <DemoNotice>Números demonstrativos: as receitas derivam dos pedidos online e do PDV; despesas e contas são lançamentos fictícios. Novos lançamentos atualizam indicadores e gráficos imediatamente.</DemoNotice>
        </>
      )}

      {tab === 'income' && <EntriesTable type="income" onEdit={setForm} onDelete={setDel} onPaid={markPaid} />}
      {tab === 'expense' && <EntriesTable type="expense" onEdit={setForm} onDelete={setDel} onPaid={markPaid} />}
      {tab === 'payable' && <BillsTable list={payable} kind="pagar" onPaid={markPaid} onEdit={setForm} suppliers={suppliers} />}
      {tab === 'receivable' && <BillsTable list={receivable} kind="receber" onPaid={markPaid} onEdit={setForm} suppliers={suppliers} />}
      {tab === 'cashflow' && <CashFlow />}
      {tab === 'reports' && <Dre />}

      {form && <EntryModal value={form} onClose={() => setForm(null)} onSave={(f) => { upsert(f); log(`Lançou ${f.type === 'income' ? 'receita' : 'despesa'}: ${f.description} (${brl(f.amount)})`, 'finance'); toast.success('Lançamento salvo', `${f.description} · ${brl(f.amount)}`); setForm(null); }} />}
      <ConfirmDialog open={!!del} onClose={() => setDel(null)} onConfirm={() => { remove(del!.id); toast.success('Lançamento excluído'); }} title="Excluir lançamento?" description={del ? `${del.description} — ${brl(del.amount)}` : ''} confirmLabel="Excluir" />
    </div>
  );
}

const blank = (type: FinanceType): FinanceEntry => ({ id: '', type, description: '', category: type === 'expense' ? 'Fornecedores' : 'Outros', amount: 0, date: new Date().toISOString(), dueDate: new Date().toISOString(), status: 'pending', method: 'PIX' });

const statusBadge = (f: FinanceEntry) => {
  const overdue = f.status !== 'paid' && new Date(f.dueDate) < startOfDay(new Date());
  if (f.status === 'paid') return <Badge tone="green" dot>{f.type === 'expense' ? 'Pago' : 'Recebido'}</Badge>;
  if (overdue || f.status === 'overdue') return <Badge tone="red" dot>Vencido</Badge>;
  return <Badge tone="amber" dot>Pendente</Badge>;
};

function EntriesTable({ type, onEdit, onDelete, onPaid }: { type: FinanceType; onEdit: (f: FinanceEntry) => void; onDelete: (f: FinanceEntry) => void; onPaid: (f: FinanceEntry) => void }) {
  const finance = useStore((s) => s.finance);
  const orders = useStore((s) => s.orders);
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [status, setStatus] = useState('');
  const salesRows = useMemo(() => {
    if (type !== 'income') return [] as FinanceEntry[];
    const map = new Map<string, { online: number; pdv: number; date: string }>();
    orders.filter(valid).filter((o) => +new Date() - +new Date(o.date) < 60 * 864e5).forEach((o) => {
      const k = startOfDay(new Date(o.date)).toISOString();
      const r = map.get(k) ?? { online: 0, pdv: 0, date: k };
      r[o.channel] += o.total; map.set(k, r);
    });
    return Array.from(map.values()).flatMap((r) => [
      ...(r.online ? [{ id: `s-on-${r.date}`, type: 'income' as const, description: 'Vendas da loja virtual (consolidado do dia)', category: 'Vendas online', amount: Math.round(r.online * 100) / 100, date: r.date, dueDate: r.date, status: 'paid' as const, method: 'Gateway' }] : []),
      ...(r.pdv ? [{ id: `s-pdv-${r.date}`, type: 'income' as const, description: 'Vendas da loja física — PDV (consolidado do dia)', category: 'Vendas PDV', amount: Math.round(r.pdv * 100) / 100, date: r.date, dueDate: r.date, status: 'paid' as const, method: 'Caixa' }] : []),
    ]);
  }, [orders, type]);
  const list = useMemo(() => [...finance.filter((f) => f.type === type), ...salesRows]
    .filter((f) => (!q || f.description.toLowerCase().includes(q.toLowerCase())) && (!cat || f.category === cat) && (!status || (status === 'paid' ? f.status === 'paid' : f.status !== 'paid')))
    .sort((a, b) => +new Date(b.date) - +new Date(a.date)), [finance, salesRows, type, q, cat, status]);
  const pg = usePaged(list, 15);
  const total = list.reduce((s, f) => s + f.amount, 0);
  const cats = type === 'expense' ? EXPENSE_CATEGORIES : ['Vendas online', 'Vendas PDV', ...INCOME_CATEGORIES];
  return (
    <Card padded={false}>
      <div className="flex flex-wrap items-center gap-3 p-4">
        <div className="min-w-[220px] flex-1"><Input leading={<Search className="h-4 w-4" />} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar descrição" className="h-10" /></div>
        <div className="w-48"><Select value={cat} onChange={(e) => setCat(e.target.value)} className="h-10 py-2"><option value="">Todas as categorias</option>{cats.map((c) => <option key={c}>{c}</option>)}</Select></div>
        <div className="w-40"><Select value={status} onChange={(e) => setStatus(e.target.value)} className="h-10 py-2"><option value="">Todos</option><option value="paid">{type === 'expense' ? 'Pagos' : 'Recebidos'}</option><option value="open">Em aberto</option></Select></div>
        <p className="ml-auto text-sm">Total: <b className={type === 'income' ? 'text-emerald-700' : 'text-red-600'}>{brl(total)}</b></p>
      </div>
      <div className="overflow-x-auto">
        <table className="table-x w-full">
          <thead className="bg-mist/50"><tr><th>Competência</th><th>Descrição</th><th>Categoria</th><th>Forma</th><th>Vencimento</th><th>Status</th><th className="text-right">Valor</th><th className="text-right">Ações</th></tr></thead>
          <tbody>
            {pg.rows.map((f) => {
              const derived = f.id.startsWith('s-');
              return (
                <tr key={f.id}>
                  <td className="text-graphite">{fdate(f.date)}</td>
                  <td className="max-w-[300px] truncate font-medium">{f.description}</td>
                  <td><Badge tone={derived ? 'gold' : 'neutral'}>{f.category}</Badge></td>
                  <td className="text-graphite">{f.method}</td>
                  <td className="text-graphite">{fdate(f.dueDate)}</td>
                  <td>{statusBadge(f)}</td>
                  <td className={cn('text-right font-semibold', type === 'income' ? 'text-emerald-700' : 'text-ink')}>{type === 'expense' && '- '}{brl(f.amount)}</td>
                  <td className="text-right">
                    {derived ? <span className="text-xs text-graphite">Automático</span> : (
                      <div className="flex justify-end gap-1">
                        {f.status !== 'paid' && <Button size="xs" variant="outline" onClick={() => onPaid(f)}>Baixar</Button>}
                        <Button size="xs" variant="ghost" onClick={() => onEdit(f)}>Editar</Button>
                        <button onClick={() => onDelete(f)} className="rounded p-1 text-neutral-400 hover:text-red-600"><Trash2 className="h-3.5 w-3.5" /></button>
                      </div>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!list.length && <Empty title="Nenhum lançamento" />}
      </div>
      <Pagination page={pg.page} pages={pg.pages} onChange={pg.setPage} total={pg.total} label="lançamentos" />
    </Card>
  );
}

function BillsTable({ list, kind, onPaid, onEdit, suppliers }: { list: FinanceEntry[]; kind: 'pagar' | 'receber'; onPaid: (f: FinanceEntry) => void; onEdit: (f: FinanceEntry) => void; suppliers: { id: string; name: string }[] }) {
  const sorted = [...list].sort((a, b) => +new Date(a.dueDate) - +new Date(b.dueDate));
  const today = startOfDay(new Date());
  const overdue = sorted.filter((f) => new Date(f.dueDate) < today);
  const week = sorted.filter((f) => new Date(f.dueDate) >= today && +new Date(f.dueDate) - +today < 7 * 864e5);
  const later = sorted.filter((f) => +new Date(f.dueDate) - +today >= 7 * 864e5);
  const sum = (l: FinanceEntry[]) => l.reduce((s, f) => s + f.amount, 0);
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label={kind === 'pagar' ? 'Vencidas' : 'Atrasados'} value={brl(sum(overdue))} hint={`${overdue.length} título(s)`} icon={<AlertCircle className="h-4 w-4 text-red-500" />} />
        <StatCard label="Próximos 7 dias" value={brl(sum(week))} hint={`${week.length} título(s)`} />
        <StatCard label="Após 7 dias" value={brl(sum(later))} hint={`${later.length} título(s)`} />
      </div>
      <Card padded={false} title={kind === 'pagar' ? 'Contas a pagar' : 'Contas a receber'} subtitle="Ordenado por vencimento">
        <div className="overflow-x-auto">
          <table className="table-x w-full">
            <thead className="bg-mist/50"><tr><th>Vencimento</th><th>Descrição</th><th>Categoria</th>{kind === 'pagar' && <th>Fornecedor</th>}<th>Status</th><th className="text-right">Valor</th><th className="text-right">Ações</th></tr></thead>
            <tbody>
              {sorted.map((f) => {
                const days = Math.round((+new Date(f.dueDate) - +today) / 864e5);
                return (
                  <tr key={f.id}>
                    <td><span className="font-medium">{fdate(f.dueDate)}</span><span className={cn('block text-xs', days < 0 ? 'text-red-600' : days <= 3 ? 'text-amber-600' : 'text-graphite')}>{days < 0 ? `${-days} dia(s) em atraso` : days === 0 ? 'vence hoje' : `em ${days} dia(s)`}</span></td>
                    <td className="max-w-[280px] truncate">{f.description}</td>
                    <td><Badge>{f.category}</Badge></td>
                    {kind === 'pagar' && <td className="text-graphite">{suppliers.find((s) => s.id === f.supplierId)?.name ?? '—'}</td>}
                    <td>{statusBadge(f)}</td>
                    <td className="text-right font-semibold">{brl(f.amount)}</td>
                    <td className="text-right"><div className="flex justify-end gap-1"><Button size="xs" icon={<CheckCircle2 className="h-3 w-3" />} onClick={() => onPaid(f)}>{kind === 'pagar' ? 'Pagar' : 'Receber'}</Button><Button size="xs" variant="ghost" onClick={() => onEdit(f)}>Editar</Button></div></td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {!sorted.length && <Empty title="Nenhum título em aberto" description="Tudo em dia! 🎉" />}
        </div>
      </Card>
    </div>
  );
}

function CashFlow() {
  const orders = useStore((s) => s.orders);
  const finance = useStore((s) => s.finance);
  const data = useMemo(() => {
    const rows = [] as { label: string; entradas: number; saidas: number; saldo: number; date: Date }[];
    let saldo = 48000 + financeMonthly(orders, finance).slice(-2, -1)[0].saldo - 48000;
    const today = startOfDay(new Date());
    for (let d = -20; d <= 20; d++) {
      const day = new Date(+today + d * 864e5);
      const same = (iso: string) => startOfDay(new Date(iso)).getTime() === day.getTime();
      const sales = d <= 0 ? orders.filter((o) => valid(o) && same(o.date)).reduce((s, o) => s + o.total, 0) : 0;
      const inc = finance.filter((f) => f.type === 'income' && same(f.dueDate)).reduce((s, f) => s + f.amount, 0);
      const out = finance.filter((f) => f.type === 'expense' && same(f.dueDate)).reduce((s, f) => s + f.amount, 0);
      const projectedSales = d > 0 ? 2600 : 0;
      saldo += sales + inc + projectedSales - out;
      rows.push({ date: day, label: `${String(day.getDate()).padStart(2, '0')}/${String(day.getMonth() + 1).padStart(2, '0')}`, entradas: Math.round(sales + inc + projectedSales), saidas: Math.round(out), saldo: Math.round(saldo) });
    }
    return rows;
  }, [orders, finance]);
  const ent = data.reduce((s, r) => s + r.entradas, 0), sai = data.reduce((s, r) => s + r.saidas, 0);
  return (
    <div className="space-y-4">
      <div className="grid gap-3 sm:grid-cols-3">
        <StatCard label="Entradas (±20 dias)" value={brl(ent)} icon={<ArrowUpCircle className="h-4 w-4 text-emerald-600" />} />
        <StatCard label="Saídas (±20 dias)" value={brl(sai)} icon={<ArrowDownCircle className="h-4 w-4 text-red-500" />} />
        <StatCard tone="dark" label="Saldo projetado" value={brl(data[data.length - 1].saldo)} />
      </div>
      <Card title="Fluxo de caixa diário" subtitle="Realizado (até hoje) e projetado (próximos 20 dias)">
        <BarSeries data={data} series={[{ key: 'entradas', name: 'Entradas', color: '#0e0e10' }, { key: 'saidas', name: 'Saídas', color: '#d9c39a' }]} height={260} />
        <div className="mt-4"><LineSeries data={data} series={[{ key: 'saldo', name: 'Saldo', color: '#b8965a' }]} height={200} /></div>
      </Card>
      <Card padded={false} title="Extrato do período">
        <div className="max-h-[420px] overflow-y-auto">
          <table className="table-x w-full">
            <thead className="sticky top-0 bg-white"><tr><th>Data</th><th className="text-right">Entradas</th><th className="text-right">Saídas</th><th className="text-right">Saldo</th></tr></thead>
            <tbody>{data.map((r) => (
              <tr key={r.label} className={cn(startOfDay(new Date()).getTime() === r.date.getTime() && 'bg-gold-soft')}>
                <td>{r.label} {startOfDay(new Date()).getTime() === r.date.getTime() && <Badge tone="gold">Hoje</Badge>}{r.date > new Date() && <span className="ml-2 text-xs text-graphite">projeção</span>}</td>
                <td className="text-right text-emerald-700">{brl(r.entradas)}</td><td className="text-right text-red-600">{r.saidas ? `- ${brl(r.saidas)}` : '—'}</td><td className="text-right font-semibold">{brl(r.saldo)}</td>
              </tr>
            ))}</tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}

function Dre() {
  const orders = useStore((s) => s.orders);
  const finance = useStore((s) => s.finance);
  const [range, setRange] = useState<'1' | '3' | '12'>('1');
  const r = useMemo(() => {
    const now = new Date();
    const from = new Date(now.getFullYear(), now.getMonth() - (Number(range) - 1), 1);
    const inR = (iso: string) => new Date(iso) >= from;
    const ok = orders.filter((o) => valid(o) && inR(o.date));
    const sales = ok.reduce((s, o) => s + o.total + o.discount, 0);
    const discounts = ok.reduce((s, o) => s + o.discount, 0);
    const online = ok.filter((o) => o.channel === 'online').reduce((s, o) => s + o.total, 0);
    const pdv = ok.filter((o) => o.channel === 'pdv').reduce((s, o) => s + o.total, 0);
    const other = finance.filter((f) => f.type === 'income' && f.status === 'paid' && inR(f.date)).reduce((s, f) => s + f.amount, 0);
    const exp = (c: string[]) => finance.filter((f) => f.type === 'expense' && inR(f.date) && c.includes(f.category)).reduce((s, f) => s + f.amount, 0);
    const taxes = exp(['Impostos']); const fees = exp(['Taxas']);
    const cmv = exp(['Mercadorias', 'Fornecedores']);
    const people = exp(['Funcionários']); const rent = exp(['Aluguel', 'Energia', 'Internet']); const mkt = exp(['Marketing', 'Anúncios']); const logi = exp(['Frete', 'Embalagens']); const others = exp(['Outros']);
    const gross = sales + other;
    const net = gross - discounts - taxes - fees;
    const grossProfit = net - cmv;
    const opex = people + rent + mkt + logi + others;
    return { online, pdv, sales, other, gross, discounts, taxes, fees, net, cmv, grossProfit, people, rent, mkt, logi, others, opex, result: grossProfit - opex };
  }, [orders, finance, range]);
  const Row = ({ l, v, strong, neg, indent, pctOf }: { l: string; v: number; strong?: boolean; neg?: boolean; indent?: boolean; pctOf?: boolean }) => (
    <tr className={cn(strong && 'bg-mist/70 font-semibold')}>
      <td className={cn('py-2.5', indent && 'pl-8 text-graphite')}>{l}</td>
      <td className={cn('py-2.5 text-right', neg && 'text-red-600')}>{neg ? `(${brl(v)})` : brl(v)}</td>
      <td className="w-24 py-2.5 text-right text-xs text-graphite">{pctOf !== false && r.gross ? `${((v / r.gross) * 100).toFixed(1)}%` : ''}</td>
    </tr>
  );
  return (
    <Card title={<span className="flex items-center gap-2"><FileBarChart className="h-4 w-4" /> Demonstrativo de resultado (DRE)</span>} subtitle="Gerado automaticamente a partir de pedidos e lançamentos" action={<div className="flex gap-2"><Tabs variant="pill" value={range} onChange={setRange} tabs={[{ id: '1', label: 'Mês atual' }, { id: '3', label: 'Trimestre' }, { id: '12', label: '12 meses' }]} /><Button size="sm" variant="outline" icon={<Printer className="h-4 w-4" />} onClick={() => window.print()}>Imprimir</Button></div>}>
      <div className="print-area overflow-x-auto">
        <table className="w-full text-sm">
          <tbody className="divide-y divide-line">
            <Row l="Receita bruta de vendas" v={r.sales} strong />
            <Row l="Vendas loja virtual" v={r.online} indent />
            <Row l="Vendas loja física (PDV)" v={r.pdv} indent />
            <Row l="Outras receitas" v={r.other} indent />
            <Row l="(−) Descontos concedidos" v={r.discounts} neg indent />
            <Row l="(−) Impostos sobre vendas" v={r.taxes} neg indent />
            <Row l="(−) Taxas de pagamento" v={r.fees} neg indent />
            <Row l="= Receita líquida" v={r.net} strong />
            <Row l="(−) Custo das mercadorias vendidas" v={r.cmv} neg indent />
            <Row l="= Lucro bruto" v={r.grossProfit} strong />
            <Row l="(−) Pessoal" v={r.people} neg indent />
            <Row l="(−) Ocupação (aluguel, energia, internet)" v={r.rent} neg indent />
            <Row l="(−) Marketing e anúncios" v={r.mkt} neg indent />
            <Row l="(−) Logística (frete e embalagens)" v={r.logi} neg indent />
            <Row l="(−) Outras despesas" v={r.others} neg indent />
            <tr className={cn('text-base font-bold', r.result >= 0 ? 'bg-emerald-50 text-emerald-800' : 'bg-red-50 text-red-700')}><td className="py-3">= Resultado operacional</td><td className="py-3 text-right">{brl(r.result)}</td><td className="py-3 text-right text-xs">{r.gross ? `${((r.result / r.gross) * 100).toFixed(1)}%` : ''}</td></tr>
          </tbody>
        </table>
      </div>
      <DemoNotice className="mt-4">Demonstrativo gerencial simplificado com dados fictícios — não substitui a contabilidade oficial.</DemoNotice>
    </Card>
  );
}

function EntryModal({ value, onClose, onSave }: { value: FinanceEntry; onClose: () => void; onSave: (f: FinanceEntry) => void }) {
  const suppliers = useStore((s) => s.suppliers);
  const [f, setF] = useState(value);
  const [err, setErr] = useState<Record<string, string>>({});
  const isExp = f.type === 'expense';
  const save = () => {
    const e: Record<string, string> = {};
    if (!f.description.trim()) e.description = 'Informe a descrição';
    if (!f.amount || f.amount <= 0) e.amount = 'Valor deve ser maior que zero';
    setErr(e);
    if (Object.keys(e).length) return;
    onSave({ ...f, id: f.id || uid('f-') });
  };
  return (
    <Modal open onClose={onClose} title={`${value.id ? 'Editar' : 'Nova'} ${isExp ? 'despesa' : 'receita'}`} subtitle="Lançamento demonstrativo — atualiza indicadores e gráficos" footer={<><Button variant="outline" size="sm" onClick={onClose}>Cancelar</Button><Button size="sm" onClick={save}>Salvar lançamento</Button></>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2"><Tabs variant="pill" value={f.type} onChange={(t) => setF({ ...f, type: t, category: t === 'expense' ? 'Fornecedores' : 'Outros' })} tabs={[{ id: 'expense', label: 'Despesa' }, { id: 'income', label: 'Receita' }]} /></div>
        <Field label="Descrição" required error={err.description} className="sm:col-span-2"><Input value={f.description} onChange={(e) => setF({ ...f, description: e.target.value })} invalid={!!err.description} placeholder={isExp ? 'Ex.: Conta de energia' : 'Ex.: Venda atacado'} /></Field>
        <Field label="Valor (R$)" required error={err.amount}><Input type="number" min={0} step="0.01" value={f.amount || ''} onChange={(e) => setF({ ...f, amount: Number(e.target.value) })} invalid={!!err.amount} /></Field>
        <Field label="Categoria"><Select value={f.category} onChange={(e) => setF({ ...f, category: e.target.value })}>{(isExp ? EXPENSE_CATEGORIES : INCOME_CATEGORIES).map((c) => <option key={c}>{c}</option>)}</Select></Field>
        <Field label="Data de competência"><Input type="date" value={f.date.slice(0, 10)} onChange={(e) => setF({ ...f, date: new Date(e.target.value + 'T12:00:00').toISOString() })} /></Field>
        <Field label="Vencimento"><Input type="date" value={f.dueDate.slice(0, 10)} onChange={(e) => setF({ ...f, dueDate: new Date(e.target.value + 'T12:00:00').toISOString() })} /></Field>
        <Field label="Forma de pagamento"><Select value={f.method} onChange={(e) => setF({ ...f, method: e.target.value })}>{['PIX', 'Boleto', 'Transferência', 'Cartão corporativo', 'Débito automático', 'Dinheiro'].map((m) => <option key={m}>{m}</option>)}</Select></Field>
        <Field label="Status"><Select value={f.status} onChange={(e) => setF({ ...f, status: e.target.value as FinanceEntry['status'] })}><option value="pending">Pendente</option><option value="paid">{isExp ? 'Pago' : 'Recebido'}</option></Select></Field>
        {isExp && <Field label="Fornecedor (opcional)" className="sm:col-span-2"><Select value={f.supplierId ?? ''} onChange={(e) => setF({ ...f, supplierId: e.target.value || undefined })}><option value="">—</option>{suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</Select></Field>}
      </div>
    </Modal>
  );
}
