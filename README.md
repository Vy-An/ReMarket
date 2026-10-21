# REMARKET — SÀN THƯƠNG MẠI ĐIỆN TỬ ĐỒ CŨ & TIẾT GIẢM PHÁT THẢI CO₂

> **Dự án Mẫu Chuẩn:** Lập trình Backend với Node.js & Express (WEB503)  
> **Kiến trúc:** Client - Server Decoupled Architecture / MVC chuẩn mực  
> **Cơ sở dữ liệu:** MongoDB Community Server (Mongoose ODM v9.10.3)  
> **Công cụ kiểm thử:** Postman Collection v2.1 (100% URL trực tiếp, 69 Requests) + Test Suite tự động (`npm test`)

---

## 1. TỔNG QUAN DỰ ÁN

**ReMarket** là nền tảng thương mại điện tử C2C kết hợp định lượng tác động môi trường. Người dùng có thể trao đổi, bán lại các món đồ cũ (thiết bị điện tử, nội thất, xe cộ, sách vở, thời trang) để kéo dài vòng đời sản phẩm, đồng thời hệ thống tự động đo lường lượng khí thải carbon ($\text{CO}_2 \text{ Saved}$) tiết giảm được và thưởng điểm **Eco Points** dùng để đổi quà tặng xanh (Eco Gifts).

### Các tính năng cốt lõi:
- **Đăng tin & Kiểm duyệt:** Đăng tin thanh lý/trao đổi, chọn gói đẩy tin VIP GOLD, tự động tính định mức CO₂ giảm phát thải.
- **Ví điện tử ReMarket Pay:** Nạp tiền VietQR, thanh toán bài đăng nổi bật, tạo yêu cầu rút tiền về ngân hàng có kế toán Admin duyệt.
- **Eco Rewards:** Hệ thống tích lũy điểm thưởng xanh, thăng hạng danh hiệu môi trường, kho đổi quà voucher và quà tặng tái chế.
- **Báo cáo vi phạm & Kiểm duyệt:** Cơ chế cộng đồng tố giác tin đăng xấu, quản trị viên thẩm định và xử phạt (bác bỏ / tạm ẩn / khóa bài vĩnh viễn).
- **Hội thoại & Đàm phán:** Khung chat trực tuyến kết nối trực tiếp người mua và người bán theo ngữ cảnh bài đăng.
- **Dashboard Quản trị viên (Admin):** 8 phân hệ quản trị toàn diện (Duyệt tin, Thành viên, Danh mục & Quota CO₂, Duyệt ví, Xử lý vi phạm...).

---

## 2. CẤU TRÚC THƯ MỤC CHUẨN HÓA

Workspace được tổ chức module hóa, mạch lạc, đúng chuẩn MVC và kiến thức bài học môn WEB503:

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
│   ├── middleware/                      # Tầng Middleware trung gian
│   │   └── auth.middleware.js           # Kiểm tra xác thực và phân quyền Quản trị viên (Admin)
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
│   │   ├── css/style.css                # Toàn bộ CSS giao diện xanh lá ReMarket
│   │   ├── images/                      # 20 Assets ảnh demo chuẩn
│   │   └── js/                          # Bộ thư viện JavaScript Client
│   │       ├── config/api.js            # Cấu hình APP_CONFIG (API_BASE_URL)
│   │       ├── services/api.js          # Thư viện ApiClient đóng gói fetch() chuẩn REST
│   │       └── main.js                  # Logic tương tác UI, Event Handlers
│   ├── routes/                          # Định tuyến ứng dụng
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
│   ├── BAO_CAO_AUDIT_CAU_TRUC.md        # Báo cáo Audit toàn diện cấu trúc & dọn file thừa
│   ├── DOI_CHIEU_WEB503_VA_REMARKET.md  # Bảng đối chiếu 10 kiến thức trọng tâm bài học WEB503
│   ├── HUONG_DAN_POSTMAN.md             # Hướng dẫn Import & kiểm thử 69 requests Postman
│   ├── HUONG_DAN_CHAY_DU_AN.md          # Hướng dẫn chi tiết các cách chạy dự án
│   ├── HUONG_DAN_MONGODB_COMPASS.md     # Hướng dẫn kiểm tra cơ sở dữ liệu Compass
│   └── BAO_CAO_KIEM_TRA_ASM.md          # Báo cáo đánh giá tổng thể nghiệm thu ASM
│
├── .gitignore                           # Bỏ qua node_modules, .env, log và file tạm
└── README.md                            # Tài liệu tổng quan này
```

---

## 3. HƯỚNG DẪN KHỞI CHẠY DỰ ÁN

### Bước 1: Khởi động MongoDB Community Server
Đảm bảo máy chủ MongoDB cục bộ đang chạy tại cổng `27017`:
```powershell
net start MongoDB
```

### Bước 2: Khởi động Backend ReMarket
Mở terminal tại thư mục `backend/`:
```bash
cd backend
npm install
npm start
```
Console sẽ thông báo:
```text
[MongoDB Connected] Kết nối thành công! Host: 127.0.0.1 | DB: ReMarket
[Seed] Dữ liệu mẫu MongoDB đã được kiểm tra và sẵn sàng!
Server running on http://localhost:3000
```

### Bước 3: Trải nghiệm Giao diện
Dự án hỗ trợ 2 cách trải nghiệm song song:
1. **Cách 1 (SSR Node.js):** Mở trình duyệt truy cập ngay `http://localhost:3000/`.
2. **Cách 2 (Live Server Frontend độc lập):** Mở thư mục `frontend/` bằng VS Code $\rightarrow$ nhấp **Go Live** (cổng `5500`) truy cập `http://127.0.0.1:5500/frontend/index.html`.

