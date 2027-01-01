import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth";
import { connectMongoose } from "@/lib/mongoose";
import { hasPermission } from "@/lib/permissions";
import { CategoryModel } from "@/models/Category";
import { ProductModel } from "@/models/Product";
import { StockMovementModel } from "@/models/StockMovement";

type ProductBody = {
  name?: unknown;
  description?: unknown;
  imageUrl?: unknown;
  categoryId?: unknown;
  subcategory?: unknown;
  sku?: unknown;
  barcode?: unknown;
  buyingPriceMinor?: unknown;
  sellingPriceMinor?: unknown;
  quantity?: unknown;
  unit?: unknown;
  lowStockLevel?: unknown;
};

export async function GET(request: Request) {
  const context = await getAuthContext();
  if (!context) {
    return NextResponse.json({ message: "Authentication required" }, { status: 401 });
  }
  await connectMongoose();
  const url = new URL(request.url);
  const search = url.searchParams.get("search")?.trim() ?? "";
  const categoryId = url.searchParams.get("categoryId") ?? "";
  const stock = url.searchParams.get("stock") ?? "";
  const query: Record<string, unknown> = { shopId: context.shop.id };
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: "i" } },
      { sku: { $regex: search, $options: "i" } },
      { barcode: { $regex: search, $options: "i" } },
    ];
  }
  if (mongoose.isValidObjectId(categoryId)) query.categoryId = categoryId;
  if (stock === "LOW") query.$expr = { $lte: ["$quantity", "$lowStockLevel"] };
  if (stock === "OUT") query.quantity = 0;
  const products = await ProductModel.find(query).sort({ name: 1 }).lean();
  return NextResponse.json({ products });
}

export async function POST(request: Request) {
  const context = await getAuthContext();
  if (!context) {
    return NextResponse.json({ message: "Authentication required" }, { status: 401 });
  }
  if (!hasPermission(context, "MANAGE_PRODUCTS")) {
    return NextResponse.json({ message: "Permission denied" }, { status: 403 });
  }
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ message: "Invalid request body" }, { status: 400 });
  }
  const data = body as ProductBody;
  const name = typeof data.name === "string" ? data.name.trim() : "";
  const categoryId =
    typeof data.categoryId === "string" ? data.categoryId.trim() : "";
  const buyingPriceMinor =
    typeof data.buyingPriceMinor === "number" ? data.buyingPriceMinor : NaN;
  const sellingPriceMinor =
    typeof data.sellingPriceMinor === "number" ? data.sellingPriceMinor : NaN;
  const sku = typeof data.sku === "string" ? data.sku.trim() : "";
  const barcode =
    typeof data.barcode === "string" ? data.barcode.trim() : "";
  const quantity = typeof data.quantity === "number" ? data.quantity : 0;
  const lowStockLevel =
    typeof data.lowStockLevel === "number" ? data.lowStockLevel : 0;
  if (
    !name ||
    !mongoose.isValidObjectId(categoryId) ||
    !Number.isInteger(buyingPriceMinor) ||
    buyingPriceMinor < 0 ||
    !Number.isInteger(sellingPriceMinor) ||
    sellingPriceMinor < 0 ||
    !Number.isFinite(quantity) ||
    quantity < 0 ||
    !Number.isFinite(lowStockLevel) ||
    lowStockLevel < 0
  ) {
    return NextResponse.json({ message: "Invalid product data" }, { status: 400 });
  }
  await connectMongoose();
  const category = await CategoryModel.findOne({
    _id: categoryId,
    shopId: context.shop.id,
    isActive: true,
  }).lean();
  if (!category) {
    return NextResponse.json({ message: "Category not found" }, { status: 400 });
  }
  const session = await mongoose.startSession();
  let productId = "";
  try {
    await session.withTransaction(async () => {
      const [product] = await ProductModel.create(
        [
          {
            shopId: context.shop.id,
            categoryId,
            name,
            description:
              typeof data.description === "string" ? data.description.trim() : "",
            imageUrl:
              typeof data.imageUrl === "string" ? data.imageUrl.trim() : "",
            subcategory:
              typeof data.subcategory === "string" ? data.subcategory.trim() : "",
            ...(sku ? { sku } : {}),
            ...(barcode ? { barcode } : {}),
            buyingPriceMinor,
            sellingPriceMinor,
            quantity,
            unit:
              typeof data.unit === "string" && data.unit.trim()
                ? data.unit.trim()
                : "Pieces",
            lowStockLevel,
            status: "ACTIVE",
          },
        ],
        { session },
      );
      productId = product._id.toString();
      if (quantity > 0) {
        await StockMovementModel.create(
          [
            {
              shopId: context.shop.id,
              productId: product._id,
              userId: context.user.id,
              type: "OPENING_STOCK",
              quantity,
              previousQuantity: 0,
              newQuantity: quantity,
              reason: "Opening stock",
            },
          ],
          { session },
        );
      }
    });
    await session.endSession();
    return NextResponse.json(
      { product: { id: productId } },
      { status: 201 },
    );
  } catch (error) {
    await session.endSession();
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      return NextResponse.json({ message: "SKU or barcode already exists" }, { status: 409 });
    }
    console.error("Create product failed", error);
    return NextResponse.json({ message: "Unable to create product" }, { status: 500 });
  }
}
