import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import {
  LayoutDashboard,
  Users,
  FileText,
  Package,
  Warehouse,
  Tags,
  Truck,
  Wallet,
  RotateCcw,
  BarChart3,
  LineChart,
  PiggyBank,
  PieChart,
  UsersRound,
} from "lucide-react";
import { cn } from "../../lib/cn";
import { GlobalSearch } from "../GlobalSearch";

const navItems = [
  { to: "/", label: "Dashboard", icon: LayoutDashboard, end: true },
  { to: "/customers", label: "Customers", icon: Users },
  { to: "/invoices", label: "Invoices", icon: FileText },
  { to: "/products", label: "Products", icon: Package },
  { to: "/stock", label: "Stock", icon: Warehouse },
  { to: "/categories", label: "Categories", icon: Tags },
  { to: "/suppliers", label: "Suppliers", icon: Truck },
  { to: "/payments", label: "Payments", icon: Wallet },
  { to: "/returns", label: "Returns", icon: RotateCcw },
  { to: "/reports/sales", label: "Sales Analytics", icon: BarChart3 },
  { to: "/reports/financial", label: "Financial Report", icon: PiggyBank },
  { to: "/reports/top-products", label: "Top Products", icon: Package },
  {
    to: "/reports/sales-by-category",
    label: "Sales by Category",
    icon: PieChart,
  },
  { to: "/reports/customers", label: "Customer Analysis", icon: UsersRound },
  { to: "/reports/inventory", label: "Inventory Health", icon: LineChart },
];

export function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <div className="flex min-h-svh">
      <aside className="sticky top-0 flex h-svh w-60 shrink-0 flex-col border-r border-slate-800 bg-slate-950/95 backdrop-blur">
        <div className="border-b border-slate-800 px-5 py-6">
          <div className="font-display text-lg font-bold tracking-tight text-white">
            ACC
          </div>
          <p className="mt-1 text-xs text-slate-500">Operations console</p>
          {user ? (
            <div className="mt-4 rounded-lg border border-slate-800 bg-slate-900/60 p-3">
              <p className="truncate text-sm font-medium text-white">
                {user.name}
              </p>
              <p className="truncate text-[10px] uppercase text-slate-500">
                {user.role}
              </p>
              <button
                type="button"
                className="mt-2 w-full rounded-md border border-slate-700 py-1.5 text-xs text-slate-400 transition hover:border-slate-600 hover:text-white"
                onClick={() => {
                  logout();
                  navigate("/login");
                }}
              >
                Sign out
              </button>
            </div>
          ) : null}
        </div>
        <nav className="flex flex-1 flex-col gap-0.5 overflow-y-auto p-3">
          {navItems.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition",
                  isActive
                    ? "bg-teal-500/15 text-teal-300 ring-1 ring-teal-500/30"
                    : "text-slate-400 hover:bg-slate-800/60 hover:text-slate-200",
                )
              }
            >
              <Icon className="size-4 shrink-0 opacity-80" strokeWidth={1.75} />
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="border-t border-slate-800 p-4 text-[11px] leading-relaxed text-slate-600">
          API proxy:{" "}
          <code className="rounded bg-slate-900 px-1 py-0.5 text-slate-400">
            localhost:8000
          </code>
        </div>
      </aside>
      <main className="min-w-0 flex-1 overflow-auto bg-slate-950">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-slate-800 bg-slate-950/80 px-6 backdrop-blur-md lg:px-10">
          <GlobalSearch />
          <div className="flex items-center gap-4">
            {/* Future topbar actions like notifications can go here */}
          </div>
        </header>
        <div className="mx-auto max-w-6xl px-6 py-8 lg:px-10">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
