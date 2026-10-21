# HƯỚNG DẪN KIỂM THỬ RESTFUL API BẰNG POSTMAN — REMARKET

Tài liệu này cung cấp hướng dẫn thiết lập **Postman Collection**, thiết lập biến môi trường `baseUrl` và danh sách các Request mẫu đại diện đầy đủ các phương thức HTTP (`GET`, `POST`, `PUT`, `PATCH`, `DELETE`) cùng các trường hợp kiểm thử hợp lệ và ngoại lệ (Validation, Edge Cases).

---

## 1. THIẾT LẬP BIẾN MÔI TRƯỜNG POSTMAN (ENVIRONMENT)

1. Mở ứng dụng **Postman**.
2. Chọn **Environments** bên cột trái $\rightarrow$ Nhấp biểu tượng `+` (Create Environment).
3. Đặt tên Environment: `ReMarket Local`.
4. Thêm biến môi trường sau:
   - **VARIABLE:** `baseUrl`
   - **TYPE:** `default`
   - **INITIAL VALUE:** `http://localhost:3000/api`
   - **CURRENT VALUE:** `http://localhost:3000/api`
5. Nhấp nút **Save** và chọn môi trường `ReMarket Local` ở góc trên bên phải giao diện Postman.

---

## 2. DANH MỤC CÁC REQUEST KIỂM THỬ POSTMAN TIÊU BIỂU

### Nhóm 1: Hệ thống & Xác thực (Auth)

#### 1. Kiểm tra trạng thái máy chủ (Health Check)
- **Method:** `GET`
- **URL:** `{{baseUrl}}/health`
- **Headers:** Không yêu cầu
- **Status Code mong đợi:** `200 OK`
- **Response mẫu:**
  ```json
  {
    "status": "ok",
    "service": "ReMarket REST API",
    "uptime": 120,
    "timestamp": "2026-10-22T01:30:00.000Z",
    "database": "connected"
  }
  ```

#### 2. Đăng ký tài khoản thành viên mới
- **Method:** `POST`
- **URL:** `{{baseUrl}}/auth/register`
- **Headers:** `Content-Type: application/json`
- **Body (raw JSON):**
  ```json
  {
    "full_name": "Trần Thị Mai",
    "email": "maitran@gmail.com",
    "password": "password123",
    "phone": "0988776655",
    "address": "Quận 1, TP. Hồ Chí Minh"
  }
  ```
- **Status Code mong đợi:** `201 Created`
- **Response mẫu:**
  ```json
  {
    "success": true,
    "message": "Đăng ký tài khoản thành công! Bạn nhận được 50 điểm Eco khởi đầu.",
    "data": {
      "id": "usr-1729555123456",
      "email": "maitran@gmail.com",
      "full_name": "Trần Thị Mai",
      "role": "user",
      "eco_points": 50
    }
  }
  ```

#### 3. Đăng nhập tài khoản (Happy Path)
- **Method:** `POST`
- **URL:** `{{baseUrl}}/auth/login`
- **Headers:** `Content-Type: application/json`
- **Body (raw JSON):**
  ```json
  {
    "email": "user@remarket.vn",
    "password": "user123"
  }
  ```
- **Status Code mong đợi:** `200 OK`

#### 4. Đăng nhập sai mật khẩu (Edge Case)
- **Method:** `POST`
- **URL:** `{{baseUrl}}/auth/login`
- **Headers:** `Content-Type: application/json`
- **Body (raw JSON):**
  ```json
  {
    "email": "user@remarket.vn",
    "password": "wrongpassword"
  }
  ```
- **Status Code mong đợi:** `401 Unauthorized`
- **Response mẫu:**
  ```json
  {
    "success": false,
    "message": "Mật khẩu không chính xác. Vui lòng kiểm tra lại."
  }
  ```

---

### Nhóm 2: Sản phẩm & Tin đăng (Posts)

#### 5. Lấy danh sách tin đăng có bộ lọc (GET List)
- **Method:** `GET`
- **URL:** `{{baseUrl}}/posts?status=active&category=do-dien-tu`
- **Status Code mong đợi:** `200 OK`

#### 6. Lấy chi tiết tin đăng theo ID (GET Details)
- **Method:** `GET`
- **URL:** `{{baseUrl}}/posts/post-101`
- **Status Code mong đợi:** `200 OK`

#### 7. Đăng tin mới (POST Create)
- **Method:** `POST`
- **URL:** `{{baseUrl}}/posts`
- **Headers:** `Content-Type: application/json`
- **Body (raw JSON):**
  ```json
  {
    "title": "Tai nghe Sony WH-1000XM4 Cũ Like New",
    "category": "do-dien-tu",
    "price": 3800000,
    "description": "Tai nghe chống ồn đỉnh cao, pin còn 95%, đầy đủ hộp đựng và cáp sạc.",
    "location": "Hà Nội",
    "trade_type": "sell",
    "seller_id": "usr-101",
    "seller_name": "Nguyễn Văn An"
  }
  ```
- **Status Code mong đợi:** `201 Created`

#### 8. Cập nhật thông tin tin đăng (PUT Update)
- **Method:** `PUT`
- **URL:** `{{baseUrl}}/posts/post-101`
- **Headers:** `Content-Type: application/json`
- **Body (raw JSON):**
  ```json
  {
    "price": 17500000,
    "description": "Giảm giá nhanh cho anh em chốt trong ngày!"
  }
  ```
- **Status Code mong đợi:** `200 OK`

#### 9. Duyệt tin đăng (PATCH Status - Admin Action)
- **Method:** `PATCH`
- **URL:** `{{baseUrl}}/posts/post-101/status`
- **Headers:** `Content-Type: application/json`
- **Body (raw JSON):**
  ```json
  {
    "status": "active"
  }
  ```
- **Status Code mong đợi:** `200 OK`

#### 10. Gỡ tin đăng khỏi sàn (DELETE)
- **Method:** `DELETE`
- **URL:** `{{baseUrl}}/posts/post-101`
- **Status Code mong đợi:** `200 OK`

---

### Nhóm 3: Ví tiền & Quản trị viên (Admin)

#### 11. Yêu cầu rút tiền ví về ngân hàng (POST Withdraw)
- **Method:** `POST`
- **URL:** `{{baseUrl}}/wallet/withdraw`
- **Headers:** `Content-Type: application/json`
- **Body (raw JSON):**
  ```json
  {
    "user_id": "usr-101",
    "amount": 100000,
    "bank_info": "Vietcombank - 0123456789 - NGUYEN VAN AN"
  }
  ```
- **Status Code mong đợi:** `200 OK`

#### 12. Phê duyệt lệnh rút tiền (PATCH Approve Transaction)
- **Method:** `PATCH`
- **URL:** `{{baseUrl}}/transactions/tx-101/approve`
- **Status Code mong đợi:** `200 OK`

#### 13. Khóa tài khoản thành viên vi phạm (PATCH Toggle Lock)
- **Method:** `PATCH`
- **URL:** `{{baseUrl}}/users/usr-102/toggle-lock`
- **Status Code mong đợi:** `200 OK`

#### 14. Bác bỏ báo cáo vi phạm không có căn cứ (PATCH Dismiss Report)
- **Method:** `PATCH`
- **URL:** `{{baseUrl}}/reports/rep-101/dismiss`
- **Status Code mong đợi:** `200 OK`
