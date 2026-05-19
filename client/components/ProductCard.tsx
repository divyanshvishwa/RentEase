import Link from "next/link";
import Image from "next/image";
import type { Product } from "@/types";
import { formatINR } from "@/lib/format";

export function ProductCard({ product }: { product: Product }) {
  const cheapestPlan =
    product.rentalPlans?.length
      ? [...product.rentalPlans].sort((a, b) => a.price - b.price)[0]
      : undefined;

  const image = product.images?.[0] ?? "/placeholder.png";

  return (
    <Link
      href={`/products/${product.slug}`}
      className="card group overflow-hidden transition hover:shadow-md"
    >
      <div className="relative aspect-[4/3] w-full bg-gray-100">
        <Image
          src={image}
          alt={product.name}
          fill
          sizes="(max-width: 768px) 100vw, 33vw"
          className="object-cover transition group-hover:scale-105"
        />
      </div>
      <div className="p-4">
        <p className="text-xs uppercase tracking-wide text-gray-500">
          {product.category?.name}
        </p>
        <h3 className="mt-1 line-clamp-1 text-base font-semibold text-gray-900">
          {product.name}
        </h3>
        <p className="mt-2 text-sm text-gray-600">
          From{" "}
          <span className="font-bold text-brand-700">
            {cheapestPlan ? formatINR(cheapestPlan.price) : formatINR(product.basePrice)}
          </span>
          {cheapestPlan && (
            <span className="ml-1 text-xs text-gray-500">
              / {cheapestPlan.tenureMonths}m
            </span>
          )}
        </p>
      </div>
    </Link>
  );
}
