"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Boxes,
  CircleDollarSign,
  PackagePlus,
  Tags,
  TrendingUp,
} from "lucide-react";
import SalesChart from "@/components/SalesChart";

type DashboardData = {
  stats: {
    salesTodayMinor: number;
    salesMonthMinor: number;
    productCount: number;
    stockItems: number;
    lowStockCount: number;
    grossProfitMinor: number;
  };
  recentSales: {
    _id: string;
    receiptNumber: string;
    totalMinor: number;
    createdAt: string;
  }[];
  topProducts: {
    _id: string;
    name: string;
    quantity: number;
    revenueMinor: number;
  }[];
  performance: { _id: string; totalMinor: number }[];
};

export default function DashboardPage() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    void fetch("/api/dashboard")
      .then((response) => response.json())
      .then((result: DashboardData & { message?: string }) => {
        if (result.stats) setData(result);
        else setError(result.message ?? "Unable to load dashboard");
      });
  }, []);

  if (error) return <p className="text-red-700">{error}</p>;
  if (!data) return <p className="text-slate-500">Loading dashboard...</p>;

  const stats = [
    { label: "Sales today", value: (data.stats.salesTodayMinor / 100).toFixed(2), icon: CircleDollarSign },
    { label: "Sales this month", value: (data.stats.salesMonthMinor / 100).toFixed(2), icon: TrendingUp },
    { label: "Products", value: data.stats.productCount, icon: Boxes },
    { label: "Stock items", value: data.stats.stockItems, icon: PackagePlus },
    { label: "Low stock", value: data.stats.lowStockCount, icon: Tags },
    { label: "Gross profit", value: (data.stats.grossProfitMinor / 100).toFixed(2), icon: CircleDollarSign },
  ];

  return (
    <div>
      <div className="rounded-2xl bg-gradient-to-r from-[#102A43] to-[#183B56] p-6 text-white sm:p-8">
        <p className="text-sm text-slate-300">Shop dashboard</p>
        <h1 className="mt-1 text-3xl font-bold">Business overview</h1>
        <p className="mt-3 text-slate-300">
          Real-time figures calculated from your shop&apos;s MongoDB records.
        </p>
      </div>

      <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.label} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-500">{stat.label}</p>
                <Icon className="h-5 w-5 text-[#16A34A]" />
              </div>
              <p className="mt-3 text-2xl font-bold text-[#102A43]">{stat.value}</p>
            </div>
          );
        })}
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[2fr_1fr]">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-[#102A43]">Sales performance</h2>
          <div className="mt-4">
            <SalesChart data={data.performance.map((item) => ({ date: item._id, value: item.totalMinor }))} />
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-[#102A43]">Quick actions</h2>
          <div className="mt-4 space-y-2">
            <Link href="/dashboard/inventory" className="flex items-center justify-between rounded-lg border border-slate-200 p-3 text-sm font-medium hover:bg-slate-50">Add product <ArrowRight className="h-4 w-4" /></Link>
            <Link href="/dashboard/categories" className="flex items-center justify-between rounded-lg border border-slate-200 p-3 text-sm font-medium hover:bg-slate-50">Add category <ArrowRight className="h-4 w-4" /></Link>
            <Link href="/dashboard/sales/new" className="flex items-center justify-between rounded-lg border border-slate-200 p-3 text-sm font-medium hover:bg-slate-50">Record sale <ArrowRight className="h-4 w-4" /></Link>
            <Link href="/dashboard/inventory" className="flex items-center justify-between rounded-lg border border-slate-200 p-3 text-sm font-medium hover:bg-slate-50">View inventory <ArrowRight className="h-4 w-4" /></Link>
          </div>
        </div>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-[#102A43]">Recent sales</h2>
          <div className="mt-4 divide-y divide-slate-100">
            {data.recentSales.map((sale) => (
              <Link key={sale._id} href={`/dashboard/sales/${sale._id}`} className="flex items-center justify-between py-3 text-sm">
                <span>{sale.receiptNumber}</span>
                <span className="font-semibold">{(sale.totalMinor / 100).toFixed(2)}</span>
              </Link>
            ))}
          </div>
        </div>
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <h2 className="font-semibold text-[#102A43]">Top-selling products</h2>
          <div className="mt-4 divide-y divide-slate-100">
            {data.topProducts.map((product) => (
              <div key={product._id} className="flex items-center justify-between py-3 text-sm">
                <span>{product.name}</span>
                <span className="font-semibold">{product.quantity} sold</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
