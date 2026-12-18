# ReMarket — Nền Tảng Trung Gian Tặng, Đổi & Bán Lại Đồ Cũ Còn Mới

> **Định vị sản phẩm:** Cầu nối cộng đồng giúp người dùng trực tiếp **Tặng miễn phí (0đ)**, **Đổi đồ ngang giá trị**, hoặc **Bán lại đồ đã qua sử dụng nhưng còn mới (80–99%)** thông qua việc **gặp mặt trực tiếp tại điểm công cộng**.  
> **Nguyên tắc cốt lõi:** Nền tảng chỉ đóng vai trò trung gian kết nối — **không giữ tiền hộ, không ví thanh toán trung gian, không thu phí giao dịch, không công khai SĐT/địa chỉ nhà riêng**.

---

## 1. Giới thiệu về dự án

Trong thực tế, rất nhiều món đồ điện tử, sách vở, thời trang hay đồ gia dụng mới chỉ dùng vài lần hoặc còn rất mới nhưng chủ cũ không còn nhu cầu sử dụng. **ReMarket** giải quyết bài toán đó bằng một quy trình trao đổi minh bạch giữa người dùng với người dùng:

1. **Đăng tin đồ còn mới (80–99%):** Chọn 1 trong 3 hình thức (**Tặng 0đ**, **Đổi đồ**, hoặc **Bán lại tự thỏa thuận khi gặp**), phân loại độ mới (*Như mới 95–99%*, *Rất mới 85–94%*, *Còn dùng tốt 80–84%*), ghi khu vực chung (Quận/TP) và gợi ý điểm hẹn công cộng.
2. **Tìm kiếm & Kết nối:** Lọc theo danh mục, hình thức trao đổi, độ mới, khu vực; lưu tin yêu thích; xem điểm uy tín & lịch sử đánh giá của đối tác trước khi hẹn.
3. **Đề nghị trao đổi & Nhắn tin trực tiếp:** Gửi yêu cầu xin nhận / đề xuất món đồ muốn đổi kèm / hẹn xem mua; nhắn tin thương lượng trực tiếp trong hệ thống mà không lộ SĐT hay địa chỉ nhà riêng.
4. **Hẹn gặp trực tiếp tại điểm công cộng (Meetup Scheduler):** Đề xuất và chốt địa điểm công cộng + thời gian gặp kèm checklist an toàn (không chuyển cọc trước). Khi chủ đồ chấp nhận đề nghị, tin đăng tự động giữ chỗ (`reserved`) tránh trùng lặp.
5. **Xác nhận 2 chiều & Đánh giá uy tín:** Sau buổi gặp, cả hai bên cùng xác nhận đã giao/nhận để hoàn tất lượt trao đổi, mở khóa đánh giá uy tín (1–5 sao + tag nhanh) và ghi nhận chỉ số tái sử dụng (`CO₂ Saved`). Nếu một bên không đến hẹn có thể báo *No-show* để hệ thống cảnh báo và mở lại tin đăng.

---

## 2. Ngôn ngữ & Công nghệ sử dụng

Dự án tách biệt hoàn toàn **Backend REST API** và **Frontend SPA**:

| Thành phần | Ngôn ngữ / Công nghệ | Ghi chú kiến trúc |
| :--- | :--- | :--- |
| **Backend API** | **Node.js** + **Express `^4.22.3`** (JavaScript / CommonJS) | Pure JSON REST API dưới prefix `/api/*` (`49` endpoints). |
| **Cơ sở dữ liệu** | **MongoDB** + **Mongoose ODM `^9.10.3`** | Lưu trữ người dùng, tin đăng, danh mục, đề nghị trao đổi, lịch hẹn, đánh giá, hội thoại, yêu thích, báo cáo. |
| **Xác thực & Bảo mật** | **JWT (HMAC-SHA256)** + **Node `crypto.scryptSync`** | `utils/jwt.js` + `utils/password.js`, middleware `verifyToken` / `verifyAdminToken`, kiểm tra quyền sở hữu tài nguyên (chống IDOR/mass assignment), ẩn dữ liệu riêng tư khỏi API công khai. |
| **Frontend SPA** | **TypeScript `^5.7.3`** + **Vite `^6.1.0`** | **TypeScript thuần (Strict mode), không dùng React/Vue/Angular**, chỉ **1 file `index.html` duy nhất** với client-side router, kế thừa hệ thống giao diện CSS ReMarket và FontAwesome 6.5.1. |
| **Thư mục `backend/views/`** | **Handlebars (`hbs`)** | Giữ nguyên trạng gốc của Express (`index.hbs`, `layout.hbs`, `error.hbs`), không thêm code hay trang giao diện vào `views/`. |

