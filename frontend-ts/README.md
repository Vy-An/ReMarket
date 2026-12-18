# ReMarket Frontend — Pure TypeScript + Vite SPA

Giao diện SPA mới của **ReMarket** đúng định hướng nền tảng trung gian giúp người dùng **tặng, đổi và bán lại đồ đã qua sử dụng còn mới**, kết nối gặp mặt trực tiếp an toàn.

## Đặc điểm kiến trúc
- **Không dùng React** (100% TypeScript thuần + Vite).
- **1 file HTML duy nhất:** `index.html`.
- **Không đụng vào `backend/views/`**, toàn bộ giao diện người dùng chạy độc lập bằng TypeScript SPA tại đây.
- Gọi REST API của Backend Node.js qua proxy `/api` (và ảnh `/images`) trong `vite.config.ts`.
- Không có ví điện tử, nạp/rút tiền, giữ tiền hộ hay kho đổi quà thương mại.

## Cách chạy local
1. Đảm bảo MongoDB đang chạy ở cổng `27017`.
2. Terminal 1 — Backend Node.js (cổng `3000`):
   ```bash
   cd backend
   npm start
   ```
3. Terminal 2 — Frontend TypeScript (cổng `5173`):
   ```bash
   cd frontend-ts
   npm install
   npm run dev
   ```
4. Mở trình duyệt tại `http://localhost:5173`.

## Kiểm tra kiểu & build production
```bash
cd frontend-ts
npm run build
```

## Các route chính trong SPA
- `/` — Trang chủ giới thiệu luồng trao đổi & món đồ mới đăng
- `/explore` — Khám phá & lọc theo hình thức (`Tặng 0đ`, `Đổi đồ`, `Bán lại`), độ mới (`Như mới`, `Rất mới`, `Còn dùng tốt`), khu vực
- `/listings/:id` — Chi tiết món đồ, lưu tin, nhắn tin, đề nghị trao đổi/hẹn lấy, báo cáo vi phạm
- `/listings/new` & `/listings/:id/edit` — Form đăng/sửa đồ còn mới (bắt buộc xác nhận độ mới & ưu tiên gặp công cộng)
- `/me/listings` — Quản lý tin của tôi
- `/me/favorites` — Tin đã lưu
- `/exchanges` & `/exchanges/:id` — Đề nghị trao đổi, lịch hẹn gặp công cộng, xác nhận hoàn tất 2 chiều & đánh giá uy tín
- `/messages` — Chat trực tiếp gắn ngữ cảnh món đồ
- `/users/:id` — Hồ sơ uy tín công khai
- `/me/settings` — Cài đặt hồ sơ & đổi mật khẩu
- `/admin` — Quản trị cộng đồng tinh gọn (5 tab: Tổng quan, Kiểm duyệt tin, Báo cáo, Danh mục & CO₂, Thành viên)
