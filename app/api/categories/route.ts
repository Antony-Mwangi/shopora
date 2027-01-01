import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth";
import { connectMongoose } from "@/lib/mongoose";
import { hasPermission } from "@/lib/permissions";
import { CategoryModel } from "@/models/Category";

export async function GET(request: Request) {
  const context = await getAuthContext();
  if (!context) {
    return NextResponse.json({ message: "Authentication required" }, { status: 401 });
  }
  await connectMongoose();
  const url = new URL(request.url);
  const search = url.searchParams.get("search")?.trim() ?? "";
  const active = url.searchParams.get("active");
  const query: Record<string, unknown> = { shopId: context.shop.id };
  if (search) query.name = { $regex: search, $options: "i" };
  if (active === "true") query.isActive = true;
  if (active === "false") query.isActive = false;
  const categories = await CategoryModel.find(query)
    .sort({ name: 1 })
    .lean();
  return NextResponse.json({ categories });
}

export async function POST(request: Request) {
  const context = await getAuthContext();
  if (!context) {
    return NextResponse.json({ message: "Authentication required" }, { status: 401 });
  }
  if (!hasPermission(context, "MANAGE_CATEGORIES")) {
    return NextResponse.json({ message: "Permission denied" }, { status: 403 });
  }
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ message: "Invalid request body" }, { status: 400 });
  }
  const data = body as {
    name?: unknown;
    description?: unknown;
    parentCategoryId?: unknown;
  };
  const name = typeof data.name === "string" ? data.name.trim() : "";
  const description =
    typeof data.description === "string" ? data.description.trim() : "";
  const parentCategoryId =
    typeof data.parentCategoryId === "string"
      ? data.parentCategoryId.trim()
      : "";
  if (!name) {
    return NextResponse.json({ message: "Category name is required" }, { status: 400 });
  }
  await connectMongoose();
  if (parentCategoryId) {
    if (!mongoose.isValidObjectId(parentCategoryId)) {
      return NextResponse.json({ message: "Invalid parent category" }, { status: 400 });
    }
    const parent = await CategoryModel.findOne({
      _id: parentCategoryId,
      shopId: context.shop.id,
      isActive: true,
    }).lean();
    if (!parent) {
      return NextResponse.json({ message: "Parent category not found" }, { status: 400 });
    }
  }
  try {
    const category = await CategoryModel.create({
      shopId: context.shop.id,
      name,
      description,
      parentCategoryId: parentCategoryId || null,
      isActive: true,
    });
    return NextResponse.json({ category }, { status: 201 });
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      return NextResponse.json({ message: "Category name already exists" }, { status: 409 });
    }
    console.error("Create category failed", error);
    return NextResponse.json({ message: "Unable to create category" }, { status: 500 });
  }
}
