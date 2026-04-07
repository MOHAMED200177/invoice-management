import { type SelectHTMLAttributes, forwardRef } from 'react'
import { cn } from '../../lib/cn'

export const Select = forwardRef<
  HTMLSelectElement,
  SelectHTMLAttributes<HTMLSelectElement> & { label?: string }
>(function Select({ className, label, children, ...props }, ref) {
  return (
    <label className="block space-y-1.5">
      {label && <span className="text-[11px] font-semibold uppercase tracking-widest text-slate-500">{label}</span>}
      <select
        ref={ref}
        className={cn(
          'w-full appearance-none rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-2.5 pr-8 text-sm text-slate-100 transition focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500',
          className,
        )}
        {...props}
      >{children}</select>
    </label>
  )
})
