import { useMemo, useState } from 'react';
import { Plus, Pencil, ShieldCheck, UserCheck, UserX, Check, Minus } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { Avatar, Badge, Button, Card, DemoNotice, StatCard, Tabs, Switch } from '@/components/ui';
import { PageHeader } from '@/components/admin/Charts';
import { brl, fdate } from '@/lib/utils';
import { ROLES } from '@/lib/labels';
import { toast } from '@/store/toast';
import { StaffModal } from './Cash';
import type { StaffUser, UserRole } from '@/types';

export const MODULES = ['Dashboard', 'Produtos e estoque', 'Pedidos', 'Clientes', 'Financeiro', 'Relatórios', 'Marketing e anúncios', 'PDV e caixa', 'Configurações', 'Usuários'] as const;
const DEFAULT_PERMS: Record<UserRole, string[]> = {
  admin: [...MODULES],
  manager: ['Dashboard', 'Produtos e estoque', 'Pedidos', 'Clientes', 'Financeiro', 'Relatórios', 'Marketing e anúncios', 'PDV e caixa'],
  seller: ['Dashboard', 'Pedidos', 'Clientes', 'PDV e caixa'],
  cashier: ['PDV e caixa', 'Clientes'],
  marketing: ['Dashboard', 'Marketing e anúncios', 'Relatórios', 'Produtos e estoque'],
};

export default function Users() {
  const staff = useStore((s) => s.staff);
  const orders = useStore((s) => s.orders);
  const upsert = useStore((s) => s.upsertStaff);
  const [tab, setTab] = useState<'users' | 'perms'>('users');
  const [edit, setEdit] = useState<StaffUser | null>(null);
  const [perms, setPerms] = useState(DEFAULT_PERMS);
  const sales = useMemo(() => {
    const since = Date.now() - 30 * 864e5; const m = new Map<string, number>();
    orders.forEach((o) => { if (o.sellerId && o.status !== 'cancelled' && new Date(o.date).getTime() >= since) m.set(o.sellerId, (m.get(o.sellerId) ?? 0) + o.total); });
    return m;
  }, [orders]);

  return (
    <div className="space-y-6">
      <PageHeader title="Usuários e permissões" subtitle="Equipe com acesso ao painel e ao PDV" actions={<Button size="sm" icon={<Plus className="h-4 w-4" />} onClick={() => setEdit({ id: '', name: '', email: '', role: 'seller', commission: 3, active: true, avatar: '', goal: 30000, lastAccess: new Date().toISOString() })}>Novo usuário</Button>} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Usuários" value={staff.length} />
        <StatCard label="Ativos" value={staff.filter((s) => s.active).length} icon={<UserCheck className="h-4 w-4" />} />
        <StatCard label="Inativos" value={staff.filter((s) => !s.active).length} icon={<UserX className="h-4 w-4" />} />
        <StatCard tone="dark" label="Perfis de acesso" value={Object.keys(ROLES).length} icon={<ShieldCheck className="h-4 w-4" />} />
      </div>
      <Tabs value={tab} onChange={setTab} tabs={[{ id: 'users', label: 'Usuários' }, { id: 'perms', label: 'Permissões por perfil' }]} />
      {tab === 'users' ? (
        <Card padded={false}>
          <div className="overflow-x-auto">
            <table className="table-x w-full min-w-[760px]">
              <thead className="bg-mist/50"><tr><th>Usuário</th><th>Perfil</th><th>Comissão</th><th>Vendas 30d</th><th>Último acesso</th><th>Ativo</th><th /></tr></thead>
              <tbody>{staff.map((u) => (
                <tr key={u.id}>
                  <td><div className="flex items-center gap-3"><Avatar name={u.name} /><div><p className="font-medium">{u.name}</p><p className="text-xs text-graphite">{u.email}</p></div></div></td>
                  <td><Badge tone={u.role === 'admin' ? 'dark' : u.role === 'manager' ? 'gold' : 'neutral'}>{ROLES[u.role]}</Badge></td>
                  <td>{u.commission}%</td>
                  <td>{sales.get(u.id) ? brl(sales.get(u.id)!) : '—'}</td>
                  <td className="text-xs">{fdate(u.lastAccess)}</td>
                  <td><Switch checked={u.active} onChange={(v) => { if (u.role === 'admin' && !v && staff.filter((s) => s.role === 'admin' && s.active).length === 1) return toast.error('Mantenha ao menos um administrador ativo'); upsert({ ...u, active: v }); toast.info(v ? 'Usuário ativado' : 'Usuário desativado', u.name); }} /></td>
                  <td className="text-right"><button className="rounded-lg p-2 hover:bg-mist" onClick={() => setEdit(u)}><Pencil className="h-4 w-4" /></button></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        </Card>
      ) : (
        <Card padded={false} title="Matriz de permissões" subtitle="Clique para conceder ou remover acesso" action={<Button size="sm" onClick={() => toast.success('Permissões salvas')}>Salvar permissões</Button>}>
          <div className="overflow-x-auto">
            <table className="table-x w-full min-w-[720px]">
              <thead className="bg-mist/50"><tr><th>Módulo</th>{(Object.keys(ROLES) as UserRole[]).map((r) => <th key={r} className="text-center">{ROLES[r]}</th>)}</tr></thead>
              <tbody>{MODULES.map((m) => (
                <tr key={m}><td className="font-medium">{m}</td>
                  {(Object.keys(ROLES) as UserRole[]).map((r) => { const on = perms[r].includes(m); return (
                    <td key={r} className="text-center">
                      <button disabled={r === 'admin'} onClick={() => setPerms({ ...perms, [r]: on ? perms[r].filter((x) => x !== m) : [...perms[r], m] })} className={`mx-auto grid h-7 w-7 place-items-center rounded-lg transition ${on ? 'bg-ink text-white' : 'bg-mist text-graphite hover:bg-line'} disabled:opacity-60`}>{on ? <Check className="h-4 w-4" /> : <Minus className="h-4 w-4" />}</button>
                    </td>
                  ); })}
                </tr>
              ))}</tbody>
            </table>
          </div>
        </Card>
      )}
      <DemoNotice>Autenticação simulada. Nenhuma senha é armazenada.</DemoNotice>
      {edit && <StaffModal value={edit} onClose={() => setEdit(null)} onSave={(s) => { upsert(s); toast.success('Usuário salvo', s.name); setEdit(null); }} />}
    </div>
  );
}
