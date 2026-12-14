import { useMemo, useState } from 'react';
import { Search, CheckCircle2, AlertTriangle, XCircle, Plus, Trash2, Download, RefreshCw, Globe, FileText, Package, FolderTree, Home, Map, ArrowRightLeft } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { Badge, Button, Card, ConfirmDialog, DemoNotice, Field, Input, Modal, Select, Textarea, Progress } from '@/components/ui';
import { PageHeader } from '@/components/admin/Charts';
import { num, slugify, uid } from '@/lib/utils';
import { toast } from '@/store/toast';
import type { Redirect, SeoMeta } from '@/types';

const SECTIONS = [
  { id: 'geral', label: 'Visão geral', icon: Globe }, { id: 'home', label: 'Página inicial', icon: Home }, { id: 'produtos', label: 'Produtos', icon: Package },
  { id: 'categorias', label: 'Categorias', icon: FolderTree }, { id: 'paginas', label: 'Páginas', icon: FileText }, { id: 'sitemap', label: 'Sitemap', icon: Map }, { id: 'redirecionamentos', label: 'Redirecionamentos', icon: ArrowRightLeft },
] as const;
type SectionId = (typeof SECTIONS)[number]['id'];

export function seoScore(s: SeoMeta) {
  const checks = [
    { ok: s.title.length >= 30 && s.title.length <= 60, label: `Título com 30–60 caracteres (${s.title.length})` },
    { ok: s.description.length >= 70 && s.description.length <= 160, label: `Descrição com 70–160 caracteres (${s.description.length})` },
    { ok: !!s.slug && /^[a-z0-9-/]+$/.test(s.slug), label: 'URL amigável (slug)' },
    { ok: s.keywords.split(',').filter((k) => k.trim()).length >= 2, label: 'Ao menos 2 palavras-chave' },
    { ok: !!s.image, label: 'Imagem para redes sociais' },
    { ok: !!s.alt, label: 'Texto alternativo (alt) da imagem' },
    { ok: !!s.keywords && s.title.toLowerCase().includes(s.keywords.split(',')[0].trim().toLowerCase()), label: 'Palavra-chave principal no título' },
  ];
  return { score: Math.round((checks.filter((c) => c.ok).length / checks.length) * 100), checks };
}
const tone = (n: number) => (n >= 80 ? 'green' : n >= 50 ? 'amber' : 'red') as 'green' | 'amber' | 'red';

