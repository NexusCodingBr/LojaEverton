import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Check, X, MessageSquare, Trash2, Star, Search } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { Badge, Button, Card, ConfirmDialog, DemoNotice, Input, Modal, Select, StatCard, Stars, Tabs, Textarea, Progress } from '@/components/ui';
import { PageHeader } from '@/components/admin/Charts';
import { fdate, num } from '@/lib/utils';
import { toast } from '@/store/toast';
import type { Review } from '@/types';

const STATUS = { approved: { label: 'Aprovada', tone: 'green' }, pending: { label: 'Pendente', tone: 'amber' }, rejected: { label: 'Rejeitada', tone: 'red' } } as const;

export default function Reviews() {
  const reviews = useStore((s) => s.reviews);
  const products = useStore((s) => s.products);
  const upsert = useStore((s) => s.upsertReview);
  const del = useStore((s) => s.deleteReview);
  const log = useStore((s) => s.log);
  const [tab, setTab] = useState<'all' | Review['status']>('pending');
  const [q, setQ] = useState('');
  const [rating, setRating] = useState(0);
  const [reply, setReply] = useState<Review | null>(null);
  const [confirm, setConfirm] = useState<Review | null>(null);

  const list = useMemo(() => reviews
    .filter((r) => tab === 'all' || r.status === tab)
    .filter((r) => !rating || r.rating === rating)
    .filter((r) => !q || `${r.customerName} ${r.title} ${r.comment} ${products.find((p) => p.id === r.productId)?.name}`.toLowerCase().includes(q.toLowerCase()))
    .sort((a, b) => b.date.localeCompare(a.date)), [reviews, tab, rating, q, products]);
  const approved = reviews.filter((r) => r.status === 'approved');
  const avg = approved.reduce((s, r) => s + r.rating, 0) / Math.max(1, approved.length);
  const setStatus = (r: Review, status: Review['status']) => { upsert({ ...r, status }); log(`${status === 'approved' ? 'Aprovou' : 'Rejeitou'} avaliação de ${r.customerName}`, 'marketing'); toast.success(status === 'approved' ? 'Avaliação aprovada' : 'Avaliação rejeitada'); };

  return (
    <div className="space-y-6">
      <PageHeader title="Avaliações" subtitle="Moderação das avaliações publicadas pelos clientes" />
      <div className="grid gap-4 lg:grid-cols-[1fr_1fr_1fr_1.4fr]">
        <StatCard label="Nota média" value={<span className="flex items-center gap-2">{avg.toFixed(1)} <Star className="h-5 w-5 fill-gold text-gold" /></span>} />
        <StatCard label="Pendentes de moderação" value={reviews.filter((r) => r.status === 'pending').length} tone="gold" />
        <StatCard label="Total publicadas" value={num(approved.length)} />
        <Card>
          <div className="space-y-1.5">{[5, 4, 3, 2, 1].map((n) => { const c = approved.filter((r) => r.rating === n).length; return (
            <button key={n} onClick={() => setRating(rating === n ? 0 : n)} className={`flex w-full items-center gap-2 text-xs ${rating === n ? 'font-semibold' : ''}`}><span className="w-3">{n}</span><Star className="h-3 w-3 fill-gold text-gold" /><Progress value={(c / Math.max(1, approved.length)) * 100} tone="gold" /><span className="w-6 text-right text-graphite">{c}</span></button>
          ); })}</div>
        </Card>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Tabs variant="pill" value={tab} onChange={setTab} tabs={[{ id: 'pending', label: 'Pendentes', count: reviews.filter((r) => r.status === 'pending').length }, { id: 'approved', label: 'Aprovadas' }, { id: 'rejected', label: 'Rejeitadas' }, { id: 'all', label: 'Todas', count: reviews.length }]} />
        <div className="w-64"><Input leading={<Search className="h-4 w-4" />} placeholder="Buscar" value={q} onChange={(e) => setQ(e.target.value)} className="h-9" /></div>
        <div className="w-40"><Select value={rating} onChange={(e) => setRating(Number(e.target.value))} className="h-9 py-1.5"><option value={0}>Todas as notas</option>{[5, 4, 3, 2, 1].map((n) => <option key={n} value={n}>{n} estrela(s)</option>)}</Select></div>
      </div>
      <div className="space-y-3">
        {list.map((r) => { const p = products.find((x) => x.id === r.productId); return (
          <Card key={r.id}>
            <div className="flex flex-col gap-4 sm:flex-row">
              {p && <Link to={`/loja/produto/${p.slug}`} target="_blank" className="shrink-0"><img src={p.images[0]} alt="" className="h-20 w-16 rounded-lg object-cover" /></Link>}
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2"><Stars value={r.rating} /><span className="font-semibold">{r.title}</span><Badge tone={STATUS[r.status].tone}>{STATUS[r.status].label}</Badge></div>
                <p className="mt-1 text-sm text-graphite">{r.comment}</p>
                <p className="mt-2 text-xs text-graphite">{r.customerName} · {fdate(r.date)} · {p?.name}</p>
                {r.reply && <div className="mt-3 rounded-lg border-l-2 border-gold bg-mist/60 p-3 text-sm"><p className="text-xs font-semibold">Resposta da loja</p>{r.reply}</div>}
              </div>
              <div className="flex shrink-0 flex-wrap gap-2 sm:flex-col">
                {r.status !== 'approved' && <Button size="sm" icon={<Check className="h-4 w-4" />} onClick={() => setStatus(r, 'approved')}>Aprovar</Button>}
                {r.status !== 'rejected' && <Button size="sm" variant="outline" icon={<X className="h-4 w-4" />} onClick={() => setStatus(r, 'rejected')}>Rejeitar</Button>}
                <Button size="sm" variant="ghost" icon={<MessageSquare className="h-4 w-4" />} onClick={() => setReply(r)}>{r.reply ? 'Editar resposta' : 'Responder'}</Button>
                <button className="self-start rounded-lg p-2 text-red-600 hover:bg-red-50 sm:self-auto" onClick={() => setConfirm(r)}><Trash2 className="h-4 w-4" /></button>
              </div>
            </div>
          </Card>
        ); })}
        {!list.length && <Card><p className="py-8 text-center text-sm text-graphite">Nenhuma avaliação neste filtro. 🎉</p></Card>}
      </div>
      <DemoNotice />
      {reply && <ReplyModal r={reply} onClose={() => setReply(null)} onSave={(text) => { upsert({ ...reply, reply: text, status: reply.status === 'pending' ? 'approved' : reply.status }); toast.success('Resposta publicada'); setReply(null); }} />}
      <ConfirmDialog open={!!confirm} onClose={() => setConfirm(null)} title="Excluir avaliação?" onConfirm={() => { if (confirm) del(confirm.id); toast.success('Avaliação excluída'); setConfirm(null); }} />
    </div>
  );
}

function ReplyModal({ r, onClose, onSave }: { r: Review; onClose: () => void; onSave: (t: string) => void }) {
  const [t, setT] = useState(r.reply ?? `Olá, ${r.customerName.split(' ')[0]}! Obrigado pela avaliação. `);
  return (
    <Modal open onClose={onClose} title="Responder avaliação" subtitle={`"${r.title}"`} footer={<><Button variant="outline" size="sm" onClick={onClose}>Cancelar</Button><Button size="sm" onClick={() => t.trim() ? onSave(t.trim()) : toast.error('Escreva a resposta')}>Publicar resposta</Button></>}>
      <p className="mb-3 rounded-lg bg-mist p-3 text-sm text-graphite">{r.comment}</p>
      <Textarea value={t} onChange={(e) => setT(e.target.value)} className="min-h-[120px]" />
    </Modal>
  );
}
