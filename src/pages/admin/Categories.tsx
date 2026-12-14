import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, ExternalLink, FolderTree } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { Badge, Button, Card, ConfirmDialog, Field, Input, Modal, Switch, Textarea } from '@/components/ui';
import { PageHeader } from '@/components/admin/Charts';
import { brl, cn, slugify, uid } from '@/lib/utils';
import { IMG, u } from '@/data/images';
import { toast } from '@/store/toast';
import type { Category } from '@/types';

export default function Categories() {
  const categories = useStore((s) => s.categories);
  const products = useStore((s) => s.products);
  const orders = useStore((s) => s.orders);
  const upsert = useStore((s) => s.upsertCategory);
  const remove = useStore((s) => s.deleteCategory);
  const [edit, setEdit] = useState<Category | null>(null);
  const [del, setDel] = useState<Category | null>(null);

  const stats = useMemo(() => {
    const m = new Map<string, { products: number; units: number; revenue: number }>();
    categories.forEach((c) => m.set(c.id, { products: 0, units: 0, revenue: 0 }));
    products.forEach((p) => { const s = m.get(p.categoryId); if (s) { s.products++; s.units += p.stock; } });
    orders.filter((o) => o.status !== 'cancelled').forEach((o) => o.items.forEach((i) => { const p = products.find((x) => x.id === i.productId); const s = p && m.get(p.categoryId); if (s) s.revenue += i.price * i.qty; }));
    return m;
  }, [categories, products, orders]);

  return (
    <div>
      <PageHeader title="Categorias" subtitle="Organize o catálogo e a navegação da loja" actions={<Button size="sm" icon={<Plus className="h-4 w-4" />} onClick={() => setEdit({ id: '', slug: '', name: '', description: '', image: u(0, 900), active: true })}>Nova categoria</Button>} />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {categories.map((c) => {
          const s = stats.get(c.id)!;
          return (
            <Card key={c.id} padded={false} className="group overflow-hidden">
              <div className="relative h-36 overflow-hidden">
                <img src={c.image} alt="" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/70 to-transparent" />
                <div className="absolute bottom-3 left-4 text-white"><p className="text-lg font-semibold">{c.name}</p><p className="text-xs text-white/70">/{c.slug}</p></div>
                <div className="absolute right-3 top-3">{c.active ? <Badge tone="green" dot>Visível</Badge> : <Badge tone="neutral">Oculta</Badge>}</div>
              </div>
              <div className="grid grid-cols-3 divide-x divide-line border-b border-line text-center text-sm">
                <div className="py-3"><p className="font-semibold">{s?.products ?? 0}</p><p className="text-[11px] text-graphite">Produtos</p></div>
                <div className="py-3"><p className="font-semibold">{s?.units ?? 0}</p><p className="text-[11px] text-graphite">Em estoque</p></div>
                <div className="py-3"><p className="font-semibold">{brl((s?.revenue ?? 0) / 1000).replace(',00', '')} mil</p><p className="text-[11px] text-graphite">Vendas 12m</p></div>
              </div>
              <div className="flex items-center gap-2 p-3">
                <Button size="xs" variant="outline" icon={<Pencil className="h-3 w-3" />} onClick={() => setEdit(c)}>Editar</Button>
                <Link to={`/loja/categoria/${c.slug}`} target="_blank"><Button size="xs" variant="ghost" icon={<ExternalLink className="h-3 w-3" />}>Ver na loja</Button></Link>
                <Button size="xs" variant="ghost" className="ml-auto text-red-600" icon={<Trash2 className="h-3 w-3" />} onClick={() => setDel(c)}>Excluir</Button>
              </div>
            </Card>
          );
        })}
      </div>
      {edit && <CategoryModal value={edit} onClose={() => setEdit(null)} onSave={(c) => { upsert(c); toast.success('Categoria salva', c.name); setEdit(null); }} />}
      <ConfirmDialog open={!!del} onClose={() => setDel(null)} onConfirm={() => {
        if ((stats.get(del!.id)?.products ?? 0) > 0) return toast.error('Não é possível excluir', 'Mova ou exclua os produtos desta categoria antes.');
        remove(del!.id); toast.success('Categoria excluída');
      }} title="Excluir categoria?" description={`A categoria "${del?.name}" será removida. Categorias com produtos vinculados não podem ser excluídas.`} />
    </div>
  );
}

function CategoryModal({ value, onClose, onSave }: { value: Category; onClose: () => void; onSave: (c: Category) => void }) {
  const [c, setC] = useState(value);
  return (
    <Modal open onClose={onClose} title={value.id ? 'Editar categoria' : 'Nova categoria'} size="lg" footer={<><Button variant="outline" size="sm" onClick={onClose}>Cancelar</Button><Button size="sm" onClick={() => { if (!c.name.trim()) return toast.error('Informe o nome'); onSave({ ...c, id: c.id || uid('cat-'), slug: c.slug || slugify(c.name) }); }}>Salvar</Button></>}>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Nome" required><Input value={c.name} onChange={(e) => setC({ ...c, name: e.target.value, slug: value.id ? c.slug : slugify(e.target.value) })} /></Field>
        <Field label="URL amigável"><Input value={c.slug} onChange={(e) => setC({ ...c, slug: slugify(e.target.value) })} /></Field>
        <Field label="Descrição" className="sm:col-span-2"><Textarea value={c.description} onChange={(e) => setC({ ...c, description: e.target.value })} rows={3} /></Field>
        <div className="sm:col-span-2"><Switch checked={c.active} onChange={(v) => setC({ ...c, active: v })} label="Exibir categoria no menu da loja" /></div>
        <div className="sm:col-span-2">
          <p className="label">Imagem de capa</p>
          <div className="grid max-h-56 grid-cols-6 gap-2 overflow-y-auto sm:grid-cols-8">
            {IMG.slice(0, 64).map((_, i) => { const src = u(i, 900); return (
              <button key={i} onClick={() => setC({ ...c, image: src })} className={cn('aspect-square overflow-hidden rounded-lg ring-offset-2', c.image === src && 'ring-2 ring-ink')}><img src={u(i, 160, 160)} alt="" loading="lazy" className="h-full w-full object-cover" /></button>
            ); })}
          </div>
        </div>
      </div>
      {!value.id && <p className="mt-4 flex items-center gap-2 text-xs text-graphite"><FolderTree className="h-4 w-4" /> A categoria ficará disponível no filtro da loja e no PDV.</p>}
    </Modal>
  );
}