### Tài khoản trải nghiệm có sẵn:
- **Tài khoản Thành viên:** `user@remarket.vn` / `user123` (Số dư ví: 500.000đ, Điểm Eco: 280).
- **Tài khoản Quản trị viên:** `admin@remarket.vn` / `admin123` (Toàn quyền quản trị 8 tabs).

---

## 4. HƯỚNG DẪN KIỂM THỬ API BẰNG POSTMAN

Bộ Collection được chuẩn hóa theo tiêu chuẩn **Postman Collection v2.1** với **100% URL trực tiếp**, không chứa bất kỳ biến `{{...}}` nào trong trường URL:

1. Import file `docs/postman/ReMarket.postman_collection.json` vào Postman.
2. Gửi request đầu tiên: `GET http://localhost:3000/api/health`.
3. Toàn bộ 69 requests được phân chia theo 11 nhóm chức năng thực tế:
   - `01. Health & System` (1 request)
   - `02. Authentication (Auth)` (8 requests)
   - `03. Categories (Ngành hàng)` (6 requests)
   - `04. Posts & Products (Tin đăng đồ cũ)` (13 requests)
   - `05. Users & Security (Người dùng & Bảo mật)` (9 requests)
   - `06. Wallet & Payments (Ví ReMarket Pay)` (6 requests)
   - `07. Transactions (Giao dịch tài chính)` (7 requests)
   - `08. Eco Rewards (Điểm xanh & Kho quà)` (6 requests)
   - `09. Community Reports (Báo cáo vi phạm)` (8 requests)
   - `10. Conversations & Chat (Hội thoại & Đàm phán)` (3 requests)
   - `11. Favorites (Tin yêu thích)` (2 requests)

Chi tiết danh mục 69 requests và kịch bản test: Xem tại [docs/HUONG_DAN_POSTMAN.md](docs/HUONG_DAN_POSTMAN.md).

---

## 5. THỰC THI KIỂM THỬ TỰ ĐỘNG

Dự án tích hợp 2 bộ kịch bản kiểm thử tự động độc lập chạy trên cơ sở dữ liệu cách ly `ReMarket_test`, bảo vệ nguyên vẹn 100% CSDL chính `ReMarket`:

### 1. Bộ kiểm thử API End-to-End (`npm test`):
```bash
cd backend
npm test
```
*Kết quả:* **28/28 tests PASS (100%)**.

### 2. Bộ kiểm thử toàn bộ 69 requests Postman (`run_postman_test.js`):
```bash
cd backend
node run_postman_test.js
```
*Kết quả:* **69/69 requests PASS (100%)**.

---

## 6. DANH MỤC TÀI LIỆU CHI TIẾT TRONG `docs/`

- [Báo cáo Audit Cấu trúc & Dọn dẹp File thừa](docs/BAO_CAO_AUDIT_CAU_TRUC.md)
- [Bảng Đối chiếu Kiến thức Bài học WEB503 với ReMarket](docs/DOI_CHIEU_WEB503_VA_REMARKET.md)
- [Hướng dẫn Kiểm thử Toàn diện Postman Collection](docs/HUONG_DAN_POSTMAN.md)
- [Hướng dẫn Thiết lập & Chạy Dự án Đa Môi trường](docs/HUONG_DAN_CHAY_DU_AN.md)
- [Hướng dẫn Thao tác Cơ sở Dữ liệu qua MongoDB Compass](docs/HUONG_DAN_MONGODB_COMPASS.md)
- [Báo cáo Nghiệm thu Toàn diện Đề tài ASM](docs/BAO_CAO_KIEM_TRA_ASM.md)
