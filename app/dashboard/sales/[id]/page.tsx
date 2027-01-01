"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { Printer } from "lucide-react";
import { Download } from "lucide-react";

type Sale = {
  receiptNumber: string;
  createdAt: string;
  discountMinor: number;
  totalMinor: number;
  paymentMethod: string;
  items: {
    productName: string;
    quantity: number;
    sellingPriceMinor: number;
    buyingPriceMinor: number;
    subtotalMinor: number;
  }[];
};

export default function SaleDetailPage() {
  const params = useParams<{ id: string }>();
  const [sale, setSale] = useState<Sale | null>(null);
  const [error, setError] = useState("");
  const [shopName, setShopName] = useState("Shopora");
  const [currency, setCurrency] = useState("KES");

  useEffect(() => {
    void fetch(`/api/sales/${params.id}`)
      .then((response) => response.json())
      .then((data: { sale?: Sale; shopName?: string; currency?: string; message?: string }) => {
        if (data.sale) setSale(data.sale);
        else setError(data.message ?? "Unable to load sale");
        if (data.shopName) setShopName(data.shopName);
        if (data.currency) setCurrency(data.currency);
      });
  }, [params.id]);

  if (error) return <p className="text-red-700">{error}</p>;
  if (!sale) return <p className="text-slate-500">Loading receipt...</p>;
  const currentSale = sale;
  const subtotal = sale.items.reduce((sum, item) => sum + item.subtotalMinor, 0);
  const buyingCost = sale.items.reduce(
    (sum, item) => sum + item.quantity * item.buyingPriceMinor,
    0,
  );
  const profitOrLoss = sale.totalMinor - buyingCost;

  async function downloadPdf() {
    const { jsPDF } = await import("jspdf");
    const doc = new jsPDF({ unit: "mm", format: "a4" });
    const green = [22, 163, 74] as const;
    const navy = [16, 42, 67] as const;
    const red = [220, 38, 38] as const;
    doc.setFillColor(...navy);
    doc.rect(0, 0, 210, 42, "F");
    doc.setTextColor(255, 255, 255);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(22);
    doc.text(shopName, 105, 19, { align: "center" });
    doc.setFontSize(10);
    doc.setFont("helvetica", "normal");
    doc.text(`Receipt ${currentSale.receiptNumber}`, 105, 28, { align: "center" });
    doc.text(new Date(currentSale.createdAt).toLocaleString(), 105, 35, {
      align: "center",
    });
    doc.setTextColor(...navy);
    doc.setFont("helvetica", "bold");
    doc.setFontSize(11);
    doc.text("ITEM", 16, 55);
    doc.text("QTY", 115, 55);
    doc.text("PRICE", 140, 55);
    doc.text("AMOUNT", 194, 55, { align: "right" });
    doc.setDrawColor(...green);
    doc.setLineWidth(0.7);
    doc.line(16, 58, 194, 58);
    let y = 68;
    currentSale.items.forEach((item) => {
      doc.setFont("helvetica", "normal");
      doc.setTextColor(...navy);
      doc.text(item.productName, 16, y, { maxWidth: 90 });
      doc.text(String(item.quantity), 115, y);
      doc.text(
        `${currency} ${(item.sellingPriceMinor / 100).toFixed(2)}`,
        140,
        y,
      );
      doc.text(
        `${currency} ${(item.subtotalMinor / 100).toFixed(2)}`,
        194,
        y,
        { align: "right" },
      );
      y += 10;
    });
    doc.setDrawColor(203, 213, 225);
    doc.line(16, y, 194, y);
    y += 9;
    doc.setFont("helvetica", "normal");
    doc.text("Subtotal", 16, y);
    doc.text(`${currency} ${(subtotal / 100).toFixed(2)}`, 194, y, {
      align: "right",
    });
    y += 7;
    doc.text("Discount", 16, y);
    doc.text(`${currency} ${(currentSale.discountMinor / 100).toFixed(2)}`, 194, y, {
      align: "right",
    });
    y += 9;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(13);
    doc.text("TOTAL", 16, y);
    doc.text(`${currency} ${(currentSale.totalMinor / 100).toFixed(2)}`, 194, y, {
      align: "right",
    });
    y += 12;
    doc.setFontSize(11);
    const profitColor: readonly [number, number, number] =
      profitOrLoss >= 0 ? green : red;
    doc.setTextColor(...profitColor);
    doc.text(
      `${profitOrLoss >= 0 ? "PROFIT" : "LOSS"}: ${currency} ${(Math.abs(profitOrLoss) / 100).toFixed(2)}`,
      16,
      y,
    );
    doc.setTextColor(...navy);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(9);
    doc.text(`Payment method: ${currentSale.paymentMethod}`, 16, y + 10);
    doc.text("Thank you for shopping with us.", 105, 285, { align: "center" });
    doc.save(`${currentSale.receiptNumber}.pdf`);
  }

  return (
    <div>
      <div className="flex items-center justify-between">
        <h1 className="text-3xl font-bold text-[#102A43]">Receipt</h1>
        <div className="flex gap-2">
          <button type="button" onClick={() => window.print()} className="inline-flex h-11 items-center gap-2 rounded-lg border border-slate-300 px-4 text-sm font-semibold">
            <Printer className="h-5 w-5" /> Print
          </button>
          <button type="button" onClick={() => void downloadPdf()} className="inline-flex h-11 items-center gap-2 rounded-lg bg-[#16A34A] px-4 text-sm font-semibold text-white">
            <Download className="h-5 w-5" /> Download PDF
          </button>
        </div>
      </div>
      <div className="mx-auto mt-7 max-w-2xl rounded-xl border border-slate-200 bg-white p-6 shadow-sm print:border-0 print:shadow-none">
        <div className="text-center"><h2 className="text-2xl font-bold text-[#102A43]">{shopName}</h2><p className="mt-2 text-sm text-slate-500">{sale.receiptNumber}</p><p className="text-sm text-slate-500">{new Date(sale.createdAt).toLocaleString()}</p></div>
        <table className="mt-7 w-full text-left text-sm"><thead><tr><th className="border-b py-2">Item</th><th className="border-b py-2">Qty</th><th className="border-b py-2 text-right">Price</th><th className="border-b py-2 text-right">Subtotal</th></tr></thead><tbody>{sale.items.map((item, index) => <tr key={index}><td className="py-3">{item.productName}</td><td>{item.quantity}</td><td className="text-right">{(item.sellingPriceMinor / 100).toFixed(2)}</td><td className="text-right">{(item.subtotalMinor / 100).toFixed(2)}</td></tr>)}</tbody></table>
        <div className="mt-5 border-t pt-4 text-sm"><div className="flex justify-between"><span>Subtotal</span><span>{(subtotal / 100).toFixed(2)}</span></div><div className="mt-2 flex justify-between"><span>Discount</span><span>{(sale.discountMinor / 100).toFixed(2)}</span></div><div className="mt-3 flex justify-between text-lg font-bold"><span>Total</span><span>{(sale.totalMinor / 100).toFixed(2)}</span></div><div className="mt-3 flex justify-between"><span>Payment</span><span>{sale.paymentMethod}</span></div></div>
        <div className={`mt-5 rounded-lg px-4 py-3 text-sm font-semibold ${profitOrLoss >= 0 ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"}`}>
          {profitOrLoss >= 0 ? "Profit" : "Loss"}: {(Math.abs(profitOrLoss) / 100).toFixed(2)} {currency}
        </div>
      </div>
    </div>
  );
}
