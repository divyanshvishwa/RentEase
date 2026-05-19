"use client";

import { useParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import { orderService } from "@/services";
import { formatDate, formatINR } from "@/lib/format";

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data: order, isLoading } = useQuery({
    queryKey: ["order", id],
    queryFn: () => orderService.get(id),
    enabled: !!id,
  });

  if (isLoading || !order) return <p className="text-gray-500">Loading...</p>;

  return (
    <div>
      <h1 className="text-2xl font-bold">Order #{order.id.slice(-8).toUpperCase()}</h1>
      <p className="mt-1 text-sm text-gray-500">
        Placed {formatDate(order.createdAt)} · Status: {order.status} · Delivery: {formatDate(order.deliveryDate)}
      </p>

      <div className="mt-6 card">
        <ul className="divide-y divide-gray-100">
          {order.items.map((it) => (
            <li key={it.id} className="flex justify-between p-4">
              <div>
                <p className="font-medium">{it.product?.name ?? it.productId}</p>
                <p className="text-sm text-gray-500">
                  {it.rentalPlan?.tenureMonths} months · qty {it.quantity}
                </p>
              </div>
              <p className="font-semibold">{formatINR(it.unitPrice * it.quantity)}</p>
            </li>
          ))}
        </ul>
        <div className="border-t border-gray-200 p-4 text-sm">
          <div className="flex justify-between">
            <span>Subtotal</span>
            <span>{formatINR(order.subtotal)}</span>
          </div>
          <div className="flex justify-between">
            <span>Deposit</span>
            <span>{formatINR(order.depositTotal)}</span>
          </div>
          <div className="mt-2 flex justify-between text-base font-semibold">
            <span>Total</span>
            <span>{formatINR(order.total)}</span>
          </div>
        </div>
      </div>

      {order.shippingAddress && (
        <div className="mt-6 card p-4 text-sm">
          <p className="font-semibold">Shipping to</p>
          <p className="text-gray-700">
            {order.shippingAddress.line1}
            {order.shippingAddress.line2 ? `, ${order.shippingAddress.line2}` : ""}, {order.shippingAddress.city},{" "}
            {order.shippingAddress.state} {order.shippingAddress.postalCode}, {order.shippingAddress.country}
          </p>
        </div>
      )}
    </div>
  );
}
