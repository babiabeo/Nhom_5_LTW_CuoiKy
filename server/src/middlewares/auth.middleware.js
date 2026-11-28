import { errJson } from "../utils/json.js";
import { verifyJwtToken } from "../utils/jwt.js";

export async function verifyToken(req, res, next) {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res
        .status(401)
        .json(errJson("Không tìm thấy token xác thực. Vui lòng đăng nhập."));
    }

    const token = authHeader.split(" ")[1];
    const payload = await verifyJwtToken(token);

    req.user = {
      id: payload.id,
      role: payload.role,
    };

    next();
  } catch (error) {
    return res.status(401).json(errJson("Token không hợp lệ hoặc đã hết hạn."));
  }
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
