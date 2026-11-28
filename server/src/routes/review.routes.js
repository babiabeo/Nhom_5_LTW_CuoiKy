import express from "express";

import { checkAdmin, verifyToken } from "../middlewares/auth.middleware.js";

import {
  getRecipeReviews,
  createRecipeReview,
  toggleReviewVisibility,
  deleteRecipeReview,
} from "../controllers/review.controller.js";

const router = express.Router({ mergeParams: true });

router.get("/", getRecipeReviews);
router.post("/", verifyToken, createRecipeReview);
router.patch(
  "/:reviewId",
  verifyToken,
  checkAdmin,
  toggleReviewVisibility,
);
router.delete("/:reviewId", verifyToken, deleteRecipeReview);

export default router;
