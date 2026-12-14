import { forwardRef, useEffect, useState, type ButtonHTMLAttributes, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from 'react';
import { createPortal } from 'react-dom';
import { AlertTriangle, CheckCircle2, ChevronDown, Info, Loader2, Star, X, XCircle, ArrowUpRight, ArrowDownRight, Inbox } from 'lucide-react';
import { cn } from '@/lib/utils';
import { useToasts } from '@/store/toast';

/* ---------------- Button ---------------- */
type BtnVariant = 'primary' | 'secondary' | 'ghost' | 'gold' | 'danger' | 'outline' | 'light';
type BtnSize = 'xs' | 'sm' | 'md' | 'lg';
export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> { variant?: BtnVariant; size?: BtnSize; loading?: boolean; icon?: ReactNode; block?: boolean }

const variants: Record<BtnVariant, string> = {
  primary: 'bg-ink text-white hover:bg-ink-700 shadow-sm',
  secondary: 'bg-mist text-ink hover:bg-line',
  ghost: 'text-ink hover:bg-mist',
  gold: 'bg-gold text-white hover:bg-gold-dark shadow-sm',
  danger: 'bg-red-600 text-white hover:bg-red-700',
  outline: 'border border-line bg-white text-ink hover:border-ink',
  light: 'bg-white text-ink hover:bg-white/90 shadow-sm',
};
const sizes: Record<BtnSize, string> = {
  xs: 'h-7 px-2.5 text-xs gap-1 rounded-md',
  sm: 'h-9 px-3.5 text-sm gap-1.5 rounded-lg',
  md: 'h-11 px-5 text-sm gap-2 rounded-lg',
  lg: 'h-13 px-7 py-3.5 text-[15px] gap-2 rounded-xl',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(({ variant = 'primary', size = 'md', loading, icon, block, className, children, disabled, ...rest }, ref) => (
  <button
    ref={ref}
    disabled={disabled || loading}
    className={cn('inline-flex select-none items-center justify-center font-medium transition-all duration-200 active:scale-[.98] disabled:cursor-not-allowed disabled:opacity-50', variants[variant], sizes[size], block && 'w-full', className)}
    {...rest}
  >
    {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : icon}
    {children}
  </button>
));
Button.displayName = 'Button';

export const IconButton = ({ className, label, children, ...rest }: ButtonHTMLAttributes<HTMLButtonElement> & { label: string }) => (
  <button aria-label={label} title={label} className={cn('inline-flex h-9 w-9 items-center justify-center rounded-lg text-graphite transition hover:bg-mist hover:text-ink', className)} {...rest}>
    {children}
  </button>
);

/* ---------------- Inputs ---------------- */
interface FieldProps { label?: string; error?: string; hint?: string; className?: string; children: ReactNode; required?: boolean }
export const Field = ({ label, error, hint, className, children, required }: FieldProps) => (
  <div className={className}>
    {label && <label className="label">{label}{required && <span className="text-gold"> *</span>}</label>}
    {children}
    {error ? <p className="mt-1 text-xs text-red-600">{error}</p> : hint ? <p className="mt-1 text-xs text-neutral-400">{hint}</p> : null}
  </div>
);

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean; leading?: ReactNode }>(({ className, invalid, leading, ...rest }, ref) =>
  leading ? (
    <div className="relative">
      <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-neutral-400">{leading}</span>
      <input ref={ref} className={cn('input pl-9', invalid && 'input-error', className)} {...rest} />
    </div>
  ) : (
    <input ref={ref} className={cn('input', invalid && 'input-error', className)} {...rest} />
  ),
);
Input.displayName = 'Input';

export const Select = ({ className, children, ...rest }: SelectHTMLAttributes<HTMLSelectElement>) => (
  <div className="relative">
    <select className={cn('input appearance-none pr-9', className)} {...rest}>{children}</select>
    <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
  </div>
);

export const Textarea = ({ className, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement>) => <textarea className={cn('input min-h-[96px] resize-y', className)} {...rest} />;

export const Switch = ({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label?: string }) => (
  <button type="button" onClick={() => onChange(!checked)} className="inline-flex items-center gap-2.5 text-sm" role="switch" aria-checked={checked}>
    <span className={cn('relative h-5 w-9 rounded-full transition-colors', checked ? 'bg-ink' : 'bg-neutral-300')}>
      <span className={cn('absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-all', checked ? 'left-[18px]' : 'left-0.5')} />
    </span>
    {label && <span className="text-ink">{label}</span>}
  </button>
);

export const Checkbox = ({ checked, onChange, label, className }: { checked: boolean; onChange: (v: boolean) => void; label: ReactNode; className?: string }) => (
  <label className={cn('flex cursor-pointer items-center gap-2.5 text-sm text-ink', className)}>
    <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} className="h-4 w-4 rounded border-line accent-ink" />
    {label}
  </label>
);

/* ---------------- Badge ---------------- */
type Tone = 'neutral' | 'green' | 'amber' | 'red' | 'blue' | 'gold' | 'dark' | 'violet';
const tones: Record<Tone, string> = {
  neutral: 'bg-mist text-graphite ring-line',
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  amber: 'bg-amber-50 text-amber-700 ring-amber-200',
  red: 'bg-red-50 text-red-700 ring-red-200',
  blue: 'bg-sky-50 text-sky-700 ring-sky-200',
  gold: 'bg-gold-soft text-gold-dark ring-gold-light',
  dark: 'bg-ink text-white ring-ink',
  violet: 'bg-violet-50 text-violet-700 ring-violet-200',
};
export const Badge = ({ tone = 'neutral', children, className, dot }: { tone?: Tone; children: ReactNode; className?: string; dot?: boolean }) => (
  <span className={cn('inline-flex items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 py-0.5 text-[11px] font-medium ring-1 ring-inset', tones[tone], className)}>
    {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
    {children}
  </span>
);

/* ---------------- Card ---------------- */
export const Card = ({ className, children, title, action, subtitle, padded = true }: { className?: string; children: ReactNode; title?: ReactNode; subtitle?: ReactNode; action?: ReactNode; padded?: boolean }) => (
  <div className={cn('card min-w-0 shadow-soft', className)}>
    {(title || action) && (
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-line px-5 py-4">
        <div>
          {title && <h3 className="text-[15px] font-semibold text-ink">{title}</h3>}
          {subtitle && <p className="mt-0.5 text-xs text-graphite">{subtitle}</p>}
        </div>
        {action}
      </div>
    )}
    <div className={cn(padded ? 'p-5' : 'overflow-x-auto')}>{children}</div>
  </div>
);

/* ---------------- Stat ---------------- */
export const StatCard = ({ label, value, delta, icon, hint, tone = 'neutral', invert }: { label: string; value: ReactNode; delta?: number; icon?: ReactNode; hint?: ReactNode; tone?: 'neutral' | 'gold' | 'dark'; invert?: boolean }) => {
  const up = (delta ?? 0) >= 0;
  const good = invert ? !up : up;
  return (
    <div className={cn('group relative overflow-hidden rounded-2xl border p-5 shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift', tone === 'dark' ? 'border-ink bg-ink text-white' : tone === 'gold' ? 'border-gold-light bg-gradient-to-br from-gold-soft to-white' : 'border-line bg-white')}>
      <div className="flex items-start justify-between">
        <p className={cn('text-xs font-medium', tone === 'dark' ? 'text-white/60' : 'text-graphite')}>{label}</p>
        {icon && <span className={cn('flex h-9 w-9 items-center justify-center rounded-xl', tone === 'dark' ? 'bg-white/10 text-gold-light' : 'bg-mist text-ink')}>{icon}</span>}
      </div>
      <p className="mt-2 text-[22px] font-semibold tracking-tight sm:text-2xl">{value}</p>
      <div className="mt-1.5 flex items-center gap-2 text-xs">
        {delta !== undefined && Number.isFinite(delta) && (
          <span className={cn('inline-flex items-center gap-0.5 font-medium', good ? 'text-emerald-600' : 'text-red-500', tone === 'dark' && (good ? 'text-emerald-400' : 'text-red-400'))}>
            {up ? <ArrowUpRight className="h-3.5 w-3.5" /> : <ArrowDownRight className="h-3.5 w-3.5" />}
            {Math.abs(delta).toFixed(1)}%
          </span>
        )}
        {hint && <span className={tone === 'dark' ? 'text-white/50' : 'text-neutral-400'}>{hint}</span>}
      </div>
    </div>
  );
};

/* ---------------- Modal / Drawer ---------------- */
export function Modal({ open, onClose, title, subtitle, children, footer, size = 'md' }: { open: boolean; onClose: () => void; title?: ReactNode; subtitle?: ReactNode; children: ReactNode; footer?: ReactNode; size?: 'sm' | 'md' | 'lg' | 'xl' | 'full' }) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', h);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', h); document.body.style.overflow = ''; };
  }, [open, onClose]);
  if (!open) return null;
  const w = { sm: 'max-w-md', md: 'max-w-xl', lg: 'max-w-3xl', xl: 'max-w-5xl', full: 'max-w-[1200px]' }[size];
  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-end justify-center p-0 sm:items-center sm:p-4">
      <div className="absolute inset-0 animate-fadeIn bg-ink/50 backdrop-blur-[2px]" onClick={onClose} />
      <div className={cn('relative flex max-h-[94vh] w-full animate-scaleIn flex-col overflow-hidden rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl', w)}>
        {title && (
          <div className="flex items-start justify-between gap-4 border-b border-line px-6 py-4">
            <div>
              <h3 className="text-base font-semibold">{title}</h3>
              {subtitle && <p className="mt-0.5 text-xs text-graphite">{subtitle}</p>}
            </div>
            <IconButton label="Fechar" onClick={onClose}><X className="h-4 w-4" /></IconButton>
          </div>
        )}
        <div className="flex-1 overflow-y-auto px-6 py-5 scrollbar-thin">{children}</div>
        {footer && <div className="flex flex-wrap items-center justify-end gap-2 border-t border-line bg-mist/50 px-6 py-3.5">{footer}</div>}
      </div>
    </div>,
    document.body,
  );
}

