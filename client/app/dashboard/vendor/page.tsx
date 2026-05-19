"use client";

import Link from "next/link";
import { RequireAuth } from "@/components/RequireAuth";
import { useAuthStore } from "@/store/auth.store";
import { useProducts } from "@/hooks/useApi";
import { formatINR } from "@/lib/format";

function VendorHome() {
  const user = useAuthStore((s) => s.user)!;
  const { data } = useProducts({ vendorId: user.id, pageSize: 5 });

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">Vendor dashboard</h1>
        <Link href="/dashboard/vendor/products" className="btn-primary">
          Manage products
        </Link>
      </div>

      <h2 className="mt-8 text-lg font-semibold">Latest products</h2>
      <div className="mt-3 space-y-2">
        {data?.data.map((p) => (
          <div key={p.id} className="card flex items-center justify-between p-4">
            <div>
              <p className="font-medium">{p.name}</p>
              <p className="text-sm text-gray-500">{p.category?.name} · stock {p.stock}</p>
            </div>
            <p className="font-semibold">{formatINR(p.basePrice)}</p>
          </div>
        ))}
        {data && data.data.length === 0 && (
          <p className="text-gray-500">No products listed yet.</p>
        )}
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <RequireAuth roles={["VENDOR", "ADMIN"]}>
      <VendorHome />
    </RequireAuth>
  );
}
