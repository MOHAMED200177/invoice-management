import { cn } from '../../lib/cn'

import type { InvoiceStatusTone } from '../../lib/invoiceStatus'

const tones: Record<InvoiceStatusTone, string> = {
  paid: 'bg-emerald-500/15 text-emerald-300 ring-emerald-500/30',
  partially_paid: 'bg-amber-500/15 text-amber-200 ring-amber-500/30',
  overdue: 'bg-rose-500/15 text-rose-200 ring-rose-500/30',
  draft: 'bg-slate-500/20 text-slate-300 ring-slate-500/30',
  issued: 'bg-sky-500/15 text-sky-200 ring-sky-500/30',
  cancelled: 'bg-slate-600/30 text-slate-400 ring-slate-500/20',
  refunded: 'bg-violet-500/15 text-violet-200 ring-violet-500/30',
  default: 'bg-slate-700/50 text-slate-200 ring-slate-600/40',
}

export function Badge({
  children,
  tone = 'default',
  className,
}: {
  children: React.ReactNode
  tone?: InvoiceStatusTone
  className?: string
}) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset',
        tones[tone] ?? tones.default,
        className,
      )}
    >
      {children}
    </span>
  )
}
