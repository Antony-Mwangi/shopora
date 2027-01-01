import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth";
import { connectMongoose } from "@/lib/mongoose";
import { hasPermission } from "@/lib/permissions";
import { ProductModel } from "@/models/Product";
import {
  StockMovementModel,
  type StockMovementType,
} from "@/models/StockMovement";

type MovementBody = {
  productId?: unknown;
  type?: unknown;
  quantity?: unknown;
  reason?: unknown;
};

export async function GET(request: Request) {
  const context = await getAuthContext();
  if (!context) {
    return NextResponse.json({ message: "Authentication required" }, { status: 401 });
  }
  await connectMongoose();
  const url = new URL(request.url);
  const productId = url.searchParams.get("productId") ?? "";
  const query: Record<string, unknown> = { shopId: context.shop.id };
  if (mongoose.isValidObjectId(productId)) query.productId = productId;
  const movements = await StockMovementModel.find(query)
    .sort({ createdAt: -1 })
    .limit(200)
    .lean();
  return NextResponse.json({ movements });
}

export async function POST(request: Request) {
  const context = await getAuthContext();
  if (!context) {
    return NextResponse.json({ message: "Authentication required" }, { status: 401 });
  }
  if (!hasPermission(context, "MANAGE_STOCK")) {
    return NextResponse.json({ message: "Permission denied" }, { status: 403 });
  }
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ message: "Invalid request body" }, { status: 400 });
  }
  const data = body as MovementBody;
  const productId =
    typeof data.productId === "string" ? data.productId.trim() : "";
  const type = typeof data.type === "string" ? data.type : "";
  const quantity =
    typeof data.quantity === "number" ? data.quantity : NaN;
  const reason =
    typeof data.reason === "string" ? data.reason.trim() : "";
  const allowedTypes = ["STOCK_IN", "STOCK_ADJUSTMENT", "DAMAGED", "LOST"];
  if (
    !mongoose.isValidObjectId(productId) ||
    !allowedTypes.includes(type) ||
    !Number.isFinite(quantity) ||
    quantity === 0
  ) {
    return NextResponse.json({ message: "Invalid stock movement" }, { status: 400 });
  }
  await connectMongoose();
  const session = await mongoose.startSession();
  try {
    let movementId = "";
    await session.withTransaction(async () => {
      const product = await ProductModel.findOne({
        _id: productId,
        shopId: context.shop.id,
      }).session(session);
      if (!product) throw new Error("PRODUCT_NOT_FOUND");
      const previousQuantity = product.quantity;
      let newQuantity = previousQuantity;
      if (type === "STOCK_IN") newQuantity += quantity;
      if (type === "STOCK_ADJUSTMENT") newQuantity += quantity;
      if (type === "DAMAGED" || type === "LOST") newQuantity -= Math.abs(quantity);
      if (newQuantity < 0) throw new Error("NEGATIVE_STOCK");
      product.quantity = newQuantity;
      await product.save({ session });
      const [movement] = await StockMovementModel.create(
        [
          {
            shopId: context.shop.id,
            productId,
            userId: context.user.id,
            type: type as StockMovementType,
            quantity,
            previousQuantity,
            newQuantity,
            reason,
          },
        ],
        { session },
      );
      movementId = movement._id.toString();
    });
    await session.endSession();
    return NextResponse.json({ movement: { id: movementId } }, { status: 201 });
  } catch (error) {
    await session.endSession();
    if (error instanceof Error && error.message === "PRODUCT_NOT_FOUND") {
      return NextResponse.json({ message: "Product not found" }, { status: 404 });
    }
    if (error instanceof Error && error.message === "NEGATIVE_STOCK") {
      return NextResponse.json({ message: "Stock cannot become negative" }, { status: 400 });
    }
    console.error("Stock movement failed", error);
    return NextResponse.json({ message: "Unable to record stock movement" }, { status: 500 });
  }
}
