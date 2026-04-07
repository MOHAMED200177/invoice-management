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
  Download,
  Package,
  Package2,
  ShoppingCart,
  TrendingUp,
} from "lucide-react";
import { PageHeader } from "../../components/PageHeader";
import { Card, CardBody } from "../../components/ui/Card";
import { KPICard } from "../../components/ui/KPICard";
import { Spinner } from "../../components/ui/Spinner";
import { EmptyState } from "../../components/ui/EmptyState";
import { DateRangeFilter } from "../../components/reports/DateRangeFilter";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { fetchTopProductsReport } from "../../api/reports";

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

export function TopProductsReportPage() {
  const [filters, setFilters] = useState({
    startDate: new Date(new Date().getFullYear(), 0, 1)
      .toISOString()
      .slice(0, 10),
    endDate: new Date().toISOString().slice(0, 10),
    limit: 10,
    sortBy: "quantity",
  });

  const query = useQuery({
    queryKey: ["rpt", "top-products", filters],
    queryFn: () => fetchTopProductsReport(filters),
  });

  const products = query.data?.products ?? [];
  const summary = query.data?.summary;

  const barData = useMemo(
    () =>
      products.map((product) => ({
        name: product.productName,
        revenue: Number(product.netRevenue) || 0,
        quantity: Number(product.netQuantitySold) || 0,
      })),
    [products],
  );

  const pieData = useMemo(
    () =>
      products
        .slice(0, 5)
        .map((product) => ({
          name: product.productName,
          value: Number(product.netRevenue) || 0,
        })),
    [products],
  );

  function formatCurrency(value: number | undefined) {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "EGP",
      maximumFractionDigits: 0,
    }).format(Number(value) || 0);
  }

  function exportCsv() {
    const rows = [
      [
        "Rank",
        "Product",
        "Category",
        "Quantity Sold",
        "Revenue",
        "Returns",
        "Return Rate",
        "Net Revenue",
      ],
      ...products.map((product, index) => [
        String(index + 1),
        product.productName,
        product.category || "N/A",
        String(product.totalQuantitySold ?? 0),
        String(product.totalRevenue ?? 0),
        String(product.returnedQuantity ?? 0),
        String(product.returnRate ?? 0),
        String(product.netRevenue ?? 0),
      ]),
    ];

    const csv = rows.map((row) => row.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `top-products-${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const loading = query.isPending;

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5 }}
    >
      <PageHeader
        title="Top Products Analysis"
        description="Product performance ranked by revenue and quantity sold."
        actions={
          <>
            <button
              type="button"
              onClick={() => window.print()}
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900/60 px-4 py-2 text-xs font-medium text-slate-200 transition hover:border-slate-600 hover:text-white"
            >
              <Package2 className="size-3.5" />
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

      <form
        className="mb-6 flex flex-wrap items-end gap-3 rounded-2xl border border-slate-800 bg-slate-900/50 p-4"
        onSubmit={(event) => {
          event.preventDefault();
          query.refetch();
        }}
      >
        <div className="min-w-[8.5rem] flex-1">
          <Input
            label="Start Date"
            type="date"
            value={filters.startDate}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                startDate: event.target.value,
              }))
            }
          />
        </div>
        <div className="min-w-[8.5rem] flex-1">
          <Input
            label="End Date"
            type="date"
            value={filters.endDate}
            onChange={(event) =>
              setFilters((current) => ({
                ...current,
                endDate: event.target.value,
              }))
            }
          />
        </div>
        <div className="min-w-[7rem]">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Limit
            </span>
            <select
              value={filters.limit}
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  limit: Number(event.target.value),
                }))
              }
              className="w-full rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-2.5 text-sm text-slate-100 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
            >
              <option value={5}>Top 5</option>
              <option value={10}>Top 10</option>
              <option value={15}>Top 15</option>
              <option value={20}>Top 20</option>
            </select>
          </label>
        </div>
        <div className="min-w-[8.5rem]">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium uppercase tracking-wide text-slate-400">
              Sort By
            </span>
            <select
              value={filters.sortBy}
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  sortBy: event.target.value,
                }))
              }
              className="w-full rounded-lg border border-slate-700 bg-slate-900/80 px-3 py-2.5 text-sm text-slate-100 focus:border-teal-500 focus:outline-none focus:ring-1 focus:ring-teal-500"
            >
              <option value="quantity">Quantity</option>
              <option value="revenue">Revenue</option>
            </select>
          </label>
        </div>
        <div>
          <Button type="submit" variant="secondary">
            Update Report
          </Button>
        </div>
      </form>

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
          <Spinner className="size-8 text-sky-400" />
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid gap-4 sm:grid-cols-3">
            <KPICard
              title="Total Products"
              value={summary?.totalProducts ?? 0}
              icon={<Package className="size-5" />}
              tone="sky"
              subtitle="Ranked by the selected filter"
            />
            <KPICard
              title="Total Revenue"
              value={summary?.totalRevenue ?? 0}
              icon={<TrendingUp className="size-5" />}
              tone="teal"
              subtitle="Net revenue across products"
            />
            <KPICard
              title="Total Quantity"
              value={summary?.totalQuantity ?? 0}
              icon={<ShoppingCart className="size-5" />}
              tone="emerald"
              subtitle="Net units sold"
            />
          </div>

          <Card>
            <div className="border-b border-slate-800 px-6 py-4">
              <h2 className="font-display text-sm font-semibold text-white">
                Product Performance Details
              </h2>
              <p className="text-xs text-slate-500">
                Revenue, returns, and net revenue by product.
              </p>
            </div>
            <CardBody className="p-0">
              {products.length === 0 ? (
                <EmptyState
                  title="No product data"
                  description="Try a wider date range or a different sort mode."
                />
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-800 bg-slate-900/50 text-left text-[10px] uppercase tracking-wider text-slate-500">
                        <th className="px-6 py-4 font-medium">Rank</th>
                        <th className="px-4 py-4 font-medium">Product Name</th>
                        <th className="px-4 py-4 font-medium">Category</th>
                        <th className="px-4 py-4 font-medium text-right">
                          Quantity Sold
                        </th>
                        <th className="px-4 py-4 font-medium text-right">
                          Revenue
                        </th>
                        <th className="px-4 py-4 font-medium text-right">
                          Returns
                        </th>
                        <th className="px-4 py-4 font-medium text-right">
                          Return Rate
                        </th>
                        <th className="px-6 py-4 font-medium text-right">
                          Net Revenue
                        </th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/40">
                      {products.map((product, index) => (
                        <tr
                          key={product.productId}
                          className="transition-colors hover:bg-slate-800/30"
                        >
                          <td className="px-6 py-4 font-mono text-slate-400">
                            #{index + 1}
                          </td>
                          <td className="px-4 py-4">
                            <p className="font-medium text-slate-200">
                              {product.productName}
                            </p>
                            <p className="mt-0.5 text-[11px] text-slate-500 font-mono">
                              {product.productCode}
                            </p>
                          </td>
                          <td className="px-4 py-4 text-xs text-slate-400">
                            <span className="rounded-full bg-slate-800 px-2.5 py-1 text-[10px] font-semibold uppercase tracking-wider text-slate-300">
                              {product.category || "N/A"}
                            </span>
                          </td>
                          <td className="px-4 py-4 text-right font-mono text-slate-300">
                            {product.totalQuantitySold ?? 0}
                          </td>
                          <td className="px-4 py-4 text-right font-mono text-slate-200">
                            {formatCurrency(product.totalRevenue)}
                          </td>
                          <td className="px-4 py-4 text-right font-mono">
                            <span
                              className={
                                (product.returnedQuantity ?? 0) > 0
                                  ? "text-rose-400"
                                  : "text-emerald-400"
                              }
                            >
                              {product.returnedQuantity ?? 0}
                            </span>
                          </td>
                          <td className="px-4 py-4 text-right font-mono">
                            <span
                              className={
                                (product.returnRate ?? 0) > 10
                                  ? "text-rose-400"
                                  : "text-emerald-400"
                              }
                            >
                              {(product.returnRate ?? 0).toFixed(2)}%
                            </span>
                          </td>
                          <td className="px-6 py-4 text-right font-mono font-semibold text-teal-300">
                            {formatCurrency(product.netRevenue)}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </CardBody>
          </Card>

          <div className="grid gap-6 xl:grid-cols-2">
            <Card>
              <div className="border-b border-slate-800 px-6 py-4">
                <h2 className="font-display text-sm font-semibold text-white">
                  Revenue Distribution
                </h2>
                <p className="text-xs text-slate-500">
                  Top five products by net revenue.
                </p>
              </div>
              <CardBody>
                {pieData.length === 0 ? (
                  <EmptyState title="No revenue data" />
                ) : (
                  <div className="h-72">
                    <ResponsiveContainer width="100%" height="100%">
                      <PieChart>
                        <Pie
                          data={pieData}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          innerRadius={58}
                          outerRadius={90}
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
                )}
              </CardBody>
            </Card>

            <Card>
              <div className="border-b border-slate-800 px-6 py-4">
                <h2 className="font-display text-sm font-semibold text-white">
                  Product Comparison
                </h2>
                <p className="text-xs text-slate-500">
                  Revenue and quantity sold side by side.
                </p>
              </div>
              <CardBody>
                {barData.length === 0 ? (
                  <EmptyState title="No comparison data" />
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
        </div>
      )}
    </motion.div>
  );
}