---

## 3. Cấu trúc thư mục dự án

```text
remarket/
├── backend/                              # BACKEND NODE.JS / EXPRESS — JSON REST API (Cổng 3000)
│   ├── bin/www                           # Entry point khởi chạy HTTP server
│   ├── config/
│   │   ├── database.js                   # Kết nối MongoDB + tự động gọi seed khi DB trống
│   │   └── seed.js                       # Khởi tạo dữ liệu mẫu (Danh mục, User, 14 Tin đồ còn mới, Hội thoại...)
│   ├── controllers/                      # Tiếp nhận request, kiểm quyền, gọi service & trả JSON
│   │   ├── auth.controller.js            # Đăng ký, đăng nhập, đăng xuất, thông tin phiên /me
│   │   ├── post.controller.js            # CRUD & lọc tin đăng (give/trade/sell), ẩn SĐT/địa chỉ nhà
│   │   ├── exchange.controller.js        # Tạo/duyệt/từ chối/hủy đề nghị & xác nhận bàn giao 2 chiều
│   │   ├── meetup.controller.js          # Đề xuất/xác nhận/hủy lịch hẹn gặp & báo cáo No-show
│   │   ├── review.controller.js          # Đánh giá uy tín sau khi trao đổi hoàn tất
│   │   ├── conversation.controller.js    # Chat theo ngữ cảnh món đồ (kiểm tra thành viên tham gia)
│   │   ├── favorite.controller.js        # Lưu / bỏ lưu tin yêu thích
│   │   ├── category.controller.js        # Quản lý danh mục & định mức CO₂
│   │   ├── report.controller.js          # Báo cáo vi phạm & xử lý kiểm duyệt
│   │   └── user.controller.js            # Hồ sơ công khai, cài đặt cá nhân, khóa/mở tài khoản
│   ├── middleware/
│   │   ├── auth.middleware.js            # verifyToken, verifyAdminToken
│   │   └── validate.middleware.js        # Kiểm tra dữ liệu đầu vào bài đăng
│   ├── models/                           # Mongoose Schemas
│   │   ├── User.js                       # Hồ sơ, khu vực, trust_score, completed_exchanges, no_show_count
│   │   ├── Post.js                       # Tin đăng (trade_type, condition_grade, area, meetup_spots...)
│   │   ├── ExchangeRequest.js            # Yêu cầu trao đổi & trạng thái xác nhận 2 chiều
│   │   ├── Meetup.js                     # Lịch hẹn gặp trực tiếp tại điểm công cộng
│   │   ├── Review.js                     # Đánh giá uy tín giữa 2 bên
│   │   ├── Conversation.js               # Hội thoại trao đổi
│   │   ├── Category.js                   # Danh mục ngành hàng
│   │   ├── Favorite.js                   # Tin đã lưu
│   │   └── Report.js                     # Báo cáo vi phạm / No-show
│   ├── services/                         # Nghiệp vụ lõi tách riêng khỏi controller
│   │   ├── exchange.service.js           # State machine giữ chỗ atomically & hoàn tất 2 chiều
│   │   └── trust.service.js              # Tính điểm uy tín, cộng lượt hoàn tất & bộ đếm No-show
│   ├── routes/
│   │   ├── api.js                        # Định tuyến 49 REST endpoints dưới /api/*
│   │   └── index.js                      # Route mặc định Express
│   ├── utils/
│   │   ├── jwt.js                        # Ký & xác minh JWT bằng timingSafeEqual
│   │   ├── password.js                   # Hash/verify scrypt (tương thích ngược bản ghi cũ)
│   │   └── response.js                   # Chuẩn hóa JSON, lọc trường nhạy cảm, chuẩn hóa path ảnh
│   ├── public/                           # Tài nguyên tĩnh (images/, css/)
│   ├── views/                            # Giữ nguyên trạng gốc Express (error.hbs, index.hbs, layout.hbs)
│   ├── .env.example                      # Mẫu cấu hình biến môi trường
│   ├── app.js                            # Cấu hình Express, CORS, Static & Mount /api
│   └── package.json
│
├── frontend-ts/                          # FRONTEND TYPESCRIPT SPA CHÍNH (Vite — Cổng 5173)
│   ├── index.html                        # File HTML duy nhất cho toàn bộ ứng dụng SPA
│   ├── package.json
│   ├── tsconfig.json                     # Strict TypeScript config
│   ├── vite.config.ts                    # Proxy /api và /images về http://localhost:3000 khi dev
│   ├── public/images/                    # Bộ 20 ảnh sản phẩm & avatar tĩnh
│   └── src/
│       ├── main.ts                       # Khởi tạo app, auth session, router & fallback ảnh lỗi
│       ├── app/
│       │   ├── router.ts                 # Client-side router (History API, hỗ trợ params động)
│       │   └── store.ts                  # Quản lý trạng thái đăng nhập toàn cục
│       ├── api/                          # Lớp gọi REST API có kiểu chặt chẽ (client, auth, listing, exchange, meetup, message, review, favorite, report, user, admin)
│       ├── components/                   # Navbar, Footer, ListingCard, DashboardSidebar, SafetyChecklist, Toast
│       ├── pages/                        # Các màn hình SPA: home, explore, market, listing-detail, listing-form, my-listings, favorites, exchanges, messages, profile, auth, admin
│       ├── styles/                       # legacy.css (giao diện gốc ReMarket) + legacy-addons.css
│       ├── types/                        # Định nghĩa kiểu TypeScript (api, user, listing, exchange, message)
│       └── utils/                        # dom.ts (escapeHtml chống XSS, sanitizeUrl), format.ts, guards.ts, favorites.ts
│
├── frontend/                             # Giao diện HTML tĩnh cũ (giữ lại làm bản đối chiếu tham khảo)
├── docs/                                 # Tài liệu API map, kiến trúc & Postman collection
├── .gitignore
└── README.md
```

