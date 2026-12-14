import type { Order } from '@/types';
import { useStore } from '@/store/useStore';
import { brl, fdate, ftime } from '@/lib/utils';
import { PAYMENT } from '@/lib/labels';

/** Comprovante em formato de cupom térmico 80 mm (não fiscal / demonstrativo) */
export function ThermalReceipt({ order }: { order: Order }) {
  const settings = useStore((s) => s.settings);
  const staff = useStore((s) => s.staff);
  const seller = staff.find((s) => s.id === order.sellerId);
  const tendered = order.change ? order.payments.find((p) => p.method === 'cash')!.amount + order.change : undefined;
  const line = '-'.repeat(42);
  return (
    <div className="print-area mx-auto w-[302px] bg-white px-4 py-5 font-mono text-[11px] leading-[1.45] text-black shadow-lift" style={{ fontFamily: '"Courier New", ui-monospace, monospace' }}>
      <div className="text-center">
        <p className="text-base font-bold tracking-[0.3em]">CUSTOMSTORE</p>
        <p className="text-[9px] tracking-[0.4em]">FASHION</p>
        <p className="mt-1">{settings.legalName}</p>
        <p>CNPJ {settings.cnpj}</p>
        <p>{settings.address}</p>
        <p>Tel. {settings.phone}</p>
      </div>
      <p className="overflow-hidden whitespace-nowrap">{line}</p>
      <p className="text-center font-bold">COMPROVANTE DE VENDA</p>
      <p className="text-center text-[9px]">DOCUMENTO NÃO FISCAL · DEMONSTRAÇÃO</p>
      <p className="overflow-hidden whitespace-nowrap">{line}</p>
      <div className="flex justify-between"><span>Venda:</span><span>{order.number}</span></div>
      <div className="flex justify-between"><span>Data:</span><span>{fdate(order.date)} {ftime(order.date)}</span></div>
      <div className="flex justify-between"><span>Vendedor:</span><span>{seller?.name ?? '—'}</span></div>
      <div className="flex justify-between"><span>Cliente:</span><span className="max-w-[170px] truncate">{order.customerName}</span></div>
      <p className="overflow-hidden whitespace-nowrap">{line}</p>
      <div className="flex justify-between font-bold"><span>ITEM / QTD x UNIT.</span><span>TOTAL</span></div>
      {order.items.map((i, k) => (
        <div key={k} className="mt-1">
          <p className="truncate">{String(k + 1).padStart(2, '0')} {i.name}</p>
          <p className="pl-3 text-[10px]">{i.sku}{i.size ? ` · ${i.size}` : ''}{i.color ? ` · ${i.color}` : ''}</p>
          <div className="flex justify-between pl-3"><span>{i.qty} x {brl(i.price)}</span><span>{brl(i.qty * i.price)}</span></div>
          {i.discount > 0 && <div className="flex justify-between pl-3"><span>Desconto item</span><span>-{brl(i.discount)}</span></div>}
        </div>
      ))}
      <p className="overflow-hidden whitespace-nowrap">{line}</p>
      <div className="flex justify-between"><span>Subtotal</span><span>{brl(order.subtotal)}</span></div>
      {order.discount > 0 && <div className="flex justify-between"><span>Descontos</span><span>-{brl(order.discount)}</span></div>}
      <div className="flex justify-between text-[13px] font-bold"><span>TOTAL</span><span>{brl(order.total)}</span></div>
      <p className="overflow-hidden whitespace-nowrap">{line}</p>
      <p className="font-bold">FORMA DE PAGAMENTO</p>
      {order.payments.map((p, i) => (
        <div key={i} className="flex justify-between"><span>{PAYMENT[p.method]}{p.installments && p.installments > 1 ? ` ${p.installments}x` : ''}</span><span>{brl(p.amount)}</span></div>
      ))}
      {tendered !== undefined && <div className="flex justify-between"><span>Valor recebido</span><span>{brl(tendered)}</span></div>}
      {order.change ? <div className="flex justify-between font-bold"><span>TROCO</span><span>{brl(order.change)}</span></div> : null}
      {order.notes && <><p className="overflow-hidden whitespace-nowrap">{line}</p><p>Obs.: {order.notes}</p></>}
      <p className="overflow-hidden whitespace-nowrap">{line}</p>
      <div className="mt-2 flex justify-center">
        <svg width="200" height="36" viewBox="0 0 200 36">{Array.from({ length: 60 }, (_, i) => <rect key={i} x={i * 3.3} y={0} width={(i * 7) % 3 === 0 ? 2 : 1} height={36} fill="#000" />)}</svg>
      </div>
      <p className="mt-1 text-center text-[10px]">{order.id.toUpperCase()}</p>
      <p className="mt-2 text-center">Obrigado pela preferência!</p>
      <p className="text-center text-[10px]">Trocas em até 30 dias com este comprovante.</p>
      <p className="text-center text-[10px]">{settings.instagram} · customstore.demo</p>
    </div>
  );
}
