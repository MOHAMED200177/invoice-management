import { useState } from 'react'
import { Input } from '../ui/Input'
import { Button } from '../ui/Button'
import { Filter } from 'lucide-react'

const presets = [
  { label: 'Today', days: 0 },
  { label: '7 d', days: 7 },
  { label: '30 d', days: 30 },
  { label: '90 d', days: 90 },
  { label: 'This Year', days: -1 },
  { label: 'All', days: -2 },
] as const

function range(days: number) {
  const now = new Date()
  const end = now.toISOString().slice(0, 10)
  if (days === -2) return { s: '', e: '' }
  if (days === -1) return { s: `${now.getFullYear()}-01-01`, e: end }
  if (days === 0) return { s: end, e: end }
  const d = new Date(now); d.setDate(d.getDate() - days)
  return { s: d.toISOString().slice(0, 10), e: end }
}

export function DateRangeFilter({ onApply, loading }: { onApply: (s: string, e: string) => void; loading?: boolean }) {
  const [start, setStart] = useState('')
  const [end, setEnd] = useState('')
  const [active, setActive] = useState<number | null>(null)

  function apply(s: string, e: string) { setStart(s); setEnd(e); onApply(s, e) }

  return (
    <div className="flex flex-wrap items-end gap-3">
      <div className="flex flex-wrap gap-1.5">
        {presets.map((p, i) => (
          <button key={p.label} type="button"
            onClick={() => { setActive(i); const r = range(p.days); apply(r.s, r.e) }}
            className={`rounded-lg px-3 py-2 text-xs font-medium transition-all ${active === i ? 'bg-teal-500/15 text-teal-300 ring-1 ring-teal-500/30' : 'bg-slate-800/60 text-slate-400 hover:bg-slate-700/60 hover:text-slate-200'}`}
          >{p.label}</button>
        ))}
      </div>
      <div className="flex items-end gap-2">
        <div className="w-[8.5rem]"><Input label="From" type="date" value={start} onChange={e => { setStart(e.target.value); setActive(null) }} /></div>
        <div className="w-[8.5rem]"><Input label="To" type="date" value={end} onChange={e => { setEnd(e.target.value); setActive(null) }} /></div>
        <Button type="button" variant="secondary" className="gap-1.5 py-2.5 text-xs" disabled={loading} onClick={() => { setActive(null); onApply(start, end) }}>
          <Filter className="size-3.5" />Apply
        </Button>
      </div>
    </div>
  )
}
