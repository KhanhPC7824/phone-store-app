# Phone Store Backend API

Backend REST API cho ứng dụng bán điện thoại online được xây dựng với Node.js, Express và TypeScript.

## Công nghệ sử dụng

- **Runtime**: Node.js
- **Framework**: Express.js
- **Language**: TypeScript
- **ORM**: Sequelize
- **Database**: PostgreSQL
- **Authentication**: JWT (JSON Web Tokens)
- **Validation**: express-validator

## Cài đặt

1. Cài đặt dependencies:
```bash
npm install
```

2. Tạo file `.env` từ `.env.example`:
```bash
cp .env.example .env
```

3. Cấu hình database trong file `.env`

4. Chạy migration (nếu có) hoặc để Sequelize tự sync (development):
```bash
npm run migrate
```

5. Chạy server:
```bash
# Development
npm run dev

# Production
npm run build
npm start
```

## Database Schema

### Users
- id, email, password, fullName, phone, address, role, avatar

### Categories
- id, name, description, image

### Products
- id, name, description, price, discount, stock, brand, model, color, storage, ram, screenSize, camera, battery, os, images, categoryId, status

### Orders
- id, userId, totalAmount, shippingAddress, shippingPhone, shippingName, status, notes

### OrderItems
- id, orderId, productId, quantity, price

## API Endpoints

### Authentication
- `POST /api/auth/register` - Đăng ký tài khoản
- `POST /api/auth/login` - Đăng nhập
- `GET /api/auth/profile` - Lấy thông tin profile (cần auth)

### Products
- `GET /api/products` - Lấy danh sách sản phẩm (public)
- `GET /api/products/:id` - Lấy chi tiết sản phẩm (public)
- `POST /api/products` - Tạo sản phẩm (admin only)
- `PUT /api/products/:id` - Cập nhật sản phẩm (admin only)
- `DELETE /api/products/:id` - Xóa sản phẩm (admin only)

### Categories
- `GET /api/categories` - Lấy danh sách danh mục (public)
- `GET /api/categories/:id` - Lấy chi tiết danh mục (public)
- `POST /api/categories` - Tạo danh mục (admin only)
- `PUT /api/categories/:id` - Cập nhật danh mục (admin only)
- `DELETE /api/categories/:id` - Xóa danh mục (admin only)

### Orders
- `GET /api/orders` - Lấy danh sách đơn hàng (user: chỉ thấy của mình, admin: thấy tất cả)
- `GET /api/orders/:id` - Lấy chi tiết đơn hàng (cần auth)
- `POST /api/orders` - Tạo đơn hàng mới (cần auth)
- `PUT /api/orders/:id/status` - Cập nhật trạng thái đơn hàng (cần auth)
- `PUT /api/orders/:id/cancel` - Hủy đơn hàng (cần auth)

### Users
- `GET /api/users` - Lấy danh sách users (admin only)
- `GET /api/users/:id` - Lấy thông tin user (cần auth)
- `PUT /api/users/:id` - Cập nhật thông tin user (user: chỉ của mình, admin: tất cả)
- `DELETE /api/users/:id` - Xóa user (admin only)

## Phân quyền

- **User**: Có thể xem và mua sản phẩm, quản lý đơn hàng của mình
- **Admin**: Có tất cả quyền của user + quản lý sản phẩm, danh mục, users, và đơn hàng

## Authentication

Sử dụng JWT Bearer token. Thêm header sau vào các request cần authentication:
```
Authorization: Bearer <your-token>
```

