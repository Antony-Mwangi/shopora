"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";

type Sale = {
  _id: string;
  receiptNumber: string;
  createdAt: string;
  totalMinor: number;
  paymentMethod: string;
  status: string;
  items: { quantity: number }[];
};

export default function SalesHistoryPage() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [search, setSearch] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [loading, setLoading] = useState(true);

  async function load() {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set("search", search);
    if (paymentMethod) params.set("paymentMethod", paymentMethod);
    const response = await fetch(`/api/sales${params.size ? `?${params}` : ""}`);
    const data = (await response.json()) as { sales?: Sale[] };
    setSales(data.sales ?? []);
    setLoading(false);
  }

  useEffect(() => {
    void fetch("/api/sales")
      .then((response) => response.json())
      .then((data: { sales?: Sale[] }) => {
        setSales(data.sales ?? []);
        setLoading(false);
      });
  }, []);

  return (
    <div>
      <h1 className="text-3xl font-bold text-[#102A43]">Sales history</h1>
      <p className="mt-2 text-sm text-slate-500">Search and review completed sales.</p>
      <div className="mt-6 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={(event) => setSearch(event.target.value)} className="h-11 w-full rounded-lg border border-slate-300 pl-10 pr-3" placeholder="Receipt number" />
        </div>
        <select value={paymentMethod} onChange={(event) => setPaymentMethod(event.target.value)} className="h-11 rounded-lg border border-slate-300 px-3">
          <option value="">All methods</option>
          <option value="CASH">Cash</option>
          <option value="M_PESA">M-Pesa</option>
          <option value="BANK_TRANSFER">Bank transfer</option>
          <option value="OTHER">Other</option>
        </select>
        <button type="button" onClick={() => void load()} className="h-11 rounded-lg border border-slate-300 px-5 text-sm font-semibold">Apply</button>
      </div>
      <div className="mt-6 overflow-x-auto rounded-xl border border-slate-200 bg-white">
        {loading ? <p className="p-6 text-sm text-slate-500">Loading sales...</p> : sales.length === 0 ? <p className="p-6 text-sm text-slate-500">No sales found.</p> : (
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500"><tr><th className="px-4 py-3">Receipt</th><th className="px-4 py-3">Date</th><th className="px-4 py-3">Items</th><th className="px-4 py-3">Total</th><th className="px-4 py-3">Method</th><th className="px-4 py-3">Status</th></tr></thead>
            <tbody className="divide-y divide-slate-100">{sales.map((sale) => <tr key={sale._id}><td className="px-4 py-4"><Link href={`/dashboard/sales/${sale._id}`} className="font-semibold text-[#16A34A]">{sale.receiptNumber}</Link></td><td className="px-4 py-4">{new Date(sale.createdAt).toLocaleString()}</td><td className="px-4 py-4">{sale.items.reduce((sum, item) => sum + item.quantity, 0)}</td><td className="px-4 py-4">{(sale.totalMinor / 100).toFixed(2)}</td><td className="px-4 py-4">{sale.paymentMethod}</td><td className="px-4 py-4">{sale.status}</td></tr>)}</tbody>
          </table>
        )}
      </div>
    </div>
  );
}
