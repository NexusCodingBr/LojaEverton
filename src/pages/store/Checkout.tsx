import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Check, CreditCard, FileText, Lock, QrCode, ShieldCheck, Tag, Truck, User, MapPin, ChevronLeft, X } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { useCart, simulateShipping, validateCoupon } from '@/hooks/useCart';
import { Button, Field, Input, Select, DemoNotice } from '@/components/ui';
import { StoreLogo } from '@/components/store/Logo';
import { brl, cn, maskCard, maskCep, maskCpf, maskPhone } from '@/lib/utils';
import { toast } from '@/store/toast';
import type { PaymentMethod } from '@/types';

const STEPS = [
  { id: 1, label: 'Identificação', icon: User },
  { id: 2, label: 'Endereço', icon: MapPin },
  { id: 3, label: 'Entrega', icon: Truck },
  { id: 4, label: 'Pagamento', icon: CreditCard },
];

const CEP_DB: Record<string, { street: string; district: string; city: string; state: string }> = {
  '0': { street: 'Rua Oscar Freire', district: 'Jardins', city: 'São Paulo', state: 'SP' },
  '1': { street: 'Av. Brasil', district: 'Centro', city: 'Campinas', state: 'SP' },
  '2': { street: 'Av. Atlântica', district: 'Copacabana', city: 'Rio de Janeiro', state: 'RJ' },
  '3': { street: 'Rua da Bahia', district: 'Lourdes', city: 'Belo Horizonte', state: 'MG' },
  '4': { street: 'Av. Sete de Setembro', district: 'Barra', city: 'Salvador', state: 'BA' },
  '5': { street: 'Av. Boa Viagem', district: 'Boa Viagem', city: 'Recife', state: 'PE' },
  '6': { street: 'Av. Beira-Mar', district: 'Meireles', city: 'Fortaleza', state: 'CE' },
  '7': { street: 'Eixo Monumental', district: 'Asa Sul', city: 'Brasília', state: 'DF' },
  '8': { street: 'Rua XV de Novembro', district: 'Centro', city: 'Curitiba', state: 'PR' },
  '9': { street: 'Rua Padre Chagas', district: 'Moinhos de Vento', city: 'Porto Alegre', state: 'RS' },
};

