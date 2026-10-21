# HƯỚNG DẪN KIỂM THỬ TOÀN DIỆN RESTFUL API BẰNG POSTMAN — REMARKET

> **Phiên bản Collection:** v2.1 (Chuẩn hóa theo kiến thức bài học Node.js WEB503)  
> **Cập nhật:** 22/10/2026  
> **Đặc điểm nổi bật:** 100% URL trong Collection sử dụng **đường dẫn trực tiếp, đầy đủ** (ví dụ: `http://localhost:3000/api/categories/cat-1`), **hoàn toàn không chứa biến `{{baseUrl}}` hay `{{id}}` trong URL**, giúp sinh viên và người kiểm thử dễ đọc, dễ chạy, dễ debug và đối chiếu ngay lập tức.

---

## 1. TỔNG QUAN BỘ TÀI LIỆU POSTMAN

Tất cả các tài nguyên kiểm thử được đặt trong thư mục `docs/postman/`:

| Tên File | Định dạng | Mô tả chức năng |
| :--- | :--- | :--- |
| **`docs/postman/ReMarket.postman_collection.json`** | Postman Collection v2.1.0 | Chứa **11 Folder** và **69 Requests** kiểm thử phủ 100% các endpoint thực tế của Backend. Toàn bộ URL đều là đường dẫn trực tiếp đầy đủ, tích hợp kịch bản kiểm thử tự động (`pm.test`). |
| **`docs/postman/ReMarket.postman_environment.json`** | Postman Environment | Chứa các thông tin cấu hình và ID thực thể tham chiếu phục vụ người dùng. |

### Các nguyên tắc chuẩn hóa bắt buộc đã thực hiện:
1. **Không dùng biến trong URL request:** Mọi request đều khai báo URL tuyệt đối bắt đầu bằng `http://localhost:3000/api/...`. Không còn các biến như `{{baseUrl}}`, `{{categoryId}}`, `{{postId}}`, `{{userId}}` trong trường URL.
2. **Không để placeholder `:id` trong URL:** Mọi endpoint cần ID đều được điền sẵn một **ID thực tế** tồn tại trong CSDL seed của ReMarket (`cat-1`, `post-101`, `usr-101`, `tx-103`, `gift-101`, `rep-101`, `conv-101`).
3. **Phân bổ Status Code chính xác theo chuẩn RESTful:**
   - `200 OK`: Truy vấn danh sách, xem chi tiết, cập nhật, chuyển trạng thái thành công.
   - `201 Created`: Thêm mới tin đăng, danh mục, quà tặng Eco, đăng ký tài khoản.
   - `400 Bad Request`: Validation lỗi đầu vào (thiếu tiêu đề, sai định mức ví, trùng email).
   - `401 Unauthorized`: Sai mật khẩu đăng nhập.
   - `404 Not Found`: Truy vấn tài nguyên với ID không tồn tại.
4. **Bảo toàn CSDL:** Kiểm thử tự động được cô lập trên CSDL `ReMarket_test`, bảo toàn 100% dữ liệu gốc trong CSDL chính `ReMarket`.

---

## 2. QUY TRÌNH TỪNG BƯỚC THIẾT LẬP VÀ CHẠY KIỂM THỬ

### Bước 1: Khởi động MongoDB Community Server
Đảm bảo dịch vụ MongoDB trên máy tính đang hoạt động:
```powershell
# Kiểm tra dịch vụ MongoDB trên Windows
Get-Service MongoDB

# Nếu dịch vụ chưa chạy, khởi động bằng lệnh:
net start MongoDB
```

### Bước 2: Khởi động Backend ReMarket
Mở terminal tại thư mục dự án và khởi chạy máy chủ Express:
```bash
cd backend
npm start
```
Khi máy chủ sẵn sàng, console sẽ hiển thị:
```text
[MongoDB Connected] Kết nối thành công! Host: 127.0.0.1 | DB: ReMarket
[Seed] Dữ liệu mẫu MongoDB đã được kiểm tra và sẵn sàng!
Server running on http://localhost:3000
```

### Bước 3: Import Collection vào Postman
1. Mở ứng dụng **Postman**.
2. Nhấp nút **Import** (hoặc nhấn `Ctrl + O`).
3. Kéo thả file `docs/postman/ReMarket.postman_collection.json` vào Postman.
4. Nhấp **Import** để hoàn tất. Collection **ReMarket REST API Full Collection** sẽ xuất hiện ở thanh bên trái.

