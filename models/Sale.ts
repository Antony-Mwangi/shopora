import mongoose, { Model, Schema } from "mongoose";

export type PaymentMethod = "CASH" | "M_PESA" | "BANK_TRANSFER" | "OTHER";

export interface ISaleItem {
  productId: mongoose.Types.ObjectId;
  productName: string;
  sku?: string;
  quantity: number;
  sellingPriceMinor: number;
  buyingPriceMinor: number;
  subtotalMinor: number;
}

export interface ISale {
  shopId: mongoose.Types.ObjectId;
  recordedByUserId: mongoose.Types.ObjectId;
  receiptNumber: string;
  idempotencyKey: string;
  items: ISaleItem[];
  discountMinor: number;
  totalMinor: number;
  paymentMethod: PaymentMethod;
  status: "COMPLETED" | "VOIDED";
  createdAt: Date;
  updatedAt: Date;
}

const saleItemSchema = new Schema<ISaleItem>(
  {
    productId: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    productName: { type: String, required: true },
    sku: { type: String },
    quantity: { type: Number, required: true, min: 0.000001 },
    sellingPriceMinor: { type: Number, required: true, min: 0 },
    buyingPriceMinor: { type: Number, required: true, min: 0 },
    subtotalMinor: { type: Number, required: true, min: 0 },
  },
  { _id: false },
);

const saleSchema = new Schema<ISale>(
  {
    shopId: {
      type: Schema.Types.ObjectId,
      ref: "Shop",
      required: true,
      index: true,
    },
    recordedByUserId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    receiptNumber: { type: String, required: true, unique: true },
    idempotencyKey: { type: String, required: true },
    items: { type: [saleItemSchema], required: true },
    discountMinor: { type: Number, required: true, min: 0, default: 0 },
    totalMinor: { type: Number, required: true, min: 0 },
    paymentMethod: {
      type: String,
      enum: ["CASH", "M_PESA", "BANK_TRANSFER", "OTHER"],
      required: true,
    },
    status: {
      type: String,
      enum: ["COMPLETED", "VOIDED"],
      default: "COMPLETED",
    },
  },
  { timestamps: true },
);

saleSchema.index({ shopId: 1, idempotencyKey: 1 }, { unique: true });
saleSchema.index({ shopId: 1, createdAt: -1 });
saleSchema.index({ shopId: 1, paymentMethod: 1, createdAt: -1 });

export const SaleModel =
  (mongoose.models.Sale as Model<ISale>) ??
  mongoose.model<ISale>("Sale", saleSchema);
