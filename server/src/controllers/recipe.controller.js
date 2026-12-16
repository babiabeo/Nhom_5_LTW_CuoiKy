import mongoose from "mongoose";

import Recipe from "../models/Recipe.js";
import Review from "../models/Review.js";
import User from "../models/User.js";

import {
  uploadToCloudinary,
  deleteCloudinaryImage,
} from "../utils/cloudinary.js";
import { errJson, successJson, parseJson } from "../utils/json.js";

export async function getAllRecipes(req, res, next) {
  try {
    const {
      search,
      categories,
      difficulty,
      minRating,
      maxTime,
      status,
      author,
      sort = "newest",
      page = "1",
      limit = "10",
    } = req.query ?? {};

    const filter = {};
    const isAdmin = req.user?.role === "admin";

    if (author) {
      if (!mongoose.Types.ObjectId.isValid(author)) {
        return res.status(400).json(errJson("ID tác giả không hợp lệ"));
      }
      filter.author = author;
    }

    const canSeeAll = isAdmin || (author && author === req.user?.id);
    if (!canSeeAll) {
      filter.status = "approved";
    } else if (status && status !== "all") {
      if (!["pending", "approved", "rejected"].includes(status)) {
        return res.status(400).json(errJson("Trạng thái không hợp lệ"));
      }
      filter.status = status;
    }

    if (search?.trim()) {
      const escapedSearch = search
        .trim()
        .replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

      filter.$or = [
        { title: { $regex: escapedSearch, $options: "i" } },
        { description: { $regex: escapedSearch, $options: "i" } },
      ];
    }

    if (categories) {
      const categoryList = categories
        .split(",")
        .map((id) => id.trim())
        .filter(Boolean);

      if (categoryList.length > 0) {
        filter.category = { $in: categoryList };
      }
    }

    if (difficulty) {
      const diffList = difficulty
        .split(",")
        .map((d) => d.trim())
        .filter(Boolean);

      if (diffList.length > 0) {
        filter.difficulty = { $in: diffList };
      }
    }

    if (minRating !== undefined && minRating !== "") {
      const ratingNum = Number(minRating);
      if (!Number.isNaN(ratingNum)) {
        filter.averageRating = { $gte: ratingNum };
      }
    }

    if (maxTime !== undefined && maxTime !== "") {
      const timeNum = Number(maxTime);
      if (!Number.isNaN(timeNum)) {
        filter.cookingTime = { $lte: timeNum };
      }
    }

    let sortOption = { createdAt: -1 };
    if (sort === "rating") {
      sortOption = { averageRating: -1, reviewCount: -1, createdAt: -1 };
    } else if (sort === "oldest") {
      sortOption = { createdAt: 1 };
    } else if (sort === "quickest") {
      sortOption = { cookingTime: 1 };
    }

    const pageNum = Math.max(1, Number(page, 10) || 1);
    const limitNum = Math.max(1, Number(limit, 10) || 10);
    const skip = (pageNum - 1) * limitNum;

    const [recipes, total] = await Promise.all([
      Recipe.find(filter)
        .populate("author", "name role avatarUrl")
        .populate("category", "name slug")
        .select("-ingredients -steps -createdAt -updatedAt")
        .sort(sortOption)
        .skip(skip)
        .limit(limitNum)
        .lean(),
      Recipe.countDocuments(filter),
    ]);

    return res.status(200).json(
      successJson({
        recipes,
        pagination: {
          total,
          page: pageNum,
          limit: limitNum,
          totalPages: Math.ceil(total / limitNum),
        },
      }),
    );
  } catch (error) {
    next(error);
  }
}

