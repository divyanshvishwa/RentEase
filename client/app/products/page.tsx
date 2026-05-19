import { Suspense } from "react";
import ProductsBrowser from "./ProductsBrowser";

export const dynamic = "force-dynamic";

export default function ProductsPage() {
  return (
    <Suspense fallback={null}>
      <ProductsBrowser />
    </Suspense>
  );
}
