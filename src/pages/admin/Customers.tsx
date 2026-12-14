import { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Search, Download, UserPlus, ArrowLeft, Mail, Phone, MapPin, Calendar, ShoppingBag, Wallet, Receipt, Crown, Tag } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { Avatar, Badge, Button, Card, Empty, Field, Input, Modal, Pagination, Select, StatCard, usePaged } from '@/components/ui';
import { PageHeader, BarSeries } from '@/components/admin/Charts';
import { brl, exportCSV, fdate, maskCpf, maskPhone, uid, MONTHS } from '@/lib/utils';
import { ORDER_STATUS, PAYMENT } from '@/lib/labels';
import { toast } from '@/store/toast';
import type { Customer } from '@/types';

export function useCustomerStats() {
  const orders = useStore((s) => s.orders);
  return useMemo(() => {
    const m = new Map<string, { count: number; spent: number; last?: string }>();
    orders.forEach((o) => {
      if (!o.customerId || o.status === 'cancelled') return;
      const s = m.get(o.customerId) ?? { count: 0, spent: 0 };
      s.count++; s.spent += o.total;
      if (!s.last || o.date > s.last) s.last = o.date;
      m.set(o.customerId, s);
    });
    return m;
  }, [orders]);
}

export default function Customers() {
  const customers = useStore((s) => s.customers);
  const upsert = useStore((s) => s.upsertCustomer);
  const stats = useCustomerStats();
  const nav = useNavigate();
  const [q, setQ] = useState('');
  const [seg, setSeg] = useState<'all' | 'vip' | 'recurrent' | 'new' | 'inactive'>('all');
  const [sort, setSort] = useState<'spent' | 'recent' | 'name'>('spent');
  const [newOpen, setNewOpen] = useState(false);

  const list = useMemo(() => {
    const t = q.toLowerCase();
    return customers.filter((c) => {
      const s = stats.get(c.id);
      if (t && !(c.name.toLowerCase().includes(t) || c.email.includes(t) || c.cpf.includes(t) || c.phone.includes(t))) return false;
      if (seg === 'vip' && !c.tags.includes('VIP') && (s?.spent ?? 0) < 8000) return false;
      if (seg === 'recurrent' && (s?.count ?? 0) < 3) return false;
      if (seg === 'new' && +new Date() - +new Date(c.createdAt) > 60 * 864e5) return false;
      if (seg === 'inactive' && s?.last && +new Date() - +new Date(s.last) < 90 * 864e5) return false;
      return true;
    }).sort((a, b) => sort === 'name' ? a.name.localeCompare(b.name) : sort === 'recent' ? +new Date(b.createdAt) - +new Date(a.createdAt) : (stats.get(b.id)?.spent ?? 0) - (stats.get(a.id)?.spent ?? 0));
  }, [customers, stats, q, seg, sort]);
  const pg = usePaged(list, 12);
  const totalSpent = Array.from(stats.values()).reduce((s, x) => s + x.spent, 0);
  const buyers = Array.from(stats.values()).filter((x) => x.count > 0).length;

  return (
    <div className="space-y-6">
      <PageHeader title="Clientes" subtitle="Base de clientes da loja virtual e da loja física" actions={<>
        <Button variant="outline" size="sm" icon={<Download className="h-4 w-4" />} onClick={() => { exportCSV('clientes', list.map((c) => ({ nome: c.name, email: c.email, telefone: c.phone, cpf: c.cpf, cadastro: fdate(c.createdAt), compras: stats.get(c.id)?.count ?? 0, valor_gasto: (stats.get(c.id)?.spent ?? 0).toFixed(2), ultimo_pedido: stats.get(c.id)?.last ? fdate(stats.get(c.id)!.last!) : '' }))); toast.success('Exportação concluída'); }}>Exportar</Button>
        <Button size="sm" icon={<UserPlus className="h-4 w-4" />} onClick={() => setNewOpen(true)}>Novo cliente</Button>
      </>} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Clientes cadastrados" value={customers.length} />
        <StatCard label="Clientes compradores" value={buyers} hint={`${((buyers / customers.length) * 100).toFixed(0)}% da base`} />
        <StatCard label="LTV médio" value={brl(buyers ? totalSpent / buyers : 0)} hint="valor gasto por cliente" />
        <StatCard tone="gold" label="Clientes VIP" value={customers.filter((c) => c.tags.includes('VIP')).length} icon={<Crown className="h-4 w-4" />} />
      </div>
      <Card padded={false}>
        <div className="grid gap-3 p-4 sm:grid-cols-[1fr_200px_200px]">
          <Input leading={<Search className="h-4 w-4" />} placeholder="Buscar por nome, e-mail, CPF ou telefone" value={q} onChange={(e) => setQ(e.target.value)} className="h-10" />
          <Select value={seg} onChange={(e) => setSeg(e.target.value as typeof seg)} className="h-10 py-2"><option value="all">Todos os segmentos</option><option value="vip">VIP / alto valor</option><option value="recurrent">Recorrentes (3+ compras)</option><option value="new">Novos (60 dias)</option><option value="inactive">Inativos (90+ dias)</option></Select>
          <Select value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} className="h-10 py-2"><option value="spent">Maior valor gasto</option><option value="recent">Cadastro mais recente</option><option value="name">Nome (A-Z)</option></Select>
        </div>
        <div className="overflow-x-auto">
          <table className="table-x w-full">
            <thead className="bg-mist/50"><tr><th>Cliente</th><th>E-mail</th><th>Telefone</th><th>Cadastro</th><th className="text-center">Compras</th><th className="text-right">Valor gasto</th><th>Último pedido</th></tr></thead>
            <tbody>
              {pg.rows.map((c) => { const s = stats.get(c.id); return (
                <tr key={c.id} className="cursor-pointer" onClick={() => nav(`/admin/clientes/${c.id}`)}>
                  <td><span className="flex items-center gap-3"><Avatar name={c.name} size={32} /><span><span className="block font-medium">{c.name}</span>{c.tags.map((t) => <Badge key={t} tone={t === 'VIP' ? 'gold' : 'neutral'} className="mr-1">{t}</Badge>)}</span></span></td>
                  <td className="text-graphite">{c.email}</td>
                  <td className="text-graphite">{c.phone}</td>
                  <td className="text-graphite">{fdate(c.createdAt)}</td>
                  <td className="text-center">{s?.count ?? 0}</td>
                  <td className="text-right font-semibold">{brl(s?.spent ?? 0)}</td>
                  <td className="text-graphite">{s?.last ? fdate(s.last) : '—'}</td>
                </tr>
              ); })}
            </tbody>
          </table>
          {!list.length && <Empty title="Nenhum cliente encontrado" />}
        </div>
        <Pagination page={pg.page} pages={pg.pages} onChange={pg.setPage} total={pg.total} label="clientes" />
      </Card>
      {newOpen && <CustomerModal onClose={() => setNewOpen(false)} onSave={(c) => { upsert(c); toast.success('Cliente cadastrado', c.name); setNewOpen(false); }} />}
    </div>
  );
}

