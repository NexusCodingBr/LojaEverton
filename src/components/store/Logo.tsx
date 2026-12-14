import { cn } from '@/lib/utils';

/** Logo da loja: selo + assinatura “CUSTOM Store”. */
export function StoreLogo({ className, light, small }: { className?: string; light?: boolean; small?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-2', className)}>
      <CustomStoreBadge size={small ? 30 : 40} />
      <span className="flex flex-col leading-none">
        <span className={cn('font-brand tracking-wide', small ? 'text-[15px]' : 'text-[20px] sm:text-[22px]', light ? 'text-white' : 'text-ink')}>CUSTOM</span>
        <span className={cn('-mt-1 self-end font-script', small ? 'text-[15px]' : 'text-[19px] sm:text-[21px]', light ? 'text-gold-light' : 'text-gold-dark')}>Store</span>
      </span>
    </span>
  );
}

/** Selo da marca CustomStore — usa a mesma imagem do favicon (public/favicon.png). */
export function CustomStoreBadge({ size = 40, className }: { size?: number; className?: string }) {
  return (
    <img
      src="/favicon.png"
      alt="CustomStore"
      width={size}
      height={size}
      style={{ width: size, height: size }}
      className={cn('shrink-0 rounded-full object-cover', className)}
      draggable={false}
    />
  );
}

/** Marca da plataforma: selo + assinatura “CUSTOM Store”. */
export function ProLogo({ className, collapsed, light = true }: { className?: string; collapsed?: boolean; light?: boolean }) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <CustomStoreBadge size={40} />
      {!collapsed && (
        <span className="relative flex flex-col leading-none">
          <span className={cn('font-brand text-[19px] tracking-wide', light ? 'text-white' : 'text-ink')}>CUSTOM</span>
          <span className={cn('-mt-1 self-end pr-0.5 font-script text-[19px]', light ? 'text-gold-light' : 'text-gold-dark')}>Store</span>
        </span>
      )}
    </span>
  );
}
