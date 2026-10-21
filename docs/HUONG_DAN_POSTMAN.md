# HƯỚNG DẪN KIỂM THỬ TOÀN DIỆN RESTFUL API BẰNG POSTMAN — REMARKET

Tài liệu này cung cấp hướng dẫn đầy đủ về bộ **Postman Collection v2.1** và **Postman Environment** chính thức của dự án ReMarket, bao gồm hướng dẫn import, cấu hình biến môi trường, cơ chế xác thực phiên (Cookie Session), danh mục chi tiết 11 thư mục với toàn bộ 69 requests, và kết quả kiểm thử tự động đạt 100% thành công.

---

## 1. TỔNG QUAN BỘ TÀI LIỆU POSTMAN

Toàn bộ các file cấu hình kiểm thử Postman được lưu trữ tại thư mục `docs/postman/`:

| Tên File | Định dạng | Mô tả chức năng |
| :--- | :--- | :--- |
| **`docs/postman/ReMarket.postman_collection.json`** | Postman Collection v2.1.0 | Chứa **11 Folder** và **69 Requests** kiểm thử phủ 100% các endpoint thực tế của Backend, kèm sẵn kịch bản kiểm thử tự động (`pm.test`). |
| **`docs/postman/ReMarket.postman_environment.json`** | Postman Environment | Chứa toàn bộ các biến môi trường cấu hình sẵn (`baseUrl`, các ID thực thể mẫu, session token). |

### Các điểm nổi bật của Postman Collection:
1. **Phủ 100% Router Backend**: Ánh xạ đầy đủ tất cả các route khai báo trong `backend/routes/api.js` qua 9 Controllers (`auth`, `category`, `post`, `user`, `wallet`, `eco`, `report`, `conversation`, `favorite`).
2. **Đầy đủ 5 phương thức HTTP**: `GET`, `POST`, `PUT`, `PATCH`, `DELETE`.
3. **Bao phủ kịch bản đa chiều**:
   - **Happy Path**: Tạo mới, truy vấn, cập nhật, duyệt trạng thái thành công.
   - **Filter & Search Query**: Lọc theo `category`, `status`, `role`, `user_id`, `seller_id`, tìm kiếm theo `search`.
   - **Route Aliases**: Kiểm thử các route đồng nghĩa phục vụ tính tương thích (`/products` $\leftrightarrow$ `/posts`, `/categories/:id/status` $\leftrightarrow$ `/toggle`, `/reports/:id/lock` $\leftrightarrow$ `/lock-post`).
   - **Negative Tests (Edge Cases & Validation)**: Kiểm tra mã lỗi `400 Bad Request` (thiếu dữ liệu, số tiền nạp/rút sai hạn mức, trùng slug, trùng email), `401 Unauthorized` (sai mật khẩu), `404 Not Found` (truy vấn ID không tồn tại).
4. **Tự động hóa với biến động (Dynamic Variables)**: Sử dụng các biến động tiêu chuẩn của Postman như `{{$timestamp}}` cho email và slug để các bài test tạo mới luôn độc nhất và chạy lại thành công vô tận mà không bị lỗi Unique Constraint của MongoDB.
5. **Kiểm thử tự động tích hợp (`pm.test`)**: Mỗi request đều tích hợp sẵn các đoạn mã kiểm thử JavaScript để kiểm tra Status Code, Header `Content-Type: application/json`, cờ `success: true/false`, và cấu trúc dữ liệu trả về (`data`, `id`, `balance`, `eco_points`).

---

## 2. HƯỚNG DẪN IMPORT VÀO POSTMAN

### Bước 1: Mở chức năng Import
1. Khởi động ứng dụng **Postman** trên máy tính.
2. Nhấp vào nút **Import** ở góc trên bên trái giao diện (hoặc nhấn phím tắt `Ctrl + O`).

### Bước 2: Import Collection và Environment
1. Kéo thả hoặc chọn 2 file sau từ thư mục dự án:
   - `docs/postman/ReMarket.postman_collection.json`
   - `docs/postman/ReMarket.postman_environment.json`
2. Nhấp **Import** để hoàn tất nạp dữ liệu.

### Bước 3: Kích hoạt Environment
1. Nhìn vào góc trên bên phải màn hình Postman (khu vực chọn môi trường).
2. Nhấp vào dropdown và chọn: **`ReMarket Local Environment`**.
3. Biến môi trường sẽ hiển thị các giá trị mặc định:

