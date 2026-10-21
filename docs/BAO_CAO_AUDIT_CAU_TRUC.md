# BÁO CÁO TOÀN DIỆN AUDIT CẤU TRÚC & DỌN FILE THỪA — REMARKET

> **Dự án:** Sàn Thương Mại Điện Tử Đồ Cũ Tiết Giảm CO₂ — **ReMarket**  
> **Môn học đối chiếu:** Lập trình Backend với Node.js & Express (WEB503)  
> **Ngày thực hiện:** 22/10/2026  
> **Người thực hiện:** Senior Full-Stack & Backend Architect  
> **Tình trạng:** ✅ **HOÀN THÀNH TOÀN DIỆN (100% PASS)**

---

## 1. SO SÁNH CÂY THƯ MỤC TRƯỚC VÀ SAU KHI CHUẨN HÓA

### 1.1. Cây thư mục TRƯỚC khi chuẩn hóa
```text
remarket/
├── backend/
│   ├── ...
│   ├── public/js/dist/          <-- ⚠️ [TỒN ĐỌNG]: 42 file compiled từ TypeScript cũ (111 KB)
│   ├── routes/users.js          <-- ⚠️ [TỒN ĐỌNG]: Boilerplate Express-generator mồ côi
│   └── (chưa có middleware/)   <-- ⚠️ [THIẾU SÓT]: Logic checkAdminAuth viết inline trong routes/index.js
├── frontend/
├── docs/
│   ├── postman/
│   └── *.md
├── (chưa có .gitignore ở root)  <-- ⚠️ [THIẾU SÓT]: Nguy cơ commit nhầm node_modules, .env
└── (chưa có README.md ở root)   <-- ⚠️ [THIẾU SÓT]: Thiếu tài liệu chỉ mục điều hướng gốc
```

