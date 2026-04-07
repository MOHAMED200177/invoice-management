import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  BarChart,
  Bar,
  CartesianGrid,
  Legend,
  PolarAngleAxis,
  PolarGrid,
  PolarRadiusAxis,
  Radar,
  RadarChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  BadgeCheck,
  CalendarDays,
  CreditCard,
  ShieldAlert,
  Star,
  TrendingUp,
  UsersRound,
} from "lucide-react";
import { PageHeader } from "../../components/PageHeader";
import { Card, CardBody } from "../../components/ui/Card";
import { KPICard } from "../../components/ui/KPICard";
import { Spinner } from "../../components/ui/Spinner";
import { EmptyState } from "../../components/ui/EmptyState";
import { DateRangeFilter } from "../../components/reports/DateRangeFilter";
import { fetchCustomerAnalysis } from "../../api/reports";

const TT = {
  contentStyle: {
    background: "#0f172a",
    border: "1px solid #1e293b",
    borderRadius: 8,
    fontSize: 12,
  },
  labelStyle: { color: "#94a3b8" },
};

function formatCurrency(value: number | string | undefined) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "EGP",
    maximumFractionDigits: 0,
  }).format(Number(value) || 0);
}

function formatDate(value?: string) {
  if (!value) return "N/A";
  return new Date(value).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function toNumber(value: number | string | undefined) {
  return Number(value ?? 0) || 0;
}

function getBadge(score: number) {
  if (score >= 80) return { label: "VIP", color: "#fbbf24" };
  if (score >= 60) return { label: "Premium", color: "#a78bfa" };
  if (score >= 40) return { label: "Regular", color: "#60a5fa" };
  return { label: "New", color: "#86efac" };
}

function getCustomerScore(customer: {
  totalPurchases: number;
  totalPaid: number;
  totalDue: number;
  invoiceCount: number;
}) {
  const purchaseScore = (customer.totalPurchases / 10000) * 30;
  const frequencyScore = (customer.invoiceCount / 10) * 20;
  const paymentScore =
    customer.totalDue === 0
      ? 25
      : (customer.totalPaid / Math.max(customer.totalPurchases, 1)) * 25;

  return Math.min(
    100,
    Math.round(purchaseScore + frequencyScore + paymentScore + 25),
  );
}

export function CustomerAnalysisReportPage() {
  const [filters, setFilters] = useState({
    startDate: new Date(new Date().getFullYear(), 0, 1)
      .toISOString()
      .slice(0, 10),
    endDate: new Date().toISOString().slice(0, 10),
    limit: 10,
  });

  const query = useQuery({
    queryKey: ["rpt", "customer-analysis", filters],
    queryFn: () => fetchCustomerAnalysis(filters),
  });

  const customers = query.data?.customers ?? [];
  const summary = query.data?.summary;
  const selectedCustomer = customers[0];
  const selectedScore = selectedCustomer
    ? getCustomerScore(selectedCustomer)
    : 0;
  const selectedBadge = getBadge(selectedScore);

  const totalPaid = useMemo(
    () =>
      customers.reduce(
        (acc, customer) => acc + toNumber(customer.totalPaid),
        0,
      ),
    [customers],
  );
  const totalOutstanding = useMemo(
    () =>
      customers.reduce((acc, customer) => acc + toNumber(customer.totalDue), 0),
    [customers],
  );
  const totalOrders = useMemo(
    () =>
      customers.reduce(
        (acc, customer) => acc + toNumber(customer.invoiceCount),
        0,
      ),
    [customers],
  );
  const averagePaidPerCustomer = useMemo(
    () => (customers.length ? totalPaid / customers.length : 0),
    [customers.length, totalPaid],
  );

  const barData = useMemo(
    () =>
      customers.map((customer) => ({
        name: customer.customerName,
        purchases: toNumber(customer.totalPurchases),
        paid: toNumber(customer.totalPaid),
        due: toNumber(customer.totalDue),
      })),
    [customers],
  );

  const radarData = useMemo(() => {
    if (!selectedCustomer) return [];

    const maxPurchases = Math.max(
      ...customers.map((customer) => toNumber(customer.totalPurchases)),
      1,
    );
    const maxPaid = Math.max(
      ...customers.map((customer) => toNumber(customer.totalPaid)),
      1,
    );
    const maxOrders = Math.max(
      ...customers.map((customer) => toNumber(customer.invoiceCount)),
      1,
    );
    const maxAverage = Math.max(
      ...customers.map((customer) => toNumber(customer.averageOrderValue)),
      1,
    );
    const maxDue = Math.max(
      ...customers.map((customer) => toNumber(customer.totalDue)),
      1,
    );

    return [
      {
        metric: "Purchases",
        value: Math.round(
          (toNumber(selectedCustomer.totalPurchases) / maxPurchases) * 100,
        ),
      },
      {
        metric: "Paid",
        value: Math.round(
          (toNumber(selectedCustomer.totalPaid) / maxPaid) * 100,
        ),
      },
      {
        metric: "Orders",
        value: Math.round(
          (toNumber(selectedCustomer.invoiceCount) / maxOrders) * 100,
        ),
      },
      {
        metric: "Avg Order",
        value: Math.round(
          (toNumber(selectedCustomer.averageOrderValue) / maxAverage) * 100,
        ),
      },
      {
        metric: "Outstanding",
        value:
          maxDue > 0
            ? Math.round(
                (1 - toNumber(selectedCustomer.totalDue) / maxDue) * 100,
              )
            : 100,
      },
    ];
  }, [customers, selectedCustomer]);

  const loading = query.isPending;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <PageHeader
        title="Customer Analysis"
        description="Customer ranking, payment behavior, and concentration analysis."
      />

      <div className="mb-6">
        <DateRangeFilter
          loading={loading}
          onApply={(startDate, endDate) =>
            setFilters((current) => ({ ...current, startDate, endDate }))
          }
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
              title="Total Customers"
              value={summary?.totalCustomers ?? 0}
              icon={<UsersRound className="size-5" />}
              tone="sky"
              subtitle="Top customers in the selected range"
            />
            <KPICard
              title="Total Revenue"
              value={toNumber(summary?.totalRevenue)}
              icon={<TrendingUp className="size-5" />}
              tone="teal"
              subtitle="Gross purchase value"
            />
            <KPICard
              title="Avg Customer Value"
              value={toNumber(summary?.averageCustomerValue)}
              icon={<Star className="size-5" />}
              tone="emerald"
              subtitle="Average gross spend per customer"
            />
            <KPICard
              title="Outstanding"
              value={totalOutstanding}
              icon={<ShieldAlert className="size-5" />}
              tone={totalOutstanding > 0 ? "rose" : "emerald"}
              subtitle="Unpaid balances"
              trend={totalOutstanding > 0 ? "down" : "up"}
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <KPICard
              title="Total Paid"
              value={totalPaid}
              icon={<CreditCard className="size-5" />}
              tone="sky"
              subtitle="Collected from customers"
            />
            <KPICard
              title="Total Orders"
              value={totalOrders}
              icon={<CalendarDays className="size-5" />}
              tone="amber"
              subtitle="Invoice count in range"
            />
            <KPICard
              title="Top Customer Value"
              value={selectedCustomer?.customerValue ?? 0}
              icon={<BadgeCheck className="size-5" />}
              tone="violet"
              subtitle={selectedCustomer?.customerName ?? "No data"}
            />
            <KPICard
              title="Avg Paid / Customer"
              value={averagePaidPerCustomer}
              icon={<TrendingUp className="size-5" />}
              tone="emerald"
              subtitle="Derived from returned rows"
            />
          </div>

          <div className="grid gap-6 xl:grid-cols-3">
            <Card className="xl:col-span-2">
              <div className="border-b border-slate-800 px-6 py-4">
                <h2 className="font-display text-sm font-semibold text-white">
                  Customer Comparison
                </h2>
                <p className="text-xs text-slate-500">
                  Gross purchases, paid amounts, and outstanding balances.
                </p>
              </div>
              <CardBody>
                {barData.length === 0 ? (
                  <EmptyState
                    title="No customer data"
                    description="Try a wider date range or a larger limit."
                  />
                ) : (
                  <div className="h-80">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={barData}
                        margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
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
                          tickFormatter={(value: string) =>
                            String(value).length > 12
                              ? `${String(value).slice(0, 12)}...`
                              : String(value)
                          }
                        />
                        <YAxis
                          tick={{ fill: "#64748b", fontSize: 11 }}
                          axisLine={false}
                          tickLine={false}
                          tickFormatter={(value: number) =>
                            formatCurrency(value)
                          }
                        />
                        <Tooltip
                          {...TT}
                          formatter={(value: unknown, name: unknown) => [
                            formatCurrency(Number(value)),
                            String(name),
                          ]}
                        />
                        <Legend
                          wrapperStyle={{
                            fontSize: 12,
                            color: "#94a3b8",
                            paddingTop: 10,
                          }}
                        />
                        <Bar
                          dataKey="purchases"
                          fill="#2dd4bf"
                          radius={[4, 4, 0, 0]}
                          name="Net Purchases"
                        />
                        <Bar
                          dataKey="paid"
                          fill="#60a5fa"
                          radius={[4, 4, 0, 0]}
                          name="Paid"
                        />
                        <Bar
                          dataKey="due"
                          fill="#f472b6"
                          radius={[4, 4, 0, 0]}
                          name="Outstanding"
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardBody>
            </Card>

            <Card>
              <div className="border-b border-slate-800 px-6 py-4">
                <h2 className="font-display text-sm font-semibold text-white">
                  Customer Score Radar
                </h2>
                <p className="text-xs text-slate-500">
                  Relative strength of the top customer across key signals.
                </p>
              </div>
              <CardBody>
                {!selectedCustomer ? (
                  <EmptyState title="No customer to score" />
                ) : (
                  <div className="space-y-5">
                    <div className="rounded-2xl border border-slate-800 bg-slate-950/50 p-4">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-xs uppercase tracking-widest text-slate-500">
                            Selected Customer
                          </p>
                          <h3 className="mt-1 font-display text-lg font-semibold text-white">
                            {selectedCustomer.customerName}
                          </h3>
                          <p className="mt-1 text-sm text-slate-400">
                            {selectedCustomer.email}
                          </p>
                        </div>
                        <span
                          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-bold uppercase tracking-wider"
                          style={{
                            backgroundColor: `${selectedBadge.color}20`,
                            color: selectedBadge.color,
                          }}
                        >
                          <BadgeCheck className="size-3.5" />
                          {selectedBadge.label}
                        </span>
                      </div>
                      <div className="mt-4 grid gap-3 sm:grid-cols-2">
                        <div className="rounded-xl bg-slate-900/70 p-3">
                          <p className="text-[10px] uppercase tracking-widest text-slate-500">
                            Customer Value
                          </p>
                          <p className="mt-1 font-display text-2xl font-semibold text-white">
                            {formatCurrency(selectedCustomer.customerValue)}
                          </p>
                        </div>
                        <div className="rounded-xl bg-slate-900/70 p-3">
                          <p className="text-[10px] uppercase tracking-widest text-slate-500">
                            Last Purchase
                          </p>
                          <p className="mt-1 text-sm font-medium text-slate-200">
                            {formatDate(selectedCustomer.lastPurchaseDate)}
                          </p>
                        </div>
                      </div>
                    </div>
                    <div className="h-72">
                      <ResponsiveContainer width="100%" height="100%">
                        <RadarChart data={radarData} outerRadius="80%">
                          <PolarGrid stroke="#1e293b" />
                          <PolarAngleAxis
                            dataKey="metric"
                            tick={{ fill: "#94a3b8", fontSize: 11 }}
                          />
                          <PolarRadiusAxis
                            angle={30}
                            domain={[0, 100]}
                            tick={{ fill: "#64748b", fontSize: 10 }}
                          />
                          <Radar
                            dataKey="value"
                            stroke="#2dd4bf"
                            fill="#2dd4bf"
                            fillOpacity={0.25}
                          />
                          <Tooltip
                            {...TT}
                            formatter={(value: unknown) => `${Number(value)}%`}
                          />
                        </RadarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>
                )}
              </CardBody>
            </Card>
          </div>

          <Card>
            <div className="border-b border-slate-800 px-6 py-4">
              <h2 className="font-display text-sm font-semibold text-white">
                Customer Performance Details
              </h2>
              <p className="text-xs text-slate-500">
                Ranked by gross purchases with a score-based status badge.
              </p>
            </div>
            <CardBody className="p-0">
              {customers.length === 0 ? (
                <EmptyState
                  title="No customer records"
                  description="Expand the date range or increase the limit."
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-800 bg-slate-900/50 text-left text-[10px] uppercase tracking-wider text-slate-500">
                        <th className="px-6 py-4 font-medium">Rank</th>
                        <th className="px-4 py-4 font-medium">Customer</th>
                        <th className="px-4 py-4 font-medium">Status</th>
                        <th className="px-4 py-4 font-medium text-center">
                          Orders
                        </th>
                        <th className="px-4 py-4 font-medium text-right">
                          Purchases
                        </th>
                        <th className="px-4 py-4 font-medium text-right">
                          Paid
                        </th>
                        <th className="px-4 py-4 font-medium text-right">
                          Outstanding
                        </th>
                        <th className="px-4 py-4 font-medium text-right">
                          Net Value
                        </th>
                        <th className="px-4 py-4 font-medium text-center">
                          Score
                        </th>
                        <th className="px-6 py-4 font-medium">Last Purchase</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/40">
                      {customers.map((customer, index) => {
                        const score = getCustomerScore(customer);
                        const badge = getBadge(score);

                        return (
                          <tr
                            key={customer.customerId}
                            className="transition-colors hover:bg-slate-800/30"
                          >
                            <td className="px-6 py-4 font-mono text-slate-400">
                              #{index + 1}
                            </td>
                            <td className="px-4 py-4">
                              <p className="font-medium text-slate-200">
                                {customer.customerName}
                              </p>
                              <p className="mt-0.5 text-[11px] text-slate-500">
                                {customer.email}
                              </p>
                            </td>
                            <td className="px-4 py-4">
                              <span
                                className="inline-flex rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider"
                                style={{
                                  backgroundColor: `${badge.color}18`,
                                  color: badge.color,
                                }}
                              >
                                {badge.label}
                              </span>
                            </td>
                            <td className="px-4 py-4 text-center font-mono text-slate-300">
                              {customer.invoiceCount}
                            </td>
                            <td className="px-4 py-4 text-right font-mono text-slate-200">
                              {formatCurrency(customer.totalPurchases)}
                            </td>
                            <td className="px-4 py-4 text-right font-mono text-emerald-300">
                              {formatCurrency(customer.totalPaid)}
                            </td>
                            <td
                              className={`px-4 py-4 text-right font-mono ${customer.totalDue > 0 ? "text-rose-400" : "text-slate-200"}`}
                            >
                              {formatCurrency(customer.totalDue)}
                            </td>
                            <td className="px-4 py-4 text-right font-mono font-semibold text-teal-300">
                              {formatCurrency(customer.customerValue)}
                            </td>
                            <td className="px-4 py-4 text-center">
                              <div className="mx-auto flex size-10 items-center justify-center rounded-full border border-slate-700 bg-slate-900/80 font-mono text-xs font-bold text-slate-200">
                                {score}
                              </div>
                            </td>
                            <td className="px-6 py-4 text-slate-400">
                              {formatDate(customer.lastPurchaseDate)}
                            </td>
                          </tr>
                        );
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
  );
}
