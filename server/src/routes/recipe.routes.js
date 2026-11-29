import express from "express";

import {
  createRecipe,
  getAllRecipes,
  getRecipe,
  getSuggestedRecipes,
  updateRecipe,
  deleteRecipe,
  updateRecipeStatus,
} from "../controllers/recipe.controller.js";

import { checkAdmin, verifyToken } from "../middlewares/auth.middleware.js";
import { uploadImage } from "../middlewares/upload.middleware.js";

import reviewRoutes from "./review.routes.js";

const router = express.Router();

router.use("/:id/reviews", reviewRoutes);
router.get("/", verifyToken(false), getAllRecipes);
router.get("/suggest", getSuggestedRecipes);
router.get("/:id", verifyToken(false), getRecipe);

router.use(verifyToken(true));

router.post("/", uploadImage.single("recipe_image"), createRecipe);
router.patch(
  "/:id",
  uploadImage.single("recipe_image"),
  updateRecipe,
);
router.patch("/:id/status", checkAdmin, updateRecipeStatus);
router.delete("/:id", deleteRecipe);

export default router;
