import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth";
import { connectMongoose } from "@/lib/mongoose";
import { SaleModel } from "@/models/Sale";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  const context = await getAuthContext();
  if (!context) {
    return NextResponse.json({ message: "Authentication required" }, { status: 401 });
  }
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ message: "Invalid sale" }, { status: 400 });
  }
  await connectMongoose();
  const sale = await SaleModel.findOne({
    _id: id,
    shopId: context.shop.id,
  }).lean();
  if (!sale) {
    return NextResponse.json({ message: "Sale not found" }, { status: 404 });
  }
  return NextResponse.json({
    sale,
    shopName: context.shop.name,
    currency: context.shop.currency,
  });
}
