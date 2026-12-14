import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, Mail, Lock, User, CheckCircle2 } from 'lucide-react';
import { Button, Field, Input, Checkbox, DemoNotice } from '@/components/ui';
import { useStore } from '@/store/useStore';
import { toast } from '@/store/toast';
import { maskCpf, maskPhone } from '@/lib/utils';
import { EDITORIAL } from '@/data/images';

function AuthShell({ title, subtitle, children, image = EDITORIAL.women3 }: { title: string; subtitle: string; children: React.ReactNode; image?: string }) {
  return (
    <div className="container-x grid min-h-[70vh] gap-10 py-12 lg:grid-cols-2 lg:items-center">
      <div className="mx-auto w-full max-w-md animate-fadeUp">
        <h1 className="h-display text-4xl">{title}</h1>
        <p className="mt-2 text-sm text-graphite">{subtitle}</p>
        <div className="mt-8">{children}</div>
      </div>
      <div className="relative hidden h-[620px] overflow-hidden rounded-3xl lg:block">
        <img src={image} alt="" className="h-full w-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/70 to-transparent" />
        <div className="absolute bottom-10 left-10 right-10 text-white">
          <p className="eyebrow text-gold-light">CustomStore Club</p>
          <p className="h-display mt-2 text-3xl">Benefícios exclusivos para clientes cadastrados</p>
          <ul className="mt-4 space-y-1.5 text-sm text-white/80">
            {['Acompanhamento de pedidos em tempo real', 'Lista de favoritos sincronizada', 'Cupons de aniversário e pré-vendas', 'Checkout em um clique'].map((t) => <li key={t} className="flex items-center gap-2"><CheckCircle2 className="h-4 w-4 text-gold" />{t}</li>)}
          </ul>
        </div>
      </div>
    </div>
  );
}

export function Login() {
  const login = useStore((s) => s.loginCustomer);
  const customers = useStore((s) => s.customers);
  const [params] = useSearchParams();
  const nav = useNavigate();
  const [email, setEmail] = useState('');
  const [pass, setPass] = useState('');
  const [err, setErr] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (!/\S+@\S+\.\S+/.test(email)) er.email = 'E-mail inválido';
    if (pass.length < 4) er.pass = 'Senha deve ter ao menos 4 caracteres';
    setErr(er);
    if (Object.keys(er).length) return;
    setLoading(true);
    setTimeout(() => {
      const c = login(email);
      toast.success(`Bem-vinda(o), ${c?.name.split(' ')[0]}!`);
      nav(params.get('next') ?? '/loja/conta');
    }, 600);
  };
  return (
    <AuthShell title="Entrar" subtitle="Acesse sua conta para acompanhar pedidos e favoritos.">
      <form onSubmit={submit} className="space-y-4">
        <Field label="E-mail" error={err.email}><Input leading={<Mail className="h-4 w-4" />} value={email} onChange={(e) => setEmail(e.target.value)} invalid={!!err.email} placeholder="voce@email.com" /></Field>
        <Field label="Senha" error={err.pass}><Input leading={<Lock className="h-4 w-4" />} type="password" value={pass} onChange={(e) => setPass(e.target.value)} invalid={!!err.pass} placeholder="••••••" /></Field>
        <div className="flex items-center justify-between text-sm">
          <Checkbox checked onChange={() => {}} label="Lembrar de mim" />
          <Link to="/loja/recuperar-senha" className="text-graphite underline-offset-2 hover:underline">Esqueci minha senha</Link>
        </div>
        <Button type="submit" block size="lg" loading={loading}>Entrar</Button>
        <button type="button" onClick={() => { setEmail(customers[0].email); setPass('demo123'); }} className="w-full rounded-lg border border-dashed border-gold bg-gold-soft py-2.5 text-xs font-medium text-gold-dark">Preencher com cliente demonstrativo</button>
        <p className="text-center text-sm text-graphite">Ainda não tem conta? <Link to="/loja/cadastro" className="font-medium text-ink underline">Cadastre-se</Link></p>
      </form>
      <DemoNotice className="mt-6">Autenticação demonstrativa, sem backend. Qualquer senha é aceita.</DemoNotice>
    </AuthShell>
  );
}

