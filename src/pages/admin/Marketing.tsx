import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Plus, Pencil, Trash2, Pause, Play, Copy, Eye, MousePointerClick, Target, TrendingUp, Mail, Send, Image as ImageIcon } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { Badge, Button, Card, ConfirmDialog, DemoNotice, Field, Input, Modal, Select, StatCard, Tabs, Textarea, Progress } from '@/components/ui';
import { BarSeries, PageHeader } from '@/components/admin/Charts';
import { brl, compact, fdate, num, pct, uid } from '@/lib/utils';
import { EDITORIAL } from '@/data/images';
import { toast } from '@/store/toast';
import type { Campaign } from '@/types';

export const CAMPAIGN_STATUS: Record<Campaign['status'], { label: string; tone: 'green' | 'amber' | 'neutral' | 'red' | 'gold' }> = {
  active: { label: 'Ativa', tone: 'green' }, scheduled: { label: 'Agendada', tone: 'gold' }, paused: { label: 'Pausada', tone: 'amber' }, ended: { label: 'Encerrada', tone: 'neutral' },
};
export const POSITIONS: Record<Campaign['position'], string> = {
  hero: 'Banner principal (topo)', secondary: 'Banner secundário', sidebar: 'Lateral do catálogo', between: 'Entre seções da home', footer: 'Rodapé', popup: 'Pop-up',
};
export const ctr = (c: Campaign) => (c.impressions ? (c.clicks / c.impressions) * 100 : 0);

const IMAGE_OPTIONS = Object.entries(EDITORIAL).map(([k, v]) => ({ k, v }));

export function blankCampaign(kind: Campaign['kind']): Campaign {
  const now = new Date();
  return { id: '', kind, name: '', title: '', description: '', banner: IMAGE_OPTIONS[0]?.v ?? '', link: '/loja', position: kind === 'ad' ? 'between' : 'hero', start: now.toISOString(), end: new Date(now.getTime() + 30 * 864e5).toISOString(), impressions: 0, clicks: 0, conversions: 0, budget: 1000, status: 'scheduled', cta: 'Saiba mais', advertiser: kind === 'ad' ? '' : undefined };
}

