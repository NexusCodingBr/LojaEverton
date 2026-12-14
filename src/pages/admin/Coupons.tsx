import { useState } from 'react';
import { Plus, Pencil, Trash2, Copy, Ticket, Percent, Truck, Sparkles, DollarSign } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { Badge, Button, Card, ConfirmDialog, DemoNotice, Field, Input, Modal, Select, StatCard, Tabs, Textarea, Progress } from '@/components/ui';
import { PageHeader } from '@/components/admin/Charts';
import { brl, fdate, num, uid } from '@/lib/utils';
import { toast } from '@/store/toast';
import type { Coupon, CouponType } from '@/types';

export const COUPON_TYPE: Record<CouponType, { label: string; icon: typeof Percent }> = {
  percent: { label: 'Porcentagem', icon: Percent }, fixed: { label: 'Valor fixo', icon: DollarSign }, freeship: { label: 'Frete grátis', icon: Truck }, first: { label: 'Primeira compra', icon: Sparkles },
};
const STATUS = { active: { label: 'Ativo', tone: 'green' }, inactive: { label: 'Inativo', tone: 'neutral' }, expired: { label: 'Expirado', tone: 'red' } } as const;
const describe = (c: Coupon) => c.type === 'freeship' ? 'Frete grátis' : c.type === 'fixed' ? `${brl(c.value)} off` : `${c.value}% off`;

export default function Coupons() {
  const coupons = useStore((s) => s.coupons);
  const orders = useStore((s) => s.orders);
  const upsert = useStore((s) => s.upsertCoupon);
  const del = useStore((s) => s.deleteCoupon);
  const [tab, setTab] = useState<'all' | Coupon['status']>('all');
  const [edit, setEdit] = useState<Coupon | null>(null);
  const [confirm, setConfirm] = useState<Coupon | null>(null);
  const list = tab === 'all' ? coupons : coupons.filter((c) => c.status === tab);
  const withCoupon = orders.filter((o) => o.coupon && o.status !== 'cancelled');

  return (
    <div className="space-y-6">
      <PageHeader title="Cupons" subtitle="Descontos promocionais da loja virtual e do PDV" actions={<Button size="sm" icon={<Plus className="h-4 w-4" />} onClick={() => setEdit({ id: '', code: '', type: 'percent', value: 10, minValue: 0, uses: 0, maxUses: 100, validUntil: new Date(Date.now() + 30 * 864e5).toISOString(), status: 'active', description: '' })}>Novo cupom</Button>} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Cupons ativos" value={coupons.filter((c) => c.status === 'active').length} icon={<Ticket className="h-4 w-4" />} />
        <StatCard label="Utilizações totais" value={num(coupons.reduce((s, c) => s + c.uses, 0))} />
        <StatCard label="Desconto concedido" value={brl(withCoupon.reduce((s, o) => s + o.discount, 0))} />
        <StatCard tone="dark" label="Receita com cupom" value={brl(withCoupon.reduce((s, o) => s + o.total, 0))} />
      </div>
      <Tabs variant="pill" value={tab} onChange={setTab} tabs={[{ id: 'all', label: 'Todos', count: coupons.length }, ...(['active', 'inactive', 'expired'] as const).map((s) => ({ id: s, label: STATUS[s].label, count: coupons.filter((c) => c.status === s).length }))]} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {list.map((c) => { const T = COUPON_TYPE[c.type]; return (
          <Card key={c.id} className="relative overflow-hidden">
            <div className="absolute -right-6 -top-6 h-24 w-24 rounded-full bg-gold/10" />
            <div className="flex items-start justify-between">
              <div>
                <button onClick={() => { navigator.clipboard?.writeText(c.code); toast.info('Código copiado', c.code); }} className="group flex items-center gap-2 rounded-lg border border-dashed border-ink/30 px-3 py-1.5 font-mono text-lg font-semibold tracking-wider">{c.code}<Copy className="h-3.5 w-3.5 opacity-40 group-hover:opacity-100" /></button>
                <p className="mt-2 font-display text-2xl">{describe(c)}</p>
              </div>
              <Badge tone={STATUS[c.status].tone}>{STATUS[c.status].label}</Badge>
            </div>
            <p className="mt-2 min-h-[2.5rem] text-sm text-graphite">{c.description}</p>
            <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-graphite"><span className="flex items-center gap-1"><T.icon className="h-3.5 w-3.5" />{T.label}</span>{c.minValue > 0 && <span>Mín. {brl(c.minValue)}</span>}<span>Até {fdate(c.validUntil)}</span></div>
            <div className="mt-4"><div className="mb-1 flex justify-between text-xs"><span>{c.uses} usos</span><span className="text-graphite">{c.maxUses ? `limite ${c.maxUses}` : 'ilimitado'}</span></div><Progress value={c.maxUses ? (c.uses / c.maxUses) * 100 : 20} tone="gold" /></div>
            <div className="mt-4 flex gap-2 border-t border-line pt-3">
              <Button size="sm" variant="outline" icon={<Pencil className="h-3.5 w-3.5" />} onClick={() => setEdit(c)}>Editar</Button>
              <Button size="sm" variant="ghost" onClick={() => { upsert({ ...c, status: c.status === 'active' ? 'inactive' : 'active' }); toast.info(c.status === 'active' ? 'Cupom desativado' : 'Cupom ativado'); }}>{c.status === 'active' ? 'Desativar' : 'Ativar'}</Button>
              <button className="ml-auto rounded-lg p-2 text-red-600 hover:bg-red-50" onClick={() => setConfirm(c)}><Trash2 className="h-4 w-4" /></button>
            </div>
          </Card>
        ); })}
      </div>
      <DemoNotice />
      {edit && <CouponModal value={edit} onClose={() => setEdit(null)} onSave={(c) => { if (coupons.some((x) => x.code === c.code && x.id !== c.id)) return toast.error('Código já existe'); upsert({ ...c, id: c.id || uid('cup-') }); toast.success('Cupom salvo', c.code); setEdit(null); }} />}
      <ConfirmDialog open={!!confirm} onClose={() => setConfirm(null)} title="Excluir cupom?" description={`O cupom ${confirm?.code} deixará de funcionar.`} confirmLabel="Excluir" onConfirm={() => { if (confirm) del(confirm.id); toast.success('Cupom excluído'); setConfirm(null); }} />
    </div>
  );
}

