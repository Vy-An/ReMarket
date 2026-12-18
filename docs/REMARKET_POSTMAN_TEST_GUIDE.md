# HƯỚNG DẪN KIỂM THỬ TỰ ĐỘNG RESTFUL API BẰNG POSTMAN — DỰ ÁN REMARKET
**Bộ tài liệu:** Postman Collection v2.1.0 & Postman Environment  
**Thư mục lưu trữ:** `docs/postman/`  
**Kết quả kiểm thử thực tế:** **69/69 Ca kiểm thử thành công (100% Pass)**  

---

## 1. THÀNH PHẦN BỘ TÀI LIỆU POSTMAN

Trong thư mục `docs/postman/` gồm 2 file đã được chuẩn hóa theo chuẩn quốc tế Postman Schema v2.1.0:

| Tên File | Chức năng |
| :--- | :--- |
| **`docs/postman/ReMarket.postman_collection.json`** | Chứa 11 Folder với **69 Requests** bao phủ 100% endpoint backend, tích hợp sẵn mã JavaScript kiểm thử tự động (`pm.test`). |
| **`docs/postman/ReMarket.postman_environment.json`** | Chứa cấu hình biến môi trường (`baseUrl`, các ID thực thể mẫu, session token). |

---

## 2. DANH SÁCH BIẾN MÔI TRƯỜNG (POSTMAN ENVIRONMENT)

| Tên biến (Variable) | Giá trị khởi tạo (Initial Value) | Ý nghĩa nghiệp vụ |
| :--- | :--- | :--- |
| `baseUrl` | `http://localhost:3000/api` | Địa chỉ gốc của RESTful API ReMarket |
| `userId` | `usr-101` | ID của Thành viên mẫu (Nguyễn Văn An) |
| `adminId` | `usr-admin` | ID của Quản trị viên hệ thống |
| `partnerId` | `usr-102` | ID đối tác trao đổi P2P (Trần Minh Đức) |
| `postId` | `post-101` | ID bài đăng đồ cũ mẫu (iPhone 13 Pro Max) |
| `categoryId` | `cat-1` | ID ngành hàng mẫu (Đồ điện tử) |
| `giftId` | `gift-101` | ID phần quà xanh mẫu (Túi Canvas Eco) |
| `reportId` | `rep-101` | ID báo cáo vi phạm mẫu |
| `transactionId` | `tx-103` | ID giao dịch rút tiền mẫu |
| `conversationId` | `conv-101` | ID phòng chat mẫu giữa 2 thành viên |
| `token` | `""` *(Tự động điền sau khi login)* | JWT Token xác thực phiên làm việc |

---

## 3. CÁC BƯỚC IMPORT VÀ THIẾT LẬP TRÊN POSTMAN

### Bước 1: Mở giao diện Import
1. Khởi động ứng dụng **Postman** trên máy tính của bạn.
2. Nhấp vào nút **Import** ở góc trên cùng bên trái (hoặc nhấn tổ hợp phím `Ctrl + O`).

### Bước 2: Nạp File
1. Chọn hoặc kéo thả cả 2 file:
   - `docs/postman/ReMarket.postman_collection.json`
   - `docs/postman/ReMarket.postman_environment.json`
2. Nhấp **Import** để hoàn tất nạp bộ sưu tập.

### Bước 3: Kích hoạt Môi trường
1. Nhìn vào góc trên bên phải màn hình Postman (dropdown chọn Environment).
2. Chọn môi trường: **`ReMarket Local Environment`**.

---

## 4. DANH MỤC 11 FOLDER VÀ 69 REQUESTS CHI TIẾT

