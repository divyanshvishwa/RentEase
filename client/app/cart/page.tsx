"use client";

import Link from "next/link";
import Image from "next/image";
import { useCartStore } from "@/store/cart.store";
import { formatINR } from "@/lib/format";

export default function CartPage() {
  const { items, updateQuantity, remove, subtotal, depositTotal, total } =
    useCartStore();

  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="text-2xl font-bold">Your cart is empty</h1>
        <p className="mt-2 text-gray-600">Browse our catalog to start renting.</p>
        <Link href="/products" className="btn-primary mt-6 inline-flex px-6 py-3">
          Browse products
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto grid max-w-6xl gap-8 px-4 py-10 sm:px-6 lg:grid-cols-3 lg:px-8">
      <div className="lg:col-span-2">
        <h1 className="text-2xl font-bold">Shopping cart</h1>
        <ul className="mt-6 divide-y divide-gray-200 rounded-2xl border border-gray-200 bg-white">
          {items.map((item) => (
            <li
              key={`${item.productId}:${item.rentalPlanId}`}
              className="flex gap-4 p-4"
            >
              <div className="relative h-24 w-24 flex-shrink-0 overflow-hidden rounded-lg bg-gray-100">
                {item.productImage && (
                  <Image
                    src={item.productImage}
                    alt={item.productName}
                    fill
                    sizes="96px"
                    className="object-cover"
                  />
                )}
              </div>
              <div className="flex flex-1 flex-col justify-between">
                <div className="flex justify-between">
                  <div>
                    <p className="font-semibold text-gray-900">{item.productName}</p>
                    <p className="text-sm text-gray-500">
                      {item.tenureMonths}-month rental
                    </p>
                  </div>
                  <p className="font-semibold">{formatINR(item.unitPrice * item.quantity)}</p>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <label className="text-gray-600">Qty</label>
                    <input
                      type="number"
                      min={1}
                      max={20}
                      value={item.quantity}
                      onChange={(e) =>
                        updateQuantity(
                          item.productId,
                          item.rentalPlanId,
                          Number(e.target.value)
                        )
                      }
                      className="input h-9 w-20 py-1"
                    />
                  </div>
                  <button
                    onClick={() => remove(item.productId, item.rentalPlanId)}
                    className="text-red-600 hover:underline"
                  >
                    Remove
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <aside className="card h-fit p-6">
        <h2 className="text-lg font-semibold">Order summary</h2>
        <dl className="mt-4 space-y-2 text-sm">
          <div className="flex justify-between">
            <dt>Rental subtotal</dt>
            <dd>{formatINR(subtotal())}</dd>
          </div>
          <div className="flex justify-between">
            <dt>Refundable deposit</dt>
            <dd>{formatINR(depositTotal())}</dd>
          </div>
          <div className="flex justify-between border-t border-gray-200 pt-3 text-base font-semibold">
            <dt>Total payable</dt>
            <dd>{formatINR(total())}</dd>
          </div>
        </dl>
        <Link href="/checkout" className="btn-primary mt-6 w-full">
          Proceed to checkout
        </Link>
      </aside>
    </div>
  );
}
