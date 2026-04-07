import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { api, getErrorMessage } from '../../api/client'
import { PageHeader } from '../../components/PageHeader'
import { Alert } from '../../components/Alert'
import { Button } from '../../components/ui/Button'
import { Card, CardBody } from '../../components/ui/Card'
import { Badge } from '../../components/ui/Badge'
import { invoiceStatusTone } from '../../lib/invoiceStatus'
import { Input } from '../../components/ui/Input'
import { Spinner } from '../../components/ui/Spinner'
import type { Invoice } from '../../types'
import { ArrowLeft } from 'lucide-react'

function unwrapOne(data: unknown): Invoice | null {
  const d = data as { data?: { data?: Invoice } }
  return d?.data?.data ?? null
}

export function InvoiceDetailPage() {
  const { id } = useParams<{ id: string }>()
  const qc = useQueryClient()

  const invoice = useQuery({
    queryKey: ['invoice', id],
    queryFn: async () => {
      const { data } = await api.get(`/invoices/${id}`)
      const doc = unwrapOne(data)
      if (!doc) throw new Error('Not found')
      return doc
    },
    enabled: !!id,
  })

  const statusMut = useMutation({
    mutationFn: async (payload: { status: string; paymentAmount?: number }) => {
      const { data } = await api.patch(`/invoices/${id}/status`, payload)
      return data
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['invoice', id] })
      qc.invalidateQueries({ queryKey: ['invoices'] })
    },
  })

  const [payAmt, setPayAmt] = useState('')

  if (!id) return null

  if (invoice.isPending) {
    return (
      <div className="flex justify-center py-24">
        <Spinner className="size-8" />
      </div>
    )
  }

  if (invoice.isError || !invoice.data) {
    return (
      <Alert type="error">
        {invoice.isError ? getErrorMessage(invoice.error) : 'Not found'}
      </Alert>
    )
  }

  const inv = invoice.data
  const label =
    inv.formattedInvoiceNumber ?? `INV-${String(inv.invoiceNumber).padStart(6, '0')}`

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
        title={label}
        description={
          typeof inv.customer === 'object' && inv.customer?.name
            ? `Customer: ${inv.customer.name}`
            : 'Invoice detail'
        }
        actions={
          <Badge tone={invoiceStatusTone(inv.status)}>
            {inv.status.replace(/_/g, ' ')}
          </Badge>
        }
      />

      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardBody>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Line items
            </h3>
            <div className="mt-4 overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-slate-800 text-left text-xs text-slate-500">
                    <th className="py-2 pr-4">Product</th>
                    <th className="py-2 pr-4 text-right">Qty</th>
                    <th className="py-2 pr-4 text-right">Unit</th>
                    <th className="py-2 text-right">Line</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800">
                  {inv.items?.map((line, i) => {
                    const p = line.product
                    const name =
                      typeof p === 'object' && p && 'name' in p
                        ? String((p as { name?: string }).name)
                        : '—'
                    const code =
                      typeof p === 'object' && p && 'productCode' in p
                        ? String((p as { productCode?: string }).productCode)
                        : ''
                    return (
                      <tr key={i}>
                        <td className="py-3">
                          <span className="text-white">{name}</span>
                          {code ? (
                            <span className="ml-2 font-mono text-xs text-slate-500">
                              {code}
                            </span>
                          ) : null}
                        </td>
                        <td className="py-3 text-right tabular-nums">
                          {line.quantity}
                        </td>
                        <td className="py-3 text-right tabular-nums text-slate-400">
                          {line.unitPrice?.toFixed(2)}
                        </td>
                        <td className="py-3 text-right tabular-nums font-medium text-teal-200/90">
                          {line.lineTotal?.toFixed(2)}
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardBody>
            <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-500">
              Totals
            </h3>
            <dl className="mt-4 space-y-3 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-400">Subtotal</dt>
                <dd className="tabular-nums">{inv.subtotal?.toFixed(2)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-400">Discount</dt>
                <dd className="tabular-nums text-rose-200/80">
                  −{(inv.discountAmount ?? 0).toFixed(2)}
                </dd>
              </div>
              <div className="flex justify-between border-t border-slate-800 pt-3">
                <dt className="font-medium text-white">Total</dt>
                <dd className="tabular-nums font-semibold text-white">
                  {inv.totalAmount?.toFixed(2)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-400">Paid</dt>
                <dd className="tabular-nums text-emerald-300/90">
                  {(inv.amountPaid ?? 0).toFixed(2)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-400">Balance due</dt>
                <dd className="tabular-nums font-medium text-amber-200">
                  {(inv.balanceDue ?? 0).toFixed(2)}
                </dd>
              </div>
            </dl>

            {inv.balanceDue > 0 ? (
              <form
                className="mt-6 space-y-3 border-t border-slate-800 pt-6"
                onSubmit={(e) => {
                  e.preventDefault()
                  const n = parseFloat(payAmt)
                  if (!n || n <= 0) return
                  statusMut.mutate({ status: 'paid', paymentAmount: n })
                  setPayAmt('')
                }}
              >
                <p className="text-xs text-slate-500">
                  Record payment toward balance (creates payment + updates
                  ledger).
                </p>
                <Input
                  label="Payment amount"
                  type="number"
                  min={0.01}
                  step="0.01"
                  value={payAmt}
                  onChange={(e) => setPayAmt(e.target.value)}
                />
                <Button type="submit" disabled={statusMut.isPending} className="w-full">
                  {statusMut.isPending ? 'Posting…' : 'Apply payment'}
                </Button>
                {statusMut.isError ? (
                  <p className="text-xs text-rose-400">
                    {getErrorMessage(statusMut.error)}
                  </p>
                ) : null}
              </form>
            ) : null}
          </CardBody>
        </Card>
      </div>
    </>
  )
}
