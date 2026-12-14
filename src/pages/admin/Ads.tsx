import { useMemo, useState } from 'react';
import { Plus, Eye, MousePointerClick, Target, TrendingUp, LayoutTemplate } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { Badge, Button, Card, DemoNotice, StatCard, Tabs } from '@/components/ui';
import { BarSeries, Donut, PageHeader } from '@/components/admin/Charts';
import { brl, compact, num, pct } from '@/lib/utils';
import { BannerPreview, CampaignModal, CampaignTable, CAMPAIGN_STATUS, POSITIONS, blankCampaign, ctr } from './Marketing';
import type { Campaign } from '@/types';

export default function Ads() {
  const campaigns = useStore((s) => s.campaigns);
  const [edit, setEdit] = useState<Campaign | null>(null);
  const [pos, setPos] = useState<'all' | Campaign['position']>('all');
  const ads = useMemo(() => campaigns.filter((c) => c.kind === 'ad'), [campaigns]);
  const shown = pos === 'all' ? ads : ads.filter((a) => a.position === pos);
  const t = ads.reduce((a, c) => ({ i: a.i + c.impressions, k: a.k + c.clicks, v: a.v + c.conversions, b: a.b + c.budget }), { i: 0, k: 0, v: 0, b: 0 });
  const active = ads.filter((a) => a.status === 'active');
  const preview = active[0] ?? ads[0];

  return (
    <div className="space-y-6">
      <PageHeader title="Anúncios" subtitle="Espaços publicitários internos da loja e marcas parceiras" actions={<Button size="sm" icon={<Plus className="h-4 w-4" />} onClick={() => setEdit(blankCampaign('ad'))}>Novo anúncio</Button>} />
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard label="Impressões" value={compact(t.i)} icon={<Eye className="h-4 w-4" />} />
        <StatCard label="Cliques" value={compact(t.k)} icon={<MousePointerClick className="h-4 w-4" />} />
        <StatCard label="CTR" value={pct(t.i ? (t.k / t.i) * 100 : 0, 2)} icon={<Target className="h-4 w-4" />} />
        <StatCard tone="gold" label="Conversões" value={num(t.v)} icon={<TrendingUp className="h-4 w-4" />} hint={`receita de mídia ${brl(t.b)}`} />
      </div>
      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2" title="CTR por anúncio"><BarSeries data={ads.map((a) => ({ label: a.name.split(' ').slice(0, 2).join(' '), ctr: Number(ctr(a).toFixed(2)) }))} series={[{ key: 'ctr', name: 'CTR %', color: '#b8965a' }]} money={false} /></Card>
        <Card title="Impressões por posição"><Donut money={false} data={Object.keys(POSITIONS).map((p) => ({ name: POSITIONS[p as Campaign['position']], value: ads.filter((a) => a.position === p).reduce((s, a) => s + a.impressions, 0) })).filter((d) => d.value)} /></Card>
      </div>
      <Card title="Prévia na loja" subtitle="Como o anúncio ativo aparece na home" action={<Badge tone="gold"><LayoutTemplate className="mr-1 h-3 w-3" />{preview ? POSITIONS[preview.position] : '—'}</Badge>}>
        <div className="rounded-xl border border-dashed border-line bg-mist/40 p-4">
          <div className="mb-3 grid grid-cols-4 gap-2 opacity-40">{[0, 1, 2, 3].map((i) => <div key={i} className="aspect-[3/4] rounded-lg bg-line" />)}</div>
          {preview ? <div className="mx-auto max-w-3xl"><BannerPreview c={preview} compact /></div> : <p className="py-8 text-center text-sm text-graphite">Nenhum anúncio cadastrado.</p>}
          <div className="mt-3 grid grid-cols-4 gap-2 opacity-40">{[0, 1, 2, 3].map((i) => <div key={i} className="aspect-[3/4] rounded-lg bg-line" />)}</div>
        </div>
        {preview && <p className="mt-3 text-xs text-graphite">Status: <Badge tone={CAMPAIGN_STATUS[preview.status].tone}>{CAMPAIGN_STATUS[preview.status].label}</Badge> · {active.length} anúncio(s) ativo(s) em rotação</p>}
      </Card>
      <Tabs variant="pill" value={pos} onChange={setPos} tabs={[{ id: 'all', label: 'Todas as posições', count: ads.length }, ...(Object.keys(POSITIONS) as Campaign['position'][]).map((p) => ({ id: p, label: POSITIONS[p], count: ads.filter((a) => a.position === p).length }))]} />
      <CampaignTable list={shown} onEdit={setEdit} />
      <DemoNotice>Métricas simuladas. Nenhuma rede de anúncios real está conectada.</DemoNotice>
      {edit && <CampaignModal value={edit} onClose={() => setEdit(null)} />}
    </div>
  );
}
