# ĐỐI CHIẾU KIẾN THỨC NODE.JS & EXPRESS (WEB503) VỚI DỰ ÁN REMARKET

> **Môn học:** Lập trình Backend với Node.js & Express (WEB503)  
> **Dự án chính:** Sàn Thương Mại Điện Tử Đồ Cũ Tiết Giảm CO₂ — **ReMarket**  
> **Ngày lập tài liệu:** 22/10/2026  
> **Mục tiêu:** Tổng hợp, đối chiếu và hệ thống hóa toàn bộ kiến thức bài học môn WEB503 đã được áp dụng vào kiến trúc thực tế của dự án ReMarket.

---

## 1. TỔNG QUAN HAI DỰ ÁN

| Tiêu chí | Dự án tham khảo trên lớp (WEB503 Mẫu) | Dự án thực tế (ReMarket) |
| :--- | :--- | :--- |
| **Mục đích** | Xây dựng API bán hàng đơn giản (Categories, Products, Users, Bills) minh họa kiến thức nền tảng. | Xây dựng sàn thương mại điện tử đồ cũ, đo lường tín chỉ CO₂, giao dịch ví, đổi quà Eco và kiểm duyệt cộng đồng. |
| **Kiến trúc** | Client - Server tách rời (Backend REST API + Frontend Static). | Client - Server tách rời (Backend REST API cổng 3000 + Frontend cổng 5500 / Live Server). |
| **Công nghệ Backend** | Node.js (v18+) + Express.js (v4.x) + Mongoose (v7/8/9). | Node.js (v24.21.0) + Express.js (v4.22.3) + Mongoose (v9.10.3). |
| **Cơ sở dữ liệu** | MongoDB Local (`mongodb://127.0.0.1:27017/web503_db`). | MongoDB Community Server (`mongodb://127.0.0.1:27017/ReMarket` và test `ReMarket_test`). |
| **Công cụ kiểm thử** | Postman Client (gửi request, kiểm tra status, JSON body). | Postman Collection v2.1 (69 Requests, 100% URL trực tiếp không biến, kịch bản Happy Path & Negative 400/401/404). |

---

## 2. BẢNG ĐỐI CHIẾU 10 KIẾN THỨC TRỌNG TÂM CỦA MÔN HỌC WEB503

Dưới đây là bảng đối chiếu chi tiết 10 kiến thức trọng tâm trong chương trình học WEB503 với các file triển khai thực tế trong ReMarket:

