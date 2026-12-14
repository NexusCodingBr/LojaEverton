import type { ReactNode } from 'react';
import {
  Area, AreaChart, Bar, BarChart, CartesianGrid, Cell, Legend, Line, LineChart, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, ComposedChart,
} from 'recharts';
import { brl, compact, num } from '@/lib/utils';
import { CHART_COLORS } from '@/lib/labels';

const axis = { stroke: '#a3a3a8', fontSize: 11, tickLine: false, axisLine: false } as const;

export function ChartTooltip({ active, payload, label, money = true }: { active?: boolean; payload?: { name: string; value: number; color: string; dataKey: string }[]; label?: string; money?: boolean }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="min-w-[160px] rounded-xl border border-line bg-white/95 px-3.5 py-2.5 text-xs shadow-lift backdrop-blur">
      {label && <p className="mb-1.5 font-semibold text-ink">{label}</p>}
      {payload.map((p) => (
        <div key={p.dataKey} className="flex items-center justify-between gap-4 py-0.5">
          <span className="flex items-center gap-1.5 text-graphite"><span className="h-2 w-2 rounded-full" style={{ background: p.color }} />{p.name}</span>
          <span className="font-semibold text-ink">{money ? brl(p.value) : num(p.value)}</span>
        </div>
      ))}
    </div>
  );
}

const yMoney = (v: number) => `R$ ${compact(v)}`;

export function AreaSeries({ data, series, height = 280, money = true, xKey = 'label' }: { data: object[]; series: { key: string; name: string; color?: string }[]; height?: number; money?: boolean; xKey?: string }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <AreaChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <defs>
          {series.map((s, i) => (
            <linearGradient key={s.key} id={`g-${s.key}`} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor={s.color ?? CHART_COLORS[i]} stopOpacity={0.25} />
              <stop offset="100%" stopColor={s.color ?? CHART_COLORS[i]} stopOpacity={0} />
            </linearGradient>
          ))}
        </defs>
        <CartesianGrid stroke="#eeede9" vertical={false} />
        <XAxis dataKey={xKey} {...axis} minTickGap={16} />
        <YAxis {...axis} width={money ? 64 : 36} tickFormatter={money ? yMoney : (v) => num(v)} />
        <Tooltip content={<ChartTooltip money={money} />} cursor={{ stroke: '#b8965a', strokeDasharray: '4 4' }} />
        {series.length > 1 && <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />}
        {series.map((s, i) => <Area key={s.key} type="monotone" dataKey={s.key} name={s.name} stroke={s.color ?? CHART_COLORS[i]} strokeWidth={2} fill={`url(#g-${s.key})`} activeDot={{ r: 4 }} />)}
      </AreaChart>
    </ResponsiveContainer>
  );
}

export function BarSeries({ data, series, height = 280, money = true, stacked, xKey = 'label', layout = 'horizontal' }: { data: object[]; series: { key: string; name: string; color?: string }[]; height?: number; money?: boolean; stacked?: boolean; xKey?: string; layout?: 'horizontal' | 'vertical' }) {
  const vertical = layout === 'vertical';
  return (
    <ResponsiveContainer width="100%" height={height}>
      <BarChart data={data} layout={layout} margin={{ top: 8, right: 8, left: vertical ? 8 : 0, bottom: 0 }} barGap={4}>
        <CartesianGrid stroke="#eeede9" vertical={vertical} horizontal={!vertical} />
        {vertical ? (
          <>
            <XAxis type="number" {...axis} tickFormatter={money ? yMoney : (v) => num(v)} />
            <YAxis type="category" dataKey={xKey} {...axis} width={120} />
          </>
        ) : (
          <>
            <XAxis dataKey={xKey} {...axis} minTickGap={8} />
            <YAxis {...axis} width={money ? 64 : 36} tickFormatter={money ? yMoney : (v) => num(v)} />
          </>
        )}
        <Tooltip content={<ChartTooltip money={money} />} cursor={{ fill: '#f5f5f3' }} />
        {series.length > 1 && <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />}
        {series.map((s, i) => <Bar key={s.key} dataKey={s.key} name={s.name} stackId={stacked ? 'a' : undefined} fill={s.color ?? CHART_COLORS[i]} radius={stacked ? (i === series.length - 1 ? [4, 4, 0, 0] : 0) : vertical ? [0, 4, 4, 0] : [4, 4, 0, 0]} maxBarSize={36} />)}
      </BarChart>
    </ResponsiveContainer>
  );
}