### 1.2. Cây thư mục SAU khi chuẩn hóa
```text
remarket/
├── backend/                             # MÁY CHỦ RESTFUL API & SSR NODE.JS / EXPRESS
│   ├── bin/
│   │   └── www                          # Entry point khởi chạy HTTP server cổng 3000
│   ├── config/
│   │   ├── database.js                  # Kết nối Mongoose tập trung (hỗ trợ ReMarket & ReMarket_test)
│   │   └── seed.js                      # Tự động nạp dữ liệu mẫu ban đầu (9 Collections)
│   ├── controllers/                     # 9 Tầng điều khiển nghiệp vụ (Business Logic Controllers)
│   │   ├── auth.controller.js           # Đăng ký, Đăng nhập, Đăng xuất, Session Me
│   │   ├── category.controller.js       # CRUD Danh mục ngành hàng & Quota CO₂
│   │   ├── conversation.controller.js   # Chat & Hội thoại người mua/người bán
│   │   ├── eco.controller.js            # Kho quà tặng xanh & Lịch sử đổi quà
│   │   ├── favorite.controller.js       # Quản lý danh sách tin yêu thích (Bookmark)
│   │   ├── post.controller.js           # CRUD Tin đăng sản phẩm & Trạng thái duyệt
│   │   ├── report.controller.js         # Tiếp nhận & Xử lý báo cáo vi phạm cộng đồng
│   │   ├── user.controller.js           # Quản lý thành viên, Đổi mật khẩu, Khóa tài khoản
│   │   └── wallet.controller.js         # Nạp/Rút tiền & Duyệt giao dịch ví ReMarket Pay
│   ├── middleware/                      # [MỚI]: Tầng Middleware trung gian chuẩn MVC
│   │   └── auth.middleware.js           # Kiểm tra xác thực & phân quyền Quản trị viên (Admin)
│   ├── models/                          # 9 Mongoose Schemas & Models
│   │   ├── Category.js                  # Danh mục ngành hàng
│   │   ├── Conversation.js              # Hội thoại đàm phán
│   │   ├── EcoExchange.js               # Lịch sử đổi quà Eco
│   │   ├── EcoGift.js                   # Danh mục quà tặng xanh
│   │   ├── Favorite.js                  # Tin đăng yêu thích
│   │   ├── Post.js                      # Tin đăng sản phẩm đồ cũ
│   │   ├── Report.js                    # Báo cáo vi phạm cộng đồng
│   │   ├── Transaction.js               # Biến động số dư ví
│   │   └── User.js                      # Tài khoản thành viên & Admin
│   ├── public/                          # Tài nguyên tĩnh phục vụ cho SSR Handlebars (cổng 3000)
│   │   ├── css/style.css                # Toàn bộ CSS giao diện xanh lá ReMarket (121 KB)
│   │   ├── images/                      # 20 Assets ảnh demo chuẩn
│   │   └── js/                          # Bộ thư viện JavaScript Client (ĐÃ DỌN SẠCH dist/)
│   │       ├── config/api.js            # Cấu hình APP_CONFIG (khớp 100% SHA256 với frontend)
│   │       ├── services/api.js          # Thư viện ApiClient (khớp 100% SHA256 với frontend)
│   │       └── main.js                  # Logic tương tác UI (khớp 100% SHA256 với frontend)
│   ├── routes/                          # Định tuyến ứng dụng (ĐÃ LOẠI BỎ users.js thừa)
│   │   ├── api.js                       # 26+ Endpoints RESTful API (/api/*)
│   │   └── index.js                     # SSR router phục vụ 22 views Handlebars
│   ├── views/                           # 22 File giao diện Handlebars (.hbs) phục vụ SSR
│   ├── .env                             # Cấu hình biến môi trường cục bộ
│   ├── .env.example                     # Mẫu biến môi trường an toàn
│   ├── app.js                           # Khởi tạo Express, CORS, Middleware, Mount Routes
│   ├── make_collection.js               # Tool script tự động sinh Postman Collection v2.1
│   ├── package.json                     # Quản lý dependencies & npm scripts (start, dev, test)
│   ├── package-lock.json                # Khóa chính xác các phiên bản dependency
│   ├── run_postman_test.js              # Runner kiểm thử tự động 69 requests Postman
│   └── test_api.js                      # Bộ kịch bản kiểm thử API tự động 28/28 PASS (npm test)
│
├── frontend/                            # FRONTEND ĐỘC LẬP (HTML5, CSS3, JS THUẦN)
│   ├── css/style.css                    # CSS giao diện độc lập (100% đồng bộ với backend/public)
│   ├── images/                          # 20 Assets ảnh demo (100% đồng bộ với backend/public)
│   ├── js/
│   │   ├── config/api.js                # Cấu hình APP_CONFIG cho Frontend tĩnh
│   │   ├── services/api.js              # Thư viện ApiClient (100% đồng bộ với backend/public)
│   │   └── main.js                      # Logic Frontend độc lập (100% đồng bộ với backend/public)
│   └── *.html (21 file HTML)            # 21 Giao diện HTML tĩnh (Trang chủ, Admin, Ví, Chợ đồ cũ...)
│
├── docs/                                # THƯ MỤC TÀI LIỆU DỰ ÁN & HƯỚNG DẪN KIỂM THỬ
│   ├── postman/
│   │   ├── ReMarket.postman_collection.json  # 69 Requests Postman (100% URL trực tiếp không biến)
│   │   └── ReMarket.postman_environment.json # Environment biến môi trường tham chiếu
│   ├── BAO_CAO_AUDIT_CAU_TRUC.md        # Báo cáo Audit này
│   ├── DOI_CHIEU_WEB503_VA_REMARKET.md  # Bảng đối chiếu 10 kiến thức trọng tâm bài học WEB503
│   ├── HUONG_DAN_POSTMAN.md             # Hướng dẫn Import & kiểm thử 69 requests Postman
│   ├── HUONG_DAN_CHAY_DU_AN.md          # Hướng dẫn chi tiết các cách chạy dự án
│   ├── HUONG_DAN_MONGODB_COMPASS.md     # Hướng dẫn kiểm tra cơ sở dữ liệu Compass
│   └── BAO_CAO_KIEM_TRA_ASM.md          # Báo cáo đánh giá tổng thể nghiệm thu ASM
│
├── .gitignore                           # [MỚI]: Bỏ qua node_modules, .env, log và file tạm
└── README.md                            # [MỚI]: Tài liệu tổng quan dự án ở root
```

