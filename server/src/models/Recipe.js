import mongoose from "mongoose";

const ingredientSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Tên nguyên liệu không được trống"],
      trim: true,
      lowercase: true,
    },
    quantity: {
      type: Number,
      required: [true, "Số lượng nguyên liệu phải là số"],
      min: [0.01, "Số lượng phải lớn hơn 0"],
    },
    unit: {
      type: String,
      required: [true, "Đơn vị tính không được trống"],
    },
  },
  { _id: false },
);

const stepSchema = new mongoose.Schema(
  {
    stepNumber: {
      type: Number,
      required: true,
    },
    instruction: {
      type: String,
      required: [true, "Nội dung bước làm không được trống"],
      trim: true,
    },
  },
  { _id: false },
);

const recipeSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Vui lòng nhập tên công thức"],
      trim: true,
    },
    description: {
      type: String,
      required: [true, "Vui lòng nhập mô tả món ăn"],
      trim: true,
    },
    imageUrl: {
      type: String,
      required: [true, "Vui lòng cung cấp hình ảnh món ăn"],
    },
    cookingTime: {
      type: Number,
      required: [true, "Vui lòng nhập thời gian nấu (phút)"],
      min: [1, "Thời gian nấu tối thiểu 1 phút"],
    },
    difficulty: {
      type: String,
      enum: ["Dễ", "Trung bình", "Khó"],
      default: "Dễ",
    },
    category: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: [true, "Vui lòng chọn loại món"],
    },
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    ingredients: {
      type: [ingredientSchema],
      validate: [(val) => val.length > 0, "Phải có ít nhất 1 nguyên liệu"],
    },
    steps: {
      type: [stepSchema],
      validate: [(val) => val.length > 0, "Phải có ít nhất 1 bước thực hiện"],
    },
    averageRating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
    },
  },
  { timestamps: true },
);

recipeSchema.index({ status: 1, "ingredients.name": 1 });
export default mongoose.model("Recipe", recipeSchema);
