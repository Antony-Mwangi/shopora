import { NextResponse } from "next/server";
import { getAuthContext } from "@/lib/auth";
import { connectMongoose } from "@/lib/mongoose";
import { hasPermission } from "@/lib/permissions";
import { MembershipModel } from "@/models/Membership";
import type { MembershipRole } from "@/models/Membership";
import { UserModel } from "@/models/User";

export async function GET() {
  const context = await getAuthContext();
  if (!context) {
    return NextResponse.json({ message: "Authentication required" }, { status: 401 });
  }
  if (!hasPermission(context, "MANAGE_STAFF")) {
    return NextResponse.json({ message: "Permission denied" }, { status: 403 });
  }
  await connectMongoose();
  const memberships = await MembershipModel.find({
    shopId: context.shop.id,
  })
    .sort({ createdAt: 1 })
    .lean();
  const users = await UserModel.find({
    _id: { $in: memberships.map((membership) => membership.userId) },
  }).lean();
  const userMap = new Map(users.map((user) => [user._id.toString(), user]));
  return NextResponse.json({
    staff: memberships.map((membership) => {
      const user = userMap.get(membership.userId.toString());
      return {
        id: membership._id.toString(),
        userId: membership.userId.toString(),
        name: user?.name ?? "Unknown user",
        email: user?.email ?? "",
        role: membership.role,
        status: membership.status,
      };
    }),
  });
}

export async function POST(request: Request) {
  const context = await getAuthContext();
  if (!context) {
    return NextResponse.json({ message: "Authentication required" }, { status: 401 });
  }
  if (!hasPermission(context, "MANAGE_STAFF")) {
    return NextResponse.json({ message: "Permission denied" }, { status: 403 });
  }
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== "object") {
    return NextResponse.json({ message: "Invalid request body" }, { status: 400 });
  }
  const data = body as { email?: unknown; role?: unknown };
  const email =
    typeof data.email === "string" ? data.email.trim().toLowerCase() : "";
  const role =
    typeof data.role === "string" ? data.role : "";
  if (
    !email ||
    !["MANAGER", "CASHIER", "STOREKEEPER"].includes(role)
  ) {
    return NextResponse.json({ message: "Valid email and role required" }, { status: 400 });
  }
  await connectMongoose();
  const user = await UserModel.findOne({ email }).lean();
  if (!user) {
    return NextResponse.json(
      {
        message:
          "No Shopora account uses this email. The employee must register first.",
      },
      { status: 404 },
    );
  }
  const existingMembership = await MembershipModel.findOne({
    userId: user._id,
    status: "ACTIVE",
  }).lean();
  if (existingMembership) {
    return NextResponse.json(
      { message: "This account already belongs to an active shop" },
      { status: 409 },
    );
  }
  const existingShopMembership = await MembershipModel.findOne({
    userId: user._id,
    shopId: context.shop.id,
  }).lean();
  if (existingShopMembership) {
    await MembershipModel.updateOne(
      { _id: existingShopMembership._id },
      { $set: { role: role as MembershipRole, status: "ACTIVE" } },
    );
  } else {
    await MembershipModel.create({
      userId: user._id,
      shopId: context.shop.id,
      role: role as MembershipRole,
      status: "ACTIVE",
    });
  }
  return NextResponse.json({ message: "Staff member added" }, { status: 201 });
}
