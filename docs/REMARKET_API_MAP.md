# BẢN ĐỒ CHI TIẾT RESTFUL API — DỰ ÁN REMARKET
**Tiêu chuẩn kiến trúc:** RESTful API chuẩn RFC 7231  
**Môi trường thử nghiệm:** `baseUrl = http://localhost:3000/api`  
**Cơ chế xác thực:** JWT Bearer Token (`Authorization: Bearer <token>`)  
**Tổng số Endpoints:** 50 API Routes (Bao phủ 100% nghiệp vụ sàn ReMarket)  

---

## 1. PHÂN NHÓM 1: AUTHENTICATION (XÁC THỰC TÀI KHOẢN)

### 1.1. Đăng ký tài khoản thành viên mới
- **Method:** `POST`
- **URL:** `{{baseUrl}}/auth/register`
- **Mục đích:** Tạo tài khoản mới, cấp 50 điểm Eco khởi đầu và trả về JWT Token.
- **Middleware:** Không yêu cầu (Public).
- **Request Body (application/json):**
  ```json
  {
    "full_name": "Hoàng Minh Trí",
    "email": "trihoang_{{$timestamp}}@gmail.com",
    "password": "matkhauantoan123",
    "phone": "0977889900",
    "address": "Quận 7, TP. Hồ Chí Minh"
  }
  ```
- **Response thành công (201 Created):**
  ```json
  {
    "success": true,
    "message": "Đăng ký tài khoản thành công! Bạn nhận được 50 điểm Eco khởi đầu.",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "data": {
      "id": "usr-1729581234567",
      "email": "trihoang_1729581234567@gmail.com",
      "full_name": "Hoàng Minh Trí",
      "role": "user",
      "wallet_balance": 0,
      "eco_points": 50,
      "badge": "Eco Starter"
    }
  }
  ```
- **Các trường hợp lỗi:**
  - `400 Bad Request`: Thiếu email, mật khẩu hoặc họ tên (`"Vui lòng cung cấp đầy đủ email, mật khẩu và họ tên."`).
  - `400 Bad Request`: Trùng email đã tồn tại (`"Email này đã được đăng ký trên hệ thống."`).
- **Quyền truy cập:** Khách vãng lai (Chưa đăng nhập).
- **Postman Test Assertion:**
  ```javascript
  pm.test("Status code is 201", () => pm.response.to.have.status(201));
  pm.test("Token returned", () => pm.expect(pm.response.json().token).to.be.a('string'));
  ```

### 1.2. Đăng nhập hệ thống (User / Admin)
- **Method:** `POST`
- **URL:** `{{baseUrl}}/auth/login`
- **Mục đích:** Xác thực danh tính qua Email/Username/Phone và mật khẩu, trả về thông tin User và JWT Token.
- **Middleware:** Không yêu cầu (Public).
- **Request Body (application/json):**
  ```json
  {
    "email": "user@remarket.vn",
    "password": "user123"
  }
  ```
  *(Đối với Admin: `email: "admin@remarket.vn"`, `password: "admin123"`)*
- **Response thành công (200 OK):**
  ```json
  {
    "success": true,
    "message": "Đăng nhập thành công! Chào mừng Nguyễn Văn An",
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "data": {
      "id": "usr-101",
      "email": "user@remarket.vn",
      "full_name": "Nguyễn Văn An",
      "role": "user",
      "wallet_balance": 500000,
      "eco_points": 280
    }
  }
  ```
- **Các trường hợp lỗi:**
  - `400 Bad Request`: Thiếu email hoặc mật khẩu.
  - `401 Unauthorized`: Sai mật khẩu hoặc tài khoản không tồn tại.
  - `403 Forbidden`: Tài khoản bị khóa do vi phạm (`is_locked: true`).
- **Quyền truy cập:** Public.
- **Postman Test Assertion:**
  ```javascript
  pm.test("Status code is 200", () => pm.response.to.have.status(200));
  pm.test("Save token", () => {
    var res = pm.response.json();
    pm.environment.set("token", res.token);
  });
  ```