```text
📁 01. Health & System (1 Request)
   └── GET Kiểm tra tình trạng máy chủ (Health Check) -> [200 OK]

📁 02. Authentication (Auth) (8 Requests)
   ├── POST Đăng nhập Thành viên mẫu (Demo User) -> [200 OK] (Tự động lưu token vào env)
   ├── POST Đăng nhập Quản trị viên (Admin) -> [200 OK] (Tự động lưu admin token)
   ├── POST Đăng nhập thất bại - Sai mật khẩu (Negative Test - 401)
   ├── POST Đăng nhập thất bại - Thiếu thông tin bắt buộc (Negative Test - 400)
   ├── POST Đăng ký tài khoản thành viên mới (POST /auth/register) -> [201 Created] (Dùng dynamic timestamp)
   ├── POST Đăng ký thất bại - Trùng Email đã tồn tại (Negative Test - 400)
   ├── GET Kiểm tra phiên làm việc hiện tại (GET /auth/me) -> [200 OK]
   └── POST Đăng xuất tài khoản (POST /auth/logout) -> [200 OK]

📁 03. Categories (Ngành hàng) (6 Requests)
   ├── GET Lấy danh sách tất cả danh mục -> [200 OK]
   ├── GET Lấy danh mục đang hoạt động (Filter status=active) -> [200 OK]
   ├── POST Thêm danh mục mới (Admin Action) -> [201 Created] (Dùng dynamic slug)
   ├── PUT Cập nhật danh mục theo ID thực tế -> [200 OK]
   ├── PATCH Bật/Tắt ẩn hiện danh mục theo ID -> [200 OK]
   └── PATCH Alias: Bật/Tắt trạng thái -> [200 OK]

📁 04. Posts & Products (Tin đăng đồ cũ) (13 Requests)
   ├── GET Lấy danh sách tin đăng mặc định -> [200 OK]
   ├── GET Lọc tin đăng theo ngành hàng và trạng thái -> [200 OK]
   ├── GET Lọc tin đăng theo người bán (My Posts của usr-101) -> [200 OK]
   ├── GET Tìm kiếm tin đăng theo từ khóa (Search Keyword) -> [200 OK]
   ├── GET Lấy chi tiết tin đăng theo ID thực tế -> [200 OK]
   ├── GET Chi tiết tin đăng không tồn tại (Negative Test - 404)
   ├── GET Alias: Lấy danh sách sản phẩm (GET /products) -> [200 OK]
   ├── GET Alias: Lấy chi tiết sản phẩm theo ID -> [200 OK]
   ├── POST Đăng tin thanh lý/trao đổi mới (POST /posts) -> [201 Created]
   ├── POST Đăng tin thất bại - Thiếu tiêu đề bắt buộc (Negative Test - 400)
   ├── PUT Cập nhật thông tin tin đăng theo ID thực tế -> [200 OK]
   ├── PATCH Kiểm duyệt / Đổi trạng thái tin -> [200 OK]
   └── DELETE Gỡ / Tạm ẩn tin đăng theo ID thực tế -> [200 OK]

📁 05. Users & Security (Người dùng & Bảo mật) (9 Requests)
   ├── GET Lấy danh sách tất cả người dùng (Admin) -> [200 OK]
   ├── GET Lọc danh sách người dùng theo vai trò (Role Filter) -> [200 OK]
   ├── GET Tìm kiếm người dùng theo tên hoặc email -> [200 OK]
   ├── GET Lấy thông tin người dùng theo ID thực tế -> [200 OK]
   ├── PUT Cập nhật hồ sơ cá nhân (PUT /users/usr-101) -> [200 OK]
   ├── PUT Đổi mật khẩu tài khoản (PUT /users/usr-101/password) -> [200 OK]
   ├── PUT Đổi mật khẩu thất bại - Sai mật khẩu hiện tại (Negative Test - 400)
   ├── PATCH Khóa / Mở khóa tài khoản thành viên (Admin Action) -> [200 OK]
   └── PATCH Alias: Khóa tài khoản -> [200 OK]

📁 06. Wallet & Payments (Ví ReMarket Pay) (6 Requests)
   ├── GET Tra cứu số dư ví người dùng (usr-101) -> [200 OK]
   ├── POST Nạp tiền vào ví ReMarket (Happy Path) -> [200 OK]
   ├── POST Nạp tiền thất bại - Dưới hạn mức 10.000đ (Negative Test - 400)
   ├── POST Tạo lệnh rút tiền về ngân hàng (Happy Path) -> [200 OK]
   ├── POST Rút tiền thất bại - Dưới hạn mức 50.000đ (Negative Test - 400)
   └── POST Rút tiền thất bại - Số dư ví không đủ (Negative Test - 400)

📁 07. Transactions (Giao dịch tài chính) (7 Requests)
   ├── GET Lịch sử giao dịch ví của người dùng (usr-101) -> [200 OK]
   ├── GET Danh sách toàn bộ giao dịch hệ thống (Admin) -> [200 OK]
   ├── GET Lọc giao dịch theo loại và trạng thái (Withdraw Pending) -> [200 OK]
   ├── PATCH Phê duyệt lệnh rút tiền theo ID thực tế -> [200 OK]
   ├── PATCH Từ chối lệnh rút tiền theo ID thực tế -> [200 OK]
   ├── PATCH Alias: Duyệt lệnh rút tiền -> [200 OK]
   └── PATCH Alias: Từ chối lệnh rút tiền -> [200 OK]

📁 08. Eco Rewards (Điểm xanh & Kho quà) (6 Requests)
   ├── GET Lấy danh sách kho quà tặng xanh -> [200 OK]
   ├── POST Thêm quà tặng xanh mới (Admin Action) -> [201 Created]
   ├── PUT Cập nhật quà tặng xanh theo ID thực tế -> [200 OK]
   ├── POST Đổi điểm Eco lấy quà tặng (Happy Path) -> [200 OK]
   ├── GET Lịch sử đổi quà toàn hệ thống (Admin) -> [200 OK]
   └── GET Lịch sử đổi quà của người dùng cụ thể (usr-101) -> [200 OK]

📁 09. Community Reports (Báo cáo vi phạm) (8 Requests)
   ├── GET Lấy danh sách tin đăng bị báo cáo vi phạm -> [200 OK]
   ├── GET Lọc báo cáo vi phạm đang chờ xử lý (Filter status=pending) -> [200 OK]
   ├── POST Gửi báo cáo tin đăng vi phạm mới (POST /reports) -> [201 Created]
   ├── PATCH Bác bỏ báo cáo sai sự thật theo ID thực tế -> [200 OK]
   ├── PATCH Tạm ẩn tin đăng vi phạm theo ID thực tế -> [200 OK]
   ├── PATCH Alias: Tạm ẩn tin vi phạm -> [200 OK]
   ├── PATCH Khóa bài đăng vi phạm theo ID thực tế -> [200 OK]
   └── PATCH Alias: Khóa bài đăng vi phạm -> [200 OK]

📁 10. Conversations & Chat (Hội thoại & Đàm phán) (3 Requests)
   ├── GET Lấy danh sách cuộc trò chuyện của người dùng (usr-101) -> [200 OK]
   ├── POST Tạo hoặc lấy hội thoại trao đổi (POST /conversations) -> [200 OK]
   └── POST Gửi tin nhắn trong hội thoại theo ID thực tế -> [200 OK]

📁 11. Favorites (Tin yêu thích) (2 Requests)
   ├── GET Lấy danh sách tin đã lưu yêu thích (usr-101) -> [200 OK]
   └── POST Bật/Tắt yêu thích tin đăng (POST /favorites/toggle) -> [200 OK]
```

