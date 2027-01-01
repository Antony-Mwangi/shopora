import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { getAuthenticatedUserId } from "@/lib/auth";
import { connectMongoose } from "@/lib/mongoose";
import { MembershipModel } from "@/models/Membership";
import { ShopModel } from "@/models/Shop";

type OnboardingBody = {
  shopName?: unknown;
};

export async function POST(request: Request) {
  try {
    const userId = await getAuthenticatedUserId();
    if (!userId) {
      return NextResponse.json(
        { message: "Authentication required" },
        { status: 401 },
      );
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { message: "Invalid request body" },
        { status: 400 },
      );
    }
    const data = body as OnboardingBody;
    const shopName =
      typeof data.shopName === "string" ? data.shopName.trim() : "";
    if (!shopName) {
      return NextResponse.json(
        { message: "Shop name is required" },
        { status: 400 },
      );
    }

    await connectMongoose();
    const existingMembership = await MembershipModel.findOne({
      userId,
      status: "ACTIVE",
    }).lean();
    if (existingMembership) {
      return NextResponse.json(
        { message: "This account already belongs to a shop" },
        { status: 409 },
      );
    }

    const session = await mongoose.startSession();
    let shopId = "";
    await session.withTransaction(async () => {
      const [shop] = await ShopModel.create(
        [
          {
            name: shopName,
            currency: "KES",
            timezone: "Africa/Nairobi",
            ownerUserId: userId,
          },
        ],
        { session },
      );
      shopId = shop._id.toString();
      await MembershipModel.create(
        [
          {
            userId,
            shopId: shop._id,
            role: "OWNER",
            status: "ACTIVE",
          },
        ],
        { session },
      );
    });
    await session.endSession();

    return NextResponse.json(
      { message: "Shop created", shop: { id: shopId, name: shopName } },
      { status: 201 },
    );
  } catch (error) {
    console.error("Shop onboarding failed", error);
    return NextResponse.json(
      { message: "Unable to create shop" },
      { status: 500 },
    );
  }
}