### 1.3. Lấy thông tin phiên hiện tại
- **Method:** `GET`
- **URL:** `{{baseUrl}}/auth/me`
- **Mục đích:** Xác minh tính hợp lệ của token và nạp lại thông tin người dùng mới nhất từ MongoDB khi reload trang.
- **Middleware:** `verifyToken` (hoặc kiểm tra token trong handler).
- **Request Headers:** `Authorization: Bearer {{token}}`
- **Response thành công (200 OK):**
  ```json
  {
    "success": true,
    "authenticated": true,
    "data": {
      "id": "usr-101",
      "email": "user@remarket.vn",
      "full_name": "Nguyễn Văn An",
      "role": "user",
      "wallet_balance": 500000,
      "eco_points": 280
    }
  }
  ```
- **Các trường hợp lỗi:** `200 OK` với `authenticated: false` nếu chưa đăng nhập hoặc token hết hạn.
- **Quyền truy cập:** Người dùng có token.

### 1.4. Đăng xuất tài khoản
- **Method:** `POST`
- **URL:** `{{baseUrl}}/auth/logout`
- **Mục đích:** Xóa dọn sạch cookie và ghi nhận kết thúc phiên.
- **Response thành công (200 OK):** `{"success": true, "message": "Đăng xuất tài khoản thành công."}`

---

## 2. PHÂN NHÓM 2: USERS & PROFILE (NGƯỜI DÙNG & BẢO MẬT)

### 2.1. Lấy danh sách thành viên (Admin)
- **Method:** `GET`
- **URL:** `{{baseUrl}}/users` (Hỗ trợ query: `?role=user`, `?search=Nguyen`)
- **Mục đích:** Quản lý danh sách thành viên trong trang Admin Quản lý Thành viên.
- **Quyền truy cập:** Admin.
- **Response thành công (200 OK):** `{"success": true, "data": [...]}`

### 2.2. Lấy thông tin thành viên theo ID
- **Method:** `GET`
- **URL:** `{{baseUrl}}/users/:id`
- **Response thành công (200 OK):** Thông tin người dùng chi tiết, ẩn `password_hash`.

### 2.3. Cập nhật hồ sơ cá nhân
- **Method:** `PUT`
- **URL:** `{{baseUrl}}/users/:id`
- **Request Body:**
  ```json
  {
    "full_name": "Nguyễn Văn An (Đã cập nhật)",
    "phone": "0901234567",
    "address": "Quận 1, TP. Hồ Chí Minh"
  }
  ```
- **Response thành công (200 OK):** `{"success": true, "message": "Cập nhật hồ sơ thành công!", "data": {...}}`

### 2.4. Đổi mật khẩu tài khoản
- **Method:** `PUT`
- **URL:** `{{baseUrl}}/users/:id/password`
- **Request Body:**
  ```json
  {
    "current_password": "user123",
    "new_password": "newSecurePassword123"
  }
  ```
- **Response thành công (200 OK):** `{"success": true, "message": "Đổi mật khẩu thành công!..."}`
- **Lỗi:** `400 Bad Request` nếu mật khẩu hiện tại không chính xác hoặc mật khẩu mới dưới 6 ký tự.

### 2.5. Khóa / Mở khóa tài khoản thành viên (Admin)
- **Method:** `PATCH`
- **URL:** `{{baseUrl}}/users/:id/toggle-lock` *(Alias: `{{baseUrl}}/users/:id/lock`)*
- **Mục đích:** Quản trị viên đóng băng tài khoản lừa đảo hoặc vi phạm quy chuẩn.
- **Response thành công (200 OK):** `{"success": true, "message": "Đã khóa/mở khóa tài khoản...", "is_locked": true/false}`

---

## 3. PHÂN NHÓM 3: CATEGORIES (NGÀNH HÀNG ĐỒ CŨ)

### 3.1. Lấy danh mục ngành hàng
- **Method:** `GET`
- **URL:** `{{baseUrl}}/categories` *(Query: `?status=active`)*
- **Response thành công (200 OK):** Mảng 12 danh mục với `co2_quota` (định mức giảm phát thải CO2).

### 3.2. Thêm ngành hàng mới (Admin)
- **Method:** `POST`
- **URL:** `{{baseUrl}}/categories`
- **Request Body:**
  ```json
  {
    "name": "Nhạc cụ & Âm thanh",
    "slug": "nhac-cu-{{$timestamp}}",
    "icon": "fa-guitar",
    "co2_quota": 18
  }
  ```
- **Response thành công (201 Created):** `{"success": true, "data": {...}}`

### 3.3. Cập nhật ngành hàng
- **Method:** `PUT`
- **URL:** `{{baseUrl}}/categories/:id`
- **Response thành công (200 OK):** `{"success": true, "data": {...}}`

