import { cn } from '../../lib/cn'
import { FileX2, type LucideIcon } from 'lucide-react'
import { type ReactNode } from 'react'

export function EmptyState({
  icon: Icon = FileX2, title = 'No data found', description, className, children,
}: {
  icon?: LucideIcon; title?: string; description?: string; className?: string; children?: ReactNode
}) {
  return (
    <div className={cn('flex flex-col items-center justify-center py-14 text-center', className)}>
      <div className="flex size-12 items-center justify-center rounded-2xl bg-slate-800/60 text-slate-500">
        <Icon className="size-5" />
      </div>
      <h3 className="mt-3 text-sm font-semibold text-slate-300">{title}</h3>
      {description && <p className="mt-1 max-w-xs text-xs text-slate-500">{description}</p>}
      {children}
    </div>
  )
}
