import bcrypt from "bcryptjs";
import mongoose from "mongoose";

import User from "../models/User.js";
import MealPlan from "../models/MealPlan.js";
import Recipe from "../models/Recipe.js";

import {
  uploadAvatarToCloudinary,
  deleteCloudinaryImage,
} from "../utils/cloudinary.js";
import { errJson, successJson } from "../utils/json.js";

const DAYS = ["mon", "tue", "wed", "thu", "fri", "sat", "sun"];
const MEALS = ["breakfast", "lunch", "dinner"];

const POPULATE_PATHS = DAYS.flatMap((day) =>
  MEALS.map((meal) => ({
    path: `days.${day}.${meal}`,
    select: "title imageUrl cookingTime ingredients",
  })),
);

export async function getAllUsers(req, res, next) {
  try {
    const {
      role,
      search,
      page: rawPage = "1",
      limit: rawLimit = "10",
    } = req.query ?? {};

    const page = Math.max(1, Number(rawPage) || 1);
    const limit = Math.max(1, Number(rawLimit) || 10);
    const skip = (page - 1) * limit;

    const filter = {};

    if (role) {
      filter.role = role;
    }

    if (search?.trim()) {
      const keyword = search.trim();
      filter.$or = [
        { name: { $regex: keyword, $options: "i" } },
        { email: { $regex: keyword, $options: "i" } },
      ];
    }

    const [users, total] = await Promise.all([
      User.find(filter)
        .select("name email role avatarUrl createdAt")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .lean(),
      User.countDocuments(filter),
    ]);

    return res.status(200).json(
      successJson({
        users,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      }),
    );
  } catch (error) {
    next(error);
  }
}

export async function getUser(req, res, next) {
  try {
    const user = await User.findById(req.params.id)
      .select("name email role avatarUrl createdAt")
      .lean();
    if (!user) {
      return res.status(404).json(errJson("Không tìm thấy người dùng"));
    }

    return res.status(200).json(successJson(user));
  } catch (error) {
    next(error);
  }
}

export async function updateUserRole(req, res, next) {
  try {
    const id = req.params?.id;
    const role = req.body?.role;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json(errJson("ID người dùng không hợp lệ"));
    }

    if (!["user", "admin"].includes(role)) {
      return res
        .status(400)
        .json(errJson("Vai trò phải là 'user' hoặc 'admin'"));
    }

    if (id === req.user.id) {
      return res
        .status(400)
        .json(errJson("Không thể tự thay đổi vai trò của chính mình"));
    }

    const updatedUser = await User.findByIdAndUpdate(
      id,
      { $set: { role } },
      { returnDocument: "after", runValidators: true },
    )
      .select("name email role avatarUrl createdAt")
      .lean();

    if (!updatedUser) {
      return res.status(404).json(errJson("Không tìm thấy người dùng"));
    }

    return res.status(200).json(successJson(updatedUser));
  } catch (error) {
    next(error);
  }
}

export async function deleteUser(req, res, next) {
  try {
    const id = req.params?.id;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json(errJson("ID người dùng không hợp lệ"));
    }

    if (id === req.user.id) {
      return res
        .status(400)
        .json(
          errJson("Không thể tự xóa tài khoản của chính mình theo cách này"),
        );
    }

    const password = req.body?.password;
    if (!password) {
      return res
        .status(400)
        .json(errJson("Vui lòng nhập mật khẩu để xác nhận xóa tài khoản"));
    }

    const admin = await User.findById(req.user.id).select("+password").lean();
    if (!admin) {
      return res.status(404).json(errJson("Không tìm thấy người dùng"));
    }

    const isMatch = await bcrypt.compare(password, admin.password);
    if (!isMatch) {
      return res
        .status(403)
        .json(errJson("Mật khẩu xác nhận không chính xác"));
    }

    const recipes = await Recipe.find({ author: id })
      .select("imageUrl")
      .lean();
    const deletedUser = await User.findByIdAndDelete(id).lean();
    if (!deletedUser) {
      return res.status(404).json(errJson("Không tìm thấy người dùng"));
    }

    await Promise.all([
      MealPlan.deleteOne({ user: id }),
      Recipe.deleteMany({ author: id }),
    ]);

    const imageUrls = [
      deletedUser.avatarUrl,
      ...recipes.map((recipe) => recipe.imageUrl),
    ].filter(Boolean);
    await Promise.all(imageUrls.map((url) => deleteCloudinaryImage(url)));

    return res.status(200).json(successJson("Đã xoá thành công."));
  } catch (error) {
    next(error);
  }
}

export async function getMe(req, res, next) {
  try {
    const user = await User.findById(req.user.id)
      .select("name email role avatarUrl favorites createdAt")
      .lean();
    if (!user) {
      return res.status(404).json(errJson("Không tìm thấy người dùng"));
    }

    return res.status(200).json(successJson(user));
  } catch (error) {
    next(error);
  }
}

