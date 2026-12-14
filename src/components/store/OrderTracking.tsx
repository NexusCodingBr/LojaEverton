import { Check, Package, Truck, Home, CreditCard, Clock, XCircle, Copy } from 'lucide-react';
import type { Order } from '@/types';
import { Badge } from '@/components/ui';
import { brl, cn, fdate } from '@/lib/utils';
import { ORDER_STATUS, PAYMENT } from '@/lib/labels';
import { toast } from '@/store/toast';

const FLOW = [
  { s: 'pending', label: 'Pedido realizado', icon: Clock },
  { s: 'paid', label: 'Pagamento aprovado', icon: CreditCard },
  { s: 'preparing', label: 'Em separação', icon: Package },
  { s: 'shipped', label: 'Em transporte', icon: Truck },
  { s: 'delivered', label: 'Entregue', icon: Home },
] as const;

export function TrackingTimeline({ order }: { order: Order }) {
  if (order.status === 'cancelled') {
    return (
      <div className="flex items-center gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
        <XCircle className="h-5 w-5" /> Este pedido foi cancelado em {fdate(order.history.at(-1)!.date, true)}.
      </div>
    );
  }
  const idx = FLOW.findIndex((f) => f.s === order.status);
  const at = (s: string) => order.history.find((h) => h.status === s)?.date;
  const eta = new Date(+new Date(order.date) + 6 * 864e5);
  return (
    <div>
      <div className="relative grid grid-cols-5">
        <div className="absolute left-[10%] right-[10%] top-5 h-0.5 bg-line" />
        <div className="absolute left-[10%] top-5 h-0.5 bg-ink transition-all duration-700" style={{ width: `${(idx / 4) * 80}%` }} />
        {FLOW.map((f, i) => (
          <div key={f.s} className="relative flex flex-col items-center text-center">
            <span className={cn('relative z-10 flex h-10 w-10 items-center justify-center rounded-full border-2 transition', i < idx ? 'border-ink bg-ink text-white' : i === idx ? 'border-ink bg-white text-ink ring-4 ring-ink/10' : 'border-line bg-white text-neutral-300')}>
              {i < idx ? <Check className="h-4 w-4" /> : <f.icon className="h-4 w-4" />}
            </span>
            <p className={cn('mt-2 text-[11px] font-medium sm:text-xs', i <= idx ? 'text-ink' : 'text-neutral-400')}>{f.label}</p>
            <p className="text-[10px] text-graphite">{at(f.s) ? fdate(at(f.s)!, true) : i === 4 ? `Previsão ${fdate(eta.toISOString())}` : ''}</p>
          </div>
        ))}
      </div>
      {order.tracking && (
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 rounded-xl bg-mist p-4 text-sm">
          <div><p className="text-xs text-graphite">Transportadora</p><p className="font-medium">{order.carrier}</p></div>
          <div><p className="text-xs text-graphite">Código de rastreamento</p><p className="font-mono font-medium">{order.tracking}</p></div>
          <button onClick={() => { navigator.clipboard?.writeText(order.tracking!); toast.success('Código copiado'); }} className="flex items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 text-xs hover:border-ink"><Copy className="h-3.5 w-3.5" /> Copiar</button>
        </div>
      )}
      <ul className="mt-6 space-y-0">
        {[...order.history].reverse().map((h, i) => (
          <li key={i} className="relative flex gap-4 pb-5 pl-1 last:pb-0">
            <span className={cn('relative z-10 mt-1 h-2.5 w-2.5 shrink-0 rounded-full', i === 0 ? 'bg-gold ring-4 ring-gold/20' : 'bg-neutral-300')} />
            {i < order.history.length - 1 && <span className="absolute left-[9px] top-4 h-full w-px bg-line" />}
            <div className="text-sm"><p className="font-medium">{h.note}</p><p className="text-xs text-graphite">{fdate(h.date, true)}</p></div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function OrderSummaryCard({ order }: { order: Order }) {
  const st = ORDER_STATUS[order.status];
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-xs text-graphite">Pedido</p>
          <p className="text-lg font-semibold">{order.number}</p>
          <p className="text-xs text-graphite">Realizado em {fdate(order.date, true)}</p>
        </div>
        <Badge tone={st.tone} dot>{st.label}</Badge>
      </div>
      <ul className="divide-y divide-line rounded-xl border border-line">
        {order.items.map((i, k) => (
          <li key={k} className="flex items-center gap-3 p-3">
            <img src={i.image} className="h-16 w-14 rounded-lg object-cover" alt="" />
            <div className="min-w-0 flex-1 text-sm"><p className="truncate font-medium">{i.name}</p><p className="text-xs text-graphite">{[i.size && `Tam. ${i.size}`, i.color, `${i.qty} un.`].filter(Boolean).join(' · ')}</p></div>
            <span className="text-sm font-medium">{brl(i.price * i.qty)}</span>
          </li>
        ))}
      </ul>
      <div className="grid gap-4 text-sm sm:grid-cols-3">
        <div className="rounded-xl bg-mist p-4"><p className="text-xs text-graphite">Pagamento</p><p className="font-medium">{order.payments.map((p) => PAYMENT[p.method] + (p.installments && p.installments > 1 ? ` · ${p.installments}x` : '')).join(' + ')}</p></div>
        <div className="rounded-xl bg-mist p-4"><p className="text-xs text-graphite">Entrega</p><p className="font-medium">{order.shippingMethod}</p>{order.carrier && <p className="text-xs text-graphite">{order.carrier}</p>}</div>
        <div className="rounded-xl bg-mist p-4"><p className="text-xs text-graphite">Valor total</p><p className="text-lg font-semibold">{brl(order.total)}</p></div>
      </div>
      {order.address && (
        <div className="rounded-xl border border-line p-4 text-sm">
          <p className="text-xs text-graphite">Endereço de entrega</p>
          <p className="font-medium">{order.address.recipient}</p>
          <p className="text-graphite">{order.address.street}, {order.address.number}{order.address.complement ? ` — ${order.address.complement}` : ''} · {order.address.district} · {order.address.city}/{order.address.state} · CEP {order.address.zip}</p>
        </div>
      )}
    </div>
  );
}
