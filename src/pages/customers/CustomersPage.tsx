import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { useState } from 'react'
import { api, getErrorMessage, unwrapList } from '../../api/client'
import { PageHeader } from '../../components/PageHeader'
import { Alert } from '../../components/Alert'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Card, CardBody } from '../../components/ui/Card'
import { Spinner } from '../../components/ui/Spinner'
import type { Customer } from '../../types'
import { Plus, Search, Trash2, Edit2 } from 'lucide-react'

export function CustomersPage() {
  const qc = useQueryClient()
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [form, setForm] = useState({ name: '', email: '', phone: '' })
  const [err, setErr] = useState<string | null>(null)

  const list = useQuery({
    queryKey: ['customers'],
    queryFn: async () => {
      const { data } = await api.get('/customers?sort=name&limit=200')
      return unwrapList<Customer>(data)
    },
  })

  const filtered = list.data?.filter(c => 
    c.name.toLowerCase().includes(q.toLowerCase()) || 
    c.email?.toLowerCase().includes(q.toLowerCase()) || 
    c.phone?.includes(q)
  ) ?? []

  const create = useMutation({
    mutationFn: async () => {
      const { data } = await api.post('/customers', form)
      return data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['customers'] })
      setOpen(false)
      setForm({ name: '', email: '', phone: '' })
      setErr(null)
    },
    onError: (e) => setErr(getErrorMessage(e)),
  })

  return (
    <>
      <PageHeader
        title="Customers"
        description="Manage customer records. Names must be unique for statements and payments."
        actions={
          <Button type="button" onClick={() => setOpen(true)}>
            <Plus className="size-4" />
            Add customer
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
              New customer
            </h3>
            <form
              className="grid gap-4 sm:grid-cols-3"
              onSubmit={(e) => {
                e.preventDefault()
                setErr(null)
                create.mutate()
              }}
            >
              <Input
                label="Name"
                required
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
              />
              <Input
                label="Email"
                type="email"
                required
                value={form.email}
                onChange={(e) =>
                  setForm((f) => ({ ...f, email: e.target.value }))
                }
              />
              <Input
                label="Phone"
                required
                value={form.phone}
                onChange={(e) =>
                  setForm((f) => ({ ...f, phone: e.target.value }))
                }
              />
              <div className="flex gap-2 sm:col-span-3">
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
                placeholder="Search customers by name, email or phone..."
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
                    <th className="px-6 py-3 font-medium">Name</th>
                    <th className="px-6 py-3 font-medium">Email</th>
                    <th className="px-6 py-3 font-medium">Phone</th>
                    <th className="px-6 py-3 font-medium text-right">
                      Outstanding
                    </th>
                    <th className="px-6 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {filtered.map((c) => (
                    <tr key={c._id} className="group hover:bg-slate-800/30 transition-colors">
                      <td className="px-6 py-3">
                        <Link
                          to={`/customers/${c._id}`}
                          className="font-medium text-teal-400 hover:text-teal-300"
                        >
                          {c.name}
                        </Link>
                      </td>
                      <td className="px-6 py-3 text-slate-400">{c.email}</td>
                      <td className="px-6 py-3 text-slate-400">{c.phone}</td>
                      <td className="px-6 py-3 text-right tabular-nums text-slate-200 font-mono">
                        {Math.round(c.outstandingBalance ?? 0).toLocaleString()}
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
                  No customers found.
                </p>
              ) : null}
            </div>
          )}
        </CardBody>
      </Card>
    </>
  )
}
