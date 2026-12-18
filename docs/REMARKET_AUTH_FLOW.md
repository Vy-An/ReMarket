# TÀI LIỆU KIẾN TRÚC XÁC THỰC & PHÂN QUYỀN (AUTH FLOW & SECURITY)
**Dự án:** ReMarket — Nền tảng Tái Sử Dụng & Mua Bán Đồ Cũ P2P  
**Chuẩn công nghệ:** JSON Web Token (JWT RFC 7519) + Google OAuth 2.0 / OpenID Connect  
**Cơ chế phân quyền:** Role-Based Access Control (RBAC: `user` và `admin`)  

---

## 1. TỔNG QUAN KIẾN TRÚC XÁC THỰC TRONG REMARKET

Hệ thống ReMarket áp dụng kiến trúc xác thực tập trung không lưu trạng thái (Stateless Authentication) dựa trên **JSON Web Token (JWT)**, phục vụ đồng thời cho cả Frontend Web, Ứng dụng di động (trong tương lai) và Công cụ kiểm thử tự động (Postman / CI-CD).

```mermaid
sequenceDiagram
    autonumber
    actor User as Người dùng / Trình duyệt
    participant Client as Frontend (ApiClient)
    participant AuthRouter as Backend Router (/api/auth)
    participant AuthCtrl as auth.controller.js
    participant JWTUtil as utils/jwt.js
    participant DB as MongoDB (User Collection)

    Note over User, DB: LUỒNG 1: ĐĂNG NHẬP TRUYỀN THỐNG (CREDENTIALS)
    User->>Client: Nhập email/username & password
    Client->>AuthRouter: POST /api/auth/login { email, password }
    AuthRouter->>AuthCtrl: login()
    AuthCtrl->>DB: findOne({ email/username })
    DB-->>AuthCtrl: User Document (kèm password_hash, role)
    AuthCtrl->>AuthCtrl: So khớp mật khẩu & Kiểm tra is_locked
    AuthCtrl->>JWTUtil: sign({ id, email, role })
    JWTUtil-->>AuthCtrl: JWT Token (Header.Payload.Signature)
    AuthCtrl-->>Client: 200 OK { success: true, token, data: safeUser }
    Client->>Client: Lưu token vào localStorage('auth_token')
    Client->>User: Cập nhật giao diện Đã Đăng Nhập

    Note over User, DB: LUỒNG 2: GỌI API ĐƯỢC BẢO VỆ VỚI BEARER TOKEN
    User->>Client: Thực hiện hành động (Rút tiền, Đổi quà, Đăng tin)
    Client->>AuthRouter: POST /api/wallet/withdraw [Header: Authorization: Bearer <token>]
    AuthRouter->>JWTUtil: verify(token)
    JWTUtil-->>AuthRouter: Decoded Payload { id: 'usr-101', role: 'user' }
    AuthRouter->>AuthCtrl: Thực thi Controller với req.user
    AuthCtrl->>DB: Cập nhật dữ liệu người dùng
    DB-->>AuthCtrl: Kết quả
    AuthCtrl-->>Client: 200 OK / 201 Created { success: true, ... }
```

---

## 2. CHI TIẾT 5 LUỒNG XÁC THỰC NGHIỆP VỤ

### LUỒNG A: ĐĂNG KÝ VÀ ĐĂNG NHẬP TÀI KHOẢN MẬT KHẨU

#### 1. Đăng ký tài khoản (`POST /api/auth/register`)
- **Dữ liệu đầu vào:** `full_name`, `email`, `password`, `phone`, `address`.
- **Quy trình xử lý:**
  1. Kiểm tra tính toàn vẹn (Validation): Email đúng định dạng regex, mật khẩu tối thiểu 6 ký tự.
  2. Kiểm tra Unique: `User.findOne({ email })`. Nếu đã tồn tại $\rightarrow$ Trả về `400 Bad Request`.
  3. Khởi tạo tài khoản:
     - Gán vai trò mặc định: `role = 'user'`. **Tuyệt đối không cho phép client tự gửi `role` khi đăng ký.**
     - Tặng thưởng chào mừng: `eco_points = 50`.
     - Số dư ví ban đầu: `wallet_balance = 0`.
  4. Sinh token JWT và trả về cho Client.

