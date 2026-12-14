import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, Trash2, Tag, Truck, ShoppingBag, ArrowLeft, Lock, X } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { useCart, validateCoupon, simulateShipping } from '@/hooks/useCart';
import { Button, Empty, Input, Progress } from '@/components/ui';
import { brl, maskCep, cn } from '@/lib/utils';
import { toast } from '@/store/toast';

export default function Cart() {
  const { lines, subtotal, savings, coupon, discount, freeShipping, freeAbove, count } = useCart();
  const setQty = useStore((s) => s.setCartQty);
  const remove = useStore((s) => s.removeFromCart);
  const setCoupon = useStore((s) => s.setCartCoupon);
  const coupons = useStore((s) => s.coupons);
  const [code, setCode] = useState('');
  const [cep, setCep] = useState('');
  const [quotes, setQuotes] = useState<ReturnType<typeof simulateShipping> | null>(null);
  const [ship, setShip] = useState<string>('eco');
  const nav = useNavigate();

  if (!lines.length) return (
    <div className="container-x py-16"><Empty icon={<ShoppingBag className="h-6 w-6" />} title="Seu carrinho está vazio" description="Que tal conferir as novidades da coleção?" action={<Link to="/loja/novidades"><Button>Ver novidades</Button></Link>} /></div>
  );

  const sel = quotes?.find((q) => q.id === ship);
  const shipping = freeShipping && sel?.id === 'eco' ? 0 : sel?.price ?? 0;
  const total = Math.max(0, subtotal - discount + shipping);

  const apply = () => {
    const v = validateCoupon(code, coupons, subtotal);
    if (!v.ok) return toast.error('Cupom inválido', v.error);
    setCoupon(v.coupon.code); setCode(''); toast.success('Cupom aplicado!', v.coupon.description);
  };

  return (
    <div className="container-x py-10">
      <Link to="/loja" className="inline-flex items-center gap-1.5 text-sm text-graphite hover:text-ink"><ArrowLeft className="h-4 w-4" /> Continuar comprando</Link>
      <h1 className="h-display mt-4 text-4xl">Carrinho <span className="text-2xl text-graphite">({count} {count === 1 ? 'item' : 'itens'})</span></h1>
      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_400px]">
        <div>
          <div className="mb-6 rounded-xl bg-mist p-4 text-sm">
            <p className="flex items-center gap-2"><Truck className="h-4 w-4 text-gold" />{subtotal >= freeAbove ? <b>Você ganhou frete grátis na modalidade econômica!</b> : <>Adicione mais <b>{brl(freeAbove - subtotal)}</b> para ganhar frete grátis</>}</p>
            <Progress value={(subtotal / freeAbove) * 100} tone="gold" className="mt-2.5" />
          </div>
          <div className="hidden grid-cols-[1fr_140px_120px_32px] gap-4 border-b border-line pb-3 text-xs uppercase tracking-wider text-graphite md:grid">
            <span>Produto</span><span className="text-center">Quantidade</span><span className="text-right">Total</span><span />
          </div>
          <ul className="divide-y divide-line">
            {lines.map((l) => (
              <li key={l.key} className="grid grid-cols-[88px_1fr] gap-4 py-6 md:grid-cols-[1fr_140px_120px_32px] md:items-center">
                <div className="contents md:flex md:items-center md:gap-4">
                  <Link to={`/loja/produto/${l.product.slug}`} className="h-28 w-[88px] shrink-0 overflow-hidden rounded-lg bg-mist"><img src={l.product.images[0]} className="h-full w-full object-cover" alt="" /></Link>
                  <div>
                    <p className="text-[10px] uppercase tracking-[0.2em] text-graphite">{l.product.brand}</p>
                    <Link to={`/loja/produto/${l.product.slug}`} className="font-medium hover:underline">{l.product.name}</Link>
                    <p className="mt-1 text-xs text-graphite">{[l.size && `Tamanho ${l.size}`, l.color && `Cor ${l.color}`].filter(Boolean).join(' · ')}</p>
                    <p className="mt-1 text-sm">{brl(l.unit)} {l.savings > 0 && <span className="text-xs text-neutral-400 line-through">{brl(l.product.price)}</span>}</p>
                    <div className="mt-3 flex items-center gap-4 md:hidden">
                      <QtyControl qty={l.qty} onChange={(q) => setQty(l.key, q)} />
                      <span className="font-semibold">{brl(l.total)}</span>
                      <button onClick={() => remove(l.key)} className="text-neutral-400 hover:text-red-600"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </div>
                </div>
                <div className="hidden justify-center md:flex"><QtyControl qty={l.qty} onChange={(q) => setQty(l.key, q)} /></div>
                <span className="hidden text-right font-semibold md:block">{brl(l.total)}</span>
                <button onClick={() => { remove(l.key); toast.info('Item removido', l.product.name); }} className="hidden text-neutral-400 hover:text-red-600 md:block" aria-label="Remover"><Trash2 className="h-4 w-4" /></button>
              </li>
            ))}
          </ul>
        </div>

        <aside className="h-fit space-y-4 lg:sticky lg:top-36">
          <div className="rounded-2xl border border-line p-6">
            <h2 className="font-semibold">Resumo do pedido</h2>
            <div className="mt-5">
              <label className="label flex items-center gap-1.5"><Tag className="h-3.5 w-3.5" /> Cupom de desconto</label>
              {coupon ? (
                <div className="flex items-center justify-between rounded-lg border border-emerald-200 bg-emerald-50 px-3 py-2.5 text-sm">
                  <span><b className="text-emerald-700">{coupon.code}</b> <span className="text-xs text-emerald-700">· {coupon.description}</span></span>
                  <button onClick={() => setCoupon(null)} className="text-emerald-700"><X className="h-4 w-4" /></button>
                </div>
              ) : (
                <div className="flex gap-2"><Input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="Ex.: CUSTOM10" className="h-10" onKeyDown={(e) => e.key === 'Enter' && apply()} /><Button variant="secondary" className="h-10" onClick={apply}>Aplicar</Button></div>
              )}
              <p className="mt-1.5 text-[11px] text-graphite">Cupons demo: CUSTOM10, VIP20, DESCONTO50, FRETEGRATIS</p>
            </div>
            <div className="mt-5">
              <label className="label flex items-center gap-1.5"><Truck className="h-3.5 w-3.5" /> Simular frete</label>
              <div className="flex gap-2">
                <Input value={cep} onChange={(e) => setCep(maskCep(e.target.value))} placeholder="00000-000" className="h-10" />
                <Button variant="secondary" className="h-10" onClick={() => { if (cep.replace(/\D/g, '').length !== 8) return toast.error('Informe um CEP válido'); setQuotes(simulateShipping(cep, subtotal, freeAbove)); }}>OK</Button>
              </div>
              {quotes && (
                <div className="mt-3 space-y-2">
                  {quotes.map((q) => {
                    const price = freeShipping && q.id === 'eco' ? 0 : q.price;
                    return (
                      <label key={q.id} className={cn('flex cursor-pointer items-center justify-between rounded-lg border px-3 py-2.5 text-sm transition', ship === q.id ? 'border-ink bg-mist' : 'border-line')}>
                        <span className="flex items-center gap-2.5"><input type="radio" checked={ship === q.id} onChange={() => setShip(q.id)} className="accent-ink" /><span><b className="font-medium">{q.name}</b><br /><span className="text-xs text-graphite">{q.days}</span></span></span>
                        <span className={price === 0 ? 'font-semibold text-emerald-700' : ''}>{price === 0 ? 'Grátis' : brl(price)}</span>
                      </label>
                    );
                  })}
                </div>
              )}
            </div>
            <dl className="mt-6 space-y-2.5 border-t border-line pt-5 text-sm">
              <div className="flex justify-between"><dt className="text-graphite">Subtotal</dt><dd>{brl(subtotal + savings)}</dd></div>
              {savings > 0 && <div className="flex justify-between text-emerald-700"><dt>Descontos de produtos</dt><dd>- {brl(savings)}</dd></div>}
              {discount > 0 && <div className="flex justify-between text-emerald-700"><dt>Cupom {coupon?.code}</dt><dd>- {brl(discount)}</dd></div>}
              <div className="flex justify-between"><dt className="text-graphite">Frete</dt><dd>{quotes ? (shipping === 0 ? <span className="text-emerald-700">Grátis</span> : brl(shipping)) : <span className="text-xs text-graphite">Calcule acima</span>}</dd></div>
              <div className="flex items-baseline justify-between border-t border-line pt-3"><dt className="font-semibold">Total</dt><dd className="text-2xl font-semibold">{brl(total)}</dd></div>
              <p className="text-right text-xs text-graphite">em até 10x de {brl(total / 10)} sem juros</p>
            </dl>
            <Button size="lg" block className="mt-6" icon={<Lock className="h-4 w-4" />} onClick={() => nav('/loja/checkout')}>Finalizar compra</Button>
          </div>
          <p className="text-center text-xs text-graphite">Ambiente de demonstração — nenhuma cobrança real será realizada.</p>
        </aside>
      </div>
    </div>
  );
}

export const QtyControl = ({ qty, onChange }: { qty: number; onChange: (q: number) => void }) => (
  <div className="flex h-10 items-center rounded-lg border border-line">
    <button className="px-2.5 hover:text-gold" onClick={() => onChange(qty - 1)}><Minus className="h-3.5 w-3.5" /></button>
    <span className="w-8 text-center text-sm font-medium">{qty}</span>
    <button className="px-2.5 hover:text-gold" onClick={() => onChange(qty + 1)}><Plus className="h-3.5 w-3.5" /></button>
  </div>
);
