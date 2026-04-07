import { useQuery } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { api, unwrapList } from '../../api/client'
import { PageHeader } from '../../components/PageHeader'
import { Button } from '../../components/ui/Button'
import { Card, CardBody } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { invoiceStatusTone } from '../../lib/invoiceStatus'
import { Spinner } from '../../components/ui/Spinner'
import type { Invoice } from '../../types'
import { Plus, Search, Trash2, Edit2 } from 'lucide-react'

export function InvoicesPage() {
  const nav = useNavigate()
  const [q, setQ] = useState('')
  const list = useQuery({
    queryKey: ['invoices'],
    queryFn: async () => {
      const { data } = await api.get('/invoices?sort=-createdAt&limit=200')
      return unwrapList<Invoice>(data)
    },
  })

  const filtered = list.data?.filter(inv => {
    const s = q.toLowerCase()
    const matchNum = inv.formattedInvoiceNumber?.toLowerCase().includes(s) || inv.invoiceNumber?.toLowerCase().includes(s)
    const matchCust = typeof inv.customer === 'object' && inv.customer?.name?.toLowerCase().includes(s)
    return matchNum || matchCust
  }) ?? []

  return (
    <>
      <PageHeader
        title="Invoices"
        description="Sales documents. Creating an invoice deducts stock and posts customer ledger entries."
        actions={
          <Button type="button" onClick={() => nav('/invoices/new')}>
            <Plus className="size-4" />
            New invoice
          </Button>
        }
      />

      <Card>
        <CardBody className="p-0">
          <div className="border-b border-slate-800 bg-slate-900/40 p-4">
            <div className="relative max-w-sm">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                placeholder="Search invoices by number or customer..."
                className="w-full rounded-lg border border-slate-800 bg-slate-950 py-2 pl-9 pr-4 text-sm text-slate-200 placeholder-slate-500 transition-colors focus:border-emerald-500 focus:outline-none focus:ring-1 focus:ring-emerald-500/50"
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
                    <th className="px-6 py-3 font-medium">Invoice</th>
                    <th className="px-6 py-3 font-medium">Customer</th>
                    <th className="px-6 py-3 font-medium text-right">Total</th>
                    <th className="px-6 py-3 font-medium text-right">Due</th>
                    <th className="px-6 py-3 font-medium">Status</th>
                    <th className="px-6 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {filtered.map((inv) => (
                    <tr key={inv._id} className="group hover:bg-slate-800/30 transition-colors">
                      <td className="px-6 py-3 font-mono">
                        <Link
                          to={`/invoices/${inv._id}`}
                          className="text-teal-400 hover:text-teal-300"
                        >
                          {inv.formattedInvoiceNumber ??
                            `INV-${inv.invoiceNumber}`}
                        </Link>
                      </td>
                      <td className="px-6 py-3 text-slate-300">
                        {typeof inv.customer === 'object' && inv.customer?.name
                          ? inv.customer.name
                          : '—'}
                      </td>
                      <td className="px-6 py-3 text-right tabular-nums text-slate-300 font-mono">
                        {Math.round(inv.totalAmount ?? 0).toLocaleString()}
                      </td>
                      <td className="px-6 py-3 text-right tabular-nums text-amber-200/90 font-mono font-medium">
                        {Math.round(inv.balanceDue ?? 0).toLocaleString()}
                      </td>
                      <td className="px-6 py-3">
                        <Badge tone={invoiceStatusTone(inv.status)}>
                          {inv.status.replace(/_/g, ' ')}
                        </Badge>
                      </td>
                      <td className="px-6 py-3 text-right">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button className="rounded-md p-1.5 text-slate-400 hover:bg-slate-800 hover:text-emerald-400"><Edit2 className="size-4" /></button>
                          <button className="rounded-md p-1.5 text-slate-400 hover:bg-rose-500/10 hover:text-rose-400"><Trash2 className="size-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filtered.length === 0 && !list.isPending ? (
                <p className="py-12 text-center text-slate-500">
                  No invoices. Add stock and products first.
                </p>
              ) : null}
            </div>
          )}
        </CardBody>
      </Card>
    </>
  )
}