#### 2. Đăng nhập tài khoản (`POST /api/auth/login`)
- **Dữ liệu đầu vào:** `email` (hoặc `username`, số điện thoại) và `password`.
- **Cơ chế linh hoạt:** Hỗ trợ đăng nhập bằng Email đầy đủ (`user@remarket.vn`), Username (`admin_root`) hoặc Số điện thoại.
- **Xử lý tài khoản khóa:** Nếu `user.is_locked === true` $\rightarrow$ Ngay lập tức từ chối với `403 Forbidden` (`"Tài khoản của bạn đã bị khóa do vi phạm Quy chuẩn Cộng đồng"`), không cấp token.
- **Cấp phát JWT:** Chứa payload gồm `id`, `email`, `role`, thời hạn sống 7 ngày.

---

### LUỒNG B: THIẾT KẾ VÀ TÍCH HỢP ĐĂNG NHẬP BẰNG GOOGLE (GOOGLE OAUTH 2.0 / GIS)

Nhằm đáp ứng yêu cầu sẵn sàng mở rộng Google OAuth mà không phá vỡ schema MongoDB hiện hữu, ReMarket áp dụng chuẩn **Google Identity Services (GIS - Sign in with Google)** kết hợp xác thực **ID Token** tại Backend:

```mermaid
sequenceDiagram
    autonumber
    actor User as Người dùng
    participant UI as Frontend (Google One-Tap / GIS Button)
    participant Google as Google OAuth Server
    participant Backend as Backend Express (/api/auth/google)
    participant DB as MongoDB (User Collection)
    participant JWT as utils/jwt.js

    User->>UI: Bấm "Đăng nhập bằng Google"
    UI->>Google: Yêu cầu xác thực tài khoản Google
    Google->>User: Hiển thị hộp thoại chọn tài khoản Google
    User->>Google: Chọn tài khoản & Cấp quyền
    Google-->>UI: Trả về Credential (Google ID Token dạng JWT)
    UI->>Backend: POST /api/auth/google { id_token: credential }
    Backend->>Google: Xác thực ID Token qua Google API endpoint
    Google-->>Backend: Google User Payload { sub, email, name, picture, email_verified }
    Backend->>DB: findOne({ email: googlePayload.email })
    alt Tài khoản đã tồn tại
        DB-->>Backend: User Document
        Backend->>Backend: Cập nhật avatar_url nếu trống, liên kết google_id
    else Tài khoản chưa tồn tại
        Backend->>DB: User.create({ email, full_name, role: 'user', eco_points: 50, avatar_url })
        DB-->>Backend: New User Document
    end
    Backend->>JWT: sign({ id: user.id, email: user.email, role: user.role })
    JWT-->>Backend: ReMarket JWT Token
    Backend-->>UI: 200 OK { success: true, token, data: safeUser }
    UI->>UI: Lưu token và chuyển hướng về trang chủ
```

#### Quy tắc an toàn bắt buộc khi tích hợp Google OAuth:
1. **Không tin tưởng dữ liệu thô từ Frontend:** Frontend KHÔNG ĐƯỢC gửi trực tiếp email, họ tên lấy từ Google lên Backend rồi lưu vào database. Bắt buộc phải gửi `id_token` để Backend tự xác minh chữ ký điện tử với Google Public Keys (`https://oauth2.googleapis.com/tokeninfo?id_token=...` hoặc qua `google-auth-library`).
2. **Nguyên tắc phân quyền Role:** Mọi tài khoản mới đăng nhập qua Google **mặc định luôn luôn mang role `user`**. Không bao giờ tự động nâng cấp lên `admin`.
3. **Liên kết tài khoản an toàn (Account Linking):** Chỉ liên kết với tài khoản có sẵn nếu `email_verified: true` từ Google, tránh nguy cơ tấn công chiếm đoạt tài khoản (Account Takeover).
4. **Mật khẩu cho User Google:** Đặt mật khẩu ngẫu nhiên độ dài 32 ký tự mã hóa qua `crypto.randomBytes(32).toString('hex')` để bảo vệ tài khoản không bị dò mật khẩu thông thường.

