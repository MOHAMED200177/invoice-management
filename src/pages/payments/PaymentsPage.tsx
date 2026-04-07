import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { api, getErrorMessage, unwrapList } from '../../api/client'
import { PageHeader } from '../../components/PageHeader'
import { Alert } from '../../components/Alert'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Card, CardBody } from '../../components/ui/Card'
import { Spinner } from '../../components/ui/Spinner'
import type { Payment } from '../../types'
import { Plus, Search, Trash2, Edit2 } from 'lucide-react'

export function PaymentsPage() {
  const qc = useQueryClient()
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [err, setErr] = useState<string | null>(null)
  const [form, setForm] = useState({
    name: '',
    amount: '',
    invoiceNumber: '',
  })

  const list = useQuery({
    queryKey: ['payments'],
    queryFn: async () => {
      const { data } = await api.get('/payment?sort=-createdAt&limit=200')
      return unwrapList<Payment>(data)
    },
  })

  const filtered = list.data?.filter(p => {
    const s = q.toLowerCase()
    const invoiceNum = typeof p.invoice === 'object' && p.invoice !== null && 'invoiceNumber' in p.invoice ? String((p.invoice as any).invoiceNumber) : '';
    return p.customerName?.toLowerCase().includes(s) || invoiceNum.includes(s)
  }) ?? []

  const add = useMutation({
    mutationFn: async () => {
      const body: Record<string, string | number> = {
        name: form.name,
        amount: parseFloat(form.amount),
      }
      if (form.invoiceNumber.trim())
        body.invoiceNumber = form.invoiceNumber.trim()
      const { data } = await api.post('/payment/add', body)
      return data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['payments'] })
      qc.invalidateQueries({ queryKey: ['invoices'] })
      qc.invalidateQueries({ queryKey: ['customers'] })
      setOpen(false)
      setForm({ name: '', amount: '', invoiceNumber: '' })
      setErr(null)
    },
    onError: (e) => setErr(getErrorMessage(e)),
  })

  return (
    <>
      <PageHeader
        title="Payments"
        description="Record cash (default) payments against an invoice or overall balance."
        actions={
          <Button type="button" onClick={() => setOpen(true)}>
            <Plus className="size-4" />
            Add payment
          </Button>
        }
      />

      {err ? (
        <Alert className="mb-6" type="error">
          {err}
        </Alert>
      ) : null}

      {open ? (
        <Card className="mb-8">
          <CardBody>
            <form
              className="grid gap-4 sm:max-w-lg"
              onSubmit={(e) => {
                e.preventDefault()
                setErr(null)
                add.mutate()
              }}
            >
              <Input
                label="Customer name"
                required
                value={form.name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, name: e.target.value }))
                }
              />
              <Input
                label="Amount"
                type="number"
                min={0.01}
                step="0.01"
                required
                value={form.amount}
                onChange={(e) =>
                  setForm((f) => ({ ...f, amount: e.target.value }))
                }
              />
              <Input
                label="Invoice number (optional)"
                placeholder="Numeric id from API, e.g. 1"
                value={form.invoiceNumber}
                onChange={(e) =>
                  setForm((f) => ({ ...f, invoiceNumber: e.target.value }))
                }
              />
              <p className="text-xs text-slate-500">
                Leave invoice empty to pay down general outstanding balance.
              </p>
              <div className="flex gap-2">
                <Button type="submit" disabled={add.isPending}>
                  {add.isPending ? 'Posting…' : 'Post payment'}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => setOpen(false)}
                >
                  Cancel
                </Button>
              </div>
            </form>
          </CardBody>
        </Card>
      ) : null}

      <Card>
        <CardBody className="p-0">
          <div className="border-b border-slate-800 bg-slate-900/40 p-4">
            <div className="relative max-w-sm">
              <Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-slate-500" />
              <input
                type="text"
                placeholder="Search payments by customer or invoice..."
                className="w-full rounded-lg border border-slate-800 bg-slate-950 py-2 pl-9 pr-4 text-sm text-slate-200 placeholder-slate-500 transition-colors focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500/50"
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
                    <th className="px-6 py-3 font-medium">Customer</th>
                    <th className="px-6 py-3 font-medium text-right">Amount</th>
                    <th className="px-6 py-3 font-medium">Method</th>
                    <th className="px-6 py-3 font-medium">Invoice</th>
                    <th className="px-6 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {filtered.map((p) => (
                    <tr key={p._id} className="group hover:bg-slate-800/30 transition-colors">
                      <td className="px-6 py-3 text-white">
                        {p.customerName}
                      </td>
                      <td className="px-6 py-3 text-right tabular-nums text-teal-300 font-mono">
                        {Math.round(p.amount ?? 0).toLocaleString()}
                      </td>
                      <td className="px-6 py-3 text-slate-400">
                        {p.method ?? '—'}
                      </td>
                      <td className="px-6 py-3 font-mono text-slate-500">
                        {p.invoice &&
                        typeof p.invoice === 'object' &&
                        'invoiceNumber' in p.invoice
                          ? String(
                              (p.invoice as { invoiceNumber?: string })
                                .invoiceNumber,
                            )
                          : '—'}
                      </td>
                      <td className="px-6 py-3 text-right">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button className="rounded-md p-1.5 text-slate-400 hover:bg-slate-800 hover:text-amber-400"><Edit2 className="size-4" /></button>
                          <button className="rounded-md p-1.5 text-slate-400 hover:bg-rose-500/10 hover:text-rose-400"><Trash2 className="size-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filtered.length === 0 && !list.isPending ? (
                <p className="py-12 text-center text-slate-500">
                  No payments.
                </p>
              ) : null}
            </div>
          )}
        </CardBody>
      </Card>
    </>
  )
}
