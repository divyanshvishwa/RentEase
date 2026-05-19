"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import {
  authService,
  productService,
  categoryService,
  orderService,
  rentalService,
  maintenanceService,
  addressService,
  adminService,
  type ProductListQuery,
} from "@/services";
import { useAuthStore } from "@/store/auth.store";

export const useCurrentUser = () => {
  const token = useAuthStore((s) => s.accessToken);
  return useQuery({
    queryKey: ["me"],
    queryFn: authService.me,
    enabled: !!token,
    staleTime: 60_000,
  });
};

export const useProducts = (query: ProductListQuery = {}) =>
  useQuery({
    queryKey: ["products", query],
    queryFn: () => productService.list(query),
    staleTime: 30_000,
  });

export const useProduct = (idOrSlug: string | undefined) =>
  useQuery({
    queryKey: ["product", idOrSlug],
    queryFn: () => productService.get(idOrSlug as string),
    enabled: !!idOrSlug,
  });

export const useCategories = () =>
  useQuery({
    queryKey: ["categories"],
    queryFn: categoryService.list,
    staleTime: 5 * 60_000,
  });

export const useAddresses = () => {
  const token = useAuthStore((s) => s.accessToken);
  return useQuery({
    queryKey: ["addresses"],
    queryFn: addressService.list,
    enabled: !!token,
  });
};

export const useCreateAddress = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: addressService.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["addresses"] }),
  });
};

export const useMyOrders = () => {
  const token = useAuthStore((s) => s.accessToken);
  return useQuery({
    queryKey: ["orders"],
    queryFn: orderService.myOrders,
    enabled: !!token,
  });
};

export const useCreateOrder = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: orderService.create,
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["orders"] });
      qc.invalidateQueries({ queryKey: ["rentals"] });
    },
  });
};

export const useRentals = () => {
  const token = useAuthStore((s) => s.accessToken);
  return useQuery({
    queryKey: ["rentals"],
    queryFn: rentalService.list,
    enabled: !!token,
  });
};

export const useMaintenanceRequests = () => {
  const token = useAuthStore((s) => s.accessToken);
  return useQuery({
    queryKey: ["maintenance-requests"],
    queryFn: maintenanceService.list,
    enabled: !!token,
  });
};

export const useCreateMaintenanceRequest = () => {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: maintenanceService.create,
    onSuccess: () => qc.invalidateQueries({ queryKey: ["maintenance-requests"] }),
  });
};

export const useAdminAnalytics = () =>
  useQuery({ queryKey: ["admin", "analytics"], queryFn: adminService.analytics });

export const useAdminUsers = () =>
  useQuery({ queryKey: ["admin", "users"], queryFn: adminService.users });