### 3.4. Bật / Tắt trạng thái ngành hàng
- **Method:** `PATCH`
- **URL:** `{{baseUrl}}/categories/:id/toggle` *(Alias: `/categories/:id/status`)*
- **Response thành công (200 OK):** Chuyển đổi trạng thái `active` $\leftrightarrow$ `hidden`.

---

## 4. PHÂN NHÓM 4: POSTS & PRODUCTS (TIN ĐĂNG THANH LÝ & MUA BÁN)

### 4.1. Lấy danh sách tin đăng
- **Method:** `GET`
- **URL:** `{{baseUrl}}/posts` *(Aliases: `{{baseUrl}}/products`)*
- **Query Params hỗ trợ:**
  - `status`: `active`, `pending`, `rejected`, `all` (Admin)
  - `category`: slug ngành hàng (`do-dien-tu`, `thoi-trang`...)
  - `seller_id`: lọc tin theo người bán cụ thể
  - `search`: tìm kiếm full-text theo tiêu đề, mô tả, tên người bán
  - `is_vip`: `true` (tin đăng VIP ưu tiên)
- **Response thành công (200 OK):** `{"success": true, "total": 11, "data": [...]}`

### 4.2. Lấy chi tiết tin đăng theo ID
- **Method:** `GET`
- **URL:** `{{baseUrl}}/posts/:id` *(Alias: `{{baseUrl}}/products/:id`)*
- **Response thành công (200 OK):** Bản ghi bài đăng chi tiết kèm thông tin người bán.
- **Lỗi:** `404 Not Found` nếu ID không tồn tại.

### 4.3. Đăng bài thanh lý mới
- **Method:** `POST`
- **URL:** `{{baseUrl}}/posts`
- **Request Body:**
  ```json
  {
    "title": "Bàn Phím Cơ Keychron K2 V2 Cũ",
    "category": "do-dien-tu",
    "price": 950000,
    "description": "Switch Brown gõ êm, pin dùng 2 tuần, kết nối Bluetooth mượt mà.",
    "location": "Quận 1, TP. Hồ Chí Minh",
    "trade_type": "sell",
    "seller_id": "usr-101",
    "seller_name": "Nguyễn Văn An",
    "is_vip": false
  }
  ```
- **Response thành công (201 Created):** `{"success": true, "data": {...}}`
- **Lỗi:** `400 Bad Request` nếu thiếu tiêu đề.

### 4.4. Cập nhật thông tin tin đăng
- **Method:** `PUT`
- **URL:** `{{baseUrl}}/posts/:id`
- **Request Body:** `{"price": 900000, "description": "Fix nhẹ xăng xe cho anh em thiện chí"}`
- **Response thành công (200 OK):** `{"success": true, "data": {...}}`

### 4.5. Kiểm duyệt bài đăng (Admin)
- **Method:** `PATCH`
- **URL:** `{{baseUrl}}/posts/:id/status`
- **Request Body:** `{"status": "active"}` hoặc `{"status": "rejected", "reject_reason": "Vi phạm quy chuẩn hàng cấm"}`
- **Response thành công (200 OK):** Cập nhật trạng thái duyệt tin.

### 4.6. Gỡ / Xóa tin đăng
- **Method:** `DELETE`
- **URL:** `{{baseUrl}}/posts/:id`
- **Response thành công (200 OK):** `{"success": true, "message": "Đã gỡ bài đăng khỏi sàn thành công."}`

---

## 5. PHÂN NHÓM 5: WALLET & TRANSACTIONS (VÍ TIỀN & GIAO DỊCH)

### 5.1. Tra cứu số dư ví ReMarket Pay
- **Method:** `GET`
- **URL:** `{{baseUrl}}/wallet/balance?user_id={{userId}}`
- **Response thành công (200 OK):** `{"success": true, "balance": 500000, "currency": "VND"}`

### 5.2. Nạp tiền vào ví
- **Method:** `POST`
- **URL:** `{{baseUrl}}/wallet/deposit`
- **Request Body:** `{"user_id": "usr-101", "amount": 200000, "payment_method": "vnpay"}`
- **Response thành công (200 OK):** Số dư ví được cộng trực tiếp, sinh mã giao dịch `tx-...`.
- **Lỗi:** `400 Bad Request` nếu số tiền nạp dưới hạn mức tối thiểu 10.000đ.

