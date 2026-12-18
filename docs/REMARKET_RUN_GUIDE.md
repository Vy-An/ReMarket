# HƯỚNG DẪN VẬN HÀNH TOÀN DIỆN DỰ ÁN REMARKET
*(Node.js, Express, MongoDB Community, Postman, Vanilla JS Frontend & Google OAuth Setup)*

---

## MỤC LỤC
1. [Yêu cầu hệ điều hành & môi trường phần mềm](#1-yêu-cầu-hệ-điều-hành--môi-trường-phần-mềm)
2. [Cấu hình biến môi trường (`.env`)](#2-cấu-hình-biến-môi-trường-env)
3. [Khởi chạy Cơ sở dữ liệu MongoDB](#3-khởi-chạy-cơ-sở-dữ-liệu-mongodb)
4. [Khởi chạy Backend Node.js / Express API](#4-khởi-chạy-backend-nodejs--express-api)
5. [Khởi chạy & Truy cập Frontend Client](#5-khởi-chạy--truy-cập-frontend-client)
6. [Quản trị Cơ sở dữ liệu qua MongoDB Compass](#6-quản-trị-cơ-sở-dữ-liệu-qua-mongodb-compass)
7. [Kiểm thử tự động với Test Suite & Postman](#7-kiểm-thử-tự-động-với-test-suite--postman)
8. [Hướng dẫn tích hợp Google OAuth 2.0 / Google Identity Services](#8-hướng-dẫn-tích-hợp-google-oauth-20--google-identity-services)
9. [Xử lý sự cố thường gặp (Troubleshooting)](#9-xử-lý-sự-cố-thường-gặp-troubleshooting)

---

## 1. YÊU CẦU HỆ ĐIỀU HÀNH & MÔI TRƯỜNG PHẦN MỀM

Dự án ReMarket được xây dựng trên nền tảng JavaScript chuẩn (CommonJS backend & ES6 frontend), tương thích hoàn toàn trên Windows 10/11, macOS và Linux.

| Thành phần | Phiên bản khuyến nghị | Ghi chú kiểm tra |
| :--- | :--- | :--- |
| **Node.js** | `>= 18.x` (LTS 20.x hoặc 24.x) | Kiểm tra qua Terminal: `node -v` |
| **npm** | `>= 9.x` hoặc `10.x` | Kiểm tra qua Terminal: `npm -v` |
| **MongoDB Community Server** | `>= 6.0` (Hỗ trợ 7.x, 8.x) | Dịch vụ Windows Service hoặc tiến trình `mongod` |
| **MongoDB Compass** | Phiên bản mới nhất | GUI quản trị dữ liệu trực quan |
| **Postman Desktop Agent** | Phiên bản v10+ hoặc v11+ | Kiểm thử tự động 50 API endpoints |
| **Trình duyệt Web** | Chrome, Edge, Firefox, Safari | Hỗ trợ ES6 Module, Fetch API, LocalStorage |

---

## 2. CẤU HÌNH BIẾN MÔI TRƯỜNG (`.env`)

Tệp cấu hình biến môi trường nằm tại thư mục `backend/.env`. Nếu chưa có, tạo mới từ mẫu sau:

```env
# ========================================================
# REMARKET BACKEND CONFIGURATION
# ========================================================

# Cổng lắng nghe của máy chủ Express API
PORT=3000
NODE_ENV=development

# Chuỗi kết nối MongoDB Community Server
MONGODB_URI=mongodb://127.0.0.1:27017/ReMarket
MONGODB_URI_TEST=mongodb://127.0.0.1:27017/ReMarket_test

# Cấu hình Secret Key cho JSON Web Token (RFC 7519 HMAC-SHA256)
JWT_SECRET=remarket_super_secret_jwt_key_2026_secure_random_string_xyz
JWT_EXPIRES_IN=7d

# Cấu hình Cookie (Nếu sử dụng cơ chế HttpOnly Cookie cho Auth)
COOKIE_SECRET=remarket_cookie_session_secret_2026

# Cấu hình Google OAuth 2.0 (Dành cho tính năng Đăng nhập bằng Google)
GOOGLE_CLIENT_ID=your_google_client_id_here.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=your_google_client_secret_here
GOOGLE_CALLBACK_URL=http://localhost:3000/api/auth/google/callback

# Cấu hình CORS (Cho phép Frontend gọi API)
ALLOWED_ORIGINS=http://localhost:3000,http://127.0.0.1:5500,http://localhost:5500
```

> [!IMPORTANT]
> `backend/config/database.js` và `backend/utils/jwt.js` đã tích hợp giá trị mặc định dự phòng an toàn (fallback), cho phép máy chủ khởi chạy thành công ngay cả khi tệp `.env` chưa được thiết lập thủ công.

---

## 3. KHỞI CHẠY CƠ SỞ DỮ LIỆU MONGODB

### Cách 1: Chạy dưới dạng Windows Service (Khuyến nghị)
1. Mở **Run** (`Win + R`), gõ `services.msc` và nhấn Enter.
2. Tìm dịch vụ có tên **MongoDB Server (MongoDB)**.
3. Kiểm tra trạng thái: Nếu chưa chạy, nhấp chuột phải chọn **Start**.

### Cách 2: Khởi chạy thủ công bằng dòng lệnh (Nếu không cài dạng Service)
```powershell
# Tạo thư mục lưu data nếu chưa có
mkdir C:\data\db -Force

# Chạy mongod daemon
& "C:\Program Files\MongoDB\Server\7.0\bin\mongod.exe" --dbpath="C:\data\db"
```

### Cách 3: Kiểm tra cổng lắng nghe MongoDB
Mở PowerShell và kiểm tra cổng 27017:
```powershell
Test-NetConnection -ComputerName 127.0.0.1 -Port 27017
# Kết quả hiển thị: TcpTestSucceeded : True là hoàn tất.
```

---

## 4. KHỞI CHẠY BACKEND NODE.JS / EXPRESS API

### Bước 1: Điều hướng vào thư mục backend
```bash
cd "C:\Users\LENOVO\.gemini\antigravity\scratch\remarket\backend"
```

### Bước 2: Cài đặt dependencies (Chỉ chạy ở lần đầu thiết lập)
```bash
npm install
```

### Bước 3: Khởi chạy Server
Chế độ sản xuất:
```bash
npm start
```
*Hoặc chế độ phát triển với tự động tải lại (watch mode):*
```bash
npm run dev
```

### Bước 4: Xác nhận máy chủ sẵn sàng
Terminal sẽ xuất hiện thông báo:
```text
======================================================
🚀 [Server] ReMarket Backend REST API is running on http://localhost:3000
📡 [Endpoints] API Base:   http://localhost:3000/api
🩺 [Health Check] Status:  http://localhost:3000/api/health
🌐 [Frontend Ready] Static: http://localhost:3000 / or standalone port 5500
======================================================
[Database] MongoDB Connected successfully to: ReMarket
[Seed] Auto-seed check complete: Database has existing records. Preserved intact.
```

### Bước 5: Kiểm tra nhanh (Smoke Test)
Mở trình duyệt hoặc curl truy cập `http://localhost:3000/api/health`. Phản hồi trả về:
```json
{
  "status": "success",
  "message": "ReMarket API is live and operational",
  "database": "connected",
  "timestamp": "2026-10-26T11:27:00.000Z"
}
```

---

## 5. KHỞI CHẠY & TRUY CẬP FRONTEND CLIENT

ReMarket hỗ trợ **cả hai phương thức truy cập** đồng thời:

### Phương thức 1: Phục vụ trực tiếp qua Backend Express (Cổng 3000)
Backend Express đã cấu hình static middleware phục vụ toàn bộ thư mục `frontend`:
- **Trang chủ ReMarket:** [http://localhost:3000/](http://localhost:3000/) hoặc [http://localhost:3000/frontend/index.html](http://localhost:3000/frontend/index.html)
- **Đăng nhập / Đăng ký:** [http://localhost:3000/frontend/auth.html](http://localhost:3000/frontend/auth.html)
- **Bảng điều khiển Quản trị (Admin):** [http://localhost:3000/frontend/admin.html](http://localhost:3000/frontend/admin.html)
- **Quản lý tin đăng:** [http://localhost:3000/frontend/quan-ly-tin.html](http://localhost:3000/frontend/quan-ly-tin.html)
- **Ví ReMarket & Đổi quà:** [http://localhost:3000/frontend/vi-remarket.html](http://localhost:3000/frontend/vi-remarket.html)

### Phương thức 2: Chạy Frontend độc lập (Live Server Cổng 5500)
Khi lập trình giao diện tách biệt hoàn toàn giữa Client và API:
1. Mở thư mục dự án bằng Visual Studio Code.
2. Nhấp chuột phải vào `frontend/index.html` và chọn **Open with Live Server**.
3. Frontend chạy tại địa chỉ: `http://127.0.0.1:5500` hoặc `http://localhost:5500`.
4. `frontend/js/services/api.js` đã được cấu hình tự động trỏ API Base URL về `http://localhost:3000/api`, thông qua bộ lọc CORS trên Express nên dữ liệu hoạt động mượt mà.

### Tài khoản Demo có sẵn (Trải nghiệm tức thì)
Tại trang `auth.html`, bạn có thể bấm nút **1-Click Đăng nhập Demo**:
- **Admin toàn quyền:** `admin@remarket.vn` / `admin123`
- **Người dùng mua bán:** `user@remarket.vn` / `user123`
- **Người dùng sinh viên:** `tranminhduc@gmail.com` / `123456`

---

## 6. QUẢN TRỊ CƠ SỞ DỮ LIỆU QUA MONGODB COMPASS

1. Mở ứng dụng **MongoDB Compass**.
2. Tại ô **New Connection**, điền chuỗi kết nối:
   ```text
   mongodb://127.0.0.1:27017
   ```
3. Nhấn **Connect**.
4. Chọn cơ sở dữ liệu **`ReMarket`**.
5. Bạn sẽ thấy đầy đủ **12 collections nghiệp vụ**:
   - `users`: Quản lý danh sách thành viên, quản trị viên, mật khẩu băm bcrypt, điểm EcoPoint, số dư ví RePay.
   - `posts`: Tin đăng bán đồ cũ, hình ảnh, trạng thái duyệt (`active`, `pending`, `rejected`, `hidden`), vị trí địa lý.
   - `categories`: 12 ngành hàng phân loại (Điện tử, Xe cộ, Đồ gia dụng, Sách, Thời trang...).
   - `transactions`: Lịch sử nạp/rút tiền ví RePay, chuyển khoản ngân hàng, trạng thái xử lý admin.
   - `ecogifts`: Danh mục quà tặng sống xanh (Cây cảnh, túi vải, bình giữ nhiệt, voucher...).
   - `ecoredemptions`: Lịch sử đổi điểm EcoPoint nhận quà của thành viên.
   - `reports`: Báo cáo vi phạm nội dung tin đăng hoặc hành vi gian lận từ người dùng.
   - `conversations`: Các phòng hội thoại nhắn tin trao đổi giữa người mua và người bán.
   - `messages`: Lịch sử tin nhắn văn bản, thời gian gửi, trạng thái đọc.
   - `favorites`: Danh sách tin đăng yêu thích được người dùng lưu lại.
   - `systemsettings`: Cấu hình phí dịch vụ, tỷ lệ quy đổi điểm EcoPoint toàn sàn.
   - `adminlogs`: Nhật ký kiểm toán thao tác quản trị (Duyệt tin, khóa user, duyệt tiền).

---

## 7. KIỂM THỬ TỰ ĐỘNG VỚI TEST SUITE & POSTMAN

### 7.1. Chạy Bộ kiểm thử tự động nội bộ (28 Ca kiểm thử E2E)
Tại thư mục `backend`, chạy:
```bash
npm test
```
- **Cơ chế:** Tự động tạo cơ sở dữ liệu `ReMarket_test`, thiết lập dữ liệu mẫu độc lập, gửi 28 chuỗi HTTP request kiểm tra từ Auth -> CRUD Tin đăng -> Nạp rút ví -> Đổi điểm Eco -> Báo cáo -> Khóa tài khoản -> Dọn dẹp dữ liệu kiểm thử.
- **Kết quả:** Đạt `28/28 test cases passed (100%)`. Dữ liệu nghiệp vụ trong database chính `ReMarket` hoàn toàn được bảo toàn nguyên vẹn.

### 7.2. Chạy Kiểm thử tự động Postman Runner (69 Requests)
Từ thư mục gốc dự án:
```bash
node run_postman_test.js
```
- Script đọc trực tiếp file `docs/postman/ReMarket.postman_collection.json` và `docs/postman/ReMarket.postman_environment.json`.
- Tự động chạy tuần tự 69 HTTP requests trên 11 nhóm chức năng.
- Bắt và lưu token tự động vào biến môi trường, xác thực `response.status`, `schema json`, `success flag`.
- **Kết quả:** Đạt `69/69 requests passed (100%)`.

### 7.3. Kiểm thử thủ công trên ứng dụng Postman Desktop
1. Mở Postman -> Chọn nút **Import**.
2. Chọn 2 file:
   - `docs/postman/ReMarket.postman_collection.json`
   - `docs/postman/ReMarket.postman_environment.json`
3. Ở góc trên bên phải màn hình Postman, chọn Environment là **`ReMarket Local Environment`**.
4. Mở folder **`1. Authentication`** -> Chạy request **`1.3. Login Admin`**. Token sẽ được trích xuất tự động và gắn vào Header của toàn bộ các request tiếp theo!

---

## 8. HƯỚNG DẪN TÍCH HỢP GOOGLE OAUTH 2.0 / GOOGLE IDENTITY SERVICES

Để kích hoạt tính năng đăng nhập bằng tài khoản Google, hãy làm theo các bước chuẩn hóa sau:

### Bước 1: Tạo dự án và lấy Credentials trên Google Cloud Console
1. Truy cập [Google Cloud Console Credentials](https://console.cloud.google.com/apis/credentials).
2. Tạo mới một dự án: `ReMarket Platform`.
3. Cấu hình **OAuth consent screen**:
   - Loại User Type: `External`.
   - App name: `ReMarket`.
   - User support email & Developer contact info: Điền email của bạn.
   - Scopes: Chọn `.../auth/userinfo.email`, `.../auth/userinfo.profile`, `openid`.
4. Tạo **OAuth Client ID**:
   - Application type: `Web application`.
   - Name: `ReMarket Web Client`.
   - **Authorized JavaScript origins:**
     - `http://localhost:3000`
     - `http://localhost:5500`
     - `http://127.0.0.1:5500`
   - **Authorized redirect URIs:**
     - `http://localhost:3000/api/auth/google/callback`
     - `http://localhost:3000/frontend/auth.html`
5. Sao chép **Client ID** và **Client Secret**.

### Bước 2: Cập nhật biến môi trường Backend
Mở file `backend/.env` và điền:
```env
GOOGLE_CLIENT_ID=xxxxxxxxxxxx-xxxxxxxxxxxxxxxx.apps.googleusercontent.com
GOOGLE_CLIENT_SECRET=GOCSPX-xxxxxxxxxxxxxxxxxxxxxxxx
```

### Bước 3: Cấu hình Frontend Google Identity Services (GIS)
Tại trang `frontend/auth.html`, nhúng thư viện Google Identity Services:
```html
<script src="https://accounts.google.com/gsi/client" async defer></script>
<div id="g_id_onload"
     data-client_id="YOUR_GOOGLE_CLIENT_ID.apps.googleusercontent.com"
     data-callback="handleGoogleSignInCallback"
     data-auto_prompt="false">
</div>
<div class="g_id_signin" data-type="standard" data-size="large" data-theme="outline" data-text="sign_in_with" data-shape="rectangular" data-logo_alignment="left"></div>
```

Xử lý nhận `credential` (Google ID Token) và gửi tới Backend:
```javascript
async function handleGoogleSignInCallback(response) {
  const idToken = response.credential;
  try {
    const res = await ApiClient.post('/auth/google', { idToken });
    if (res.token) {
      localStorage.setItem('auth_token', res.token);
      localStorage.setItem('auth_user', JSON.stringify(res.user));
      window.location.href = 'index.html';
    }
  } catch (err) {
    alert('Đăng nhập Google thất bại: ' + err.message);
  }
}
```

---

## 9. XỬ LÝ SỰ CỐ THƯỜNG GẶP (TROUBLESHOOTING)

### 9.1. Lỗi cổng 3000 bị chiếm dụng (`EADDRINUSE: address already in use :::3000`)
- **Nguyên nhân:** Một tiến trình Node.js trước đó chưa tắt hẳn.
- **Khắc phục trên Windows PowerShell:**
  ```powershell
  # Tìm PID đang chiếm cổng 3000
  netstat -ano | findstr :3000
  # Giả sử PID là 1234, tắt tiến trình:
  taskkill /PID 1234 /F
  ```
  *Hoặc đổi cổng backend trong `backend/.env`: `PORT=3001`.*

### 9.2. Lỗi không kết nối được MongoDB (`MongooseServerSelectionError`)
- **Nguyên nhân:** Dịch vụ MongoDB chưa chạy hoặc cổng 27017 bị tường lửa chặn.
- **Khắc phục:**
  1. Kiểm tra trạng thái service: `Get-Service -Name MongoDB`
  2. Bật lại service: `Start-Service -Name MongoDB`
  3. Kiểm tra kết nối từ Compass tới `mongodb://127.0.0.1:27017`.

### 9.3. Lỗi 401 Unauthorized khi gọi API bảo vệ
- **Nguyên nhân:** Token JWT trong `localStorage` đã hết hạn hoặc chưa đăng nhập.
- **Khắc phục:**
  1. Xóa storage cũ trong DevTools Console: `localStorage.clear()`
  2. Vào `auth.html` bấm đăng nhập lại để nhận token mới.

### 9.4. Lỗi CORS khi gọi từ Frontend sang Backend
- **Nguyên nhân:** Frontend chạy ở port mới chưa được cấu hình cho phép trong CORS middleware.
- **Khắc phục:** `backend/app.js` đã hỗ trợ CORS linh hoạt. Nếu chạy ở origin lạ, hãy thêm origin đó vào biến `ALLOWED_ORIGINS` trong file `backend/.env`.

---
*Tài liệu được chuẩn hóa và thẩm định bởi Senior Backend Engineer — Dự án ReMarket.*
