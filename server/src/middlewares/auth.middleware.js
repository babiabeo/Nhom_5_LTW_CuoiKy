import User from "../models/User.js";

import { errJson } from "../utils/json.js";
import { verifyJwtToken } from "../utils/jwt.js";

export function verifyToken(required) {
  return async (req, res, next) => {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return required
        ? res
            .status(401)
            .json(errJson("Không tìm thấy token xác thực. Vui lòng đăng nhập."))
        : next();
    }

    try {
      const token = authHeader.split(" ")[1];
      const payload = await verifyJwtToken(token);

      const user = await User.findById(payload.id).select("_id role").lean();
      if (!user) {
        return required
          ? res
              .status(401)
              .json(errJson("Tài khoản không tồn tại hoặc đã bị xóa."))
          : next();
      }

      req.user = {
        id: user._id.toString(),
        role: user.role,
      };

      next();
    } catch (_err) {
      if (required) {
        return res
          .status(401)
          .json(errJson("Token không hợp lệ hoặc đã hết hạn."));
      }
      return next();
    }
  };
}

export function checkAdmin(req, res, next) {
  if (!req.user || req.user.role !== "admin") {
    return res
      .status(403)
      .json(
        errJson("Bạn không có quyền thực hiện hành động này (yêu cầu Admin)."),
      );
  }
  next();
}
