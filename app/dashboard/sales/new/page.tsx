"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Minus, Plus, Search, Trash2 } from "lucide-react";

type Product = {
  _id: string;
  name: string;
  quantity: number;
  unit: string;
  buyingPriceMinor: number;
  sellingPriceMinor: number;
  status: "ACTIVE" | "INACTIVE";
};
type CartItem = Product & { saleQuantity: number };

export default function NewSalePage() {
  const router = useRouter();
  const [products, setProducts] = useState<Product[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [search, setSearch] = useState("");
  const [discount, setDiscount] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("CASH");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const idempotencyKey = useRef(crypto.randomUUID());

  useEffect(() => {
    void fetch("/api/products")
      .then((response) => response.json())
      .then((data: { products?: Product[] }) =>
        setProducts((data.products ?? []).filter((item) => item.status === "ACTIVE")),
      );
  }, []);

  function add(product: Product) {
    setCart((items) => {
      const existing = items.find((item) => item._id === product._id);
      if (existing) {
        return items.map((item) =>
          item._id === product._id
            ? { ...item, saleQuantity: Math.min(item.quantity, item.saleQuantity + 1) }
            : item,
        );
      }
      return [...items, { ...product, saleQuantity: 1 }];
    });
  }

  function quantity(productId: string, value: number) {
    setCart((items) =>
      items.map((item) =>
        item._id === productId
          ? { ...item, saleQuantity: Math.max(1, Math.min(item.quantity, value)) }
          : item,
      ),
    );
  }

  function sellingPrice(productId: string, value: number) {
    setCart((items) =>
      items.map((item) =>
        item._id === productId
          ? {
              ...item,
              sellingPriceMinor: Math.max(
                0,
                Math.round((value || 0) * 100),
              ),
            }
          : item,
      ),
    );
  }

  const subtotal = cart.reduce(
    (sum, item) => sum + item.saleQuantity * item.sellingPriceMinor,
    0,
  );
  const discountMinor = Math.round(Number(discount || 0) * 100);
  const total = Math.max(0, subtotal - discountMinor);
  const buyingCost = cart.reduce(
    (sum, item) => sum + item.saleQuantity * item.buyingPriceMinor,
    0,
  );
  const estimatedProfit = total - buyingCost;

  async function saveSale() {
    setError("");
    setSaving(true);
    try {
      const response = await fetch("/api/sales", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: cart.map((item) => ({
            productId: item._id,
            quantity: item.saleQuantity,
            sellingPriceMinor: item.sellingPriceMinor,
          })),
          discountMinor,
          paymentMethod,
          idempotencyKey: idempotencyKey.current,
        }),
      });
      const data = (await response.json()) as {
        message?: string;
        sale?: { id: string };
      };
      if (!response.ok) {
        setError(data.message ?? "Unable to record sale");
        return;
      }
      router.push(`/dashboard/sales/${data.sale?.id}`);
    } catch {
      setError("Unable to connect to the server");
    } finally {
      setSaving(false);
    }
  }

  const visibleProducts = products.filter((product) =>
    product.name.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div>
      <h1 className="text-3xl font-bold text-[#102A43]">Record sale</h1>
      <p className="mt-2 text-sm text-slate-500">
        Search products, add quantities and complete the sale.
      </p>
      {error && (
        <div role="alert" className="mt-5 rounded-lg bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}
      <div className="mt-7 grid gap-6 lg:grid-cols-[1fr_380px]">
        <div>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="h-12 w-full rounded-lg border border-slate-300 pl-10 pr-3"
              placeholder="Search products"
            />
          </div>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {visibleProducts.map((product) => (
              <button
                key={product._id}
                type="button"
                onClick={() => add(product)}
                disabled={product.quantity <= 0}
                className="rounded-xl border border-slate-200 bg-white p-4 text-left shadow-sm hover:border-[#22C55E] disabled:opacity-50"
              >
                <p className="font-semibold text-[#102A43]">{product.name}</p>
                <p className="mt-2 text-sm text-slate-500">
                  {product.quantity} {product.unit} · {(product.sellingPriceMinor / 100).toFixed(2)}
                </p>
              </button>
            ))}
          </div>
        </div>

        <aside className="h-fit rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-[#102A43]">Current sale</h2>
          {cart.length === 0 ? (
            <p className="mt-5 text-sm text-slate-500">No products added.</p>
          ) : (
            <div className="mt-4 space-y-4">
              {cart.map((item) => (
                <div key={item._id} className="border-b border-slate-100 pb-4">
                  <div className="flex items-start justify-between gap-2">
                    <p className="font-medium text-[#102A43]">{item.name}</p>
                    <button type="button" onClick={() => setCart((items) => items.filter((value) => value._id !== item._id))} aria-label={`Remove ${item.name}`}>
                      <Trash2 className="h-4 w-4 text-red-500" />
                    </button>
                  </div>
                  <label className="mt-3 block text-xs font-medium text-slate-500">
                    Selling price (KES)
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={(item.sellingPriceMinor / 100).toFixed(2)}
                      onChange={(event) =>
                        sellingPrice(item._id, Number(event.target.value))
                      }
                      className="mt-1 h-9 w-full rounded border border-slate-300 px-2 text-sm"
                    />
                  </label>
                  <div className="mt-3 flex items-center gap-2">
                    <button type="button" onClick={() => quantity(item._id, item.saleQuantity - 1)} className="rounded border p-1"><Minus className="h-4 w-4" /></button>
                    <input type="number" min="1" max={item.quantity} value={item.saleQuantity} onChange={(event) => quantity(item._id, Number(event.target.value))} className="h-9 w-16 rounded border text-center" />
                    <button type="button" onClick={() => quantity(item._id, item.saleQuantity + 1)} className="rounded border p-1"><Plus className="h-4 w-4" /></button>
                    <span className="ml-auto text-sm font-semibold">{((item.saleQuantity * item.sellingPriceMinor) / 100).toFixed(2)}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
          <label className="mt-5 block text-sm font-medium">
            Discount (KES)
            <input type="number" min="0" step="0.01" value={discount} onChange={(event) => setDiscount(event.target.value)} className="mt-2 h-11 w-full rounded-lg border border-slate-300 px-3" />
          </label>
          <label className="mt-4 block text-sm font-medium">
            Payment method
            <select value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value)} className="mt-2 h-11 w-full rounded-lg border border-slate-300 px-3">
              <option value="CASH">Cash</option>
              <option value="M_PESA">M-Pesa</option>
              <option value="BANK_TRANSFER">Bank transfer</option>
              <option value="OTHER">Other</option>
            </select>
          </label>
          <div className="mt-5 border-t border-slate-100 pt-4">
            <div className="flex justify-between text-sm"><span>Subtotal</span><span>{(subtotal / 100).toFixed(2)}</span></div>
            <div className="mt-3 flex justify-between text-lg font-bold text-[#102A43]"><span>Total</span><span>{(total / 100).toFixed(2)}</span></div>
            <div className={`mt-3 flex justify-between rounded-lg px-3 py-2 text-sm font-semibold ${estimatedProfit >= 0 ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
              <span>{estimatedProfit >= 0 ? "Expected profit" : "Expected loss"}</span>
              <span>{(Math.abs(estimatedProfit) / 100).toFixed(2)}</span>
            </div>
          </div>
          <button type="button" onClick={() => void saveSale()} disabled={saving || cart.length === 0} className="mt-5 h-12 w-full rounded-lg bg-[#16A34A] text-sm font-semibold text-white disabled:opacity-60">
            {saving ? "Recording sale..." : "Complete sale"}
          </button>
        </aside>
      </div>
    </div>
  );
}