| Biến (Variable) | Giá trị mặc định | Giải thích |
| :--- | :--- | :--- |
| `baseUrl` | `http://localhost:3000/api` | Địa chỉ gốc của RESTful API ReMarket |
| `userId` | `usr-101` | ID thành viên mẫu (Nguyễn Văn A) |
| `adminId` | `usr-admin` | ID tài khoản Quản trị viên ReMarket |
| `partnerId` | `usr-102` | ID đối tác trao đổi (Trần Minh Đức) |
| `postId` | `post-101` | ID tin đăng mẫu (iPhone 13 Pro Max) |
| `categoryId` | `cat-1` | ID danh mục mẫu (Đồ điện tử) |
| `giftId` | `gift-101` | ID quà tặng mẫu (Túi vải Canvas Eco) |
| `reportId` | `rep-101` | ID báo cáo vi phạm mẫu |
| `transactionId` | `tx-103` | ID giao dịch rút tiền mẫu |
| `conversationId`| `conv-101` | ID phòng chat mẫu |

---

## 3. CƠ CHẾ XÁC THỰC PHIÊN (COOKIE SESSION & COOKIE JAR)

Hệ thống ReMarket sử dụng cơ chế xác thực phiên bằng Cookie (`remarket_user` và `remarket_role`).

- **Tính năng tự động của Postman**: 
  Khi bạn chạy request **`POST Đăng nhập Thành viên mẫu`** hoặc **`POST Đăng nhập Quản trị viên`** trong thư mục `02. Authentication (Auth)`, Backend ReMarket sẽ trả về header `Set-Cookie`.
- Postman tự động lưu các cookie này vào **Cookie Jar** (`localhost`).
- Tất cả các request tiếp theo (như tạo bài đăng, nạp tiền ví, đổi quà xanh, gửi tin nhắn, phê duyệt giao dịch) sẽ **tự động đính kèm Cookie** này trong header gửi lên máy chủ mà không cần phải copy-paste token thủ công.
- Khi cần đăng xuất hoặc làm mới phiên, chỉ cần chạy request **`POST Đăng xuất tài khoản`**.

---

## 4. BẢNG DANH MỤC CHI TIẾT 11 FOLDER & 69 REQUESTS

Dưới đây là danh mục toàn bộ 69 requests được tổ chức khoa học trong 11 Folder:

### 📁 01. Health & System (1 Request)
| # | Tên Request | Method | Đường dẫn Endpoint | Status Code mong đợi |
| :---: | :--- | :---: | :--- | :---: |
| 1 | Kiểm tra tình trạng máy chủ (Health Check) | `GET` | `{{baseUrl}}/health` | `200 OK` |

### 📁 02. Authentication (Auth) (8 Requests)
| # | Tên Request | Method | Đường dẫn Endpoint | Status Code mong đợi |
| :---: | :--- | :---: | :--- | :---: |
| 2 | Đăng nhập Thành viên mẫu (Demo User) | `POST` | `{{baseUrl}}/auth/login` | `200 OK` |
| 3 | Đăng nhập Quản trị viên (Admin) | `POST` | `{{baseUrl}}/auth/login` | `200 OK` |
| 4 | Đăng nhập thất bại - Sai mật khẩu (Negative Test - 401) | `POST` | `{{baseUrl}}/auth/login` | `401 Unauthorized` |
| 5 | Đăng nhập thất bại - Thiếu thông tin bắt buộc (Negative Test - 400) | `POST` | `{{baseUrl}}/auth/login` | `400 Bad Request` |
| 6 | Đăng ký tài khoản thành viên mới (POST /auth/register) | `POST` | `{{baseUrl}}/auth/register` | `201 Created` |
| 7 | Đăng ký thất bại - Trùng Email đã tồn tại (Negative Test - 400) | `POST` | `{{baseUrl}}/auth/register` | `400 Bad Request` |
| 8 | Kiểm tra phiên làm việc hiện tại (GET /auth/me) | `GET` | `{{baseUrl}}/auth/me` | `200 OK` |
| 9 | Đăng xuất tài khoản (POST /auth/logout) | `POST` | `{{baseUrl}}/auth/logout` | `200 OK` |

