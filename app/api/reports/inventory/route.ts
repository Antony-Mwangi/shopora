import { NextResponse } from "next/server";
import mongoose from "mongoose";
import { getAuthContext } from "@/lib/auth";
import { connectMongoose } from "@/lib/mongoose";
import { hasPermission } from "@/lib/permissions";
import { ProductModel } from "@/models/Product";

export async function GET() {
  const context = await getAuthContext();
  if (!context) {
    return NextResponse.json({ message: "Authentication required" }, { status: 401 });
  }
  if (!hasPermission(context, "VIEW_REPORTS")) {
    return NextResponse.json({ message: "Permission denied" }, { status: 403 });
  }
  await connectMongoose();
  const shopId = new mongoose.Types.ObjectId(context.shop.id);
  const [summary, lowStock, outOfStock] = await Promise.all([
    ProductModel.aggregate([
      { $match: { shopId, status: "ACTIVE" } },
      {
        $group: {
          _id: null,
          productCount: { $sum: 1 },
          stockItems: { $sum: "$quantity" },
          inventoryValueMinor: {
            $sum: { $multiply: ["$quantity", "$buyingPriceMinor"] },
          },
        },
      },
    ]),
    ProductModel.find({
      shopId,
      status: "ACTIVE",
      $expr: { $lte: ["$quantity", "$lowStockLevel"] },
    }).sort({ quantity: 1 }).limit(50).lean(),
    ProductModel.find({
      shopId,
      status: "ACTIVE",
      quantity: 0,
    }).sort({ name: 1 }).limit(50).lean(),
  ]);
  return NextResponse.json({
    summary: summary[0] ?? {
      productCount: 0,
      stockItems: 0,
      inventoryValueMinor: 0,
    },
    lowStock,
    outOfStock,
  });
}
