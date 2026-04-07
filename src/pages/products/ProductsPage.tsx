import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { api, getErrorMessage, unwrapList } from '../../api/client'
import { PageHeader } from '../../components/PageHeader'
import { Alert } from '../../components/Alert'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Card, CardBody } from '../../components/ui/Card'
import { Spinner } from '../../components/ui/Spinner'
import type { Category, Product, Supplier } from '../../types'
import { Plus, Search, Trash2, Edit2 } from 'lucide-react'

export function ProductsPage() {
  const qc = useQueryClient()
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [err, setErr] = useState<string | null>(null)
  const [form, setForm] = useState({
    category: '',
    supplier: '',
    name: '',
    productCode: '',
    costPrice: '',
    sellingPrice: '',
    unit: 'strip',
  })

  const list = useQuery({
    queryKey: ['products'],
    queryFn: async () => {
      const { data } = await api.get('/product?sort=name&limit=300')
      return unwrapList<Product>(data)
    },
  })

  const categories = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const { data } = await api.get('/categories?limit=200')
      return unwrapList<Category>(data)
    },
  })

  const filtered = list.data?.filter(p => {
    const s = q.toLowerCase()
    return p.name.toLowerCase().includes(s) || p.productCode?.toLowerCase().includes(s)
  }) ?? []

  const suppliers = useQuery({
    queryKey: ['suppliers'],
    queryFn: async () => {
      const { data } = await api.get('/supplier?limit=200')
      return unwrapList<Supplier>(data)
    },
  })

  const create = useMutation({
    mutationFn: async () => {
      const { data } = await api.post('/product', {
        category: form.category,
        supplier: form.supplier,
        name: form.name,
        productCode: form.productCode,
        costPrice: parseFloat(form.costPrice),
        sellingPrice: parseFloat(form.sellingPrice),
        unit: form.unit,
      })
      return data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['products'] })
      setOpen(false)
      setErr(null)
      setForm({
        category: '',
        supplier: '',
        name: '',
        productCode: '',
        costPrice: '',
        sellingPrice: '',
        unit: 'strip',
      })
    },
    onError: (e) => setErr(getErrorMessage(e)),
  })

  return (
    <>
      <PageHeader
        title="Products"
        description="SKUs linked to category and supplier by name."
        actions={
          <Button type="button" onClick={() => setOpen(true)}>
            <Plus className="size-4" />
            Add product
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
              New product
            </h3>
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
                  Category
                </span>
                <select
                  required
                  className="w-full rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-2.5 text-sm"
                  value={form.category}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, category: e.target.value }))
                  }
                >
                  <option value="">Select…</option>
                  {categories.data?.map((c) => (
                    <option key={c._id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block space-y-1.5 sm:col-span-2">
                <span className="text-xs font-medium uppercase tracking-wide text-slate-400">
                  Supplier
                </span>
                <select
                  required
                  className="w-full rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-2.5 text-sm"
                  value={form.supplier}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, supplier: e.target.value }))
                  }
                >
                  <option value="">Select…</option>
                  {suppliers.data?.map((s) => (
                    <option key={s._id} value={s.name}>
                      {s.name}
                    </option>
                  ))}
                </select>
              </label>
              <Input
                label="Name"
                required
                value={form.name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, name: e.target.value }))
                }
              />
              <Input
                label="Product code"
                required
                value={form.productCode}
                onChange={(e) =>
                  setForm((f) => ({ ...f, productCode: e.target.value }))
                }
              />
              <Input
                label="Cost price"
                type="number"
                min={0}
                step="0.01"
                required
                value={form.costPrice}
                onChange={(e) =>
                  setForm((f) => ({ ...f, costPrice: e.target.value }))
                }
              />
              <Input
                label="Selling price"
                type="number"
                min={0}
                step="0.01"
                required
                value={form.sellingPrice}
                onChange={(e) =>
                  setForm((f) => ({ ...f, sellingPrice: e.target.value }))
                }
              />
              <Input
                label="Unit"
                required
                value={form.unit}
                onChange={(e) =>
                  setForm((f) => ({ ...f, unit: e.target.value }))
                }
              />
              <div className="flex gap-2 sm:col-span-2">
                <Button type="submit" disabled={create.isPending}>
                  {create.isPending ? 'Saving…' : 'Save'}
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
                placeholder="Search products by name or code..."
                className="w-full rounded-lg border border-slate-800 bg-slate-950 py-2 pl-9 pr-4 text-sm text-slate-200 placeholder-slate-500 transition-colors focus:border-sky-500 focus:outline-none focus:ring-1 focus:ring-sky-500/50"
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
                    <th className="px-6 py-3 font-medium">Name</th>
                    <th className="px-6 py-3 font-medium">Code</th>
                    <th className="px-6 py-3 font-medium text-right">Sell</th>
                    <th className="px-6 py-3 font-medium">Unit</th>
                    <th className="px-6 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {filtered.map((p) => (
                    <tr key={p._id} className="group hover:bg-slate-800/30 transition-colors">
                      <td className="px-6 py-3 font-medium text-white">
                        {p.name}
                      </td>
                      <td className="px-6 py-3 font-mono text-slate-400">
                        {p.productCode}
                      </td>
                      <td className="px-6 py-3 text-right tabular-nums font-mono text-emerald-300">
                        {Math.round(p.sellingPrice ?? 0).toLocaleString()}
                      </td>
                      <td className="px-6 py-3 text-slate-400">{p.unit}</td>
                      <td className="px-6 py-3 text-right">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button className="rounded-md p-1.5 text-slate-400 hover:bg-slate-800 hover:text-sky-400"><Edit2 className="size-4" /></button>
                          <button className="rounded-md p-1.5 text-slate-400 hover:bg-rose-500/10 hover:text-rose-400"><Trash2 className="size-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filtered.length === 0 && !list.isPending ? (
                <p className="py-12 text-center text-slate-500">
                  No products. Add categories and suppliers first.
                </p>
              ) : null}
            </div>
          )}
        </CardBody>
      </Card>
    </>
  )
}
