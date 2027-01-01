"use client";

import { FormEvent, useEffect, useState } from "react";
import { PackagePlus, Search } from "lucide-react";

type Category = { _id: string; name: string };
type Product = {
  _id: string;
  name: string;
  categoryId: string;
  quantity: number;
  unit: string;
  lowStockLevel: number;
  sellingPriceMinor: number;
  status: "ACTIVE" | "INACTIVE";
};

export default function InventoryPage() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [search, setSearch] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [stock, setStock] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    name: "",
    categoryId: "",
    buyingPriceMinor: "",
    sellingPriceMinor: "",
    quantity: "",
    unit: "Pieces",
    lowStockLevel: "",
  });

  async function load(query = "") {
    setLoading(true);
    const response = await fetch(`/api/products${query}`);
    const data = (await response.json()) as { products?: Product[]; message?: string };
    if (!response.ok) setError(data.message ?? "Unable to load products");
    else setProducts(data.products ?? []);
    setLoading(false);
  }

  useEffect(() => {
    void fetch("/api/products")
      .then((response) => response.json())
      .then((data: { products?: Product[]; message?: string }) => {
        if (data.products) setProducts(data.products);
        else setError(data.message ?? "Unable to load products");
        setLoading(false);
      });
    void fetch("/api/categories?active=true")
      .then((response) => response.json())
      .then((data: { categories?: Category[] }) =>
        setCategories(data.categories ?? []),
      );
  }, []);

  async function applyFilters() {
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (categoryId) params.set("categoryId", categoryId);
    if (stock) params.set("stock", stock);
    await load(params.size ? `?${params.toString()}` : "");
  }

  async function createProduct(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const response = await fetch("/api/products", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.name,
        categoryId: form.categoryId,
        buyingPriceMinor: Math.round(Number(form.buyingPriceMinor) * 100),
        sellingPriceMinor: Math.round(Number(form.sellingPriceMinor) * 100),
        quantity: Number(form.quantity || 0),
        unit: form.unit,
        lowStockLevel: Number(form.lowStockLevel || 0),
      }),
    });
    const data = (await response.json()) as { message?: string };
    if (!response.ok) {
      setError(data.message ?? "Unable to create product");
      return;
    }
    setShowForm(false);
    setForm({
      name: "",
      categoryId: "",
      buyingPriceMinor: "",
      sellingPriceMinor: "",
      quantity: "",
      unit: "Pieces",
      lowStockLevel: "",
    });
    await load();
  }

  async function adjustStock(product: Product) {
    const value = window.prompt("Enter quantity to add (use negative to reduce)");
    if (!value) return;
    const quantity = Number(value);
    if (!Number.isFinite(quantity) || quantity === 0) return;
    const response = await fetch("/api/inventory/movements", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        productId: product._id,
        type: "STOCK_ADJUSTMENT",
        quantity,
        reason: "Manual stock adjustment",
      }),
    });
    const data = (await response.json()) as { message?: string };
    if (!response.ok) setError(data.message ?? "Unable to adjust stock");
    else await load();
  }

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-[#102A43]">Inventory</h1>
          <p className="mt-2 text-sm text-slate-500">
            Add products, monitor quantities and record stock adjustments.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((visible) => !visible)}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-lg bg-[#16A34A] px-5 text-sm font-semibold text-white"
        >
          <PackagePlus className="h-5 w-5" /> Add product
        </button>
      </div>

      {error && (
        <div role="alert" className="mt-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {showForm && (
        <form onSubmit={createProduct} className="mt-6 grid gap-4 rounded-xl border border-slate-200 bg-white p-5 sm:grid-cols-2 lg:grid-cols-3">
          <input required value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} className="h-11 rounded-lg border border-slate-300 px-3" placeholder="Product name" />
          <select required value={form.categoryId} onChange={(event) => setForm({ ...form, categoryId: event.target.value })} className="h-11 rounded-lg border border-slate-300 px-3">
            <option value="">Select category</option>
            {categories.map((category) => <option key={category._id} value={category._id}>{category.name}</option>)}
          </select>
          <input required type="number" min="0" step="0.01" value={form.buyingPriceMinor} onChange={(event) => setForm({ ...form, buyingPriceMinor: event.target.value })} className="h-11 rounded-lg border border-slate-300 px-3" placeholder="Buying price (KES)" />
          <input required type="number" min="0" step="0.01" value={form.sellingPriceMinor} onChange={(event) => setForm({ ...form, sellingPriceMinor: event.target.value })} className="h-11 rounded-lg border border-slate-300 px-3" placeholder="Selling price (KES)" />
          <input type="number" min="0" value={form.quantity} onChange={(event) => setForm({ ...form, quantity: event.target.value })} className="h-11 rounded-lg border border-slate-300 px-3" placeholder="Opening quantity" />
          <input value={form.unit} onChange={(event) => setForm({ ...form, unit: event.target.value })} className="h-11 rounded-lg border border-slate-300 px-3" placeholder="Unit" />
          <input type="number" min="0" value={form.lowStockLevel} onChange={(event) => setForm({ ...form, lowStockLevel: event.target.value })} className="h-11 rounded-lg border border-slate-300 px-3" placeholder="Low stock level" />
          <button className="h-11 rounded-lg bg-[#16A34A] px-5 text-sm font-semibold text-white">Create product</button>
        </form>
      )}

      <div className="mt-6 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={(event) => setSearch(event.target.value)} className="h-11 w-full rounded-lg border border-slate-300 pl-10 pr-3" placeholder="Search name, SKU or barcode" />
        </div>
        <select value={categoryId} onChange={(event) => setCategoryId(event.target.value)} className="h-11 rounded-lg border border-slate-300 px-3">
          <option value="">All categories</option>
          {categories.map((category) => <option key={category._id} value={category._id}>{category.name}</option>)}
        </select>
        <select value={stock} onChange={(event) => setStock(event.target.value)} className="h-11 rounded-lg border border-slate-300 px-3">
          <option value="">All stock</option>
          <option value="LOW">Low stock</option>
          <option value="OUT">Out of stock</option>
        </select>
        <button type="button" onClick={() => void applyFilters()} className="h-11 rounded-lg border border-slate-300 px-5 text-sm font-semibold">Apply</button>
      </div>

      <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white">
        {loading ? (
          <p className="p-6 text-sm text-slate-500">Loading products...</p>
        ) : products.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">No products found.</p>
        ) : (
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr><th className="px-4 py-3">Product</th><th className="px-4 py-3">Stock</th><th className="px-4 py-3">Selling price</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Action</th></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {products.map((product) => (
                <tr key={product._id}>
                  <td className="px-4 py-4 font-medium text-[#102A43]">{product.name}</td>
                  <td className="px-4 py-4">{product.quantity} {product.unit}</td>
                  <td className="px-4 py-4">{product.sellingPriceMinor / 100}</td>
                  <td className="px-4 py-4">{product.status}</td>
                  <td className="px-4 py-4"><button type="button" onClick={() => void adjustStock(product)} className="font-semibold text-[#16A34A]">Adjust stock</button></td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
