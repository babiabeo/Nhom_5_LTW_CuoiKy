import express from "express";

import {
  getMe,
  updateMe,
  deleteMe,
  getFavorites,
  updateFavorites,
  getMealPlan,
  saveMealPlan,
  getUser,
  getAllUsers,
  updateUserRole,
  deleteUser,
} from "../controllers/user.controller.js";
import { checkAdmin, verifyToken } from "../middlewares/auth.middleware.js";

const router = express.Router();

router.get("/", verifyToken, checkAdmin, getAllUsers);
router.get("/me", verifyToken, getMe);
router.patch("/me", verifyToken, updateMe);
router.delete("/me", verifyToken, deleteMe);

router.get("/me/favorites", verifyToken, getFavorites);
router.patch("/me/favorites", verifyToken, updateFavorites);

router.get("/me/meal_plan", verifyToken, getMealPlan);
router.put("/me/meal_plan", verifyToken, saveMealPlan);

router.get("/:id", getUser);
router.patch("/:id/role", verifyToken, checkAdmin, updateUserRole);
router.delete("/:id", verifyToken, checkAdmin, deleteUser);

export default router;
