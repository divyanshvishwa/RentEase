export type Role = "USER" | "VENDOR" | "ADMIN";

export interface ApiSuccess<T> {
  success: true;
  data: T;
  meta?: {
    page?: number;
    pageSize?: number;
    total?: number;
    totalPages?: number;
  };
}

export interface ApiError {
  success: false;
  error: { code: string; message: string; details?: unknown };
}

export type ApiResponse<T> = ApiSuccess<T> | ApiError;

export interface User {
  id: string;
  email: string;
  name: string;
  phone?: string | null;
  role: Role;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
}

export interface RentalPlan {
  id: string;
  productId: string;
  tenureMonths: number;
  price: number;
  isActive: boolean;
}

export interface Product {
  id: string;
  vendorId: string;
  vendor?: { id: string; name: string };
  categoryId: string;
  category?: Category;
  name: string;
  slug: string;
  description: string;
  images: string[];
  basePrice: number;
  deposit: number;
  stock: number;
  status: "ACTIVE" | "INACTIVE" | "OUT_OF_STOCK";
  rentalPlans: RentalPlan[];
  createdAt: string;
  updatedAt: string;
}

export interface Address {
  id: string;
  line1: string;
  line2?: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  isDefault: boolean;
}

export type OrderStatus = "PENDING" | "CONFIRMED" | "CANCELLED" | "COMPLETED";
export type RentalStatus = "ACTIVE" | "RETURNED" | "OVERDUE" | "CANCELLED";

export interface OrderItem {
  id: string;
  productId: string;
  rentalPlanId: string;
  quantity: number;
  unitPrice: number;
  deposit: number;
  product?: Product;
  rentalPlan?: RentalPlan;
}

export interface Order {
  id: string;
  userId: string;
  status: OrderStatus;
  subtotal: number;
  depositTotal: number;
  total: number;
  deliveryDate: string;
  items: OrderItem[];
  shippingAddress?: Address;
  createdAt: string;
}

export interface Rental {
  id: string;
  orderId: string;
  userId: string;
  productId: string;
  rentalPlanId: string;
  startDate: string;
  endDate: string;
  status: RentalStatus;
  product?: Product;
  rentalPlan?: RentalPlan;
}

export interface MaintenanceRequest {
  id: string;
  rentalId: string;
  userId: string;
  description: string;
  status: "OPEN" | "IN_PROGRESS" | "RESOLVED" | "REJECTED";
  resolution?: string | null;
  createdAt: string;
}
