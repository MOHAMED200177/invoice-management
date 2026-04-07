export type MongoId = string

export interface Customer {
  _id: MongoId
  name: string
  email: string
  phone: string
  address?: string | null
  balance?: number
  outstandingBalance?: number
  createdAt?: string
  updatedAt?: string
}

export interface InvoiceItem {
  product: MongoId | { _id: MongoId; name?: string; productCode?: string }
  quantity: number
  unitPrice: number
  taxRate?: number
  lineTotal: number
}

export interface Invoice {
  _id: MongoId
  invoiceNumber: string
  formattedInvoiceNumber?: string
  customer: MongoId | Customer
  items: InvoiceItem[]
  subtotal: number
  taxAmount?: number
  discountAmount?: number
  totalAmount: number
  amountPaid: number
  balanceDue: number
  status: string
  issueDate?: string
  dueDate?: string
  paymentTerms?: string
  createdAt?: string
}

export interface Payment {
  _id: MongoId
  customer: MongoId | Customer
  customerName: string
  invoice?: MongoId | Invoice | null
  amount: number
  method?: string
  status?: string
  createdAt?: string
}

export interface Product {
  _id: MongoId
  name: string
  productCode: string
  sellingPrice: number
  costPrice: number
  unit: string
  category?: MongoId | Category
  supplier?: MongoId | Supplier
  reorderLevel?: number
  isActive?: boolean
}

export interface Category {
  _id: MongoId
  name: string
  description?: string | null
}

export interface Supplier {
  _id: MongoId
  name: string
  phone: string
  email?: string | null
  contactPerson?: string
  active?: boolean
}

export interface Stock {
  _id: MongoId
  product: MongoId | Product
  quantity: number
  batchNumber?: string | null
  expiryDate?: string | null
  lastStockUpdate?: string
}

export interface ReturnDoc {
  _id: MongoId
  invoice: MongoId | Invoice
  customer: MongoId | Customer
  product: MongoId | Product
  quantity: number
  refundAmount: number
  reason?: string | null
  status: string
  createdAt?: string
}
