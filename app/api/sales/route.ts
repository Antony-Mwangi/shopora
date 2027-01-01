import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth";
import { connectMongoose } from "@/lib/mongoose";
import { hasPermission } from "@/lib/permissions";
import { ProductModel } from "@/models/Product";
import {
  SaleModel,
  type ISaleItem,
  type PaymentMethod,
} from "@/models/Sale";
import { StockMovementModel } from "@/models/StockMovement";

type SaleItemBody = {
  productId?: unknown;
  quantity?: unknown;
  sellingPriceMinor?: unknown;
};

type SaleBody = {
  items?: unknown;
  discountMinor?: unknown;
  paymentMethod?: unknown;
  idempotencyKey?: unknown;
};

function receiptNumber() {
  const date = new Date().toISOString().slice(0, 10).replaceAll("-", "");
  return `SHOP-${date}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`;
}

export async function GET(request: Request) {
  const context = await getAuthContext();
  if (!context) {
    return NextResponse.json({ message: "Authentication required" }, { status: 401 });
  }
  await connectMongoose();
  const url = new URL(request.url);
  const search = url.searchParams.get("search")?.trim() ?? "";
  const paymentMethod = url.searchParams.get("paymentMethod") ?? "";
  const query: Record<string, unknown> = { shopId: context.shop.id };
  if (search) query.receiptNumber = { $regex: search, $options: "i" };
  if (["CASH", "M_PESA", "BANK_TRANSFER", "OTHER"].includes(paymentMethod)) {
    query.paymentMethod = paymentMethod;
  }
  const sales = await SaleModel.find(query)
    .sort({ createdAt: -1 })
    .limit(200)
    .lean();
  return NextResponse.json({ sales });
}

export async function POST(request: Request) {
  const context = await getAuthContext();
  if (!context) {
    return NextResponse.json({ message: "Authentication required" }, { status: 401 });
  }
  if (!hasPermission(context, "RECORD_SALES")) {
    return NextResponse.json({ message: "Permission denied" }, { status: 403 });
  }
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ message: "Invalid request body" }, { status: 400 });
  }
  const data = body as SaleBody;
  const items = Array.isArray(data.items) ? data.items : [];
  const discountMinor =
    typeof data.discountMinor === "number" ? data.discountMinor : 0;
  const paymentMethod =
    typeof data.paymentMethod === "string" ? data.paymentMethod : "";
  const idempotencyKey =
    typeof data.idempotencyKey === "string"
      ? data.idempotencyKey.trim()
      : "";
  if (
    items.length === 0 ||
    !Number.isInteger(discountMinor) ||
    discountMinor < 0 ||
    !["CASH", "M_PESA", "BANK_TRANSFER", "OTHER"].includes(paymentMethod) ||
    !idempotencyKey
  ) {
    return NextResponse.json({ message: "Invalid sale data" }, { status: 400 });
  }
  await connectMongoose();
  const existing = await SaleModel.findOne({
    shopId: context.shop.id,
    idempotencyKey,
  }).lean();
  if (existing) {
    return NextResponse.json({
      message: "Sale already recorded",
      sale: { id: existing._id.toString(), receiptNumber: existing.receiptNumber },
    });
  }

  const normalizedItems: {
    productId: string;
    quantity: number;
    sellingPriceMinor: number;
  }[] = [];
  for (const item of items) {
    const dataItem = item as SaleItemBody;
    const productId =
      typeof dataItem.productId === "string" ? dataItem.productId : "";
    const quantity =
      typeof dataItem.quantity === "number" ? dataItem.quantity : NaN;
    const sellingPriceMinor =
      typeof dataItem.sellingPriceMinor === "number"
        ? dataItem.sellingPriceMinor
        : NaN;
    if (
      !mongoose.isValidObjectId(productId) ||
      !Number.isFinite(quantity) ||
      quantity <= 0 ||
      !Number.isInteger(sellingPriceMinor) ||
      sellingPriceMinor < 0
    ) {
      return NextResponse.json({ message: "Invalid sale item" }, { status: 400 });
    }
    normalizedItems.push({ productId, quantity, sellingPriceMinor });
  }

  const session = await mongoose.startSession();
  try {
    let saleId = "";
    let generatedReceipt = "";
    await session.withTransaction(async () => {
      generatedReceipt = receiptNumber();
      const saleItems: ISaleItem[] = [];
      let subtotalMinor = 0;
      for (const item of normalizedItems) {
        const product = await ProductModel.findOneAndUpdate(
          {
            _id: item.productId,
            shopId: context.shop.id,
            status: "ACTIVE",
            quantity: { $gte: item.quantity },
          },
          { $inc: { quantity: -item.quantity } },
          { new: true, session },
        );
        if (!product) throw new Error("INSUFFICIENT_STOCK");
        const itemSubtotal = Math.round(
          item.quantity * item.sellingPriceMinor,
        );
        subtotalMinor += itemSubtotal;
        saleItems.push({
          productId: product._id,
          productName: product.name,
          sku: product.sku,
          quantity: item.quantity,
          sellingPriceMinor: item.sellingPriceMinor,
          buyingPriceMinor: product.buyingPriceMinor,
          subtotalMinor: itemSubtotal,
        });
        await StockMovementModel.create(
          [
            {
              shopId: context.shop.id,
              productId: product._id,
              userId: context.user.id,
              type: "SALE",
              quantity: -item.quantity,
              previousQuantity: product.quantity + item.quantity,
              newQuantity: product.quantity,
              reason: `Sale ${generatedReceipt}`,
            },
          ],
          { session },
        );
      }
      const totalMinor = Math.max(0, subtotalMinor - discountMinor);
      const [sale] = await SaleModel.create(
        [
          {
            shopId: context.shop.id,
            recordedByUserId: context.user.id,
            receiptNumber: generatedReceipt,
            idempotencyKey,
            items: saleItems,
            discountMinor,
            totalMinor,
            paymentMethod: paymentMethod as PaymentMethod,
            status: "COMPLETED",
          },
        ],
        { session },
      );
      saleId = sale._id.toString();
    });
    await session.endSession();
    return NextResponse.json(
      {
        message: "Sale recorded",
        sale: { id: saleId, receiptNumber: generatedReceipt },
      },
      { status: 201 },
    );
  } catch (error) {
    await session.endSession();
    if (error instanceof Error && error.message === "INSUFFICIENT_STOCK") {
      return NextResponse.json(
        { message: "A product is unavailable or has insufficient stock" },
        { status: 409 },
      );
    }
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      const duplicate = await SaleModel.findOne({
        shopId: context.shop.id,
        idempotencyKey,
      }).lean();
      if (duplicate) {
        return NextResponse.json({
          message: "Sale already recorded",
          sale: {
            id: duplicate._id.toString(),
            receiptNumber: duplicate.receiptNumber,
          },
        });
      }
    }
    console.error("Create sale failed", error);
    return NextResponse.json({ message: "Unable to record sale" }, { status: 500 });
  }
}
