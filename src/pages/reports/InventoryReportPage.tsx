import { useQuery } from '@tanstack/react-query'
import { useState } from 'react'
import { motion } from 'framer-motion'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Cell } from 'recharts'
import { Package, AlertTriangle, Archive } from 'lucide-react'
import { PageHeader } from '../../components/PageHeader'
import { Card, CardBody } from '../../components/ui/Card'
import { KPICard } from '../../components/ui/KPICard'
import { Spinner } from '../../components/ui/Spinner'
import { EmptyState } from '../../components/ui/EmptyState'
import { DateRangeFilter } from '../../components/reports/DateRangeFilter'
import { fetchStockLevels } from '../../api/reports'

const TT = { contentStyle: { background: '#0f172a', border: '1px solid #1e293b', borderRadius: 8, fontSize: 12 }, labelStyle: { color: '#94a3b8', marginBottom: 4 } }

export function InventoryReportPage() {
  const [f, setF] = useState({ startDate: '', endDate: '' })
  const qStock = useQuery({ queryKey: ['rpt', 'stock-detailed', f], queryFn: () => fetchStockLevels({ limit: 50 }) })

  const sm = qStock.data?.summary
  const stocks = qStock.data?.items ?? []

  // Sort stocks by quantity for the chart
  const chartData = [...stocks]
    .sort((a, b) => b.quantity - a.quantity)
    .slice(0, 15) // Top 15 products

  const lowStock = stocks.filter(s => s.quantity <= s.reorderLevel)
  const loading = qStock.isPending

  return (
    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.5 }}>
      <PageHeader title="Inventory Health" description="Real-time stock monitoring and risk analysis." />
      <div className="mb-6"><DateRangeFilter loading={loading} onApply={(start, end) => setF({ startDate: start, endDate: end })} /></div>

      {loading ? <div className="flex justify-center py-20"><Spinner className="size-8 text-sky-400" /></div> : (
        <div className="space-y-6">
          {/* Top Cards: Total products, low stock items (as requested by user) */}
          <div className="grid gap-4 sm:grid-cols-3">
            <KPICard title="Total Products" value={sm?.totalProducts ?? 0} icon={<Package className="size-5" />} tone="sky" />
            <KPICard title="Stock Value (At Cost)" value={sm?.totalStockValue ?? 0} icon={<Archive className="size-5" />} tone="teal" subtitle="Total inventory valuation" />
            <KPICard title="Items at Risk" value={sm?.lowStockCount ?? 0} icon={<AlertTriangle className="size-5" />} tone={(sm?.lowStockCount ?? 0) > 0 ? 'rose' : 'emerald'} subtitle="Low or out of stock" trend={(sm?.lowStockCount ?? 0) > 0 ? 'down' : 'up'} />
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {/* Stock Levels Bar Chart (Highlight low stock in red) */}
            <Card className="lg:col-span-2">
              <div className="border-b border-slate-800 px-6 py-4">
                <h3 className="font-display text-sm font-semibold text-white">Stock Levels (Top Items)</h3>
                <p className="text-[11px] text-slate-500">Visualizing item availability. Red indicates below reorder threshold.</p>
              </div>
              <CardBody>
                {chartData.length === 0 ? <EmptyState title="No stock data" /> : (
                  <div className="h-80 mt-2">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                        <XAxis dataKey="productName" tick={{ fill: '#64748b', fontSize: 10 }} tickFormatter={(val) => val.length > 10 ? val.slice(0, 10) + '...' : val} axisLine={false} tickLine={false} dy={10} />
                        <YAxis tick={{ fill: '#64748b', fontSize: 11 }} axisLine={false} tickLine={false} />
                        {/* eslint-disable-next-line @typescript-eslint/no-explicit-any */}
                        <Tooltip {...TT} formatter={(v: unknown, _n: unknown, props: any) => [`${String(v)} units (Min: ${props?.payload?.reorderLevel || 0})`, 'In Stock']} />
                        <Bar dataKey="quantity" radius={[4, 4, 0, 0]} name="In Stock">
                          {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.quantity <= entry.reorderLevel ? '#f43f5e' : '#38bdf8'} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardBody>
            </Card>

            {/* Low Stock Alerts */}
            <Card className="lg:col-span-1 overflow-hidden">
              <div className="border-b border-rose-500/20 bg-rose-500/5 px-6 py-4 flex items-center justify-between">
                <div>
                  <h3 className="font-display text-sm font-semibold text-rose-300">Action Required</h3>
                  <p className="text-[11px] text-rose-500/70 mt-0.5">{lowStock.length} items to reorder</p>
                </div>
                <div className="relative flex h-3 w-3">
                  {lowStock.length > 0 && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>}
                  <span className={`relative inline-flex rounded-full h-3 w-3 ${lowStock.length > 0 ? 'bg-rose-500' : 'bg-emerald-500'}`}></span>
                </div>
              </div>
              <CardBody className="p-0">
                {lowStock.length === 0 ? <EmptyState title="Stock is healthy" icon={Package} /> : (
                  <div className="max-h-[320px] overflow-y-auto custom-scrollbar">
                    <ul className="divide-y divide-slate-800/50">
                      {lowStock.map(s => (
                        <li key={s.stockId} className="flex gap-4 px-6 py-4 hover:bg-slate-800/30 transition-colors">
                          <div className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-slate-900 border border-slate-800 text-slate-400">
                            <Package className="size-5" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-medium text-slate-200 text-sm">{s.productName}</p>
                            <p className="text-[11px] text-slate-500 mt-1 uppercase tracking-wide">{s.productCode}</p>
                          </div>
                          <div className="text-right shrink-0">
                            <p className={`font-mono text-lg font-bold leading-none ${s.quantity === 0 ? 'text-rose-500' : 'text-rose-400'}`}>{s.quantity}</p>
                            <p className="text-[10px] text-slate-500 mt-1 uppercase">Min: {s.reorderLevel}</p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </CardBody>
            </Card>
          </div>

          {/* Full Stock Table */}
          <Card>
            <div className="border-b border-slate-800 px-6 py-4">
              <h3 className="font-display text-sm font-semibold text-white">Master Inventory List</h3>
            </div>
            <CardBody className="p-0">
              {stocks.length === 0 ? <EmptyState title="No stock records" /> : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead><tr className="bg-slate-900/50 border-b border-slate-800 text-left text-[11px] uppercase tracking-wider text-slate-500">
                      <th className="px-6 py-4 font-medium">Product ID</th>
                      <th className="px-4 py-4 font-medium">Category</th>
                      <th className="px-4 py-4 font-medium text-right">In Stock</th>
                      <th className="px-4 py-4 font-medium text-right">Min Reorder</th>
                      <th className="px-4 py-4 font-medium text-right">Valuation</th>
                      <th className="px-6 py-4 font-medium text-center">Status</th>
                    </tr></thead>
                    <tbody className="divide-y divide-slate-800/40">
                      {stocks.map(s => {
                        const isRisk = s.quantity <= s.reorderLevel;
                        return (
                          <tr key={s.stockId} className={`transition-colors hover:bg-slate-800/30 ${isRisk ? 'bg-rose-500/[0.02]' : ''}`}>
                            <td className="px-6 py-4"><p className="font-medium text-slate-200">{s.productName}</p><p className="text-[10px] text-slate-500 font-mono mt-0.5">{s.productCode}</p></td>
                            <td className="px-4 py-4 text-xs text-slate-400"><span className="bg-slate-800 px-2 py-1 rounded text-[10px] uppercase font-medium">{s.category}</span></td>
                            <td className={`px-4 py-4 text-right font-mono text-lg font-semibold ${isRisk ? 'text-rose-400' : 'text-slate-200'}`}>{s.quantity}</td>
                            <td className="px-4 py-4 text-right font-mono text-slate-500 text-xs">{s.reorderLevel}</td>
                            <td className="px-4 py-4 text-right font-mono text-slate-300">${s.stockValue.toLocaleString(undefined, { minimumFractionDigits: 2 })}</td>
                            <td className="px-6 py-4 text-center">
                              <span className={`inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${s.quantity === 0 ? 'bg-rose-500/15 text-rose-400' : s.quantity <= s.reorderLevel ? 'bg-amber-500/15 text-amber-400' : 'bg-emerald-500/15 text-emerald-400'}`}>
                                {s.quantity === 0 ? 'Critical' : s.quantity <= s.reorderLevel ? 'Restock' : 'Healthy'}
                              </span>
                            </td>
                          </tr>
                        )
                      })}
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
