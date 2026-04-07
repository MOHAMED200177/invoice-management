import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { LineChart, Line, BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend } from 'recharts'
import { DollarSign, ShoppingCart, TrendingUp } from 'lucide-react'
import { PageHeader } from '../../components/PageHeader'
import { Card, CardBody } from '../../components/ui/Card'
import { KPICard } from '../../components/ui/KPICard'
import { Spinner } from '../../components/ui/Spinner'
import { EmptyState } from '../../components/ui/EmptyState'
import { DateRangeFilter } from '../../components/reports/DateRangeFilter'
import { fetchSalesSummary, fetchRevenueTrend, fetchTopProducts, fetchSalesByCustomer } from '../../api/reports'

const COLORS = ['#2dd4bf', '#818cf8', '#f472b6', '#fb923c', '#a3e635', '#e879f9', '#fbbf24', '#22d3ee']
const TT = { contentStyle: { background: '#0f172a', border: '1px solid #1e293b', borderRadius: 8, fontSize: 12 }, labelStyle: { color: '#94a3b8' } }

function fmtId(id: Record<string, number>) {
  if (id.day) return `${String(id.month).padStart(2, '0')}/${String(id.day).padStart(2, '0')}`
  if (id.week) return `W${id.week}`
  if (id.month) return `${id.year}-${String(id.month).padStart(2, '0')}`
  return `${id.year}`
}

