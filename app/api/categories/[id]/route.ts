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
  if (!hasPermission(context, "MANAGE_CATEGORIES")) {
    return NextResponse.json({ message: "Permission denied" }, { status: 403 });
  }
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ message: "Invalid category" }, { status: 400 });
  }
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ message: "Invalid request body" }, { status: 400 });
  }
  const data = body as {
    name?: unknown;
    description?: unknown;
    parentCategoryId?: unknown;
    isActive?: unknown;
  };
  const update: Record<string, unknown> = {};
  if (typeof data.name === "string" && data.name.trim()) update.name = data.name.trim();
  if (typeof data.description === "string") update.description = data.description.trim();
  if (typeof data.isActive === "boolean") update.isActive = data.isActive;
  if (typeof data.parentCategoryId === "string") {
    const parentId = data.parentCategoryId.trim();
    if (parentId && !mongoose.isValidObjectId(parentId)) {
      return NextResponse.json({ message: "Invalid parent category" }, { status: 400 });
    }
    update.parentCategoryId = parentId || null;
    if (parentId) {
      await connectMongoose();
      const parent = await CategoryModel.findOne({
        _id: parentId,
        shopId: context.shop.id,
        isActive: true,
      }).lean();
      if (!parent || parentId === id) {
        return NextResponse.json(
          { message: "Invalid parent category" },
          { status: 400 },
        );
      }
    }
  }
  await connectMongoose();
  const category = await CategoryModel.findOneAndUpdate(
    { _id: id, shopId: context.shop.id },
    { $set: update },
    { new: true, runValidators: true },
  ).lean();
  if (!category) {
    return NextResponse.json({ message: "Category not found" }, { status: 404 });
  }
  return NextResponse.json({ category });
}

export async function DELETE(_request: Request, { params }: Params) {
  const context = await getAuthContext();
  if (!context) {
    return NextResponse.json({ message: "Authentication required" }, { status: 401 });
  }
  if (!hasPermission(context, "MANAGE_CATEGORIES")) {
    return NextResponse.json({ message: "Permission denied" }, { status: 403 });
  }
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ message: "Invalid category" }, { status: 400 });
  }
  await connectMongoose();
  const productCount = await ProductModel.countDocuments({
    shopId: context.shop.id,
    categoryId: id,
  });
  if (productCount > 0) {
    return NextResponse.json(
      { message: "Reassign or remove products before deleting this category" },
      { status: 409 },
    );
  }
  const category = await CategoryModel.findOneAndDelete({
    _id: id,
    shopId: context.shop.id,
  }).lean();
  if (!category) {
    return NextResponse.json({ message: "Category not found" }, { status: 404 });
  }
  await CategoryModel.updateMany(
    { shopId: context.shop.id, parentCategoryId: id },
    { $set: { parentCategoryId: null } },
  );
  return NextResponse.json({ message: "Category deleted" });
}