---

## 4. Hướng dẫn cài đặt & vận hành dự án

### Yêu cầu môi trường
- **Node.js** `>= 18` (khuyến nghị `20+` hoặc `24+`)
- **MongoDB Community Server** đang chạy cục bộ ở cổng `27017` (hoặc chuỗi kết nối MongoDB Atlas)

### Bước 1: Chuẩn bị cấu hình môi trường Backend
Tại thư mục `backend/`, tạo file `.env` từ mẫu [backend/.env.example](backend/.env.example) nếu chưa có:
```powershell
Copy-Item backend/.env.example backend/.env
```
Mở `backend/.env` và bổ sung cấu hình JWT (ví dụ):
```env
PORT=3000
NODE_ENV=development
MONGODB_URI=mongodb://127.0.0.1:27017/ReMarket
FRONTEND_ORIGIN=http://localhost:5173,http://127.0.0.1:5173,http://localhost:3000
JWT_SECRET=thay_bang_chuoi_bi_mat_cua_ban
JWT_EXPIRES_IN=604800
```

### Bước 2: Khởi động MongoDB & Backend Node.js (Cổng `3000`)
Đảm bảo dịch vụ MongoDB đang chạy, sau đó mở **Terminal 1**:
```bash
cd backend
npm install
npm start
```
Khi chạy thành công, terminal sẽ hiển thị kết nối MongoDB thành công và tự động nạp dữ liệu mẫu (nếu DB đang trống) cùng máy chủ lắng nghe tại `http://localhost:3000`.

