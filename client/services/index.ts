import { apiRequest, apiRequestWithMeta } from "./api";
import type { Category, Order, Product, Rental, User, Address, MaintenanceRequest } from "@/types";

// ─── Auth ────────────────────────────────────────────────
export const authService = {
  register: (payload: {
    email: string;
    password: string;
    name: string;
    phone?: string;
    role?: "USER" | "VENDOR";
  }) =>
    apiRequest<{ user: User; accessToken: string; refreshToken: string }>({
      method: "POST",
      url: "/auth/register",
      data: payload,
    }),

  login: (payload: { email: string; password: string }) =>
    apiRequest<{ user: User; accessToken: string; refreshToken: string }>({
      method: "POST",
      url: "/auth/login",
      data: payload,
    }),

  logout: (refreshToken: string) =>
    apiRequest<{ message: string }>({
      method: "POST",
      url: "/auth/logout",
      data: { refreshToken },
    }),

  me: () => apiRequest<User>({ method: "GET", url: "/auth/me" }),
};

// ─── Products ────────────────────────────────────────────
export interface ProductListQuery {
  page?: number;
  pageSize?: number;
  search?: string;
  categorySlug?: string;
  vendorId?: string;
  minPrice?: number;
  maxPrice?: number;
  sort?: "newest" | "priceAsc" | "priceDesc";
}

export const productService = {
  list: async (q: ProductListQuery = {}) =>
    apiRequestWithMeta<Product[]>({ method: "GET", url: "/products", params: q }),
  get: (idOrSlug: string) =>
    apiRequest<Product>({ method: "GET", url: `/products/${idOrSlug}` }),
  create: (payload: unknown) =>
    apiRequest<Product>({ method: "POST", url: "/products", data: payload }),
  update: (id: string, payload: unknown) =>
    apiRequest<Product>({ method: "PATCH", url: `/products/${id}`, data: payload }),
  remove: (id: string) =>
    apiRequest<void>({ method: "DELETE", url: `/products/${id}` }),
};

// ─── Categories ─────────────────────────────────────────
export const categoryService = {
  list: () => apiRequest<Category[]>({ method: "GET", url: "/categories" }),
};

// ─── Addresses ──────────────────────────────────────────
export const addressService = {
  list: () => apiRequest<Address[]>({ method: "GET", url: "/addresses" }),
  create: (payload: Omit<Address, "id">) =>
    apiRequest<Address>({ method: "POST", url: "/addresses", data: payload }),
  remove: (id: string) =>
    apiRequest<void>({ method: "DELETE", url: `/addresses/${id}` }),
};

// ─── Orders ─────────────────────────────────────────────
export const orderService = {
  myOrders: () => apiRequest<Order[]>({ method: "GET", url: "/orders" }),
  get: (id: string) => apiRequest<Order>({ method: "GET", url: `/orders/${id}` }),
  create: (payload: {
    shippingAddressId: string;
    deliveryDate: string;
    items: { productId: string; rentalPlanId: string; quantity: number }[];
  }) => apiRequest<Order>({ method: "POST", url: "/orders", data: payload }),
  cancel: (id: string) =>
    apiRequest<Order>({ method: "POST", url: `/orders/${id}/cancel` }),
};

// ─── Rentals ────────────────────────────────────────────
export const rentalService = {
  list: () => apiRequest<Rental[]>({ method: "GET", url: "/rentals" }),
  get: (id: string) => apiRequest<Rental>({ method: "GET", url: `/rentals/${id}` }),
};

// ─── Maintenance ────────────────────────────────────────
export const maintenanceService = {
  list: () =>
    apiRequest<MaintenanceRequest[]>({ method: "GET", url: "/maintenance-requests" }),
  create: (payload: { rentalId: string; description: string }) =>
    apiRequest<MaintenanceRequest>({
      method: "POST",
      url: "/maintenance-requests",
      data: payload,
    }),
  update: (id: string, payload: { status: string; resolution?: string }) =>
    apiRequest<MaintenanceRequest>({
      method: "PATCH",
      url: `/maintenance-requests/${id}`,
      data: payload,
    }),
};

// ─── Admin ──────────────────────────────────────────────
export const adminService = {
  users: () => apiRequest<User[]>({ method: "GET", url: "/admin/users" }),
  toggleUser: (id: string, isActive: boolean) =>
    apiRequest<{ id: string; isActive: boolean }>({
      method: "PATCH",
      url: `/admin/users/${id}/active`,
      data: { isActive },
    }),
  analytics: () =>
    apiRequest<{
      users: number;
      vendors: number;
      products: number;
      activeRentals: number;
      totalRevenue: number;
    }>({ method: "GET", url: "/admin/analytics" }),
};