function GooglePreview({ s, path }: { s: SeoMeta; path: string }) {
  return (
    <div className="rounded-xl border border-line bg-white p-4 font-sans">
      <p className="text-xs text-[#202124]">customstore.com.br <span className="text-[#5f6368]">› {path.replace(/^\//, '').split('/').join(' › ')}</span></p>
      <p className="mt-1 truncate text-lg text-[#1a0dab]">{s.title || 'Título da página'}</p>
      <p className="line-clamp-2 text-sm text-[#4d5156]">{s.description || 'Adicione uma meta descrição para aparecer aqui.'}</p>
    </div>
  );
}
function SocialPreview({ s }: { s: SeoMeta }) {
  return (
    <div className="overflow-hidden rounded-xl border border-line">
      <div className="aspect-[1.91/1] bg-mist">{s.image ? <img src={s.image} alt={s.alt} className="h-full w-full object-cover" /> : <div className="grid h-full place-items-center text-xs text-graphite">Sem imagem social</div>}</div>
      <div className="bg-mist/60 p-3"><p className="text-[11px] uppercase text-graphite">customstore.com.br</p><p className="truncate text-sm font-semibold">{s.title}</p><p className="truncate text-xs text-graphite">{s.description}</p></div>
    </div>
  );
}

export function SeoEditor({ value, path, onSave, onCancel }: { value: SeoMeta; path: string; onSave: (s: SeoMeta) => void; onCancel?: () => void }) {
  const [s, setS] = useState(value);
  const set = (k: keyof SeoMeta, v: string) => setS((p) => ({ ...p, [k]: v }));
  const { score, checks } = seoScore(s);
  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
      <div className="grid gap-4">
        <Field label="Meta title" hint={`${s.title.length}/60`}><Input value={s.title} onChange={(e) => set('title', e.target.value)} /></Field>
        <Field label="Meta description" hint={`${s.description.length}/160`}><Textarea value={s.description} onChange={(e) => set('description', e.target.value)} className="min-h-[80px]" /></Field>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="URL amigável (slug)"><Input value={s.slug} onChange={(e) => set('slug', slugify(e.target.value))} /></Field>
          <Field label="Palavras-chave" hint="separadas por vírgula"><Input value={s.keywords} onChange={(e) => set('keywords', e.target.value)} /></Field>
          <Field label="Imagem social (URL)"><Input value={s.image ?? ''} onChange={(e) => set('image', e.target.value)} /></Field>
          <Field label="Texto alternativo"><Input value={s.alt ?? ''} onChange={(e) => set('alt', e.target.value)} /></Field>
        </div>
        <div className="flex gap-2">{onCancel && <Button variant="outline" size="sm" onClick={onCancel}>Cancelar</Button>}<Button size="sm" onClick={() => { onSave(s); toast.success('SEO salvo'); }}>Salvar SEO</Button></div>
      </div>
      <div className="space-y-4">
        <div><p className="label mb-2">Prévia no Google</p><GooglePreview s={s} path={path} /></div>
        <div><p className="label mb-2">Prévia em redes sociais</p><SocialPreview s={s} /></div>
        <div className="rounded-xl border border-line p-4">
          <div className="mb-2 flex items-center justify-between"><p className="text-sm font-semibold">Qualidade do SEO</p><Badge tone={tone(score)}>{score}/100</Badge></div>
          <Progress value={score} tone={tone(score)} />
          <ul className="mt-3 space-y-1.5 text-xs">{checks.map((c) => <li key={c.label} className="flex items-center gap-2">{c.ok ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> : <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />}{c.label}</li>)}</ul>
        </div>
      </div>
    </div>
  );
}

export default function Seo() {
  const [sec, setSec] = useState<SectionId>('geral');
  const products = useStore((s) => s.products);
  const categories = useStore((s) => s.categories);
  const categorySeo = useStore((s) => s.categorySeo);
  const pageSeo = useStore((s) => s.pageSeo);
  const settings = useStore((s) => s.settings);
  const redirects = useStore((s) => s.redirects);
  const upsertProduct = useStore((s) => s.upsertProduct);
  const setCategorySeo = useStore((s) => s.setCategorySeo);
  const upsertPageSeo = useStore((s) => s.upsertPageSeo);
  const updateSettings = useStore((s) => s.updateSettings);
  const [q, setQ] = useState('');
  const [editing, setEditing] = useState<{ kind: 'product' | 'category' | 'page'; id: string } | null>(null);

  const scores = useMemo(() => {
    const p = products.map((x) => seoScore(x.seo).score), c = categorySeo.map((x) => seoScore(x.seo).score), g = pageSeo.map((x) => seoScore(x.seo).score);
    const all = [...p, ...c, ...g, seoScore(settings.seo).score];
    return { avg: Math.round(all.reduce((a, b) => a + b, 0) / all.length), p, c, g, issues: all.filter((s) => s < 50).length };
  }, [products, categorySeo, pageSeo, settings.seo]);
  const avg = (a: number[]) => Math.round(a.reduce((x, y) => x + y, 0) / Math.max(1, a.length));

  const editingItem = editing && (editing.kind === 'product' ? products.find((p) => p.id === editing.id) : null);
  const editingCat = editing?.kind === 'category' ? categorySeo.find((c) => c.id === editing.id) : null;
  const editingPage = editing?.kind === 'page' ? pageSeo.find((p) => p.id === editing.id) : null;

  return (
    <div className="space-y-6">
      <PageHeader title="SEO" subtitle="Otimização para mecanismos de busca e redes sociais" />
      <div className="grid gap-6 lg:grid-cols-[220px_1fr]">
        <nav className="no-scrollbar flex gap-1 overflow-x-auto lg:flex-col">
          {SECTIONS.map((s) => <button key={s.id} onClick={() => setSec(s.id)} className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-sm transition ${sec === s.id ? 'bg-ink text-white' : 'text-graphite hover:bg-mist hover:text-ink'}`}><s.icon className="h-4 w-4" />{s.label}</button>)}
        </nav>
        <div className="min-w-0 space-y-6">
          {sec === 'geral' && (<>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              <Card><p className="text-xs text-graphite">Pontuação geral</p><p className="mt-1 font-display text-4xl">{scores.avg}<span className="text-lg text-graphite">/100</span></p><Progress className="mt-3" value={scores.avg} tone={tone(scores.avg)} /></Card>
              <Card><p className="text-xs text-graphite">Produtos</p><p className="mt-1 font-display text-4xl">{avg(scores.p)}</p><p className="text-xs text-graphite">{products.length} páginas</p></Card>
              <Card><p className="text-xs text-graphite">Categorias</p><p className="mt-1 font-display text-4xl">{avg(scores.c)}</p><p className="text-xs text-graphite">{categorySeo.length} páginas</p></Card>
              <Card><p className="text-xs text-graphite">Páginas com problemas</p><p className="mt-1 font-display text-4xl">{scores.issues}</p><p className="text-xs text-graphite">pontuação abaixo de 50</p></Card>
            </div>
            <Card title="Recomendações">
              <ul className="space-y-3 text-sm">
                <li className="flex gap-3"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" /><span><b>{products.filter((p) => !p.seo.image).length} produtos</b> sem imagem para redes sociais. <button className="underline" onClick={() => setSec('produtos')}>Revisar</button></span></li>
                <li className="flex gap-3"><AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" /><span><b>{products.filter((p) => p.seo.description.length < 70).length} produtos</b> com meta descrição curta.</span></li>
                <li className="flex gap-3"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /><span>Sitemap gerado com <b>{products.length + categories.length + pageSeo.length + 1} URLs</b>.</span></li>
                <li className="flex gap-3"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" /><span>{redirects.length} redirecionamentos ativos, sem cadeias detectadas.</span></li>
                <li className="flex gap-3"><XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" /><span>Dados estruturados (Schema.org) de avaliações: <b>configurar após publicação</b>.</span></li>
              </ul>
            </Card>
          </>)}
          {sec === 'home' && <Card title="SEO da página inicial"><SeoEditor value={settings.seo} path="/" onSave={(seo) => updateSettings({ seo })} /></Card>}
          {(sec === 'produtos' || sec === 'categorias' || sec === 'paginas') && (
            <Card padded={false} title={SECTIONS.find((s) => s.id === sec)?.label} action={sec === 'produtos' ? <div className="w-64"><Input leading={<Search className="h-4 w-4" />} placeholder="Buscar produto" value={q} onChange={(e) => setQ(e.target.value)} className="h-9" /></div> : undefined}>
              <div className="overflow-x-auto">
                <table className="table-x w-full min-w-[640px]">
                  <thead className="bg-mist/50"><tr><th>Página</th><th>Meta title</th><th>URL</th><th>Pontuação</th><th /></tr></thead>
                  <tbody>
                    {sec === 'produtos' && products.filter((p) => p.name.toLowerCase().includes(q.toLowerCase())).slice(0, 40).map((p) => { const sc = seoScore(p.seo).score; return (
                      <tr key={p.id}><td className="font-medium">{p.name}</td><td className="max-w-[240px] truncate text-xs">{p.seo.title}</td><td className="text-xs text-graphite">/produto/{p.seo.slug}</td><td><Badge tone={tone(sc)}>{sc}</Badge></td><td className="text-right"><Button size="sm" variant="outline" onClick={() => setEditing({ kind: 'product', id: p.id })}>Editar</Button></td></tr>
                    ); })}
                    {sec === 'categorias' && categorySeo.map((c) => { const sc = seoScore(c.seo).score; return (
                      <tr key={c.id}><td className="font-medium">{categories.find((x) => x.id === c.id)?.name}</td><td className="max-w-[240px] truncate text-xs">{c.seo.title}</td><td className="text-xs text-graphite">/categoria/{c.seo.slug}</td><td><Badge tone={tone(sc)}>{sc}</Badge></td><td className="text-right"><Button size="sm" variant="outline" onClick={() => setEditing({ kind: 'category', id: c.id })}>Editar</Button></td></tr>
                    ); })}
                    {sec === 'paginas' && pageSeo.map((p) => { const sc = seoScore(p.seo).score; return (
                      <tr key={p.id}><td className="font-medium">{p.page}</td><td className="max-w-[240px] truncate text-xs">{p.seo.title}</td><td className="text-xs text-graphite">{p.path}</td><td><Badge tone={tone(sc)}>{sc}</Badge></td><td className="text-right"><Button size="sm" variant="outline" onClick={() => setEditing({ kind: 'page', id: p.id })}>Editar</Button></td></tr>
                    ); })}
                  </tbody>
                </table>
              </div>
            </Card>
          )}
          {sec === 'sitemap' && <Sitemap />}
          {sec === 'redirecionamentos' && <Redirects />}
        </div>
      </div>
      <DemoNotice />
      {editing && (
        <Modal open size="xl" onClose={() => setEditing(null)} title={`SEO · ${editingItem?.name ?? categories.find((c) => c.id === editingCat?.id)?.name ?? editingPage?.page ?? ''}`}>
          {editingItem && <SeoEditor value={editingItem.seo} path={`/loja/produto/${editingItem.seo.slug}`} onCancel={() => setEditing(null)} onSave={(seo) => { upsertProduct({ ...editingItem, seo }); setEditing(null); }} />}
          {editingCat && <SeoEditor value={editingCat.seo} path={`/loja/categoria/${editingCat.seo.slug}`} onCancel={() => setEditing(null)} onSave={(seo) => { setCategorySeo(editingCat.id, seo); setEditing(null); }} />}
          {editingPage && <SeoEditor value={editingPage.seo} path={editingPage.path} onCancel={() => setEditing(null)} onSave={(seo) => { upsertPageSeo({ ...editingPage, seo }); setEditing(null); }} />}
        </Modal>
      )}
    </div>
  );
}

function Sitemap() {
  const products = useStore((s) => s.products);
  const categories = useStore((s) => s.categories);
  const pageSeo = useStore((s) => s.pageSeo);
  const [gen, setGen] = useState(new Date());
  const urls = [
    { loc: '/', pr: '1.0', freq: 'daily' },
    ...categories.map((c) => ({ loc: `/loja/categoria/${c.slug}`, pr: '0.8', freq: 'daily' })),
    ...products.filter((p) => p.status === 'active').map((p) => ({ loc: `/loja/produto/${p.slug}`, pr: '0.6', freq: 'weekly' })),
    ...pageSeo.map((p) => ({ loc: p.path, pr: '0.4', freq: 'monthly' })),
  ];
  const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((u) => `  <url><loc>https://customstore.com.br${u.loc}</loc><changefreq>${u.freq}</changefreq><priority>${u.pr}</priority></url>`).join('\n')}\n</urlset>`;
  return (
    <Card title="sitemap.xml" subtitle={`${urls.length} URLs · gerado em ${gen.toLocaleString('pt-BR')}`} action={<div className="flex gap-2">
      <Button size="sm" variant="outline" icon={<RefreshCw className="h-4 w-4" />} onClick={() => { setGen(new Date()); toast.success('Sitemap regenerado'); }}>Regenerar</Button>
      <Button size="sm" icon={<Download className="h-4 w-4" />} onClick={() => { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([xml], { type: 'application/xml' })); a.download = 'sitemap.xml'; a.click(); }}>Baixar</Button>
    </div>}>
      <div className="mb-4 grid grid-cols-2 gap-3 sm:grid-cols-4 text-sm">
        <div className="rounded-xl bg-mist p-3"><p className="text-xs text-graphite">Categorias</p><p className="font-semibold">{categories.length}</p></div>
        <div className="rounded-xl bg-mist p-3"><p className="text-xs text-graphite">Produtos ativos</p><p className="font-semibold">{products.filter((p) => p.status === 'active').length}</p></div>
        <div className="rounded-xl bg-mist p-3"><p className="text-xs text-graphite">Páginas</p><p className="font-semibold">{pageSeo.length + 1}</p></div>
        <div className="rounded-xl bg-mist p-3"><p className="text-xs text-graphite">robots.txt</p><p className="font-semibold text-emerald-700">OK</p></div>
      </div>
      <pre className="max-h-80 overflow-auto rounded-xl bg-ink p-4 text-[11px] leading-relaxed text-white/80">{xml}</pre>
    </Card>
  );
}

function Redirects() {
  const redirects = useStore((s) => s.redirects);
  const upsert = useStore((s) => s.upsertRedirect);
  const del = useStore((s) => s.deleteRedirect);
  const [edit, setEdit] = useState<Redirect | null>(null);
  const [confirm, setConfirm] = useState<Redirect | null>(null);
  return (
    <Card padded={false} title="Redirecionamentos" action={<Button size="sm" icon={<Plus className="h-4 w-4" />} onClick={() => setEdit({ id: "", from: "/", to: "/loja", type: 301, hits: 0 })}>Novo</Button>}>
      <div className="overflow-x-auto">
        <table className="table-x w-full">
          <thead className="bg-mist/50"><tr><th>De</th><th>Para</th><th>Tipo</th><th>Acessos</th><th /></tr></thead>
          <tbody>{redirects.map((r) => (
            <tr key={r.id}><td className="font-mono text-xs">{r.from}</td><td className="font-mono text-xs">{r.to}</td><td><Badge tone={r.type === 301 ? 'dark' : 'neutral'}>{r.type}</Badge></td><td>{num(r.hits)}</td>
              <td className="text-right"><Button size="sm" variant="ghost" onClick={() => setEdit(r)}>Editar</Button><button className="rounded-lg p-2 text-red-600 hover:bg-red-50" onClick={() => setConfirm(r)}><Trash2 className="h-4 w-4" /></button></td></tr>
          ))}</tbody>
        </table>
      </div>
      {edit && <RedirectModal value={edit} onClose={() => setEdit(null)} onSave={(r) => { upsert({ ...r, id: r.id || uid('rd-') }); toast.success('Redirecionamento salvo'); setEdit(null); }} />}
      <ConfirmDialog open={!!confirm} onClose={() => setConfirm(null)} title="Remover redirecionamento?" description={confirm?.from} onConfirm={() => { if (confirm) del(confirm.id); toast.success('Removido'); setConfirm(null); }} />
    </Card>
  );
}
function RedirectModal({ value, onClose, onSave }: { value: Redirect; onClose: () => void; onSave: (r: Redirect) => void }) {
  const [r, setR] = useState(value);
  return (
    <Modal open onClose={onClose} title={value.id ? 'Editar redirecionamento' : 'Novo redirecionamento'} size="sm" footer={<><Button variant="outline" size="sm" onClick={onClose}>Cancelar</Button><Button size="sm" onClick={() => { if (!r.from.startsWith('/') || !r.to.startsWith('/')) return toast.error('Use caminhos iniciando com /'); if (r.from === r.to) return toast.error('Origem e destino iguais'); onSave(r); }}>Salvar</Button></>}>
      <div className="grid gap-4">
        <Field label="URL de origem"><Input value={r.from} onChange={(e) => setR({ ...r, from: e.target.value })} /></Field>
        <Field label="URL de destino"><Input value={r.to} onChange={(e) => setR({ ...r, to: e.target.value })} /></Field>
        <Field label="Tipo"><Select value={r.type} onChange={(e) => setR({ ...r, type: Number(e.target.value) as 301 | 302 })}><option value={301}>301 — Permanente</option><option value={302}>302 — Temporário</option></Select></Field>
      </div>
    </Modal>
  );
}
