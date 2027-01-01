import mongoose, { Model, Schema } from "mongoose";

export type MembershipRole = "OWNER" | "MANAGER" | "CASHIER" | "STOREKEEPER";

export interface IMembership {
  userId: mongoose.Types.ObjectId;
  shopId: mongoose.Types.ObjectId;
  role: MembershipRole;
  status: "ACTIVE" | "INVITED" | "SUSPENDED";
  createdAt: Date;
  updatedAt: Date;
}

const membershipSchema = new Schema<IMembership>(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    shopId: {
      type: Schema.Types.ObjectId,
      ref: "Shop",
      required: true,
      index: true,
    },
    role: {
      type: String,
      enum: ["OWNER", "MANAGER", "CASHIER", "STOREKEEPER"],
      default: "OWNER",
    },
    status: {
      type: String,
      enum: ["ACTIVE", "INVITED", "SUSPENDED"],
      default: "ACTIVE",
    },
  },
  { timestamps: true },
);

membershipSchema.index({ userId: 1, shopId: 1 }, { unique: true });
membershipSchema.index({ shopId: 1, role: 1 });
membershipSchema.index(
  { userId: 1 },
  {
    unique: true,
    partialFilterExpression: { status: "ACTIVE" },
  },
);

export const MembershipModel =
  (mongoose.models.Membership as Model<IMembership>) ??
  mongoose.model<IMembership>("Membership", membershipSchema);