export function LineSeries({ data, series, height = 280, money = true, xKey = 'label' }: { data: object[]; series: { key: string; name: string; color?: string; dashed?: boolean }[]; height?: number; money?: boolean; xKey?: string }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid stroke="#eeede9" vertical={false} />
        <XAxis dataKey={xKey} {...axis} />
        <YAxis {...axis} width={money ? 64 : 36} tickFormatter={money ? yMoney : (v) => num(v)} />
        <Tooltip content={<ChartTooltip money={money} />} />
        <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
        {series.map((s, i) => <Line key={s.key} type="monotone" dataKey={s.key} name={s.name} stroke={s.color ?? CHART_COLORS[i]} strokeWidth={2.2} strokeDasharray={s.dashed ? '5 5' : undefined} dot={false} activeDot={{ r: 4 }} />)}
      </LineChart>
    </ResponsiveContainer>
  );
}

export function ComboSeries({ data, bars, line, height = 300 }: { data: object[]; bars: { key: string; name: string; color?: string }[]; line: { key: string; name: string; color?: string }; height?: number }) {
  return (
    <ResponsiveContainer width="100%" height={height}>
      <ComposedChart data={data} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid stroke="#eeede9" vertical={false} />
        <XAxis dataKey="label" {...axis} />
        <YAxis {...axis} width={64} tickFormatter={yMoney} />
        <Tooltip content={<ChartTooltip />} cursor={{ fill: '#f5f5f3' }} />
        <Legend iconType="circle" iconSize={8} wrapperStyle={{ fontSize: 12, paddingTop: 8 }} />
        {bars.map((b, i) => <Bar key={b.key} dataKey={b.key} name={b.name} fill={b.color ?? CHART_COLORS[i]} radius={[4, 4, 0, 0]} maxBarSize={28} />)}
        <Line type="monotone" dataKey={line.key} name={line.name} stroke={line.color ?? '#b8965a'} strokeWidth={2.5} dot={{ r: 3, fill: '#b8965a' }} />
      </ComposedChart>
    </ResponsiveContainer>
  );
}

export function Donut({ data, height = 240, money = true, center }: { data: { name: string; value: number }[]; height?: number; money?: boolean; center?: ReactNode }) {
  const total = data.reduce((s, d) => s + d.value, 0);
  return (
    <div className="grid items-center gap-4 sm:grid-cols-[1fr_1fr]">
      <div className="relative" style={{ height }}>
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data} dataKey="value" nameKey="name" innerRadius="62%" outerRadius="92%" paddingAngle={2} stroke="none">
              {data.map((_, i) => <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />)}
            </Pie>
            <Tooltip content={<ChartTooltip money={money} />} />
          </PieChart>
        </ResponsiveContainer>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          {center ?? <><span className="text-[10px] uppercase tracking-wider text-graphite">Total</span><span className="text-base font-semibold">{money ? `R$ ${compact(total)}` : num(total)}</span></>}
        </div>
      </div>
      <ul className="space-y-2">
        {data.slice(0, 8).map((d, i) => (
          <li key={d.name} className="flex items-center justify-between gap-3 text-xs">
            <span className="flex min-w-0 items-center gap-2"><span className="h-2.5 w-2.5 shrink-0 rounded-sm" style={{ background: CHART_COLORS[i % CHART_COLORS.length] }} /><span className="truncate text-graphite">{d.name}</span></span>
            <span className="shrink-0 font-medium">{total ? ((d.value / total) * 100).toFixed(1) : 0}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

export function PageHeader({ title, subtitle, actions, eyebrow }: { title: string; subtitle?: ReactNode; actions?: ReactNode; eyebrow?: string }) {
  return (
    <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="mb-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-gold-dark">{eyebrow}</p>}
        <h1 className="text-2xl font-semibold tracking-tight sm:text-[28px]">{title}</h1>
        {subtitle && <p className="mt-1 text-sm text-graphite">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
