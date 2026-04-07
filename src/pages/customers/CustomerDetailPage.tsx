import { useQuery, useQueryClient, useMutation } from '@tanstack/react-query'
import { Link, useParams } from 'react-router-dom'
import { useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { ArrowLeft, ArrowDownLeft, ArrowUpRight, FileSpreadsheet, RefreshCw, Receipt, CreditCard } from 'lucide-react'
import { api, getErrorMessage } from '../../api/client'
import { fetchCustomerStatement } from '../../api/reports'

import { Alert } from '../../components/Alert'
import { Button } from '../../components/ui/Button'
import { Card, CardBody } from '../../components/ui/Card'
import { Spinner } from '../../components/ui/Spinner'
import { EmptyState } from '../../components/ui/EmptyState'
import { DateRangeFilter } from '../../components/reports/DateRangeFilter'

export function CustomerDetailPage() {
  const { id } = useParams<{ id: string }>()
  const qc = useQueryClient()
  const [f, setF] = useState({ startDate: '', endDate: '' })

  const q = useQuery({
    queryKey: ['customer-statement', id, f],
    queryFn: () => fetchCustomerStatement(id!, f),
    enabled: !!id,
  })

  const downloadExcel = useMutation({
    mutationFn: async () => {
      const qs = new URLSearchParams()
      if (f.startDate) qs.append('startDate', f.startDate)
      if (f.endDate) qs.append('endDate', f.endDate)
      
      const res = await api.get(`/reports/customers/${id}/statement/excel?${qs.toString()}`, { responseType: 'blob' })
      const url = URL.createObjectURL(res.data)
      const a = document.createElement('a')
      a.href = url
      a.download = `Statement_${q.data?.customer.name ?? 'Customer'}.xlsx`
      a.click()
      URL.revokeObjectURL(url)
    }
  })

  if (!id) return null

  if (q.isPending) {
    return (
      <div className="flex h-[60vh] items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Spinner className="size-10 text-teal-500" />
          <p className="text-sm text-slate-400 animate-pulse">Loading financial data...</p>
        </div>
      </div>
    )
  }

  if (q.isError || !q.data) {
    return (
      <div className="mx-auto max-w-2xl py-12">
        <Link to="/customers" className="mb-6 inline-flex items-center gap-2 text-sm text-slate-400 hover:text-white transition-colors">
          <ArrowLeft className="size-4" /> Back to Customers
        </Link>
        <Alert type="error">{getErrorMessage(q.error)}</Alert>
      </div>
    )
  }

  const { customer: c, summary: s, entries } = q.data

  // Prepare chart data (running balance over time)
  const chartData = [...entries].reverse().map(e => ({
    date: new Date(e.date).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }),
    balance: e.balance
  }))

  return (
    <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4 }}>
      <div className="mb-6">
        <Link to="/customers" className="inline-flex items-center gap-2 text-sm text-slate-400 hover:text-teal-400 transition-colors bg-slate-900/50 px-3 py-1.5 rounded-full border border-slate-800 hover:border-teal-500/30">
          <ArrowLeft className="size-4" /> Customers
        </Link>
      </div>

      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-end gap-6 mb-8 mt-2">
        <div>
          <h1 className="text-4xl font-display font-bold text-white tracking-tight">{c.name}</h1>
          <p className="mt-2 text-slate-400 font-medium">
            {c.email} {c.phone ? `• ${c.phone}` : ''}
          </p>
        </div>
        <div className="flex items-center gap-3 w-full lg:w-auto">
          <DateRangeFilter loading={q.isFetching} onApply={(start, end) => setF({ startDate: start, endDate: end })} />
          <Button variant="secondary" onClick={() => downloadExcel.mutate()} disabled={downloadExcel.isPending}>
            <FileSpreadsheet className="size-4" />
            Excel
          </Button>
          <Button variant="secondary" onClick={() => qc.invalidateQueries({ queryKey: ['customer-statement', id] })} disabled={q.isFetching}>
            <RefreshCw className={`size-4 ${q.isFetching ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </div>

      {/* Massive Financial Dashboard Header */}
      <div className="grid gap-6 lg:grid-cols-4 mb-8">
        <Card className="lg:col-span-1 overflow-hidden relative group">
          <div className="absolute inset-0 bg-gradient-to-br from-rose-500/5 to-transparent z-0 pointer-events-none transition-opacity duration-500 group-hover:from-rose-500/10"></div>
          <CardBody className="relative z-10 flex flex-col justify-between h-full">
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-slate-500 mb-1">Total Outstanding</p>
              <h2 className={`font-display text-4xl font-bold tracking-tight ${s.balance > 0 ? 'text-rose-400' : 'text-slate-300'}`}>
                ${s.balance.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
              </h2>
            </div>
            <div className="mt-6 flex items-center justify-between text-xs text-slate-400">
              <span>{entries.length > 0 ? 'Current debt' : 'No activity'}</span>
              <span className={`inline-flex items-center rounded-full px-2 py-0.5 font-medium ${s.balance > 0 ? 'bg-rose-500/10 text-rose-300' : 'bg-emerald-500/10 text-emerald-300'}`}>
                {s.balance > 0 ? 'Unpaid' : 'Settled'}
              </span>
            </div>
          </CardBody>
        </Card>

        {/* Mini chart for Running Balance */}
        <Card className="lg:col-span-3">
          <CardBody className="h-40 p-4">
            <div className="flex justify-between items-center mb-2 px-2">
              <p className="text-xs font-semibold uppercase tracking-widest text-slate-500">Balance Trend</p>
            </div>
            {chartData.length < 2 ? (
              <div className="h-full flex items-center justify-center text-sm text-slate-500">Not enough data to graph</div>
            ) : (
              <div className="h-28 w-full block">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={chartData}>
                    <defs>
                      <linearGradient id="bal" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#f43f5e" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#f43f5e" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <XAxis dataKey="date" hide />
                    <YAxis hide domain={['auto', 'auto']} />
                    <Tooltip 
                      contentStyle={{ background: '#0f172a', border: '1px solid #1e293b', borderRadius: '8px', fontSize: '12px' }}
                      labelStyle={{ color: '#94a3b8', marginBottom: '4px' }}
                      formatter={(value: unknown) => {
                        const num = Number(value);
                        return [`$${isNaN(num) ? '0.00' : num.toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 0})}`, 'Balance'];
                      }}
                    />
                    <Area type="monotone" dataKey="balance" stroke="#f43f5e" strokeWidth={2} fillOpacity={1} fill="url(#bal)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            )}
          </CardBody>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-4">
        {/* Quick Stats sidebar */}
        <div className="lg:col-span-1 space-y-4">
          <Card>
            <CardBody className="p-4 flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-slate-500">Total Charged (Debit)</p>
                <p className="font-mono text-lg text-rose-300 mt-0.5">${s.totalDebit.toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 0})}</p>
              </div>
              <div className="rounded-full bg-rose-500/10 p-2 text-rose-400">
                <ArrowUpRight className="size-4" />
              </div>
            </CardBody>
          </Card>
          <Card>
            <CardBody className="p-4 flex items-center justify-between">
              <div>
                <p className="text-[10px] uppercase tracking-wider text-slate-500">Total Paid (Credit)</p>
                <p className="font-mono text-lg text-emerald-300 mt-0.5">${s.totalCredit.toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 0})}</p>
              </div>
              <div className="rounded-full bg-emerald-500/10 p-2 text-emerald-400">
                <ArrowDownLeft className="size-4" />
              </div>
            </CardBody>
          </Card>
          
          <Card>
            <CardBody className="p-5">
              <h3 className="font-display font-semibold text-white mb-4">Activity Summary</h3>
              <div className="space-y-4">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400 flex items-center gap-2"><Receipt className="size-3.5" /> Invoices</span>
                  <span className="font-medium text-slate-200">{s.totalInvoices}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400 flex items-center gap-2"><CreditCard className="size-3.5" /> Payments</span>
                  <span className="font-medium text-slate-200">{s.totalPayments}</span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-slate-400 flex items-center gap-2"><RefreshCw className="size-3.5" /> Returns</span>
                  <span className="font-medium text-slate-200">{s.totalReturns}</span>
                </div>
              </div>
            </CardBody>
          </Card>
        </div>

        {/* Detailed Statement Table */}
        <Card className="lg:col-span-3 overflow-hidden">
          <div className="border-b border-slate-800/80 bg-slate-900/60 p-5">
            <h2 className="font-display font-semibold text-white">Full Statement Ledger</h2>
            <p className="text-xs text-slate-400 mt-1">Chronological record of all debits, credits, and running balance.</p>
          </div>
          
          <CardBody className="p-0">
            {entries.length === 0 ? (
              <EmptyState title="No transactions found" />
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-slate-800 bg-slate-950/50 text-left text-[11px] uppercase tracking-wider text-slate-500">
                      <th className="px-6 py-4 font-medium">Date</th>
                      <th className="px-4 py-4 font-medium">Transaction</th>
                      <th className="px-4 py-4 font-medium text-right">Debit (Charge)</th>
                      <th className="px-4 py-4 font-medium text-right">Credit (Paid)</th>
                      <th className="px-6 py-4 font-medium text-right">Balance</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800/40">
                    <AnimatePresence>
                      {entries.map((e, idx) => {
                        const isDebit = e.debit > 0
                        return (
                          <motion.tr 
                            initial={{ opacity: 0, y: 5 }} 
                            animate={{ opacity: 1, y: 0 }} 
                            transition={{ duration: 0.2, delay: idx * 0.02 }}
                            key={idx + e.date + e.reference} 
                            className="group transition-colors hover:bg-slate-800/30"
                          >
                            <td className="px-6 py-4 whitespace-nowrap">
                              <p className="font-medium text-slate-200">{new Date(e.date).toLocaleDateString()}</p>
                              <p className="text-[10px] text-slate-500 mt-0.5">{new Date(e.date).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</p>
                            </td>
                            <td className="px-4 py-4">
                              <div className="flex items-center gap-3">
                                <div className={`flex size-8 items-center justify-center rounded-lg ${isDebit ? 'bg-rose-500/10 text-rose-400' : 'bg-emerald-500/10 text-emerald-400'}`}>
                                  {isDebit ? <ArrowUpRight className="size-4" /> : <ArrowDownLeft className="size-4" />}
                                </div>
                                <div>
                                  <p className="font-medium text-slate-200 capitalize">{e.type}</p>
                                  <div className="flex items-center gap-2 mt-0.5">
                                    <p className="text-xs text-slate-400">{e.reference}</p>
                                    <span className="px-1.5 py-0.5 rounded text-[9px] uppercase font-medium bg-slate-800 text-slate-300">{e.status}</span>
                                  </div>
                                </div>
                              </div>
                            </td>
                            <td className="px-4 py-4 text-right">
                              {e.debit > 0 ? <span className="font-mono text-rose-300">${e.debit.toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 0})}</span> : <span className="text-slate-600">—</span>}
                            </td>
                            <td className="px-4 py-4 text-right">
                              {e.credit > 0 ? <span className="font-mono text-emerald-300">${e.credit.toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 0})}</span> : <span className="text-slate-600">—</span>}
                            </td>
                            <td className="px-6 py-4 text-right">
                              <span className={`font-mono font-semibold ${e.balance > 0 ? 'text-rose-400' : 'text-slate-200'}`}>
                                ${e.balance.toLocaleString(undefined, {minimumFractionDigits: 0, maximumFractionDigits: 0})}
                              </span>
                            </td>
                          </motion.tr>
                        )
                      })}
                    </AnimatePresence>
                  </tbody>
                </table>
              </div>
            )}
          </CardBody>
        </Card>
      </div>
    </motion.div>
  )
}