export function CustomerModal({ onClose, onSave }: { onClose: () => void; onSave: (c: Customer) => void }) {
  const [d, setD] = useState({ name: '', email: '', phone: '', cpf: '', city: '', state: '' });
  return (
    <Modal open onClose={onClose} title="Novo cliente" footer={<><Button variant="outline" size="sm" onClick={onClose}>Cancelar</Button><Button size="sm" onClick={() => {
      if (!d.name.trim() || d.cpf.replace(/\D/g, '').length !== 11) return toast.error('Informe nome e CPF válido');
      onSave({ id: uid('c-'), name: d.name, email: d.email || `${d.name.split(' ')[0].toLowerCase()}@email.demo`, phone: d.phone, cpf: d.cpf, createdAt: new Date().toISOString(), addresses: d.city ? [{ id: uid('a-'), label: 'Casa', recipient: d.name, zip: '', street: '', number: '', district: '', city: d.city, state: d.state, main: true }] : [], tags: ['Novo'] });
    }}>Cadastrar</Button></>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nome completo" required className="sm:col-span-2"><Input value={d.name} onChange={(e) => setD({ ...d, name: e.target.value })} /></Field>
        <Field label="CPF" required><Input value={d.cpf} onChange={(e) => setD({ ...d, cpf: maskCpf(e.target.value) })} placeholder="000.000.000-00" /></Field>
        <Field label="Celular"><Input value={d.phone} onChange={(e) => setD({ ...d, phone: maskPhone(e.target.value) })} /></Field>
        <Field label="E-mail" className="sm:col-span-2"><Input value={d.email} onChange={(e) => setD({ ...d, email: e.target.value })} /></Field>
        <Field label="Cidade"><Input value={d.city} onChange={(e) => setD({ ...d, city: e.target.value })} /></Field>
        <Field label="UF"><Input maxLength={2} value={d.state} onChange={(e) => setD({ ...d, state: e.target.value.toUpperCase() })} /></Field>
      </div>
    </Modal>
  );
}

export function CustomerDetail() {
  const { id } = useParams();
  const customer = useStore((s) => s.customers.find((c) => c.id === id));
  const allOrders = useStore((s) => s.orders);
  const upsert = useStore((s) => s.upsertCustomer);
  const orders = useMemo(() => allOrders.filter((o) => o.customerId === id), [allOrders, id]);
  const [tag, setTag] = useState('');
  if (!customer) return <Empty title="Cliente não encontrado" action={<Link to="/admin/clientes"><Button>Voltar</Button></Link>} />;
  const valid = orders.filter((o) => o.status !== 'cancelled');
  const spent = valid.reduce((s, o) => s + o.total, 0);
  const monthly = MONTHS.map((m, i) => ({ label: m, valor: Math.round(valid.filter((o) => new Date(o.date).getMonth() === i && +new Date() - +new Date(o.date) < 365 * 864e5).reduce((s, o) => s + o.total, 0)) }));
  const online = valid.filter((o) => o.channel === 'online').length;

  return (
    <div className="space-y-6">
      <Link to="/admin/clientes" className="inline-flex items-center gap-1.5 text-sm text-graphite hover:text-ink"><ArrowLeft className="h-4 w-4" /> Clientes</Link>
      <div className="flex flex-wrap items-center gap-4">
        <Avatar name={customer.name} size={64} />
        <div className="flex-1">
          <h1 className="text-2xl font-semibold">{customer.name}</h1>
          <div className="mt-1 flex flex-wrap gap-1.5">{customer.tags.map((t) => <Badge key={t} tone={t === 'VIP' ? 'gold' : 'neutral'}>{t}</Badge>)}<span className="text-xs text-graphite">Cliente desde {fdate(customer.createdAt)}</span></div>
        </div>
        <div className="flex gap-2">
          <Input value={tag} onChange={(e) => setTag(e.target.value)} placeholder="Nova tag" className="h-9 w-32" />
          <Button size="sm" variant="outline" icon={<Tag className="h-4 w-4" />} onClick={() => { if (!tag) return; upsert({ ...customer, tags: Array.from(new Set([...customer.tags, tag])) }); setTag(''); toast.success('Tag adicionada'); }}>Adicionar</Button>
          <Button size="sm" variant="gold" icon={<Crown className="h-4 w-4" />} onClick={() => { upsert({ ...customer, tags: customer.tags.includes('VIP') ? customer.tags.filter((t) => t !== 'VIP') : [...customer.tags, 'VIP'] }); toast.success('Segmento atualizado'); }}>{customer.tags.includes('VIP') ? 'Remover VIP' : 'Tornar VIP'}</Button>
        </div>
      </div>
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Total de compras" value={valid.length} icon={<ShoppingBag className="h-4 w-4" />} />
        <StatCard label="Valor gasto" value={brl(spent)} icon={<Wallet className="h-4 w-4" />} />
        <StatCard label="Ticket médio" value={brl(valid.length ? spent / valid.length : 0)} icon={<Receipt className="h-4 w-4" />} />
        <StatCard label="Canal preferido" value={online >= valid.length - online ? 'Online' : 'Loja física'} hint={`${online} online · ${valid.length - online} PDV`} />
      </div>
      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <Card title="Compras nos últimos 12 meses"><BarSeries data={monthly} series={[{ key: 'valor', name: 'Valor', color: '#0e0e10' }]} height={220} /></Card>
          <Card title="Histórico de compras" padded={false}>
            <table className="table-x w-full">
              <thead className="bg-mist/50"><tr><th>Pedido</th><th>Data</th><th>Canal</th><th>Itens</th><th>Pagamento</th><th>Status</th><th className="text-right">Valor</th></tr></thead>
              <tbody>
                {orders.map((o) => (
                  <tr key={o.id}>
                    <td><Link to={`/admin/pedidos/${o.id}`} className="font-medium hover:underline">{o.number}</Link></td>
                    <td className="text-graphite">{fdate(o.date)}</td>
                    <td>{o.channel === 'pdv' ? 'Loja física' : 'Online'}</td>
                    <td><div className="flex -space-x-2">{o.items.map((i, k) => <img key={k} src={i.image} title={i.name} className="h-8 w-8 rounded-full border-2 border-white object-cover" alt="" />)}</div></td>
                    <td>{PAYMENT[o.payments[0].method]}</td>
                    <td><Badge tone={ORDER_STATUS[o.status].tone}>{ORDER_STATUS[o.status].label}</Badge></td>
                    <td className="text-right font-semibold">{brl(o.total)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!orders.length && <Empty title="Nenhuma compra registrada" />}
          </Card>
        </div>
        <div className="space-y-6">
          <Card title="Informações">
            <ul className="space-y-3 text-sm">
              <li className="flex gap-3"><Mail className="h-4 w-4 text-graphite" />{customer.email}</li>
              <li className="flex gap-3"><Phone className="h-4 w-4 text-graphite" />{customer.phone}</li>
              <li className="flex gap-3"><Receipt className="h-4 w-4 text-graphite" />CPF {customer.cpf}</li>
              {customer.birth && <li className="flex gap-3"><Calendar className="h-4 w-4 text-graphite" />Nascimento: {fdate(customer.birth + 'T12:00:00')}</li>}
            </ul>
          </Card>
          <Card title="Endereços">
            <div className="space-y-3">
              {customer.addresses.map((a) => (
                <div key={a.id} className="rounded-xl border border-line p-3 text-sm">
                  <p className="flex items-center gap-2 font-medium"><MapPin className="h-4 w-4" />{a.label} {a.main && <Badge tone="dark">Principal</Badge>}</p>
                  <p className="mt-1 text-graphite">{a.street}, {a.number} {a.complement} — {a.district}<br />{a.city}/{a.state} · {a.zip}</p>
                </div>
              ))}
              {!customer.addresses.length && <p className="text-sm text-graphite">Nenhum endereço cadastrado.</p>}
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