### Bước 4: Chạy Request đầu tiên (Health Check)
1. Trong Collection, mở thư mục `01. Health & System`.
2. Chọn request: **`Kiểm tra tình trạng máy chủ (Health Check)`**.
3. Nhấp nút **Send**. URL request là: `http://localhost:3000/api/health`.
4. Response trả về mã `200 OK` với nội dung:
```json
{
  "status": "ok",
  "service": "ReMarket REST API",
  "uptime": 120,
  "timestamp": "2026-10-22T03:15:00.000Z",
  "database": "connected"
}
```

---

## 3. CƠ CHẾ XÁC THỰC PHIÊN (COOKIE SESSION & COOKIE JAR)

Hệ thống ReMarket áp dụng cơ chế xác thực phiên bằng Cookie (`remarket_user` và `remarket_role`) theo đúng kiến thức bài học Web Backend:

1. **Đăng nhập:** 
   - Chạy request `Đăng nhập Thành viên mẫu (Demo User)` trong folder `02. Authentication (Auth)` với tài khoản `user@remarket.vn` / `user123`.
   - Hoặc chạy `Đăng nhập Quản trị viên (Admin)` với `admin@remarket.vn` / `admin123`.
2. **Cơ chế Cookie Jar tự động:** 
   - Postman sẽ tự động bắt lấy header `Set-Cookie` trả về từ Backend và lưu vào **Cookie Jar** cho domain `localhost`.
   - Các request sau đó (như đăng tin, nạp tiền ví, đổi quà, duyệt giao dịch) sẽ tự động gửi kèm Cookie phiên này lên máy chủ.
3. **Kiểm tra phiên:** 
   - Gửi request `GET http://localhost:3000/api/auth/me`. Backend sẽ đọc `req.cookies.remarket_user` và trả về thông tin người dùng đang đăng nhập cùng `authenticated: true`.
4. **Đăng xuất:** 
   - Gửi request `POST http://localhost:3000/api/auth/logout` để xóa sạch cookie phiên.

---

## 4. HƯỚNG DẪN LẤY ID THỰC TẾ & ĐỐI CHIẾU MONGODB COMPASS

### 4.1. Cách lấy ID thực tế từ Response API
Khi cần thao tác với một bản ghi cụ thể:
1. Chạy request **Danh sách** tương ứng (ví dụ: `GET http://localhost:3000/api/posts` hoặc `GET http://localhost:3000/api/categories`).
2. Xem mảng `data` trong JSON response, sao chép giá trị trường `id` (ví dụ `post-101`) hoặc trường `_id` (MongoDB ObjectId).
3. Backend ReMarket hỗ trợ tìm kiếm linh hoạt cả hai loại ID:
   ```javascript
   { $or: [{ id: id }, { _id: (id.match(/^[0-9a-fA-F]{24}$/) ? id : null) }] }
   ```
4. Dán ID này vào URL request chi tiết để kiểm thử.

### 4.2. Bảng ID mẫu mặc định có sẵn trong hệ thống (Seed Data)
Các ID này đã được điền sẵn vào URL của Collection, người kiểm thử có thể bấm **Send** ngay mà không cần cấu hình:

| Phân hệ | ID thực tế | Tên tài nguyên / Mô tả | Thuộc tính quan trọng |
| :--- | :--- | :--- | :--- |
| **Category** | `cat-1` | Đồ điện tử | `slug: "do-dien-tu"`, `co2_quota: 15` |
| **Post** | `post-101` | iPhone 12 Pro Max VN/A | `status: "active"`, `price: 12500000` |
| **Post (Pending)** | `post-107` | Tai nghe Sony WH-1000XM4 | `status: "pending"` (dùng cho test Admin duyệt tin) |
| **Post (Delete)** | `post-108` | Vợt cầu lông Yonex | Dùng cho test gỡ tin `DELETE` sang `hidden` |
| **User (Thành viên)** | `usr-101` | Nguyễn Văn A (`user@remarket.vn`) | `role: "user"`, `wallet_balance: 500000`, `eco_points: 280` |
| **User (Admin)** | `usr-admin`| Quản Trị Viên (`admin@remarket.vn`) | `role: "admin"`, `wallet_balance: 10000000` |
| **User (Đối tác)** | `usr-102` | Trần Minh Đức (`tranminhduc@gmail.com`) | `role: "user"`, dùng test chat và khóa tài khoản |
| **Transaction** | `tx-103` | Yêu cầu rút 200.000đ về ngân hàng | `status: "pending"` (dùng test duyệt/từ chối rút tiền) |
| **EcoGift** | `gift-101` | Túi Vải Canvas Eco ReMarket | `cost: 50`, `stock: 95` (dùng test đổi quà) |
| **Report** | `rep-101` | Báo cáo vi phạm tin post-107 | `status: "pending"` (dùng test xử lý vi phạm) |
| **Conversation** | `conv-101` | Hội thoại giữa usr-102 và usr-101 | Dùng test gửi tin nhắn chat thời gian thực |

