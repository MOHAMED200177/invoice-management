import { cn } from '../../lib/cn'

export function Spinner({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        'inline-block size-5 animate-spin rounded-full border-2 border-slate-600 border-t-teal-400',
        className,
      )}
      aria-hidden
    />
  )
}