---

### LUỒNG C: LẤY THÔNG TIN NGƯỜI DÙNG HIỆN TẠI (`GET /api/auth/me`)

Khi người dùng mở lại trình duyệt hoặc bấm `F5`:
1. Client kiểm tra xem `localStorage` có lưu `auth_token` không.
2. Nếu có, gửi request: `GET /api/auth/me` kèm `Authorization: Bearer <token>`.
3. Backend giải mã token qua `jwt.verify(token)`.
4. Nếu hợp lệ: Truy vấn MongoDB lấy dữ liệu mới nhất (số dư ví, điểm Eco vừa cộng, huy hiệu mới).
5. Nếu không hợp lệ hoặc hết hạn: Trả về `authenticated: false`. Frontend tự động dọn dẹp `localStorage` và chuyển về trạng thái khách vãng lai.

---

### LUỒNG D: REFRESH PHIÊN ĐĂNG NHẬP (SESSION RENEWAL)

Hiện tại token có thời hạn 7 ngày. Khi triển khai Access Token ngắn hạn (15 phút) và Refresh Token dài hạn (30 ngày):
1. **Access Token:** Lưu trong bộ nhớ JavaScript hoặc LocalStorage, hết hạn sau 15 phút.
2. **Refresh Token:** Lưu trữ an toàn trong Cookie với cờ:
   - `HttpOnly = true` (Chống XSS đánh cắp token).
   - `Secure = true` (Chỉ truyền qua giao thức HTTPS).
   - `SameSite = 'Strict'` (Chống tấn công CSRF).
3. **Endpoint làm mới:** `POST /api/auth/refresh`. Khi Access Token hết hạn, Client tự động gọi endpoint này để nhận Access Token mới mà người dùng không bị văng ra ngoài.

---

### LUỒNG E: ĐĂNG XUẤT AN TOÀN (`POST /api/auth/logout`)

Khi người dùng bấm "Đăng xuất":
1. **Frontend:**
   - Xóa `localStorage.removeItem('auth_token')`.
   - Xóa `localStorage.removeItem('remarket_current_user_v2')`.
   - Xóa `sessionStorage`.
2. **Backend:**
   - Xóa bỏ các cookie phiên: `res.clearCookie('remarket_user')`, `res.clearCookie('remarket_role')`.
   - Trả về `200 OK`.
3. **Giao diện:** Chuyển hướng người dùng về `index.html` hoặc `auth.html` an toàn.

---

## 3. PHÂN TÍCH SO SÁNH BẢO MẬT: LOCALSTORAGE VS HTTPONLY COOKIE

| Tiêu chí | Lưu trữ Token trong LocalStorage | Lưu trữ Token trong HttpOnly Cookie |
| :--- | :--- | :--- |
| **Nguy cơ tấn công XSS** | **Dễ bị đánh cắp:** Nếu website dính lỗ hổng Cross-Site Scripting (XSS), hacker có thể dùng mã script đọc lén `localStorage.getItem('token')`. | **Miễn nhiễm với XSS:** Trình duyệt ngăn chặn hoàn toàn JavaScript truy cập vào cookie có cờ `HttpOnly`. |
| **Nguy cơ tấn công CSRF** | **Miễn nhiễm hoàn toàn:** Vì request gửi qua header `Authorization: Bearer`, hacker từ domain khác không thể giả mạo request mang token này được. | **Có nguy cơ nếu cấu hình sai:** Cookie tự động gửi kèm theo request, cần cấu hình cờ `SameSite: 'Lax'` hoặc `'Strict'` và CSRF Token. |
| **Môi trường di động / Postman** | Rất thuận tiện, dễ truyền token qua header trong Postman và mobile apps. | Phải quản lý Cookie Jar phức tạp hơn. |
| **Khuyến nghị kiến trúc ReMarket** | **Mô hình Hybrid tối ưu:**  
- Sử dụng **JWT Bearer Token** trong header cho mọi REST API (tương thích 100% với Postman, Frontend hiện có và ứng dụng di động).  
- Triển khai vệ sinh đầu vào (Sanitize input chống XSS) ở mọi nơi hiển thị nội dung người dùng (`escapeHtml`). |

