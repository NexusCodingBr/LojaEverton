import { useMemo } from 'react';
import { useStore } from '@/store/useStore';
import { finalPrice } from '@/lib/utils';
import type { Coupon } from '@/types';

export function validateCoupon(code: string, coupons: Coupon[], subtotal: number): { ok: true; coupon: Coupon } | { ok: false; error: string } {
  const c = coupons.find((x) => x.code.toUpperCase() === code.toUpperCase().trim());
  if (!c) return { ok: false, error: 'Cupom não encontrado' };
  if (c.status !== 'active' || new Date(c.validUntil) < new Date()) return { ok: false, error: 'Cupom expirado ou inativo' };
  if (c.maxUses && c.uses >= c.maxUses) return { ok: false, error: 'Limite de utilizações atingido' };
  if (subtotal < c.minValue) return { ok: false, error: `Válido para compras acima de R$ ${c.minValue}` };
  return { ok: true, coupon: c };
}

export function couponDiscount(c: Coupon | undefined, subtotal: number) {
  if (!c) return 0;
  if (c.type === 'percent' || c.type === 'first') return Math.round(subtotal * (c.value / 100) * 100) / 100;
  if (c.type === 'fixed') return Math.min(c.value, subtotal);
  return 0;
}

export function useCart() {
  const cart = useStore((s) => s.cart);
  const products = useStore((s) => s.products);
  const coupons = useStore((s) => s.coupons);
  const code = useStore((s) => s.cartCoupon);
  const freeAbove = useStore((s) => s.settings.freeShippingAbove);

  return useMemo(() => {
    const lines = cart
      .map((c) => {
        const p = products.find((x) => x.id === c.productId);
        return p ? { ...c, product: p, unit: finalPrice(p), total: finalPrice(p) * c.qty, savings: (p.price - finalPrice(p)) * c.qty } : null;
      })
      .filter(Boolean) as (typeof cart[number] & { product: (typeof products)[number]; unit: number; total: number; savings: number })[];
    const subtotal = lines.reduce((s, l) => s + l.total, 0);
    const savings = lines.reduce((s, l) => s + l.savings, 0);
    const count = lines.reduce((s, l) => s + l.qty, 0);
    const v = code ? validateCoupon(code, coupons, subtotal) : null;
    const coupon = v && v.ok ? v.coupon : undefined;
    const discount = couponDiscount(coupon, subtotal);
    const freeShipping = coupon?.type === 'freeship' || subtotal >= freeAbove;
    return { lines, subtotal, savings, count, coupon, discount, freeShipping, freeAbove };
  }, [cart, products, coupons, code, freeAbove]);
}

export function simulateShipping(zip: string, subtotal: number, freeAbove: number) {
  const digits = zip.replace(/\D/g, '');
  const region = Number(digits[0] ?? 0);
  const factor = region <= 1 ? 1 : region <= 3 ? 1.2 : region <= 5 ? 1.45 : 1.7;
  const free = subtotal >= freeAbove;
  return [
    { id: 'eco', name: 'Econômica', carrier: 'Correios PAC', days: `${5 + region} a ${8 + region} dias úteis`, price: free ? 0 : Math.round(19.9 * factor * 100) / 100 },
    { id: 'exp', name: 'Expressa', carrier: 'Correios SEDEX', days: `${1 + Math.ceil(region / 3)} a ${3 + Math.ceil(region / 3)} dias úteis`, price: Math.round(34.9 * factor * 100) / 100 },
    { id: 'jad', name: 'Expressa Jadlog', carrier: 'Jadlog Express', days: `${2 + Math.ceil(region / 3)} a ${4 + Math.ceil(region / 3)} dias úteis`, price: Math.round(29.9 * factor * 100) / 100 },
    ...(region <= 1 ? [{ id: 'same', name: 'Entrega no mesmo dia', carrier: 'Loggi', days: 'Hoje até 22h', price: 49.9 }] : []),
    { id: 'pick', name: 'Retirar na loja', carrier: 'CustomStore Jardins — São Paulo', days: 'Pronto em 2 horas', price: 0 },
  ];
}