### Bước 3: Khởi động Frontend TypeScript SPA (Cổng `5173`)
Mở **Terminal 2**:
```bash
cd frontend-ts
npm install
npm run dev
```
Mở trình duyệt truy cập **`http://localhost:5173`** (Vite tự động proxy toàn bộ `/api/*` và `/images/*` về Backend cổng `3000`).

### Kiểm tra kiểu & build production cho Frontend
```bash
cd frontend-ts
npm run build
```
Lệnh trên sẽ chạy `tsc --noEmit && vite build` và xuất bản build sạch vào `frontend-ts/dist/`.

---

## 5. Bản đồ các màn hình & tài khoản trải nghiệm

### Các đường dẫn chính trong SPA (`http://localhost:5173`)
| Đường dẫn | Chức năng |
| :--- | :--- |
| `/` | Trang chủ: Hero banner, 12 danh mục, 12 món đồ còn mới, máy tính sống xanh, cẩm nang gặp mặt an toàn |
| `/explore` | Danh mục sản phẩm: bộ lọc theo ngành hàng, hình thức (`Tặng 0đ` / `Đổi đồ` / `Bán lại`), độ mới (80–99%), khu vực |
| `/market` | Bảng tin cộng đồng 3 cột: xem bài đăng dạng social feed, phóng to ảnh lightbox, yêu thích & nhắn tin nhanh |
| `/listings/:id` | Chi tiết món đồ: gallery ảnh, tình trạng thực tế, điểm hẹn gợi ý, gửi đề nghị trao đổi, nhắn tin, báo cáo vi phạm |
| `/listings/new`, `/listings/:id/edit` | Form đăng/sửa tin kèm khung xem trước thời gian thực |
| `/me/listings`, `/me/favorites` | Quản lý tin cá nhân & danh sách tin đã lưu |
| `/exchanges`, `/exchanges/:id` | Quản lý đề nghị, hẹn lịch gặp điểm công cộng, xác nhận bàn giao 2 chiều, báo No-show & đánh giá uy tín |
| `/messages` | Hộp thư chat trực tiếp theo từng món đồ |
| `/users/:id`, `/me/settings` | Hồ sơ uy tín công khai của thành viên & cài đặt tài khoản / đổi mật khẩu |
| `/admin` | Bảng điều khiển quản trị: Tổng quan, Kiểm duyệt tin, Xử lý báo cáo/No-show, Quản lý thành viên, Danh mục & CO₂ |

### Tài khoản mẫu để test nhanh (đã có trong `seed.js`)
- **Thành viên 1:** `user@remarket.vn` / `user123`
- **Thành viên 2:** `tranminhduc@gmail.com` / `123456`
- **Quản trị viên (Admin):** `admin@remarket.vn` / `admin123`

*(Trên trang `/auth` có sẵn nút **Điền** để nạp nhanh tài khoản mẫu khi kiểm thử.)*

---

## 6. Nhóm API chính ở Backend (`/api/*`)

- **Hệ thống & Xác thực:** `GET /api/health`, `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`
- **Tin đăng & Danh mục:** `GET/POST/PUT/DELETE /api/posts`, `PATCH /api/posts/:id/status`, `GET/POST/PUT/PATCH /api/categories`
- **Trao đổi & Hẹn gặp trực tiếp:** `GET/POST /api/exchanges`, `GET /api/exchanges/:id`, `PATCH /api/exchanges/:id/{accept,reject,cancel,confirm-handover}`, `POST /api/exchanges/:id/meetups`, `PATCH /api/meetups/:id/{confirm,cancel,report-no-show}`
- **Đánh giá uy tín, Chat, Yêu thích & Báo cáo:** `GET /api/users/:id/reviews`, `POST /api/exchanges/:id/reviews`, `GET/POST /api/conversations`, `POST /api/conversations/:id/messages`, `GET /api/favorites`, `POST /api/favorites/toggle`, `GET/POST /api/reports`, `PATCH /api/reports/:id/{dismiss,hide-post,lock-post}`