export async function getSuggestedRecipes(req, res, next) {
  try {
    const {
      ingredients: rawIngredients,
      page: rawPage = "1",
      limit: rawLimit = "12",
    } = req.query ?? {};

    if (!rawIngredients || !rawIngredients.trim()) {
      return res
        .status(400)
        .json(errJson("Vui lòng nhập ít nhất một nguyên liệu"));
    }

    const userIngredients = [
      ...new Set(
        rawIngredients
          .split(",")
          .map((item) => item.trim().toLowerCase())
          .filter(Boolean),
      ),
    ];

    if (userIngredients.length === 0) {
      return res
        .status(400)
        .json(errJson("Danh sách nguyên liệu không hợp lệ"));
    }

    const page = Math.max(1, Number(rawPage, 10) || 1);
    const limit = Math.min(30, Math.max(1, Number(rawLimit) || 12));
    const skip = (page - 1) * limit;

    const escapedIngredients = userIngredients.map((ing) =>
      ing.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"),
    );
    const regexList = escapedIngredients.map((ing) => new RegExp(ing, "i"));
    const matchStage = {
      status: "approved",
      "ingredients.name": { $in: regexList },
    };

    const matchCountExpr = escapedIngredients.map((ing) => ({
      $cond: [
        {
          $anyElementTrue: {
            $map: {
              input: "$ingredients",
              as: "i",
              in: {
                $regexMatch: { input: "$$i.name", regex: ing, options: "i" },
              },
            },
          },
        },
        1,
        0,
      ],
    }));

    const [recipes, total] = await Promise.all([
      Recipe.aggregate([
        { $match: matchStage },
        {
          $addFields: {
            matchCount: { $add: matchCountExpr },
            totalIngredients: { $size: "$ingredients" },
          },
        },
        { $sort: { matchCount: -1, averageRating: -1, createdAt: -1 } },
        { $skip: skip },
        { $limit: limit },
        {
          $lookup: {
            from: "users",
            localField: "author",
            foreignField: "_id",
            pipeline: [{ $project: { name: 1, role: 1 } }],
            as: "author",
          },
        },
        { $unwind: { path: "$author", preserveNullAndEmptyArrays: true } },
        {
          $lookup: {
            from: "categories",
            localField: "category",
            foreignField: "_id",
            pipeline: [{ $project: { name: 1, slug: 1 } }],
            as: "category",
          },
        },
        { $unwind: { path: "$category", preserveNullAndEmptyArrays: true } },
        {
          $project: {
            title: 1,
            description: 1,
            imageUrl: 1,
            cookingTime: 1,
            difficulty: 1,
            averageRating: 1,
            reviewCount: 1,
            author: 1,
            category: 1,
            matchCount: 1,
            totalIngredients: 1,
          },
        },
      ]),
      Recipe.countDocuments(matchStage),
    ]);

    return res.status(200).json(
      successJson({
        recipes,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      }),
    );
  } catch (error) {
    next(error);
  }
}

export async function getRecipe(req, res, next) {
  try {
    const recipe = await Recipe.findById(req.params.id)
      .populate("author", "name role avatarUrl")
      .populate("category", "name slug")
      .lean();
    if (!recipe) {
      return res.status(404).json(errJson("Không tìm thấy món nào"));
    }

    const isOwner =
      req.user?.id && recipe.author?._id?.toString() === req.user.id;
    const isAdmin = req.user?.role === "admin";

    if (recipe.status !== "approved" && !isOwner && !isAdmin) {
      return res.status(404).json(errJson("Không tìm thấy món nào"));
    }

    return res.status(200).json(successJson(recipe));
  } catch (error) {
    next(error);
  }
}

export async function createRecipe(req, res, next) {
  let uploadedPublicId = null;

  try {
    const {
      title,
      description,
      cookingTime,
      difficulty,
      category,
      ingredients,
      steps,
    } = req.body ?? {};

    if (!title?.trim() || !category) {
      return res
        .status(400)
        .json(errJson("Vui lòng nhập tên món và chọn danh mục"));
    }

    if (!mongoose.Types.ObjectId.isValid(category)) {
      return res.status(400).json(errJson("Danh mục không hợp lệ"));
    }

    const image = req.file;
    if (!image) {
      return res.status(400).json(errJson("Vui lòng tải lên hình ảnh món ăn"));
    }

    const parsedIngredients = parseJson(ingredients);
    const parsedSteps = parseJson(steps);

    if (!Array.isArray(parsedIngredients) || !Array.isArray(parsedSteps)) {
      return res
        .status(400)
        .json(errJson("Định dạng nguyên liệu hoặc các bước làm không hợp lệ"));
    }

    const imgRes = await uploadToCloudinary(image.buffer);
    uploadedPublicId = imgRes.public_id;

    const newRecipe = await Recipe.create({
      title,
      description,
      difficulty,
      category,
      imageUrl: imgRes.secure_url,
      cookingTime: Number(cookingTime),
      ingredients: parsedIngredients,
      steps: parsedSteps,
      author: req.user.id,
      status: req.user.role === "admin" ? "approved" : "pending",
    });

    await newRecipe.populate([
      { path: "author", select: "name role avatarUrl" },
      { path: "category", select: "name slug" },
    ]);

    return res.status(201).json(successJson(newRecipe));
  } catch (error) {
    if (uploadedPublicId) {
      deleteCloudinaryImage(uploadedPublicId);
    }

    if (error.name === "ValidationError") {
      const firstMsg =
        Object.values(error.errors)[0]?.message ||
        "Dữ liệu công thức không hợp lệ";
      return res.status(400).json(errJson(firstMsg));
    }
    next(error);
  }
}

