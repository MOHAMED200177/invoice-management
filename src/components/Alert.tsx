import { AlertCircle, CheckCircle2 } from 'lucide-react'
import { cn } from '../lib/cn'

export function Alert({
  type = 'error',
  children,
  className,
}: {
  type?: 'error' | 'success'
  children: React.ReactNode
  className?: string
}) {
  return (
    <div
      role="alert"
      className={cn(
        'flex items-start gap-3 rounded-xl border px-4 py-3 text-sm',
        type === 'error'
          ? 'border-rose-500/40 bg-rose-950/40 text-rose-100'
          : 'border-emerald-500/40 bg-emerald-950/30 text-emerald-100',
        className,
      )}
    >
      {type === 'error' ? (
        <AlertCircle className="mt-0.5 size-4 shrink-0" />
      ) : (
        <CheckCircle2 className="mt-0.5 size-4 shrink-0" />
      )}
      <div className="min-w-0 flex-1">{children}</div>
    </div>
  )
}
