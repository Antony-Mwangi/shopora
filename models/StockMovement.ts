import mongoose, { Model, Schema } from "mongoose";

export type StockMovementType =
  | "OPENING_STOCK"
  | "STOCK_IN"
  | "STOCK_ADJUSTMENT"
  | "DAMAGED"
  | "LOST"
  | "SALE";

export interface IStockMovement {
  shopId: mongoose.Types.ObjectId;
  productId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  type: StockMovementType;
  quantity: number;
  previousQuantity: number;
  newQuantity: number;
  reason?: string;
  createdAt: Date;
  updatedAt: Date;
}

const stockMovementSchema = new Schema<IStockMovement>(
  {
    shopId: {
      type: Schema.Types.ObjectId,
      ref: "Shop",
      required: true,
      index: true,
    },
    productId: {
      type: Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      index: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    type: {
      type: String,
      enum: [
        "OPENING_STOCK",
        "STOCK_IN",
        "STOCK_ADJUSTMENT",
        "DAMAGED",
        "LOST",
        "SALE",
      ],
      required: true,
    },
    quantity: { type: Number, required: true },
    previousQuantity: { type: Number, required: true, min: 0 },
    newQuantity: { type: Number, required: true, min: 0 },
    reason: { type: String, trim: true },
  },
  { timestamps: true },
);

stockMovementSchema.index({ shopId: 1, productId: 1, createdAt: -1 });
stockMovementSchema.index({ shopId: 1, createdAt: -1 });

export const StockMovementModel =
  (mongoose.models.StockMovement as Model<IStockMovement>) ??
  mongoose.model<IStockMovement>("StockMovement", stockMovementSchema);
