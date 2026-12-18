# BÁO CÁO KHẢO SÁT & AUDIT TOÀN DIỆN KIẾN TRÚC HỆ THỐNG REMARKET
**Dự án:** ReMarket — Nền tảng Tái Sử Dụng & Mua Bán Đồ Cũ P2P  
**Phiên bản khảo sát:** 2.0 (Chuẩn hóa RESTful API, JWT, MongoDB & Frontend)  
**Ngày lập báo cáo:** 26/10/2026  
**Chuyên gia thực hiện:** Senior Backend & System Architect  

---

## 1. TỔNG QUAN HIỆN TRẠNG DỰ ÁN

Dự án **ReMarket** là ứng dụng thương mại điện tử đồ cũ hướng tới phát triển bền vững (Eco-commerce) kết hợp tích điểm giảm phát thải CO₂. Dự án được xây dựng dựa trên ngăn xếp công nghệ:
- **Backend:** Node.js, Express.js (khởi chạy qua cấu trúc Express Application Generator `bin/www`).
- **Database:** MongoDB Community Server (quản trị qua MongoDB Compass), kết nối thông qua ODM **Mongoose v9.10.3** tập trung tại `backend/config/database.js`.
- **Authentication & Security:** JSON Web Token (JWT) theo chuẩn RFC 7519, phân quyền theo vai trò (`user` và `admin`).
- **Frontend:** HTML5, CSS3 và Vanilla JavaScript (JavaScript thuần), giao tiếp 100% với Backend thông qua RESTful API bằng dịch vụ HTTP tập trung `ApiClient` (`fetch()`).

---

## 2. CẤU TRÚC THƯ MỤC THỰC TẾ & CHỨC NĂNG TỪNG FILE

