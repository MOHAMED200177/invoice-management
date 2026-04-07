import { BrowserRouter, Navigate, Route, Routes } from "react-router-dom";
import { AppShell } from "./components/layout/AppShell";
import { ProtectedRoute } from "./auth/ProtectedRoute";
import { LoginPage } from "./pages/auth/LoginPage";
import { SetupPage } from "./pages/auth/SetupPage";
import { Dashboard } from "./pages/Dashboard";
import { CustomersPage } from "./pages/customers/CustomersPage";
import { CustomerDetailPage } from "./pages/customers/CustomerDetailPage";
import { InvoicesPage } from "./pages/invoices/InvoicesPage";
import { CreateInvoicePage } from "./pages/invoices/CreateInvoicePage";
import { InvoiceDetailPage } from "./pages/invoices/InvoiceDetailPage";
import { ProductsPage } from "./pages/products/ProductsPage";
import { StockPage } from "./pages/stock/StockPage";
import { CategoriesPage } from "./pages/categories/CategoriesPage";
import { SuppliersPage } from "./pages/suppliers/SuppliersPage";
import { SupplierDetailPage } from "./pages/suppliers/SupplierDetailPage";
import { PaymentsPage } from "./pages/payments/PaymentsPage";
import { ReturnsPage } from "./pages/returns/ReturnsPage";
import { SalesReportPage } from "./pages/reports/SalesReportPage";
import { InventoryReportPage } from "./pages/reports/InventoryReportPage";
import { FinancialReportPage } from "./pages/reports/FinancialReportPage";
import { TopProductsReportPage } from "./pages/reports/TopProductsReportPage";
import { SalesByCategoryReportPage } from "./pages/reports/SalesByCategoryReportPage";
import { CustomerAnalysisReportPage } from "./pages/reports/CustomerAnalysisReportPage";

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/setup" element={<SetupPage />} />
        <Route element={<ProtectedRoute />}>
          <Route element={<AppShell />}>
            <Route index element={<Dashboard />} />
            <Route path="customers" element={<CustomersPage />} />
            <Route path="customers/:id" element={<CustomerDetailPage />} />
            <Route path="invoices" element={<InvoicesPage />} />
            <Route path="invoices/new" element={<CreateInvoicePage />} />
            <Route path="invoices/:id" element={<InvoiceDetailPage />} />
            <Route path="products" element={<ProductsPage />} />
            <Route path="stock" element={<StockPage />} />
            <Route path="categories" element={<CategoriesPage />} />
            <Route path="suppliers" element={<SuppliersPage />} />
            <Route path="suppliers/:id" element={<SupplierDetailPage />} />
            <Route path="payments" element={<PaymentsPage />} />
            <Route path="returns" element={<ReturnsPage />} />
            <Route path="reports/sales" element={<SalesReportPage />} />
            <Route path="reports/inventory" element={<InventoryReportPage />} />
            <Route path="reports/financial" element={<FinancialReportPage />} />
            <Route
              path="reports/top-products"
              element={<TopProductsReportPage />}
            />
            <Route
              path="reports/sales-by-category"
              element={<SalesByCategoryReportPage />}
            />
            <Route
              path="reports/customers"
              element={<CustomerAnalysisReportPage />}
            />
            <Route
              path="reports"
              element={<Navigate to="/reports/sales" replace />}
            />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