export async function updateMe(req, res, next) {
  let uploadedAvatarUrl = null;

  try {
    const allowedUpdates = {};

    if (req.body?.name !== undefined) {
      const cleanName = String(req.body.name).trim();
      if (!cleanName) {
        return res
          .status(400)
          .json(errJson("Tên hiển thị không được để trống"));
      }
      allowedUpdates.name = cleanName;
    }

    if (!req.file && Object.keys(allowedUpdates).length === 0) {
      return res
        .status(400)
        .json(errJson("Không có dữ liệu hợp lệ để cập nhật"));
    }

    const user = await User.findById(req.user.id).select(
      "name email role avatarUrl favorites createdAt",
    );
    if (!user) {
      return res.status(404).json(errJson("Không tìm thấy người dùng"));
    }

    const oldAvatarUrl = user.avatarUrl;
    if (req.file) {
      const imgRes = await uploadAvatarToCloudinary(req.file.buffer);
      uploadedAvatarUrl = imgRes.secure_url;
      allowedUpdates.avatarUrl = uploadedAvatarUrl;
    }

    Object.assign(user, allowedUpdates);
    await user.save();

    if (uploadedAvatarUrl && oldAvatarUrl) {
      await deleteCloudinaryImage(oldAvatarUrl);
    }

    return res.status(200).json(successJson(user));
  } catch (error) {
    if (uploadedAvatarUrl) {
      await deleteCloudinaryImage(uploadedAvatarUrl);
    }

    next(error);
  }
}

export async function deleteMe(req, res, next) {
  try {
    const password = req.body?.password;
    if (!password) {
      return res
        .status(400)
        .json(errJson("Vui lòng nhập mật khẩu để xác nhận xóa tài khoản"));
    }

    const user = await User.findById(req.user.id).select("+password").lean();
    if (!user) {
      return res.status(404).json(errJson("Không tìm thấy người dùng"));
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(403).json(errJson("Mật khẩu xác nhận không chính xác"));
    }

    const recipes = await Recipe.find({ author: req.user.id })
      .select("imageUrl")
      .lean();

    await Promise.all([
      User.findByIdAndDelete(req.user.id),
      MealPlan.deleteOne({ user: req.user.id }),
      Recipe.deleteMany({ author: req.user.id }),
    ]);

    const imageUrls = [
      user.avatarUrl,
      ...recipes.map((recipe) => recipe.imageUrl),
    ].filter(Boolean);
    await Promise.all(imageUrls.map((url) => deleteCloudinaryImage(url)));

    return res.status(200).json(successJson("Tài khoản đã được xóa vĩnh viễn"));
  } catch (error) {
    next(error);
  }
}

export async function getFavorites(req, res, next) {
  try {
    const user = await User.findById(req.user.id)
      .populate({
        path: "favorites",
        match: { status: "approved" },
        select:
          "title imageUrl cookingTime difficulty averageRating reviewCount author category",
        populate: [
          { path: "author", select: "name role avatarUrl" },
          { path: "category", select: "name slug" },
        ],
      })
      .lean();

    if (!user) {
      return res.status(404).json(errJson("Không tìm thấy người dùng"));
    }

    return res.status(200).json(successJson(user.favorites || []));
  } catch (error) {
    next(error);
  }
}

export async function updateFavorites(req, res, next) {
  try {
    const recipeId = req.body?.recipeId;
    if (!recipeId) {
      return res.status(400).json(errJson("Thiếu recipe"));
    }

    const recipeExists = await Recipe.exists({
      _id: recipeId,
      status: "approved",
    });
    if (!recipeExists) {
      return res.status(404).json(errJson("Không tìm thấy công thức"));
    }

    const user = await User.findById(req.user.id).select("favorites").lean();
    const isAlreadyFavorite = user.favorites.some(
      (id) => id.toString() === recipeId,
    );

    const updateOperator = isAlreadyFavorite
      ? { $pull: { favorites: recipeId } }
      : { $addToSet: { favorites: recipeId } };

    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      updateOperator,
      { returnDocument: "after" },
    )
      .select("favorites")
      .lean();

    return res.status(200).json(
      successJson({
        isFavorite: !isAlreadyFavorite,
        favorites: updatedUser.favorites,
      }),
    );
  } catch (error) {
    next(error);
  }
}

export async function getMealPlan(req, res, next) {
  try {
    let mealPlan = await MealPlan.findOne({ user: req.user.id });

    if (!mealPlan) {
      mealPlan = await MealPlan.create({ user: req.user.id });
    }

    await mealPlan.populate(POPULATE_PATHS);
    const { days, createdAt, updatedAt } = mealPlan.toObject();

    return res.status(200).json(successJson({ days, createdAt, updatedAt }));
  } catch (error) {
    next(error);
  }
}

export async function updateMealPlan(req, res, next) {
  try {
    const days = req.body?.days;
    if (!days || typeof days !== "object") {
      return res.status(400).json(errJson("Dữ liệu days không hợp lệ"));
    }

    const sanitizedDays = {};
    for (const day of DAYS) {
      sanitizedDays[day] = {};
      for (const meal of MEALS) {
        const val = days?.[day]?.[meal];
        sanitizedDays[day][meal] = val?._id || val || null;
      }
    }

    const updatedPlan = await MealPlan.findOneAndUpdate(
      { user: req.user.id },
      { user: req.user.id, days: sanitizedDays },
      {
        returnDocument: "after",
        upsert: true,
        runValidators: true,
      },
    )
      .populate(POPULATE_PATHS)
      .lean();

    return res.status(200).json(
      successJson({
        days: updatedPlan.days,
        createdAt: updatedPlan.createdAt,
        updatedAt: updatedPlan.updatedAt,
      }),
    );
  } catch (error) {
    next(error);
  }
}