```text
remarket/
├── backend/
│   ├── bin/
│   │   └── www                          # Điểm khởi chạy HTTP Server (port 3000, normalizePort, onError, onListening)
│   ├── config/
│   │   ├── database.js                  # Kết nối MongoDB qua Mongoose, xử lý connection timeout, reconnect, auto-seed
│   │   └── seed.js                      # Dữ liệu mẫu khởi tạo ban đầu (chỉ nạp khi collections rỗng)
│   ├── controllers/
│   │   ├── auth.controller.js           # Xử lý Đăng ký, Đăng nhập (hỗ trợ email/username/phone), Logout, GET /auth/me
│   │   ├── category.controller.js       # CRUD danh mục, bật/tắt hiển thị, định mức giảm CO2
│   │   ├── conversation.controller.js   # Quản lý hội thoại chat, tin nhắn đàm phán giá P2P
│   │   ├── eco.controller.js            # Kho quà tặng xanh, đổi điểm Eco lấy quà, lịch sử đổi quà
│   │   ├── favorite.controller.js       # Đánh dấu / hủy lưu tin đăng yêu thích
│   │   ├── post.controller.js           # CRUD bài đăng đồ cũ, tìm kiếm, lọc theo ngành hàng, duyệt tin
│   │   ├── report.controller.js         # Tiếp nhận tố cáo vi phạm, duyệt / bác bỏ / ẩn tin / khóa tin vi phạm
│   │   ├── user.controller.js           # Quản lý thành viên, cập nhật hồ sơ, đổi mật khẩu, khóa/mở khóa tài khoản
│   │   └── wallet.controller.js         # Nạp tiền ví ReMarket Pay, tạo lệnh rút tiền, duyệt / từ chối rút tiền
│   ├── middleware/
│   │   └── auth.middleware.js          # Xác thực JWT Bearer Token (verifyToken) và kiểm tra quyền Admin (verifyAdminToken)
│   ├── models/
│   │   ├── Category.js                  # Schema danh mục (slug, name, icon, co2_quota, order, status)
│   │   ├── Conversation.js              # Schema hội thoại & danh sách tin nhắn (messages embedded)
│   │   ├── EcoExchange.js               # Schema giao dịch đổi quà xanh lấy voucher
│   │   ├── EcoGift.js                   # Schema quà tặng Eco (title, cost, stock, desc, status)
│   │   ├── Favorite.js                  # Schema danh sách yêu thích theo user_id và post_id
│   │   ├── Post.js                      # Schema tin đăng (tiêu đề, giá, trade_type, seller, vip, status)
│   │   ├── Report.js                    # Schema báo cáo vi phạm (post_id, reason, reporter, status)
│   │   ├── Transaction.js               # Schema giao dịch ví tiền (deposit, withdraw, fee, bank_info)
│   │   └── User.js                      # Schema người dùng (id, username, email, password_hash, role, eco_points, wallet)
│   ├── public/                          # Tài nguyên công khai phục vụ trực tiếp qua Express
│   │   ├── css/style.css                # Toàn bộ CSS giao diện
│   │   ├── images/                      # Hình ảnh sản phẩm, banner, avatars
│   │   └── js/                          # Bộ mã JavaScript Frontend chạy trên server Express
│   │       ├── config/api.js            # Cấu hình API_BASE_URL (http://localhost:3000/api)
│   │       ├── services/api.js          # Unified ApiClient (fetch, JWT injection, URL normalization)
│   │       ├── crud.js                  # Module tách rời xử lý Thêm/Sửa/Xóa/Ẩn/Hiện dữ liệu
│   │       └── main.js                  # Logic điều khiển DOM, route guards, render danh mục, modal, chat
│   ├── routes/
│   │   ├── api.js                       # Định tuyến 50 REST API endpoints tập trung tại tiền tố /api
│   │   └── index.js                     # Điều hướng Web & trang chủ Express generator
│   ├── utils/
│   │   └── jwt.js                       # Tiện ích tạo và xác minh JWT Token (RFC 7519, pure crypto HMAC-SHA256)
│   ├── views/
│   │   ├── error.hbs                    # Template báo lỗi máy chủ SSR
│   │   ├── index.hbs                    # Trang giới thiệu Backend API ReMarket
│   │   └── layout.hbs                   # Shell layout HBS cơ bản
│   ├── app.js                           # Cấu hình Express App, CORS, Body Parsers, Static Mounts, API Router, Error Handlers
│   ├── package.json                     # Danh sách phụ thuộc và scripts khởi chạy (npm start, npm run dev, npm test)
│   ├── run_postman_test.js              # Test runner tự động thực thi 69 request của Postman Collection
│   └── test_api.js                      # Test suite kiểm thử tự động 28 ca E2E trên DB ReMarket_test
│
├── frontend/                            # Thư mục mã nguồn Frontend độc lập (Static / Live Server)
│   ├── css/style.css                    # CSS đồng bộ với backend/public
│   ├── images/                          # Thư mục hình ảnh tài nguyên
│   ├── js/
│   │   ├── config/api.js                # Cấu hình API Base URL
│   │   ├── services/api.js              # Dịch vụ gọi API dùng chung
│   │   ├── crud.js                      # Module CRUD chuyên biệt
│   │   └── main.js                      # Logic giao diện Frontend
│   ├── admin.html                       # Dashboard Tổng quan Quản trị viên
│   ├── admin-categories.html            # Quản lý Ngành hàng & Định mức CO2
│   ├── admin-moderation.html            # Kiểm duyệt tin đăng đồ cũ
│   ├── admin-reports.html               # Xét duyệt Báo cáo Vi phạm
│   ├── admin-rewards.html               # Quản lý Kho quà tặng xanh & Điểm Eco
│   ├── admin-settings.html              # Cài đặt hệ thống & Nhật ký kiểm toán
│   ├── admin-users.html                 # Quản lý Thành viên & Khóa tài khoản
│   ├── admin-withdrawals.html           # Phê duyệt Lệnh rút tiền ví
│   ├── auth.html                        # Màn hình Đăng nhập / Đăng ký
│   ├── eco-rewards.html                 # Màn hình Điểm Xanh, Đổi quà & Huy hiệu
│   ├── favorites.html                   # Danh sách bài đăng yêu thích đã lưu
│   ├── index.html                       # Trang chủ sàn ReMarket
│   ├── market.html                      # Sàn chợ đồ cũ & Trao đổi P2P
│   ├── messages.html                    # Chat & Đàm phán trực tiếp người mua - người bán
│   ├── my-posts.html                    # Quản lý tin đăng cá nhân
│   ├── post-product.html                # Đăng bài thanh lý & chọn gói VIP
│   ├── product-detail.html              # Chi tiết sản phẩm & Lịch sử kiểm định
│   ├── products.html                    # Danh mục bài đăng theo bộ lọc
│   ├── profile.html                     # Hồ sơ thành viên & Quản lý thông tin cá nhân
│   ├── security.html                    # Đổi mật khẩu, 2FA & Lịch sử phiên đăng nhập
│   └── wallet.html                      # Ví điện tử ReMarket Pay & Nạp/Rút tiền
│
└── docs/
    ├── postman/
    │   ├── ReMarket.postman_collection.json   # 11 folders, 69 requests chuẩn v2.1
    │   └── ReMarket.postman_environment.json  # Environment biến baseUrl và dynamic IDs
    ├── BAO_CAO_AUDIT_CAU_TRUC.md              # Báo cáo kỹ thuật chi tiết
    ├── HUONG_DAN_CHAY_DU_AN.md                # Hướng dẫn khởi chạy hệ thống
    ├── HUONG_DAN_MONGODB_COMPASS.md           # Hướng dẫn kiểm tra Compass
    └── HUONG_DAN_POSTMAN.md                   # Hướng dẫn kiểm thử Postman
```

