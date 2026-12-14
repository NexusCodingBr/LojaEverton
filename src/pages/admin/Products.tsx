import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Plus, Search, Download, MoreHorizontal, Pencil, Copy, Trash2, Eye, Filter, ImagePlus, X, Package } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { Badge, Button, Card, ConfirmDialog, Dropdown, Empty, Field, Input, MenuItem, Modal, Pagination, Select, Tabs, Textarea, usePaged, Checkbox } from '@/components/ui';
import { PageHeader } from '@/components/admin/Charts';
import { brl, cn, exportCSV, finalPrice, slugify, uid } from '@/lib/utils';
import { IMG, u } from '@/data/images';
import { toast } from '@/store/toast';
import type { Product } from '@/types';

const STATUS: Record<Product['status'], { label: string; tone: 'green' | 'neutral' | 'amber' }> = {
  active: { label: 'Ativo', tone: 'green' },
  draft: { label: 'Rascunho', tone: 'amber' },
  inactive: { label: 'Inativo', tone: 'neutral' },
};

export default function Products() {
  const products = useStore((s) => s.products);
  const categories = useStore((s) => s.categories);
  const upsert = useStore((s) => s.upsertProduct);
  const remove = useStore((s) => s.deleteProduct);
  const log = useStore((s) => s.log);
  const [params, setParams] = useSearchParams();
  const [q, setQ] = useState('');
  const [cat, setCat] = useState('');
  const [status, setStatus] = useState<'all' | Product['status']>('all');
  const [stockF, setStockF] = useState<'all' | 'low' | 'out'>('all');
  const [editing, setEditing] = useState<Product | null>(null);
  const [del, setDel] = useState<Product | null>(null);
  const [selected, setSelected] = useState<string[]>([]);

  useEffect(() => {
    const id = params.get('editar');
    if (id) { const p = products.find((x) => x.id === id); if (p) setEditing(p); setParams({}, { replace: true }); }
    if (params.get('novo')) { setEditing(blankProduct(categories[0]?.id)); setParams({}, { replace: true }); }
  }, [params]);

  const list = useMemo(() => products.filter((p) => {
    const t = q.toLowerCase();
    if (t && !(p.name.toLowerCase().includes(t) || p.sku.toLowerCase().includes(t) || p.brand.toLowerCase().includes(t))) return false;
    if (cat && p.categoryId !== cat) return false;
    if (status !== 'all' && p.status !== status) return false;
    if (stockF === 'low' && !(p.stock > 0 && p.stock <= p.minStock)) return false;
    if (stockF === 'out' && p.stock > 0) return false;
    return true;
  }), [products, q, cat, status, stockF]);
  const pg = usePaged(list, 12);

  const duplicate = (p: Product) => {
    const n: Product = { ...structuredClone(p), id: uid('p-'), name: `${p.name} (cópia)`, slug: `${p.slug}-copia-${Date.now().toString().slice(-4)}`, sku: `${p.sku}-C`, status: 'draft', sold: 0, createdAt: new Date().toISOString() };
    upsert(n); log(`Duplicou o produto ${p.name}`, 'product'); toast.success('Produto duplicado', 'Criado como rascunho.');
  };

  const counts = { all: products.length, active: products.filter((p) => p.status === 'active').length, draft: products.filter((p) => p.status === 'draft').length, inactive: products.filter((p) => p.status === 'inactive').length };

  return (
    <div>
      <PageHeader title="Produtos" subtitle={`${products.length} produtos cadastrados · catálogo compartilhado entre loja virtual e PDV`} actions={<>
        <Button variant="outline" size="sm" icon={<Download className="h-4 w-4" />} onClick={() => { exportCSV('produtos', list.map((p) => ({ sku: p.sku, nome: p.name, marca: p.brand, categoria: categories.find((c) => c.id === p.categoryId)?.name, preco: p.price, promocional: p.promoPrice ?? '', custo: p.cost, estoque: p.stock, status: STATUS[p.status].label }))); toast.success('Exportação concluída', `${list.length} produtos em CSV`); }}>Exportar</Button>
        <Button size="sm" icon={<Plus className="h-4 w-4" />} onClick={() => setEditing(blankProduct(categories[0]?.id))}>Novo produto</Button>
      </>} />

      <Card padded={false}>
        <div className="border-b border-line px-4 pt-2">
          <Tabs tabs={[{ id: 'all', label: 'Todos', count: counts.all }, { id: 'active', label: 'Ativos', count: counts.active }, { id: 'draft', label: 'Rascunhos', count: counts.draft }, { id: 'inactive', label: 'Inativos', count: counts.inactive }]} value={status} onChange={(v) => setStatus(v as typeof status)} className="border-0" />
        </div>
        <div className="flex flex-wrap items-center gap-3 p-4">
          <div className="min-w-[220px] flex-1"><Input leading={<Search className="h-4 w-4" />} placeholder="Buscar por nome, SKU ou marca" value={q} onChange={(e) => setQ(e.target.value)} className="h-10" /></div>
          <div className="w-48"><Select value={cat} onChange={(e) => setCat(e.target.value)} className="h-10 py-2"><option value="">Todas as categorias</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></div>
          <div className="w-44"><Select value={stockF} onChange={(e) => setStockF(e.target.value as typeof stockF)} className="h-10 py-2"><option value="all">Todo estoque</option><option value="low">Estoque baixo</option><option value="out">Esgotados</option></Select></div>
          {(q || cat || stockF !== 'all') && <Button variant="ghost" size="sm" icon={<Filter className="h-4 w-4" />} onClick={() => { setQ(''); setCat(''); setStockF('all'); }}>Limpar</Button>}
        </div>
        {selected.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 border-y border-line bg-gold-soft px-4 py-2.5 text-sm">
            <b>{selected.length} selecionado(s)</b>
            <Button size="xs" variant="outline" onClick={() => { selected.forEach((id) => { const p = products.find((x) => x.id === id); if (p) upsert({ ...p, status: 'active' }); }); toast.success('Produtos ativados'); setSelected([]); }}>Ativar</Button>
            <Button size="xs" variant="outline" onClick={() => { selected.forEach((id) => { const p = products.find((x) => x.id === id); if (p) upsert({ ...p, status: 'inactive' }); }); toast.success('Produtos desativados'); setSelected([]); }}>Desativar</Button>
            <Button size="xs" variant="ghost" onClick={() => setSelected([])}>Cancelar</Button>
          </div>
        )}
        <div className="overflow-x-auto">
          <table className="table-x w-full">
            <thead className="bg-mist/50"><tr>
              <th className="w-10"><input type="checkbox" className="accent-ink" checked={pg.rows.length > 0 && pg.rows.every((r) => selected.includes(r.id))} onChange={(e) => setSelected(e.target.checked ? Array.from(new Set([...selected, ...pg.rows.map((r) => r.id)])) : selected.filter((s) => !pg.rows.some((r) => r.id === s)))} /></th>
              <th>Produto</th><th>SKU</th><th>Categoria</th><th className="text-right">Preço</th><th className="text-center">Estoque</th><th>Status</th><th className="text-right">Ações</th>
            </tr></thead>
            <tbody>
              {pg.rows.map((p) => (
                <tr key={p.id}>
                  <td><input type="checkbox" className="accent-ink" checked={selected.includes(p.id)} onChange={(e) => setSelected(e.target.checked ? [...selected, p.id] : selected.filter((s) => s !== p.id))} /></td>
                  <td>
                    <button onClick={() => setEditing(p)} className="flex items-center gap-3 text-left">
                      <img src={p.images[0]} alt="" className="h-12 w-10 rounded-lg object-cover" />
                      <span><span className="block max-w-[260px] truncate font-medium">{p.name}</span><span className="text-xs text-graphite">{p.brand}</span></span>
                    </button>
                  </td>
                  <td className="font-mono text-xs text-graphite">{p.sku}</td>
                  <td>{categories.find((c) => c.id === p.categoryId)?.name}</td>
                  <td className="text-right">
                    <span className="font-medium">{brl(finalPrice(p))}</span>
                    {p.promoPrice && <span className="block text-xs text-neutral-400 line-through">{brl(p.price)}</span>}
                  </td>
                  <td className="text-center"><Badge tone={p.stock === 0 ? 'red' : p.stock <= p.minStock ? 'amber' : 'neutral'}>{p.stock} un.</Badge></td>
                  <td><Badge tone={STATUS[p.status].tone} dot>{STATUS[p.status].label}</Badge></td>
                  <td className="text-right">
                    <Dropdown width="w-48" trigger={() => <button className="rounded-lg p-1.5 hover:bg-line"><MoreHorizontal className="h-4 w-4" /></button>}>
                      {(close) => <>
                        <MenuItem icon={<Pencil />} onClick={() => { close(); setEditing(p); }}>Editar</MenuItem>
                        <MenuItem icon={<Copy />} onClick={() => { close(); duplicate(p); }}>Duplicar</MenuItem>
                        <Link to={`/loja/produto/${p.slug}`} target="_blank"><MenuItem icon={<Eye />} onClick={close}>Visualizar na loja</MenuItem></Link>
                        <MenuItem icon={<Trash2 />} danger onClick={() => { close(); setDel(p); }}>Excluir</MenuItem>
                      </>}
                    </Dropdown>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!list.length && <Empty icon={<Package className="h-6 w-6" />} title="Nenhum produto encontrado" description="Ajuste os filtros ou cadastre um novo produto." />}
        </div>
        <Pagination page={pg.page} pages={pg.pages} onChange={pg.setPage} total={pg.total} label="produtos" />
      </Card>

      {editing && <ProductForm value={editing} onClose={() => setEditing(null)} onSave={(p) => { upsert(p); log(`${products.some((x) => x.id === p.id) ? 'Atualizou' : 'Cadastrou'} o produto ${p.name}`, 'product'); toast.success('Produto salvo', p.name); setEditing(null); }} />}
      <ConfirmDialog open={!!del} onClose={() => setDel(null)} onConfirm={() => { remove(del!.id); log(`Excluiu o produto ${del!.name}`, 'product'); toast.success('Produto excluído'); }} title="Excluir produto?" description={<>O produto <b>{del?.name}</b> será removido do catálogo da loja e do PDV. Esta ação não pode ser desfeita.</>} confirmLabel="Excluir produto" />
    </div>
  );
}

export function blankProduct(categoryId = 'cat-fem'): Product {
  return {
    id: '', slug: '', name: '', brand: 'CustomStore', categoryId, gender: 'unissex', price: 0, cost: 0, stock: 0, minStock: 5, sku: '', barcode: '',
    sizes: ['P', 'M', 'G'], colors: [{ name: 'Preto', hex: '#111111' }], images: [], rating: 0, reviewsCount: 0, sold: 0, createdAt: new Date().toISOString(),
    description: '', details: [], status: 'draft', weight: 0.4, dimensions: '30 x 25 x 6 cm', seo: { title: '', description: '', slug: '', keywords: '' },
  };
}

function ProductForm({ value, onClose, onSave }: { value: Product; onClose: () => void; onSave: (p: Product) => void }) {
  const categories = useStore((s) => s.categories);
  const suppliers = useStore((s) => s.suppliers);
  const [p, setP] = useState<Product>(value);
  const [tab, setTab] = useState<'info' | 'price' | 'vars' | 'media' | 'ship' | 'seo'>('info');
  const [err, setErr] = useState<Record<string, string>>({});
  const [newSize, setNewSize] = useState('');
  const [newColor, setNewColor] = useState({ name: '', hex: '#b8965a' });
  const [gallery, setGallery] = useState(false);
  const set = <K extends keyof Product>(k: K, v: Product[K]) => setP((x) => ({ ...x, [k]: v }));
  const margin = p.price ? ((((p.promoPrice || p.price) - p.cost) / (p.promoPrice || p.price)) * 100) : 0;

  const save = () => {
    const e: Record<string, string> = {};
    if (!p.name.trim()) e.name = 'Informe o nome';
    if (!p.price || p.price <= 0) e.price = 'Informe o preço de venda';
    if (p.promoPrice && p.promoPrice >= p.price) e.promo = 'Promocional deve ser menor que o preço';
    if (!p.images.length) e.images = 'Adicione ao menos uma imagem';
    setErr(e);
    if (Object.keys(e).length) { toast.error('Verifique os campos obrigatórios'); if (e.name) setTab('info'); else if (e.price || e.promo) setTab('price'); else setTab('media'); return; }
    const slug = p.seo.slug || slugify(p.name);
    const catCode = categories.find((c) => c.id === p.categoryId)?.slug.slice(0, 3).toUpperCase() ?? 'GEN';
    onSave({
      ...p,
      id: p.id || uid('p-'),
      slug: p.slug || slug,
      sku: p.sku || `CST-${catCode}-${Math.floor(Math.random() * 900 + 100)}`,
      barcode: p.barcode || `789${Date.now().toString().slice(-10)}`,
      rating: p.rating || 5,
      seo: { ...p.seo, slug, title: p.seo.title || `${p.name} | ${p.brand} – CustomStore`, description: p.seo.description || p.description.slice(0, 155) },
    });
  };

  return (
    <Modal open onClose={onClose} size="xl" title={value.id ? 'Editar produto' : 'Novo produto'} subtitle={value.id ? `${value.sku} · alterações refletem na loja e no PDV` : 'Preencha as informações do produto'}
      footer={<>
        <span className="mr-auto text-xs text-graphite">Status: </span>
        <div className="w-36"><Select value={p.status} onChange={(e) => set('status', e.target.value as Product['status'])} className="h-9 py-1.5"><option value="active">Ativo</option><option value="draft">Rascunho</option><option value="inactive">Inativo</option></Select></div>
        <Button variant="outline" size="sm" onClick={onClose}>Cancelar</Button>
        <Button size="sm" onClick={save}>Salvar produto</Button>
      </>}>
      <Tabs tabs={[{ id: 'info', label: 'Informações' }, { id: 'price', label: 'Preço & estoque' }, { id: 'vars', label: 'Variações' }, { id: 'media', label: 'Imagens' }, { id: 'ship', label: 'Envio' }, { id: 'seo', label: 'SEO' }]} value={tab} onChange={setTab} className="-mt-2 mb-6" />
      {tab === 'info' && (
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nome do produto" required error={err.name} className="sm:col-span-2"><Input value={p.name} onChange={(e) => set('name', e.target.value)} invalid={!!err.name} placeholder="Ex.: Vestido Midi Linho" /></Field>
          <Field label="Categoria" required><Select value={p.categoryId} onChange={(e) => set('categoryId', e.target.value)}>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</Select></Field>
          <Field label="Marca"><Input value={p.brand} onChange={(e) => set('brand', e.target.value)} /></Field>
          <Field label="Público"><Select value={p.gender} onChange={(e) => set('gender', e.target.value as Product['gender'])}><option value="feminino">Feminino</option><option value="masculino">Masculino</option><option value="infantil">Infantil</option><option value="unissex">Unissex</option></Select></Field>
          <Field label="Fornecedor"><Select value={p.supplierId ?? ''} onChange={(e) => set('supplierId', e.target.value)}><option value="">—</option>{suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}</Select></Field>
          <Field label="SKU" hint="Gerado automaticamente se vazio"><Input value={p.sku} onChange={(e) => set('sku', e.target.value.toUpperCase())} /></Field>
          <Field label="Código de barras (EAN)"><Input value={p.barcode} onChange={(e) => set('barcode', e.target.value.replace(/\D/g, '').slice(0, 13))} /></Field>
          <Field label="Descrição" className="sm:col-span-2"><Textarea value={p.description} onChange={(e) => set('description', e.target.value)} rows={4} placeholder="Descreva tecido, caimento, ocasiões de uso..." /></Field>
          <Field label="Informações técnicas (uma por linha)" className="sm:col-span-2"><Textarea value={p.details.join('\n')} onChange={(e) => set('details', e.target.value.split('\n'))} rows={3} /></Field>
        </div>
      )}
      {tab === 'price' && (
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Preço de custo (R$)"><Input type="number" min={0} value={p.cost || ''} onChange={(e) => set('cost', Number(e.target.value))} /></Field>
          <Field label="Preço de venda (R$)" required error={err.price}><Input type="number" min={0} value={p.price || ''} onChange={(e) => set('price', Number(e.target.value))} invalid={!!err.price} /></Field>
          <Field label="Preço promocional (R$)" error={err.promo}><Input type="number" min={0} value={p.promoPrice || ''} onChange={(e) => set('promoPrice', Number(e.target.value) || undefined)} invalid={!!err.promo} /></Field>
          <div className="grid grid-cols-3 gap-3 rounded-xl bg-mist p-4 text-sm sm:col-span-3">
            <div><p className="text-xs text-graphite">Margem bruta</p><p className={cn('text-lg font-semibold', margin < 30 ? 'text-amber-600' : 'text-emerald-700')}>{margin.toFixed(1)}%</p></div>
            <div><p className="text-xs text-graphite">Lucro por unidade</p><p className="text-lg font-semibold">{brl((p.promoPrice || p.price) - p.cost)}</p></div>
            <div><p className="text-xs text-graphite">Desconto aplicado</p><p className="text-lg font-semibold">{p.promoPrice && p.price ? `${Math.round((1 - p.promoPrice / p.price) * 100)}%` : '—'}</p></div>
          </div>
          <Field label="Quantidade em estoque"><Input type="number" min={0} value={p.stock} onChange={(e) => set('stock', Number(e.target.value))} /></Field>
          <Field label="Estoque mínimo" hint="Alerta de reposição"><Input type="number" min={0} value={p.minStock} onChange={(e) => set('minStock', Number(e.target.value))} /></Field>
        </div>
      )}
      {tab === 'vars' && (
        <div className="space-y-6">
          <div>
            <p className="label">Tamanhos</p>
            <div className="flex flex-wrap gap-2">
              {p.sizes.map((s) => <span key={s} className="inline-flex items-center gap-1.5 rounded-lg border border-line px-3 py-1.5 text-sm">{s}<button onClick={() => set('sizes', p.sizes.filter((x) => x !== s))}><X className="h-3.5 w-3.5 text-neutral-400 hover:text-red-600" /></button></span>)}
              <div className="flex gap-1"><Input value={newSize} onChange={(e) => setNewSize(e.target.value)} placeholder="Novo" className="h-9 w-24" /><Button size="sm" variant="secondary" onClick={() => { if (newSize && !p.sizes.includes(newSize)) set('sizes', [...p.sizes, newSize]); setNewSize(''); }}>Adicionar</Button></div>
            </div>
            <div className="mt-2 flex flex-wrap gap-1.5 text-xs">
              {[['Roupas', ['PP', 'P', 'M', 'G', 'GG']], ['Calçados', ['35', '36', '37', '38', '39', '40', '41', '42']], ['Único', ['Único']]].map(([l, v]) => <button key={l as string} onClick={() => set('sizes', v as string[])} className="rounded-full bg-mist px-2.5 py-1 hover:bg-line">Grade {l as string}</button>)}
            </div>
          </div>
          <div>
            <p className="label">Cores</p>
            <div className="flex flex-wrap gap-2">
              {p.colors.map((c) => <span key={c.name} className="inline-flex items-center gap-2 rounded-lg border border-line px-3 py-1.5 text-sm"><span className="h-4 w-4 rounded-full ring-1 ring-line" style={{ background: c.hex }} />{c.name}<button onClick={() => set('colors', p.colors.filter((x) => x.name !== c.name))}><X className="h-3.5 w-3.5 text-neutral-400 hover:text-red-600" /></button></span>)}
            </div>
            <div className="mt-3 flex gap-2"><Input value={newColor.name} onChange={(e) => setNewColor({ ...newColor, name: e.target.value })} placeholder="Nome da cor" className="h-9 w-40" /><input type="color" value={newColor.hex} onChange={(e) => setNewColor({ ...newColor, hex: e.target.value })} className="h-9 w-12 cursor-pointer rounded-lg border border-line" /><Button size="sm" variant="secondary" onClick={() => { if (newColor.name) set('colors', [...p.colors, newColor]); setNewColor({ name: '', hex: '#b8965a' }); }}>Adicionar cor</Button></div>
          </div>
          <div className="rounded-xl bg-mist p-4 text-xs text-graphite">Combinações geradas: <b className="text-ink">{p.sizes.length * Math.max(1, p.colors.length)}</b> variações (tamanho × cor). Na versão integrada, cada variação poderá ter estoque e SKU próprios.</div>
        </div>
      )}
      {tab === 'media' && (
        <div>
          {err.images && <p className="mb-3 text-sm text-red-600">{err.images}</p>}
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
            {p.images.map((src, i) => (
              <div key={i} className="group relative aspect-[4/5] overflow-hidden rounded-xl bg-mist">
                <img src={src} className="h-full w-full object-cover" alt="" />
                {i === 0 && <span className="absolute left-2 top-2 rounded bg-ink px-1.5 py-0.5 text-[10px] text-white">Capa</span>}
                <div className="absolute inset-x-2 bottom-2 flex gap-1 opacity-0 transition group-hover:opacity-100">
                  {i > 0 && <button onClick={() => set('images', [src, ...p.images.filter((_, k) => k !== i)])} className="flex-1 rounded bg-white/95 py-1 text-[10px] font-medium">Capa</button>}
                  <button onClick={() => set('images', p.images.filter((_, k) => k !== i))} className="rounded bg-white/95 px-2 py-1 text-red-600"><Trash2 className="h-3 w-3" /></button>
                </div>
              </div>
            ))}
            <button onClick={() => setGallery(true)} className="flex aspect-[4/5] flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-line text-xs text-graphite transition hover:border-ink hover:text-ink">
              <ImagePlus className="h-6 w-6" /> Adicionar imagem
            </button>
          </div>
          <Field label="Texto alternativo (acessibilidade e SEO)" className="mt-5"><Input value={p.seo.alt ?? ''} onChange={(e) => set('seo', { ...p.seo, alt: e.target.value })} placeholder="Descreva a imagem principal" /></Field>
          <Modal open={gallery} onClose={() => setGallery(false)} title="Biblioteca de imagens" subtitle="Selecione imagens demonstrativas (upload real disponível na versão integrada)" size="lg">
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
              {IMG.map((_, i) => { const src = u(i, 1000, 1250); const on = p.images.includes(src); return (
                <button key={i} onClick={() => set('images', on ? p.images.filter((x) => x !== src) : [...p.images, src])} className={cn('relative aspect-square overflow-hidden rounded-lg ring-offset-2', on && 'ring-2 ring-ink')}>
                  <img src={u(i, 200, 200)} alt="" loading="lazy" className="h-full w-full object-cover" />
                </button>
              ); })}
            </div>
          </Modal>
        </div>
      )}
      {tab === 'ship' && (
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Peso (kg)"><Input type="number" step="0.05" value={p.weight} onChange={(e) => set('weight', Number(e.target.value))} /></Field>
          <Field label="Dimensões da embalagem" className="sm:col-span-2"><Input value={p.dimensions} onChange={(e) => set('dimensions', e.target.value)} placeholder="C x L x A cm" /></Field>
          <div className="sm:col-span-3"><Checkbox checked onChange={() => toast.info('Configuração demonstrativa')} label="Disponível para retirada na loja física" /></div>
        </div>
      )}
      {tab === 'seo' && (
        <div className="space-y-4">
          <Field label="Meta title" hint={`${(p.seo.title || '').length}/60 caracteres`}><Input value={p.seo.title} onChange={(e) => set('seo', { ...p.seo, title: e.target.value })} placeholder={`${p.name} | ${p.brand} – CustomStore`} /></Field>
          <Field label="Meta description" hint={`${(p.seo.description || '').length}/160 caracteres`}><Textarea rows={3} value={p.seo.description} onChange={(e) => set('seo', { ...p.seo, description: e.target.value })} /></Field>
          <Field label="URL amigável"><div className="flex items-center rounded-lg border border-line"><span className="pl-3 text-sm text-graphite">customstore.demo/produto/</span><input className="flex-1 bg-transparent px-1 py-2.5 text-sm" value={p.seo.slug} onChange={(e) => set('seo', { ...p.seo, slug: slugify(e.target.value) })} placeholder={slugify(p.name)} /></div></Field>
          <Field label="Palavras-chave"><Input value={p.seo.keywords} onChange={(e) => set('seo', { ...p.seo, keywords: e.target.value })} placeholder="vestido, seda, festa" /></Field>
          <div className="rounded-xl border border-line p-4">
            <p className="mb-2 text-[11px] uppercase tracking-wider text-graphite">Prévia no Google</p>
            <p className="text-xs text-emerald-800">customstore.demo › produto › {p.seo.slug || slugify(p.name) || 'url'}</p>
            <p className="text-lg text-[#1a0dab]">{p.seo.title || `${p.name || 'Nome do produto'} | ${p.brand} – CustomStore`}</p>
            <p className="text-sm text-graphite">{p.seo.description || p.description.slice(0, 155) || 'Descrição do produto...'}</p>
          </div>
        </div>
      )}
    </Modal>
  );
}
