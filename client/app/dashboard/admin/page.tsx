"use client";

import { RequireAuth } from "@/components/RequireAuth";
import { useAdminAnalytics } from "@/hooks/useApi";
import { formatINR } from "@/lib/format";

function AdminHome() {
  const { data, isLoading } = useAdminAnalytics();
  if (isLoading || !data) return <p className="text-gray-500">Loading analytics...</p>;

  const cards = [
    { label: "Customers", value: data.users },
    { label: "Vendors", value: data.vendors },
    { label: "Products", value: data.products },
    { label: "Active rentals", value: data.activeRentals },
    { label: "Lifetime revenue", value: formatINR(data.totalRevenue) },
  ];

  return (
    <div>
      <h1 className="text-2xl font-bold">Platform analytics</h1>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {cards.map((c) => (
          <div key={c.label} className="card p-5">
            <p className="text-sm text-gray-500">{c.label}</p>
            <p className="mt-1 text-2xl font-bold">{c.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <RequireAuth roles={["ADMIN"]}>
      <AdminHome />
    </RequireAuth>
  );
}
