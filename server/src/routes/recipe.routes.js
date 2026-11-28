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

router.get("/", getAllRecipes);
router.post("/", verifyToken, uploadImage.single("recipe_image"), createRecipe);

router.get("/suggest", getSuggestedRecipes);

router.get("/:id", getRecipe);
router.patch(
  "/:id",
  verifyToken,
  uploadImage.single("recipe_image"),
  updateRecipe,
);
router.patch("/:id/status", verifyToken, checkAdmin, updateRecipeStatus);
router.delete("/:id", verifyToken, deleteRecipe);

export default router;