### 4.3. Đối chiếu dữ liệu bằng MongoDB Compass
1. Mở **MongoDB Compass**, kết nối tới `mongodb://127.0.0.1:27017/`.
2. Mở cơ sở dữ liệu **`ReMarket`**.
3. Bạn sẽ thấy 9 Collections:
   - `users`: Quản lý tài khoản, số dư ví, điểm thưởng Eco.
   - `posts`: Quản lý tin đăng đồ cũ, trạng thái duyệt (`active`, `pending`, `rejected`, `hidden`), quota $\text{CO}_2$.
   - `categories`: Quản lý danh mục ngành hàng.
   - `transactions`: Lịch sử nạp/rút tiền ví và thanh toán bài VIP.
   - `ecogifts`: Danh mục quà tặng xanh.
   - `ecoexchanges`: Lịch sử đổi quà của người dùng.
   - `reports`: Tiếp nhận tố giác vi phạm bài viết.
   - `conversations`: Lưu trữ luồng chat và danh sách tin nhắn.
   - `favorites`: Lưu trữ bài đăng yêu thích theo `user_id` và `post_id`.
4. Sau khi gửi request trên Postman (như nạp tiền, đổi quà), nhấn nút **Refresh** trong Compass để thấy dữ liệu thay đổi tức thì.

---

## 5. BẢNG DANH MỤC TOÀN BỘ 69 REQUESTS (URL TRỰC TIẾP 100%)

Dưới đây là bảng tra cứu đầy đủ 69 requests trong Collection, phân bổ theo 11 nhóm chức năng:

### 📁 01. Health & System (1 Request)
| # | Tên Request | Method | URL Trực Tiếp | Status Code |
| :-: | :--- | :-: | :--- | :-: |
| 1 | Kiểm tra tình trạng máy chủ (Health Check) | `GET` | `http://localhost:3000/api/health` | `200 OK` |

### 📁 02. Authentication (Auth) (8 Requests)
| # | Tên Request | Method | URL Trực Tiếp | Status Code |
| :-: | :--- | :-: | :--- | :-: |
| 2 | Đăng nhập Thành viên mẫu (Demo User) | `POST` | `http://localhost:3000/api/auth/login` | `200 OK` |
| 3 | Đăng nhập Quản trị viên (Admin) | `POST` | `http://localhost:3000/api/auth/login` | `200 OK` |
| 4 | Đăng nhập thất bại - Sai mật khẩu (Negative - 401) | `POST` | `http://localhost:3000/api/auth/login` | `401 Unauthorized` |
| 5 | Đăng nhập thất bại - Thiếu thông tin (Negative - 400) | `POST` | `http://localhost:3000/api/auth/login` | `400 Bad Request` |
| 6 | Đăng ký tài khoản thành viên mới (POST /auth/register) | `POST` | `http://localhost:3000/api/auth/register` | `201 Created` |
| 7 | Đăng ký thất bại - Trùng Email đã có (Negative - 400) | `POST` | `http://localhost:3000/api/auth/register` | `400 Bad Request` |
| 8 | Kiểm tra phiên làm việc hiện tại (GET /auth/me) | `GET` | `http://localhost:3000/api/auth/me` | `200 OK` |
| 9 | Đăng xuất tài khoản (POST /auth/logout) | `POST` | `http://localhost:3000/api/auth/logout` | `200 OK` |