### 5.3. Tạo lệnh rút tiền về ngân hàng
- **Method:** `POST`
- **URL:** `{{baseUrl}}/wallet/withdraw`
- **Request Body:**
  ```json
  {
    "user_id": "usr-101",
    "amount": 100000,
    "bank_info": "Vietcombank - 0123456789 - NGUYEN VAN AN"
  }
  ```
- **Response thành công (200 OK):** Tạo lệnh rút trạng thái `pending`, tạm trừ số dư khả dụng.
- **Lỗi:** `400 Bad Request` nếu rút dưới 50.000đ hoặc số dư ví không đủ.

### 5.4. Lịch sử giao dịch ví của người dùng
- **Method:** `GET`
- **URL:** `{{baseUrl}}/wallet/transactions?user_id={{userId}}`
- **Response thành công (200 OK):** Danh sách các giao dịch nạp, rút, trừ phí VIP.

### 5.5. Quản lý toàn bộ giao dịch hệ thống (Admin)
- **Method:** `GET`
- **URL:** `{{baseUrl}}/transactions` *(Query: `?type=withdraw&status=pending`)*
- **Response thành công (200 OK):** Toàn bộ giao dịch hệ thống phục vụ đối soát.

### 5.6. Phê duyệt lệnh rút tiền (Admin)
- **Method:** `PATCH`
- **URL:** `{{baseUrl}}/transactions/:id/approve` *(Alias: `/wallet/withdraw/:id/approve`)*
- **Response thành công (200 OK):** Chuyển trạng thái giao dịch sang `completed`.

### 5.7. Từ chối lệnh rút tiền (Admin)
- **Method:** `PATCH`
- **URL:** `{{baseUrl}}/transactions/:id/reject` *(Alias: `/wallet/withdraw/:id/reject`)*
- **Request Body:** `{"reason": "Sai số tài khoản ngân hàng thụ hưởng"}`
- **Response thành công (200 OK):** Chuyển trạng thái sang `rejected`, hoàn tiền lại vào ví người dùng.

---

## 6. PHÂN NHÓM 6: ECO REWARDS (ĐIỂM XANH & ĐỔI QUÀ TẶNG)

### 6.1. Danh sách kho quà tặng xanh
- **Method:** `GET`
- **URL:** `{{baseUrl}}/eco/gifts`
- **Response thành công (200 OK):** Danh sách voucher, quà tặng tái chế kèm số điểm Eco cần đổi (`cost`) và tồn kho (`stock`).

### 6.2. Thêm quà tặng mới (Admin)
- **Method:** `POST`
- **URL:** `{{baseUrl}}/eco/gifts`
- **Request Body:**
  ```json
  {
    "title": "Bình Nước Thủy Tinh Eco ReMarket 500ml",
    "cost": 80,
    "stock": 50,
    "icon": "fa-bottle-water",
    "desc": "Thủy tinh cao cấp chịu nhiệt, nắp tre tự nhiên."
  }
  ```
- **Response thành công (201 Created):** `{"success": true, "data": {...}}`

### 6.3. Cập nhật quà tặng
- **Method:** `PUT`
- **URL:** `{{baseUrl}}/eco/gifts/:id`
- **Response thành công (200 OK):** Cập nhật giá điểm và số lượng tồn kho.

### 6.4. Đổi điểm Eco lấy quà tặng
- **Method:** `POST`
- **URL:** `{{baseUrl}}/eco/exchange`
- **Request Body:** `{"user_id": "usr-101", "gift_id": "gift-101"}`
- **Response thành công (200 OK):** Trừ điểm Eco của người dùng, giảm 1 tồn kho của quà, tạo mã voucher `exc-...`.
- **Lỗi:** `400 Bad Request` nếu không đủ điểm Eco hoặc quà đã hết tồn kho.

### 6.5. Lịch sử đổi quà
- **Method:** `GET`
- **URL:** `{{baseUrl}}/eco/exchanges` *(Hỗ trợ query `?user_id={{userId}}`)*
- **Response thành công (200 OK):** Lịch sử đổi quà toàn sàn hoặc của cá nhân.

---

## 7. PHÂN NHÓM 7: COMMUNITY REPORTS (BÁO CÁO VI PHẠM)

