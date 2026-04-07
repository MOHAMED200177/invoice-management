import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  CartesianGrid,
  Cell,
  LineChart,
  Line,
  PieChart,
  Pie,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
  Legend,
} from "recharts";
import {
  Download,
  FileText,
  PiggyBank,
  ReceiptText,
  Scale,
  TrendingUp,
} from "lucide-react";
import { PageHeader } from "../../components/PageHeader";
import { Card, CardBody } from "../../components/ui/Card";
import { KPICard } from "../../components/ui/KPICard";
import { Spinner } from "../../components/ui/Spinner";
import { EmptyState } from "../../components/ui/EmptyState";
import { DateRangeFilter } from "../../components/reports/DateRangeFilter";
import { fetchFinancialSummary } from "../../api/reports";

const COLORS = [
  "#2dd4bf",
  "#60a5fa",
  "#f59e0b",
  "#f472b6",
  "#a78bfa",
  "#34d399",
];
const TT = {
  contentStyle: {
    background: "#0f172a",
    border: "1px solid #1e293b",
    borderRadius: 8,
    fontSize: 12,
  },
  labelStyle: { color: "#94a3b8" },
};

function fmtPeriod(period: string) {
  return period;
}

function toNumber(value: number | string | undefined) {
  if (value === undefined) return 0;
  if (typeof value === "number") return Number.isFinite(value) ? value : 0;
  const normalized = value.replace("%", "").trim();
  const parsed = Number(normalized);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function FinancialReportPage() {
  const [filters, setFilters] = useState({ startDate: "", endDate: "" });

  const q = useQuery({
    queryKey: ["rpt", "financial", filters],
    queryFn: () => fetchFinancialSummary(filters),
  });

  const summary = q.data?.summary;
  const monthly = q.data?.monthlyBreakdown ?? [];

  const monthlyData = useMemo(
    () =>
      monthly.map((item) => ({
        name: fmtPeriod(
          `${item._id.year}-${String(item._id.month).padStart(2, "0")}`,
        ),
        revenue: Number(item.revenue) || 0,
        payments: Number(item.payments) || 0,
        outstanding: Number(item.outstanding) || 0,
      })),
    [monthly],
  );

  const pieData = useMemo(() => {
    if (!summary) return [];
    const slices = [
      { name: "Payments", value: toNumber(summary.totalPayments) },
      { name: "Outstanding", value: toNumber(summary.totalOutstanding) },
      { name: "Returns", value: toNumber(summary.totalRefundAmount) },
      { name: "Discounts", value: toNumber(summary.totalDiscounts) },
      { name: "Tax", value: toNumber(summary.totalTax) },
    ];

    return slices.filter((slice) => slice.value > 0);
  }, [summary]);

  function formatCurrency(value: number | undefined) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "EGP",
      maximumFractionDigits: 0,
    }).format(Number(value) || 0);
  }

  function exportCsv() {
    const rows = [
      ["Metric", "Value"],
      ["Total Revenue", toNumber(summary?.totalRevenue)],
      ["Total With Tax", toNumber(summary?.totalWithTax)],
      ["Total Payments", toNumber(summary?.totalPayments)],
      ["Total Outstanding", toNumber(summary?.totalOutstanding)],
      ["Average Invoice Value", toNumber(summary?.averageInvoiceValue)],
      ["Total Invoices", summary?.totalInvoices ?? 0],
      ["Total Returns", summary?.totalReturns ?? 0],
      ["Total Refund Amount", toNumber(summary?.totalRefundAmount)],
      ["Net Sales", toNumber(summary?.netSales)],
      ["Profit Margin", summary?.profitMargin ?? "0%"],
    ];

    const csv = rows.map((row) => row.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `financial-report-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const loading = q.isPending;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <PageHeader
        title="Financial Report"
        description="Executive financial snapshot with revenue, expenses, profit, and trend analysis."
        actions={
          <>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/60 px-4 py-2 text-xs font-medium text-slate-200 transition hover:border-slate-600 hover:text-white"
            >
              <FileText className="size-3.5" />
              Print / PDF
            </button>
            <button
              type="button"
              onClick={exportCsv}
              className="inline-flex items-center gap-2 rounded-xl border border-teal-500/30 bg-teal-500/10 px-4 py-2 text-xs font-medium text-teal-300 transition hover:border-teal-400/50 hover:bg-teal-500/15"
            >
              <Download className="size-3.5" />
              Export CSV
            </button>
          </>
        }
      />

      <div className="mb-6">
        <DateRangeFilter
          loading={loading}
          onApply={(startDate, endDate) => setFilters({ startDate, endDate })}
        />
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Spinner className="size-8 text-teal-400" />
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KPICard
              title="Total Revenue"
              value={toNumber(summary?.totalRevenue)}
              icon={<TrendingUp className="size-5" />}
              tone="teal"
              subtitle="Sales before deductions"
            />
            <KPICard
              title="Total Payments"
              value={toNumber(summary?.totalPayments)}
              icon={<PiggyBank className="size-5" />}
              tone="emerald"
              subtitle="Cash collected"
            />
            <KPICard
              title="Total Outstanding"
              value={toNumber(summary?.totalOutstanding)}
              icon={<ReceiptText className="size-5" />}
              tone="amber"
              subtitle="Outstanding balance"
            />
            <KPICard
              title="Net Sales"
              value={toNumber(summary?.netSales)}
              icon={<Scale className="size-5" />}
              tone="sky"
              subtitle={`${summary?.profitMargin ?? "0%"} margin`}
              trend={toNumber(summary?.netSales) >= 0 ? "up" : "down"}
            />
          </div>

          <div className="grid gap-6 xl:grid-cols-3">
            <Card className="xl:col-span-2">
              <div className="border-b border-slate-800 px-6 py-4">
                <h2 className="font-display text-sm font-semibold text-white">
                  Monthly Sales Flow
                </h2>
                <p className="text-xs text-slate-500">
                  Revenue, collected payments, and outstanding balances.
                </p>
              </div>
              <CardBody>
                {monthlyData.length === 0 ? (
                  <EmptyState
                    title="No monthly financial data"
                    description="Try a wider date range to see P&amp;L trends."
                  />
                ) : (
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart
                        data={monthlyData}
                        margin={{ top: 10, right: 10, left: -16, bottom: 0 }}
                      >
                        <CartesianGrid
                          strokeDasharray="3 3"
                          stroke="#1e293b"
                          vertical={false}
                        />
                        <XAxis
                          dataKey="name"
                          tick={{ fill: "#64748b", fontSize: 11 }}
                          axisLine={false}
                          tickLine={false}
                          dy={10}
                        />
                        <YAxis
                          tick={{ fill: "#64748b", fontSize: 11 }}
                          axisLine={false}
                          tickLine={false}
                          tickFormatter={(value) =>
                            formatCurrency(Number(value))
                          }
                        />
                        <Tooltip
                          {...TT}
                          formatter={(value: unknown) =>
                            formatCurrency(Number(value))
                          }
                        />
                        <Legend
                          wrapperStyle={{
                            fontSize: 12,
                            color: "#94a3b8",
                            paddingTop: 10,
                          }}
                        />
                        <Line
                          type="monotone"
                          dataKey="revenue"
                          stroke="#2dd4bf"
                          strokeWidth={3}
                          dot={false}
                          name="Revenue"
                        />
                        <Line
                          type="monotone"
                          dataKey="payments"
                          stroke="#f59e0b"
                          strokeWidth={3}
                          dot={false}
                          name="Payments"
                        />
                        <Line
                          type="monotone"
                          dataKey="outstanding"
                          stroke="#60a5fa"
                          strokeWidth={3}
                          dot={false}
                          name="Outstanding"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardBody>
            </Card>

            <Card>
              <div className="border-b border-slate-800 px-6 py-4">
                <h2 className="font-display text-sm font-semibold text-white">
                  Financial Breakdown
                </h2>
                <p className="text-xs text-slate-500">
                  Distribution of payments, outstanding, and adjustments.
                </p>
              </div>
              <CardBody>
                {pieData.length === 0 ? (
                  <EmptyState
                    title="No financial breakdown"
                    description="Breakdown appears once at least one metric is non-zero."
                  />
                ) : (
                  <div className="flex flex-col items-center gap-6">
                    <div className="h-64 w-full">
                      <ResponsiveContainer>
                        <PieChart>
                          <Pie
                            data={pieData}
                            cx="50%"
                            cy="50%"
                            innerRadius={58}
                            outerRadius={88}
                            paddingAngle={3}
                            dataKey="value"
                            nameKey="name"
                          >
                            {pieData.map((_, index) => (
                              <Cell
                                key={index}
                                fill={COLORS[index % COLORS.length]}
                              />
                            ))}
                          </Pie>
                          <Tooltip
                            {...TT}
                            formatter={(value: unknown) =>
                              formatCurrency(Number(value))
                            }
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="w-full space-y-3">
                      {pieData.map((item, index) => (
                        <div
                          key={item.name}
                          className="flex items-center gap-3"
                        >
                          <span
                            className="size-3 shrink-0 rounded-full"
                            style={{
                              backgroundColor: COLORS[index % COLORS.length],
                            }}
                          />
                          <span className="min-w-0 flex-1 truncate text-sm text-slate-300">
                            {item.name}
                          </span>
                          <span className="font-mono text-xs text-slate-400">
                            {formatCurrency(item.value)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardBody>
            </Card>
          </div>

          <Card>
            <div className="border-b border-slate-800 px-6 py-4">
              <h2 className="font-display text-sm font-semibold text-white">
                Quick Summary
              </h2>
            </div>
            <CardBody className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
              {[
                ["Invoices", summary?.totalInvoices ?? 0],
                ["Average Invoice", toNumber(summary?.averageInvoiceValue)],
                ["Returned Items", summary?.totalReturnedItems ?? 0],
                ["Returns", summary?.totalReturns ?? 0],
              ].map(([label, value]) => (
                <div
                  key={String(label)}
                  className="rounded-2xl border border-slate-800 bg-slate-950/50 p-4"
                >
                  <p className="text-[11px] font-semibold uppercase tracking-widest text-slate-500">
                    {label}
                  </p>
                  <p className="mt-2 font-display text-lg font-semibold text-white">
                    {String(label).includes("Invoices") ||
                    String(label).includes("Returns") ||
                    String(label).includes("Items")
                      ? value
                      : formatCurrency(Number(value))}
                  </p>
                </div>
              ))}
            </CardBody>
          </Card>
        </div>
      )}
    </motion.div>
  );
}
