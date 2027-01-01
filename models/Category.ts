import mongoose, { Model, Schema } from "mongoose";

export interface ICategory {
  shopId: mongoose.Types.ObjectId;
  name: string;
  description?: string;
  parentCategoryId?: mongoose.Types.ObjectId | null;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const categorySchema = new Schema<ICategory>(
  {
    shopId: {
      type: Schema.Types.ObjectId,
      ref: "Shop",
      required: true,
      index: true,
    },
    name: { type: String, required: true, trim: true },
    description: { type: String, trim: true },
    parentCategoryId: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      default: null,
      index: true,
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true },
);

categorySchema.index({ shopId: 1, name: 1 }, { unique: true });
categorySchema.index({ shopId: 1, isActive: 1, name: 1 });

export const CategoryModel =
  (mongoose.models.Category as Model<ICategory>) ??
  mongoose.model<ICategory>("Category", categorySchema);