export function SalesReportPage() {
  const [f, setF] = useState({ startDate: '', endDate: '' })
  const q = useQuery({ queryKey: ['rpt', 'sales', f], queryFn: () => fetchSalesSummary(f) })
  
  // Sales over time (Line)
  const qTrendDaily = useQuery({ queryKey: ['rpt', 'trend-daily', f], queryFn: () => fetchRevenueTrend({ ...f, granularity: 'daily' }) })
  
  // Monthly comparison (Bar)
  const qTrendMonthly = useQuery({ queryKey: ['rpt', 'trend-monthly', f], queryFn: () => fetchRevenueTrend({ ...f, granularity: 'monthly' }) })
  
  // Top products (Donut)
  const qP = useQuery({ queryKey: ['rpt', 'top-prod', f], queryFn: () => fetchTopProducts({ ...f, limit: 10 }) })
  
  const qC = useQuery({ queryKey: ['rpt', 'cust', f], queryFn: () => fetchSalesByCustomer({ ...f, limit: 10 }) })

  const s = q.data?.summary
  const dailyTrend = (qTrendDaily.data ?? []).map(d => ({ name: fmtId(d._id), revenue: +d.revenue.toFixed(2) }))
  const monthlyTrend = (qTrendMonthly.data ?? []).map(d => ({ name: fmtId(d._id), revenue: +d.revenue.toFixed(2), profit: +(d.revenue * (s?.profitMargin ?? 20) / 100).toFixed(2) }))
  const prods = qP.data ?? []
  const donutData = prods.slice(0, 5).map(p => ({ name: p.name, value: p.totalRevenue }))
  
  // Add 'Other' category if more than 5 products
  if (prods.length > 5) {
    const otherRev = prods.slice(5).reduce((acc, curr) => acc + curr.totalRevenue, 0)
    donutData.push({ name: 'Other Products', value: otherRev })
  }

  const custs = qC.data ?? []

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
      <PageHeader title="Sales Analytics" description="Executive summary of revenue, product performance, and sales trends." />
      <div className="mb-6"><DateRangeFilter loading={q.isPending} onApply={(start, end) => setF({ startDate: start, endDate: end })} /></div>

      {q.isPending ? <div className="flex justify-center py-20"><Spinner className="size-8 text-teal-400" /></div> : (
        <div className="space-y-6">
          {/* Top Cards (Revenue, Sales, Profit) requested by user */}
          <div className="grid gap-4 sm:grid-cols-3">
            <KPICard title="Total Revenue" value={s?.totalRevenue ?? 0} icon={<DollarSign className="size-5" />} tone="teal" subtitle={`${s?.totalOrders ?? 0} total transactions`} />
            <KPICard title="Total Sales (Orders)" value={s?.totalOrders ?? 0} icon={<ShoppingCart className="size-5" />} tone="sky" />
            <KPICard title="Net Profit" value={s?.grossProfit ?? 0} icon={<TrendingUp className="size-5" />} tone="emerald" subtitle={`${s?.profitMargin?.toFixed(1) ?? 0}% margin`} trend={(s?.profitMargin ?? 0) > 0 ? 'up' : 'down'} />
          </div>

          {/* Line Chart: Sales over time */}
          <Card>
            <div className="border-b border-slate-800 px-6 py-4">
              <h3 className="font-display text-sm font-semibold text-white">Sales Over Time</h3>
              <p className="text-[11px] text-slate-500">Daily revenue trajectory</p>
            </div>
            <CardBody>
              {dailyTrend.length === 0 ? <EmptyState title="No trend data yet" /> : (
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={dailyTrend}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                      <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} dy={10} />
                      <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `$${v}`} />
                      <Tooltip {...TT} formatter={(v: unknown) => { const num = Number(v); return [`$${isNaN(num)?'0':num.toLocaleString()}`, 'Revenue']; }} />
                      <Line type="monotone" dataKey="revenue" stroke="#2dd4bf" strokeWidth={3} dot={false} activeDot={{ r: 6, fill: '#2dd4bf', stroke: '#0f172a', strokeWidth: 2 }} name="Revenue" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              )}
            </CardBody>
          </Card>

          <div className="grid gap-6 lg:grid-cols-2">
            {/* Bar Chart: Monthly Comparison */}
            <Card>
              <div className="border-b border-slate-800 px-6 py-4">
                <h3 className="font-display text-sm font-semibold text-white">Monthly Comparison</h3>
                <p className="text-[11px] text-slate-500">Revenue & Profit breakdown</p>
              </div>
              <CardBody>
                {monthlyTrend.length === 0 ? <EmptyState title="No monthly data" /> : (
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={monthlyTrend} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                        <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} dy={10} />
                        <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} tickFormatter={v => `$${v}`} />
                        <Tooltip {...TT} formatter={(v: unknown, n: unknown) => { const num = Number(v); return [`$${isNaN(num)?'0':num.toLocaleString()}`, String(n)]; }} />
                        <Legend wrapperStyle={{ fontSize: 12, color: '#94a3b8', paddingTop: 10 }} />
                        <Bar dataKey="revenue" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Revenue" />
                        <Bar dataKey="profit" fill="#10b981" radius={[4, 4, 0, 0]} name="Est. Profit" />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardBody>
            </Card>

            {/* Donut Chart: Top Products */}
            <Card>
              <div className="border-b border-slate-800 px-6 py-4">
                <h3 className="font-display text-sm font-semibold text-white">Top Products Map</h3>
                <p className="text-[11px] text-slate-500">Revenue share</p>
              </div>
              <CardBody>
                {donutData.length === 0 ? <EmptyState title="No product data" /> : (
                  <div className="flex flex-col sm:flex-row items-center gap-6 h-72">
                    <div className="h-48 w-48 shrink-0">
                      <ResponsiveContainer>
                        <PieChart>
                          <Pie 
                            data={donutData} 
                            cx="50%" cy="50%" 
                            innerRadius={55} outerRadius={80} 
                            paddingAngle={3} dataKey="value" nameKey="name"
                          >
                            {donutData.map((_, i) => <Cell key={i} fill={COLORS[i % COLORS.length]} />)}
                          </Pie>
                          <Tooltip {...TT} formatter={(v: unknown) => { const num = Number(v); return `$${isNaN(num)?'0':num.toLocaleString()}`; }} />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="flex-1 space-y-3 w-full overflow-y-auto max-h-56 pr-2 custom-scrollbar">
                      {donutData.map((d, i) => (
                        <div key={d.name} className="flex items-center gap-3">
                          <span className="size-3 rounded-full shrink-0" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                          <span className="flex-1 text-sm font-medium text-slate-300 truncate">{d.name}</span>
                          <span className="font-mono text-xs text-slate-400 shrink-0">${d.value.toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardBody>
            </Card>
          </div>

          {/* Clean Top Customers Table (Only when needed) */}
          <Card>
            <div className="border-b border-slate-800 px-6 py-4">
              <h3 className="font-display text-sm font-semibold text-white">Top Accounts</h3>
            </div>
            <CardBody className="p-0">
              {custs.length === 0 ? <EmptyState title="No customer data" /> : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead><tr className="bg-slate-900/50 border-b border-slate-800 text-left text-[10px] uppercase tracking-wider text-slate-500">
                      <th className="px-6 py-3 font-medium">Customer</th>
                      <th className="px-4 py-3 font-medium text-center">Orders</th>
                      <th className="px-4 py-3 font-medium text-right">Total Spends</th>
                      <th className="px-4 py-3 font-medium text-right">Outstanding</th>
                    </tr></thead>
                    <tbody className="divide-y divide-slate-800/40">
                      {custs.map((c, i) => (
                        <tr key={c.customerId} className="transition-colors hover:bg-slate-800/30">
                          <td className="px-6 py-3"><div className="flex items-center gap-3"><div className="flex size-7 items-center justify-center rounded-lg bg-teal-500/10 text-[11px] font-bold text-teal-300">{i + 1}</div><div><p className="font-medium text-slate-200">{c.name}</p><p className="text-[11px] text-slate-500">{c.email}</p></div></div></td>
                          <td className="px-4 py-3 text-center font-mono text-slate-300">{c.invoiceCount}</td>
                          <td className="px-4 py-3 text-right font-mono text-slate-200">${c.totalPurchases.toLocaleString()}</td>
                          <td className="px-4 py-3 text-right font-mono">
                            {c.totalDue > 0 ? <span className="text-rose-400 font-semibold">${c.totalDue.toLocaleString()}</span> : <span className="text-emerald-400">Settled</span>}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardBody>
          </Card>
        </div>
      )}
    </motion.div>
  )
}
