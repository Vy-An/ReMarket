# HƯỚNG DẪN THIẾT LẬP VÀ KHỞI CHẠY DỰ ÁN REMARKET

Tài liệu này hướng dẫn cách chạy độc lập cả **Backend Node.js/Express/MongoDB** và **Frontend HTML5/CSS3/JavaScript thuần**, giúp giảng viên hoặc người chấm bài có thể khởi chạy và nghiệm thu nhanh chóng.

---

## 1. YÊU CẦU MÔI TRƯỜNG

- **Node.js:** Phiên bản 18.x trở lên (Khuyến nghị LTS 20.x hoặc 24.x).
- **MongoDB:** MongoDB Community Server (v6.x, v7.x hoặc v8.x) đang chạy dịch vụ tại `localhost:27017`.
- **Trình duyệt:** Google Chrome, Microsoft Edge, hoặc Firefox hiện đại.
- **Phần mềm kiểm thử & quản trị:**
  - MongoDB Compass
  - Postman (hoặc Postman Web)

---

## 2. KHỞI CHẠY BACKEND NODE.JS / EXPRESS

1. Mở cửa sổ Terminal (PowerShell hoặc Command Prompt hoặc Git Bash).
2. Di chuyển vào thư mục `backend`:
   ```bash
   cd remarket/backend
   ```
3. Cài đặt các thư viện cần thiết (nếu là lần đầu tải code):
   ```bash
   npm install
   ```
4. Khởi chạy máy chủ API:
   ```bash
   npm start
   ```
   *(Hoặc chạy ở chế độ phát triển tự động reload: `npm run dev`)*
5. Quan sát thông báo khởi động trên Terminal:
   ```text
   ======================================================
   🚀 [Server] ReMarket Backend REST API is running on http://localhost:3000
   📡 [Endpoints] API Base:   http://localhost:3000/api
   🩺 [Health Check] Status:  http://localhost:3000/api/health
   🌐 [Frontend Ready] Static: http://localhost:3000 / or standalone port 5500
   ======================================================
   ```
6. **Kiểm tra nhanh máy chủ:** Mở trình duyệt truy cập `http://localhost:3000/api/health`, nếu trả về JSON có `"database": "connected"` là hệ thống đã sẵn sàng 100%.

7. **Chạy kiểm thử tự động toàn diện (Test Suite):**
   ```bash
   npm test
   ```
   Lệnh này sẽ tự động chạy toàn bộ **28 ca kiểm thử End-to-End** trên cơ sở dữ liệu kiểm thử biệt lập `ReMarket_test` (bảo toàn 100% dữ liệu trình diễn trong `ReMarket`), kiểm tra từ đăng ký, đăng nhập, nạp/rút tiền ví, đổi quà Eco, tạo hội thoại chat, báo cáo vi phạm đến kiểm duyệt bài đăng và khóa tài khoản Admin.

---

## 3. KHỞI CHẠY FRONTEND ĐỘC LẬP

Frontend được viết hoàn toàn bằng **HTML5, CSS3 và JavaScript thuần**, hoàn toàn độc lập với backend. Bạn có thể khởi chạy bằng 1 trong các cách sau:

### Cách 1: Sử dụng tiện ích Live Server trong VS Code (Khuyên dùng nhất)
1. Mở thư mục `remarket/frontend` bằng **Visual Studio Code**.
2. Nhấp chuột phải vào file `index.html`.
3. Chọn **Open with Live Server** (Phím tắt `Alt + L, Alt + O`).
4. Giao diện sẽ tự động mở trên trình duyệt tại địa chỉ `http://127.0.0.1:5500` hoặc `http://localhost:5500`.

### Cách 2: Sử dụng công cụ `npx serve` (Không cần cài phần mềm)
Mở một cửa sổ Terminal mới:
```bash
cd remarket
npx serve frontend -p 5500
```
Mở trình duyệt truy cập: `http://localhost:5500`.

### Cách 3: Mở trực tiếp file HTML
Bạn có thể nhấp đúp trực tiếp vào file `frontend/index.html` để mở trong trình duyệt Chrome/Edge. Vì file `frontend/js/services/api.js` đã cấu hình `API_BASE_URL: 'http://localhost:3000/api'`, frontend sẽ tự động gọi API sang máy chủ backend cổng 3000 thông qua cơ chế CORS đã bật.

---

## 4. TÀI KHOẢN TRẢI NGHIỆM SẴN CÓ TRONG CƠ SỞ DỮ LIỆU

Hệ thống đã tự động nạp sẵn tài khoản mẫu (Auto-seeded) trong MongoDB:

| Loại tài khoản | Email đăng nhập | Mật khẩu | Chức năng nổi bật |
| :--- | :--- | :--- | :--- |
| **Quản trị viên (Admin)** | `admin@remarket.vn` | `admin123` | Toàn quyền truy cập 8 tab Admin tại `admin.html`: Duyệt tin, gỡ tin, khóa tài khoản vi phạm, duyệt rút tiền, quản lý ngành hàng |
| **Thành viên mẫu 1 (User)** | `user@remarket.vn` | `user123` | Người dùng đã có sẵn tin đăng, ví tiền và lịch sử điểm Eco |
| **Thành viên mẫu 2 (User)** | `tranminhduc@gmail.com` | `123456` | Người mua đồ cũ thường xuyên |

> [!TIP]  
> Trên trang đăng nhập `auth.html`, bạn có thể nhấp trực tiếp vào các nút **"1-Click Đăng nhập Demo Thành viên"** hoặc **"1-Click Đăng nhập Demo Admin"** để hệ thống tự động điền và đăng nhập ngay lập tức qua API mà không cần gõ bàn phím.
