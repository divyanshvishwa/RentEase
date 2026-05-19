"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { useQueryClient } from "@tanstack/react-query";
import { RequireAuth } from "@/components/RequireAuth";
import { useAuthStore } from "@/store/auth.store";
import { useCategories, useProducts } from "@/hooks/useApi";
import { productService } from "@/services";
import { formatINR } from "@/lib/format";

function VendorProducts() {
  const user = useAuthStore((s) => s.user)!;
  const qc = useQueryClient();
  const { data: categories } = useCategories();
  const { data } = useProducts({ vendorId: user.id, pageSize: 50 });

  const [form, setForm] = useState({
    name: "",
    description: "",
    categoryId: "",
    basePrice: 0,
    deposit: 0,
    stock: 1,
    tenure3: 0,
    tenure6: 0,
    tenure12: 0,
    image: "",
  });

  const onCreate = async () => {
    try {
      await productService.create({
        name: form.name,
        description: form.description,
        categoryId: form.categoryId,
        basePrice: Number(form.basePrice) * 100,
        deposit: Number(form.deposit) * 100,
        stock: Number(form.stock),
        images: form.image ? [form.image] : [],
        rentalPlans: [
          { tenureMonths: 3, price: Number(form.tenure3) * 100 },
          { tenureMonths: 6, price: Number(form.tenure6) * 100 },
          { tenureMonths: 12, price: Number(form.tenure12) * 100 },
        ].filter((p) => p.price > 0),
      });
      toast.success("Product created");
      qc.invalidateQueries({ queryKey: ["products"] });
      setForm({
        name: "",
        description: "",
        categoryId: "",
        basePrice: 0,
        deposit: 0,
        stock: 1,
        tenure3: 0,
        tenure6: 0,
        tenure12: 0,
        image: "",
      });
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  const remove = async (id: string) => {
    if (!confirm("Delete this product?")) return;
    try {
      await productService.remove(id);
      qc.invalidateQueries({ queryKey: ["products"] });
      toast.success("Deleted");
    } catch (e) {
      toast.error((e as Error).message);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold">My products</h1>

      <section className="card mt-6 p-5">
        <h2 className="font-semibold">Add a product</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          <input className="input" placeholder="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <select className="input" value={form.categoryId} onChange={(e) => setForm({ ...form, categoryId: e.target.value })}>
            <option value="">Category</option>
            {categories?.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
          <textarea className="input sm:col-span-2" rows={3} placeholder="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
          <input className="input" placeholder="Image URL" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
          <input className="input" type="number" placeholder="Base monthly (₹)" value={form.basePrice} onChange={(e) => setForm({ ...form, basePrice: Number(e.target.value) })} />
          <input className="input" type="number" placeholder="Deposit (₹)" value={form.deposit} onChange={(e) => setForm({ ...form, deposit: Number(e.target.value) })} />
          <input className="input" type="number" placeholder="Stock" value={form.stock} onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })} />
          <input className="input" type="number" placeholder="3-month total (₹)" value={form.tenure3} onChange={(e) => setForm({ ...form, tenure3: Number(e.target.value) })} />
          <input className="input" type="number" placeholder="6-month total (₹)" value={form.tenure6} onChange={(e) => setForm({ ...form, tenure6: Number(e.target.value) })} />
          <input className="input" type="number" placeholder="12-month total (₹)" value={form.tenure12} onChange={(e) => setForm({ ...form, tenure12: Number(e.target.value) })} />
        </div>
        <button onClick={onCreate} className="btn-primary mt-4">Create product</button>
      </section>

      <h2 className="mt-8 text-lg font-semibold">Listings</h2>
      <div className="mt-3 space-y-2">
        {data?.data.map((p) => (
          <div key={p.id} className="card flex items-center justify-between p-4">
            <div>
              <p className="font-medium">{p.name}</p>
              <p className="text-sm text-gray-500">
                {p.category?.name} · stock {p.stock} · {formatINR(p.basePrice)}
              </p>
            </div>
            <button onClick={() => remove(p.id)} className="text-sm text-red-600 hover:underline">
              Delete
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function Page() {
  return (
    <RequireAuth roles={["VENDOR", "ADMIN"]}>
      <VendorProducts />
    </RequireAuth>
  );
}
