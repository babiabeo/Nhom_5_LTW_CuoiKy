import bcrypt from "bcryptjs";

import User from "../models/User.js";
import { errJson, successJson } from "../utils/json.js";
import { signToken } from "../utils/jwt.js";

export async function register(req, res, next) {
  try {
    const { name, email, password } = req.body ?? {};

    if (!name?.trim() || !email?.trim() || !password) {
      return res
        .status(400)
        .json(errJson("Vui lòng nhập đầy đủ họ tên, email và mật khẩu"));
    }

    const normalizedEmail = email.trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).lean();
    if (user !== null) {
      return res.status(409).json(errJson("Tài khoản đã tồn tại"));
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
    });

    const token = await signToken({
      id: newUser._id.toString(),
      role: newUser.role,
    });

    return res.status(201).json(
      successJson({
        token,
        user: {
          _id: newUser._id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role,
        },
      }),
    );
  } catch (error) {
    next(error);
  }
}

export async function login(req, res, next) {
  try {
    const { email, password } = req.body ?? {};

    if (!email?.trim() || !password) {
      return res
        .status(400)
        .json(errJson("Vui lòng nhập đầy đủ email và mật khẩu"));
    }

    const user = await User.findOne({
      email: email.trim().toLowerCase(),
    })
      .select("+password")
      .lean();
    const isValid =
      user !== null && (await bcrypt.compare(password, user.password));

    if (!isValid) {
      return res.status(401).json(errJson("Sai email hoặc mật khẩu"));
    }

    const token = await signToken({
      id: user._id.toString(),
      role: user.role,
    });

    return res.status(200).json(
      successJson({
        token,
        user: {
          _id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      }),
    );
  } catch (error) {
    next(error);
  }
}
