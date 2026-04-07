import { type ReactNode } from 'react'
import { cn } from '../../lib/cn'
import { TrendingUp, TrendingDown } from 'lucide-react'

type Tone = 'teal' | 'emerald' | 'rose' | 'amber' | 'sky' | 'violet' | 'slate'

const tones: Record<Tone, { bg: string; text: string; glow: string }> = {
  teal:    { bg: 'bg-teal-500/10',    text: 'text-teal-300',    glow: 'from-teal-500/20' },
  emerald: { bg: 'bg-emerald-500/10', text: 'text-emerald-300', glow: 'from-emerald-500/20' },
  rose:    { bg: 'bg-rose-500/10',    text: 'text-rose-300',    glow: 'from-rose-500/20' },
  amber:   { bg: 'bg-amber-500/10',   text: 'text-amber-300',   glow: 'from-amber-500/20' },
  sky:     { bg: 'bg-sky-500/10',     text: 'text-sky-300',     glow: 'from-sky-500/20' },
  violet:  { bg: 'bg-violet-500/10',  text: 'text-violet-300',  glow: 'from-violet-500/20' },
  slate:   { bg: 'bg-slate-700/30',   text: 'text-slate-300',   glow: 'from-slate-500/10' },
}

export function KPICard({
  title, value, subtitle, icon, tone = 'teal', trend, className,
}: {
  title: string
  value: string | number
  subtitle?: string
  icon?: ReactNode
  tone?: Tone
  trend?: 'up' | 'down'
  className?: string
}) {
  const t = tones[tone]
  const formatted = typeof value === 'number'
    ? value.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })
    : value

  return (
    <div className={cn(
      'group relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/60 p-5 shadow-lg shadow-black/10 backdrop-blur-sm transition-all duration-300 hover:border-slate-700 hover:shadow-xl hover:shadow-black/20',
      className,
    )}>
      <div className={cn('pointer-events-none absolute -right-8 -top-8 size-28 rounded-full bg-gradient-to-br to-transparent opacity-0 blur-2xl transition-opacity duration-500 group-hover:opacity-100', t.glow)} />
      <div className="relative flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <p className="truncate text-[11px] font-semibold uppercase tracking-widest text-slate-500">{title}</p>
          <p className={cn('mt-2 font-display text-[1.65rem] font-bold leading-none tracking-tight', t.text)}>{formatted}</p>
          {subtitle && (
            <div className="mt-2 flex items-center gap-1.5">
              {trend === 'up' && <TrendingUp className="size-3 text-emerald-400" />}
              {trend === 'down' && <TrendingDown className="size-3 text-rose-400" />}
              <span className="text-[11px] text-slate-500">{subtitle}</span>
            </div>
          )}
        </div>
        {icon && (
          <div className={cn('flex size-10 shrink-0 items-center justify-center rounded-xl transition-transform duration-300 group-hover:scale-110', t.bg)}>
            <span className={t.text}>{icon}</span>
          </div>
        )}
      </div>
    </div>
  )
}
