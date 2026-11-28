import mongoose from "mongoose";

const reviewSchema = new mongoose.Schema(
  {
    recipeId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Recipe",
      required: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    rating: {
      type: Number,
      required: [true, "Vui lòng chọn số sao đánh giá"],
      min: [1, "Đánh giá tối thiểu 1 sao"],
      max: [5, "Đánh giá tối đa 5 sao"],
    },
    comment: {
      type: String,
      trim: true,
      default: "",
    },
    isHidden: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true },
);

reviewSchema.index({ recipeId: 1, userId: 1 }, { unique: true });

export default mongoose.model("Review", reviewSchema);
