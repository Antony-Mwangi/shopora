"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import SalesChart from "@/components/SalesChart";

type SalesReport = {
  daily: { _id: string; totalMinor: number; count: number }[];
  timeSeries: { _id: string; totalMinor: number; count: number }[];
  byPayment: { _id: string; totalMinor: number; count: number }[];
  topProducts: { name: string; quantity: number; revenueMinor: number }[];
};
type InventoryReport = {
  summary: { productCount: number; stockItems: number; inventoryValueMinor: number };
  lowStock: { name: string; quantity: number; lowStockLevel: number }[];
  outOfStock: { name: string }[];
};
type ProfitReport = {
  summary: { revenueMinor: number; buyingCostMinor: number; grossProfitMinor: number };
  perProduct: { name: string; quantity: number; grossProfitMinor: number }[];
  daily: { _id: string; revenueMinor: number; buyingCostMinor: number }[];
  timeSeries: { _id: string; revenueMinor: number; buyingCostMinor: number; grossProfitMinor: number }[];
};

export default function ReportsPage() {
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [sales, setSales] = useState<SalesReport | null>(null);
  const [inventory, setInventory] = useState<InventoryReport | null>(null);
  const [profit, setProfit] = useState<ProfitReport | null>(null);
  const [error, setError] = useState("");
  const [range, setRange] = useState("today");
  const [loading, setLoading] = useState(true);
  const initialLoad = useRef(true);

  const load = useCallback(async (nextRange = range) => {
    setLoading(true);
    setError("");
    if (nextRange === "custom" && !from && !to) {
      setError("Select a start date or end date");
      setLoading(false);
      return;
    }
    if (nextRange === "custom" && from && to && to < from) {
      setError("End date cannot be before start date");
      setLoading(false);
      return;
    }
    const params = new URLSearchParams();
    if (from) params.set("from", from);
    if (to) params.set("to", to);
    params.set("range", nextRange);
    const suffix = params.size ? `?${params}` : "";
    try {
      const [salesResponse, inventoryResponse, profitResponse] =
        await Promise.all([
          fetch(`/api/reports/sales${suffix}`),
          fetch("/api/reports/inventory"),
          fetch(`/api/reports/profit${suffix}`),
        ]);
      const [salesData, inventoryData, profitData] = await Promise.all([
        salesResponse.json(),
        inventoryResponse.json(),
        profitResponse.json(),
      ]);
      if (!salesResponse.ok || !inventoryResponse.ok || !profitResponse.ok) {
        setError("Unable to load reports");
        setLoading(false);
        return;
      }
      setSales(salesData as SalesReport);
      setInventory(inventoryData as InventoryReport);
      setProfit(profitData as ProfitReport);
      setLoading(false);
    } catch {
      setError("Unable to connect to the server");
      setLoading(false);
    }
  }, [from, range, to]);

  useEffect(() => {
    if (!initialLoad.current) return;
    initialLoad.current = false;
    const timer = window.setTimeout(() => void load("today"), 0);
    return () => window.clearTimeout(timer);
  }, [load]);

  return (
    <div>
      <h1 className="text-3xl font-bold text-[#102A43]">Reports & analytics</h1>
      <p className="mt-2 text-sm text-slate-500">
        Sales, inventory and gross profit calculated from MongoDB records.
      </p>
      <div className="mt-6 flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 sm:flex-row sm:flex-wrap">
        <select value={range} onChange={(event) => setRange(event.target.value)} className="h-11 rounded-lg border border-slate-300 px-3">
          <option value="today">Daily (today)</option>
          <option value="12h">Last 12 hours</option>
          <option value="3h">Last 3 hours</option>
          <option value="1h">Last hour</option>
          <option value="week">One week</option>
          <option value="2weeks">Two weeks</option>
          <option value="month">One month</option>
          <option value="year">One year</option>
          <option value="custom">Custom date</option>
        </select>
        {range === "custom" && (
          <>
            <input type="date" value={from} onChange={(event) => setFrom(event.target.value)} className="h-11 rounded-lg border border-slate-300 px-3" />
            <input type="date" value={to} onChange={(event) => setTo(event.target.value)} className="h-11 rounded-lg border border-slate-300 px-3" />
          </>
        )}
        <button type="button" onClick={() => void load(range)} disabled={loading} className="h-11 rounded-lg bg-[#16A34A] px-5 text-sm font-semibold text-white disabled:opacity-60">Apply filter</button>
      </div>
      {error && <p role="alert" className="mt-5 text-red-700">{error}</p>}
      {loading || !sales || !inventory || !profit ? (
        <p className="mt-7 text-slate-500">Loading reports...</p>
      ) : (
        <>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">Gross profit</p><p className="mt-2 text-2xl font-bold">{(profit.summary.grossProfitMinor / 100).toFixed(2)}</p></div>
            <div className="rounded-xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">Inventory value</p><p className="mt-2 text-2xl font-bold">{(inventory.summary.inventoryValueMinor / 100).toFixed(2)}</p></div>
            <div className="rounded-xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">Stock items</p><p className="mt-2 text-2xl font-bold">{inventory.summary.stockItems}</p></div>
            <div className="rounded-xl border border-slate-200 bg-white p-5"><p className="text-sm text-slate-500">Low stock</p><p className="mt-2 text-2xl font-bold">{inventory.lowStock.length}</p></div>
          </div>
          <div className="mt-8 rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-semibold text-[#102A43]">Sales over time</h2>
            <div className="mt-4"><SalesChart data={sales.timeSeries.map((item) => ({ date: item._id, value: item.totalMinor }))} label="Sales" /></div>
          </div>
          <div className="mt-8 grid gap-6 lg:grid-cols-2">
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="font-semibold text-[#102A43]">Sales by payment method</h2>
              <div className="mt-4 divide-y divide-slate-100">{sales.byPayment.map((item) => <div key={item._id} className="flex justify-between py-3 text-sm"><span>{item._id}</span><span className="font-semibold">{(item.totalMinor / 100).toFixed(2)}</span></div>)}</div>
            </div>
            <div className="rounded-xl border border-slate-200 bg-white p-5">
              <h2 className="font-semibold text-[#102A43]">Best-selling products</h2>
              <div className="mt-4 divide-y divide-slate-100">{sales.topProducts.map((item) => <div key={item.name} className="flex justify-between py-3 text-sm"><span>{item.name}</span><span className="font-semibold">{item.quantity} sold</span></div>)}</div>
            </div>
          </div>
          <div className="mt-8 rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-semibold text-[#102A43]">Profit over time</h2>
            <div className="mt-4"><SalesChart data={profit.timeSeries.map((item) => ({ date: item._id, value: item.grossProfitMinor }))} label="Gross profit" color="#2563EB" /></div>
          </div>
          <div className="mt-8 rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-semibold text-[#102A43]">Profit per product</h2>
            <div className="mt-4 divide-y divide-slate-100">{profit.perProduct.map((item) => <div key={item.name} className="flex justify-between py-3 text-sm"><span>{item.name} · {item.quantity} sold</span><span className="font-semibold">{(item.grossProfitMinor / 100).toFixed(2)}</span></div>)}</div>
          </div>
          <div className="mt-8 rounded-xl border border-slate-200 bg-white p-5">
            <h2 className="font-semibold text-[#102A43]">Inventory alerts</h2>
            <p className="mt-3 text-sm text-slate-500">{inventory.lowStock.length} low-stock products · {inventory.outOfStock.length} out-of-stock products</p>
            <div className="mt-4 divide-y divide-slate-100">{inventory.lowStock.slice(0, 10).map((item) => <div key={item.name} className="flex justify-between py-3 text-sm"><span>{item.name}</span><span>{item.quantity} / reorder {item.lowStockLevel}</span></div>)}</div>
          </div>
        </>
      )}
    </div>
  );
}
