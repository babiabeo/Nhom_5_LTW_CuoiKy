import mongoose from "mongoose";

const dayMealsSchema = new mongoose.Schema(
  {
    breakfast: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Recipe",
      default: null,
    },
    lunch: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Recipe",
      default: null,
    },
    dinner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Recipe",
      default: null,
    },
  },
  { _id: false },
);

const mealPlanSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      unique: true,
    },
    days: {
      mon: { type: dayMealsSchema, default: () => ({}) },
      tue: { type: dayMealsSchema, default: () => ({}) },
      wed: { type: dayMealsSchema, default: () => ({}) },
      thu: { type: dayMealsSchema, default: () => ({}) },
      fri: { type: dayMealsSchema, default: () => ({}) },
      sat: { type: dayMealsSchema, default: () => ({}) },
      sun: { type: dayMealsSchema, default: () => ({}) },
    },
  },
  { timestamps: true },
);

export default mongoose.model("MealPlan", mealPlanSchema);
