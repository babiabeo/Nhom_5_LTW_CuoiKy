import { errJson } from "../utils/json.js"

export function errorHandler(err, req, res, next) {
  let statusCode = err.statusCode || 500;
  let message = err.message || "Lỗi máy chủ nội bộ";

  if (err.code === 11000) {
    statusCode = 400;
    const field = Object.keys(err.keyValue)[0];
    message = `Giá trị của trường "${field}" đã tồn tại trong hệ thống`;
  }

  if (err.name === "ValidationError") {
    statusCode = 400;
    message = Object.values(err.errors)
      .map((item) => item.message)
      .join(", ");
  }

  if (err.name === "CastError") {
    statusCode = 400;
    message = `Định dạng ID không hợp lệ: ${err.value}`;
  }

  if (err.code === "LIMIT_FILE_SIZE") {
    statusCode = 400;
    message = "Dung lượng ảnh vượt quá giới hạn cho phép (tối đa 5MB)";
  }

  res.status(statusCode).json(errJson(message));
}
