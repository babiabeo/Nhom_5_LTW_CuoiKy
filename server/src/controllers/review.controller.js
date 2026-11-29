import mongoose from "mongoose";

import Review from "../models/Review.js";
import Recipe from "../models/Recipe.js";
import { successJson, errJson } from "../utils/json.js";

async function recalculateRecipeRating(recipeId) {
  const stats = await Review.aggregate([
    {
      $match: {
        recipeId: new mongoose.Types.ObjectId(recipeId),
        isHidden: false,
      },
    },
    {
      $group: {
        _id: "$recipeId",
        reviewCount: { $sum: 1 },
        averageRating: { $avg: "$rating" },
      },
    },
  ]);

  const reviewCount = stats.length > 0 ? stats[0].reviewCount : 0;
  const averageRating =
    stats.length > 0 ? Math.round(stats[0].averageRating * 10) / 10 : 0;

  await Recipe.findByIdAndUpdate(recipeId, {
    $set: { reviewCount, averageRating },
  });
}

export async function getRecipeReviews(req, res, next) {
  try {
    const { id } = req.params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json(errJson("ID công thức không hợp lệ"));
    }

    const filter = { recipeId: id };
    if (req.user?.role !== "admin" || req.query.includeHidden !== "true") {
      filter.isHidden = false;
    }

    const reviews = await Review.find(filter)
      .populate("userId", "name")
      .sort({ createdAt: -1 })
      .lean();

    return res.status(200).json(successJson(reviews));
  } catch (error) {
    next(error);
  }
}

export async function createRecipeReview(req, res, next) {
  try {
    const { id } = req.params;
    const { rating, comment } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json(errJson("ID công thức không hợp lệ"));
    }

    const recipe = await Recipe.findById(id).select("author status").lean();
    if (!recipe || recipe.status !== "approved") {
      return res
        .status(404)
        .json(errJson("Không tìm thấy công thức hợp lệ để đánh giá"));
    }

    if (recipe.author.toString() === req.user.id) {
      return res
        .status(403)
        .json(errJson("Bạn không thể tự đánh giá công thức của chính mình"));
    }

    const oldReview = await Review.findOne({
      recipeId: id,
      userId: req.user.id,
    }).lean();
    if (oldReview) {
      return res.status(409).json(errJson("Bạn đã từng đánh giá món ăn này"));
    }

    const numRating = Number(rating);
    if (!Number.isInteger(numRating) || numRating < 1 || numRating > 5) {
      return res
        .status(400)
        .json(errJson("Số sao đánh giá phải là số nguyên từ 1 đến 5"));
    }

    const newReview = await Review.create({
      recipeId: id,
      userId: req.user.id,
      rating: numRating,
      comment: comment ? String(comment).trim() : "",
    });

    await recalculateRecipeRating(id);
    await newReview.populate("userId", "name");

    return res.status(201).json(successJson(newReview));
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json(errJson("Bạn đã đánh giá công thức này rồi"));
    }
    if (error.name === "ValidationError") {
      const firstMsg =
        Object.values(error.errors)[0]?.message ||
        "Dữ liệu đánh giá không hợp lệ";
      return res.status(400).json(errJson(firstMsg));
    }
    next(error);
  }
}

export async function toggleReviewVisibility(req, res, next) {
  try {
    const { id, reviewId } = req.params;

    if (
      !mongoose.Types.ObjectId.isValid(id) ||
      !mongoose.Types.ObjectId.isValid(reviewId)
    ) {
      return res.status(400).json(errJson("ID không hợp lệ"));
    }

    const review = await Review.findOne({ _id: reviewId, recipeId: id });
    if (!review) {
      return res.status(404).json(errJson("Không tìm thấy đánh giá"));
    }

    review.isHidden =
      typeof req.body.isHidden === "boolean"
        ? req.body.isHidden
        : !review.isHidden;
    await review.save();

    await recalculateRecipeRating(id);
    await review.populate("userId", "name");

    return res.status(200).json(successJson(review));
  } catch (error) {
    next(error);
  }
}

export async function deleteRecipeReview(req, res, next) {
  try {
    const { id, reviewId } = req.params;

    if (
      !mongoose.Types.ObjectId.isValid(id) ||
      !mongoose.Types.ObjectId.isValid(reviewId)
    ) {
      return res.status(400).json(errJson("ID không hợp lệ"));
    }

    const review = await Review.findOne({ _id: reviewId, recipeId: id });
    if (!review) {
      return res.status(404).json(errJson("Không tìm thấy đánh giá"));
    }

    if (review.userId.toString() !== req.user.id) {
      return res
        .status(403)
        .json(errJson("Bạn không có quyền xóa đánh giá này"));
    }

    await Review.findByIdAndDelete(reviewId);
    await recalculateRecipeRating(id);

    return res.status(200).json(
      successJson({
        _id: review._id,
        message: "Đã xóa đánh giá thành công",
      }),
    );
  } catch (error) {
    next(error);
  }
}