export function Register() {
  const register = useStore((s) => s.registerCustomer);
  const nav = useNavigate();
  const [d, setD] = useState({ name: '', email: '', cpf: '', phone: '', pass: '', pass2: '' });
  const [accept, setAccept] = useState(false);
  const [err, setErr] = useState<Record<string, string>>({});
  const set = (k: keyof typeof d, v: string) => setD((x) => ({ ...x, [k]: v }));
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const er: Record<string, string> = {};
    if (d.name.trim().split(' ').length < 2) er.name = 'Informe nome e sobrenome';
    if (!/\S+@\S+\.\S+/.test(d.email)) er.email = 'E-mail inválido';
    if (d.cpf.replace(/\D/g, '').length !== 11) er.cpf = 'CPF inválido';
    if (d.phone.replace(/\D/g, '').length < 10) er.phone = 'Telefone inválido';
    if (d.pass.length < 6) er.pass = 'Mínimo de 6 caracteres';
    if (d.pass !== d.pass2) er.pass2 = 'As senhas não coincidem';
    if (!accept) er.accept = 'Aceite os termos para continuar';
    setErr(er);
    if (Object.keys(er).length) return toast.error('Verifique os campos');
    register({ name: d.name, email: d.email, cpf: d.cpf, phone: d.phone });
    toast.success('Conta criada com sucesso!', 'Use BEMVINDO15 na primeira compra.');
    nav('/loja/conta');
  };
  return (
    <AuthShell title="Criar conta" subtitle="Cadastre-se e ganhe 15% de desconto na primeira compra." image={EDITORIAL.street}>
      <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <Field label="Nome completo" error={err.name} className="sm:col-span-2"><Input leading={<User className="h-4 w-4" />} value={d.name} onChange={(e) => set('name', e.target.value)} invalid={!!err.name} /></Field>
        <Field label="E-mail" error={err.email} className="sm:col-span-2"><Input value={d.email} onChange={(e) => set('email', e.target.value)} invalid={!!err.email} /></Field>
        <Field label="CPF" error={err.cpf}><Input value={d.cpf} onChange={(e) => set('cpf', maskCpf(e.target.value))} invalid={!!err.cpf} /></Field>
        <Field label="Celular" error={err.phone}><Input value={d.phone} onChange={(e) => set('phone', maskPhone(e.target.value))} invalid={!!err.phone} /></Field>
        <Field label="Senha" error={err.pass}><Input type="password" value={d.pass} onChange={(e) => set('pass', e.target.value)} invalid={!!err.pass} /></Field>
        <Field label="Confirmar senha" error={err.pass2}><Input type="password" value={d.pass2} onChange={(e) => set('pass2', e.target.value)} invalid={!!err.pass2} /></Field>
        <div className="sm:col-span-2">
          <Checkbox checked={accept} onChange={setAccept} label={<span>Li e aceito os <Link to="/loja/institucional/termos" className="underline">termos de uso</Link> e a <Link to="/loja/institucional/privacidade" className="underline">política de privacidade</Link></span>} />
          {err.accept && <p className="mt-1 text-xs text-red-600">{err.accept}</p>}
        </div>
        <Button type="submit" block size="lg" className="sm:col-span-2">Criar minha conta</Button>
        <p className="text-center text-sm text-graphite sm:col-span-2">Já tem conta? <Link to="/loja/entrar" className="font-medium text-ink underline">Entrar</Link></p>
      </form>
    </AuthShell>
  );
}

export function Recover() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  return (
    <AuthShell title="Recuperar senha" subtitle="Enviaremos um link para redefinir sua senha.">
      {sent ? (
        <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 text-sm text-emerald-800">
          <CheckCircle2 className="mb-3 h-6 w-6" />
          <p className="font-semibold">E-mail enviado!</p>
          <p className="mt-1">Se houver uma conta associada a <b>{email}</b>, você receberá as instruções em instantes (simulação).</p>
          <Link to="/loja/entrar"><Button className="mt-5" variant="outline">Voltar ao login</Button></Link>
        </div>
      ) : (
        <form onSubmit={(e) => { e.preventDefault(); if (!/\S+@\S+\.\S+/.test(email)) return toast.error('E-mail inválido'); setSent(true); }} className="space-y-4">
          <Field label="E-mail cadastrado"><Input leading={<Mail className="h-4 w-4" />} value={email} onChange={(e) => setEmail(e.target.value)} placeholder="voce@email.com" /></Field>
          <Button type="submit" block size="lg">Enviar link de recuperação</Button>
          <Link to="/loja/entrar" className="flex items-center justify-center gap-1.5 text-sm text-graphite hover:text-ink"><ArrowLeft className="h-4 w-4" /> Voltar ao login</Link>
        </form>
      )}
    </AuthShell>
  );
}
