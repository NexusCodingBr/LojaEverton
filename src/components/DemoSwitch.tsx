import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, Store, Monitor, Home, RotateCcw, Sparkles, X } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { toast } from '@/store/toast';
import { ConfirmDialog } from '@/components/ui';
import { cn } from '@/lib/utils';

export function DemoSwitch() {
  const [open, setOpen] = useState(false);
  const [confirm, setConfirm] = useState(false);
  const loc = useLocation();
  const reset = useStore((s) => s.resetDemo);
  const inAdmin = loc.pathname.startsWith('/admin');
  return (
    <div className={cn('no-print fixed left-4 z-[60]', inAdmin ? 'bottom-20 lg:bottom-4' : 'bottom-4')}>
      {open && (
        <div className="mb-2 w-60 animate-fadeUp overflow-hidden rounded-2xl border border-white/10 bg-ink p-1.5 text-white shadow-2xl">
          <p className="px-3 pb-1 pt-2 text-[10px] uppercase tracking-[0.2em] text-gold">Modo demonstração</p>
          {[
            ['/', Home, 'Tela inicial'],
            ['/loja', Store, 'Loja virtual'],
            ['/admin', LayoutDashboard, 'Painel administrativo'],
            ['/admin/pdv', Monitor, 'Abrir PDV'],
          ].map(([to, I, l]) => {
            const Icon = I as typeof Home;
            return (
              <Link key={to as string} to={to as string} onClick={() => setOpen(false)} className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm hover:bg-white/10">
                <Icon className="h-4 w-4 text-white/60" /> {l as string}
              </Link>
            );
          })}
          <button onClick={() => setConfirm(true)} className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2 text-sm text-white/70 hover:bg-white/10">
            <RotateCcw className="h-4 w-4" /> Restaurar dados demo
          </button>
        </div>
      )}
      <button
        onClick={() => setOpen((v) => !v)}
        className={cn('flex items-center gap-2 rounded-full border px-3.5 py-2 max-lg:text-[11px] text-xs font-medium shadow-lift transition hover:scale-[1.03]', inAdmin ? 'border-line bg-white text-ink' : 'border-white/10 bg-ink text-white')}
      >
        {open ? <X className="h-3.5 w-3.5" /> : <Sparkles className="h-3.5 w-3.5 text-gold" />}
        {inAdmin ? 'Demo · Ir para a loja' : 'Demo · Painel admin'}
      </button>
      <ConfirmDialog
        open={confirm}
        onClose={() => setConfirm(false)}
        onConfirm={() => { reset(); toast.success('Dados demonstrativos restaurados'); setOpen(false); }}
        title="Restaurar dados demonstrativos?"
        description="Todas as alterações feitas durante a apresentação (pedidos, produtos, lançamentos) serão descartadas."
        confirmLabel="Restaurar"
      />
    </div>
  );
}