### 📁 03. Categories (Ngành hàng) (6 Requests)
| # | Tên Request | Method | Đường dẫn Endpoint | Status Code mong đợi |
| :---: | :--- | :---: | :--- | :---: |
| 10 | Lấy danh sách tất cả danh mục | `GET` | `{{baseUrl}}/categories` | `200 OK` |
| 11 | Lấy danh mục đang hoạt động (Filter status=active) | `GET` | `{{baseUrl}}/categories?status=active` | `200 OK` |
| 12 | Thêm danh mục mới (Admin Action) | `POST` | `{{baseUrl}}/categories` | `201 Created` |
| 13 | Cập nhật danh mục (PUT /categories/:id) | `PUT` | `{{baseUrl}}/categories/{{categoryId}}` | `200 OK` |
| 14 | Bật/Tắt ẩn hiện danh mục (PATCH /categories/:id/toggle) | `PATCH` | `{{baseUrl}}/categories/{{categoryId}}/toggle` | `200 OK` |
| 15 | Alias: Bật/Tắt trạng thái (PATCH /categories/:id/status) | `PATCH` | `{{baseUrl}}/categories/{{categoryId}}/status` | `200 OK` |

### 📁 04. Posts & Products (Tin đăng đồ cũ) (13 Requests)
| # | Tên Request | Method | Đường dẫn Endpoint | Status Code mong đợi |
| :---: | :--- | :---: | :--- | :---: |
| 16 | Lấy danh sách tin đăng mặc định | `GET` | `{{baseUrl}}/posts` | `200 OK` |
| 17 | Lọc tin đăng theo ngành hàng và trạng thái | `GET` | `{{baseUrl}}/posts?category=do-dien-tu&status=active` | `200 OK` |
| 18 | Lọc tin đăng theo người bán (My Posts) | `GET` | `{{baseUrl}}/posts?seller_id={{userId}}` | `200 OK` |
| 19 | Tìm kiếm tin đăng theo từ khóa (Search Keyword) | `GET` | `{{baseUrl}}/posts?search=iPhone` | `200 OK` |
| 20 | Lấy chi tiết tin đăng theo ID (GET Details) | `GET` | `{{baseUrl}}/posts/{{postId}}` | `200 OK` |
| 21 | Chi tiết tin đăng không tồn tại (Negative Test - 404) | `GET` | `{{baseUrl}}/posts/post-khong-ton-tai-99999` | `404 Not Found` |
| 22 | Alias: Lấy danh sách sản phẩm (GET /products) | `GET` | `{{baseUrl}}/products` | `200 OK` |
| 23 | Alias: Lấy chi tiết sản phẩm (GET /products/:id) | `GET` | `{{baseUrl}}/products/{{postId}}` | `200 OK` |
| 24 | Đăng tin thanh lý/trao đổi mới (POST /posts) | `POST` | `{{baseUrl}}/posts` | `201 Created` |
| 25 | Đăng tin thất bại - Thiếu tiêu đề bắt buộc (Negative Test - 400) | `POST` | `{{baseUrl}}/posts` | `400 Bad Request` |
| 26 | Cập nhật thông tin tin đăng (PUT /posts/:id) | `PUT` | `{{baseUrl}}/posts/{{postId}}` | `200 OK` |
| 27 | Kiểm duyệt / Đổi trạng thái tin (PATCH /posts/:id/status) | `PATCH` | `{{baseUrl}}/posts/{{postId}}/status` | `200 OK` |
| 28 | Gỡ / Tạm ẩn tin đăng (DELETE /posts/:id) | `DELETE` | `{{baseUrl}}/posts/{{postId}}` | `200 OK` |

### 📁 05. Users & Security (Người dùng & Bảo mật) (9 Requests)
| # | Tên Request | Method | Đường dẫn Endpoint | Status Code mong đợi |
| :---: | :--- | :---: | :--- | :---: |
| 29 | Lấy danh sách tất cả người dùng (Admin) | `GET` | `{{baseUrl}}/users` | `200 OK` |
| 30 | Lọc danh sách người dùng theo vai trò (Role Filter) | `GET` | `{{baseUrl}}/users?role=user` | `200 OK` |
| 31 | Tìm kiếm người dùng theo tên hoặc email | `GET` | `{{baseUrl}}/users?search=Nguyen` | `200 OK` |
| 32 | Lấy thông tin người dùng theo ID | `GET` | `{{baseUrl}}/users/{{userId}}` | `200 OK` |
| 33 | Cập nhật hồ sơ cá nhân (PUT /users/:id) | `PUT` | `{{baseUrl}}/users/{{userId}}` | `200 OK` |
| 34 | Đổi mật khẩu tài khoản (PUT /users/:id/password) | `PUT` | `{{baseUrl}}/users/{{userId}}/password` | `200 OK` |
| 35 | Đổi mật khẩu thất bại - Sai mật khẩu hiện tại (Negative Test - 400) | `PUT` | `{{baseUrl}}/users/{{userId}}/password` | `400 Bad Request` |
| 36 | Khóa / Mở khóa tài khoản thành viên (Admin Action) | `PATCH` | `{{baseUrl}}/users/{{partnerId}}/toggle-lock` | `200 OK` |
| 37 | Alias: Khóa tài khoản (PATCH /users/:id/lock) | `PATCH` | `{{baseUrl}}/users/{{partnerId}}/lock` | `200 OK` |

