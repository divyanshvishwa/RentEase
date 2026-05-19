import Link from "next/link";

export default function HomePage() {
  return (
    <div>
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-brand-50 via-white to-brand-100">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-28">
          <div>
            <p className="inline-flex rounded-full bg-brand-600/10 px-3 py-1 text-xs font-semibold text-brand-700">
              Furniture & appliances on rent
            </p>
            <h1 className="mt-4 text-4xl font-bold tracking-tight text-gray-900 sm:text-5xl">
              Furnish your home without buying it.
            </h1>
            <p className="mt-4 text-lg text-gray-600">
              Pick a sofa, fridge or washing machine. Choose a tenure. Get free delivery
              and free maintenance — all from one dashboard.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link href="/products" className="btn-primary px-6 py-3 text-base">
                Browse products
              </Link>
              <Link href="/register" className="btn-outline px-6 py-3 text-base">
                Become a vendor
              </Link>
            </div>
            <dl className="mt-12 grid grid-cols-3 gap-6 border-t border-gray-200 pt-6 text-sm">
              <div>
                <dt className="text-gray-500">Active rentals</dt>
                <dd className="text-xl font-bold text-gray-900">12k+</dd>
              </div>
              <div>
                <dt className="text-gray-500">Vendor partners</dt>
                <dd className="text-xl font-bold text-gray-900">450+</dd>
              </div>
              <div>
                <dt className="text-gray-500">Cities served</dt>
                <dd className="text-xl font-bold text-gray-900">24</dd>
              </div>
            </dl>
          </div>
          <div className="relative hidden lg:block">
            <div className="absolute inset-0 rotate-3 rounded-3xl bg-brand-200/60" />
            <div className="relative rounded-3xl bg-white p-6 shadow-xl">
              <ul className="space-y-4">
                {[
                  "Flexible 3 / 6 / 12 month tenures",
                  "Damage-protected with maintenance support",
                  "Cancel any time after minimum tenure",
                  "Free delivery & installation",
                ].map((t) => (
                  <li key={t} className="flex items-start gap-3">
                    <span className="mt-0.5 grid h-6 w-6 place-items-center rounded-full bg-brand-600 text-xs font-bold text-white">
                      ✓
                    </span>
                    <span className="text-gray-700">{t}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
        <h2 className="text-2xl font-bold text-gray-900">Shop by category</h2>
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          {[
            { slug: "sofas", name: "Sofas" },
            { slug: "beds", name: "Beds" },
            { slug: "refrigerators", name: "Refrigerators" },
            { slug: "washing-machines", name: "Washing Machines" },
            { slug: "televisions", name: "Televisions" },
          ].map((c) => (
            <Link
              key={c.slug}
              href={`/products?categorySlug=${c.slug}`}
              className="card group flex h-32 items-end p-4 transition hover:shadow-md"
            >
              <span className="font-semibold text-gray-800 group-hover:text-brand-700">
                {c.name}
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
