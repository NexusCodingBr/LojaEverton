import { useMemo, useState } from 'react';
import { ArrowDownToLine, ArrowUpFromLine, SlidersHorizontal, ClipboardList, Search, Download, Boxes, AlertTriangle, PackageX, DollarSign, Layers, History, CheckCircle2 } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { Badge, Button, Card, Field, Input, Modal, Pagination, Select, StatCard, Tabs, Textarea, usePaged, Progress, DemoNotice } from '@/components/ui';
import { PageHeader } from '@/components/admin/Charts';
import { brl, cn, exportCSV, fdate, num } from '@/lib/utils';
import { ORIGIN } from '@/lib/labels';
import { toast } from '@/store/toast';
import type { MovementOrigin, MovementType } from '@/types';

export default function Inventory() {
  const products = useStore((s) => s.products);
  const categories = useStore((s) => s.categories);
  const movements = useStore((s) => s.movements);
  const moveStock = useStore((s) => s.moveStock);
  const log = useStore((s) => s.log);
  const [tab, setTab] = useState<'position' | 'history' | 'count'>('position');
  const [q, setQ] = useState('');
  const [statusF, setStatusF] = useState<'all' | 'ok' | 'low' | 'out'>('all');
  const [originF, setOriginF] = useState<'all' | MovementOrigin>('all');
  const [modal, setModal] = useState<{ type: MovementType; productId?: string } | null>(null);
  const [counts, setCounts] = useState<Record<string, string>>({});

  const totals = useMemo(() => ({
    products: products.length,
    units: products.reduce((s, p) => s + p.stock, 0),
    low: products.filter((p) => p.stock > 0 && p.stock <= p.minStock).length,
    out: products.filter((p) => p.stock === 0).length,
    cost: products.reduce((s, p) => s + p.stock * p.cost, 0),
    sale: products.reduce((s, p) => s + p.stock * (p.promoPrice ?? p.price), 0),
  }), [products]);

  const rows = useMemo(() => products.filter((p) => {
    const t = q.toLowerCase();
    if (t && !(p.name.toLowerCase().includes(t) || p.sku.toLowerCase().includes(t))) return false;
    const st = p.stock === 0 ? 'out' : p.stock <= p.minStock ? 'low' : 'ok';
    if (statusF !== 'all' && st !== statusF) return false;
    return true;
  }).sort((a, b) => a.stock / Math.max(1, a.minStock) - b.stock / Math.max(1, b.minStock)), [products, q, statusF]);
  const pg = usePaged(rows, 12);

  const hist = useMemo(() => movements.filter((m) => originF === 'all' || m.origin === originF), [movements, originF]);
  const hpg = usePaged(hist, 15);
  const byOrigin = useMemo(() => (['online', 'pdv', 'manual', 'supplier'] as MovementOrigin[]).map((o) => ({ o, n: movements.filter((m) => m.origin === o).reduce((s, m) => s + Math.abs(m.qty), 0) })), [movements]);

  const applyCount = () => {
    const entries = Object.entries(counts).filter(([, v]) => v !== '');
    if (!entries.length) return toast.error('Informe ao menos uma contagem');
    let adj = 0;
    entries.forEach(([id, v]) => { const p = products.find((x) => x.id === id); if (!p) return; const diff = Number(v) - p.stock; if (diff !== 0) { moveStock(id, 'adjust', diff, 'manual', 'Inventário físico — ajuste de contagem'); adj++; } });
    log(`Concluiu inventário com ${adj} ajuste(s)`, 'stock');
    toast.success('Inventário aplicado', `${adj} produto(s) ajustado(s)`);
    setCounts({});
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Estoque" subtitle="Estoque compartilhado entre a loja virtual e a loja física (PDV)" actions={<>
        <Button variant="outline" size="sm" icon={<Download className="h-4 w-4" />} onClick={() => exportCSV('estoque', products.map((p) => ({ sku: p.sku, produto: p.name, estoque: p.stock, minimo: p.minStock, custo: p.cost, valor_total: p.stock * p.cost })))}>Exportar</Button>
        <Button variant="outline" size="sm" icon={<SlidersHorizontal className="h-4 w-4" />} onClick={() => setModal({ type: 'adjust' })}>Ajuste</Button>
        <Button variant="outline" size="sm" icon={<ArrowUpFromLine className="h-4 w-4" />} onClick={() => setModal({ type: 'out' })}>Saída</Button>
        <Button size="sm" icon={<ArrowDownToLine className="h-4 w-4" />} onClick={() => setModal({ type: 'in' })}>Entrada de mercadoria</Button>
      </>} />

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
        <StatCard label="Total de produtos" value={num(totals.products)} icon={<Layers className="h-4 w-4" />} />
        <StatCard label="Unidades disponíveis" value={num(totals.units)} icon={<Boxes className="h-4 w-4" />} />
        <StatCard label="Estoque baixo" value={totals.low} icon={<AlertTriangle className="h-4 w-4" />} hint="abaixo do mínimo" />
        <StatCard label="Esgotados" value={totals.out} icon={<PackageX className="h-4 w-4" />} />
        <StatCard tone="dark" label="Valor em estoque (custo)" value={brl(totals.cost)} icon={<DollarSign className="h-4 w-4" />} hint={`${brl(totals.sale)} a preço de venda`} />
      </div>

      <Card padded={false}>
        <div className="flex flex-wrap items-center justify-between gap-3 px-4 pt-2">
          <Tabs tabs={[{ id: 'position', label: 'Posição de estoque' }, { id: 'history', label: 'Histórico de movimentações', count: movements.length }, { id: 'count', label: 'Inventário' }]} value={tab} onChange={setTab} className="border-0" />
        </div>
        {tab === 'position' && (
          <>
            <div className="flex flex-wrap gap-3 border-t border-line p-4">
              <div className="min-w-[220px] flex-1"><Input leading={<Search className="h-4 w-4" />} placeholder="Buscar produto ou SKU" value={q} onChange={(e) => setQ(e.target.value)} className="h-10" /></div>
              <div className="w-44"><Select value={statusF} onChange={(e) => setStatusF(e.target.value as typeof statusF)} className="h-10 py-2"><option value="all">Todos os status</option><option value="ok">Normal</option><option value="low">Estoque baixo</option><option value="out">Esgotado</option></Select></div>
            </div>
            <div className="overflow-x-auto">
              <table className="table-x w-full">
                <thead className="bg-mist/50"><tr><th>Produto</th><th>SKU</th><th>Categoria</th><th className="text-center">Atual</th><th className="text-center">Mínimo</th><th className="text-right">Custo unit.</th><th className="text-right">Valor total</th><th>Status</th><th className="text-right">Ações</th></tr></thead>
                <tbody>
                  {pg.rows.map((p) => {
                    const st = p.stock === 0 ? ['Esgotado', 'red'] : p.stock <= p.minStock ? ['Baixo', 'amber'] : ['Normal', 'green'];
                    return (
                      <tr key={p.id}>
                        <td><span className="flex items-center gap-3"><img src={p.images[0]} className="h-10 w-9 rounded object-cover" alt="" /><span className="max-w-[220px] truncate font-medium">{p.name}</span></span></td>
                        <td className="font-mono text-xs text-graphite">{p.sku}</td>
                        <td>{categories.find((c) => c.id === p.categoryId)?.name}</td>
                        <td className="text-center"><span className="font-semibold">{p.stock}</span><Progress value={(p.stock / Math.max(1, p.minStock * 3)) * 100} tone={st[1] === 'red' ? 'red' : st[1] === 'amber' ? 'amber' : 'green'} className="mx-auto mt-1 w-16" /></td>
                        <td className="text-center text-graphite">{p.minStock}</td>
                        <td className="text-right">{brl(p.cost)}</td>
                        <td className="text-right font-medium">{brl(p.cost * p.stock)}</td>
                        <td><Badge tone={st[1] as 'red'} dot>{st[0]}</Badge></td>
                        <td className="text-right"><div className="flex justify-end gap-1"><Button size="xs" variant="outline" onClick={() => setModal({ type: 'in', productId: p.id })}>+ Entrada</Button><Button size="xs" variant="ghost" onClick={() => setModal({ type: 'adjust', productId: p.id })}>Ajustar</Button></div></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <Pagination page={pg.page} pages={pg.pages} onChange={pg.setPage} total={pg.total} label="produtos" />
          </>
        )}
        {tab === 'history' && (
          <>
            <div className="grid gap-3 border-t border-line p-4 sm:grid-cols-4">
              {byOrigin.map(({ o, n }) => (
                <button key={o} onClick={() => setOriginF(originF === o ? 'all' : o)} className={cn('rounded-xl border p-3 text-left transition', originF === o ? 'border-ink bg-mist' : 'border-line hover:border-neutral-400')}>
                  <Badge tone={ORIGIN[o].tone}>{ORIGIN[o].label}</Badge>
                  <p className="mt-2 text-lg font-semibold">{num(n)} <span className="text-xs font-normal text-graphite">unidades</span></p>
                </button>
              ))}
            </div>
            <div className="overflow-x-auto">
              <table className="table-x w-full">
                <thead className="bg-mist/50"><tr><th>Data</th><th>Produto</th><th>Tipo</th><th className="text-center">Qtd.</th><th>Origem</th><th>Observação</th><th>Responsável</th></tr></thead>
                <tbody>
                  {hpg.rows.map((m) => {
                    const p = products.find((x) => x.id === m.productId);
                    const sign = m.type === 'in' ? '+' : m.type === 'out' ? '−' : m.qty > 0 ? '+' : '';
                    return (
                      <tr key={m.id}>
                        <td className="text-graphite">{fdate(m.date, true)}</td>
                        <td className="max-w-[220px] truncate font-medium">{p?.name ?? 'Produto removido'}</td>
                        <td><Badge tone={m.type === 'in' ? 'green' : m.type === 'out' ? 'red' : 'blue'}>{m.type === 'in' ? 'Entrada' : m.type === 'out' ? 'Saída' : 'Ajuste'}</Badge></td>
                        <td className={cn('text-center font-semibold', m.type === 'in' || m.qty > 0 && m.type === 'adjust' ? 'text-emerald-700' : 'text-red-600')}>{sign}{Math.abs(m.qty)}</td>
                        <td><Badge tone={ORIGIN[m.origin].tone}>{ORIGIN[m.origin].label}</Badge></td>
                        <td className="max-w-[260px] truncate text-graphite">{m.note}</td>
                        <td>{m.user}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
            <Pagination page={hpg.page} pages={hpg.pages} onChange={hpg.setPage} total={hpg.total} label="movimentações" />
          </>
        )}
        {tab === 'count' && (
          <div className="border-t border-line p-4">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <p className="flex items-center gap-2 text-sm text-graphite"><ClipboardList className="h-4 w-4" /> Informe a quantidade contada fisicamente. As diferenças geram ajustes automáticos.</p>
              <div className="flex gap-2"><Button size="sm" variant="outline" onClick={() => setCounts({})}>Limpar</Button><Button size="sm" icon={<CheckCircle2 className="h-4 w-4" />} onClick={applyCount}>Aplicar inventário</Button></div>
            </div>
            <div className="overflow-x-auto rounded-xl border border-line">
              <table className="table-x w-full">
                <thead className="bg-mist/50"><tr><th>Produto</th><th>SKU</th><th className="text-center">Sistema</th><th className="text-center">Contagem</th><th className="text-center">Diferença</th></tr></thead>
                <tbody>
                  {products.slice(0, 20).map((p) => {
                    const v = counts[p.id]; const diff = v === undefined || v === '' ? null : Number(v) - p.stock;
                    return (
                      <tr key={p.id}>
                        <td className="max-w-[260px] truncate">{p.name}</td>
                        <td className="font-mono text-xs text-graphite">{p.sku}</td>
                        <td className="text-center">{p.stock}</td>
                        <td className="text-center"><input type="number" min={0} value={v ?? ''} onChange={(e) => setCounts({ ...counts, [p.id]: e.target.value })} className="input mx-auto h-8 w-20 py-1 text-center" /></td>
                        <td className={cn('text-center font-semibold', diff === null ? 'text-neutral-300' : diff === 0 ? 'text-emerald-700' : diff > 0 ? 'text-sky-700' : 'text-red-600')}>{diff === null ? '—' : diff > 0 ? `+${diff}` : diff}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </Card>

      <Card title={<span className="flex items-center gap-2"><History className="h-4 w-4" /> Como funciona o estoque compartilhado</span>}>
        <div className="grid gap-4 text-sm sm:grid-cols-4">
          {[['Estoque inicial', '10 un.', 'neutral'], ['Venda online', '− 2 un.', 'blue'], ['Venda presencial (PDV)', '− 3 un.', 'gold'], ['Estoque restante', '5 un.', 'green']].map(([l, v, t]) => (
            <div key={l} className="rounded-xl border border-line p-4"><Badge tone={t as 'blue'}>{l}</Badge><p className="mt-2 text-2xl font-semibold">{v}</p></div>
          ))}
        </div>
        <DemoNotice className="mt-4">Cada venda (online ou PDV), cancelamento, entrada de fornecedor e ajuste manual gera uma movimentação rastreável com origem identificada.</DemoNotice>
      </Card>

      {modal && <MovementModal type={modal.type} productId={modal.productId} onClose={() => setModal(null)} onSave={(pid, qty, origin, note) => { moveStock(pid, modal.type, qty, origin, note); const p = products.find((x) => x.id === pid); log(`${modal.type === 'in' ? 'Entrada' : modal.type === 'out' ? 'Saída' : 'Ajuste'} de ${Math.abs(qty)} un. — ${p?.name}`, 'stock'); toast.success('Movimentação registrada', `${p?.name}`); setModal(null); }} />}
    </div>
  );
}

function MovementModal({ type, productId, onClose, onSave }: { type: MovementType; productId?: string; onClose: () => void; onSave: (pid: string, qty: number, origin: MovementOrigin, note: string) => void }) {
  const products = useStore((s) => s.products);
  const suppliers = useStore((s) => s.suppliers);
  const [pid, setPid] = useState(productId ?? products[0]?.id);
  const [qty, setQty] = useState(type === 'adjust' ? 0 : 1);
  const [note, setNote] = useState('');
  const [doc, setDoc] = useState('');
  const [supplier, setSupplier] = useState(suppliers[0]?.id);
  const [reason, setReason] = useState('Avaria');
  const p = products.find((x) => x.id === pid);
  const after = p ? Math.max(0, p.stock + (type === 'in' ? qty : type === 'out' ? -qty : qty)) : 0;
  const title = { in: 'Entrada de mercadoria', out: 'Saída de estoque', adjust: 'Ajuste de estoque' }[type];
  return (
    <Modal open onClose={onClose} title={title} subtitle="Movimentação demonstrativa — atualiza o estoque compartilhado" footer={<><Button variant="outline" size="sm" onClick={onClose}>Cancelar</Button><Button size="sm" onClick={() => {
      if (!pid) return; if (type !== 'adjust' && qty <= 0) return toast.error('Quantidade deve ser maior que zero'); if (type === 'adjust' && qty === 0) return toast.error('Informe a diferença do ajuste');
      const n = type === 'in' ? `NF-e ${doc || 's/n'} — ${suppliers.find((s) => s.id === supplier)?.name}${note ? ` · ${note}` : ''}` : `${reason}${note ? ` · ${note}` : ''}`;
      onSave(pid, qty, type === 'in' ? 'supplier' : 'manual', n);
    }}>Registrar</Button></>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Produto" className="sm:col-span-2"><Select value={pid} onChange={(e) => setPid(e.target.value)}>{products.map((x) => <option key={x.id} value={x.id}>{x.name} · {x.sku} ({x.stock} un.)</option>)}</Select></Field>
        <Field label={type === 'adjust' ? 'Diferença (+/−)' : 'Quantidade'} hint={type === 'adjust' ? 'Use valores negativos para reduzir' : undefined}><Input type="number" value={qty} onChange={(e) => setQty(Number(e.target.value))} /></Field>
        {type === 'in' ? (
          <>
            <Field label="Nº da nota fiscal"><Input value={doc} onChange={(e) => setDoc(e.target.value)} placeholder="Ex.: 48211" /></Field>
            <Field label="Fornecedor" className="sm:col-span-2"><Select value={supplier} onChange={(e) => setSupplier(e.target.value)}>{suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</Select></Field>
          </>
        ) : (
          <Field label="Motivo"><Select value={reason} onChange={(e) => setReason(e.target.value)}>{(type === 'out' ? ['Avaria', 'Uso interno', 'Brinde / marketing', 'Devolução ao fornecedor', 'Transferência'] : ['Divergência de contagem', 'Avaria', 'Perda / furto', 'Correção de cadastro']).map((r) => <option key={r}>{r}</option>)}</Select></Field>
        )}
        <Field label="Observações" className="sm:col-span-2"><Textarea rows={2} value={note} onChange={(e) => setNote(e.target.value)} /></Field>
      </div>
      {p && (
        <div className="mt-5 grid grid-cols-3 gap-3 rounded-xl bg-mist p-4 text-center text-sm">
          <div><p className="text-xs text-graphite">Estoque atual</p><p className="text-xl font-semibold">{p.stock}</p></div>
          <div><p className="text-xs text-graphite">Movimentação</p><p className={cn('text-xl font-semibold', type === 'out' || qty < 0 ? 'text-red-600' : 'text-emerald-700')}>{type === 'out' ? `−${qty}` : qty > 0 ? `+${qty}` : qty}</p></div>
          <div><p className="text-xs text-graphite">Após registro</p><p className="text-xl font-semibold">{after}</p></div>
        </div>
      )}
    </Modal>
  );
}
