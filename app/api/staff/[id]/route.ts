import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth";
import { connectMongoose } from "@/lib/mongoose";
import { hasPermission } from "@/lib/permissions";
import { MembershipModel } from "@/models/Membership";

type Params = { params: Promise<{ id: string }> };

export async function PUT(request: Request, { params }: Params) {
  const context = await getAuthContext();
  if (!context) {
    return NextResponse.json({ message: "Authentication required" }, { status: 401 });
  }
  if (!hasPermission(context, "MANAGE_STAFF")) {
    return NextResponse.json({ message: "Permission denied" }, { status: 403 });
  }
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ message: "Invalid staff member" }, { status: 400 });
  }
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ message: "Invalid request body" }, { status: 400 });
  }
  const data = body as { role?: unknown; status?: unknown };
  const role = typeof data.role === "string" ? data.role : "";
  const status = typeof data.status === "string" ? data.status : "";
  if (
    !["MANAGER", "CASHIER", "STOREKEEPER"].includes(role) ||
    !["ACTIVE", "SUSPENDED"].includes(status)
  ) {
    return NextResponse.json({ message: "Invalid role or status" }, { status: 400 });
  }
  await connectMongoose();
  const membership = await MembershipModel.findOne({
    _id: id,
    shopId: context.shop.id,
    role: { $ne: "OWNER" },
  }).lean();
  if (!membership) {
    return NextResponse.json({ message: "Staff member not found" }, { status: 404 });
  }
  await MembershipModel.updateOne(
    { _id: id, shopId: context.shop.id },
    { $set: { role, status } },
  );
  return NextResponse.json({ message: "Staff member updated" });
}

export async function DELETE(_request: Request, { params }: Params) {
  const context = await getAuthContext();
  if (!context) {
    return NextResponse.json({ message: "Authentication required" }, { status: 401 });
  }
  if (!hasPermission(context, "MANAGE_STAFF")) {
    return NextResponse.json({ message: "Permission denied" }, { status: 403 });
  }
  const { id } = await params;
  if (!mongoose.isValidObjectId(id)) {
    return NextResponse.json({ message: "Invalid staff member" }, { status: 400 });
  }
  await connectMongoose();
  const membership = await MembershipModel.findOne({
    _id: id,
    shopId: context.shop.id,
    role: { $ne: "OWNER" },
  }).lean();
  if (!membership) {
    return NextResponse.json({ message: "Staff member not found" }, { status: 404 });
  }
  await MembershipModel.updateOne(
    { _id: id, shopId: context.shop.id },
    { $set: { status: "SUSPENDED" } },
  );
  return NextResponse.json({ message: "Staff access suspended" });
}
