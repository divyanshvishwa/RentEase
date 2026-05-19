"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { PropsWithChildren } from "react";
import { RequireAuth } from "@/components/RequireAuth";
import { useAuthStore } from "@/store/auth.store";

export default function DashboardLayout({ children }: PropsWithChildren) {
  const pathname = usePathname();
  const user = useAuthStore((s) => s.user);

  const baseNav = [
    { href: "/dashboard", label: "Overview" },
    { href: "/dashboard/orders", label: "Orders" },
    { href: "/dashboard/rentals", label: "Rentals" },
    { href: "/dashboard/maintenance", label: "Maintenance" },
  ];

  const vendorNav = [
    { href: "/dashboard/vendor", label: "Vendor home" },
    { href: "/dashboard/vendor/products", label: "My products" },
  ];

  const adminNav = [
    { href: "/dashboard/admin", label: "Admin home" },
    { href: "/dashboard/admin/users", label: "Users" },
  ];

  const nav = [
    ...baseNav,
    ...(user?.role === "VENDOR" ? vendorNav : []),
    ...(user?.role === "ADMIN" ? adminNav : []),
  ];

  return (
    <RequireAuth>
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-[220px,1fr] lg:px-8">
        <aside className="card h-fit p-4">
          <p className="px-2 text-xs font-semibold uppercase tracking-wide text-gray-500">
            {user?.role}
          </p>
          <nav className="mt-2 flex flex-col gap-1 text-sm">
            {nav.map((n) => {
              const active = pathname === n.href;
              return (
                <Link
                  key={n.href}
                  href={n.href}
                  className={`rounded-lg px-3 py-2 ${
                    active
                      ? "bg-brand-50 font-semibold text-brand-700"
                      : "text-gray-700 hover:bg-gray-100"
                  }`}
                >
                  {n.label}
                </Link>
              );
            })}
          </nav>
        </aside>
        <section>{children}</section>
      </div>
    </RequireAuth>
  );
}
