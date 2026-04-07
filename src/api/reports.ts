import { api } from "./client";

// ─── Shared Types ─────────────────────────────────────────
export interface SalesSummary {
  totalOrders: number;
  totalRevenue: number;
  totalSubtotal: number;
  totalTax: number;
  totalDiscount: number;
  totalPaid: number;
  totalOutstanding: number;
  avgOrderValue: number;
  totalCost: number;
  grossProfit: number;
  profitMargin: number;
}
export interface StatusBreakdown {
  _id: string;
  count: number;
  amount: number;
}
export interface PeriodDataPoint {
  _id: Record<string, number>;
  revenue: number;
  orders: number;
  paid: number;
}
export interface SalesSummaryRes {
  summary: SalesSummary;
  statusBreakdown: StatusBreakdown[];
  periodData: PeriodDataPoint[];
}
export interface TrendPoint {
  _id: Record<string, number>;
  revenue: number;
  orders: number;
  paid: number;
  outstanding: number;
}
export interface TopProduct {
  productId: string;
  name: string;
  productCode: string;
  category: string;
  costPrice: number;
  sellingPrice: number;
  totalQuantity: number;
  totalRevenue: number;
  avgPrice: number;
  orderCount: number;
  profit: number;
}
export interface CustomerSalesItem {
  customerId: string;
  name: string;
  email: string;
  phone: string;
  totalPurchases: number;
  invoiceCount: number;
  totalPaid: number;
  totalDue: number;
  avgOrderValue: number;
  lastPurchase: string;
}
export interface CustomerAnalysisItem {
  customerId: string;
  customerName: string;
  email: string;
  phone: string;
  invoiceCount: number;
  totalPurchases: number;
  totalPaid: number;
  totalDue: number;
  netPurchases: number;
  customerValue: number;
  averageOrderValue: number;
  lastPurchaseDate: string;
  score?: number;
  badge?: "VIP" | "Premium" | "Regular" | "New";
}
export interface CustomerAnalysisSummary {
  totalCustomers: number;
  totalRevenue: string | number;
  averageCustomerValue: string | number;
}
export interface CustomerAnalysisRes {
  customers: CustomerAnalysisItem[];
  summary: CustomerAnalysisSummary;
}
export interface ProfitItem {
  invoiceId: string;
  invoiceNumber: string;
  issueDate: string;
  revenue: number;
  cost: number;
  profit: number;
  margin: number;
  status: string;
}
export interface StockItem {
  stockId: string;
  productId: string;
  productName: string;
  productCode: string;
  category: string;
  quantity: number;
  reorderLevel: number;
  costPrice: number;
  sellingPrice: number;
  stockValue: number;
  isLowStock: boolean;
  expiryDate: string | null;
  lastStockUpdate: string;
}
export interface StockSummary {
  totalProducts: number;
  totalStockValue: number;
  lowStockCount: number;
  outOfStockCount: number;
  avgQuantity: number;
}
export interface MovementPoint {
  period: string;
  in: number;
  out: number;
  inValue: number;
  outValue: number;
}
export interface DeadStockItem {
  productId: string;
  productName: string;
  productCode: string;
  quantity: number;
  stockValue: number;
  lastStockUpdate: string;
}
export interface StatementEntry {
  date: string;
  type: string;
  reference: string;
  referenceId: string;
  description: string;
  debit: number;
  credit: number;
  balance: number;
  status: string;
}
export interface CustomerStatementRes {
  customer: {
    id: string;
    name: string;
    email: string;
    phone: string;
    address: string | null;
  };
  summary: {
    totalDebit: number;
    totalCredit: number;
    balance: number;
    totalInvoices: number;
    totalPayments: number;
    totalReturns: number;
  };
  entries: StatementEntry[];
}
export interface SupplierStatementRes {
  supplier: {
    id: string;
    name: string;
    email: string;
    phone: string;
    contactPerson: string | null;
  };
  summary: {
    totalDebit: number;
    totalCredit: number;
    balance: number;
    totalPOs: number;
    totalPayments: number;
  };
  entries: StatementEntry[];
}
export interface DebtItem {
  customerId: string;
  name: string;
  email: string;
  phone: string;
  totalPurchases: number;
  totalPaid: number;
  totalDue: number;
  invoiceCount: number;
  overdueCount: number;
}
export interface FinSummary {
  totalInvoices: number;
  totalRevenue: number;
  totalWithTax: number;
  totalPayments: number;
  totalOutstanding: number;
  totalDiscounts: number;
  totalTax: number;
  averageInvoiceValue: number;
  totalReturns: number;
  totalRefundAmount: number;
  totalReturnedItems: number;
  netSales: number;
  profitMargin: string;
}
export interface MonthlyFinancialBreakdown {
  _id: {
    year: number;
    month: number;
  };
  revenue: number;
  invoiceCount: number;
  discounts: number;
  tax: number;
  payments: number;
  outstanding: number;
}
export interface MonthlyReturnItem {
  _id: {
    year: number;
    month: number;
  };
  returnCount: number;
  returnedItems: number;
  refundAmount: number;
}
export interface FinancialRes {
  summary: FinSummary;
  monthlyBreakdown: MonthlyFinancialBreakdown[];
  monthlyReturns: MonthlyReturnItem[];
}
export interface SupplierOutItem {
  supplierId: string;
  name: string;
  phone: string;
  totalOrdered: number;
  totalPaid: number;
  totalDue: number;
  poCount: number;
}
export interface TopProductsSummary {
  totalProducts: number;
  totalRevenue: string | number;
  totalQuantity: number;
}
export interface TopProductsItem {
  productId: string;
  productName: string;
  productCode: string;
  category: string;
  totalQuantitySold: number;
  orderCount: number;
  totalRevenue: number;
  averagePrice: number;
  returnedQuantity: number;
  refundAmount: number;
  returnRate: number;
  netRevenue: number;
  netQuantitySold: number;
}
export interface TopProductsRes {
  products: TopProductsItem[];
  summary: TopProductsSummary;
}
export interface CategorySalesItem {
  categoryId: string;
  categoryName: string;
  totalRevenue: number;
  totalQuantity: number;
  orderCount: number;
  uniqueProducts: number;
  averageOrderValue: number;
  percentage: string;
}
export interface CategorySalesSummary {
  totalCategories: number;
  totalRevenue: string | number;
}
export interface CategorySalesRes {
  categories: CategorySalesItem[];
  summary: CategorySalesSummary;
}

