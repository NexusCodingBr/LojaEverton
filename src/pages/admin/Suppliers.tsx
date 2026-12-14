import { useState } from 'react';
import { Plus, Pencil, Trash2, Search, Mail, Phone, Truck, Star, ShoppingCart } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { Badge, Button, Card, ConfirmDialog, DemoNotice, Field, Input, Modal, Select, StatCard, Switch } from '@/components/ui';
import { PageHeader } from '@/components/admin/Charts';
import { brl, maskPhone, num, uid } from '@/lib/utils';
import { toast } from '@/store/toast';
import type { Supplier } from '@/types';

const CATS = ['Vestuário', 'Calçados', 'Relógios', 'Perfumaria', 'Bolsas e couro', 'Acessórios', 'Embalagens', 'Serviços'];

export default function Suppliers() {
  const suppliers = useStore((s) => s.suppliers);
  const products = useStore((s) => s.products);
  const finance = useStore((s) => s.finance);
  const upsert = useStore((s) => s.upsertSupplier);
  const del = useStore((s) => s.deleteSupplier);
  const moveStock = useStore((s) => s.moveStock);
  const [q, setQ] = useState('');
  const [edit, setEdit] = useState<Supplier | null>(null);
  const [confirm, setConfirm] = useState<Supplier | null>(null);
  const [po, setPo] = useState<Supplier | null>(null);
  const list = suppliers.filter((s) => `${s.name} ${s.contact} ${s.category} ${s.city}`.toLowerCase().includes(q.toLowerCase()));
  const spent = finance.filter((f) => f.type === 'expense' && f.category === 'Fornecedores').reduce((s, f) => s + f.amount, 0);

  return (
    <div className="space-y-6">
      <PageHeader title="Fornecedores" subtitle="Parceiros de compra, prazos e pedidos de reposição" actions={<Button size="sm" icon={<Plus className="h-4 w-4" />} onClick={() => setEdit({ id: '', name: '', contact: '', email: '', phone: '', cnpj: '', category: CATS[0], city: '', leadTime: 10, rating: 4, active: true })}>Novo fornecedor</Button>} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Fornecedores ativos" value={suppliers.filter((s) => s.active).length} icon={<Truck className="h-4 w-4" />} />
        <StatCard label="Prazo médio" value={`${Math.round(suppliers.reduce((s, x) => s + x.leadTime, 0) / Math.max(1, suppliers.length))} dias`} />
        <StatCard label="Avaliação média" value={(suppliers.reduce((s, x) => s + x.rating, 0) / Math.max(1, suppliers.length)).toFixed(1)} />
        <StatCard tone="dark" label="Compras (12 meses)" value={brl(spent)} />
      </div>
      <div className="w-72"><Input leading={<Search className="h-4 w-4" />} placeholder="Buscar fornecedor" value={q} onChange={(e) => setQ(e.target.value)} /></div>
      <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
        {list.map((s) => { const prods = products.filter((p) => p.supplierId === s.id); return (
          <Card key={s.id}>
            <div className="flex items-start justify-between gap-2">
              <div><p className="font-semibold">{s.name}</p><p className="text-xs text-graphite">{s.cnpj} · {s.city}</p></div>
              <Badge tone={s.active ? 'green' : 'neutral'}>{s.active ? 'Ativo' : 'Inativo'}</Badge>
            </div>
            <div className="mt-3 flex flex-wrap gap-2"><Badge tone="gold">{s.category}</Badge><Badge>{s.leadTime} dias</Badge><Badge><Star className="mr-1 h-3 w-3 fill-gold text-gold" />{s.rating.toFixed(1)}</Badge></div>
            <div className="mt-3 space-y-1 text-sm text-graphite"><p>{s.contact}</p><p className="flex items-center gap-2"><Mail className="h-3.5 w-3.5" />{s.email}</p><p className="flex items-center gap-2"><Phone className="h-3.5 w-3.5" />{s.phone}</p></div>
            <p className="mt-3 text-xs text-graphite">{num(prods.length)} produto(s) vinculados · {num(prods.reduce((a, p) => a + p.stock, 0))} un. em estoque</p>
            <div className="mt-4 flex gap-2 border-t border-line pt-3">
              <Button size="sm" variant="outline" icon={<ShoppingCart className="h-3.5 w-3.5" />} onClick={() => prods.length ? setPo(s) : toast.info('Nenhum produto vinculado a este fornecedor')}>Pedido de compra</Button>
              <button className="rounded-lg p-2 hover:bg-mist" onClick={() => setEdit(s)}><Pencil className="h-4 w-4" /></button>
              <button className="rounded-lg p-2 text-red-600 hover:bg-red-50" onClick={() => setConfirm(s)}><Trash2 className="h-4 w-4" /></button>
            </div>
          </Card>
        ); })}
      </div>
      <DemoNotice />
      {edit && <SupplierModal value={edit} onClose={() => setEdit(null)} onSave={(s) => { upsert({ ...s, id: s.id || uid('sup-') }); toast.success('Fornecedor salvo'); setEdit(null); }} />}
      {po && <PurchaseModal s={po} onClose={() => setPo(null)} onConfirm={(items) => { items.forEach((i) => moveStock(i.id, 'in', i.qty, 'supplier', `Pedido de compra · ${po.name}`)); toast.success('Mercadoria recebida', `${items.reduce((a, i) => a + i.qty, 0)} unidades lançadas no estoque`); setPo(null); }} />}
      <ConfirmDialog open={!!confirm} onClose={() => setConfirm(null)} title="Excluir fornecedor?" description={confirm?.name} onConfirm={() => { if (confirm) del(confirm.id); toast.success('Fornecedor excluído'); setConfirm(null); }} />
    </div>
  );
}

