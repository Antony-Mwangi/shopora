import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";
import { NextResponse } from "next/server";
import { connectMongoose } from "@/lib/mongoose";
import { MembershipModel } from "@/models/Membership";
import { ShopModel } from "@/models/Shop";
import { UserModel } from "@/models/User";

type RegisterBody = {
  name?: unknown;
  email?: unknown;
  password?: unknown;
};

export async function POST(request: Request) {
  try {
    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object") {
      return NextResponse.json(
        { message: "Invalid request body" },
        { status: 400 },
      );
    }
    const data = body as RegisterBody;
    const name = typeof data.name === "string" ? data.name.trim() : "";
    const email =
      typeof data.email === "string" ? data.email.trim().toLowerCase() : "";
    const password =
      typeof data.password === "string" ? data.password : "";

    if (!name || !email || !password) {
      return NextResponse.json(
        { message: "Name, email and password are required" },
        { status: 400 },
      );
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json(
        { message: "Enter a valid email address" },
        { status: 400 },
      );
    }

    if (password.length < 8) {
      return NextResponse.json(
        { message: "Password must be at least 8 characters" },
        { status: 400 },
      );
    }

    const secret = process.env.JWT_SECRET;
    if (!secret) {
      throw new Error("JWT_SECRET is not configured");
    }

    const passwordHash = await bcrypt.hash(password, 12);
    await connectMongoose();
    const session = await mongoose.startSession();
    let userId = "";
    let shopId = "";

    await session.withTransaction(async () => {
      const [user] = await UserModel.create(
        [{ name, email, passwordHash }],
        { session },
      );
      userId = user._id.toString();
      const [shop] = await ShopModel.create(
        [
          {
            name: `${name}'s Shop`,
            currency: "KES",
            timezone: "Africa/Nairobi",
            ownerUserId: user._id,
          },
        ],
        { session },
      );
      shopId = shop._id.toString();
      await MembershipModel.create(
        [
          {
            userId: user._id,
            shopId: shop._id,
            role: "OWNER",
            status: "ACTIVE",
          },
        ],
        { session },
      );
    });
    await session.endSession();

    const token = jwt.sign(
      { userId, email, name },
      secret,
      { expiresIn: "7d" },
    );

    const response = NextResponse.json(
      {
        message: "Account created successfully",
        user: { id: userId, name, email },
        shop: { id: shopId, name: `${name}'s Shop` },
      },
      { status: 201 },
    );

    response.cookies.set("auth_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    if (
      typeof error === "object" &&
      error !== null &&
      "code" in error &&
      error.code === 11000
    ) {
      return NextResponse.json(
        { message: "An account with this email already exists" },
        { status: 409 },
      );
    }

    console.error("Registration failed", error);
    return NextResponse.json(
      { message: "Unable to create account" },
      { status: 500 },
    );
  }
}