export function CampaignModal({ value, onClose }: { value: Campaign; onClose: () => void }) {
  const upsert = useStore((s) => s.upsertCampaign);
  const log = useStore((s) => s.log);
  const [c, setC] = useState(value);
  const set = <K extends keyof Campaign>(k: K, v: Campaign[K]) => setC((p) => ({ ...p, [k]: v }));
  const isAd = c.kind === 'ad';
  const save = () => {
    if (!c.name.trim() || !c.title.trim()) return toast.error('Preencha nome e título');
    if (new Date(c.end) < new Date(c.start)) return toast.error('A data final deve ser após a inicial');
    upsert({ ...c, id: c.id || uid(isAd ? 'ad-' : 'cp-') });
    log(`${value.id ? 'Atualizou' : 'Criou'} ${isAd ? 'anúncio' : 'campanha'} "${c.name}"`, 'marketing');
    toast.success(value.id ? 'Alterações salvas' : isAd ? 'Anúncio criado' : 'Campanha criada');
    onClose();
  };
  return (
    <Modal open onClose={onClose} size="xl" title={value.id ? `Editar ${isAd ? 'anúncio' : 'campanha'}` : isAd ? 'Novo anúncio' : 'Nova campanha'}
      footer={<><Button variant="outline" size="sm" onClick={onClose}>Cancelar</Button><Button size="sm" onClick={save}>Salvar</Button></>}>
      <div className="grid gap-6 lg:grid-cols-[1fr_340px]">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Nome interno" required className="sm:col-span-2"><Input value={c.name} onChange={(e) => set('name', e.target.value)} placeholder="Ex.: Coleção Inverno" /></Field>
          <Field label="Título exibido" required><Input value={c.title} onChange={(e) => set('title', e.target.value)} /></Field>
          <Field label="Texto do botão"><Input value={c.cta ?? ''} onChange={(e) => set('cta', e.target.value)} /></Field>
          <Field label="Descrição" className="sm:col-span-2"><Textarea value={c.description} onChange={(e) => set('description', e.target.value)} className="min-h-[70px]" /></Field>
          {isAd && <Field label="Anunciante / marca parceira" className="sm:col-span-2"><Input value={c.advertiser ?? ''} onChange={(e) => set('advertiser', e.target.value)} /></Field>}
          <Field label="Link de destino"><Input value={c.link} onChange={(e) => set('link', e.target.value)} /></Field>
          <Field label="Posição"><Select value={c.position} onChange={(e) => set('position', e.target.value as Campaign['position'])}>{Object.entries(POSITIONS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</Select></Field>
          <Field label="Início"><Input type="date" value={c.start.slice(0, 10)} onChange={(e) => set('start', new Date(e.target.value + 'T00:00').toISOString())} /></Field>
          <Field label="Fim"><Input type="date" value={c.end.slice(0, 10)} onChange={(e) => set('end', new Date(e.target.value + 'T23:59').toISOString())} /></Field>
          <Field label="Orçamento (R$)"><Input type="number" value={c.budget} onChange={(e) => set('budget', Number(e.target.value))} /></Field>
          <Field label="Status"><Select value={c.status} onChange={(e) => set('status', e.target.value as Campaign['status'])}>{Object.entries(CAMPAIGN_STATUS).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}</Select></Field>
          <Field label="Imagem" className="sm:col-span-2">
            <div className="grid grid-cols-5 gap-2">
              {IMAGE_OPTIONS.slice(0, 10).map((o) => (
                <button key={o.k} type="button" onClick={() => set('banner', o.v)} className={`aspect-[4/3] overflow-hidden rounded-lg border-2 ${c.banner === o.v ? 'border-gold' : 'border-transparent'}`}><img src={o.v} alt="" className="h-full w-full object-cover" /></button>
              ))}
            </div>
            <Input className="mt-2" value={c.banner} onChange={(e) => set('banner', e.target.value)} placeholder="ou cole a URL da imagem" leading={<ImageIcon className="h-4 w-4" />} />
          </Field>
        </div>
        <div>
          <p className="label mb-2">Pré-visualização na loja</p>
          <BannerPreview c={c} />
          <p className="mt-3 text-xs text-graphite">Posição: {POSITIONS[c.position]} · {fdate(c.start)} a {fdate(c.end)}</p>
        </div>
      </div>
    </Modal>
  );
}

export function BannerPreview({ c, compact: small }: { c: Campaign; compact?: boolean }) {
  return (
    <div className={`relative overflow-hidden rounded-xl bg-ink ${small ? 'aspect-[16/7]' : 'aspect-[4/5]'}`}>
      {c.banner && <img src={c.banner} alt="" className="absolute inset-0 h-full w-full object-cover opacity-80" />}
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/10 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 p-5 text-white">
        {c.kind === 'ad' && <span className="mb-2 inline-block rounded bg-white/20 px-1.5 py-0.5 text-[10px] uppercase tracking-widest">Patrocinado{c.advertiser ? ` · ${c.advertiser}` : ''}</span>}
        <p className="font-display text-2xl leading-tight">{c.title || 'Título do banner'}</p>
        {!small && <p className="mt-1 text-sm text-white/80">{c.description || 'Descrição da campanha'}</p>}
        <span className="mt-3 inline-block rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-ink">{c.cta || 'Saiba mais'}</span>
      </div>
    </div>
  );
}

export function CampaignTable({ list, onEdit }: { list: Campaign[]; onEdit: (c: Campaign) => void }) {
  const upsert = useStore((s) => s.upsertCampaign);
  const del = useStore((s) => s.deleteCampaign);
  const [confirm, setConfirm] = useState<Campaign | null>(null);
  return (
    <Card padded={false}>
      <div className="overflow-x-auto">
        <table className="table-x w-full min-w-[860px]">
          <thead className="bg-mist/50"><tr><th>Campanha</th><th>Posição</th><th>Período</th><th>Impressões</th><th>Cliques</th><th>CTR</th><th>Conversões</th><th>Status</th><th className="text-right">Ações</th></tr></thead>
          <tbody>
            {list.map((c) => (
              <tr key={c.id}>
                <td><div className="flex items-center gap-3"><img src={c.banner} alt="" className="h-10 w-14 rounded object-cover" /><div><p className="font-medium">{c.name}</p><p className="text-xs text-graphite">{c.advertiser || c.title}</p></div></div></td>
                <td className="text-xs">{POSITIONS[c.position]}</td>
                <td className="whitespace-nowrap text-xs">{fdate(c.start)} – {fdate(c.end)}</td>
                <td>{compact(c.impressions)}</td><td>{compact(c.clicks)}</td><td>{pct(ctr(c), 2)}</td><td>{num(c.conversions)}</td>
                <td><Badge tone={CAMPAIGN_STATUS[c.status].tone} dot>{CAMPAIGN_STATUS[c.status].label}</Badge></td>
                <td>
                  <div className="flex justify-end gap-1">
                    {(c.status === 'active' || c.status === 'paused') && <button title={c.status === 'active' ? 'Pausar' : 'Retomar'} className="rounded-lg p-2 hover:bg-mist" onClick={() => { upsert({ ...c, status: c.status === 'active' ? 'paused' : 'active' }); toast.info(c.status === 'active' ? 'Campanha pausada' : 'Campanha retomada'); }}>{c.status === 'active' ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}</button>}
                    <button title="Duplicar" className="rounded-lg p-2 hover:bg-mist" onClick={() => { upsert({ ...c, id: uid('cp-'), name: `${c.name} (cópia)`, status: 'scheduled', impressions: 0, clicks: 0, conversions: 0 }); toast.success('Campanha duplicada'); }}><Copy className="h-4 w-4" /></button>
                    <button title="Editar" className="rounded-lg p-2 hover:bg-mist" onClick={() => onEdit(c)}><Pencil className="h-4 w-4" /></button>
                    <button title="Excluir" className="rounded-lg p-2 text-red-600 hover:bg-red-50" onClick={() => setConfirm(c)}><Trash2 className="h-4 w-4" /></button>
                  </div>
                </td>
              </tr>
            ))}
            {!list.length && <tr><td colSpan={9} className="py-10 text-center text-graphite">Nenhum item neste filtro.</td></tr>}
          </tbody>
        </table>
      </div>
      <ConfirmDialog open={!!confirm} onClose={() => setConfirm(null)} title="Excluir campanha?" description={`"${confirm?.name}" será removida.`} confirmLabel="Excluir" onConfirm={() => { if (confirm) { del(confirm.id); toast.success('Excluída'); } setConfirm(null); }} />
    </Card>
  );
}

export default function Marketing() {
  const campaigns = useStore((s) => s.campaigns);
  const customers = useStore((s) => s.customers);
  const [tab, setTab] = useState<'all' | Campaign['status']>('all');
  const [edit, setEdit] = useState<Campaign | null>(null);
  const [mail, setMail] = useState(false);
  const list = useMemo(() => campaigns.filter((c) => c.kind === 'campaign'), [campaigns]);
  const shown = tab === 'all' ? list : list.filter((c) => c.status === tab);
  const totals = list.reduce((a, c) => ({ i: a.i + c.impressions, k: a.k + c.clicks, v: a.v + c.conversions, b: a.b + c.budget }), { i: 0, k: 0, v: 0, b: 0 });
  const heroes = list.filter((c) => c.position === 'hero');
  const optIn = Math.round(customers.length * 0.7);

  return (
    <div className="space-y-6">
      <PageHeader title="Marketing" subtitle="Campanhas, banners da loja e comunicação com clientes" actions={<>
        <Button variant="outline" size="sm" icon={<Mail className="h-4 w-4" />} onClick={() => setMail(true)}>E-mail marketing</Button>
        <Button size="sm" icon={<Plus className="h-4 w-4" />} onClick={() => setEdit(blankCampaign('campaign'))}>Nova campanha</Button>
      </>} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Impressões" value={compact(totals.i)} icon={<Eye className="h-4 w-4" />} delta={12.4} />
        <StatCard label="Cliques" value={compact(totals.k)} icon={<MousePointerClick className="h-4 w-4" />} delta={8.1} />
        <StatCard label="CTR médio" value={pct(totals.i ? (totals.k / totals.i) * 100 : 0, 2)} icon={<Target className="h-4 w-4" />} />
        <StatCard tone="dark" label="Conversões" value={num(totals.v)} icon={<TrendingUp className="h-4 w-4" />} hint={`investimento ${brl(totals.b)}`} />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2" title="Desempenho por campanha"><BarSeries data={list.map((c) => ({ label: c.name.split(' ').slice(0, 2).join(' '), cliques: c.clicks, conversoes: c.conversions }))} series={[{ key: 'cliques', name: 'Cliques', color: '#0e0e10' }, { key: 'conversoes', name: 'Conversões', color: '#b8965a' }]} money={false} /></Card>
        <Card title="Editor de banners da home" subtitle="Banners principais em exibição" action={<Link to="/loja" target="_blank" className="text-xs font-medium underline">Ver loja</Link>}>
          <div className="space-y-3">
            {heroes.map((c) => (
              <button key={c.id} onClick={() => setEdit(c)} className="group block w-full text-left">
                <BannerPreview c={c} compact />
                <div className="mt-1.5 flex items-center justify-between text-xs"><span className="font-medium">{c.name}</span><Badge tone={CAMPAIGN_STATUS[c.status].tone}>{CAMPAIGN_STATUS[c.status].label}</Badge></div>
              </button>
            ))}
            <Button variant="outline" size="sm" block icon={<Plus className="h-4 w-4" />} onClick={() => setEdit({ ...blankCampaign('campaign'), position: 'hero' })}>Adicionar banner</Button>
          </div>
        </Card>
      </div>
      <Tabs variant="pill" value={tab} onChange={setTab} tabs={[{ id: 'all', label: 'Todas', count: list.length }, ...(['active', 'scheduled', 'paused', 'ended'] as const).map((s) => ({ id: s, label: CAMPAIGN_STATUS[s].label, count: list.filter((c) => c.status === s).length }))]} />
      <CampaignTable list={shown} onEdit={setEdit} />
      <Card title="Orçamento consumido">
        <div className="space-y-4">
          {list.map((c) => { const used = Math.min(100, (c.clicks * 0.35 / Math.max(1, c.budget)) * 100); return (
            <div key={c.id}><div className="mb-1 flex justify-between text-sm"><span>{c.name}</span><span className="text-graphite">{brl((used / 100) * c.budget)} de {brl(c.budget)}</span></div><Progress value={used} tone={used > 90 ? 'red' : 'gold'} /></div>
          ); })}
        </div>
      </Card>
      <DemoNotice>Métricas de impressões, cliques e conversões são simuladas para demonstração.</DemoNotice>
      {edit && <CampaignModal value={edit} onClose={() => setEdit(null)} />}
      {mail && <MailModal onClose={() => setMail(false)} count={optIn} />}
    </div>
  );
}

function MailModal({ onClose, count }: { onClose: () => void; count: number }) {
  const [subject, setSubject] = useState('Novidades da semana na CustomStore ✨');
  const [body, setBody] = useState('Olá! Separamos peças novas da coleção Alto Verão especialmente para você. Use o cupom CUSTOM10 e ganhe 10% off.');
  const [segment, setSegment] = useState('newsletter');
  return (
    <Modal open onClose={onClose} size="lg" title="Disparo de e-mail marketing" subtitle="Simulação — nenhum e-mail real é enviado"
      footer={<><Button variant="outline" size="sm" onClick={onClose}>Cancelar</Button><Button size="sm" icon={<Send className="h-4 w-4" />} onClick={() => { toast.success('Disparo simulado', `${segment === 'newsletter' ? count : 'todos os'} contatos na fila`); onClose(); }}>Agendar envio</Button></>}>
      <div className="grid gap-4">
        <Field label="Segmento"><Select value={segment} onChange={(e) => setSegment(e.target.value)}><option value="newsletter">Inscritos na newsletter ({count})</option><option value="vip">Clientes VIP</option><option value="inactive">Inativos há 90 dias</option><option value="all">Todos os clientes</option></Select></Field>
        <Field label="Assunto"><Input value={subject} onChange={(e) => setSubject(e.target.value)} /></Field>
        <Field label="Mensagem"><Textarea value={body} onChange={(e) => setBody(e.target.value)} /></Field>
        <div className="rounded-xl border border-line p-5"><p className="text-xs text-graphite">Prévia</p><p className="mt-2 font-display text-2xl">CUSTOMSTORE</p><p className="mt-3 font-semibold">{subject}</p><p className="mt-2 text-sm text-graphite">{body}</p></div>
      </div>
    </Modal>
  );
}
