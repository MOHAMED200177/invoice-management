import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { api, unwrapList } from '../api/client'
import { PageHeader } from '../components/PageHeader'
import { Card, CardBody } from '../components/ui/Card'
import { Spinner } from '../components/ui/Spinner'
import type { Invoice, Product } from '../types'
import { ArrowRight, TrendingUp } from 'lucide-react'

async function fetchCount(path: string) {
  const { data } = await api.get(path)
  return unwrapList(data).length
}

export function Dashboard() {
  const financial = useQuery({
    queryKey: ['dash', 'financial'],
    queryFn: async () => {
      const { data } = await api.post('/sales/financial', {})
      return data as {
        data?: {
          summary?: Record<string, string | number>
          monthlyBreakdown?: Array<{
            _id: { year: number; month: number }
            revenue?: number
          }>
        }
      }
    },
  })

  const qCustomers = useQuery({
    queryKey: ['dash', 'customers'],
    queryFn: () => fetchCount('/customers?limit=500'),
  })
  const qInvoices = useQuery({
    queryKey: ['dash', 'invoices'],
    queryFn: () => fetchCount('/invoices?limit=500'),
  })
  const qProducts = useQuery({
    queryKey: ['dash', 'products'],
    queryFn: async () => {
      const { data } = await api.get('/product?limit=500')
      return unwrapList<Product>(data)
    },
  })

  const loading =
    qCustomers.isPending || qInvoices.isPending || qProducts.isPending

  const recentInvoices = useQuery({
    queryKey: ['dash', 'recent-invoices'],
    queryFn: async () => {
      const { data } = await api.get('/invoices?sort=-createdAt&limit=5')
      return unwrapList<Invoice>(data)
    },
  })

  const report = financial.data?.data
  const chartData =
    report?.monthlyBreakdown?.map((m) => ({
      name: `${m._id.year}-${String(m._id.month).padStart(2, '0')}`,
      revenue: Number(m.revenue) || 0,
    })) ?? []

  const summary = report?.summary

  return (
    <>
      <PageHeader
        title="Dashboard"
        description="Operational snapshot and revenue trend from posted invoices."
      />

      {loading ? (
        <div className="flex justify-center py-20">
          <Spinner className="size-8" />
        </div>
      ) : (
        <div className="grid gap-6 lg:grid-cols-3">
          <StatCard
            title="Customers"
            value={qCustomers.data ?? 0}
            to="/customers"
            hint="Accounts"
          />
          <StatCard
            title="Invoices"
            value={qInvoices.data ?? 0}
            to="/invoices"
            hint="All time"
          />
          <StatCard
            title="Products"
            value={qProducts.data?.length ?? 0}
            to="/products"
            hint="Catalog SKUs"
          />
        </div>
      )}

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <Card className="min-h-[280px] lg:col-span-2">
          <div className="border-b border-slate-800 px-6 py-4">
            <h2 className="font-display text-sm font-semibold text-white">
              Revenue by month
            </h2>
            <p className="text-xs text-slate-500">
              From invoice subtotals (financial report aggregation)
            </p>
          </div>
          <CardBody>
            {financial.isPending ? (
              <div className="flex h-48 items-center justify-center">
                <Spinner />
              </div>
            ) : chartData.length === 0 ? (
              <p className="py-8 text-center text-sm text-slate-500">
                No monthly data yet. Create invoices to populate charts.
              </p>
            ) : (
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="rev" x1="0" y1="0" x2="0" y2="1">
                        <stop
                          offset="5%"
                          stopColor="#2dd4bf"
                          stopOpacity={0.35}
                        />
                        <stop
                          offset="95%"
                          stopColor="#2dd4bf"
                          stopOpacity={0}
                        />
                      </linearGradient>
                    </defs>
                    <XAxis
                      dataKey="name"
                      tick={{ fill: '#64748b', fontSize: 11 }}
                    />
                    <YAxis
                      tick={{ fill: '#64748b', fontSize: 11 }}
                      tickFormatter={(v) => `${v}`}
                    />
                    <Tooltip
                      contentStyle={{
                        background: '#0f172a',
                        border: '1px solid #334155',
                        borderRadius: 8,
                      }}
                      labelStyle={{ color: '#94a3b8' }}
                    />
                    <Area
                      type="monotone"
                      dataKey="revenue"
                      stroke="#2dd4bf"
                      fillOpacity={1}
                      fill="url(#rev)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardBody>
        </Card>

        {summary ? (
          <Card className="lg:col-span-2">
            <div className="border-b border-slate-800 px-6 py-4">
              <h2 className="font-display text-sm font-semibold text-white">
                Financial summary
              </h2>
            </div>
            <CardBody>
              <dl className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                {[
                  ['Net sales', summary.netSales],
                  ['Total revenue', summary.totalRevenue],
                  ['Outstanding', summary.totalOutstanding],
                  ['Refunds', summary.totalRefundAmount],
                ].map(([k, v]) => (
                  <div key={String(k)} className="rounded-xl bg-slate-950/60 p-4">
                    <dt className="text-xs font-medium uppercase text-slate-500">
                      {k}
                    </dt>
                    <dd className="mt-1 font-mono text-lg text-teal-300">
                      {String(v)}
                    </dd>
                  </div>
                ))}
              </dl>
            </CardBody>
          </Card>
        ) : null}
      </div>

      <Card className="mt-8">
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
          <h2 className="font-display text-sm font-semibold text-white">
            Recent invoices
          </h2>
          <Link
            to="/invoices/new"
            className="inline-flex items-center gap-1 text-xs font-medium text-teal-400 hover:text-teal-300"
          >
            New invoice
            <ArrowRight className="size-3.5" />
          </Link>
        </div>
        <CardBody className="p-0">
          {recentInvoices.isPending ? (
            <div className="flex justify-center py-12">
              <Spinner />
            </div>
          ) : (recentInvoices.data?.length ?? 0) === 0 ? (
            <p className="px-6 py-10 text-center text-sm text-slate-500">
              No invoices yet.
            </p>
          ) : (
            <ul className="divide-y divide-slate-800">
              {recentInvoices.data!.map((inv) => (
                <li key={inv._id} className="flex items-center justify-between gap-4 px-6 py-3">
                  <Link
                    to={`/invoices/${inv._id}`}
                    className="font-mono text-sm text-teal-400 hover:text-teal-300"
                  >
                    {inv.formattedInvoiceNumber ?? `INV-${inv.invoiceNumber}`}
                  </Link>
                  <div className="text-right">
                    <p className="text-sm font-medium text-slate-200">
                      {inv.totalAmount?.toFixed?.(2) ?? inv.totalAmount}
                    </p>
                    <p className="text-xs capitalize text-slate-500">
                      {inv.status?.replace(/_/g, ' ')}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </CardBody>
      </Card>
    </>
  )
}

function StatCard({
  title,
  value,
  to,
  hint,
}: {
  title: string
  value: number
  to: string
  hint: string
}) {
  return (
    <Link to={to}>
      <Card className="h-full transition hover:border-slate-700 hover:bg-slate-900/80">
        <CardBody>
          <div className="flex items-start justify-between gap-2">
            <div>
              <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                {title}
              </p>
              <p className="mt-2 font-display text-3xl font-bold text-white">
                {value}
              </p>
              <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                <TrendingUp className="size-3" />
                {hint}
              </p>
            </div>
            <ArrowRight className="size-5 text-slate-600" />
          </div>
        </CardBody>
      </Card>
    </Link>
  )
}
