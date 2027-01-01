import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { getAuthContext } from "@/lib/auth";
import { connectMongoose } from "@/lib/mongoose";
import { ProductModel } from "@/models/Product";
import { SaleModel } from "@/models/Sale";

export async function GET() {
  const context = await getAuthContext();
  if (!context) {
    return NextResponse.json({ message: "Authentication required" }, { status: 401 });
  }
  await connectMongoose();
  const shopId = new mongoose.Types.ObjectId(context.shop.id);
  const now = new Date();
  const startToday = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const startMonth = new Date(now.getFullYear(), now.getMonth(), 1);
  const [salesToday, salesMonth, products, lowStock, recentSales, topProducts, performance] =
    await Promise.all([
      SaleModel.aggregate([
        { $match: { shopId, status: "COMPLETED", createdAt: { $gte: startToday } } },
        { $group: { _id: null, total: { $sum: "$totalMinor" } } },
      ]),
      SaleModel.aggregate([
        { $match: { shopId, status: "COMPLETED", createdAt: { $gte: startMonth } } },
        { $group: { _id: null, total: { $sum: "$totalMinor" } } },
      ]),
      ProductModel.aggregate([
        { $match: { shopId, status: "ACTIVE" } },
        { $group: { _id: null, count: { $sum: 1 }, stock: { $sum: "$quantity" } } },
      ]),
      ProductModel.countDocuments({
        shopId,
        status: "ACTIVE",
        $expr: { $lte: ["$quantity", "$lowStockLevel"] },
      }),
      SaleModel.find({ shopId, status: "COMPLETED" })
        .sort({ createdAt: -1 })
        .limit(5)
        .lean(),
      SaleModel.aggregate([
        { $match: { shopId, status: "COMPLETED" } },
        { $unwind: "$items" },
        {
          $group: {
            _id: "$items.productId",
            name: { $first: "$items.productName" },
            quantity: { $sum: "$items.quantity" },
            revenueMinor: { $sum: "$items.subtotalMinor" },
          },
        },
        { $sort: { quantity: -1 } },
        { $limit: 5 },
      ]),
      SaleModel.aggregate([
        {
          $match: {
            shopId,
            status: "COMPLETED",
            createdAt: {
              $gte: new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000),
            },
          },
        },
        {
          $group: {
            _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
            totalMinor: { $sum: "$totalMinor" },
          },
        },
        { $sort: { _id: 1 } },
      ]),
    ]);
  const grossProfit = await SaleModel.aggregate([
    { $match: { shopId, status: "COMPLETED" } },
    { $unwind: "$items" },
    {
      $group: {
        _id: null,
        profit: {
          $sum: {
            $subtract: [
              "$items.subtotalMinor",
              { $multiply: ["$items.quantity", "$items.buyingPriceMinor"] },
            ],
          },
        },
      },
    },
  ]);
  return NextResponse.json({
    stats: {
      salesTodayMinor: salesToday[0]?.total ?? 0,
      salesMonthMinor: salesMonth[0]?.total ?? 0,
      productCount: products[0]?.count ?? 0,
      stockItems: products[0]?.stock ?? 0,
      lowStockCount: lowStock,
      grossProfitMinor: grossProfit[0]?.profit ?? 0,
    },
    recentSales,
    topProducts,
    performance,
  });
}
