import { useState } from 'react';
import { Plus, Pencil, Truck, Calculator, MapPin } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { Badge, Button, Card, DemoNotice, Field, Input, Modal, StatCard, Switch } from '@/components/ui';
import { PageHeader } from '@/components/admin/Charts';
import { brl, maskCep, uid } from '@/lib/utils';
import { simulateShipping } from '@/hooks/useCart';
import { toast } from '@/store/toast';
import type { ShippingMethod } from '@/types';

const ZONES = [
  { region: 'Sudeste', ufs: 'SP, RJ, MG, ES', extra: 0, days: '+0' }, { region: 'Sul', ufs: 'PR, SC, RS', extra: 4.9, days: '+1' },
  { region: 'Centro-Oeste', ufs: 'DF, GO, MT, MS', extra: 7.9, days: '+2' }, { region: 'Nordeste', ufs: 'BA, PE, CE e demais', extra: 9.9, days: '+3' }, { region: 'Norte', ufs: 'AM, PA e demais', extra: 14.9, days: '+5' },
];

export default function Shipping() {
  const methods = useStore((s) => s.shipping);
  const settings = useStore((s) => s.settings);
  const orders = useStore((s) => s.orders);
  const upsert = useStore((s) => s.upsertShipping);
  const updateSettings = useStore((s) => s.updateSettings);
  const [edit, setEdit] = useState<ShippingMethod | null>(null);
  const [cep, setCep] = useState('');
  const [sim, setSim] = useState<ReturnType<typeof simulateShipping> | null>(null);
  const [free, setFree] = useState(settings.freeShippingAbove);
  const online = orders.filter((o) => o.channel === 'online' && o.status !== 'cancelled');

  return (
    <div className="space-y-6">
      <PageHeader title="Frete" subtitle="Modalidades de entrega, regiões e simulação" actions={<Button size="sm" icon={<Plus className="h-4 w-4" />} onClick={() => setEdit({ id: '', name: '', carrier: '', days: '3 a 5 dias úteis', price: 19.9, active: true })}>Nova modalidade</Button>} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Modalidades ativas" value={methods.filter((m) => m.active).length} icon={<Truck className="h-4 w-4" />} />
        <StatCard label="Frete médio cobrado" value={brl(online.reduce((s, o) => s + o.shipping, 0) / Math.max(1, online.length))} />
        <StatCard label="Pedidos com frete grátis" value={`${Math.round((online.filter((o) => o.shipping === 0).length / Math.max(1, online.length)) * 100)}%`} />
        <StatCard tone="dark" label="Frete grátis acima de" value={brl(settings.freeShippingAbove)} />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2" title="Modalidades" padded={false}>
          <div className="divide-y divide-line">
            {methods.map((m) => (
              <div key={m.id} className="flex flex-wrap items-center gap-4 px-5 py-4">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-mist"><Truck className="h-5 w-5" /></div>
                <div className="min-w-0 flex-1"><p className="font-medium">{m.name}</p><p className="text-xs text-graphite">{m.carrier} · {m.days}{m.freeAbove ? ` · grátis acima de ${brl(m.freeAbove)}` : ''}</p></div>
                <p className="font-semibold">{m.price ? brl(m.price) : 'Grátis'}</p>
                <Switch checked={m.active} onChange={(v) => { upsert({ ...m, active: v }); toast.info(v ? 'Modalidade ativada' : 'Modalidade desativada', m.name); }} />
                <button className="rounded-lg p-2 hover:bg-mist" onClick={() => setEdit(m)}><Pencil className="h-4 w-4" /></button>
              </div>
            ))}
          </div>
        </Card>
        <div className="space-y-4">
          <Card title="Simulador de frete">
            <div className="flex gap-2"><Input placeholder="00000-000" value={cep} onChange={(e) => setCep(maskCep(e.target.value))} leading={<MapPin className="h-4 w-4" />} /><Button icon={<Calculator className="h-4 w-4" />} onClick={() => cep.replace(/\D/g, '').length === 8 ? setSim(simulateShipping(cep, 300, settings.freeShippingAbove)) : toast.error('CEP inválido')}>Calcular</Button></div>
            {sim && <ul className="mt-4 space-y-2 text-sm">{sim.map((o) => <li key={o.id} className="flex justify-between rounded-lg bg-mist/60 px-3 py-2"><span>{o.name}<span className="block text-xs text-graphite">{o.days}</span></span><b>{o.price ? brl(o.price) : 'Grátis'}</b></li>)}</ul>}
            <p className="mt-3 text-xs text-graphite">Simulação para pedido de R$ 300,00. Valores fictícios.</p>
          </Card>
          <Card title="Frete grátis">
            <Field label="Valor mínimo do pedido (R$)"><Input type="number" value={free} onChange={(e) => setFree(Number(e.target.value))} /></Field>
            <Button className="mt-3" size="sm" onClick={() => { updateSettings({ freeShippingAbove: free }); toast.success('Regra de frete grátis atualizada'); }}>Salvar</Button>
          </Card>
        </div>
      </div>
      <Card title="Regiões de entrega" padded={false}>
        <div className="overflow-x-auto"><table className="table-x w-full"><thead className="bg-mist/50"><tr><th>Região</th><th>Estados</th><th>Acréscimo</th><th>Prazo adicional</th><th>Status</th></tr></thead>
          <tbody>{ZONES.map((z) => <tr key={z.region}><td className="font-medium">{z.region}</td><td>{z.ufs}</td><td>{z.extra ? brl(z.extra) : '—'}</td><td>{z.days} dia(s)</td><td><Badge tone="green">Atendida</Badge></td></tr>)}</tbody></table></div>
      </Card>
      <DemoNotice>Nenhuma transportadora real está integrada. Prazos e valores são simulados.</DemoNotice>
      {edit && <MethodModal value={edit} onClose={() => setEdit(null)} onSave={(m) => { upsert({ ...m, id: m.id || uid('sh-') }); toast.success('Modalidade salva'); setEdit(null); }} />}
    </div>
  );
}

function MethodModal({ value, onClose, onSave }: { value: ShippingMethod; onClose: () => void; onSave: (m: ShippingMethod) => void }) {
  const [m, setM] = useState(value);
  return (
    <Modal open onClose={onClose} title={value.id ? 'Editar modalidade' : 'Nova modalidade'} footer={<><Button variant="outline" size="sm" onClick={onClose}>Cancelar</Button><Button size="sm" onClick={() => m.name.trim() ? onSave(m) : toast.error('Informe o nome')}>Salvar</Button></>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nome" required><Input value={m.name} onChange={(e) => setM({ ...m, name: e.target.value })} /></Field>
        <Field label="Transportadora"><Input value={m.carrier} onChange={(e) => setM({ ...m, carrier: e.target.value })} /></Field>
        <Field label="Prazo"><Input value={m.days} onChange={(e) => setM({ ...m, days: e.target.value })} /></Field>
        <Field label="Preço base (R$)"><Input type="number" value={m.price} onChange={(e) => setM({ ...m, price: Number(e.target.value) })} /></Field>
        <Field label="Grátis acima de (R$)" hint="opcional"><Input type="number" value={m.freeAbove ?? ''} onChange={(e) => setM({ ...m, freeAbove: e.target.value ? Number(e.target.value) : undefined })} /></Field>
        <div className="flex items-end"><Switch checked={m.active} onChange={(v) => setM({ ...m, active: v })} label="Ativa" /></div>
      </div>
    </Modal>
  );
}
