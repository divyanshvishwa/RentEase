"use client";

import { useMyOrders, useRentals } from "@/hooks/useApi";
import { useAuthStore } from "@/store/auth.store";
import { formatDate, formatINR } from "@/lib/format";

export default function DashboardOverview() {
  const user = useAuthStore((s) => s.user);
  const { data: orders } = useMyOrders();
  const { data: rentals } = useRentals();

  return (
    <div>
      <h1 className="text-2xl font-bold">Hello, {user?.name?.split(" ")[0]}</h1>
      <p className="mt-1 text-gray-600">Here is a snapshot of your account.</p>

      <div className="mt-6 grid gap-4 sm:grid-cols-3">
        <div className="card p-5">
          <p className="text-sm text-gray-500">Active rentals</p>
          <p className="mt-1 text-2xl font-bold">
            {rentals?.filter((r) => r.status === "ACTIVE").length ?? 0}
          </p>
        </div>
        <div className="card p-5">
          <p className="text-sm text-gray-500">Total orders</p>
          <p className="mt-1 text-2xl font-bold">{orders?.length ?? 0}</p>
        </div>
        <div className="card p-5">
          <p className="text-sm text-gray-500">Lifetime spend</p>
          <p className="mt-1 text-2xl font-bold">
            {formatINR(orders?.reduce((s, o) => s + o.total, 0) ?? 0)}
          </p>
        </div>
      </div>

      <h2 className="mt-10 text-lg font-semibold">Recent rentals</h2>
      <div className="mt-3 overflow-hidden card">
        <table className="min-w-full text-sm">
          <thead className="bg-gray-50 text-left text-xs uppercase text-gray-500">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Tenure</th>
              <th className="px-4 py-3">Ends</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {rentals?.slice(0, 5).map((r) => (
              <tr key={r.id}>
                <td className="px-4 py-3 font-medium text-gray-900">
                  {r.product?.name ?? r.productId}
                </td>
                <td className="px-4 py-3">{r.rentalPlan?.tenureMonths} months</td>
                <td className="px-4 py-3">{formatDate(r.endDate)}</td>
                <td className="px-4 py-3">{r.status}</td>
              </tr>
            ))}
            {(!rentals || rentals.length === 0) && (
              <tr>
                <td className="px-4 py-6 text-center text-gray-500" colSpan={4}>
                  No rentals yet.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