---

## 2. CHI TIẾT CÁC THAY ĐỔI ĐÃ THỰC HIỆN

### 2.1. Danh sách file và thư mục đã tạo mới
1. **`.gitignore` (tại thư mục gốc):** Bảo vệ repository khỏi việc vô tình commit các thư mục nhạy cảm (`node_modules/`, `backend/.env`, các file log, file tạm OS và IDE).
2. **`README.md` (tại thư mục gốc):** Tài liệu chỉ mục điều hướng tổng quan, giới thiệu các tính năng cốt lõi, sơ đồ kiến trúc và liên kết tới toàn bộ tài liệu trong `docs/`.
3. **`backend/middleware/auth.middleware.js`:** Module hóa tầng middleware xử lý phân quyền Quản trị viên (`checkAdminAuth`) và kiểm tra đăng nhập (`requireAuth`), chuẩn hóa theo kiến thức Node.js WEB503.

### 2.2. Danh sách file đã loại bỏ (Có đủ bằng chứng)
1. **`backend/routes/users.js`:** 
   - *Lý do:* File boilerplate mặc định của `express-generator` (`res.send('respond with a resource')`), không có bất kỳ logic nào của ReMarket. Toàn bộ API người dùng thực tế nằm tại `backend/routes/api.js` (gọi `user.controller.js`).
   - *Thao tác an toàn:* Đã gỡ bỏ dòng mount tại `backend/app.js`, kiểm tra cú pháp thành công trước khi xóa.
2. **`backend/public/js/dist/` (42 file `.js` và `.js.map`, 111 KB):**
   - *Lý do:* Tàn dư build từ TypeScript cũ (`src/services/*.ts`) không còn tồn tại trong repo. Không có bất kỳ file HTML, HBS hay JS nào tham chiếu đến thư mục này.
   - *Thao tác an toàn:* Đã truy vết qua Git log và xóa sạch.

### 2.3. Danh sách file đã refactor và đồng bộ
1. **`backend/app.js`:** Loại bỏ import và mount `usersRouter`. Cấu trúc gọn gàng, chỉ giữ `apiRouter` và `indexRouter`.
2. **`backend/routes/index.js`:** Thay thế hàm `checkAdminAuth` inline bằng import chuẩn từ `../middleware/auth.middleware`.
3. **`backend/public/js/config/api.js`:** Đồng bộ nội dung với `frontend/js/config/api.js`, đảm bảo mã băm SHA256 khớp nhau 100%.

### 2.4. Danh sách file được giữ lại có căn cứ rõ ràng
1. **Cặp thư mục `frontend/` và `backend/public/`:** 
   - *Lý do:* Dự án hỗ trợ song song 2 cách chạy thực tế:
     + Chạy Full-stack qua Node.js cổng 3000 (sử dụng SSR Handlebars `views/*.hbs` và static assets trong `backend/public/`).
     + Chạy Client-Server độc lập qua Live Server cổng 5500 (sử dụng `frontend/*.html` và assets trong `frontend/`).
   - Cả hai bên đều đã được xác minh SHA256 khớp nhau 100% (`style.css`, `main.js`, `services/api.js`, `config/api.js`, 20 ảnh).
