import express from "express";

import { checkAdmin, verifyToken } from "../middlewares/auth.middleware.js";

import {
  getRecipeReviews,
  createRecipeReview,
  toggleReviewVisibility,
  deleteRecipeReview,
} from "../controllers/review.controller.js";

const router = express.Router({ mergeParams: true });

router.get("/", verifyToken(false), getRecipeReviews);

router.use(verifyToken(true));

router.post("/", createRecipeReview);
router.patch(
  "/:reviewId",
  checkAdmin,
  toggleReviewVisibility,
);
router.delete("/:reviewId", deleteRecipeReview);

export default router;
