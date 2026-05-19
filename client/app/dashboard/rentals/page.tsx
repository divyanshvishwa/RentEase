"use client";

import { useRentals } from "@/hooks/useApi";
import { formatDate } from "@/lib/format";

export default function RentalsPage() {
  const { data, isLoading } = useRentals();
  return (
    <div>
      <h1 className="text-2xl font-bold">My rentals</h1>
      {isLoading && <p className="mt-4 text-gray-500">Loading...</p>}
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {data?.map((r) => (
          <div key={r.id} className="card p-4">
            <p className="font-semibold">{r.product?.name ?? r.productId}</p>
            <p className="text-sm text-gray-500">
              {formatDate(r.startDate)} → {formatDate(r.endDate)}
            </p>
            <p className="mt-2 text-xs font-semibold uppercase text-brand-700">
              {r.status}
            </p>
          </div>
        ))}
        {data && data.length === 0 && (
          <p className="text-gray-500">No active rentals.</p>
        )}
      </div>
    </div>
  );
}
