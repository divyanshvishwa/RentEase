"use client";

import { useSearchParams, useRouter } from "next/navigation";
import { useProducts, useCategories } from "@/hooks/useApi";
import { ProductCard } from "@/components/ProductCard";

export default function ProductsBrowser() {
  const params = useSearchParams();
  const router = useRouter();

  const categorySlug = params.get("categorySlug") ?? undefined;
  const search = params.get("search") ?? undefined;
  const sort =
    (params.get("sort") as "newest" | "priceAsc" | "priceDesc" | null) ??
    "newest";

  const { data: categories } = useCategories();
  const { data, isLoading, isError } = useProducts({
    categorySlug,
    search,
    sort,
    pageSize: 24,
  });

  const setParam = (key: string, value?: string) => {
    const next = new URLSearchParams(params.toString());
    if (value) next.set(key, value);
    else next.delete(key);
    router.push(`/products?${next.toString()}`);
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-3xl font-bold text-gray-900">Browse rentals</h1>

      {/* Filters */}
      <div className="mt-6 flex flex-wrap items-center gap-3">
        <input
          className="input max-w-xs"
          placeholder="Search products..."
          defaultValue={search ?? ""}
          onKeyDown={(e) => {
            if (e.key === "Enter") setParam("search", (e.target as HTMLInputElement).value);
          }}
        />
        <select
          className="input max-w-[12rem]"
          value={categorySlug ?? ""}
          onChange={(e) => setParam("categorySlug", e.target.value || undefined)}
        >
          <option value="">All categories</option>
          {categories?.map((c) => (
            <option key={c.id} value={c.slug}>
              {c.name}
            </option>
          ))}
        </select>
        <select
          className="input max-w-[12rem]"
          value={sort}
          onChange={(e) => setParam("sort", e.target.value)}
        >
          <option value="newest">Newest</option>
          <option value="priceAsc">Price: Low → High</option>
          <option value="priceDesc">Price: High → Low</option>
        </select>
      </div>

      {/* Grid */}
      <div className="mt-8">
        {isLoading && <p className="text-gray-500">Loading products...</p>}
        {isError && <p className="text-red-600">Failed to load products.</p>}
        {data && data.data.length === 0 && (
          <p className="text-gray-500">No products match your filters.</p>
        )}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {data?.data.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </div>
    </div>
  );
}
