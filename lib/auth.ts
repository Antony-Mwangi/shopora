import { cookies } from "next/headers";
import jwt from "jsonwebtoken";
import { connectMongoose } from "@/lib/mongoose";
import { MembershipModel } from "@/models/Membership";
import { ShopModel } from "@/models/Shop";
import { UserModel } from "@/models/User";

export type AuthContext = {
  user: {
    id: string;
    name: string;
    email: string;
  };
  membership: {
    id: string;
    role: "OWNER" | "MANAGER" | "CASHIER" | "STOREKEEPER";
  };
  shop: {
    id: string;
    name: string;
    currency: string;
    timezone: string;
  };
};

type JwtPayload = {
  userId: string;
  email: string;
  name: string;
};

export async function getAuthContext(): Promise<AuthContext | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;
  const secret = process.env.JWT_SECRET;

  if (!token || !secret) {
    return null;
  }

  let payload: JwtPayload;
  try {
    payload = jwt.verify(token, secret) as JwtPayload;
  } catch {
    return null;
  }

  await connectMongoose();
  const user = await UserModel.findById(payload.userId).lean();
  if (!user) {
    return null;
  }

  const membership = await MembershipModel.findOne({
    userId: user._id,
    status: "ACTIVE",
  }).lean();
  if (!membership) {
    return null;
  }

  const shop = await ShopModel.findById(membership.shopId).lean();
  if (!shop) {
    return null;
  }

  return {
    user: {
      id: user._id.toString(),
      name: user.name,
      email: user.email,
    },
    membership: {
      id: membership._id.toString(),
      role: membership.role,
    },
    shop: {
      id: shop._id.toString(),
      name: shop.name,
      currency: shop.currency,
      timezone: shop.timezone,
    },
  };
}

export async function getAuthenticatedUserId(): Promise<string | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;
  const secret = process.env.JWT_SECRET;
  if (!token || !secret) {
    return null;
  }

  try {
    const payload = jwt.verify(token, secret) as JwtPayload;
    return payload.userId;
  } catch {
    return null;
  }
}