---

## 3. LUỒNG XỬ LÝ YÊU CẦU (REQUEST LIFECYCLE) TỪ FRONTEND ĐẾN MONGODB

Mọi yêu cầu gửi từ Frontend đều tuân thủ mô hình kiến trúc phân tầng một chiều nghiêm ngặt:

```mermaid
flowchart TD
    Client["Frontend Browser (HTML/CSS/JS)"] -->|"ApiClient.request(method, endpoint, data)"| BuildURL["api.js: buildUrl() Chống trùng /api/api"]
    BuildURL -->|"HTTP Request + Authorization: Bearer JWT"| ExpressApp["backend/app.js (CORS + Express BodyParser)"]
    ExpressApp -->|"app.use('/api', apiRouter)"| Router["backend/routes/api.js"]
    Router -->|"Route được bảo vệ?"| AuthMiddleware["backend/middleware/auth.middleware.js"]
    AuthMiddleware -->|"1. verifyToken (Giải mã & Kiểm tra exp)"| AuthCheck{"Token Hợp lệ?"}
    AuthCheck -->|Không| Res401["HTTP 401 Unauthorized (JSON)"]
    AuthCheck -->|Có| RoleCheck{"Cần quyền Admin?"}
    RoleCheck -->|"verifyAdminToken (req.user.role === 'admin')"| AdminCheck{"Là Admin?"}
    AdminCheck -->|Không| Res403["HTTP 403 Forbidden (JSON)"]
    AdminCheck -->|Có| Controller["backend/controllers/*.controller.js"]
    AuthCheck -->|Public / Passed| Controller
    Controller -->|"Nghiệp vụ & Truy vấn ODM"| MongooseModel["backend/models/*.js"]
    MongooseModel -->|"Mongoose Query (Find, Create, Update, Delete)"| MongoDB[("MongoDB Server 127.0.0.1:27017")]
    MongoDB -->|"Bản ghi Document(s)"| MongooseModel
    MongooseModel -->|"Mongoose Documents / Lean Objects"| Controller
    Controller -->|"HTTP 200/201 JSON Payload"| Client
```

