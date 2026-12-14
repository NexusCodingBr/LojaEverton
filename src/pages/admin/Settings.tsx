import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Store, Palette, Image as ImageIcon, Phone, Share2, CreditCard, Truck, Search, Bell, Users as UsersIcon, Lock, FileText, Save, ExternalLink, RotateCcw } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { Button, Card, DemoNotice, Field, Input, Switch, Textarea, Tabs, ConfirmDialog } from '@/components/ui';
import { PageHeader } from '@/components/admin/Charts';
import { maskPhone } from '@/lib/utils';
import { toast } from '@/store/toast';
import { SeoEditor } from './Seo';
import type { StoreSettings } from '@/types';

const SECTIONS = [
  { id: 'loja', label: 'Dados da loja', icon: Store }, { id: 'identidade', label: 'Identidade visual', icon: Palette }, { id: 'logo', label: 'Logotipo', icon: ImageIcon },
  { id: 'contatos', label: 'Contatos', icon: Phone }, { id: 'redes', label: 'Redes sociais', icon: Share2 }, { id: 'pagamentos', label: 'Pagamentos', icon: CreditCard },
  { id: 'frete', label: 'Frete', icon: Truck }, { id: 'seo', label: 'SEO', icon: Search }, { id: 'notificacoes', label: 'Notificações', icon: Bell },
  { id: 'usuarios', label: 'Usuários', icon: UsersIcon }, { id: 'permissoes', label: 'Permissões', icon: Lock }, { id: 'politicas', label: 'Políticas', icon: FileText },
] as const;
type Sec = (typeof SECTIONS)[number]['id'];

const NOTIF_LABELS: Record<string, string> = { newOrder: 'Novo pedido recebido', lowStock: 'Estoque baixo', newReview: 'Nova avaliação', dailyReport: 'Relatório diário por e-mail', cashClosing: 'Fechamento de caixa', paymentFailed: 'Falha de pagamento' };
const PALETTES = [{ p: '#0e0e10', a: '#b8965a', n: 'CustomStore (padrão)' }, { p: '#1f2a44', a: '#c9a96e', n: 'Navy & ouro' }, { p: '#2d2a26', a: '#a3836a', n: 'Terra' }, { p: '#111827', a: '#9ca3af', n: 'Monocromático' }];
const POLICY_LABELS = { privacy: 'Política de privacidade', returns: 'Trocas e devoluções', terms: 'Termos de uso', shipping: 'Política de entrega' } as const;