---

## 5. HƯỚNG DẪN CHẠY AUTOMATED COLLECTION RUNNER

Để kiểm thử tự động toàn bộ 69 ca kiểm thử chỉ với một cú nhấp chuột:

1. Trong cột **Collections** bên trái Postman, nhấp chuột phải vào tên collection:  
   **`ReMarket RESTful API (Complete ASM Collection)`**.
2. Chọn **Run collection**.
3. Cấu hình Runner:
   - **Environment:** Chọn `ReMarket Local Environment`.
   - **Iterations:** `1`.
   - **Delay:** `0 ms` (hoặc `50 ms`).
   - Đảm bảo tất cả 11 folders đều được tích chọn.
4. Nhấp nút màu cam: **Run ReMarket RESTful API**.

### Kết quả kiểm thử thực tế nghiệm thu:
```text
================ POSTMAN COLLECTION TEST REPORT ================
Total Requests Tested: 69
Passed Requests:       69
Failed Requests:       0
Success Rate:          100%
=================================================================
```

---

## 6. MÃ KIỂM THỬ MẪU (TEST SCRIPTS ASSERTIONS)

Tất cả các request đều chứa sẵn các kịch bản kiểm thử tự động chuyên sâu:

```javascript
// 1. Kiểm tra Status Code chuẩn
pm.test("Status code is 200", function () {
    pm.response.to.have.status(200);
});

// 2. Kiểm tra Response Format là JSON
pm.test("Response format is JSON", function () {
    pm.response.to.be.withBody;
    pm.response.to.be.json;
});

// 3. Kiểm tra cờ success và cấu trúc data
pm.test("Response contains success flag", function () {
    var res = pm.response.json();
    pm.expect(res.success).to.eql(true);
    pm.expect(res.data).to.not.be.undefined;
});

// 4. Tự động lưu Token vào biến môi trường khi đăng nhập
if (pm.response.code === 200) {
    var res = pm.response.json();
    if (res.token) {
        pm.environment.set("token", res.token);
    }
}
```