### Các bước chi tiết trong vòng đời:
1. **Frontend Dispatch:** `ApiClient` đóng gói dữ liệu, tự động trích xuất JWT Token từ `localStorage` (`access_token` hoặc `token`), đính kèm vào HTTP Header: `Authorization: Bearer <JWT_TOKEN>`.
2. **CORS & Middleware toàn cục:** `backend/app.js` cho phép CORS với credentials và methods quy chuẩn, phân tích body JSON bằng `express.json()`.
3. **Route Matching:** Express chuyển request vào `backend/routes/api.js`.
4. **Middleware bảo vệ (nếu có):**
   - Các route công khai (`/posts`, `/categories`, `/auth/login`, `/auth/register`) đi thẳng vào Controller.
   - Các route cần danh tính (`/auth/me`, `/wallet/*`, `/favorites/*`) được xác thực token.
   - Các route quản trị hệ thống (`/admin/*`, duyệt tin, khóa user, duyệt rút tiền) bắt buộc xác thực token với `role: 'admin'`.
5. **Controller Execution:** Đọc `req.body`, `req.params`, `req.query`, thực thi logic nghiệp vụ.
6. **Mongoose ODM & Database:** Thao tác trên MongoDB Server độc lập tại `127.0.0.1:27017/ReMarket`.
7. **JSON Response:** Trả về format chuẩn `{ success: true, message: "...", data: ... }` với HTTP Status Code ngữ nghĩa.

---

## 4. TỔNG HỢP DANH MỤC API HIỆN HÀNH (11 NHÓM - 50 ENDPOINTS)

| Nhóm | Số lượng | Các Endpoint chính | Controllers phụ trách |
| :--- | :---: | :--- | :--- |
| **1. Health & System** | 1 | `GET /api/health` | Inline handler |
| **2. Authentication** | 4 | `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me` | `auth.controller.js` |
| **3. Products & Posts** | 8 | `GET/POST /api/posts`, `GET/PUT/DELETE /api/posts/:id`, `PATCH /api/posts/:id/status`, Aliases: `GET /api/products`, `GET /api/products/:id` | `post.controller.js` |
| **4. Categories** | 5 | `GET/POST /api/categories`, `PUT /api/categories/:id`, `PATCH /api/categories/:id/status`, `PATCH /api/categories/:id/toggle` | `category.controller.js` |
| **5. Users & Security** | 6 | `GET /api/users`, `GET/PUT /api/users/:id`, `PUT /api/users/:id/password`, `PATCH /api/users/:id/lock`, `PATCH /api/users/:id/toggle-lock` | `user.controller.js` |
| **6. Wallet & Transactions**| 8 | `GET /api/wallet/balance`, `POST /api/wallet/deposit`, `POST /api/wallet/withdraw`, `GET /api/wallet/transactions`, `GET /api/transactions`, `PATCH /api/transactions/:id/approve`, `PATCH /api/transactions/:id/reject`, Aliases: `/wallet/withdraw/:id/*` | `wallet.controller.js` |
| **7. Eco Rewards & Gifts** | 5 | `GET/POST /api/eco/gifts`, `PUT /api/eco/gifts/:id`, `POST /api/eco/exchange`, `GET /api/eco/exchanges` | `eco.controller.js` |
| **8. Community Reports** | 7 | `GET/POST /api/reports`, `PATCH /api/reports/:id/dismiss`, `PATCH /api/reports/:id/hide-post`, `PATCH /api/reports/:id/lock-post`, Aliases: `/hide`, `/lock` | `report.controller.js` |
| **9. Conversations & Chat**| 3 | `GET/POST /api/conversations`, `POST /api/conversations/:id/messages` | `conversation.controller.js`|
| **10. Favorites** | 2 | `GET /api/favorites`, `POST /api/favorites/toggle` | `favorite.controller.js` |
| **11. Test Route** | 1 | `GET /api/test-db` | `index.js` |