---

## 4. MA TRẬN PHÂN QUYỀN TRUY CẬP (ROLE-BASED ACCESS CONTROL)

| Nhóm chức năng | Endpoint mẫu | Khách vãng lai (Guest) | Thành viên (Role: User) | Quản trị viên (Role: Admin) |
| :--- | :--- | :---: | :---: | :---: |
| Xem tin đăng, danh mục | `GET /api/posts`, `GET /api/categories` | ✅ Cho phép | ✅ Cho phép | ✅ Cho phép |
| Đăng ký, Đăng nhập | `POST /api/auth/*` | ✅ Cho phép | ❌ Không cần thiết | ❌ Không cần thiết |
| Đăng tin thanh lý, Chat | `POST /api/posts`, `POST /api/conversations` | ⛔ 401 Unauthorized | ✅ Cho phép | ✅ Cho phép |
| Nạp tiền, Rút tiền ví | `POST /api/wallet/deposit`, `withdraw` | ⛔ 401 Unauthorized | ✅ Cho phép | ✅ Cho phép |
| Đổi quà xanh Eco | `POST /api/eco/exchange` | ⛔ 401 Unauthorized | ✅ Cho phép | ✅ Cho phép |
| Duyệt bài, Gỡ bài | `PATCH /api/posts/:id/status` | ⛔ 401 Unauthorized | ⛔ 403 Forbidden | ✅ Cho phép |
| Duyệt lệnh rút tiền | `PATCH /api/transactions/:id/approve` | ⛔ 401 Unauthorized | ⛔ 403 Forbidden | ✅ Cho phép |
| Quản lý thành viên, Khóa user | `GET /api/users`, `PATCH /users/:id/lock` | ⛔ 401 Unauthorized | ⛔ 403 Forbidden | ✅ Cho phép |
| Xét duyệt báo cáo vi phạm | `PATCH /api/reports/:id/*` | ⛔ 401 Unauthorized | ⛔ 403 Forbidden | ✅ Cho phép |

---

## 5. BẢO VỆ PHÂN QUYỀN 2 LỚP (DEFENSE IN DEPTH)

1. **Lớp 1 — Frontend Client Guard:**  
   Hàm `enforceRouteGuard()` trong `main.js` ngăn người dùng không đủ quyền nạp giao diện Admin hoặc trang cá nhân, bảo vệ trải nghiệm người dùng và tránh lộ giao diện quản trị.
2. **Lớp 2 — Backend Middleware Guard (BẮT BUỘC & CỐT LÕI):**  
   Mọi thao tác ghi dữ liệu, duyệt tin, rút tiền, khóa tài khoản đều bắt buộc đi qua middleware `verifyAdminToken`:
   ```javascript
   function verifyAdminToken(req, res, next) {
     verifyToken(req, res, () => {
       if (req.user && req.user.role === 'admin') {
         next();
       } else {
         return res.status(403).json({
           success: false,
           message: '⛔ Truy cập bị từ chối: Thao tác này yêu cầu quyền Quản trị viên (Admin).'
         });
       }
     });
   }
   ```
   Dù người dùng có cố tình sửa mã nguồn JavaScript trong trình duyệt hoặc dùng Postman giả mạo request, Backend vẫn kiểm tra chữ ký số của JWT Token và chặn đứng bằng mã lỗi `HTTP 403 Forbidden`.