export function Drawer({ open, onClose, title, children, footer, side = 'right', width = 'max-w-md' }: { open: boolean; onClose: () => void; title?: ReactNode; children: ReactNode; footer?: ReactNode; side?: 'right' | 'left'; width?: string }) {
  useEffect(() => {
    if (!open) return;
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', h);
    document.body.style.overflow = 'hidden';
    return () => { window.removeEventListener('keydown', h); document.body.style.overflow = ''; };
  }, [open, onClose]);
  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-[70]">
      <div className="absolute inset-0 animate-fadeIn bg-ink/40" onClick={onClose} />
      <aside className={cn('absolute top-0 flex h-full w-full flex-col bg-white shadow-2xl', width, side === 'right' ? 'right-0 animate-slideIn' : 'left-0 animate-fadeIn')}>
        {title && (
          <div className="flex items-center justify-between border-b border-line px-5 py-4">
            <div className="text-base font-semibold">{title}</div>
            <IconButton label="Fechar" onClick={onClose}><X className="h-4 w-4" /></IconButton>
          </div>
        )}
        <div className="flex-1 overflow-y-auto scrollbar-thin">{children}</div>
        {footer && <div className="border-t border-line p-5">{footer}</div>}
      </aside>
    </div>,
    document.body,
  );
}

