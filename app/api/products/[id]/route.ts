import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth";
import { connectMongoose } from "@/lib/mongoose";
import { hasPermission } from "@/lib/permissions";
import { CategoryModel } from "@/models/Category";
import { ProductModel } from "@/models/Product";

type Params = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: Params) {
  const context = await getAuthContext();
  if (!context) {
    return NextResponse.json({ message: "Authentication required" }, { status: 401 });
  }
  if (!hasPermission(context, "MANAGE_PRODUCTS")) {
    return NextResponse.json({ message: "Permission denied" }, { status: 403 });
  }
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ message: "Invalid product" }, { status: 400 });
  }
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ message: "Invalid request body" }, { status: 400 });
  }
  const data = body as Record<string, unknown>;
  const update: Record<string, unknown> = {};
  const stringFields = [
    "name",
    "description",
    "imageUrl",
    "subcategory",
    "sku",
    "barcode",
    "unit",
  ];
  for (const field of stringFields) {
    if (typeof data[field] === "string") update[field] = data[field].trim();
  }
  for (const field of ["buyingPriceMinor", "sellingPriceMinor", "lowStockLevel"]) {
    if (typeof data[field] === "number") {
      if (!Number.isInteger(data[field]) || data[field] < 0) {
        return NextResponse.json({ message: `Invalid ${field}` }, { status: 400 });
      }
      update[field] = data[field];
    }
  }
  if (typeof data.status === "string" && ["ACTIVE", "INACTIVE"].includes(data.status)) {
    update.status = data.status;
  }
  if (typeof data.categoryId === "string") {
    if (!mongoose.isValidObjectId(data.categoryId)) {
      return NextResponse.json({ message: "Invalid category" }, { status: 400 });
    }
    await connectMongoose();
    const category = await CategoryModel.findOne({
      _id: data.categoryId,
      shopId: context.shop.id,
      isActive: true,
    }).lean();
    if (!category) {
      return NextResponse.json({ message: "Category not found" }, { status: 400 });
    }
    update.categoryId = data.categoryId;
  }
  await connectMongoose();
  const product = await ProductModel.findOneAndUpdate(
    { _id: id, shopId: context.shop.id },
    { $set: update },
    { new: true, runValidators: true },
  ).lean();
  if (!product) {
    return NextResponse.json({ message: "Product not found" }, { status: 404 });
  }
  return NextResponse.json({ product });
}

export async function DELETE(_request: Request, { params }: Params) {
  const context = await getAuthContext();
  if (!context) {
    return NextResponse.json({ message: "Authentication required" }, { status: 401 });
  }
  if (!hasPermission(context, "MANAGE_PRODUCTS")) {
    return NextResponse.json({ message: "Permission denied" }, { status: 403 });
  }
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ message: "Invalid product" }, { status: 400 });
  }
  await connectMongoose();
  const product = await ProductModel.findOneAndUpdate(
    { _id: id, shopId: context.shop.id },
    { $set: { status: "INACTIVE" } },
    { new: true },
  ).lean();
  if (!product) {
    return NextResponse.json({ message: "Product not found" }, { status: 404 });
  }
  return NextResponse.json({ message: "Product deactivated" });
}
