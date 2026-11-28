import express from "express";

import { verifyToken, checkAdmin } from "../middlewares/auth.middleware.js";
import {
  getAllCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../controllers/category.controller.js";

const router = express.Router();

router.get("/", getAllCategories);
router.get("/:id", getCategoryById);

router.post("/", verifyToken, checkAdmin, createCategory);
router.put("/:id", verifyToken, checkAdmin, updateCategory);
router.delete("/:id", verifyToken, checkAdmin, deleteCategory);

export default router;