export function ConfirmDialog({ open, onClose, onConfirm, title, description, confirmLabel = 'Confirmar', danger = true }: { open: boolean; onClose: () => void; onConfirm: () => void; title: string; description?: ReactNode; confirmLabel?: string; danger?: boolean }) {
  return (
    <Modal open={open} onClose={onClose} size="sm">
      <div className="flex gap-4">
        <span className={cn('flex h-11 w-11 shrink-0 items-center justify-center rounded-full', danger ? 'bg-red-50 text-red-600' : 'bg-gold-soft text-gold-dark')}>
          <AlertTriangle className="h-5 w-5" />
        </span>
        <div>
          <h3 className="font-semibold">{title}</h3>
          {description && <p className="mt-1 text-sm text-graphite">{description}</p>}
        </div>
      </div>
      <div className="mt-6 flex justify-end gap-2">
        <Button variant="outline" size="sm" onClick={onClose}>Cancelar</Button>
        <Button variant={danger ? 'danger' : 'primary'} size="sm" onClick={() => { onConfirm(); onClose(); }}>{confirmLabel}</Button>
      </div>
    </Modal>
  );
}

/* ---------------- Tabs ---------------- */
export function Tabs<T extends string>({ tabs, value, onChange, className, variant = 'line' }: { tabs: { id: T; label: ReactNode; count?: number }[]; value: T; onChange: (v: T) => void; className?: string; variant?: 'line' | 'pill' }) {
  return (
    <div className={cn('no-scrollbar flex gap-1 overflow-x-auto', variant === 'line' && 'border-b border-line', variant === 'pill' && 'rounded-xl bg-mist p-1', className)}>
      {tabs.map((t) => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          className={cn(
            'inline-flex shrink-0 items-center gap-2 whitespace-nowrap text-sm font-medium transition',
            variant === 'line' && cn('-mb-px border-b-2 px-3 py-2.5', value === t.id ? 'border-ink text-ink' : 'border-transparent text-graphite hover:text-ink'),
            variant === 'pill' && cn('rounded-lg px-3 py-1.5', value === t.id ? 'bg-white text-ink shadow-sm' : 'text-graphite hover:text-ink'),
          )}
        >
          {t.label}
          {t.count !== undefined && <span className={cn('rounded-full px-1.5 text-[10px]', value === t.id ? 'bg-ink text-white' : 'bg-line text-graphite')}>{t.count}</span>}
        </button>
      ))}
    </div>
  );
}