export async function updateRecipe(req, res, next) {
  let newUploadedPublicId = null;

  try {
    const id = req.params?.id;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json(errJson("ID công thức không hợp lệ"));
    }

    const recipe = await Recipe.findById(id);
    if (!recipe) {
      return res.status(404).json(errJson("Không tìm thấy công thức"));
    }

    const isAuthor = recipe.author.toString() === req.user.id;
    const isAdmin = req.user?.role === "admin";
    if (!isAuthor && !isAdmin) {
      return res
        .status(403)
        .json(errJson("Bạn không có quyền chỉnh sửa công thức này"));
    }

    const {
      title,
      description,
      cookingTime,
      difficulty,
      category,
      ingredients,
      steps,
    } = req.body ?? {};

    if (title !== undefined) recipe.title = title;
    if (description !== undefined) recipe.description = description;
    if (difficulty !== undefined) recipe.difficulty = difficulty;
    if (cookingTime !== undefined) recipe.cookingTime = Number(cookingTime);

    if (category !== undefined) {
      if (!mongoose.Types.ObjectId.isValid(category)) {
        return res.status(400).json(errJson("Danh mục không hợp lệ"));
      }
      recipe.category = category;
    }

    if (ingredients !== undefined) {
      const parsedIngredients = parseJson(ingredients);
      if (!Array.isArray(parsedIngredients)) {
        return res
          .status(400)
          .json(errJson("Định dạng nguyên liệu không hợp lệ"));
      }
      recipe.ingredients = parsedIngredients;
    }

    if (steps !== undefined) {
      const parsedSteps = parseJson(steps);
      if (!Array.isArray(parsedSteps)) {
        return res
          .status(400)
          .json(errJson("Định dạng các bước làm không hợp lệ"));
      }
      recipe.steps = parsedSteps;
    }

    if (!isAdmin && recipe.status === "approved") {
      recipe.status = "pending";
    }

    const oldImageUrl = recipe.imageUrl;
    if (req.file) {
      const imgRes = await uploadToCloudinary(req.file.buffer);
      newUploadedPublicId = imgRes.public_id;
      recipe.imageUrl = imgRes.secure_url;
    }

    await recipe.save();

    if (newUploadedPublicId && oldImageUrl) {
      await deleteCloudinaryImage(oldImageUrl);
    }

    await recipe.populate([
      { path: "author", select: "name role avatarUrl" },
      { path: "category", select: "name slug" },
    ]);

    return res.status(200).json(successJson(recipe));
  } catch (error) {
    if (newUploadedPublicId) {
      await deleteCloudinaryImage(newUploadedPublicId);
    }

    if (error.name === "ValidationError") {
      const firstMsg =
        Object.values(error.errors)[0]?.message ||
        "Dữ liệu cập nhật không hợp lệ";
      return res.status(400).json(errJson(firstMsg));
    }
    next(error);
  }
}

export async function deleteRecipe(req, res, next) {
  try {
    const id = req.params?.id;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json(errJson("ID công thức không hợp lệ"));
    }

    const recipe = await Recipe.findById(id);
    if (!recipe) {
      return res.status(404).json(errJson("Không tìm thấy công thức"));
    }

    const isAuthor = recipe.author.toString() === req.user.id;
    const isAdmin = req.user.role === "admin";
    if (!isAuthor && !isAdmin) {
      return res
        .status(403)
        .json(errJson("Bạn không có quyền xóa công thức này"));
    }

    await Promise.all([
      Recipe.findByIdAndDelete(id),
      User.updateMany({ favorites: id }, { $pull: { favorites: id } }),
      Review.deleteMany({ recipe: id }),
    ]);

    if (recipe.imageUrl) {
      await deleteCloudinaryImage(recipe.imageUrl);
    }

    return res.status(200).json(successJson("Đã xoá thành công."));
  } catch (error) {
    next(error);
  }
}

export async function updateRecipeStatus(req, res, next) {
  try {
    const id = req.params?.id;
    const status = req.body?.status;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json(errJson("ID công thức không hợp lệ"));
    }

    const validStatuses = ["pending", "approved", "rejected"];
    if (!validStatuses.includes(status)) {
      return res
        .status(400)
        .json(
          errJson("Trạng thái phải là 'pending', 'approved' hoặc 'rejected'"),
        );
    }

    const updatedRecipe = await Recipe.findByIdAndUpdate(
      id,
      { $set: { status } },
      { returnDocument: "after", runValidators: true },
    )
      .populate("author", "name role avatarUrl")
      .populate("category", "name slug")
      .lean();

    if (!updatedRecipe) {
      return res.status(404).json(errJson("Không tìm thấy công thức"));
    }

    return res.status(200).json(successJson(updatedRecipe));
  } catch (error) {
    next(error);
  }
}
