# Khắc phục lỗi Network Error

## Vấn đề

Lỗi `Network Error` xảy ra khi mobile app không thể kết nối với backend API.

## Các nguyên nhân và cách khắc phục

### 1. URL API sai

**Kiểm tra:** Mở file `mobile/src/config/api.ts`

**Sửa:**
- Đảm bảo URL không có dấu cách ở đầu
- URL phải có `/api` ở cuối (ví dụ: `https://abc123.ngrok-free.app/api`)
- Không có dấu `/` thừa ở cuối

**Ví dụ đúng:**
```typescript
const API_BASE_URL = 'https://abc123.ngrok-free.app/api';
```

**Ví dụ sai:**
```typescript
const API_BASE_URL = ' https://abc123.ngrok-free.app'; // Có space và thiếu /api
```

### 2. Ngrok URL đã hết hạn

Ngrok free plan chỉ valid trong một session. Khi khởi động lại ngrok, URL sẽ thay đổi.

**Cách kiểm tra:**
1. Mở terminal chạy ngrok
2. Xem URL mới trong terminal
3. Cập nhật URL trong `mobile/src/config/api.ts`

**Cách lấy URL ngrok mới:**
```bash
# Terminal 1: Chạy backend
cd backend
npm run dev

# Terminal 2: Chạy ngrok
ngrok http 3003
```

Copy URL từ ngrok (ví dụ: `https://abc123.ngrok-free.app`) và thêm `/api` vào cuối.

### 3. Backend chưa chạy

**Kiểm tra:**
1. Mở terminal chạy backend
2. Xem có log `🚀 Server is running on port 3003` không
3. Nếu không có, khởi động lại backend:
   ```bash
   cd backend
   npm run dev
   ```

### 4. Ngrok chưa chạy hoặc kết nối sai port

**Kiểm tra:**
1. Ngrok có đang chạy không?
2. Ngrok có đang forward đúng port không? (phải là port backend đang chạy)

**Sửa:**
```bash
# Nếu backend chạy trên port 3003
ngrok http 3003

# Nếu backend chạy trên port khác, thay 3003 bằng port đó
```

### 5. Firewall/Antivirus chặn kết nối

**Kiểm tra:**
- Tạm thời tắt firewall/antivirus để test
- Hoặc thêm exception cho ngrok và port 3003

### 6. CORS error (ít khi xảy ra với ngrok)

Nếu vẫn lỗi, kiểm tra CORS trong backend:
```typescript
// backend/src/server.ts
app.use(cors({
  origin: '*', // Cho phép tất cả
  credentials: true
}));
```

## Cách test kết nối

### 1. Test từ browser

Mở trình duyệt và truy cập:
```
https://your-ngrok-url.ngrok-free.app/api/health
```

Nếu thấy JSON response, backend đang chạy tốt.

### 2. Test từ mobile app

Thêm log để debug:
```typescript
// mobile/src/config/api.ts
console.log('API Base URL:', API_BASE_URL);
```

Kiểm tra console log trong mobile app để xem URL có đúng không.

## Cấu hình ngrok cho development

### Option 1: Ngrok Free (tạm thời)

```bash
ngrok http 3003
```
- URL thay đổi mỗi lần restart
- Có thể bị giới hạn bandwidth

### Option 2: Ngrok với domain tĩnh (cần account)

```bash
ngrok http 3003 --domain=your-domain.ngrok-free.app
```

### Option 3: Dùng local network IP (không cần ngrok)

Nếu mobile và máy tính cùng mạng Wi-Fi:

1. Lấy IP máy tính:
   ```bash
   # Windows
   ipconfig
   
   # Mac/Linux
   ifconfig
   ```

2. Cập nhật API URL:
   ```typescript
   const API_BASE_URL = 'http://192.168.1.100:3003/api'; // Thay bằng IP của bạn
   ```

3. **Lưu ý:** Backend phải bind với `0.0.0.0` không phải `localhost`:
   ```typescript
   // backend/src/server.ts
   app.listen(PORT, '0.0.0.0', () => {
     console.log(`🚀 Server is running on port ${PORT}`);
   });
   ```

## Checklist khắc phục

- [ ] Backend đang chạy trên port đúng
- [ ] Ngrok đang chạy và forward đúng port
- [ ] URL trong `mobile/src/config/api.ts` đúng (không có space, có `/api`)
- [ ] Test được truy cập từ browser
- [ ] Không có firewall chặn
- [ ] Restart mobile app sau khi sửa URL

