# Phone Store Mobile App

Ứng dụng mobile React Native cho cửa hàng điện thoại online.

## Công nghệ

- **React Native** với Expo
- **TypeScript**
- **React Navigation** cho navigation
- **Axios** cho API calls
- **AsyncStorage** cho local storage

## Cài đặt

1. Cài đặt dependencies:
```bash
npm install
```

2. Cập nhật API URL trong `src/config/api.ts`:
```typescript
const API_BASE_URL = 'http://your-server-ip:3000/api';
```

3. Chạy ứng dụng:
```bash
npm start
```

Sau đó chọn platform:
- `a` để chạy trên Android
- `i` để chạy trên iOS
- `w` để chạy trên Web

## Tính năng

- Đăng ký / Đăng nhập
- Xem danh sách sản phẩm
- Tìm kiếm sản phẩm
- Xem chi tiết sản phẩm
- Thêm vào giỏ hàng
- Xem giỏ hàng
- Đặt hàng
- Xem lịch sử đơn hàng
- Quản lý profile

