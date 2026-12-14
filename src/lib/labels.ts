import type { OrderStatus, PaymentMethod, UserRole, CashMoveType, MovementOrigin } from '@/types';

type Tone = 'neutral' | 'green' | 'amber' | 'red' | 'blue' | 'gold' | 'dark' | 'violet';

export const ORDER_STATUS: Record<OrderStatus, { label: string; tone: Tone }> = {
  pending: { label: 'Aguardando pagamento', tone: 'amber' },
  paid: { label: 'Pago', tone: 'blue' },
  preparing: { label: 'Em separação', tone: 'violet' },
  shipped: { label: 'Enviado', tone: 'gold' },
  delivered: { label: 'Entregue', tone: 'green' },
  cancelled: { label: 'Cancelado', tone: 'red' },
};

export const PAYMENT: Record<PaymentMethod, string> = {
  pix: 'PIX', credit: 'Cartão de crédito', debit: 'Cartão de débito', boleto: 'Boleto', cash: 'Dinheiro', other: 'Outros',
};

export const ROLES: Record<UserRole, string> = {
  admin: 'Administrador', manager: 'Gerente', seller: 'Vendedor(a)', cashier: 'Operador(a) de caixa', marketing: 'Marketing',
};

export const CASH_MOVE: Record<CashMoveType, { label: string; sign: 1 | -1 | 0 }> = {
  sale_cash: { label: 'Venda em dinheiro', sign: 1 },
  sale_other: { label: 'Venda (outros meios)', sign: 0 },
  in: { label: 'Entrada manual', sign: 1 },
  suprimento: { label: 'Suprimento', sign: 1 },
  withdraw: { label: 'Retirada', sign: -1 },
  sangria: { label: 'Sangria', sign: -1 },
  refund: { label: 'Estorno', sign: -1 },
};

export const ORIGIN: Record<MovementOrigin, { label: string; tone: Tone }> = {
  online: { label: 'Loja virtual', tone: 'blue' },
  pdv: { label: 'Loja física / PDV', tone: 'gold' },
  manual: { label: 'Ajuste manual', tone: 'neutral' },
  supplier: { label: 'Entrada de fornecedor', tone: 'green' },
};

export const CHART_COLORS = ['#0e0e10', '#b8965a', '#6b6b73', '#d9c39a', '#3a3a40', '#8f7240', '#a8a8ae', '#e7dcc6', '#1f4b55', '#5b3a24'];
