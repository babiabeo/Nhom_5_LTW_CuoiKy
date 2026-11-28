# Server

## Danh sách API

### `/auth`

| Routes           | Method | Description                 | Minimum Role Required |
|------------------|--------|-----------------------------|-----------------------|
| `/auth/register` | `POST` | Tạo tài khoản               | None                  |
| `/auth/login`    | `POST` | Đăng nhập                   | None                  |

### `/recipes`

| Routes                           | Method   | Description                               | Minimum Role Required |
|----------------------------------|----------|-------------------------------------------|-----------------------|
| `/recipes`                       | `GET`    | Lấy toàn bộ công thức                     | None                  |
| `/recipes`                       | `POST`   | Tạo công thức mới                         | `user`                |
| `/recipes/suggest`               | `GET`    | Tìm kiếm công thức gợi ý theo nguyên liệu | None                  |
| `/recipes/:id`                   | `GET`    | Lấy 1 công thức                           | None                  |
| `/recipes/:id`                   | `PATCH`  | Sửa 1 công thức                           | `user` (owner)        |
| `/recipes/:id`                   | `DELETE` | Xoá 1 công thức                           | `user`                |

#### Status

| Routes                           | Method   | Description              | Minimum Role Required |
|----------------------------------|----------|--------------------------|-----------------------|
| `/recipes/:id/status`            | `PATCH`  | Sửa trạng thái công thức | `admin`               |

#### Reviews

| Routes                           | Method   | Description              | Minimum Role Required |
|----------------------------------|----------|--------------------------|-----------------------|
| `/recipes/:id/reviews`           | `GET`    | Lấy toàn bộ đánh giá     | None                  |
| `/recipes/:id/reviews`           | `POST`   | Thêm 1 đánh giá          | `user`                |
| `/recipes/:id/reviews/:reviewId` | `PATCH`  | Ẩn/Hiện 1 đánh giá       | `admin`               |
| `/recipes/:id/reviews/:reviewId` | `DELETE` | Xoá 1 đánh giá           | `user` (owner)        |

### `categories`

| Routes                   | Method   | Description          | Minimum Role Required |
|--------------------------|----------|----------------------|-----------------------|
| `/categories`            | `GET`    | Lấy toàn bộ danh mục | None                  |
| `/categories`            | `POST`   | Tạo danh mục mới     | `admin`               |
| `/categories/:id`        | `GET`    | Lấy 1 danh mục       | None                  |
| `/categories/:id`        | `PUT`    | Cập nhật 1 danh mục  | `admin`               |
| `/categories/:id`        | `DELETE` | Xoá 1 danh mục       | `admin`               |

### `users`

| Routes                  | Method   | Description                       | Minimum Role Required |
|-------------------------|----------|-----------------------------------|-----------------------|
| `/users`                | `GET`    | Lấy toàn bộ thông tin người dùng  | `admin`               |
| `/users/me`             | `GET`    | Lấy thông tin người dùng hiện tại | `user` (owner)        |
| `/users/me`             | `PATCH`  | Sửa thông tin người dùng hiện tại | `user` (owner)        |
| `/users/me`             | `DELETE` | Xoá người dùng hiện tại           | `user` (owner)        |
| `/users/me/favorites`   | `GET`    | Lấy danh sách công thức yêu thích | `user` (owner)        |
| `/users/me/favorites`   | `PATCH`  | Sửa danh sách công thức yêu thích | `user` (owner)        |
| `/users/me/meal_plan`   | `GET`    | Lấy thực đơn tuần                 | `user` (owner)        |
| `/users/me/meal_plan`   | `PUT`    | Tạo/Chỉnh sửa thực đơn tuần       | `user` (owner)        |
| `/users/:id`            | `GET`    | Lấy thông tin 1 người dùng        | None                  |
| `/users/:id`            | `DELETE` | Xoá 1 người dùng                  | `admin`               |
| `/users/:id/role`       | `PATCH`  | Sửa vai trò 1 người dùng          | `admin`               |