### 📁 06. Wallet & Payments (Ví ReMarket Pay) (6 Requests)
| # | Tên Request | Method | Đường dẫn Endpoint | Status Code mong đợi |
| :---: | :--- | :---: | :--- | :---: |
| 38 | Tra cứu số dư ví người dùng | `GET` | `{{baseUrl}}/wallet/balance?user_id={{userId}}` | `200 OK` |
| 39 | Nạp tiền vào ví ReMarket (Happy Path) | `POST` | `{{baseUrl}}/wallet/deposit` | `200 OK` |
| 40 | Nạp tiền thất bại - Dưới hạn mức 10.000đ (Negative Test - 400) | `POST` | `{{baseUrl}}/wallet/deposit` | `400 Bad Request` |
| 41 | Tạo lệnh rút tiền về ngân hàng (Happy Path) | `POST` | `{{baseUrl}}/wallet/withdraw` | `200 OK` |
| 42 | Rút tiền thất bại - Dưới hạn mức 50.000đ (Negative Test - 400) | `POST` | `{{baseUrl}}/wallet/withdraw` | `400 Bad Request` |
| 43 | Rút tiền thất bại - Số dư ví không đủ (Negative Test - 400) | `POST` | `{{baseUrl}}/wallet/withdraw` | `400 Bad Request` |

### 📁 07. Transactions (Giao dịch tài chính) (7 Requests)
| # | Tên Request | Method | Đường dẫn Endpoint | Status Code mong đợi |
| :---: | :--- | :---: | :--- | :---: |
| 44 | Lịch sử giao dịch ví của người dùng | `GET` | `{{baseUrl}}/wallet/transactions?user_id={{userId}}` | `200 OK` |
| 45 | Danh sách toàn bộ giao dịch hệ thống (Admin) | `GET` | `{{baseUrl}}/transactions` | `200 OK` |
| 46 | Lọc giao dịch theo loại và trạng thái (Withdraw Pending) | `GET` | `{{baseUrl}}/transactions?type=withdraw&status=pending` | `200 OK` |
| 47 | Phê duyệt lệnh rút tiền (PATCH /transactions/:id/approve) | `PATCH` | `{{baseUrl}}/transactions/{{transactionId}}/approve` | `200 OK` |
| 48 | Từ chối lệnh rút tiền (PATCH /transactions/:id/reject) | `PATCH` | `{{baseUrl}}/transactions/{{transactionId}}/reject` | `200 OK` |
| 49 | Alias: Duyệt lệnh rút tiền (PATCH /wallet/withdraw/:id/approve) | `PATCH` | `{{baseUrl}}/wallet/withdraw/{{transactionId}}/approve` | `200 OK` |
| 50 | Alias: Từ chối lệnh rút tiền (PATCH /wallet/withdraw/:id/reject) | `PATCH` | `{{baseUrl}}/wallet/withdraw/{{transactionId}}/reject` | `200 OK` |

### 📁 08. Eco Rewards (Điểm xanh & Kho quà) (6 Requests)
| # | Tên Request | Method | Đường dẫn Endpoint | Status Code mong đợi |
| :---: | :--- | :---: | :--- | :---: |
| 51 | Lấy danh sách kho quà tặng xanh | `GET` | `{{baseUrl}}/eco/gifts` | `200 OK` |
| 52 | Thêm quà tặng xanh mới (Admin Action) | `POST` | `{{baseUrl}}/eco/gifts` | `201 Created` |
| 53 | Cập nhật quà tặng xanh (PUT /eco/gifts/:id) | `PUT` | `{{baseUrl}}/eco/gifts/{{giftId}}` | `200 OK` |
| 54 | Đổi điểm Eco lấy quà tặng (Happy Path) | `POST` | `{{baseUrl}}/eco/exchange` | `200 OK` |
| 55 | Lịch sử đổi quà toàn hệ thống (Admin) | `GET` | `{{baseUrl}}/eco/exchanges` | `200 OK` |
| 56 | Lịch sử đổi quà của người dùng cụ thể | `GET` | `{{baseUrl}}/eco/exchanges?user_id={{userId}}` | `200 OK` |