// ─── Query helpers ────────────────────────────────────────
type QP = Record<string, string | number | boolean | undefined>;
function qs(p: QP): string {
  const s = Object.entries(p)
    .filter(([, v]) => v !== undefined && v !== "")
    .map(([k, v]) => `${k}=${encodeURIComponent(String(v))}`)
    .join("&");
  return s ? `?${s}` : "";
}

// ─── Sales ────────────────────────────────────────────────
export const fetchSalesSummary = async (p: QP = {}) => {
  const { data } = await api.get(`/reports/sales${qs(p)}`);
  return data.data as SalesSummaryRes;
};
export const fetchRevenueTrend = async (p: QP = {}) => {
  const { data } = await api.get(`/reports/sales/trend${qs(p)}`);
  return data.data as TrendPoint[];
};
export const fetchTopProducts = async (p: QP = {}) => {
  const { data } = await api.get(`/sales/top-products${qs(p)}`);
  return data.data as TopProduct[];
};
export const fetchSalesByCustomer = async (p: QP = {}) => {
  const { data } = await api.get(`/reports/sales/by-customer${qs(p)}`);
  return data.data as CustomerSalesItem[];
};
export const fetchProfitPerSale = async (p: QP = {}) => {
  const { data } = await api.get(`/reports/sales/profit${qs(p)}`);
  return { items: data.data as ProfitItem[], meta: data.meta };
};
export const fetchTopProductsReport = async (p: QP = {}) => {
  const { data } = await api.get(`/sales/top-products${qs(p)}`);
  return data.data as TopProductsRes;
};
export const fetchSalesByCategory = async (p: QP = {}) => {
  const { data } = await api.get(`/sales/sales-by-category${qs(p)}`);
  return data.data as CategorySalesRes;
};

// ─── Inventory ────────────────────────────────────────────
export const fetchStockLevels = async (p: QP = {}) => {
  const { data } = await api.get(`/reports/inventory${qs(p)}`);
  return {
    items: data.data as StockItem[],
    summary: data.summary as StockSummary,
    meta: data.meta,
  };
};
export const fetchStockMovement = async (p: QP = {}) => {
  const { data } = await api.get(`/reports/inventory/movement${qs(p)}`);
  return data.data as MovementPoint[];
};
export const fetchDeadStock = async (p: QP = {}) => {
  const { data } = await api.get(`/reports/inventory/dead-stock${qs(p)}`);
  return data.data as DeadStockItem[];
};
export const fetchMostUsed = async (p: QP = {}) => {
  const { data } = await api.get(`/reports/inventory/most-used${qs(p)}`);
  return data.data as TopProduct[];
};

// ─── Customers ────────────────────────────────────────────
export const fetchCustomerStatement = async (id: string, p: QP = {}) => {
  const { data } = await api.get(`/reports/customers/${id}/statement${qs(p)}`);
  return data.data as CustomerStatementRes;
};
export const fetchTopCustomers = async (p: QP = {}) => {
  const { data } = await api.get(`/reports/customers/top${qs(p)}`);
  return data.data as CustomerSalesItem[];
};
export const fetchCustomerDebt = async () => {
  const { data } = await api.get("/reports/customers/debt");
  return {
    items: data.data as DebtItem[],
    summary: data.summary as {
      totalCustomersWithDebt: number;
      totalDebt: number;
    },
  };
};
export const fetchCustomerAnalysis = async (p: QP = {}) => {
  const { data } = await api.post(`/sales/customer-analysis`, p);
  return data.data as CustomerAnalysisRes;
};

// ─── Suppliers ────────────────────────────────────────────
export const fetchSupplierStatement = async (id: string, p: QP = {}) => {
  const { data } = await api.get(`/reports/suppliers/${id}/statement${qs(p)}`);
  return data.data as SupplierStatementRes;
};
export const fetchSupplierOutstanding = async () => {
  const { data } = await api.get("/reports/suppliers/outstanding");
  return {
    items: data.data as SupplierOutItem[],
    summary: data.summary as {
      totalSuppliersWithBalance: number;
      totalOwed: number;
    },
  };
};

// ─── Financial ────────────────────────────────────────────
export const fetchFinancialSummary = async (p: QP = {}) => {
  const { data } = await api.get(`/sales/financial${qs(p)}`);
  return data.data as FinancialRes;
};
