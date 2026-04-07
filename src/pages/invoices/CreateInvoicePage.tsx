import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { Link, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import { api, getErrorMessage, unwrapList } from '../../api/client'
import { PageHeader } from '../../components/PageHeader'
import { Alert } from '../../components/Alert'
import { Button } from '../../components/ui/Button'
import { Input } from '../../components/ui/Input'
import { Card, CardBody } from '../../components/ui/Card'
import type { Product } from '../../types'
import { ArrowLeft, Trash2 } from 'lucide-react'

type Line = { product: string; quantity: number }

export function CreateInvoicePage() {
  const nav = useNavigate()
  const qc = useQueryClient()
  const [err, setErr] = useState<string | null>(null)
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [phone, setPhone] = useState('')
  const [amount, setAmount] = useState(0)
  const [discount, setDiscount] = useState<number | ''>('')
  const [lines, setLines] = useState<Line[]>([{ product: '', quantity: 1 }])

  const products = useQuery({
    queryKey: ['products', 'picker'],
    queryFn: async () => {
      const { data } = await api.get('/product?limit=500&sort=name')
      return unwrapList<Product>(data)
    },
  })

  const create = useMutation({
    mutationFn: async () => {
      const body = {
        name,
        email: email || undefined,
        phone: phone || undefined,
        items: lines.map((l) => ({
          product: l.product.trim(),
          quantity: l.quantity,
        })),
        amount,
        discount: discount === '' ? undefined : Number(discount),
      }
      const { data } = await api.post('/invoices/create', body)
      return data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['invoices'] })
      qc.invalidateQueries({ queryKey: ['stock'] })
      qc.invalidateQueries({ queryKey: ['customers'] })
      nav('/invoices')
    },
    onError: (e) => setErr(getErrorMessage(e)),
  })

  return (
    <>
      <div className="mb-6">
        <Link
          to="/invoices"
          className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white"
        >
          <ArrowLeft className="size-4" />
          Invoices
        </Link>
      </div>

      <PageHeader
        title="New invoice"
        description="Use exact product names as in catalog. New customers require email and phone."
      />

      {err ? (
        <Alert className="mb-6" type="error">
          {err}
        </Alert>
      ) : null}

      <Card>
        <CardBody>
          <form
            className="space-y-8"
            onSubmit={(e) => {
              e.preventDefault()
              setErr(null)
              create.mutate()
            }}
          >
            <div className="grid gap-4 sm:grid-cols-3">
              <Input
                label="Customer name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
              />
              <Input
                label="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <Input
                label="Phone"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
              />
            </div>

            <div>
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Line items
                </span>
                <Button
                  type="button"
                  variant="secondary"
                  className="py-1.5 text-xs"
                  onClick={() =>
                    setLines((ls) => [...ls, { product: '', quantity: 1 }])
                  }
                >
                  Add line
                </Button>
              </div>
              <div className="space-y-3">
                {lines.map((line, i) => (
                  <div
                    key={i}
                    className="flex flex-col gap-3 rounded-xl border border-slate-800 bg-slate-950/50 p-4 sm:flex-row sm:items-end"
                  >
                    <label className="block min-w-0 flex-1 space-y-1.5">
                      <span className="text-xs font-medium uppercase tracking-wide text-slate-400">
                        Product
                      </span>
                      {products.data && products.data.length > 0 ? (
                        <select
                          className="w-full rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-2.5 text-sm text-slate-100 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
                          value={line.product}
                          onChange={(e) => {
                            const v = e.target.value
                            setLines((ls) =>
                              ls.map((x, j) =>
                                j === i ? { ...x, product: v } : x,
                              ),
                            )
                          }}
                        >
                          <option value="">Select product…</option>
                          {products.data.map((p) => (
                            <option key={p._id} value={p.name}>
                              {p.name} ({p.productCode})
                            </option>
                          ))}
                        </select>
                      ) : (
                        <Input
                          placeholder="Exact product name"
                          value={line.product}
                          onChange={(e) => {
                            const v = e.target.value
                            setLines((ls) =>
                              ls.map((x, j) =>
                                j === i ? { ...x, product: v } : x,
                              ),
                            )
                          }}
                        />
                      )}
                    </label>
                    <Input
                      label="Qty"
                      type="number"
                      min={1}
                      className="w-full sm:w-28"
                      value={line.quantity}
                      onChange={(e) => {
                        const q = parseInt(e.target.value, 10) || 1
                        setLines((ls) =>
                          ls.map((x, j) =>
                            j === i ? { ...x, quantity: q } : x,
                          ),
                        )
                      }}
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      className="text-rose-400 hover:text-rose-300"
                      disabled={lines.length <= 1}
                      onClick={() =>
                        setLines((ls) => ls.filter((_, j) => j !== i))
                      }
                    >
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <Input
                label="Payment at invoice (amount)"
                type="number"
                min={0}
                step="0.01"
                required
                value={amount}
                onChange={(e) =>
                  setAmount(parseFloat(e.target.value) || 0)
                }
              />
              <Input
                label="Discount %"
                type="number"
                min={0}
                max={100}
                value={discount}
                onChange={(e) =>
                  setDiscount(
                    e.target.value === '' ? '' : parseFloat(e.target.value),
                  )
                }
              />
            </div>

            <div className="flex gap-2">
              <Button type="submit" disabled={create.isPending}>
                {create.isPending ? 'Creating…' : 'Create invoice'}
              </Button>
              <Button
                type="button"
                variant="secondary"
                onClick={() => nav('/invoices')}
              >
                Cancel
              </Button>
            </div>
          </form>
        </CardBody>
      </Card>
    </>
  )
}