*Ghi chú:* Toàn bộ 50 endpoint trên được mở rộng thành **69 ca kiểm thử trong Postman Collection**, bao gồm đầy đủ các kịch bản kiểm thử hợp lệ (Happy Path), lọc theo bộ lọc (Filter), tìm kiếm (Search), các Route Aliases và các ca kiểm thử ngoại lệ (Negative Validation Tests: 400, 401, 404).

---

## 5. CƠ CHẾ XÁC THỰC & LƯU TRỮ PHIÊN HIỆN TẠI

### 5.1. Cơ chế sinh và ký Token phía Backend
- Module: `backend/utils/jwt.js`.
- Thuật toán: **HMAC-SHA256 (HS256)** với khóa bí mật `JWT_SECRET` từ biến môi trường.
- Thời hạn sống: Mặc định 7 ngày (`JWT_EXPIRES_IN = 604800` giây).
- Payload chuẩn RFC 7519:
  ```json
  {
    "id": "usr-101",
    "email": "user@remarket.vn",
    "role": "user",
    "iat": 1729584000,
    "exp": 1730188800
  }
  ```

### 5.2. Cơ chế lưu trữ và phục hồi phiên phía Frontend
1. **Lưu trữ khi Đăng nhập:**  
   Sau khi gọi `POST /api/auth/login` hoặc `POST /api/auth/register`, Frontend nhận về response chứa `token`. Dữ liệu được lưu trữ tại `localStorage`:
   - `localStorage.setItem('auth_token', res.token);`
   - `localStorage.setItem('remarket_current_user_v2', JSON.stringify(res.data));`
2. **Đính kèm tự động trong mọi Request:**  
   Dịch vụ `ApiClient` (`js/services/api.js`) tự động đọc token từ `localStorage` và bổ sung header `Authorization: Bearer <token>`.
3. **Phục hồi phiên khi tải trang (F5 / Mở lại trình duyệt):**  
   Hàm `initBackendApiSync()` trong `main.js` kích hoạt `GET /api/auth/me`. Nếu token còn hiệu lực, Backend trả về dữ liệu người dùng mới nhất từ MongoDB và cập nhật giao diện người dùng tương ứng.
4. **Bảo vệ màn hình (Route Guard):**  
   Hàm `enforceRouteGuard()` trong `main.js` kiểm tra vai trò người dùng trước khi render nội dung:
   - Nếu chưa đăng nhập mà truy cập trang cá nhân (`wallet.html`, `profile.html`, `my-posts.html`...) $\rightarrow$ Chuyển hướng về `auth.html`.
   - Nếu tài khoản thường (`role: 'user'`) truy cập trang Admin (`admin*.html`) $\rightarrow$ Hiển thị cảnh báo từ chối truy cập và chuyển hướng về `index.html`.

---

## 6. CÁC VẤN ĐỀ PHÁT HIỆN QUA AUDIT (VỚI BẰNG CHỨNG MÃ NGUỒN)

### Vấn đề 1: Tách rời hoàn toàn View Engine SSR và Frontend Static HTML
- **Bằng chứng:** Trong working tree Git, 21 file `.hbs` trong `backend/views/` đã được gỡ bỏ; `backend/app.js` đã chuyển sang phục vụ tĩnh thư mục `../frontend` và `backend/routes/index.js` chỉ giữ lại trang thông tin `/`.
- **Đánh giá:** Đây là bước chuyển đổi đúng đắn từ mô hình Server-Side Rendering (SSR) truyền thống sang mô hình Kiến trúc Hiện đại (Decoupled Frontend / Headless REST API).
- **Khuyến nghị:** Giữ nguyên trạng thái này. Tiếp tục sử dụng các file tĩnh trong `frontend/` giao tiếp qua REST API `/api`.