/* ---------------- Stars ---------------- */
export const Stars = ({ value, size = 14, className }: { value: number; size?: number; className?: string }) => (
  <span className={cn('inline-flex items-center gap-0.5', className)}>
    {[1, 2, 3, 4, 5].map((i) => (
      <Star key={i} style={{ width: size, height: size }} className={i <= Math.round(value) ? 'fill-gold text-gold' : 'fill-line text-line'} />
    ))}
  </span>
);

/* ---------------- Empty ---------------- */
export const Empty = ({ title, description, action, icon }: { title: string; description?: string; action?: ReactNode; icon?: ReactNode }) => (
  <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
    <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-mist text-graphite">{icon ?? <Inbox className="h-6 w-6" />}</span>
    <h4 className="font-semibold">{title}</h4>
    {description && <p className="mt-1 max-w-sm text-sm text-graphite">{description}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);

/* ---------------- Avatar ---------------- */
export const Avatar = ({ name, size = 36, className }: { name: string; size?: number; className?: string }) => {
  const initials = name.split(' ').filter(Boolean).slice(0, 2).map((n) => n[0]).join('').toUpperCase();
  const hues = ['#0e0e10', '#3a3a40', '#8f7240', '#4a4a52', '#5b3a24', '#1f4b55'];
  const bg = hues[name.length % hues.length];
  return (
    <span className={cn('inline-flex shrink-0 items-center justify-center rounded-full font-medium text-white', className)} style={{ width: size, height: size, background: bg, fontSize: size * 0.36 }}>
      {initials}
    </span>
  );
};

/* ---------------- Demo badge ---------------- */
export const DemoNotice = ({ children, className }: { children?: ReactNode; className?: string }) => (
  <div className={cn('flex items-center gap-2 rounded-xl border border-gold-light bg-gold-soft px-4 py-2.5 text-xs text-gold-dark', className)}>
    <Info className="h-4 w-4 shrink-0" />
    <span>{children ?? 'Ambiente de demonstração — todos os números, clientes e transações são fictícios.'}</span>
  </div>
);

/* ---------------- Toasts ---------------- */
export function Toaster() {
  const { toasts, dismiss } = useToasts();
  return createPortal(
    <div className="pointer-events-none fixed bottom-4 right-4 z-[100] flex w-[calc(100%-2rem)] max-w-sm flex-col gap-2 sm:bottom-6 sm:right-6">
      {toasts.map((t) => (
        <div key={t.id} className="pointer-events-auto flex animate-fadeUp items-start gap-3 rounded-xl border border-line bg-white p-4 shadow-lift">
          {t.kind === 'success' ? <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" /> : t.kind === 'error' ? <XCircle className="h-5 w-5 shrink-0 text-red-600" /> : <Info className="h-5 w-5 shrink-0 text-gold" />}
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold">{t.title}</p>
            {t.body && <p className="mt-0.5 text-xs text-graphite">{t.body}</p>}
          </div>
          <button onClick={() => dismiss(t.id)} className="text-neutral-400 hover:text-ink"><X className="h-4 w-4" /></button>
        </div>
      ))}
    </div>,
    document.body,
  );
}

/* ---------------- Dropdown ---------------- */
export function Dropdown({ trigger, children, align = 'right', width = 'w-56' }: { trigger: (open: boolean) => ReactNode; children: (close: () => void) => ReactNode; align?: 'left' | 'right'; width?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="relative">
      <div onClick={() => setOpen((v) => !v)}>{trigger(open)}</div>
      {open && (
        <>
          <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
          <div className={cn('absolute z-50 mt-2 animate-scaleIn overflow-hidden rounded-xl border border-line bg-white py-1.5 shadow-lift', width, align === 'right' ? 'right-0' : 'left-0')}>
            {children(() => setOpen(false))}
          </div>
        </>
      )}
    </div>
  );
}

export const MenuItem = ({ icon, children, onClick, danger }: { icon?: ReactNode; children: ReactNode; onClick?: () => void; danger?: boolean }) => (
  <button onClick={onClick} className={cn('flex w-full items-center gap-2.5 px-3.5 py-2 text-left text-sm transition hover:bg-mist', danger ? 'text-red-600' : 'text-ink')}>
    {icon && <span className="text-graphite [&>svg]:h-4 [&>svg]:w-4">{icon}</span>}
    {children}
  </button>
);

/* ---------------- Pagination ---------------- */
export function Pagination({ page, pages, onChange, total, label = 'registros' }: { page: number; pages: number; onChange: (p: number) => void; total: number; label?: string }) {
  if (pages <= 1) return <div className="px-4 py-3 text-xs text-graphite">{total} {label}</div>;
  return (
    <div className="flex items-center justify-between gap-3 border-t border-line px-4 py-3 text-xs text-graphite">
      <span>{total} {label} · página {page} de {pages}</span>
      <div className="flex gap-1">
        <Button size="xs" variant="outline" disabled={page <= 1} onClick={() => onChange(page - 1)}>Anterior</Button>
        <Button size="xs" variant="outline" disabled={page >= pages} onClick={() => onChange(page + 1)}>Próxima</Button>
      </div>
    </div>
  );
}

export function usePaged<T>(list: T[], size = 10) {
  const [page, setPage] = useState(1);
  const pages = Math.max(1, Math.ceil(list.length / size));
  const p = Math.min(page, pages);
  return { page: p, pages, setPage, rows: list.slice((p - 1) * size, p * size), total: list.length };
}

/* ---------------- Progress ---------------- */
export const Progress = ({ value, className, tone = 'ink' }: { value: number; className?: string; tone?: 'ink' | 'gold' | 'green' | 'red' | 'amber' }) => (
  <div className={cn('h-1.5 w-full overflow-hidden rounded-full bg-mist', className)}>
    <div className={cn('h-full rounded-full transition-all duration-700', { ink: 'bg-ink', gold: 'bg-gold', green: 'bg-emerald-500', red: 'bg-red-500', amber: 'bg-amber-500' }[tone])} style={{ width: `${Math.max(0, Math.min(100, value))}%` }} />
  </div>
);
