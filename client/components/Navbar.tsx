"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuthStore } from "@/store/auth.store";
import { useCartStore } from "@/store/cart.store";
import { authService } from "@/services";

export function Navbar() {
  const router = useRouter();
  const { user, refreshToken, clear } = useAuthStore();
  const cartCount = useCartStore((s) => s.count());

  const logout = async () => {
    try {
      if (refreshToken) await authService.logout(refreshToken);
    } finally {
      clear();
      router.push("/");
    }
  };

  const dashboardHref =
    user?.role === "ADMIN"
      ? "/dashboard/admin"
      : user?.role === "VENDOR"
      ? "/dashboard/vendor"
      : "/dashboard";

  return (
    <header className="sticky top-0 z-40 border-b border-gray-200 bg-white/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex items-center gap-2 text-lg font-bold text-brand-700">
          <span className="grid h-8 w-8 place-items-center rounded-xl bg-brand-600 text-white">R</span>
          RentEase
        </Link>

        <nav className="hidden gap-6 text-sm font-medium text-gray-700 md:flex">
          <Link href="/products" className="hover:text-brand-700">Browse</Link>
          <Link href="/products?categorySlug=sofas" className="hover:text-brand-700">Sofas</Link>
          <Link href="/products?categorySlug=refrigerators" className="hover:text-brand-700">Appliances</Link>
        </nav>

        <div className="flex items-center gap-3">
          <Link href="/cart" className="relative rounded-lg p-2 text-gray-700 hover:bg-gray-100">
            Cart
            {cartCount > 0 && (
              <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-brand-600 text-[10px] font-bold text-white">
                {cartCount}
              </span>
            )}
          </Link>

          {user ? (
            <div className="flex items-center gap-2">
              <Link href={dashboardHref} className="btn-outline">
                {user.name.split(" ")[0]}
              </Link>
              <button onClick={logout} className="btn-outline">Logout</button>
            </div>
          ) : (
            <>
              <Link href="/login" className="btn-outline">Log in</Link>
              <Link href="/register" className="btn-primary">Sign up</Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
