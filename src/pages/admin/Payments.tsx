import { useMemo, useState } from 'react';
import { CreditCard, QrCode, Barcode, Banknote, Settings2, ShieldCheck, Zap } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { Badge, Button, Card, DemoNotice, Field, Input, Modal, Select, StatCard, Switch } from '@/components/ui';
import { Donut, PageHeader } from '@/components/admin/Charts';
import { brl, num } from '@/lib/utils';
import { paymentMix } from '@/lib/metrics';
import { toast } from '@/store/toast';
import type { PaymentGateway } from '@/types';

export default function Payments() {
  const gateways = useStore((s) => s.gateways);
  const orders = useStore((s) => s.orders);
  const settings = useStore((s) => s.settings);
  const upsert = useStore((s) => s.upsertGateway);
  const updateSettings = useStore((s) => s.updateSettings);
  const [edit, setEdit] = useState<PaymentGateway | null>(null);
  const [rules, setRules] = useState({ maxInstallments: settings.maxInstallments, pixDiscount: settings.pixDiscount });
  const ok = useMemo(() => orders.filter((o) => o.status !== 'cancelled' && Date.now() - new Date(o.date).getTime() < 30 * 864e5), [orders]);
  const mix = paymentMix(ok);
  const fees = ok.reduce((s, o) => s + o.payments.reduce((a, p) => a + p.amount * (p.method === 'credit' ? 0.0349 : p.method === 'debit' ? 0.0199 : p.method === 'pix' ? 0.0099 : 0), 0), 0);

  return (
    <div className="space-y-6">
      <PageHeader title="Pagamentos" subtitle="Meios de pagamento, intermediadores e regras de parcelamento" />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Transações (30 dias)" value={num(ok.length)} />
        <StatCard label="Volume processado" value={brl(ok.reduce((s, o) => s + o.total, 0))} />
        <StatCard label="Taxas estimadas" value={brl(fees)} invert />
        <StatCard tone="dark" label="Aprovação" value="96,4%" icon={<ShieldCheck className="h-4 w-4" />} />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <div className="space-y-3 lg:col-span-2">
          {gateways.map((g) => (
            <Card key={g.id}>
              <div className="flex flex-wrap items-center gap-4">
                <div className="grid h-12 w-12 place-items-center rounded-xl bg-ink text-white"><Zap className="h-5 w-5" /></div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2"><p className="font-semibold">{g.name}</p>{g.sandbox && <Badge tone="amber">Sandbox</Badge>}{g.active ? <Badge tone="green" dot>Ativo</Badge> : <Badge>Inativo</Badge>}</div>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">{g.methods.map((m) => <Badge key={m} tone="neutral">{m}</Badge>)}</div>
                </div>
                <div className="text-right text-sm"><p className="text-xs text-graphite">Taxa média</p><p className="font-semibold">{g.fee.toFixed(2).replace('.', ',')}%</p></div>
                <Switch checked={g.active} onChange={(v) => { upsert({ ...g, active: v }); toast.info(v ? 'Gateway ativado' : 'Gateway desativado', g.name); }} />
                <Button size="sm" variant="outline" icon={<Settings2 className="h-4 w-4" />} onClick={() => setEdit(g)}>Configurar</Button>
              </div>
            </Card>
          ))}
          <Card title="Meios aceitos na loja">
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[{ i: QrCode, l: 'PIX', d: `${settings.pixDiscount}% de desconto` }, { i: CreditCard, l: 'Cartão de crédito', d: `até ${settings.maxInstallments}x sem juros` }, { i: Barcode, l: 'Boleto', d: 'vence em 3 dias' }, { i: Banknote, l: 'Dinheiro (PDV)', d: 'com troco' }].map((x) => (
                <div key={x.l} className="rounded-xl border border-line p-4"><x.i className="h-5 w-5" /><p className="mt-2 text-sm font-medium">{x.l}</p><p className="text-xs text-graphite">{x.d}</p></div>
              ))}
            </div>
          </Card>
        </div>
        <div className="space-y-4">
          <Card title="Mix de pagamentos (30 dias)"><Donut data={mix} /></Card>
          <Card title="Regras">
            <div className="grid gap-4">
              <Field label="Parcelas máximas sem juros"><Select value={rules.maxInstallments} onChange={(e) => setRules({ ...rules, maxInstallments: Number(e.target.value) })}>{[1, 2, 3, 4, 5, 6, 8, 10, 12].map((n) => <option key={n} value={n}>{n}x</option>)}</Select></Field>
              <Field label="Desconto no PIX (%)"><Input type="number" value={rules.pixDiscount} onChange={(e) => setRules({ ...rules, pixDiscount: Number(e.target.value) })} /></Field>
              <Button size="sm" onClick={() => { updateSettings(rules); toast.success('Regras de pagamento salvas'); }}>Salvar regras</Button>
            </div>
          </Card>
        </div>
      </div>
      <DemoNotice>Ambiente de demonstração: nenhum gateway real está conectado e nenhuma cobrança é realizada.</DemoNotice>
      {edit && <GatewayModal value={edit} onClose={() => setEdit(null)} onSave={(g) => { upsert(g); toast.success('Configuração salva', g.name); setEdit(null); }} />}
    </div>
  );
}

function GatewayModal({ value, onClose, onSave }: { value: PaymentGateway; onClose: () => void; onSave: (g: PaymentGateway) => void }) {
  const [g, setG] = useState(value);
  return (
    <Modal open onClose={onClose} title={`Configurar ${g.name}`} subtitle="Campos de credencial desabilitados na demonstração" footer={<><Button variant="outline" size="sm" onClick={onClose}>Cancelar</Button><Button size="sm" onClick={() => onSave(g)}>Salvar</Button></>}>
      <div className="grid gap-4">
        <Field label="Chave pública" hint="Não insira credenciais reais"><Input disabled value="pk_demo_••••••••••••" /></Field>
        <Field label="Chave secreta"><Input disabled value="sk_demo_••••••••••••" /></Field>
        <Field label="Taxa média (%)"><Input type="number" step={0.01} value={g.fee} onChange={(e) => setG({ ...g, fee: Number(e.target.value) })} /></Field>
        <Switch checked={g.sandbox} onChange={(v) => setG({ ...g, sandbox: v })} label="Modo sandbox (testes)" />
        <Switch checked={g.active} onChange={(v) => setG({ ...g, active: v })} label="Gateway ativo" />
        <Button variant="outline" size="sm" onClick={() => toast.success('Conexão simulada com sucesso', 'Ambiente de testes')}>Testar conexão</Button>
      </div>
    </Modal>
  );
}
