"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import toast from "react-hot-toast";
import { RequireAuth } from "@/components/RequireAuth";
import {
  useAddresses,
  useCreateAddress,
  useCreateOrder,
} from "@/hooks/useApi";
import { useCartStore } from "@/store/cart.store";
import { formatINR } from "@/lib/format";

const addressSchema = z.object({
  line1: z.string().min(3),
  line2: z.string().optional(),
  city: z.string().min(2),
  state: z.string().min(2),
  postalCode: z.string().min(3),
  country: z.string().length(2).default("IN"),
});
type AddressForm = z.infer<typeof addressSchema>;

function CheckoutInner() {
  const router = useRouter();
  const { items, subtotal, depositTotal, total, clear } = useCartStore();
  const { data: addresses } = useAddresses();
  const createAddress = useCreateAddress();
  const createOrder = useCreateOrder();

  const [selectedAddressId, setSelectedAddressId] = useState<string>("");
  const [deliveryDate, setDeliveryDate] = useState<string>(() => {
    const d = new Date();
    d.setDate(d.getDate() + 3);
    return d.toISOString().slice(0, 10);
  });

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<AddressForm>({
    resolver: zodResolver(addressSchema),
    defaultValues: { country: "IN" },
  });

  const onAddAddress = async (values: AddressForm) => {
    try {
      const addr = await createAddress.mutateAsync({
        ...values,
        isDefault: !addresses?.length,
      });
      setSelectedAddressId(addr.id);
      reset();
      toast.success("Address saved");
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const placeOrder = async () => {
    const addressId = selectedAddressId || addresses?.[0]?.id;
    if (!addressId) return toast.error("Add a shipping address");
    if (items.length === 0) return toast.error("Cart is empty");

    try {
      const order = await createOrder.mutateAsync({
        shippingAddressId: addressId,
        deliveryDate: new Date(deliveryDate).toISOString(),
        items: items.map((i) => ({
          productId: i.productId,
          rentalPlanId: i.rentalPlanId,
          quantity: i.quantity,
        })),
      });
      clear();
      toast.success("Order placed!");
      router.push(`/dashboard/orders/${order.id}`);
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-3 lg:px-8">
      <div className="space-y-6 lg:col-span-2">
        <section className="card p-6">
          <h2 className="text-lg font-semibold">Shipping address</h2>

          {addresses && addresses.length > 0 ? (
            <ul className="mt-4 space-y-2">
              {addresses.map((a) => (
                <li key={a.id}>
                  <label className="flex cursor-pointer items-start gap-3 rounded-lg border border-gray-200 p-3 hover:border-brand-500">
                    <input
                      type="radio"
                      name="address"
                      value={a.id}
                      checked={(selectedAddressId || addresses[0].id) === a.id}
                      onChange={() => setSelectedAddressId(a.id)}
                      className="mt-1"
                    />
                    <span className="text-sm text-gray-700">
                      {a.line1}
                      {a.line2 ? `, ${a.line2}` : ""}, {a.city}, {a.state} {a.postalCode}, {a.country}
                    </span>
                  </label>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-2 text-sm text-gray-600">No saved addresses. Add one below.</p>
          )}

          <form
            onSubmit={handleSubmit(onAddAddress)}
            className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2"
          >
            <div className="sm:col-span-2">
              <label className="label">Address line 1</label>
              <input className="input" {...register("line1")} />
              {errors.line1 && <p className="mt-1 text-xs text-red-600">{errors.line1.message}</p>}
            </div>
            <div className="sm:col-span-2">
              <label className="label">Address line 2 (optional)</label>
              <input className="input" {...register("line2")} />
            </div>
            <div>
              <label className="label">City</label>
              <input className="input" {...register("city")} />
            </div>
            <div>
              <label className="label">State</label>
              <input className="input" {...register("state")} />
            </div>
            <div>
              <label className="label">Postal code</label>
              <input className="input" {...register("postalCode")} />
            </div>
            <div>
              <label className="label">Country</label>
              <input className="input" maxLength={2} {...register("country")} />
            </div>
            <div className="sm:col-span-2">
              <button type="submit" disabled={isSubmitting} className="btn-outline">
                Save address
              </button>
            </div>
          </form>
        </section>

        <section className="card p-6">
          <h2 className="text-lg font-semibold">Delivery date</h2>
          <input
            type="date"
            className="input mt-3 max-w-xs"
            value={deliveryDate}
            min={new Date(Date.now() + 86400000).toISOString().slice(0, 10)}
            onChange={(e) => setDeliveryDate(e.target.value)}
          />
        </section>
      </div>

      <aside className="card h-fit p-6">
        <h2 className="text-lg font-semibold">Summary</h2>
        <ul className="mt-4 space-y-2 text-sm">
          {items.map((i) => (
            <li key={`${i.productId}:${i.rentalPlanId}`} className="flex justify-between">
              <span className="truncate pr-2">
                {i.productName} ({i.tenureMonths}m × {i.quantity})
              </span>
              <span>{formatINR(i.unitPrice * i.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-2 border-t border-gray-200 pt-4 text-sm">
          <div className="flex justify-between">
            <dt>Subtotal</dt>
            <dd>{formatINR(subtotal())}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Deposit</dt>
            <dd>{formatINR(depositTotal())}</dd>
          </div>
          <div className="flex justify-between text-base font-semibold">
            <dt>Total</dt>
            <dd>{formatINR(total())}</dd>
          </div>
        </dl>
        <button
          onClick={placeOrder}
          disabled={createOrder.isPending}
          className="btn-primary mt-6 w-full"
        >
          {createOrder.isPending ? "Placing order..." : "Place order"}
        </button>
      </aside>
    </div>
  );
}

export default function CheckoutPage() {
  return (
    <RequireAuth>
      <CheckoutInner />
    </RequireAuth>
  );
}