### Vấn đề 2: Google OAuth chưa được cài đặt
- **Bằng chứng:** Kiểm tra `package.json`, `.env`, `backend/routes/api.js` và `frontend/auth.html` không có thư viện `google-auth-library`, `passport-google-oauth20`, không có `GOOGLE_CLIENT_ID` và không có nút Đăng nhập bằng Google trên giao diện.
- **Đánh giá:** Chức năng đăng nhập Google hiện là tính năng cần thiết kế và tích hợp chuẩn hóa, không phải code bị mất.
- **Khuyến nghị:** Thiết kế chi tiết luồng Google Identity Services (GIS) / OAuth 2.0 Authorization Code Flow trong `docs/REMARKET_AUTH_FLOW.md` và cung cấp hướng dẫn cấu hình chi tiết cho người dùng mà không làm xáo trộn schema MongoDB hiện hành.

### Vấn đề 3: Phân tầng Controller & Service
- **Bằng chứng:** Trong `backend/controllers/post.controller.js` và `wallet.controller.js`, các thao tác nghiệp vụ (tính toán số dư, trừ tồn kho quà, kiểm tra hạn mức) và các câu lệnh truy vấn MongoDB (`Post.find()`, `Transaction.create()`) nằm chung trong Controller.
- **Đánh giá:** Đối với quy mô môn học WEB503 và ứng dụng thương mại điện tử vừa, cấu trúc này đang chạy ổn định 100% (đạt 28/28 tests E2E và 69/69 Postman tests).
- **Khuyến nghị:** Giữ nguyên các hàm Controller hiện tại để đảm bảo API Contract không bị phá vỡ. Khi mở rộng nghiệp vụ phức tạp, tách logic tính toán sang `services/` theo từng module độc lập.

### Vấn đề 4: Cơ chế chống lặp đường dẫn `/api/api`
- **Bằng chứng:** `backend/app.js` đã đăng ký fallback `app.use('/api/api', apiRouter)` và `ApiClient.buildUrl` đã được chuẩn hóa để loại bỏ trường hợp duplicate `/api`.
- **Đánh giá:** Vấn đề 404 do lặp prefix đã được giải quyết triệt để ở cả hai đầu (Client & Server).

---

## 7. ĐÁNH GIÁ CHUYỂN ĐỔI SANG SINGLE PAGE APPLICATION (SPA)

Người dùng đặt vấn đề: *Muốn chuyển đổi giữa các màn hình mà không phải tải lại toàn bộ trang.* Dưới đây là bảng đối chiếu kỹ thuật chi tiết giữa hai phương án:

### Bảng so sánh 9 tiêu chí kỹ thuật:

