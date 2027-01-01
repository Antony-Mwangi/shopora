import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { getAuthContext } from "@/lib/auth";
import { connectMongoose } from "@/lib/mongoose";
import { hasPermission } from "@/lib/permissions";
import { resolveReportRange } from "@/lib/report-range";
import { SaleModel } from "@/models/Sale";

export async function GET(request: Request) {
  const context = await getAuthContext();
  if (!context) {
    return NextResponse.json({ message: "Authentication required" }, { status: 401 });
  }
  if (!hasPermission(context, "VIEW_REPORTS")) {
    return NextResponse.json({ message: "Permission denied" }, { status: 403 });
  }
  await connectMongoose();
  const url = new URL(request.url);
  const from = url.searchParams.get("from");
  const to = url.searchParams.get("to");
  const range = url.searchParams.get("range") ?? "today";
  if (range === "custom" && !from && !to) {
    return NextResponse.json(
      { message: "Custom range requires a date" },
      { status: 400 },
    );
  }
  if (range === "custom" && from && to && to < from) {
    return NextResponse.json(
      { message: "End date cannot be before start date" },
      { status: 400 },
    );
  }
  const resolvedRange = resolveReportRange(range, from ?? "", to ?? "");
  const shopId = new mongoose.Types.ObjectId(context.shop.id);
  const match: Record<string, unknown> = {
    shopId,
    status: "COMPLETED",
  };
  if (resolvedRange.match.$gte || resolvedRange.match.$lte) {
    match.createdAt = resolvedRange.match;
  }
  const bucket =
    resolvedRange.bucket === "15m"
      ? { unit: "minute", binSize: 15 }
      : resolvedRange.bucket === "30m"
        ? { unit: "minute", binSize: 30 }
        : resolvedRange.bucket === "hour"
          ? { unit: "hour", binSize: 1 }
          : { unit: "day", binSize: 1 };
  const [summary, perProduct, daily, timeSeries] = await Promise.all([
    SaleModel.aggregate([
      { $match: match },
      { $unwind: "$items" },
      {
        $group: {
          _id: null,
          revenueMinor: { $sum: "$items.subtotalMinor" },
          buyingCostMinor: {
            $sum: { $multiply: ["$items.quantity", "$items.buyingPriceMinor"] },
          },
        },
      },
    ]),
    SaleModel.aggregate([
      { $match: match },
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.productId",
          name: { $first: "$items.productName" },
          revenueMinor: { $sum: "$items.subtotalMinor" },
          buyingCostMinor: {
            $sum: { $multiply: ["$items.quantity", "$items.buyingPriceMinor"] },
          },
          quantity: { $sum: "$items.quantity" },
        },
      },
      {
        $project: {
          name: 1,
          quantity: 1,
          revenueMinor: 1,
          buyingCostMinor: 1,
          grossProfitMinor: { $subtract: ["$revenueMinor", "$buyingCostMinor"] },
        },
      },
      { $sort: { grossProfitMinor: -1 } },
      { $limit: 10 },
    ]),
    SaleModel.aggregate([
      { $match: match },
      { $unwind: "$items" },
      {
        $group: {
          _id: {
            date: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
            productId: "$items.productId",
          },
          revenueMinor: { $sum: "$items.subtotalMinor" },
          buyingCostMinor: {
            $sum: { $multiply: ["$items.quantity", "$items.buyingPriceMinor"] },
          },
        },
      },
      {
        $group: {
          _id: "$_id.date",
          revenueMinor: { $sum: "$revenueMinor" },
          buyingCostMinor: { $sum: "$buyingCostMinor" },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    SaleModel.aggregate([
      { $match: match },
      { $unwind: "$items" },
      {
        $group: {
          _id: {
            $dateToString: {
              format: resolvedRange.format,
              date: {
                $dateTrunc: {
                  date: "$createdAt",
                  ...bucket,
                  timezone: "Africa/Nairobi",
                },
              },
              timezone: "Africa/Nairobi",
            },
          },
          revenueMinor: { $sum: "$items.subtotalMinor" },
          buyingCostMinor: {
            $sum: { $multiply: ["$items.quantity", "$items.buyingPriceMinor"] },
          },
        },
      },
      {
        $project: {
          revenueMinor: 1,
          buyingCostMinor: 1,
          grossProfitMinor: { $subtract: ["$revenueMinor", "$buyingCostMinor"] },
        },
      },
      { $sort: { _id: 1 } },
    ]),
  ]);
  const grossProfitMinor =
    (summary[0]?.revenueMinor ?? 0) - (summary[0]?.buyingCostMinor ?? 0);
  return NextResponse.json({
    summary: {
      revenueMinor: summary[0]?.revenueMinor ?? 0,
      buyingCostMinor: summary[0]?.buyingCostMinor ?? 0,
      grossProfitMinor,
    },
    perProduct,
    daily,
    timeSeries,
  });
}