function SupplierModal({ value, onClose, onSave }: { value: Supplier; onClose: () => void; onSave: (s: Supplier) => void }) {
  const [s, setS] = useState(value);
  const set = <K extends keyof Supplier>(k: K, v: Supplier[K]) => setS((p) => ({ ...p, [k]: v }));
  return (
    <Modal open onClose={onClose} title={value.id ? 'Editar fornecedor' : 'Novo fornecedor'} footer={<><Button variant="outline" size="sm" onClick={onClose}>Cancelar</Button><Button size="sm" onClick={() => s.name.trim() ? onSave(s) : toast.error('Informe a razão social')}>Salvar</Button></>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Razão social" required className="sm:col-span-2"><Input value={s.name} onChange={(e) => set('name', e.target.value)} /></Field>
        <Field label="CNPJ"><Input value={s.cnpj} onChange={(e) => set('cnpj', e.target.value)} placeholder="00.000.000/0000-00" /></Field>
        <Field label="Categoria"><Select value={s.category} onChange={(e) => set('category', e.target.value)}>{CATS.map((c) => <option key={c}>{c}</option>)}</Select></Field>
        <Field label="Contato"><Input value={s.contact} onChange={(e) => set('contact', e.target.value)} /></Field>
        <Field label="Cidade"><Input value={s.city} onChange={(e) => set('city', e.target.value)} /></Field>
        <Field label="E-mail"><Input value={s.email} onChange={(e) => set('email', e.target.value)} /></Field>
        <Field label="Telefone"><Input value={s.phone} onChange={(e) => set('phone', maskPhone(e.target.value))} /></Field>
        <Field label="Prazo de entrega (dias)"><Input type="number" value={s.leadTime} onChange={(e) => set('leadTime', Number(e.target.value))} /></Field>
        <Field label="Avaliação (1–5)"><Input type="number" min={1} max={5} step={0.1} value={s.rating} onChange={(e) => set('rating', Number(e.target.value))} /></Field>
        <div className="sm:col-span-2"><Switch checked={s.active} onChange={(v) => set('active', v)} label="Fornecedor ativo" /></div>
      </div>
    </Modal>
  );
}

function PurchaseModal({ s, onClose, onConfirm }: { s: Supplier; onClose: () => void; onConfirm: (items: { id: string; qty: number }[]) => void }) {
  const products = useStore((st) => st.products);
  const prods = products.filter((p) => p.supplierId === s.id);
  const [qty, setQty] = useState<Record<string, number>>(() => Object.fromEntries(prods.map((p) => [p.id, p.stock <= p.minStock ? p.minStock * 2 : 0])));
  const items = Object.entries(qty).filter(([, q]) => q > 0).map(([id, q]) => ({ id, qty: q }));
  const total = items.reduce((a, i) => a + i.qty * (prods.find((p) => p.id === i.id)?.cost ?? 0), 0);
  return (
    <Modal open size="lg" onClose={onClose} title={`Pedido de compra · ${s.name}`} subtitle="Sugestão baseada no estoque mínimo" footer={<><span className="mr-auto text-sm">Total: <b>{brl(total)}</b></span><Button variant="outline" size="sm" onClick={onClose}>Cancelar</Button><Button size="sm" onClick={() => items.length ? onConfirm(items) : toast.error('Informe ao menos uma quantidade')}>Registrar recebimento</Button></>}>
      <table className="table-x w-full">
        <thead><tr><th>Produto</th><th>Estoque</th><th>Mínimo</th><th>Custo</th><th className="w-24">Qtd.</th></tr></thead>
        <tbody>{prods.map((p) => (
          <tr key={p.id}><td className="font-medium">{p.name}</td><td className={p.stock <= p.minStock ? 'font-semibold text-red-600' : ''}>{p.stock}</td><td>{p.minStock}</td><td>{brl(p.cost)}</td><td><Input type="number" min={0} value={qty[p.id] ?? 0} onChange={(e) => setQty({ ...qty, [p.id]: Math.max(0, Number(e.target.value)) })} className="h-8" /></td></tr>
        ))}</tbody>
      </table>
    </Modal>
  );
}
