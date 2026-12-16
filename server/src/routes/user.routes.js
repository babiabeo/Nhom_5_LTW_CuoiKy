import express from "express";

import {
  getMe,
  updateMe,
  deleteMe,
  getFavorites,
  updateFavorites,
  getMealPlan,
  updateMealPlan,
  getUser,
  getAllUsers,
  updateUserRole,
  deleteUser,
} from "../controllers/user.controller.js";
import { checkAdmin, verifyToken } from "../middlewares/auth.middleware.js";
import { uploadImage } from "../middlewares/upload.middleware.js";

const router = express.Router();

router.get("/", verifyToken(true), checkAdmin, getAllUsers);
router.get("/me", verifyToken(true), getMe);
router.patch(
  "/me",
  verifyToken(true),
  uploadImage.single("avatar_image"),
  updateMe,
);
router.delete("/me", verifyToken(true), deleteMe);

router.get("/me/favorites", verifyToken(true), getFavorites);
router.patch("/me/favorites", verifyToken(true), updateFavorites);

router.get("/me/meal_plan", verifyToken(true), getMealPlan);
router.put("/me/meal_plan", verifyToken(true), updateMealPlan);

router.get("/:id", getUser);
router.patch("/:id/role", verifyToken(true), checkAdmin, updateUserRole);
router.delete("/:id", verifyToken(true), checkAdmin, deleteUser);

export default router;
