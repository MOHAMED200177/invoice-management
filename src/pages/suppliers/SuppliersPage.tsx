import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { api, getErrorMessage, unwrapList } from '../../api/client'
import { PageHeader } from '../../components/PageHeader'
import { Alert } from '../../components/Alert'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Card, CardBody } from '../../components/ui/Card'
import { Spinner } from '../../components/ui/Spinner'
import type { Supplier } from '../../types'
import { Plus, Search, Trash2, Edit2 } from 'lucide-react'

export function SuppliersPage() {
  const qc = useQueryClient()
  const [open, setOpen] = useState(false)
  const [q, setQ] = useState('')
  const [err, setErr] = useState<string | null>(null)
  const [form, setForm] = useState({
    name: '',
    phone: '',
    email: '',
    contactPerson: '',
  })

  const list = useQuery({
    queryKey: ['suppliers'],
    queryFn: async () => {
      const { data } = await api.get('/supplier?sort=name&limit=200')
      return unwrapList<Supplier>(data)
    },
  })

  const filtered = list.data?.filter(s => 
    s.name.toLowerCase().includes(q.toLowerCase()) || 
    s.email?.toLowerCase().includes(q.toLowerCase()) || 
    s.phone?.includes(q) ||
    s.contactPerson?.toLowerCase().includes(q.toLowerCase())
  ) ?? []

  const create = useMutation({
    mutationFn: async () => {
      const body: Record<string, string> = {
        name: form.name,
        phone: form.phone,
      }
      if (form.email) body.email = form.email
      if (form.contactPerson) body.contactPerson = form.contactPerson
      const { data } = await api.post('/supplier', body)
      return data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['suppliers'] })
      setOpen(false)
      setForm({ name: '', phone: '', email: '', contactPerson: '' })
      setErr(null)
    },
    onError: (e) => setErr(getErrorMessage(e)),
  })

  return (
    <>
      <PageHeader
        title="Suppliers"
        description="Vendors referenced by name when creating products."
        actions={
          <Button type="button" onClick={() => setOpen(true)}>
            <Plus className="size-4" />
            Add supplier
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
              className="grid gap-4 sm:grid-cols-2"
              onSubmit={(e) => {
                e.preventDefault()
                setErr(null)
                create.mutate()
              }}
            >
              <Input
                label="Name"
                required
                className="sm:col-span-2"
                value={form.name}
                onChange={(e) =>
                  setForm((f) => ({ ...f, name: e.target.value }))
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
              <Input
                label="Email"
                type="email"
                value={form.email}
                onChange={(e) =>
                  setForm((f) => ({ ...f, email: e.target.value }))
                }
              />
              <Input
                label="Contact person"
                className="sm:col-span-2"
                value={form.contactPerson}
                onChange={(e) =>
                  setForm((f) => ({ ...f, contactPerson: e.target.value }))
                }
              />
              <div className="flex gap-2 sm:col-span-2">
                <Button type="submit" disabled={create.isPending}>
                  Save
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
                placeholder="Search suppliers by name, email or phone..."
                className="w-full rounded-lg border border-slate-800 bg-slate-950 py-2 pl-9 pr-4 text-sm text-slate-200 placeholder-slate-500 transition-colors focus:border-violet-500 focus:outline-none focus:ring-1 focus:ring-violet-500/50"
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
                    <th className="px-6 py-3 font-medium">Phone</th>
                    <th className="px-6 py-3 font-medium">Email</th>
                    <th className="px-6 py-3 font-medium text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {filtered.map((s) => (
                    <tr key={s._id} className="group hover:bg-slate-800/30 transition-colors">
                      <td className="px-6 py-3 font-medium text-white">
                        {s.name}
                      </td>
                      <td className="px-6 py-3 text-slate-400">{s.phone}</td>
                      <td className="px-6 py-3 text-slate-400">
                        {s.email ?? '—'}
                      </td>
                      <td className="px-6 py-3 text-right">
                        <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button className="rounded-md p-1.5 text-slate-400 hover:bg-slate-800 hover:text-violet-400"><Edit2 className="size-4" /></button>
                          <button className="rounded-md p-1.5 text-slate-400 hover:bg-rose-500/10 hover:text-rose-400"><Trash2 className="size-4" /></button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filtered.length === 0 && !list.isPending ? (
                <p className="py-12 text-center text-slate-500">
                  No suppliers found.
                </p>
              ) : null}
            </div>
          )}
        </CardBody>
      </Card>
    </>
  )
}
