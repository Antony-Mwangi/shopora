import mongoose, { Model, Schema } from "mongoose";

export type ProductStatus = "ACTIVE" | "INACTIVE";

export interface IProduct {
  shopId: mongoose.Types.ObjectId;
  categoryId: mongoose.Types.ObjectId;
  name: string;
  description?: string;
  imageUrl?: string;
  subcategory?: string;
  sku?: string;
  barcode?: string;
  buyingPriceMinor: number;
  sellingPriceMinor: number;
  quantity: number;
  unit: string;
  lowStockLevel: number;
  status: ProductStatus;
  createdAt: Date;
  updatedAt: Date;
}

const productSchema = new Schema<IProduct>(
  {
    shopId: {
      type: Schema.Types.ObjectId,
      ref: "Shop",
      required: true,
      index: true,
    },
    categoryId: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    imageUrl: { type: String, trim: true },
    subcategory: { type: String, trim: true },
    sku: { type: String, trim: true },
    barcode: { type: String, trim: true },
    buyingPriceMinor: { type: Number, required: true, min: 0 },
    sellingPriceMinor: { type: Number, required: true, min: 0 },
    quantity: { type: Number, required: true, min: 0, default: 0 },
    unit: { type: String, required: true, default: "Pieces" },
    lowStockLevel: { type: Number, required: true, min: 0, default: 0 },
    status: {
      type: String,
      enum: ["ACTIVE", "INACTIVE"],
      default: "ACTIVE",
    },
  },
  { timestamps: true },
);

productSchema.index({ shopId: 1, name: 1 });
productSchema.index({ shopId: 1, categoryId: 1 });
productSchema.index({ shopId: 1, status: 1, quantity: 1 });
productSchema.index(
  { shopId: 1, sku: 1 },
  {
    unique: true,
    partialFilterExpression: {
      sku: { $type: "string", $gt: "" },
    },
  },
);
productSchema.index({ shopId: 1, barcode: 1 }, {
  unique: true,
  partialFilterExpression: {
    barcode: { $type: "string", $gt: "" },
  },
});

export const ProductModel =
  (mongoose.models.Product as Model<IProduct>) ??
  mongoose.model<IProduct>("Product", productSchema);
