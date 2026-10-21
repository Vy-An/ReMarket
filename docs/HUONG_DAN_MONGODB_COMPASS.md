# HƯỚNG DẪN KIỂM TRA & QUẢN TRỊ DỮ LIỆU BẰNG MONGODB COMPASS — REMARKET

Tài liệu này hướng dẫn chi tiết cách sử dụng phần mềm **MongoDB Compass** để kiểm tra, xác nhận và quản lý dữ liệu thực tế cho dự án ReMarket theo yêu cầu của ASM.

---

## 1. THÔNG TIN KẾT NỐI MONGODB COMPASS

- **Loại cơ sở dữ liệu:** MongoDB Local (Community Server)
- **Chuỗi kết nối (Connection String):**
  ```text
  mongodb://127.0.0.1:27017
  ```
  *(Hoặc `mongodb://localhost:27017`)*
- **Tên cơ sở dữ liệu chính (Database Name):** `ReMarket`

### Các bước kết nối:
1. Mở ứng dụng **MongoDB Compass** trên máy tính.
2. Tại ô **New Connection / URI**, dán chuỗi: `mongodb://127.0.0.1:27017`
3. Nhấp nút **Connect**.
4. Trong danh sách database bên cột trái, tìm và nhấp chọn database **`ReMarket`**.

---

## 2. DANH SÁCH COLLECTIONS & CẤU TRÚC DỮ LIỆU CẦN KIỂM TRA

| Tên Collection | Số lượng Docs mẫu | Ý nghĩa dữ liệu | Các trường dữ liệu cốt lõi cần quan sát |
| :--- | :---: | :--- | :--- |
| **`users`** | 8 | Danh sách tài khoản người dùng và quản trị viên | `email`, `full_name`, `role` (`admin`/`user`), `wallet_balance`, `eco_points`, `is_locked` |
| **`posts`** | 11 | Các tin đăng sản phẩm, đồ cũ trên sàn | `title`, `price`, `category`, `trade_type`, `status` (`active`/`pending`/`rejected`/`hidden`), `seller_id` |
| **`categories`**| 10 | Danh mục ngành hàng và định mức giảm CO₂ | `name`, `slug`, `co2_quota`, `icon`, `status` (`active`/`hidden`) |
| **`transactions`**| 4 | Lịch sử nạp/rút tiền ví và đối soát kế toán | `user_id`, `type` (`deposit`/`withdraw`), `amount`, `status` (`completed`/`pending`/`rejected`) |
| **`reports`** | 2 | Danh sách phản ánh/tố cáo vi phạm từ cộng đồng | `target_id`, `reported_by`, `reason`, `severity`, `status` (`pending`/`dismissed`/`resolved`) |
| **`ecogifts`** | 6 | Kho quà tặng xanh quy đổi bằng điểm Eco | `title`, `cost` (điểm), `stock` (tồn kho), `status` |
| **`ecoexchanges`**| 0 | Lịch sử các lần thành viên thực hiện đổi quà | `user_id`, `gift_id`, `cost`, `status`, `time` |
| **`favorites`** | 0 | Danh sách bài đăng được thả tim yêu thích | `user_id`, `post_id` |
| **`conversations`**| 1 | Các đoạn chat trao đổi giữa người mua & người bán | `post_id`, `buyer_id`, `seller_id`, mảng `messages` |

---

## 3. CÁCH XÁC MINH DỮ LIỆU KHI THỰC HIỆN THAO TÁC QUA API HOẶC WEBSITE

Mỗi khi bạn thực hiện một thao tác trên website hoặc gửi request từ Postman, hãy mở Compass và xác nhận dữ liệu đã được ghi nhận:

### 3.1. Xác nhận Đăng ký thành viên mới:
- **Thao tác:** Đăng ký tài khoản trên trang `auth.html` hoặc gửi `POST /api/auth/register`.
- **Kiểm tra trong Compass:**
  1. Vào collection `users`.
  2. Bấm nút **Refresh** (biểu tượng xoay vòng).
  3. Tìm document có `email` vừa đăng ký.
  4. Xác nhận trường `eco_points` có giá trị `50` (điểm thưởng tân thủ).

### 3.2. Xác nhận Đăng tin sản phẩm mới:
- **Thao tác:** Đăng tin mới trên trang `post-product.html` hoặc gửi `POST /api/posts`.
- **Kiểm tra trong Compass:**
  1. Vào collection `posts`.
  2. Bấm **Refresh**.
  3. Tin đăng mới sẽ xuất hiện ở đầu bảng với `status: "active"`.
  4. Mở collection `users`, kiểm tra tài khoản người đăng tin được cộng thêm `+10` điểm vào `eco_points`.

### 3.3. Xác nhận Quản trị viên duyệt / từ chối tin:
- **Thao tác:** Trên trang `admin.html`, bấm "Duyệt" hoặc "Từ chối" tin đăng.
- **Kiểm tra trong Compass:**
  1. Vào collection `posts`.
  2. Tìm kiếm theo ID: `{ "id": "post-101" }`.
  3. Quan sát trường `status` chuyển thành `"active"` hoặc `"rejected"` kèm `reject_reason`.

### 3.4. Xác nhận Khóa / Mở khóa tài khoản:
- **Thao tác:** Trên tab Quản lý thành viên Admin, bấm "Khóa tài khoản".
- **Kiểm tra trong Compass:**
  1. Vào collection `users`.
  2. Tìm theo ID: `{ "id": "usr-102" }`.
  3. Xác nhận trường `is_locked` chuyển từ `false` sang `true`.

---

## 4. CÁCH TẠO BỘ LỌC TÌM KIẾM DỮ LIỆU NHANH TRONG COMPASS

Tại thanh công cụ **Filter** của từng collection trong Compass, bạn có thể nhập các câu lệnh JSON sau để lọc dữ liệu:

- Tìm người dùng có vai trò Admin:
  ```json
  { "role": "admin" }
  ```
- Tìm các tin đăng đang chờ duyệt:
  ```json
  { "status": "pending" }
  ```
- Tìm các giao dịch rút tiền đang chờ xử lý:
  ```json
  { "type": "withdraw", "status": "pending" }
  ```
- Tìm báo cáo vi phạm mức độ khẩn cấp cao:
  ```json
  { "severity": "high", "status": "pending" }
  ```
- Tìm các món đồ miễn phí (Tặng đồ):
  ```json
  { "trade_type": "give" }
  ```