function CouponModal({ value, onClose, onSave }: { value: Coupon; onClose: () => void; onSave: (c: Coupon) => void }) {
  const [c, setC] = useState(value);
  const set = <K extends keyof Coupon>(k: K, v: Coupon[K]) => setC((p) => ({ ...p, [k]: v }));
  return (
    <Modal open onClose={onClose} title={value.id ? 'Editar cupom' : 'Novo cupom'} footer={<><Button variant="outline" size="sm" onClick={onClose}>Cancelar</Button><Button size="sm" onClick={() => { if (!/^[A-Z0-9]{3,20}$/.test(c.code)) return toast.error('Código inválido', 'Use 3–20 letras maiúsculas/números'); if (c.type !== 'freeship' && c.value <= 0) return toast.error('Informe o valor do desconto'); onSave(c); }}>Salvar</Button></>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Código" required><Input value={c.code} onChange={(e) => set('code', e.target.value.toUpperCase().replace(/\s/g, ''))} placeholder="EX: VERAO20" /></Field>
        <Field label="Tipo"><Select value={c.type} onChange={(e) => set('type', e.target.value as CouponType)}>{Object.entries(COUPON_TYPE).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</Select></Field>
        {c.type !== 'freeship' && <Field label={c.type === 'fixed' ? 'Valor (R$)' : 'Desconto (%)'}><Input type="number" value={c.value} onChange={(e) => set('value', Number(e.target.value))} /></Field>}
        <Field label="Pedido mínimo (R$)"><Input type="number" value={c.minValue} onChange={(e) => set('minValue', Number(e.target.value))} /></Field>
        <Field label="Limite de usos" hint="0 = ilimitado"><Input type="number" value={c.maxUses} onChange={(e) => set('maxUses', Number(e.target.value))} /></Field>
        <Field label="Válido até"><Input type="date" value={c.validUntil.slice(0, 10)} onChange={(e) => set('validUntil', new Date(e.target.value + 'T23:59').toISOString())} /></Field>
        <Field label="Status"><Select value={c.status} onChange={(e) => set('status', e.target.value as Coupon['status'])}><option value="active">Ativo</option><option value="inactive">Inativo</option><option value="expired">Expirado</option></Select></Field>
        <Field label="Descrição" className="sm:col-span-2"><Textarea value={c.description} onChange={(e) => set('description', e.target.value)} className="min-h-[70px]" /></Field>
      </div>
    </Modal>
  );
}