### 📁 03. Categories (Ngành hàng) (6 Requests)
| # | Tên Request | Method | URL Trực Tiếp | Status Code |
| :-: | :--- | :-: | :--- | :-: |
| 10 | Lấy danh sách tất cả danh mục | `GET` | `http://localhost:3000/api/categories` | `200 OK` |
| 11 | Lấy danh mục đang hoạt động (Filter status=active) | `GET` | `http://localhost:3000/api/categories?status=active` | `200 OK` |
| 12 | Thêm danh mục mới (Admin Action) | `POST` | `http://localhost:3000/api/categories` | `201 Created` |
| 13 | Cập nhật danh mục theo ID thực tế | `PUT` | `http://localhost:3000/api/categories/cat-1` | `200 OK` |
| 14 | Bật/Tắt ẩn hiện danh mục theo ID | `PATCH` | `http://localhost:3000/api/categories/cat-1/toggle` | `200 OK` |
| 15 | Alias: Bật/Tắt trạng thái danh mục | `PATCH` | `http://localhost:3000/api/categories/cat-1/status` | `200 OK` |

### 📁 04. Posts & Products (Tin đăng đồ cũ) (13 Requests)
| # | Tên Request | Method | URL Trực Tiếp | Status Code |
| :-: | :--- | :-: | :--- | :-: |
| 16 | Lấy danh sách tin đăng mặc định | `GET` | `http://localhost:3000/api/posts` | `200 OK` |
| 17 | Lọc tin đăng theo ngành hàng và trạng thái | `GET` | `http://localhost:3000/api/posts?category=do-dien-tu&status=active` | `200 OK` |
| 18 | Lọc tin đăng theo người bán (My Posts của usr-101) | `GET` | `http://localhost:3000/api/posts?seller_id=usr-101` | `200 OK` |
| 19 | Tìm kiếm tin đăng theo từ khóa (Search Keyword) | `GET` | `http://localhost:3000/api/posts?search=iPhone` | `200 OK` |
| 20 | Lấy chi tiết tin đăng theo ID thực tế | `GET` | `http://localhost:3000/api/posts/post-101` | `200 OK` |
| 21 | Chi tiết tin đăng không tồn tại (Negative - 404) | `GET` | `http://localhost:3000/api/posts/post-khong-ton-tai-99999` | `404 Not Found` |
| 22 | Alias: Lấy danh sách sản phẩm | `GET` | `http://localhost:3000/api/products` | `200 OK` |
| 23 | Alias: Lấy chi tiết sản phẩm theo ID | `GET` | `http://localhost:3000/api/products/post-101` | `200 OK` |
| 24 | Đăng tin thanh lý/trao đổi mới (POST /posts) | `POST` | `http://localhost:3000/api/posts` | `201 Created` |
| 25 | Đăng tin thất bại - Thiếu tiêu đề (Negative - 400) | `POST` | `http://localhost:3000/api/posts` | `400 Bad Request` |
| 26 | Cập nhật thông tin tin đăng theo ID thực tế | `PUT` | `http://localhost:3000/api/posts/post-101` | `200 OK` |
| 27 | Kiểm duyệt / Đổi trạng thái tin | `PATCH` | `http://localhost:3000/api/posts/post-107/status` | `200 OK` |
| 28 | Gỡ / Tạm ẩn tin đăng theo ID thực tế | `DELETE`| `http://localhost:3000/api/posts/post-108` | `200 OK` |

### 📁 05. Users & Security (Người dùng & Bảo mật) (9 Requests)
| # | Tên Request | Method | URL Trực Tiếp | Status Code |
| :-: | :--- | :-: | :--- | :-: |
| 29 | Lấy danh sách tất cả người dùng (Admin) | `GET` | `http://localhost:3000/api/users` | `200 OK` |
| 30 | Lọc danh sách người dùng theo vai trò | `GET` | `http://localhost:3000/api/users?role=user` | `200 OK` |
| 31 | Tìm kiếm người dùng theo tên hoặc email | `GET` | `http://localhost:3000/api/users?search=Nguyen` | `200 OK` |
| 32 | Lấy thông tin người dùng theo ID thực tế | `GET` | `http://localhost:3000/api/users/usr-101` | `200 OK` |
| 33 | Cập nhật hồ sơ cá nhân | `PUT` | `http://localhost:3000/api/users/usr-101` | `200 OK` |
| 34 | Đổi mật khẩu tài khoản | `PUT` | `http://localhost:3000/api/users/usr-101/password` | `200 OK` |
| 35 | Đổi mật khẩu thất bại - Sai mật khẩu cũ (Negative - 400)| `PUT` | `http://localhost:3000/api/users/usr-101/password` | `400 Bad Request` |
| 36 | Khóa / Mở khóa tài khoản thành viên (Admin Action) | `PATCH` | `http://localhost:3000/api/users/usr-102/toggle-lock` | `200 OK` |
| 37 | Alias: Khóa tài khoản thành viên | `PATCH` | `http://localhost:3000/api/users/usr-102/lock` | `200 OK` |