| Tiêu chí | Phương án A: Multi-page HTML (MPA) chuẩn hóa module JS | Phương án B: Single Page Application (SPA) bằng Vanilla JS |
| :--- | :--- | :--- |
| **1. Mức độ thay đổi mã nguồn** | **Thấp (15-20%):** Giữ nguyên 21 file HTML hiện có, chỉ cần tối ưu hóa các module JavaScript dùng chung (`crud.js`, `api.js`, `main.js`). | **Rất cao (75-90%):** Phải viết lại cấu trúc 21 màn hình thành các templates/components JS, tạo bộ router History API/Hash, quản lý mount/unmount DOM. |
| **2. Tương thích API Backend** | **100% Tương thích:** Toàn bộ 50 endpoint REST API và 69 Postman tests không cần thay đổi bất kỳ dòng code nào. | **100% Tương thích:** REST API vẫn giữ nguyên. |
| **3. Trải nghiệm người dùng (UX)** | Có độ trễ nhẹ (chớp màn hình) khi chuyển giữa các trang HTML riêng biệt. | Mượt mà, chuyển đổi tức thì không tải lại trang, cảm giác giống ứng dụng di động/desktop. |
| **4. Điều hướng (URL, Reload, Back/Forward)** | Mặc định hoạt động hoàn hảo theo cơ chế trình duyệt, không lo lỗi 404 khi F5. | Bắt buộc phải xử lý thủ công qua `window.history.pushState` và sự kiện `popstate`, hoặc Hash routing (`#/market`, `#/admin`). |
| **5. Cấu hình Server Fallback** | Không cần cấu hình đặc biệt. Express phục vụ file tĩnh trực tiếp. | Bắt buộc cấu hình fallback server (mọi route không phải `/api` đều trả về `index.html`) để tránh lỗi 404 khi người dùng gõ URL trực tiếp. |
| **6. Đăng nhập & Phân quyền (Auth)** | Đã hoạt động ổn định qua `enforceRouteGuard()`. | Phải quản lý Route Guard trong Client Router trước khi render component tương ứng. |
| **7. Quản lý Bộ nhớ & Rò rỉ sự kiện** | Tự động dọn dẹp khi chuyển trang (Trình duyệt dọn sạch DOM và Event Listeners). | Phải tự tay hủy bỏ các Event Listeners (`removeEventListener`), clear intervals/timeouts khi rời màn hình để tránh Memory Leak. |
| **8. Bảo toàn Dữ liệu & Nghiệp vụ** | An toàn tuyệt đối, không có rủi ro mất mát dữ liệu hoặc làm hỏng các modal phức tạp hiện có. | Rủi ro cao làm gián đoạn các form thanh toán ví, đàm phán chat trực tiếp và các bảng dữ liệu quản trị lớn. |
| **9. Khuyến nghị triển khai** | **Khuyên dùng cho giai đoạn hiện tại (ASM 1 & ASM 2):** Giữ vững tính ổn định, dễ chấm điểm, không rủi ro phá vỡ nghiệp vụ. | **Đề xuất nâng cấp cho giai đoạn tiếp theo:** Thiết kế Router Vanilla JS nhẹ nhàng theo lộ trình từng bước (Phase-by-Phase). |

---

## 8. DANH MỤC THAY ĐỔI: NÊN THỰC HIỆN, NÊN GIỮ NGUYÊN VÀ TUYỆT ĐỐI KHÔNG LÀM

### 8.1. Những việc NÊN GIỮ NGUYÊN
1. **Schema và Collections MongoDB:** Giữ nguyên 100% cấu trúc 9 Model (`User`, `Post`, `Category`, `Transaction`, `EcoGift`, `EcoExchange`, `Report`, `Conversation`, `Favorite`).
2. **API Contract & URL Routes:** Giữ nguyên toàn bộ đường dẫn `/api/*` và định dạng trả về JSON của 50 endpoints để bảo đảm tương thích với bộ Postman Collection 69 tests.
3. **Database hiện tại:** Không xóa, không truncate, không tạo lại database `ReMarket` trên cổng 27017.
4. **Module JWT:** Giữ nguyên tiện ích `backend/utils/jwt.js` (thuần HMAC-SHA256 không phụ thuộc bên ngoài).

### 8.2. Những việc CẦN THỰC HIỆN (Chuẩn hóa từng bước)
1. Cung cấp tài liệu thiết kế tích hợp Google OAuth chuẩn xác theo chuẩn Google Identity Services (GIS).
2. Hoàn thiện bộ 5 tài liệu kiến trúc chuyên sâu trong thư mục `docs/`.
3. Chuẩn hóa cơ chế lưu trữ JWT Token và tự động gắn Bearer Token qua `ApiClient`.
4. Bổ sung bộ lọc lỗi tập trung JSON cho toàn bộ request `/api`.

### 8.3. Những việc TUYỆT ĐỐI KHÔNG NÊN LÀM
1. Không chuyển dự án sang TypeScript, React, Vue, Angular làm sai lệch yêu cầu công nghệ bắt buộc của đồ án (HTML5/CSS3/JavaScript thuần).
2. Không chuyển sang ES Modules (`import/export`) phá vỡ cấu trúc CommonJS của Express Generator hiện tại.
3. Không chạy lệnh `git reset --hard` hoặc xóa thư mục `.git`.
4. Không xóa các file HTML tĩnh trong `frontend/`.
