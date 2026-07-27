export type UserRole = 'admin' | 'personal';

export interface AppUser {
  id: string;
  username: string;
  password: string;
  name: string;
  role: UserRole;
  createdAt: string;
}

export interface CategoryItem {
  id: string;
  name: string;
  subcategories: string[];
}

export interface Product {
  id: string;
  name: string;
  description: string;
  barcode: string;
  price: number;
  stock: number;
  minStock: number; // Threshold for low stock warning
  category: string;
  subcategory?: string;
  imageUrl?: string;
  createdAt: string;
  updatedAt: string;
}

export interface StockLog {
  id: string;
  productId: string;
  productName: string;
  type: 'ingreso' | 'venta' | 'ajuste';
  amount: number;
  previousStock: number;
  newStock: number;
  note?: string;
  timestamp: string;
}

export interface SaleItem {
  productId: string;
  name: string;
  barcode: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export interface SaleRecord {
  id: string;
  sellerId: string;
  sellerName: string;
  items: SaleItem[];
  total: number;
  paymentMethod: 'Efectivo' | 'Débito' | 'Crédito' | 'Transferencia' | 'MercadoPago' | 'En Cuenta';
  accountHolder?: string;
  timestamp: string; // ISO String
}

export type ViewMode = 'lookup' | 'inventory' | 'add' | 'logs' | 'categories' | 'users' | 'pos' | 'sales';
