import mongoose from "mongoose";

import Category from "../models/Category.js";
import Recipe from "../models/Recipe.js";

import { successJson, errJson } from "../utils/json.js";

function generateSlug(text) {
  return String(text)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/g, "d")
    .replace(/Đ/g, "D")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-");
}

export async function getAllCategories(req, res, next) {
  try {
    const categories = await Category.find().sort({ name: 1 }).lean();
    return res.status(200).json(successJson(categories));
  } catch (error) {
    next(error);
  }
}

export async function getCategoryById(req, res, next) {
  try {
    const { id } = req.params;

    const query = mongoose.Types.ObjectId.isValid(id)
      ? { _id: id }
      : { slug: id.toLowerCase() };

    const category = await Category.findOne(query).lean();
    if (!category) {
      return res.status(404).json(errJson("Không tìm thấy danh mục"));
    }

    return res.status(200).json(successJson(category));
  } catch (error) {
    next(error);
  }
}

export async function createCategory(req, res, next) {
  try {
    const { name, slug, description } = req.body;

    if (!name || !name.trim()) {
      return res.status(400).json(errJson("Vui lòng nhập tên loại món"));
    }

    const finalSlug = slug?.trim() ? generateSlug(slug) : generateSlug(name);
    if (!finalSlug) {
      return res.status(400).json(errJson("Slug danh mục không hợp lệ"));
    }

    const newCategory = await Category.create({
      name: name.trim(),
      slug: finalSlug,
      description: description ? String(description).trim() : "",
    });

    return res.status(201).json(successJson(newCategory));
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json(errJson("Tên hoặc slug danh mục đã tồn tại"));
    }
    if (error.name === "ValidationError") {
      const firstMsg =
        Object.values(error.errors)[0]?.message ||
        "Dữ liệu danh mục không hợp lệ";
      return res.status(400).json(errJson(firstMsg));
    }
    next(error);
  }
}

export async function updateCategory(req, res, next) {
  try {
    const { id } = req.params;
    const { name, slug, description } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json(errJson("ID danh mục không hợp lệ"));
    }

    if (!name || !name.trim()) {
      return res.status(400).json(errJson("Vui lòng nhập tên loại món"));
    }

    const finalSlug = slug?.trim() ? generateSlug(slug) : generateSlug(name);
    if (!finalSlug) {
      return res.status(400).json(errJson("Slug danh mục không hợp lệ"));
    }

    const updatedCategory = await Category.findByIdAndUpdate(
      id,
      {
        $set: {
          name: name.trim(),
          slug: finalSlug,
          description:
            description !== undefined ? String(description).trim() : "",
        },
      },
      { returnDocument: "after", runValidators: true },
    ).lean();

    if (!updatedCategory) {
      return res.status(404).json(errJson("Không tìm thấy danh mục"));
    }

    return res.status(200).json(successJson(updatedCategory));
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json(errJson("Tên hoặc slug danh mục đã tồn tại"));
    }
    if (error.name === "ValidationError") {
      const firstMsg =
        Object.values(error.errors)[0]?.message ||
        "Dữ liệu danh mục không hợp lệ";
      return res.status(400).json(errJson(firstMsg));
    }
    next(error);
  }
}

export async function deleteCategory(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json(errJson("ID danh mục không hợp lệ"));
    }

    const linkedRecipesCount = await Recipe.countDocuments({ category: id });
    if (linkedRecipesCount > 0) {
      return res
        .status(400)
        .json(
          errJson(
            `Không thể xóa danh mục này vì đang có ${linkedRecipesCount} công thức thuộc danh mục`,
          ),
        );
    }

    const deletedCategory = await Category.findByIdAndDelete(id).lean();
    if (!deletedCategory) {
      return res.status(404).json(errJson("Không tìm thấy danh mục"));
    }

    return res.status(200).json(
      successJson({
        _id: deletedCategory._id,
        message: "Đã xóa danh mục thành công",
      }),
    );
  } catch (error) {
    next(error);
  }
}