export default function Checkout() {
  const nav = useNavigate();
  const cart = useCart();
  const customers = useStore((s) => s.customers);
  const customerId = useStore((s) => s.customerId);
  const coupons = useStore((s) => s.coupons);
  const setCoupon = useStore((s) => s.setCartCoupon);
  const createOrder = useStore((s) => s.createOrder);
  const clearCart = useStore((s) => s.clearCart);
  const pixDiscount = useStore((s) => s.settings.pixDiscount);
  const me = customers.find((c) => c.id === customerId);

  const [step, setStep] = useState(1);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [data, setData] = useState({
    email: me?.email ?? '', name: me?.name ?? '', cpf: me?.cpf ?? '', phone: me?.phone ?? '',
    zip: me?.addresses[0]?.zip ?? '', street: me?.addresses[0]?.street ?? '', number: me?.addresses[0]?.number ?? '', complement: me?.addresses[0]?.complement ?? '',
    district: me?.addresses[0]?.district ?? '', city: me?.addresses[0]?.city ?? '', state: me?.addresses[0]?.state ?? '',
  });
  const [ship, setShip] = useState('eco');
  const [method, setMethod] = useState<Extract<PaymentMethod, 'pix' | 'credit' | 'boleto'>>('pix');
  const [card, setCard] = useState({ number: '', name: '', exp: '', cvv: '', installments: '1' });
  const [code, setCode] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => { if (!cart.lines.length && !loading) nav('/loja/carrinho'); }, [cart.lines.length]);

  const quotes = useMemo(() => (data.zip.replace(/\D/g, '').length === 8 ? simulateShipping(data.zip, cart.subtotal, cart.freeAbove) : []), [data.zip, cart.subtotal, cart.freeAbove]);
  const q = quotes.find((x) => x.id === ship) ?? quotes[0];
  const shipping = q ? (cart.freeShipping && q.id === 'eco' ? 0 : q.price) : 0;
  const afterCoupon = cart.subtotal - cart.discount;
  const pixOff = method === 'pix' ? Math.round(afterCoupon * (pixDiscount / 100) * 100) / 100 : 0;
  const total = Math.max(0, afterCoupon - pixOff + shipping);

  const set = (k: keyof typeof data, v: string) => { setData((d) => ({ ...d, [k]: v })); setErrors((e) => ({ ...e, [k]: '' })); };

  const lookupCep = (zip: string) => {
    set('zip', maskCep(zip));
    const d = zip.replace(/\D/g, '');
    if (d.length === 8) {
      const hit = CEP_DB[d[0]];
      setData((x) => ({ ...x, zip: maskCep(zip), ...hit }));
      toast.info('Endereço encontrado', `${hit.street}, ${hit.city}/${hit.state}`);
    }
  };

  const validate = (s: number) => {
    const e: Record<string, string> = {};
    if (s === 1) {
      if (!/\S+@\S+\.\S+/.test(data.email)) e.email = 'Informe um e-mail válido';
      if (data.name.trim().split(' ').length < 2) e.name = 'Informe nome e sobrenome';
      if (data.cpf.replace(/\D/g, '').length !== 11) e.cpf = 'CPF deve ter 11 dígitos';
      if (data.phone.replace(/\D/g, '').length < 10) e.phone = 'Telefone inválido';
    }
    if (s === 2) {
      if (data.zip.replace(/\D/g, '').length !== 8) e.zip = 'CEP inválido';
      (['street', 'number', 'district', 'city', 'state'] as const).forEach((k) => { if (!data[k].trim()) e[k] = 'Obrigatório'; });
    }
    if (s === 4 && method === 'credit') {
      if (card.number.replace(/\D/g, '').length !== 16) e.cardNumber = 'Número do cartão inválido';
      if (!card.name.trim()) e.cardName = 'Nome impresso obrigatório';
      if (!/^\d{2}\/\d{2}$/.test(card.exp)) e.cardExp = 'Use MM/AA';
      if (card.cvv.length < 3) e.cardCvv = 'CVV inválido';
    }
    setErrors(e);
    if (Object.keys(e).length) toast.error('Verifique os campos destacados');
    return !Object.keys(e).length;
  };

  const next = () => { if (validate(step)) setStep((s) => Math.min(4, s + 1)); };

  const finish = () => {
    if (!validate(4)) return;
    setLoading(true);
    setTimeout(() => {
      const order = createOrder({
        channel: 'online',
        customerId: me?.id ?? null,
        customerName: data.name,
        items: cart.lines.map((l) => ({ productId: l.productId, name: l.product.name, image: l.product.images[0], sku: l.product.sku, qty: l.qty, price: l.unit, discount: 0, size: l.size, color: l.color })),
        subtotal: cart.subtotal,
        discount: Math.round((cart.discount + pixOff) * 100) / 100,
        shipping,
        total: Math.round(total * 100) / 100,
        payments: [{ method, amount: Math.round(total * 100) / 100, installments: method === 'credit' ? Number(card.installments) : undefined }],
        shippingMethod: q?.name,
        carrier: q?.carrier,
        coupon: cart.coupon?.code,
        address: { id: 'checkout', label: 'Entrega', recipient: data.name, zip: data.zip, street: data.street, number: data.number, complement: data.complement, district: data.district, city: data.city, state: data.state },
      });
      clearCart();
      nav(`/loja/pedido-confirmado/${order.id}`);
    }, 1400);
  };

  const applyCoupon = () => {
    const v = validateCoupon(code, coupons, cart.subtotal);
    if (!v.ok) return toast.error('Cupom inválido', v.error);
    setCoupon(v.coupon.code); setCode(''); toast.success('Cupom aplicado', v.coupon.description);
  };

  return (
    <div className="min-h-screen bg-mist">
      <header className="border-b border-line bg-white">
        <div className="container-x flex h-20 items-center justify-between">
          <Link to="/loja/carrinho" className="flex items-center gap-1 text-sm text-graphite hover:text-ink"><ChevronLeft className="h-4 w-4" /> <span className="hidden sm:inline">Voltar ao carrinho</span></Link>
          <Link to="/loja"><StoreLogo small /></Link>
          <span className="flex items-center gap-1.5 text-xs text-graphite"><Lock className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Compra 100% segura</span></span>
        </div>
      </header>

      <div className="container-x py-8">
        <ol className="mx-auto mb-10 flex max-w-2xl items-center">
          {STEPS.map((s, i) => (
            <li key={s.id} className="flex flex-1 items-center last:flex-none">
              <button onClick={() => s.id < step && setStep(s.id)} className="flex flex-col items-center gap-2">
                <span className={cn('flex h-10 w-10 items-center justify-center rounded-full border-2 transition', step > s.id ? 'border-ink bg-ink text-white' : step === s.id ? 'border-ink bg-white text-ink' : 'border-line bg-white text-neutral-400')}>
                  {step > s.id ? <Check className="h-4 w-4" /> : <s.icon className="h-4 w-4" />}
                </span>
                <span className={cn('hidden text-xs font-medium sm:block', step >= s.id ? 'text-ink' : 'text-neutral-400')}>{s.label}</span>
              </button>
              {i < STEPS.length - 1 && <span className={cn('mx-2 h-0.5 flex-1 rounded transition sm:-mt-6', step > s.id ? 'bg-ink' : 'bg-line')} />}
            </li>
          ))}
        </ol>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1fr_400px]">
          <div className="min-w-0 rounded-2xl border border-line bg-white p-5 shadow-soft sm:p-8">
            {step === 1 && (
              <div className="animate-fadeUp">
                <h2 className="text-xl font-semibold">Identificação</h2>
                <p className="mt-1 text-sm text-graphite">{me ? <>Olá, <b>{me.name.split(' ')[0]}</b>! Confirme seus dados.</> : <>Já é cliente? <Link to="/loja/entrar?next=/loja/checkout" className="font-medium text-ink underline">Entre na sua conta</Link> para agilizar.</>}</p>
                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <Field label="E-mail" error={errors.email} required className="sm:col-span-2"><Input type="email" value={data.email} onChange={(e) => set('email', e.target.value)} invalid={!!errors.email} placeholder="voce@email.com" /></Field>
                  <Field label="Nome completo" error={errors.name} required className="sm:col-span-2"><Input value={data.name} onChange={(e) => set('name', e.target.value)} invalid={!!errors.name} /></Field>
                  <Field label="CPF" error={errors.cpf} required><Input value={data.cpf} onChange={(e) => set('cpf', maskCpf(e.target.value))} invalid={!!errors.cpf} placeholder="000.000.000-00" /></Field>
                  <Field label="Celular" error={errors.phone} required><Input value={data.phone} onChange={(e) => set('phone', maskPhone(e.target.value))} invalid={!!errors.phone} placeholder="(11) 90000-0000" /></Field>
                </div>
              </div>
            )}
            {step === 2 && (
              <div className="animate-fadeUp">
                <h2 className="text-xl font-semibold">Endereço de entrega</h2>
                {me && me.addresses.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-2">
                    {me.addresses.map((a) => (
                      <button key={a.id} onClick={() => setData((d) => ({ ...d, zip: a.zip, street: a.street, number: a.number, complement: a.complement ?? '', district: a.district, city: a.city, state: a.state }))} className="rounded-lg border border-line px-3 py-2 text-left text-xs hover:border-ink">
                        <b>{a.label}</b><br />{a.street}, {a.number}
                      </button>
                    ))}
                  </div>
                )}
                <div className="mt-6 grid gap-4 sm:grid-cols-6">
                  <Field label="CEP" error={errors.zip} required className="sm:col-span-2" hint="Digite para preencher automaticamente"><Input value={data.zip} onChange={(e) => lookupCep(e.target.value)} invalid={!!errors.zip} placeholder="00000-000" /></Field>
                  <Field label="Rua" error={errors.street} required className="sm:col-span-4"><Input value={data.street} onChange={(e) => set('street', e.target.value)} invalid={!!errors.street} /></Field>
                  <Field label="Número" error={errors.number} required className="sm:col-span-2"><Input value={data.number} onChange={(e) => set('number', e.target.value)} invalid={!!errors.number} /></Field>
                  <Field label="Complemento" className="sm:col-span-4"><Input value={data.complement} onChange={(e) => set('complement', e.target.value)} placeholder="Apto, bloco..." /></Field>
                  <Field label="Bairro" error={errors.district} required className="sm:col-span-2"><Input value={data.district} onChange={(e) => set('district', e.target.value)} invalid={!!errors.district} /></Field>
                  <Field label="Cidade" error={errors.city} required className="sm:col-span-3"><Input value={data.city} onChange={(e) => set('city', e.target.value)} invalid={!!errors.city} /></Field>
                  <Field label="UF" error={errors.state} required className="sm:col-span-1"><Input value={data.state} maxLength={2} onChange={(e) => set('state', e.target.value.toUpperCase())} invalid={!!errors.state} /></Field>
                </div>
              </div>
            )}
            {step === 3 && (
              <div className="animate-fadeUp">
                <h2 className="text-xl font-semibold">Modalidade de entrega</h2>
                <p className="mt-1 text-sm text-graphite">Entrega para {data.street}, {data.number} — {data.city}/{data.state} · CEP {data.zip}</p>
                <div className="mt-6 space-y-3">
                  {quotes.map((x) => {
                    const price = cart.freeShipping && x.id === 'eco' ? 0 : x.price;
                    return (
                      <label key={x.id} className={cn('flex cursor-pointer items-center justify-between rounded-xl border p-4 transition', ship === x.id ? 'border-ink bg-mist ring-1 ring-ink' : 'border-line hover:border-neutral-400')}>
                        <span className="flex items-center gap-3">
                          <input type="radio" checked={ship === x.id} onChange={() => setShip(x.id)} className="accent-ink" />
                          <span><b className="text-sm font-semibold">{x.name}</b><span className="block text-xs text-graphite">{x.carrier} · {x.days}</span></span>
                        </span>
                        <span className={cn('text-sm font-semibold', price === 0 && 'text-emerald-700')}>{price === 0 ? 'Grátis' : brl(price)}</span>
                      </label>
                    );
                  })}
                </div>
              </div>
            )}
            {step === 4 && (
              <div className="animate-fadeUp">
                <h2 className="text-xl font-semibold">Forma de pagamento</h2>
                <div className="mt-5 grid grid-cols-3 gap-3">
                  {([['pix', QrCode, 'PIX', `${pixDiscount}% off`], ['credit', CreditCard, 'Cartão', 'até 10x'], ['boleto', FileText, 'Boleto', '1 dia útil']] as const).map(([id, I, l, d]) => (
                    <button key={id} onClick={() => setMethod(id)} className={cn('rounded-xl border p-4 text-center transition', method === id ? 'border-ink bg-ink text-white' : 'border-line hover:border-ink')}>
                      <I className="mx-auto h-6 w-6" />
                      <p className="mt-2 text-sm font-semibold">{l}</p>
                      <p className={cn('text-[11px]', method === id ? 'text-gold-light' : 'text-graphite')}>{d}</p>
                    </button>
                  ))}
                </div>
                <div className="mt-6">
                  {method === 'pix' && (
                    <div className="flex flex-col items-center gap-5 rounded-xl bg-mist p-6 sm:flex-row">
                      <FakeQr />
                      <div className="text-sm">
                        <p className="font-semibold">Pague com PIX e ganhe {pixDiscount}% de desconto</p>
                        <p className="mt-1 text-graphite">Após finalizar, o QR Code e o código copia-e-cola serão exibidos. A aprovação é imediata.</p>
                        <p className="mt-3 text-lg font-semibold text-emerald-700">{brl(total)}</p>
                      </div>
                    </div>
                  )}
                  {method === 'credit' && (
                    <div className="grid gap-5 sm:grid-cols-[1fr_260px]">
                      <div className="grid gap-4 sm:grid-cols-2">
                        <Field label="Número do cartão" error={errors.cardNumber} className="sm:col-span-2"><Input value={card.number} onChange={(e) => setCard({ ...card, number: maskCard(e.target.value) })} placeholder="0000 0000 0000 0000" invalid={!!errors.cardNumber} /></Field>
                        <Field label="Nome impresso" error={errors.cardName} className="sm:col-span-2"><Input value={card.name} onChange={(e) => setCard({ ...card, name: e.target.value.toUpperCase() })} invalid={!!errors.cardName} /></Field>
                        <Field label="Validade" error={errors.cardExp}><Input value={card.exp} onChange={(e) => setCard({ ...card, exp: e.target.value.replace(/\D/g, '').slice(0, 4).replace(/(\d{2})(\d)/, '$1/$2') })} placeholder="MM/AA" invalid={!!errors.cardExp} /></Field>
                        <Field label="CVV" error={errors.cardCvv}><Input value={card.cvv} onChange={(e) => setCard({ ...card, cvv: e.target.value.replace(/\D/g, '').slice(0, 4) })} placeholder="123" invalid={!!errors.cardCvv} /></Field>
                        <Field label="Parcelamento" className="sm:col-span-2">
                          <Select value={card.installments} onChange={(e) => setCard({ ...card, installments: e.target.value })}>
                            {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => <option key={n} value={n}>{n}x de {brl(total / n)} sem juros</option>)}
                          </Select>
                        </Field>
                      </div>
                      <div className="relative hidden h-40 overflow-hidden rounded-2xl bg-gradient-to-br from-ink via-ink-700 to-graphite p-5 text-white shadow-lift sm:block">
                        <div className="absolute -right-10 -top-10 h-32 w-32 rounded-full bg-gold/30 blur-2xl" />
                        <p className="text-[10px] tracking-[0.3em] text-gold-light">CUSTOMSTORE CARD · DEMO</p>
                        <p className="mt-8 font-mono text-base tracking-widest">{card.number || '•••• •••• •••• ••••'}</p>
                        <div className="mt-3 flex justify-between text-[10px] uppercase text-white/70"><span>{card.name || 'NOME DO TITULAR'}</span><span>{card.exp || 'MM/AA'}</span></div>
                      </div>
                    </div>
                  )}
                  {method === 'boleto' && (
                    <div className="rounded-xl bg-mist p-6 text-sm">
                      <p className="font-semibold">Boleto bancário</p>
                      <p className="mt-1 text-graphite">O boleto será gerado após a finalização e vence em 1 dia útil. O pedido é liberado após a compensação (até 2 dias úteis).</p>
                    </div>
                  )}
                </div>
                <DemoNotice className="mt-6">Pagamento simulado — nenhuma transação financeira real será realizada.</DemoNotice>
              </div>
            )}

            <div className="mt-8 flex items-center justify-between border-t border-line pt-6">
              {step > 1 ? <Button variant="ghost" onClick={() => setStep(step - 1)}>Voltar</Button> : <span />}
              {step < 4 ? <Button onClick={next} size="lg">Continuar</Button> : <Button onClick={finish} loading={loading} size="lg" variant="gold" icon={<Lock className="h-4 w-4" />}>Finalizar compra · {brl(total)}</Button>}
            </div>
          </div>

          <aside className="h-fit rounded-2xl border border-line bg-white p-6 shadow-soft lg:sticky lg:top-6">
            <h3 className="font-semibold">Resumo da compra</h3>
            <ul className="mt-4 max-h-72 space-y-4 overflow-y-auto pr-1 scrollbar-thin">
              {cart.lines.map((l) => (
                <li key={l.key} className="flex gap-3">
                  <div className="relative h-16 w-14 shrink-0 overflow-hidden rounded-lg bg-mist">
                    <img src={l.product.images[0]} className="h-full w-full object-cover" alt="" />
                    <span className="absolute -right-0 -top-0 flex h-5 w-5 items-center justify-center rounded-bl-lg bg-ink text-[10px] text-white">{l.qty}</span>
                  </div>
                  <div className="min-w-0 flex-1 text-sm">
                    <p className="truncate font-medium">{l.product.name}</p>
                    <p className="text-xs text-graphite">{[l.size, l.color].filter(Boolean).join(' · ')}</p>
                  </div>
                  <span className="text-sm font-medium">{brl(l.total)}</span>
                </li>
              ))}
            </ul>
            <div className="mt-5 border-t border-line pt-4">
              {cart.coupon ? (
                <div className="flex items-center justify-between rounded-lg bg-emerald-50 px-3 py-2 text-sm text-emerald-700"><span className="flex items-center gap-2"><Tag className="h-4 w-4" />{cart.coupon.code}</span><button onClick={() => setCoupon(null)}><X className="h-4 w-4" /></button></div>
              ) : (
                <div className="flex gap-2"><Input value={code} onChange={(e) => setCode(e.target.value.toUpperCase())} placeholder="Cupom de desconto" className="h-10" /><Button variant="secondary" className="h-10" onClick={applyCoupon}>Aplicar</Button></div>
              )}
            </div>
            <dl className="mt-4 space-y-2 text-sm">
              <div className="flex justify-between"><dt className="text-graphite">Subtotal</dt><dd>{brl(cart.subtotal)}</dd></div>
              {cart.discount > 0 && <div className="flex justify-between text-emerald-700"><dt>Cupom</dt><dd>- {brl(cart.discount)}</dd></div>}
              {pixOff > 0 && <div className="flex justify-between text-emerald-700"><dt>Desconto PIX ({pixDiscount}%)</dt><dd>- {brl(pixOff)}</dd></div>}
              <div className="flex justify-between"><dt className="text-graphite">Frete {q && step >= 3 ? `(${q.name})` : ''}</dt><dd>{step >= 3 && q ? (shipping ? brl(shipping) : <span className="text-emerald-700">Grátis</span>) : '—'}</dd></div>
              <div className="flex items-baseline justify-between border-t border-line pt-3"><dt className="font-semibold">Total</dt><dd className="text-2xl font-semibold">{brl(total)}</dd></div>
            </dl>
            <p className="mt-4 flex items-center gap-2 text-xs text-graphite"><ShieldCheck className="h-4 w-4 text-emerald-600" /> Seus dados estão protegidos (demonstração).</p>
          </aside>
        </div>
      </div>
    </div>
  );
}

export function FakeQr({ size = 140, seed = 7 }: { size?: number; seed?: number }) {
  const cells = 25;
  const on = (x: number, y: number) => {
    const finder = (cx: number, cy: number) => x >= cx && x < cx + 7 && y >= cy && y < cy + 7 && (x === cx || x === cx + 6 || y === cy || y === cy + 6 || (x >= cx + 2 && x <= cx + 4 && y >= cy + 2 && y <= cy + 4));
    if (finder(0, 0) || finder(18, 0) || finder(0, 18)) return true;
    if ((x < 8 && y < 8) || (x > 16 && y < 8) || (x < 8 && y > 16)) return false;
    return ((x * 31 + y * 17 + x * y * seed) % 7) < 3;
  };
  return (
    <svg width={size} height={size} viewBox={`0 0 ${cells} ${cells}`} className="shrink-0 rounded-lg bg-white p-2 shadow-sm">
      {Array.from({ length: cells * cells }, (_, i) => { const x = i % cells, y = Math.floor(i / cells); return on(x, y) ? <rect key={i} x={x} y={y} width={1} height={1} fill="#0e0e10" /> : null; })}
    </svg>
  );
}
