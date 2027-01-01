import { NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth";
import { connectMongoose } from "@/lib/mongoose";
import { hasPermission } from "@/lib/permissions";
import { ShopModel } from "@/models/Shop";

export async function GET() {
  const context = await getAuthContext();
  if (!context) {
    return NextResponse.json({ message: "Authentication required" }, { status: 401 });
  }
  await connectMongoose();
  const shop = await ShopModel.findById(context.shop.id).lean();
  if (!shop) {
    return NextResponse.json({ message: "Shop not found" }, { status: 404 });
  }
  return NextResponse.json({
    shop: {
      id: shop._id.toString(),
      name: shop.name,
      description: shop.description ?? "",
      businessType: shop.businessType ?? "",
      phone: shop.phone ?? "",
      email: shop.email ?? "",
      location: shop.location ?? "",
      logoUrl: shop.logoUrl ?? "",
      currency: shop.currency,
      timezone: shop.timezone,
    },
  });
}

export async function PUT(request: Request) {
  const context = await getAuthContext();
  if (!context) {
    return NextResponse.json({ message: "Authentication required" }, { status: 401 });
  }
  if (!hasPermission(context, "MANAGE_SETTINGS")) {
    return NextResponse.json({ message: "Permission denied" }, { status: 403 });
  }
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ message: "Invalid request body" }, { status: 400 });
  }
  const data = body as Record<string, unknown>;
  const update: Record<string, unknown> = {};
  const fields = [
    "name",
    "description",
    "businessType",
    "phone",
    "email",
    "location",
    "logoUrl",
    "currency",
    "timezone",
  ];
  for (const field of fields) {
    if (typeof data[field] === "string") update[field] = data[field].trim();
  }
  if (typeof update.name === "string" && !update.name) {
    return NextResponse.json({ message: "Shop name is required" }, { status: 400 });
  }
  if (typeof update.email === "string" && update.email) {
    update.email = update.email.toLowerCase();
  }
  await connectMongoose();
  const shop = await ShopModel.findOneAndUpdate(
    { _id: context.shop.id },
    { $set: update },
    { new: true, runValidators: true },
  ).lean();
  if (!shop) {
    return NextResponse.json({ message: "Shop not found" }, { status: 404 });
  }
  return NextResponse.json({ message: "Shop settings saved" });
}
