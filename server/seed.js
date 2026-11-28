import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

import User from "./src/models/User.js";
import Recipe from "./src/models/Recipe.js";
import Category from "./src/models/Category.js";

import data from "./seed-data.json" with { type: "json" };

dotenv.config();

async function seedDatabase() {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log("Đã kết nối mongo DB");

    await User.deleteMany({});
    await Recipe.deleteMany({});
    await Category.deleteMany({});
    console.log("Đã xoá dữ liệu cũ");

    const hashedPassword = await bcrypt.hash("123456", 10);

    const createdUsers = await User.insertMany(
      data.users.map((user) => ({ ...user, password: hashedPassword })),
    );
    console.log("Đã tạo tài khoản demo");

    const adminUser = createdUsers[0];

    const categories = await Category.insertMany(data.categories);
    console.log("Đã tạo danh mục demo");

    const categoryMap = {};
    for (const cat of categories) {
      categoryMap[cat.name] = cat._id;
    }

    await Recipe.insertMany(
      data.recipes.map(({ category: cat, ...fields }) => ({
        ...fields,
        author: adminUser._id,
        category: categoryMap[cat],
      })),
    );
    console.log("Đã tạo công thức demo");

    await mongoose.connection.close();
    process.exit(0);
  } catch (error) {
    console.error("Lỗi khi chạy seed:", error);
    process.exit(1);
  }
}

seedDatabase();