import { create } from "zustand";
import { persist } from "zustand/middleware";

export interface CartItem {
  productId: string;
  productName: string;
  productImage?: string;
  rentalPlanId: string;
  tenureMonths: number;
  unitPrice: number; // minor units (paise)
  deposit: number;
  quantity: number;
}

interface CartState {
  items: CartItem[];
  add: (item: CartItem) => void;
  remove: (productId: string, rentalPlanId: string) => void;
  updateQuantity: (productId: string, rentalPlanId: string, qty: number) => void;
  clear: () => void;
  subtotal: () => number;
  depositTotal: () => number;
  total: () => number;
  count: () => number;
}

export const useCartStore = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      add: (item) =>
        set((s) => {
          const idx = s.items.findIndex(
            (i) => i.productId === item.productId && i.rentalPlanId === item.rentalPlanId
          );
          if (idx >= 0) {
            const next = [...s.items];
            next[idx] = { ...next[idx], quantity: next[idx].quantity + item.quantity };
            return { items: next };
          }
          return { items: [...s.items, item] };
        }),
      remove: (productId, rentalPlanId) =>
        set((s) => ({
          items: s.items.filter(
            (i) => !(i.productId === productId && i.rentalPlanId === rentalPlanId)
          ),
        })),
      updateQuantity: (productId, rentalPlanId, qty) =>
        set((s) => ({
          items: s.items.map((i) =>
            i.productId === productId && i.rentalPlanId === rentalPlanId
              ? { ...i, quantity: Math.max(1, qty) }
              : i
          ),
        })),
      clear: () => set({ items: [] }),
      subtotal: () =>
        get().items.reduce((sum, i) => sum + i.unitPrice * i.quantity, 0),
      depositTotal: () =>
        get().items.reduce((sum, i) => sum + i.deposit * i.quantity, 0),
      total: () => get().subtotal() + get().depositTotal(),
      count: () => get().items.reduce((sum, i) => sum + i.quantity, 0),
    }),
    { name: "rentease-cart" }
  )
);
