"use client";

import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { useState } from "react";
import toast from "react-hot-toast";
import { useProduct } from "@/hooks/useApi";
import { useCartStore } from "@/store/cart.store";
import { formatINR } from "@/lib/format";

export default function ProductDetailPage() {
  const params = useParams<{ slug: string }>();
  const router = useRouter();
  const { data: product, isLoading } = useProduct(params.slug);
  const addToCart = useCartStore((s) => s.add);

  const [planId, setPlanId] = useState<string | undefined>();

  if (isLoading || !product) {
    return <p className="p-10 text-gray-500">Loading product...</p>;
  }

  const selectedPlan =
    product.rentalPlans.find((p) => p.id === planId) ?? product.rentalPlans[0];

  const handleAddToCart = () => {
    if (!selectedPlan) return toast.error("Select a tenure");
    addToCart({
      productId: product.id,
      productName: product.name,
      productImage: product.images?.[0],
      rentalPlanId: selectedPlan.id,
      tenureMonths: selectedPlan.tenureMonths,
      unitPrice: selectedPlan.price,
      deposit: product.deposit,
      quantity: 1,
    });
    toast.success("Added to cart");
  };

  const handleBuyNow = () => {
    handleAddToCart();
    router.push("/checkout");
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-10 lg:grid-cols-2">
        <div className="relative aspect-square overflow-hidden rounded-2xl bg-gray-100">
          <Image
            src={product.images?.[0] ?? "/placeholder.png"}
            alt={product.name}
            fill
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="object-cover"
          />
        </div>

        <div>
          <p className="text-sm uppercase tracking-wide text-gray-500">
            {product.category?.name}
          </p>
          <h1 className="mt-1 text-3xl font-bold text-gray-900">{product.name}</h1>
          <p className="mt-4 text-gray-700">{product.description}</p>

          <div className="mt-6">
            <h3 className="font-semibold text-gray-900">Choose tenure</h3>
            <div className="mt-3 grid grid-cols-3 gap-3">
              {product.rentalPlans.map((p) => {
                const active = (planId ?? product.rentalPlans[0]?.id) === p.id;
                return (
                  <button
                    key={p.id}
                    onClick={() => setPlanId(p.id)}
                    className={`rounded-xl border p-3 text-left transition ${
                      active
                        ? "border-brand-600 bg-brand-50"
                        : "border-gray-200 hover:border-gray-300"
                    }`}
                  >
                    <p className="text-sm font-semibold">{p.tenureMonths} months</p>
                    <p className="mt-1 text-sm text-brand-700">{formatINR(p.price)}</p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6 rounded-xl bg-gray-50 p-4 text-sm">
            <div className="flex justify-between">
              <span>Refundable deposit</span>
              <span className="font-medium">{formatINR(product.deposit)}</span>
            </div>
            <div className="mt-1 flex justify-between">
              <span>Total for tenure</span>
              <span className="font-semibold">
                {selectedPlan ? formatINR(selectedPlan.price) : "—"}
              </span>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <button onClick={handleAddToCart} className="btn-outline px-6 py-3">
              Add to cart
            </button>
            <button onClick={handleBuyNow} className="btn-primary px-6 py-3">
              Rent now
            </button>
          </div>

          <p className="mt-4 text-xs text-gray-500">
            Sold by {product.vendor?.name ?? "RentEase Partner"} · {product.stock} in stock
          </p>
        </div>
      </div>
    </div>
  );
}