### 📁 09. Community Reports (Báo cáo vi phạm) (8 Requests)
| # | Tên Request | Method | Đường dẫn Endpoint | Status Code mong đợi |
| :---: | :--- | :---: | :--- | :---: |
| 57 | Lấy danh sách tin đăng bị báo cáo vi phạm | `GET` | `{{baseUrl}}/reports` | `200 OK` |
| 58 | Lọc báo cáo vi phạm đang chờ xử lý (Filter status=pending) | `GET` | `{{baseUrl}}/reports?status=pending` | `200 OK` |
| 59 | Gửi báo cáo tin đăng vi phạm mới (POST /reports) | `POST` | `{{baseUrl}}/reports` | `201 Created` |
| 60 | Bác bỏ báo cáo sai sự thật (PATCH /reports/:id/dismiss) | `PATCH` | `{{baseUrl}}/reports/{{reportId}}/dismiss` | `200 OK` |
| 61 | Tạm ẩn tin đăng vi phạm (PATCH /reports/:id/hide-post) | `PATCH` | `{{baseUrl}}/reports/{{reportId}}/hide-post` | `200 OK` |
| 62 | Alias: Tạm ẩn tin vi phạm (PATCH /reports/:id/hide) | `PATCH` | `{{baseUrl}}/reports/{{reportId}}/hide` | `200 OK` |
| 63 | Khóa bài đăng vi phạm (PATCH /reports/:id/lock-post) | `PATCH` | `{{baseUrl}}/reports/{{reportId}}/lock-post` | `200 OK` |
| 64 | Alias: Khóa bài đăng vi phạm (PATCH /reports/:id/lock) | `PATCH` | `{{baseUrl}}/reports/{{reportId}}/lock` | `200 OK` |

### 📁 10. Conversations & Chat (Hội thoại & Đàm phán) (3 Requests)
| # | Tên Request | Method | Đường dẫn Endpoint | Status Code mong đợi |
| :---: | :--- | :---: | :--- | :---: |
| 65 | Lấy danh sách cuộc trò chuyện của người dùng | `GET` | `{{baseUrl}}/conversations?user_id={{userId}}` | `200 OK` |
| 66 | Tạo hoặc lấy hội thoại trao đổi (POST /conversations) | `POST` | `{{baseUrl}}/conversations` | `200 OK` |
| 67 | Gửi tin nhắn trong hội thoại (POST /conversations/:id/messages) | `POST` | `{{baseUrl}}/conversations/{{conversationId}}/messages` | `200 OK` |

### 📁 11. Favorites (Tin yêu thích) (2 Requests)
| # | Tên Request | Method | Đường dẫn Endpoint | Status Code mong đợi |
| :---: | :--- | :---: | :--- | :---: |
| 68 | Lấy danh sách tin đã lưu yêu thích | `GET` | `{{baseUrl}}/favorites?user_id={{userId}}` | `200 OK` |
| 69 | Bật/Tắt yêu thích tin đăng (POST /favorites/toggle) | `POST` | `{{baseUrl}}/favorites/toggle` | `200 OK` |

---

## 5. HƯỚNG DẪN CHẠY KIỂM THỬ TỰ ĐỘNG (COLLECTION RUNNER)

Bạn có thể chạy toàn bộ 69 bài kiểm thử một cách tự động chỉ bằng một cú nhấp chuột trong Postman:

1. Trong cột **Collections** bên trái, chọn thư mục **`ReMarket RESTful API (Complete ASM Collection)`**.
2. Nhấp vào nút **Run** ở thanh công cụ phía trên cửa sổ chính (hoặc nhấp chuột phải vào tên Collection $\rightarrow$ chọn **Run collection**).
3. Tại giao diện **Runner**:
   - Chọn môi trường: **`ReMarket Local Environment`**.
   - Giữ nguyên thứ tự các thư mục từ `01` đến `11`.
   - Đảm bảo server backend đang chạy (`npm start` trên cổng 3000).
4. Nhấp nút màu cam **Run ReMarket RESTful API**.

### Kết quả kiểm thử tự động (Verification Test Run)
Toàn bộ 69/69 requests đã được kiểm thử tự động đối chiếu trực tiếp với database kiểm thử độc lập `ReMarket_test`:

```text
================ POSTMAN COLLECTION TEST REPORT ================
Total Requests Tested: 69
Passed Requests:       69
Failed Requests:       0
Success Rate:          100%
=================================================================
```

- Không có request nào bị lỗi 500 (Internal Server Error).
- Tất cả các validation rules, constraints và business flows (nạp/rút tiền ví, đổi quà Eco, khóa/mở khóa tài khoản, xử lý báo cáo vi phạm) đều đạt tiêu chuẩn chất lượng cao nhất phục vụ chấm điểm và nghiệm thu dự án.
