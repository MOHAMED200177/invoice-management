import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { Search, Loader2, FileText, Users, Package } from 'lucide-react'
import { api } from '../api/client'
import { useAuth } from '../auth/AuthContext'

export function GlobalSearch() {
  const [query, setQuery] = useState('')
  const [isOpen, setIsOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<{ type: string; id: string; label: string; sub: string }[]>([])
  const wrapperRef = useRef<HTMLDivElement>(null)
  const navigate = useNavigate()
  const { user } = useAuth()

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  useEffect(() => {
    if (query.trim().length < 2) {
      setResults([])
      return
    }

    const timer = setTimeout(async () => {
      setLoading(true)
      try {
        // Run parallel queries against the APIs
        const [invRes, custRes, prodRes] = await Promise.all([
          api.get(`/invoices?invoiceNumber[regex]=${encodeURIComponent(query)}&invoiceNumber[options]=i&limit=3`),
          api.get(`/customers?name[regex]=${encodeURIComponent(query)}&name[options]=i&limit=3`),
          api.get(`/product?name[regex]=${encodeURIComponent(query)}&name[options]=i&limit=3`)
        ])

        const combined = [
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          ...(invRes.data?.data?.data || []).map((i: any) => ({
            type: 'invoice', id: i._id, label: `INV-${i.invoiceNumber}`, sub: i.customerName?.name || 'Unknown'
          })),
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          ...(custRes.data?.data?.data || []).map((c: any) => ({
            type: 'customer', id: c._id, label: c.name, sub: c.email || c.phone || 'Customer'
          })),
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          ...(prodRes.data?.data?.data || []).map((p: any) => ({
            type: 'product', id: p._id, label: p.name, sub: p.productCode || 'Product'
          }))
        ]

        setResults(combined)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }, 400) // 400ms debounce

    return () => clearTimeout(timer)
  }, [query])

  if (!user) return null; // Don't show if not logged in

  return (
    <div ref={wrapperRef} className="relative w-full max-w-md">
      <div className="relative flex items-center">
        <Search className="absolute left-3 size-4 text-slate-500" />
        <input
          type="text"
          placeholder="Search customers, products, invoices..."
          value={query}
          onChange={(e) => {
            setQuery(e.target.value)
            setIsOpen(true)
          }}
          onFocus={() => setIsOpen(true)}
          className="h-10 w-full rounded-xl border border-slate-800 bg-slate-900/80 pl-10 pr-4 text-sm text-slate-200 outline-none transition-all placeholder:text-slate-600 focus:border-teal-500/50 focus:bg-slate-950 focus:ring-1 focus:ring-teal-500/50"
        />
        {loading && <Loader2 className="absolute right-3 size-4 animate-spin text-slate-500" />}
      </div>

      {isOpen && query.length >= 2 && (
        <div className="absolute top-12 left-0 right-0 z-50 overflow-hidden rounded-xl border border-slate-700 bg-slate-900/95 shadow-2xl shadow-black/50 backdrop-blur-md">
          {results.length > 0 ? (
            <ul className="max-h-80 overflow-y-auto p-2">
              {results.map((r, i) => (
                <li key={`${r.type}-${r.id}-${i}`}>
                  <button
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition-colors hover:bg-slate-800 focus:bg-slate-800 outline-none"
                    onClick={() => {
                      setIsOpen(false)
                      setQuery('')
                      if (r.type === 'invoice') navigate(`/invoices/${r.id}`)
                      if (r.type === 'customer') navigate(`/customers/${r.id}`)
                      if (r.type === 'product') navigate(`/products`) // Assume no product detail page exists
                    }}
                  >
                    <div className="flex size-8 shrink-0 items-center justify-center rounded-md bg-slate-800 text-slate-400">
                      {r.type === 'invoice' && <FileText className="size-4" />}
                      {r.type === 'customer' && <Users className="size-4" />}
                      {r.type === 'product' && <Package className="size-4" />}
                    </div>
                    <div>
                      <p className="text-sm font-medium text-slate-200">{r.label}</p>
                      <p className="text-[10px] text-slate-500 uppercase tracking-widest">{r.sub}</p>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          ) : (
            <div className="p-4 text-center text-sm text-slate-500">
              {loading ? 'Searching...' : 'No results found'}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
