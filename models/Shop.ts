import mongoose, { Model, Schema } from "mongoose";

export interface IShop {
  name: string;
  description?: string;
  businessType?: string;
  phone?: string;
  email?: string;
  location?: string;
  logoUrl?: string;
  currency: string;
  timezone: string;
  ownerUserId: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const shopSchema = new Schema<IShop>(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    businessType: { type: String, trim: true },
    phone: { type: String, trim: true },
    email: { type: String, lowercase: true, trim: true },
    location: { type: String, trim: true },
    logoUrl: { type: String, trim: true },
    currency: { type: String, default: "KES" },
    timezone: { type: String, default: "Africa/Nairobi" },
    ownerUserId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
  },
  { timestamps: true },
);

shopSchema.index({ ownerUserId: 1, name: 1 });

export const ShopModel =
  (mongoose.models.Shop as Model<IShop>) ??
  mongoose.model<IShop>("Shop", shopSchema);
