import { useQuery } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import {
  BarChart,
  Bar,
  CartesianGrid,
  Cell,
  Legend,
  PieChart,
  Pie,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Layers3,
  PieChart as PieChartIcon,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import { PageHeader } from "../../components/PageHeader";
import { Card, CardBody } from "../../components/ui/Card";
import { KPICard } from "../../components/ui/KPICard";
import { Spinner } from "../../components/ui/Spinner";
import { EmptyState } from "../../components/ui/EmptyState";
import { DateRangeFilter } from "../../components/reports/DateRangeFilter";
import { fetchSalesByCategory } from "../../api/reports";

const COLORS = [
  "#2dd4bf",
  "#60a5fa",
  "#f59e0b",
  "#f472b6",
  "#a78bfa",
  "#34d399",
  "#f97316",
  "#22c55e",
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

export function SalesByCategoryReportPage() {
  const [filters, setFilters] = useState({
    startDate: new Date(new Date().getFullYear(), 0, 1)
      .toISOString()
      .slice(0, 10),
    endDate: new Date().toISOString().slice(0, 10),
  });

  const query = useQuery({
    queryKey: ["rpt", "sales-by-category", filters],
    queryFn: () => fetchSalesByCategory(filters),
  });

  const categories = query.data?.categories ?? [];
  const summary = query.data?.summary;

  const barData = useMemo(
    () =>
      categories.map((category) => ({
        name: category.categoryName,
        revenue: Number(category.totalRevenue) || 0,
        quantity: Number(category.totalQuantity) || 0,
      })),
    [categories],
  );

  const pieData = useMemo(
    () =>
      categories.map((category) => ({
        name: category.categoryName,
        value: Number(category.totalRevenue) || 0,
      })),
    [categories],
  );

  function formatCurrency(value: number | undefined) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "EGP",
      maximumFractionDigits: 0,
    }).format(Number(value) || 0);
  }

  const topCategory = categories[0];
  const bestAverage = [...categories].sort(
    (a, b) => (b.averageOrderValue ?? 0) - (a.averageOrderValue ?? 0),
  )[0];
  const mostProducts = [...categories].sort(
    (a, b) => (b.uniqueProducts ?? 0) - (a.uniqueProducts ?? 0),
  )[0];

  const loading = query.isPending;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <PageHeader
        title="Sales by Category Analysis"
        description="Revenue concentration, product mix, and category-level performance."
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
              title="Total Categories"
              value={summary?.totalCategories ?? 0}
              icon={<Layers3 className="size-5" />}
              tone="sky"
              subtitle="Detected in the selected period"
            />
            <KPICard
              title="Total Revenue"
              value={summary?.totalRevenue ?? 0}
              icon={<TrendingUp className="size-5" />}
              tone="teal"
              subtitle="All categories combined"
            />
            <KPICard
              title="Top Category"
              value={topCategory?.categoryName ?? "N/A"}
              icon={<PieChartIcon className="size-5" />}
              tone="amber"
              subtitle={
                topCategory
                  ? formatCurrency(topCategory.totalRevenue)
                  : "No data"
              }
            />
            <KPICard
              title="Best Avg Order"
              value={
                bestAverage
                  ? formatCurrency(bestAverage.averageOrderValue)
                  : "EGP 0"
              }
              icon={<Sparkles className="size-5" />}
              tone="emerald"
              subtitle={bestAverage?.categoryName ?? "N/A"}
            />
          </div>

          <div className="grid gap-6 xl:grid-cols-2">
            <Card>
              <div className="border-b border-slate-800 px-6 py-4">
                <h2 className="font-display text-sm font-semibold text-white">
                  Revenue Distribution
                </h2>
                <p className="text-xs text-slate-500">
                  Category share of total revenue.
                </p>
              </div>
              <CardBody>
                {pieData.length === 0 ? (
                  <EmptyState
                    title="No category data"
                    description="Expand the date range to surface category metrics."
                  />
                ) : (
                  <div className="flex flex-col gap-6 lg:flex-row lg:items-center">
                    <div className="h-72 w-full lg:w-1/2">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={pieData}
                            dataKey="value"
                            nameKey="name"
                            cx="50%"
                            cy="50%"
                            innerRadius={58}
                            outerRadius={92}
                            paddingAngle={3}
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
                    <div className="w-full space-y-3 lg:w-1/2">
                      {pieData.map((entry, index) => (
                        <div
                          key={entry.name}
                          className="flex items-center gap-3"
                        >
                          <span
                            className="size-3 shrink-0 rounded-full"
                            style={{
                              backgroundColor: COLORS[index % COLORS.length],
                            }}
                          />
                          <span className="min-w-0 flex-1 truncate text-sm text-slate-300">
                            {entry.name}
                          </span>
                          <span className="font-mono text-xs text-slate-400">
                            {formatCurrency(entry.value)}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </CardBody>
            </Card>

            <Card>
              <div className="border-b border-slate-800 px-6 py-4">
                <h2 className="font-display text-sm font-semibold text-white">
                  Category Performance
                </h2>
                <p className="text-xs text-slate-500">
                  Revenue and quantity sold per category.
                </p>
              </div>
              <CardBody>
                {barData.length === 0 ? (
                  <EmptyState title="No performance data" />
                ) : (
                  <div className="h-72">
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
                          tickFormatter={(value) =>
                            String(value).length > 12
                              ? `${String(value).slice(0, 12)}...`
                              : String(value)
                          }
                        />
                        <YAxis
                          yAxisId="left"
                          tick={{ fill: "#64748b", fontSize: 11 }}
                          axisLine={false}
                          tickLine={false}
                          tickFormatter={(value) =>
                            formatCurrency(Number(value))
                          }
                        />
                        <YAxis
                          yAxisId="right"
                          orientation="right"
                          tick={{ fill: "#64748b", fontSize: 11 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip
                          {...TT}
                          formatter={(value: unknown, name: unknown) => [
                            String(name) === "quantity"
                              ? String(value)
                              : formatCurrency(Number(value)),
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
                          yAxisId="left"
                          dataKey="revenue"
                          fill="#2dd4bf"
                          radius={[4, 4, 0, 0]}
                          name="Revenue"
                        />
                        <Bar
                          yAxisId="right"
                          dataKey="quantity"
                          fill="#60a5fa"
                          radius={[4, 4, 0, 0]}
                          name="Quantity Sold"
                        />
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </CardBody>
            </Card>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            <Card>
              <div className="border-b border-slate-800 px-6 py-4">
                <h2 className="font-display text-sm font-semibold text-white">
                  Top Category
                </h2>
              </div>
              <CardBody>
                {topCategory ? (
                  <div className="space-y-3">
                    <p className="text-lg font-semibold text-white">
                      {topCategory.categoryName}
                    </p>
                    <p className="text-sm text-slate-400">
                      {formatCurrency(topCategory.totalRevenue)} revenue
                    </p>
                    <p className="text-xs text-slate-500">
                      {topCategory.percentage} of total revenue
                    </p>
                  </div>
                ) : (
                  <EmptyState title="No top category" />
                )}
              </CardBody>
            </Card>

            <Card>
              <div className="border-b border-slate-800 px-6 py-4">
                <h2 className="font-display text-sm font-semibold text-white">
                  Best Avg Order
                </h2>
              </div>
              <CardBody>
                {bestAverage ? (
                  <div className="space-y-3">
                    <p className="text-lg font-semibold text-white">
                      {bestAverage.categoryName}
                    </p>
                    <p className="text-sm text-slate-400">
                      {formatCurrency(bestAverage.averageOrderValue)} average
                      order value
                    </p>
                    <p className="text-xs text-slate-500">
                      {bestAverage.uniqueProducts} unique products
                    </p>
                  </div>
                ) : (
                  <EmptyState title="No average order data" />
                )}
              </CardBody>
            </Card>

            <Card>
              <div className="border-b border-slate-800 px-6 py-4">
                <h2 className="font-display text-sm font-semibold text-white">
                  Most Products
                </h2>
              </div>
              <CardBody>
                {mostProducts ? (
                  <div className="space-y-3">
                    <p className="text-lg font-semibold text-white">
                      {mostProducts.categoryName}
                    </p>
                    <p className="text-sm text-slate-400">
                      {mostProducts.uniqueProducts} unique products
                    </p>
                    <p className="text-xs text-slate-500">
                      {formatCurrency(mostProducts.totalRevenue)} revenue
                    </p>
                  </div>
                ) : (
                  <EmptyState title="No product breadth data" />
                )}
              </CardBody>
            </Card>
          </div>

          <Card>
            <div className="border-b border-slate-800 px-6 py-4">
              <h2 className="font-display text-sm font-semibold text-white">
                Category Cards
              </h2>
            </div>
            <CardBody>
              {categories.length === 0 ? (
                <EmptyState title="No category records" />
              ) : (
                <div className="grid gap-4 lg:grid-cols-2">
                  {categories.map((category) => (
                    <div
                      key={category.categoryId}
                      className="rounded-2xl border border-slate-800 bg-slate-950/50 p-5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-display text-base font-semibold text-white">
                            {category.categoryName}
                          </h3>
                          <p className="mt-1 text-xs text-slate-500">
                            {category.percentage} of total revenue
                          </p>
                        </div>
                        <span className="rounded-full bg-teal-500/10 px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-teal-300">
                          {category.uniqueProducts} products
                        </span>
                      </div>
                      <div className="mt-4 grid gap-3 sm:grid-cols-2">
                        <div>
                          <p className="text-[11px] uppercase tracking-widest text-slate-500">
                            Revenue
                          </p>
                          <p className="mt-1 font-mono text-lg text-teal-300">
                            {formatCurrency(category.totalRevenue)}
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] uppercase tracking-widest text-slate-500">
                            Quantity
                          </p>
                          <p className="mt-1 font-mono text-lg text-slate-200">
                            {category.totalQuantity}
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] uppercase tracking-widest text-slate-500">
                            Avg Order
                          </p>
                          <p className="mt-1 font-mono text-lg text-slate-200">
                            {formatCurrency(category.averageOrderValue)}
                          </p>
                        </div>
                        <div>
                          <p className="text-[11px] uppercase tracking-widest text-slate-500">
                            Products
                          </p>
                          <p className="mt-1 font-mono text-lg text-slate-200">
                            {category.uniqueProducts}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardBody>
          </Card>
        </div>
      )}
    </motion.div>
  );
}
