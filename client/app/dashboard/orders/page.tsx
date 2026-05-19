"use client";

import Link from "next/link";
import { useMyOrders } from "@/hooks/useApi";
import { formatDate, formatINR } from "@/lib/format";

export default function OrdersPage() {
  const { data, isLoading } = useMyOrders();

  return (
    <div>
      <h1 className="text-2xl font-bold">Orders</h1>
      {isLoading && <p className="mt-4 text-gray-500">Loading...</p>}
      <div className="mt-4 space-y-3">
        {data?.map((o) => (
          <Link
            key={o.id}
            href={`/dashboard/orders/${o.id}`}
            className="card flex items-center justify-between p-4 hover:shadow-md"
          >
            <div>
              <p className="font-semibold">Order #{o.id.slice(-8).toUpperCase()}</p>
              <p className="text-sm text-gray-500">
                Placed {formatDate(o.createdAt)} · {o.items.length} item(s)
              </p>
            </div>
            <div className="text-right">
              <p className="font-semibold">{formatINR(o.total)}</p>
              <p className="text-xs text-gray-500">{o.status}</p>
            </div>
          </Link>
        ))}
        {data && data.length === 0 && (
          <p className="text-gray-500">You have no orders yet.</p>
        )}
      </div>
    </div>
  );
}
