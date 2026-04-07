import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { api, getErrorMessage, unwrapList } from '../../api/client'
import { PageHeader } from '../../components/PageHeader'
import { Alert } from '../../components/Alert'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Card, CardBody } from '../../components/ui/Card'
import { Spinner } from '../../components/ui/Spinner'
import type { Product, Stock } from '../../types'
import { Plus, Search, Trash2, Edit2 } from 'lucide-react'

function productName(s: Stock): string {
  const p = s.product
  if (p && typeof p === 'object' && 'name' in p) return (p as Product).name
  return '—'
}

export function StockPage() {
  const qc = useQueryClient()
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [err, setErr] = useState<string | null>(null)
  const [form, setForm] = useState({
    productName: '',
    quantity: '0',
    batchNumber: '',
    expiryDate: '',
  })

  const list = useQuery({
    queryKey: ['stock'],
    queryFn: async () => {
      const { data } = await api.get('/stock?limit=300&sort=-lastStockUpdate')
      return unwrapList<Stock>(data)
    },
  })

  const filtered = list.data?.filter(s => {
    const qStr = q.toLowerCase()
    const pName = productName(s).toLowerCase()
    return pName.includes(qStr) || (s.batchNumber && s.batchNumber.toLowerCase().includes(qStr))
  }) ?? []

  const products = useQuery({
    queryKey: ['products', 'stock-form'],
    queryFn: async () => {
      const { data } = await api.get('/product?limit=500&sort=name')
      return unwrapList<Product>(data)
    },
  })

  const create = useMutation({
    mutationFn: async () => {
      const body: Record<string, unknown> = {
        productName: form.productName,
        quantity: parseInt(form.quantity, 10),
      }
      if (form.batchNumber) body.batchNumber = form.batchNumber
      if (form.expiryDate) body.expiryDate = form.expiryDate
      const { data } = await api.post('/stock', body)
      return data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['stock'] })
      setOpen(false)
      setErr(null)
      setForm({
        productName: '',
        quantity: '0',
        batchNumber: '',
        expiryDate: '',
      })
    },
    onError: (e) => setErr(getErrorMessage(e)),
  })

  return (
    <>
      <PageHeader
        title="Stock"
        description="One stock record per product. Use update API for adjustments (extend UI as needed)."
        actions={
          <Button type="button" onClick={() => setOpen(true)}>
            <Plus className="size-4" />
            Add stock row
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
            <h3 className="mb-4 font-display text-lg font-semibold text-white">
              Create stock
            </h3>
            <p className="mb-4 text-xs text-slate-500">
              Fails with 409 if stock already exists for the product — PATCH
              /stock/:id instead.
            </p>
            <form
              className="grid gap-4 sm:grid-cols-2"
              onSubmit={(e) => {
                e.preventDefault()
                setErr(null)
                create.mutate()
              }}
            >
              <label className="block space-y-1.5 sm:col-span-2">
                <span className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Product
                </span>
                <select
                  required
                  className="w-full rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-2.5 text-sm"
                  value={form.productName}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, productName: e.target.value }))
                  }
                >
                  <option value="">Select…</option>
                  {products.data?.map((p) => (
                    <option key={p._id} value={p.name}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </label>
              <Input
                label="Quantity"
                type="number"
                min={0}
                required
                value={form.quantity}
                onChange={(e) =>
                  setForm((f) => ({ ...f, quantity: e.target.value }))
                }
              />
              <Input
                label="Batch (optional)"
                value={form.batchNumber}
                onChange={(e) =>
                  setForm((f) => ({ ...f, batchNumber: e.target.value }))
                }
              />
              <Input
                label="Expiry (optional)"
                type="date"
                className="sm:col-span-2"
                value={form.expiryDate}
                onChange={(e) =>
                  setForm((f) => ({ ...f, expiryDate: e.target.value }))
                }
              />
              <div className="flex gap-2 sm:col-span-2">
                <Button type="submit" disabled={create.isPending}>
                  {create.isPending ? 'Saving…' : 'Create'}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  onClick={() => {
                    setOpen(false)
                    setErr(null)
                  }}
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
                placeholder="Search stock by product name or batch..."
                className="w-full rounded-lg border border-slate-800 bg-slate-950 py-2 pl-9 pr-4 text-sm text-slate-200 placeholder-slate-500 transition-colors focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500/50"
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
                    <th className="px-6 py-3 font-medium">Product</th>
                    <th className="px-6 py-3 font-medium text-right">Qty</th>
                    <th className="px-6 py-3 font-medium">Batch</th>
                    <th className="px-6 py-3 font-medium">Expiry</th>
                    <th className="px-6 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {filtered.map((s) => (
                    <tr key={s._id} className="group hover:bg-slate-800/30 transition-colors">
                      <td className="px-6 py-3 text-white">{productName(s)}</td>
                      <td className="px-6 py-3 text-right tabular-nums font-medium text-teal-300">
                        {s.quantity}
                      </td>
                      <td className="px-6 py-3 text-slate-400">
                        {s.batchNumber ?? '—'}
                      </td>
                      <td className="px-6 py-3 text-slate-400">
                        {s.expiryDate
                          ? new Date(s.expiryDate).toLocaleDateString()
                          : '—'}
                      </td>
                      <td className="px-6 py-3 text-right">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button className="rounded-md p-1.5 text-slate-400 hover:bg-slate-800 hover:text-teal-400"><Edit2 className="size-4" /></button>
                          <button className="rounded-md p-1.5 text-slate-400 hover:bg-rose-500/10 hover:text-rose-400"><Trash2 className="size-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filtered.length === 0 && !list.isPending ? (
                <p className="py-12 text-center text-slate-500">
                  No stock records found.
                </p>
              ) : null}
            </div>
          )}
        </CardBody>
      </Card>
    </>
  )
}