### 📁 06. Wallet & Payments (Ví ReMarket Pay) (6 Requests)
| # | Tên Request | Method | URL Trực Tiếp | Status Code |
| :-: | :--- | :-: | :--- | :-: |
| 38 | Tra cứu số dư ví người dùng (usr-101) | `GET` | `http://localhost:3000/api/wallet/balance?user_id=usr-101` | `200 OK` |
| 39 | Nạp tiền vào ví ReMarket (Happy Path) | `POST` | `http://localhost:3000/api/wallet/deposit` | `200 OK` |
| 40 | Nạp tiền thất bại - Dưới hạn mức 10k (Negative - 400) | `POST` | `http://localhost:3000/api/wallet/deposit` | `400 Bad Request` |
| 41 | Tạo lệnh rút tiền về ngân hàng (Happy Path) | `POST` | `http://localhost:3000/api/wallet/withdraw` | `200 OK` |
| 42 | Rút tiền thất bại - Dưới hạn mức 50k (Negative - 400) | `POST` | `http://localhost:3000/api/wallet/withdraw` | `400 Bad Request` |
| 43 | Rút tiền thất bại - Số dư ví không đủ (Negative - 400) | `POST` | `http://localhost:3000/api/wallet/withdraw` | `400 Bad Request` |

### 📁 07. Transactions (Giao dịch tài chính) (7 Requests)
| # | Tên Request | Method | URL Trực Tiếp | Status Code |
| :-: | :--- | :-: | :--- | :-: |
| 44 | Lịch sử giao dịch ví của người dùng (usr-101) | `GET` | `http://localhost:3000/api/wallet/transactions?user_id=usr-101` | `200 OK` |
| 45 | Danh sách toàn bộ giao dịch hệ thống (Admin) | `GET` | `http://localhost:3000/api/transactions` | `200 OK` |
| 46 | Lọc giao dịch theo loại và trạng thái (Withdraw Pending)| `GET` | `http://localhost:3000/api/transactions?type=withdraw&status=pending` | `200 OK` |
| 47 | Phê duyệt lệnh rút tiền theo ID thực tế | `PATCH` | `http://localhost:3000/api/transactions/tx-103/approve` | `200 OK` |
| 48 | Từ chối lệnh rút tiền theo ID thực tế | `PATCH` | `http://localhost:3000/api/transactions/tx-103/reject` | `200 OK` |
| 49 | Alias: Duyệt lệnh rút tiền qua phân hệ ví | `PATCH` | `http://localhost:3000/api/wallet/withdraw/tx-103/approve` | `200 OK` |
| 50 | Alias: Từ chối lệnh rút tiền qua phân hệ ví | `PATCH` | `http://localhost:3000/api/wallet/withdraw/tx-103/reject` | `200 OK` |

### 📁 08. Eco Rewards (Điểm xanh & Kho quà) (6 Requests)
| # | Tên Request | Method | URL Trực Tiếp | Status Code |
| :-: | :--- | :-: | :--- | :-: |
| 51 | Lấy danh sách kho quà tặng xanh | `GET` | `http://localhost:3000/api/eco/gifts` | `200 OK` |
| 52 | Thêm quà tặng xanh mới (Admin Action) | `POST` | `http://localhost:3000/api/eco/gifts` | `201 Created` |
| 53 | Cập nhật quà tặng xanh theo ID thực tế | `PUT` | `http://localhost:3000/api/eco/gifts/gift-101` | `200 OK` |
| 54 | Đổi điểm Eco lấy quà tặng (Happy Path) | `POST` | `http://localhost:3000/api/eco/exchange` | `200 OK` |
| 55 | Lịch sử đổi quà toàn hệ thống (Admin) | `GET` | `http://localhost:3000/api/eco/exchanges` | `200 OK` |
| 56 | Lịch sử đổi quà của người dùng cụ thể | `GET` | `http://localhost:3000/api/eco/exchanges?user_id=usr-101` | `200 OK` |