### 7.1. Lấy danh sách báo cáo vi phạm (Admin)
- **Method:** `GET`
- **URL:** `{{baseUrl}}/reports` *(Query: `?status=pending`)*
- **Response thành công (200 OK):** Danh sách các tố cáo tin đăng vi phạm.

### 7.2. Gửi tố cáo tin đăng vi phạm mới
- **Method:** `POST`
- **URL:** `{{baseUrl}}/reports`
- **Request Body:**
  ```json
  {
    "post_id": "post-101",
    "post_title": "iPhone 13 Pro Max",
    "reason": "Nghi vấn hàng nhái, thông tin sai lệch so với mô tả",
    "reporter_name": "Trần Minh Đức"
  }
  ```
- **Response thành công (201 Created):** `{"success": true, "data": {...}}`

### 7.3. Bác bỏ báo cáo sai căn cứ (Admin)
- **Method:** `PATCH`
- **URL:** `{{baseUrl}}/reports/:id/dismiss`
- **Response thành công (200 OK):** Đóng báo cáo với trạng thái `dismissed`.

### 7.4. Tạm ẩn bài đăng bị báo cáo (Admin)
- **Method:** `PATCH`
- **URL:** `{{baseUrl}}/reports/:id/hide-post` *(Alias: `/reports/:id/hide`)*
- **Response thành công (200 OK):** Đổi trạng thái bài đăng sang `hidden`.

### 7.5. Khóa vĩnh viễn bài đăng vi phạm (Admin)
- **Method:** `PATCH`
- **URL:** `{{baseUrl}}/reports/:id/lock-post` *(Alias: `/reports/:id/lock`)*
- **Response thành công (200 OK):** Đổi trạng thái bài đăng sang `locked`, ghi nhận vi phạm người bán.

---

## 8. PHÂN NHÓM 8: CONVERSATIONS & CHAT (HỘI THOẠI & TIN NHẮN)

### 8.1. Lấy danh sách cuộc trò chuyện
- **Method:** `GET`
- **URL:** `{{baseUrl}}/conversations?user_id={{userId}}`
- **Response thành công (200 OK):** Danh sách các phòng chat của người dùng.

### 8.2. Khởi tạo hoặc lấy phòng chat
- **Method:** `POST`
- **URL:** `{{baseUrl}}/conversations`
- **Request Body:**
  ```json
  {
    "buyer_id": "usr-101",
    "seller_id": "usr-102",
    "post_id": "post-102"
  }
  ```
- **Response thành công (200 OK):** Trả về phòng chat cũ nếu đã có, hoặc tạo mới phòng chat `conv-...`.

### 8.3. Gửi tin nhắn trong phòng chat
- **Method:** `POST`
- **URL:** `{{baseUrl}}/conversations/:id/messages`
- **Request Body:**
  ```json
  {
    "sender_id": "usr-101",
    "text": "Chào bạn, sản phẩm này còn bảo hành không ạ?"
  }
  ```
- **Response thành công (200 OK):** Thêm tin nhắn vào mảng `messages`, cập nhật `last_message`.

---

## 9. PHÂN NHÓM 9: FAVORITES (TIN YÊU THÍCH)

### 9.1. Lấy danh sách tin đã lưu
- **Method:** `GET`
- **URL:** `{{baseUrl}}/favorites?user_id={{userId}}`
- **Response thành công (200 OK):** Danh sách ID các bài đăng người dùng đã bookmark.

### 9.2. Bật / Tắt lưu tin yêu thích
- **Method:** `POST`
- **URL:** `{{baseUrl}}/favorites/toggle`
- **Request Body:** `{"user_id": "usr-101", "post_id": "post-101"}`
- **Response thành công (200 OK):** `{"success": true, "favorited": true/false}`

---

## 10. PHÂN NHÓM 10: SYSTEM & HEALTH

### 10.1. Kiểm tra trạng thái máy chủ (Health Check)
- **Method:** `GET`
- **URL:** `{{baseUrl}}/health`
- **Response thành công (200 OK):**
  ```json
  {
    "status": "ok",
    "service": "ReMarket REST API",
    "uptime": 3600,
    "timestamp": "2026-10-26T11:00:00.000Z",
    "database": "connected"
  }
  ```

### 10.2. Kiểm tra thao tác CSDL MongoDB
- **Method:** `GET`
- **URL:** `{{baseUrl}}/test-db`
- **Response thành công (200 OK):** Xác nhận thao tác tạo và đếm bản ghi Mongoose thành công.
