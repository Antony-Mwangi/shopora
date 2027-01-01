"use client";

import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type SalesChartProps = {
  data: { date: string; value: number }[];
  label?: string;
  color?: string;
};

export default function SalesChart({
  data,
  label = "Sales",
  color = "#16A34A",
}: SalesChartProps) {
  const formatCurrency = (value: number) =>
    new Intl.NumberFormat("en-KE", {
      style: "currency",
      currency: "KES",
      maximumFractionDigits: 2,
    }).format(value / 100);

  if (data.length === 0) {
    return (
      <div className="flex h-[280px] items-center justify-center text-sm text-slate-500">
        No data for this period.
      </div>
    );
  }

  return (
    <ResponsiveContainer width="100%" height={280}>
      <LineChart data={data}>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis
          dataKey="date"
          tick={{ fontSize: 12, fill: "#94a3b8" }}
          tickFormatter={(value: string) =>
            value.length > 10 ? value.replace("T", " ") : value
          }
          minTickGap={24}
        />
        <YAxis
          tick={{ fontSize: 12, fill: "#94a3b8" }}
          tickFormatter={(value: number) => `${Number(value) / 100}`}
          width={65}
        />
        <Tooltip
          formatter={(value) => [formatCurrency(Number(value ?? 0)), label]}
          labelFormatter={(label) => String(label).replace("T", " ")}
          contentStyle={{
            background: "#111827",
            border: "1px solid #334155",
            color: "#f8fafc",
          }}
        />
        <Line
          type="monotone"
          dataKey="value"
          stroke={color}
          strokeWidth={3}
          dot={{ r: 3, fill: color }}
          activeDot={{ r: 5 }}
        />
      </LineChart>
    </ResponsiveContainer>
  );
}