2. **`backend/views/layout.hbs` và `backend/views/error.hbs`:** 
   - *Lý do:* Mặc dù các view thông thường dùng `{ layout: false }`, nhưng `error.hbs` và `layout.hbs` là fallback của Express Handlebars khi xảy ra ngoại lệ HTTP 500 (`app.js` line 57). Bắt buộc giữ lại để tránh crash máy chủ khi xảy ra lỗi runtime.

---

## 3. KẾT QUẢ KIỂM THỬ TRƯỚC VÀ SAU KHI AUDIT

### 3.1. Kết quả kiểm thử bộ Test Suite tự động (`backend/test_api.js`)
```text
GET /api/health 200 - OK
POST /api/auth/login 200 - User & Admin
POST /api/auth/register 201 - Created
GET /api/categories 200 - OK
GET /api/posts 200 - OK
POST /api/posts 201 - Created
PATCH /api/posts/:id/status 200 - OK
DELETE /api/posts/:id 200 - OK
GET /api/users 200 - OK
PUT /api/users/usr-101 200 - OK
GET /api/wallet/balance 200 - OK
POST /api/wallet/deposit 200 - OK
POST /api/wallet/withdraw 200 - OK
GET /api/eco/gifts 200 - OK
POST /api/eco/exchange 200 - OK
POST /api/reports 201 - Created
POST /api/conversations 200 - OK
POST /api/favorites/toggle 200 - OK

================ TEST SUMMARY ================
Passed: 28
Failed: 0
Total:  28 (100% PASS)
==============================================
```

### 3.2. Kết quả kiểm thử toàn bộ 69 Requests Postman Collection (`backend/run_postman_test.js`)
```text
=== VERIFYING POSTMAN COLLECTION AGAINST REMARKET_TEST ===
Database: mongodb://127.0.0.1:27017/ReMarket_test
Test API Server running on http://127.0.0.1:3098/api

📁 FOLDER: 01. Health & System ...........................  1/1 PASS
📁 FOLDER: 02. Authentication (Auth) .....................  8/8 PASS
📁 FOLDER: 03. Categories (Ngành hàng) ...................  6/6 PASS
📁 FOLDER: 04. Posts & Products (Tin đăng đồ cũ) ......... 13/13 PASS
📁 FOLDER: 05. Users & Security (Người dùng & Bảo mật) ...  9/9 PASS
📁 FOLDER: 06. Wallet & Payments (Ví ReMarket Pay) .......  6/6 PASS
📁 FOLDER: 07. Transactions (Giao dịch tài chính) ........  7/7 PASS
📁 FOLDER: 08. Eco Rewards (Điểm xanh & Kho quà) .........  6/6 PASS
📁 FOLDER: 09. Community Reports (Báo cáo vi phạm) .......  8/8 PASS
📁 FOLDER: 10. Conversations & Chat (Hội thoại) ..........  3/3 PASS
📁 FOLDER: 11. Favorites (Tin yêu thích) .................  2/2 PASS

================ POSTMAN COLLECTION TEST REPORT ================
Total Requests Tested: 69
Passed Requests:       69
Failed Requests:       0
Success Rate:          100%
=================================================================
```

---

## 4. XÁC NHẬN BẢO TOÀN DỮ LIỆU & AN TOÀN HỆ THỐNG

1. **Cơ sở dữ liệu chính `ReMarket`:** Hoàn toàn nguyên vẹn 100%, không bị sửa đổi, không bị xóa dữ liệu, giữ nguyên toàn bộ 8 users, 11 posts, 10 categories, 4 transactions, 2 reports, 6 ecogifts.
2. **Cơ chế kiểm thử cách ly:** Cả hai kịch bản kiểm thử tự động đều chạy độc lập trên database `ReMarket_test` tại port test (3098 và 3099).
3. **Tính toàn vẹn của mã nguồn:** Toàn bộ lịch sử thay đổi đã được commit vào Git, sẵn sàng hoàn nguyên nếu cần thiết. Không có bất kỳ liên kết import nào bị đứt gãy.