| STT | Kiến thức môn học WEB503 | File minh họa trong WEB503 | File tương ứng trong ReMarket | Phân tích cách ứng dụng thực tế trong ReMarket |
| :---: | :--- | :--- | :--- | :--- |
| **1** | **Khởi tạo Express & Cấu hình Middleware** | `app.js` | [`backend/app.js`](file:///c:/Users/LENOVO/.gemini/antigravity/scratch/remarket/backend/app.js) | Cấu hình đầy đủ: `cors({ origin: true, credentials: true })`, `logger('dev')`, `express.json()`, `express.urlencoded()`, `cookieParser()`, `express.static('public')`. Mount toàn bộ REST API tập trung dưới tiền tố `/api`. |
| **2** | **Kết nối MongoDB bằng Mongoose ODM** | `models/index.js` hoặc kết nối trong `app.js` | [`backend/config/database.js`](file:///c:/Users/LENOVO/.gemini/antigravity/scratch/remarket/backend/config/database.js), [`backend/config/seed.js`](file:///c:/Users/LENOVO/.gemini/antigravity/scratch/remarket/backend/config/seed.js) | Tách file kết nối riêng biệt `config/database.js` có auto-retry, lắng nghe sự kiện Mongoose. File `config/seed.js` tự động khởi tạo dữ liệu mẫu nếu CSDL trống cho 9 Collections. |
| **3** | **Tách Router, Controller và Model (Mô hình MVC)** | `routes/*.js`<br>`controllers/*.js`<br>`models/*.js` | [`backend/routes/api.js`](file:///c:/Users/LENOVO/.gemini/antigravity/scratch/remarket/backend/routes/api.js)<br>[`backend/controllers/*.controller.js`](file:///c:/Users/LENOVO/.gemini/antigravity/scratch/remarket/backend/controllers)<br>[`backend/models/*.js`](file:///c:/Users/LENOVO/.gemini/antigravity/scratch/remarket/backend/models) | Áp dụng triệt để kiến trúc module hóa: Router chỉ định nghĩa URL và map method, Controller thực hiện Business Logic và trả JSON, Model định nghĩa Schema Mongoose. Dự án có 9 Controller và 9 Model chuyên biệt. |
| **4** | **Sử dụng `req.params`, `req.query`, `req.body`** | Các hàm xử lý trong `controllers/` | Toàn bộ 9 Controller trong `backend/controllers/` | - `req.params`: Lấy ID từ URL (vd: `req.params.id`).<br>- `req.query`: Nhận query string lọc ngành hàng (`?category=`), trạng thái (`?status=`), người bán (`?seller_id=`), từ khóa (`?search=`).<br>- `req.body`: Nhận payload JSON từ client cho POST/PUT/PATCH. |
| **5** | **Xây dựng các API RESTful GET, POST, PUT, DELETE, PATCH** | CRUD `categories`, `products`, `users`, `bills` | [`backend/routes/api.js`](file:///c:/Users/LENOVO/.gemini/antigravity/scratch/remarket/backend/routes/api.js) | Triển khai 26+ endpoint chuẩn RESTful: `GET` (đọc dữ liệu), `POST` (tạo mới), `PUT` (cập nhật toàn phần), `PATCH` (cập nhật từng phần/trạng thái duyệt), `DELETE` (gỡ bỏ/tạm ẩn tài nguyên an toàn). |
| **6** | **Validation dữ liệu đầu vào & Trả HTTP Status Code** | Xử lý `res.status()` trong Controller | Toàn bộ 9 Controller trong `backend/controllers/` | Phân bổ chính xác Status Code theo chuẩn REST:<br>- `200 OK`: Truy vấn, cập nhật, đổi trạng thái thành công.<br>- `201 Created`: Tạo mới tin đăng, danh mục, quà tặng, tài khoản.<br>- `400 Bad Request`: Thiếu dữ liệu bắt buộc, sai hạn mức ví, trùng slug.<br>- `401 Unauthorized`: Sai mật khẩu đăng nhập, không có quyền.<br>- `403 Forbidden`: Tài khoản bị khóa vi phạm cộng đồng.<br>- `404 Not Found`: Không tìm thấy ID tài nguyên trong MongoDB.<br>- `500 Internal Server Error`: Bắt lỗi qua khối `try...catch`. |
| **7** | **Gọi API từ Frontend bằng `fetch()` & Async/Await** | `frontend/js/api.js` | [`frontend/js/services/api.js`](file:///c:/Users/LENOVO/.gemini/antigravity/scratch/remarket/frontend/js/services/api.js)<br>[`frontend/js/main.js`](file:///c:/Users/LENOVO/.gemini/antigravity/scratch/remarket/frontend/js/main.js) | Xây dựng class `ApiClient` đóng gói phương thức `fetch()` chuẩn REST (`get`, `post`, `put`, `patch`, `delete`), tự động đính kèm `credentials: 'include'` cho Cookie Session, parse JSON và xử lý lỗi tập trung. |
| **8** | **Upload & Quản lý Hình ảnh** | Lưu ảnh tĩnh qua `public/images/` | `backend/public/images/`<br>`frontend/images/` | Quản lý hơn 20 ảnh mẫu (avatar người dùng, đồ điện tử, laptop, bàn gỗ, xe đạp, quà tặng). Các model lưu đường dẫn ảnh tĩnh phục vụ render giao diện nhanh chóng. |
| **9** | **Kiểm thử API bằng Postman** | Postman gửi request GET/POST cơ bản | [`docs/postman/ReMarket.postman_collection.json`](file:///c:/Users/LENOVO/.gemini/antigravity/scratch/remarket/docs/postman/ReMarket.postman_collection.json) | Chuẩn hóa Collection v2.1 với 69 requests: URL trực tiếp 100%, không chứa biến trong URL, test script tự động kiểm tra status code, cấu trúc JSON và dữ liệu trả về. |
| **10** | **Xác thực phiên & Phân quyền (Auth & Security)** | Session hoặc JWT cơ bản | [`backend/controllers/auth.controller.js`](file:///c:/Users/LENOVO/.gemini/antigravity/scratch/remarket/backend/controllers/auth.controller.js) | Sử dụng Cookie phiên (`remarket_user` và `remarket_role`) kết hợp endpoint `GET /api/auth/me`. Cookie tự động lưu trong Cookie Jar của Postman và trình duyệt, phân quyền rõ ràng giữa `user` và `admin`. |

---

## 3. ĐIỂM KHÁC BIỆT GIỮA BÀI HỌC WEB503 VÀ HỆ THỐNG REMARKET

### 3.1. Độ phức tạp nghiệp vụ
- **WEB503 Mẫu:** Tập trung vào bảng sản phẩm (Products) và danh mục (Categories) tĩnh, luồng mua bán tạo đơn hàng (Bill) đơn giản.
- **ReMarket:** 
  - Mô hình C2C (người dùng trao đổi, bán lại đồ cũ cho người dùng khác).
  - Tích hợp công thức tính toán lượng khí thải carbon tiết giảm ($\text{CO}_2 \text{ Saved}$ theo từng danh mục ngành hàng).
  - Tích hợp hệ thống điểm xanh Eco Points và kho đổi quà tặng xanh (Eco Gifts).
  - Tích hợp ví điện tử ReMarket Pay với luồng Nạp tiền (VietQR) $\rightarrow$ Đẩy tin VIP $\rightarrow$ Rút tiền về ngân hàng có kế toán Admin duyệt.
  - Tích hợp luồng Khiếu nại vi phạm cộng đồng (Reports) và Hộp thư đàm phán trao đổi sản phẩm (Conversations & Messages).

### 3.2. Cách tổ chức URL API
- **WEB503 Mẫu:** Thường mount trực tiếp `/categories`, `/products` tại root hoặc qua nhiều file route nhỏ.
- **ReMarket:** Mount toàn bộ RESTful API tập trung tại tiền tố `/api` (`app.use('/api', apiRouter)`) để phân định rõ ràng giữa REST API Server và View Engine tĩnh. Ngoài ra, cung cấp các đường dẫn tương thích (Route Aliases) như `/api/products` song song với `/api/posts`.

### 3.3. Xử lý ID trong MongoDB
- **WEB503 Mẫu:** Thường chỉ tìm theo `_id` mặc định dạng 24 hex char (`ObjectId`).
- **ReMarket:** Hỗ trợ cơ chế linh hoạt kép:
  ```javascript
  { $or: [{ id: id }, { _id: (id.match(/^[0-9a-fA-F]{24}$/) ? id : null) }] }
  ```
  Nhờ đó, hệ thống vừa chấp nhận mã định danh nghiệp vụ dễ nhớ (`cat-1`, `post-101`, `usr-101`, `tx-103`), vừa tương thích hoàn toàn với MongoDB `_id` sinh tự động.

---

## 4. TỔ CHỨC POSTMAN COLLECTION THEO CHUẨN MỚI

Để việc học tập, thực hành và chấm điểm đạt hiệu quả cao nhất:
1. **Loại bỏ hoàn toàn biến trong URL:** Không dùng `{{baseUrl}}`, `{{categoryId}}`, `{{postId}}`, `{{userId}}` trong trường URL. Toàn bộ 69 requests đều ghi rõ `http://localhost:3000/api/...`.
2. **Sử dụng ID thực tế đã được xác minh:** Các ID trong URL đều là ID có thật trong cơ sở dữ liệu seed của MongoDB:
   - Danh mục: `cat-1` (Đồ điện tử).
   - Tin đăng: `post-101` (iPhone 12 Pro Max), `post-107` (Tai nghe Sony), `post-108` (Vợt Yonex).
   - Người dùng: `usr-101` (Nguyễn Văn A - User), `usr-admin` (Quản trị viên), `usr-102` (Trần Minh Đức).
   - Giao dịch: `tx-103` (Yêu cầu rút tiền pending).
   - Quà tặng: `gift-101` (Túi vải Canvas Eco).
   - Báo cáo: `rep-101` (Báo cáo vi phạm tin post-107).
   - Hội thoại: `conv-101` (Trao đổi giữa usr-102 và usr-101).
3. **Bao phủ kịch bản kiểm thử âm tính (Negative Testing):** Kiểm tra mã lỗi 400 (thiếu tiêu đề, sai hạn mức ví), 401 (sai mật khẩu đăng nhập), 404 (truy vấn bài đăng không tồn tại `post-khong-ton-tai-99999`).

---

## 5. KẾT LUẬN VÀ ĐÁNH GIÁ

Dự án ReMarket đã kế thừa trọn vẹn và chuẩn mực 100% các kiến thức nền tảng của môn học **Node.js & Express (WEB503)**, đồng thời mở rộng và nâng cấp thành một hệ thống thực tế hoàn chỉnh, đáp ứng đầy đủ tiêu chí thẩm mỹ, bảo mật, tính toàn vẹn dữ liệu và khả năng kiểm thử tự động.
