import { Link, useParams } from 'react-router-dom';
import { CheckCircle2, Copy, FileText, Printer } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { Button, Empty, DemoNotice } from '@/components/ui';
import { OrderSummaryCard } from '@/components/store/OrderTracking';
import { FakeQr } from './Checkout';
import { brl } from '@/lib/utils';
import { toast } from '@/store/toast';

export default function OrderConfirmed() {
  const { id } = useParams();
  const order = useStore((s) => s.orders.find((o) => o.id === id));
  const customerId = useStore((s) => s.customerId);
  if (!order) return <div className="container-x py-20"><Empty title="Pedido não encontrado" action={<Link to="/loja"><Button>Voltar à loja</Button></Link>} /></div>;
  const pay = order.payments[0];
  const pixCode = `00020126580014BR.GOV.BCB.PIX0136demo-customstore-${order.number.replace(/\D/g, '')}5204000053039865406${order.total.toFixed(2)}5802BR`;

  return (
    <div className="container-x max-w-4xl py-12">
      <div className="animate-fadeUp text-center">
        <span className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-50"><CheckCircle2 className="h-9 w-9 text-emerald-600" /></span>
        <p className="eyebrow mt-6 text-gold">Obrigada pela sua compra</p>
        <h1 className="h-display mt-2 text-4xl sm:text-5xl">Pedido confirmado!</h1>
        <p className="mt-3 text-graphite">Seu pedido <b className="text-ink">{order.number}</b> foi recebido. Enviamos os detalhes para o seu e-mail.</p>
      </div>

      {pay.method === 'pix' && (
        <div className="mt-10 flex flex-col items-center gap-6 rounded-2xl border border-line bg-white p-6 shadow-soft sm:flex-row">
          <FakeQr size={160} seed={order.total % 9} />
          <div className="min-w-0 flex-1">
            <p className="font-semibold">Pague com PIX para concluir</p>
            <p className="mt-1 text-sm text-graphite">Escaneie o QR Code no app do seu banco ou use o código copia-e-cola. Valor: <b className="text-ink">{brl(order.total)}</b></p>
            <div className="mt-3 flex gap-2">
              <code className="min-w-0 flex-1 truncate rounded-lg bg-mist px-3 py-2 text-xs">{pixCode}</code>
              <Button size="sm" variant="outline" icon={<Copy className="h-4 w-4" />} onClick={() => { navigator.clipboard?.writeText(pixCode); toast.success('Código PIX copiado'); }}>Copiar</Button>
            </div>
            <p className="mt-2 text-xs text-emerald-700">● Pagamento aprovado automaticamente nesta demonstração.</p>
          </div>
        </div>
      )}
      {pay.method === 'boleto' && (
        <div className="mt-10 rounded-2xl border border-line bg-white p-6 shadow-soft">
          <p className="flex items-center gap-2 font-semibold"><FileText className="h-5 w-5" /> Boleto bancário gerado</p>
          <code className="mt-3 block rounded-lg bg-mist px-3 py-3 font-mono text-xs tracking-wider">23793.38128 60000.123456 78000.{order.number.replace(/\D/g, '')}1 9 {String(Math.round(order.total * 100)).padStart(10, '0')}</code>
          <div className="mt-3 flex gap-2">
            <Button size="sm" variant="outline" icon={<Copy className="h-4 w-4" />} onClick={() => toast.success('Linha digitável copiada')}>Copiar código</Button>
            <Button size="sm" variant="outline" icon={<Printer className="h-4 w-4" />} onClick={() => window.print()}>Imprimir boleto</Button>
          </div>
        </div>
      )}

      <div className="mt-8 rounded-2xl border border-line bg-white p-6 shadow-soft"><OrderSummaryCard order={order} /></div>

      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link to={customerId ? `/loja/conta/pedidos/${order.id}` : `/loja/rastreio?pedido=${encodeURIComponent(order.number)}`}><Button>Acompanhar pedido</Button></Link>
        <Link to="/loja"><Button variant="outline">Continuar comprando</Button></Link>
        <Link to={`/admin/pedidos/${order.id}`}><Button variant="ghost">Ver no painel admin →</Button></Link>
      </div>
      <DemoNotice className="mx-auto mt-8 max-w-xl justify-center">Compra simulada: o pedido, o estoque e o faturamento foram atualizados no painel administrativo.</DemoNotice>
    </div>
  );
}
