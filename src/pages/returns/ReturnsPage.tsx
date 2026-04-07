import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { api, unwrapList } from '../../api/client'
import { PageHeader } from '../../components/PageHeader'
import { Card, CardBody } from '../../components/ui/Card'
import { Spinner } from '../../components/ui/Spinner'
import type { ReturnDoc } from '../../types'
import { Search } from 'lucide-react'

export function ReturnsPage() {
  const [q, setQ] = useState('')
  const list = useQuery({
    queryKey: ['returns'],
    queryFn: async () => {
      const { data } = await api.get('/return?sort=-createdAt&limit=200')
      if (Array.isArray(data?.data)) return data.data as ReturnDoc[]
      return unwrapList<ReturnDoc>(data)
    },
  })

  const filtered = list.data?.filter(r => {
    const s = q.toLowerCase()
    const customerName = typeof r.customer === 'object' && r.customer?.name ? r.customer.name.toLowerCase() : '';
    return customerName.includes(s) || (r.status && r.status.toLowerCase().includes(s))
  }) ?? []

  return (
    <>
      <PageHeader
        title="Returns"
        description="Read-only list. Creating returns via API is disabled in backend routes (POST commented out)."
      />

      <Card>
        <CardBody className="p-0">
          <div className="border-b border-slate-800 bg-slate-900/40 p-4">
            <div className="relative max-w-sm">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                placeholder="Search returns by customer or status..."
                className="w-full rounded-lg border border-slate-800 bg-slate-950 py-2 pl-9 pr-4 text-sm text-slate-200 placeholder-slate-500 transition-colors focus:border-rose-500 focus:outline-none focus:ring-1 focus:ring-rose-500/50"
                value={q}
                onChange={e => setQ(e.target.value)}
              />
            </div>
          </div>
          {list.isPending ? (
            <div className="flex justify-center py-16">
              <Spinner className="size-8" />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-800 text-xs uppercase text-slate-500">
                    <th className="px-6 py-3 font-medium">Status</th>
                    <th className="px-6 py-3 font-medium">Qty</th>
                    <th className="px-6 py-3 font-medium text-right">Refund</th>
                    <th className="px-6 py-3 font-medium">Customer</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {filtered.map((r) => (
                    <tr key={r._id} className="hover:bg-slate-800/30">
                      <td className="px-6 py-3 capitalize text-slate-300">
                        {r.status}
                      </td>
                      <td className="px-6 py-3 tabular-nums">{r.quantity}</td>
                      <td className="px-6 py-3 text-right tabular-nums text-amber-200/90 font-mono">
                        {Math.round(r.refundAmount ?? 0).toLocaleString()}
                      </td>
                      <td className="px-6 py-3 text-slate-400">
                        {typeof r.customer === 'object' && r.customer?.name
                          ? r.customer.name
                          : '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filtered.length === 0 && !list.isPending ? (
                <p className="py-12 text-center text-slate-500">No returns found.</p>
              ) : null}
            </div>
          )}
        </CardBody>
      </Card>
    </>
  )
}