export default function Settings() {
  const settings = useStore((s) => s.settings);
  const updateSettings = useStore((s) => s.updateSettings);
  const resetDemo = useStore((s) => s.resetDemo);
  const [sec, setSec] = useState<Sec>('loja');
  const [d, setD] = useState<StoreSettings>(settings);
  const [policy, setPolicy] = useState<keyof StoreSettings['policies']>('privacy');
  const [reset, setReset] = useState(false);
  const set = <K extends keyof StoreSettings>(k: K, v: StoreSettings[K]) => setD((p) => ({ ...p, [k]: v }));
  const dirty = JSON.stringify(d) !== JSON.stringify(settings);
  const save = () => { updateSettings(d); toast.success('Configurações salvas'); };
  const f = (k: keyof StoreSettings, label: string, opts: { mask?: (v: string) => string; className?: string; placeholder?: string } = {}) => (
    <Field label={label} className={opts.className}><Input value={String(d[k] ?? '')} placeholder={opts.placeholder} onChange={(e) => set(k, (opts.mask ? opts.mask(e.target.value) : e.target.value) as never)} /></Field>
  );

  return (
    <div className="space-y-6">
      <PageHeader title="Configurações" subtitle="Preferências gerais da loja" actions={<>
        {dirty && <Button variant="ghost" size="sm" onClick={() => setD(settings)}>Descartar</Button>}
        <Button size="sm" icon={<Save className="h-4 w-4" />} disabled={!dirty} onClick={save}>Salvar alterações</Button>
      </>} />
      <div className="grid gap-6 lg:grid-cols-[230px_1fr]">
        <nav className="no-scrollbar flex gap-1 overflow-x-auto lg:flex-col">
          {SECTIONS.map((s) => <button key={s.id} onClick={() => setSec(s.id)} className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-left text-sm transition ${sec === s.id ? 'bg-ink text-white' : 'text-graphite hover:bg-mist hover:text-ink'}`}><s.icon className="h-4 w-4" />{s.label}</button>)}
        </nav>
        <div className="min-w-0 space-y-6">
          {sec === 'loja' && <Card title="Dados da loja"><div className="grid gap-4 sm:grid-cols-2">{f('storeName', 'Nome fantasia')}{f('legalName', 'Razão social')}{f('cnpj', 'CNPJ')}{f('tagline', 'Slogan')}{f('address', 'Endereço', { className: 'sm:col-span-2' })}</div></Card>}
          {sec === 'identidade' && (
            <Card title="Identidade visual">
              <div className="grid gap-6 lg:grid-cols-2">
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <Field label="Cor principal"><div className="flex gap-2"><input type="color" value={d.primaryColor} onChange={(e) => set('primaryColor', e.target.value)} className="h-11 w-12 rounded-lg border border-line" /><Input value={d.primaryColor} onChange={(e) => set('primaryColor', e.target.value)} /></div></Field>
                    <Field label="Cor de destaque"><div className="flex gap-2"><input type="color" value={d.accentColor} onChange={(e) => set('accentColor', e.target.value)} className="h-11 w-12 rounded-lg border border-line" /><Input value={d.accentColor} onChange={(e) => set('accentColor', e.target.value)} /></div></Field>
                  </div>
                  <p className="label">Paletas sugeridas</p>
                  <div className="grid grid-cols-2 gap-2">{PALETTES.map((p) => <button key={p.n} onClick={() => setD({ ...d, primaryColor: p.p, accentColor: p.a })} className="flex items-center gap-2 rounded-xl border border-line p-2.5 text-left text-xs hover:border-ink"><span className="flex"><span className="h-6 w-6 rounded-l-md" style={{ background: p.p }} /><span className="h-6 w-6 rounded-r-md" style={{ background: p.a }} /></span>{p.n}</button>)}</div>
                </div>
                <div><p className="label mb-2">Pré-visualização</p><StorePreview s={d} /></div>
              </div>
            </Card>
          )}
          {sec === 'logo' && (
            <Card title="Logotipo">
              <div className="grid gap-6 lg:grid-cols-2">
                <div className="space-y-4">{f('logoText', 'Texto do logotipo')}
                  <div className="rounded-xl border-2 border-dashed border-line p-6 text-center text-sm text-graphite"><ImageIcon className="mx-auto mb-2 h-6 w-6" />Arraste um arquivo SVG/PNG ou <button className="font-medium text-ink underline" onClick={() => toast.info('Upload simulado', 'Na demonstração o logotipo é gerado a partir do texto')}>selecione</button></div>
                </div>
                <div className="grid gap-3">
                  <div className="grid h-28 place-items-center rounded-xl bg-white ring-1 ring-line"><span className="font-display text-3xl tracking-[0.3em]" style={{ color: d.primaryColor }}>{d.logoText}</span></div>
                  <div className="grid h-28 place-items-center rounded-xl" style={{ background: d.primaryColor }}><span className="font-display text-3xl tracking-[0.3em] text-white">{d.logoText}</span></div>
                </div>
              </div>
            </Card>
          )}
          {sec === 'contatos' && <Card title="Contatos"><div className="grid gap-4 sm:grid-cols-2">{f('email', 'E-mail de atendimento')}{f('phone', 'Telefone', { mask: maskPhone })}{f('whatsapp', 'WhatsApp', { mask: maskPhone })}</div></Card>}
          {sec === 'redes' && <Card title="Redes sociais"><div className="grid gap-4 sm:grid-cols-2">{f('instagram', 'Instagram', { placeholder: '@usuario' })}{f('facebook', 'Facebook')}{f('tiktok', 'TikTok')}{f('pinterest', 'Pinterest')}{f('youtube', 'YouTube')}</div></Card>}
          {sec === 'pagamentos' && (
            <Card title="Pagamentos" action={<Link to="/admin/pagamentos" className="flex items-center gap-1 text-xs font-medium underline">Gerenciar gateways <ExternalLink className="h-3 w-3" /></Link>}>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Parcelas sem juros"><Input type="number" min={1} max={12} value={d.maxInstallments} onChange={(e) => set('maxInstallments', Number(e.target.value))} /></Field>
                <Field label="Desconto PIX (%)"><Input type="number" value={d.pixDiscount} onChange={(e) => set('pixDiscount', Number(e.target.value))} /></Field>
              </div>
            </Card>
          )}
          {sec === 'frete' && (
            <Card title="Frete" action={<Link to="/admin/frete" className="flex items-center gap-1 text-xs font-medium underline">Modalidades <ExternalLink className="h-3 w-3" /></Link>}>
              <Field label="Frete grátis acima de (R$)"><Input type="number" value={d.freeShippingAbove} onChange={(e) => set('freeShippingAbove', Number(e.target.value))} /></Field>
            </Card>
          )}
          {sec === 'seo' && <Card title="SEO global (página inicial)"><SeoEditor value={d.seo} path="/" onSave={(seo) => { setD({ ...d, seo }); updateSettings({ seo }); }} /></Card>}
          {sec === 'notificacoes' && (
            <Card title="Notificações"><div className="divide-y divide-line">{Object.keys(d.notifications).map((k) => (
              <div key={k} className="flex items-center justify-between py-3"><span className="text-sm">{NOTIF_LABELS[k] ?? k}</span><Switch checked={d.notifications[k]} onChange={(v) => set('notifications', { ...d.notifications, [k]: v })} /></div>
            ))}</div></Card>
          )}
          {(sec === 'usuarios' || sec === 'permissoes') && (
            <Card title={sec === 'usuarios' ? 'Usuários' : 'Permissões'}>
              <p className="text-sm text-graphite">{sec === 'usuarios' ? 'Cadastre a equipe, defina perfis, comissões e metas.' : 'Defina quais módulos cada perfil pode acessar.'}</p>
              <Link to="/admin/usuarios"><Button className="mt-4" size="sm" icon={<UsersIcon className="h-4 w-4" />}>Abrir gestão de usuários</Button></Link>
              <div className="mt-6 grid gap-3 sm:grid-cols-2">
                <Switch checked label="Exigir autenticação em dois fatores (simulado)" onChange={() => toast.info('Configuração de demonstração')} />
                <Switch checked={false} label="Bloquear acesso fora do horário comercial" onChange={() => toast.info('Configuração de demonstração')} />
              </div>
            </Card>
          )}
          {sec === 'politicas' && (
            <Card title="Políticas da loja">
              <Tabs variant="pill" value={policy} onChange={setPolicy} tabs={(Object.keys(POLICY_LABELS) as (keyof typeof POLICY_LABELS)[]).map((k) => ({ id: k, label: POLICY_LABELS[k] }))} />
              <div className="mt-4 grid gap-6 lg:grid-cols-2">
                <Textarea className="min-h-[260px]" value={d.policies[policy]} onChange={(e) => set('policies', { ...d.policies, [policy]: e.target.value })} />
                <div className="rounded-xl border border-line bg-white p-6"><p className="eyebrow">Pré-visualização</p><h3 className="mt-2 font-display text-3xl">{POLICY_LABELS[policy]}</h3><div className="mt-4 whitespace-pre-line text-sm leading-relaxed text-graphite">{d.policies[policy]}</div></div>
              </div>
            </Card>
          )}
          <Card title="Dados de demonstração">
            <div className="flex flex-wrap items-center justify-between gap-3"><p className="text-sm text-graphite">Restaura produtos, pedidos, financeiro e configurações para o estado original.</p><Button variant="outline" size="sm" icon={<RotateCcw className="h-4 w-4" />} onClick={() => setReset(true)}>Restaurar dados</Button></div>
          </Card>
          <DemoNotice />
        </div>
      </div>
      <ConfirmDialog open={reset} onClose={() => setReset(false)} title="Restaurar dados de demonstração?" description="Todas as alterações feitas nesta sessão serão perdidas." confirmLabel="Restaurar" onConfirm={() => { resetDemo(); setReset(false); setTimeout(() => location.reload(), 300); toast.success('Dados restaurados'); }} />
    </div>
  );
}

function StorePreview({ s }: { s: StoreSettings }) {
  return (
    <div className="overflow-hidden rounded-xl ring-1 ring-line">
      <div className="py-1.5 text-center text-[10px] text-white" style={{ background: s.primaryColor }}>Frete grátis acima de R$ {s.freeShippingAbove}</div>
      <div className="flex items-center justify-between border-b border-line bg-white px-4 py-3"><span className="font-display text-lg tracking-[0.25em]" style={{ color: s.primaryColor }}>{s.logoText}</span><span className="flex gap-3 text-[10px] text-graphite"><span>Feminino</span><span>Masculino</span><span style={{ color: s.accentColor }}>Ofertas</span></span></div>
      <div className="bg-mist p-5"><p className="text-[10px] uppercase tracking-widest" style={{ color: s.accentColor }}>Nova coleção</p><p className="font-display text-2xl">{s.tagline}</p><span className="mt-3 inline-block rounded-full px-4 py-1.5 text-xs text-white" style={{ background: s.primaryColor }}>Comprar agora</span></div>
    </div>
  );
}
