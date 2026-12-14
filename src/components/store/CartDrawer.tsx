import { Link, useNavigate } from 'react-router-dom';
import { Minus, Plus, ShoppingBag, Trash2, Truck } from 'lucide-react';
import { Button, Drawer, Empty, Progress } from '@/components/ui';
import { useCart } from '@/hooks/useCart';
import { useStore } from '@/store/useStore';
import { brl } from '@/lib/utils';

export function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { lines, subtotal, count, freeAbove } = useCart();
  const setQty = useStore((s) => s.setCartQty);
  const remove = useStore((s) => s.removeFromCart);
  const nav = useNavigate();
  const missing = Math.max(0, freeAbove - subtotal);

  return (
    <Drawer
      open={open}
      onClose={onClose}
      title={<span className="flex items-center gap-2"><ShoppingBag className="h-4 w-4" /> Sua sacola <span className="text-sm font-normal text-graphite">({count})</span></span>}
      footer={lines.length ? (
        <div className="space-y-3">
          <div className="flex justify-between text-sm"><span className="text-graphite">Subtotal</span><span className="font-semibold">{brl(subtotal)}</span></div>
          <p className="text-xs text-graphite">Frete e cupons calculados na próxima etapa.</p>
          <Button block size="lg" onClick={() => { onClose(); nav('/loja/checkout'); }}>Finalizar compra</Button>
          <Button block variant="outline" onClick={() => { onClose(); nav('/loja/carrinho'); }}>Ver carrinho completo</Button>
        </div>
      ) : undefined}
    >
      {!lines.length ? (
        <Empty icon={<ShoppingBag className="h-6 w-6" />} title="Sua sacola está vazia" description="Explore nossas coleções e encontre peças que combinam com você." action={<Button onClick={() => { onClose(); nav('/loja/categoria/feminino'); }}>Explorar coleção</Button>} />
      ) : (
        <div className="p-5">
          <div className="mb-5 rounded-xl bg-mist p-4">
            <p className="flex items-center gap-2 text-xs text-ink">
              <Truck className="h-4 w-4 text-gold" />
              {missing > 0 ? <>Faltam <b>{brl(missing)}</b> para ganhar <b>frete grátis</b></> : <b>Você ganhou frete grátis!</b>}
            </p>
            <Progress value={(subtotal / freeAbove) * 100} tone="gold" className="mt-2.5" />
          </div>
          <ul className="space-y-5">
            {lines.map((l) => (
              <li key={l.key} className="flex gap-4">
                <Link to={`/loja/produto/${l.product.slug}`} onClick={onClose} className="h-28 w-22 w-[88px] shrink-0 overflow-hidden rounded-lg bg-mist">
                  <img src={l.product.images[0]} alt={l.product.name} className="h-full w-full object-cover" />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <p className="text-[10px] uppercase tracking-[0.2em] text-graphite">{l.product.brand}</p>
                  <p className="truncate text-sm font-medium">{l.product.name}</p>
                  <p className="mt-0.5 text-xs text-graphite">{[l.size && `Tam. ${l.size}`, l.color].filter(Boolean).join(' · ')}</p>
                  <div className="mt-auto flex items-center justify-between pt-2">
                    <div className="flex items-center rounded-lg border border-line">
                      <button className="p-1.5 hover:bg-mist" onClick={() => setQty(l.key, l.qty - 1)}><Minus className="h-3.5 w-3.5" /></button>
                      <span className="w-7 text-center text-sm">{l.qty}</span>
                      <button className="p-1.5 hover:bg-mist" onClick={() => setQty(l.key, l.qty + 1)}><Plus className="h-3.5 w-3.5" /></button>
                    </div>
                    <span className="text-sm font-semibold">{brl(l.total)}</span>
                  </div>
                </div>
                <button onClick={() => remove(l.key)} className="self-start text-neutral-400 hover:text-red-600" aria-label="Remover"><Trash2 className="h-4 w-4" /></button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </Drawer>
  );
}