### 📁 09. Community Reports (Báo cáo vi phạm) (8 Requests)
| # | Tên Request | Method | URL Trực Tiếp | Status Code |
| :-: | :--- | :-: | :--- | :-: |
| 57 | Lấy danh sách tin đăng bị báo cáo vi phạm | `GET` | `http://localhost:3000/api/reports` | `200 OK` |
| 58 | Lọc báo cáo vi phạm đang chờ xử lý (status=pending) | `GET` | `http://localhost:3000/api/reports?status=pending` | `200 OK` |
| 59 | Gửi báo cáo tin đăng vi phạm mới (POST /reports) | `POST` | `http://localhost:3000/api/reports` | `201 Created` |
| 60 | Bác bỏ báo cáo sai sự thật theo ID thực tế | `PATCH` | `http://localhost:3000/api/reports/rep-101/dismiss` | `200 OK` |
| 61 | Tạm ẩn tin đăng vi phạm theo ID thực tế | `PATCH` | `http://localhost:3000/api/reports/rep-101/hide-post` | `200 OK` |
| 62 | Alias: Tạm ẩn tin vi phạm | `PATCH` | `http://localhost:3000/api/reports/rep-101/hide` | `200 OK` |
| 63 | Khóa bài đăng vi phạm theo ID thực tế | `PATCH` | `http://localhost:3000/api/reports/rep-101/lock-post` | `200 OK` |
| 64 | Alias: Khóa bài đăng vi phạm | `PATCH` | `http://localhost:3000/api/reports/rep-101/lock` | `200 OK` |

### 📁 10. Conversations & Chat (Hội thoại & Đàm phán) (3 Requests)
| # | Tên Request | Method | URL Trực Tiếp | Status Code |
| :-: | :--- | :-: | :--- | :-: |
| 65 | Lấy danh sách cuộc trò chuyện của người dùng | `GET` | `http://localhost:3000/api/conversations?user_id=usr-101` | `200 OK` |
| 66 | Tạo hoặc lấy hội thoại trao đổi | `POST` | `http://localhost:3000/api/conversations` | `200 OK` / `201` |
| 67 | Gửi tin nhắn trong hội thoại theo ID thực tế | `POST` | `http://localhost:3000/api/conversations/conv-101/messages` | `200 OK` |

### 📁 11. Favorites (Tin yêu thích) (2 Requests)
| # | Tên Request | Method | URL Trực Tiếp | Status Code |
| :-: | :--- | :-: | :--- | :-: |
| 68 | Lấy danh sách tin đã lưu yêu thích | `GET` | `http://localhost:3000/api/favorites?user_id=usr-101` | `200 OK` |
| 69 | Bật/Tắt yêu thích tin đăng (POST /favorites/toggle) | `POST` | `http://localhost:3000/api/favorites/toggle` | `200 OK` |

---

## 6. KẾT QUẢ KIỂM THỬ TỰ ĐỘNG BẰNG RUNNER

Bộ kịch bản kiểm thử toàn diện `backend/run_postman_test.js` đã được thực thi và xác nhận:

```text
=== VERIFYING POSTMAN COLLECTION AGAINST REMARKET_TEST ===
Database: mongodb://127.0.0.1:27017/ReMarket_test
Test API Server running on http://127.0.0.1:3098/api

📁 FOLDER: 01. Health & System
  ✅ [200] GET Kiểm tra tình trạng máy chủ (Health Check)
📁 FOLDER: 02. Authentication (Auth)
  ✅ [200] POST Đăng nhập Thành viên mẫu (Demo User)
  ✅ [200] POST Đăng nhập Quản trị viên (Admin)
  ...
📁 FOLDER: 11. Favorites (Tin yêu thích)
  ✅ [200] GET Lấy danh sách tin đã lưu yêu thích (usr-101)
  ✅ [200] POST Bật/Tắt yêu thích tin đăng (POST /favorites/toggle)

================ POSTMAN COLLECTION TEST REPORT ================
Total Requests Tested: 69
Passed Requests:       69
Failed Requests:       0
Success Rate:          100%
=================================================================
```

- **Tổng số request:** 69
- **Số request PASS:** 69 (100%)
- **Số request FAIL:** 0
- **Số biến `{{...}}` trong URL:** 0 (100% đường dẫn trực tiếp)
- **Tình trạng CSDL chính ReMarket:** Hoàn toàn nguyên vẹn, không suy giảm dữ liệu.
