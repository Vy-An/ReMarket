const fs = require('fs');
const path = require('path');

// =========================================================================
// CẤU HÌNH BIẾN MÔI TRƯỜNG PHỤ TRỢ (POSTMAN ENVIRONMENT)
// Lưu ý: Theo yêu cầu chuẩn hóa kiến trúc WEB503, TOÀN BỘ URL REQUEST
// sử dụng ĐƯỜNG DẪN TRỰC TIẾP (ví dụ: http://localhost:3000/api/categories/cat-1).
// Environment chỉ lưu giữ thông tin phụ trợ cho người dùng tham chiếu khi cần.
// =========================================================================
const environment = {
  id: "e4f58c42-2b66-4e5a-a38f-9a11756598c1",
  name: "ReMarket Local Environment",
  values: [
    { key: "baseUrl", value: "http://localhost:3000/api", type: "default", enabled: true },
    { key: "userId", value: "usr-101", type: "default", enabled: true },
    { key: "adminId", value: "usr-admin", type: "default", enabled: true },
    { key: "partnerId", value: "usr-102", type: "default", enabled: true },
    { key: "postId", value: "post-101", type: "default", enabled: true },
    { key: "categoryId", value: "cat-1", type: "default", enabled: true },
    { key: "giftId", value: "gift-101", type: "default", enabled: true },
    { key: "reportId", value: "rep-101", type: "default", enabled: true },
    { key: "transactionId", value: "tx-103", type: "default", enabled: true },
    { key: "conversationId", value: "conv-101", type: "default", enabled: true }
  ],
  _postman_variable_scope: "environment",
  _postman_exported_at: new Date().toISOString(),
  _postman_exported_using: "Postman/11.0.0"
};

// =========================================================================
// HELPER TẠO URL POSTMAN V2.1 CHUẨN HOÀN TOÀN TRỰC TIẾP, KHÔNG CHỨA BIẾN {{...}}
// =========================================================================
function createUrl(pathStr, queryParams = []) {
  // Loại bỏ slash ở đầu nếu có
  const cleanPath = pathStr.startsWith('/') ? pathStr.slice(1) : pathStr;
  const pathParts = ['api', ...cleanPath.split('/').filter(Boolean)];
  
  let raw = `http://localhost:3000/api/${cleanPath}`;
  if (queryParams && queryParams.length > 0) {
    const qs = queryParams.map(q => `${q.key}=${encodeURIComponent(q.value)}`).join('&');
    raw += `?${qs}`;
  }

  const urlObj = {
    raw: raw,
    protocol: "http",
    host: ["localhost"],
    port: "3000",
    path: pathParts
  };

  if (queryParams && queryParams.length > 0) {
    urlObj.query = queryParams.map(q => ({
      key: q.key,
      value: q.value,
      description: q.description || ""
    }));
  }

  return urlObj;
}

// Helper tạo block test script
function createTestScript(tests = []) {
  return [
    {
      listen: "test",
      script: {
        exec: tests,
        type: "text/javascript"
      }
    }
  ];
}

// Các đoạn assertion chuẩn
const testOkJson = [
  "pm.test('Status code is 200 OK', function () {",
  "    pm.response.to.have.status(200);",
  "});",
  "pm.test('Response format is JSON', function () {",
  "    pm.response.to.be.json;",
  "});",
  "pm.test('Success flag is true', function () {",
  "    var res = pm.response.json();",
  "    pm.expect(res.success).to.eql(true);",
  "});"
];

const testCreatedJson = [
  "pm.test('Status code is 201 Created', function () {",
  "    pm.response.to.have.status(201);",
  "});",
  "pm.test('Response format is JSON', function () {",
  "    pm.response.to.be.json;",
  "});",
  "pm.test('Success flag is true and data exists', function () {",
  "    var res = pm.response.json();",
  "    pm.expect(res.success).to.eql(true);",
  "    pm.expect(res.data).to.be.an('object');",
  "});"
];

function testNegative(statusCode, messageRegex) {
  return [
    `pm.test('Status code is ${statusCode}', function () {`,
    `    pm.response.to.have.status(${statusCode});`,
    "});",
    "pm.test('Response format is JSON', function () {",
    "    pm.response.to.be.json;",
    "});",
    "pm.test('Success flag is false', function () {",
    "    var res = pm.response.json();",
    "    pm.expect(res.success).to.eql(false);",
    messageRegex ? `    pm.expect(res.message).to.match(/${messageRegex}/i);` : "",
    "});"
  ].filter(Boolean);
}

// =========================================================================
// ĐỊNH NGHĨA POSTMAN COLLECTION V2.1 VỚI URL TRỰC TIẾP
// =========================================================================
const collection = {
  info: {
    _postman_id: "8c12e34d-7a91-4e2a-9f5b-5b7d6e4a2c11",
    name: "ReMarket REST API Full Collection",
    description: "Bộ sưu tập kiểm thử RESTful API toàn diện cho sàn ReMarket (Node.js/Express + MongoDB Community Server). Toàn bộ 69 requests sử dụng đường dẫn trực tiếp, đầy đủ, không sử dụng biến {{...}} trong URL, chuẩn hóa theo kiến trúc bài học Node.js WEB503.",
    schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  item: [
    // -------------------------------------------------------------
    // 01. Health & System
    // -------------------------------------------------------------
    {
      name: "01. Health & System",
      description: "Kiểm tra tình trạng máy chủ API và kết nối CSDL MongoDB.",
      item: [
        {
          name: "Kiểm tra tình trạng máy chủ (Health Check)",
          request: {
            method: "GET",
            header: [],
            url: createUrl("/health"),
            description: "Trả về trạng thái hoạt động của máy chủ Express và trạng thái kết nối Mongoose tới MongoDB."
          },
          event: createTestScript([
            "pm.test('Status code is 200 OK', function () {",
            "    pm.response.to.have.status(200);",
            "});",
            "pm.test('Service status is ok and database is connected', function () {",
            "    var res = pm.response.json();",
            "    pm.expect(res.status).to.eql('ok');",
            "    pm.expect(res.service).to.eql('ReMarket REST API');",
            "    pm.expect(res.database).to.eql('connected');",
            "});"
          ])
        }
      ]
    },

    // -------------------------------------------------------------
    // 02. Authentication (Auth)
    // -------------------------------------------------------------
    {
      name: "02. Authentication (Auth)",
      description: "Xác thực người dùng: Đăng ký, Đăng nhập (User/Admin), Đăng xuất và Kiểm tra Session qua Cookie.",
      item: [
        {
          name: "Đăng nhập Thành viên mẫu (Demo User)",
          request: {
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                email: "user@remarket.vn",
                password: "user123"
              }, null, 2)
            },
            url: createUrl("/auth/login"),
            description: "Đăng nhập với vai trò Người dùng thông thường (User). Hệ thống cấp cookie xác thực 'remarket_user' và 'remarket_role'."
          },
          event: createTestScript([
            ...testOkJson,
            "pm.test('User credentials and role are valid', function () {",
            "    var res = pm.response.json();",
            "    pm.expect(res.data.email).to.eql('user@remarket.vn');",
            "    pm.expect(res.data.role).to.eql('user');",
            "});"
          ])
        },
        {
          name: "Đăng nhập Quản trị viên (Admin)",
          request: {
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                email: "admin@remarket.vn",
                password: "admin123"
              }, null, 2)
            },
            url: createUrl("/auth/login"),
            description: "Đăng nhập với vai trò Quản trị viên (Admin). Nhận quyền truy cập các chức năng kiểm duyệt, duyệt rút tiền và quản lý người dùng."
          },
          event: createTestScript([
            ...testOkJson,
            "pm.test('Admin role is verified', function () {",
            "    var res = pm.response.json();",
            "    pm.expect(res.data.email).to.eql('admin@remarket.vn');",
            "    pm.expect(res.data.role).to.eql('admin');",
            "});"
          ])
        },
        {
          name: "Đăng nhập thất bại - Sai mật khẩu (Negative Test - 401)",
          request: {
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                email: "user@remarket.vn",
                password: "sai_mat_khau_123"
              }, null, 2)
            },
            url: createUrl("/auth/login"),
            description: "Kiểm thử nhập sai mật khẩu đăng nhập. Hệ thống phải trả về mã lỗi 401 Unauthorized và thông báo lỗi rõ ràng."
          },
          event: createTestScript(testNegative(401, "mật khẩu không chính xác"))
        },
        {
          name: "Đăng nhập thất bại - Thiếu thông tin bắt buộc (Negative Test - 400)",
          request: {
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                email: "user@remarket.vn"
              }, null, 2)
            },
            url: createUrl("/auth/login"),
            description: "Kiểm thử gửi payload thiếu trường mật khẩu. Hệ thống phải trả về mã lỗi 400 Bad Request."
          },
          event: createTestScript(testNegative(400, "Vui lòng nhập"))
        },
        {
          name: "Đăng ký tài khoản thành viên mới (POST /auth/register)",
          request: {
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                full_name: "Hoàng Minh Trí",
                email: "trihoang_{{$timestamp}}@gmail.com",
                password: "matkhauantoan123",
                phone: "0977889900",
                address: "Quận 7, TP. Hồ Chí Minh"
              }, null, 2)
            },
            url: createUrl("/auth/register"),
            description: "Đăng ký thành viên mới (sử dụng biến ngẫu nhiên {{$timestamp}} trong body để luôn duy nhất), tự động khởi tạo số dư ví và cộng thưởng 50 điểm Eco tân thủ."
          },
          event: createTestScript([
            ...testCreatedJson,
            "pm.test('Eco points bonus awarded', function () {",
            "    var res = pm.response.json();",
            "    pm.expect(res.data.eco_points).to.eql(50);",
            "});"
          ])
        },
        {
          name: "Đăng ký thất bại - Trùng Email đã tồn tại (Negative Test - 400)",
          request: {
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                full_name: "Nguyễn Văn Trùng",
                email: "user@remarket.vn",
                password: "password123"
              }, null, 2)
            },
            url: createUrl("/auth/register"),
            description: "Kiểm thử đăng ký với email đã tồn tại trong MongoDB. Hệ thống phải trả về mã lỗi 400 Bad Request."
          },
          event: createTestScript(testNegative(400, "Email này đã được đăng ký"))
        },
        {
          name: "Kiểm tra phiên làm việc hiện tại (GET /auth/me)",
          request: {
            method: "GET",
            header: [],
            url: createUrl("/auth/me"),
            description: "Đọc Cookie phiên 'remarket_user' để lấy thông tin tài khoản đang đăng nhập."
          },
          event: createTestScript([
            ...testOkJson,
            "pm.test('Authenticated user session verified', function () {",
            "    var res = pm.response.json();",
            "    pm.expect(res).to.have.property('authenticated');",
            "});"
          ])
        },
        {
          name: "Đăng xuất tài khoản (POST /auth/logout)",
          request: {
            method: "POST",
            header: [],
            url: createUrl("/auth/logout"),
            description: "Xóa sạch các cookie phiên làm việc (remarket_user, remarket_role) trên máy khách."
          },
          event: createTestScript([
            ...testOkJson,
            "pm.test('Logout message returned', function () {",
            "    var res = pm.response.json();",
            "    pm.expect(res.message).to.match(/thành công/i);",
            "});"
          ])
        }
      ]
    },

    // -------------------------------------------------------------
    // 03. Categories (Ngành hàng)
    // -------------------------------------------------------------
    {
      name: "03. Categories (Ngành hàng)",
      description: "Quản lý danh mục sản phẩm đồ cũ, biểu tượng FontAwesome và định mức tiết giảm CO₂.",
      item: [
        {
          name: "Lấy danh sách tất cả danh mục",
          request: {
            method: "GET",
            header: [],
            url: createUrl("/categories"),
            description: "Truy vấn danh sách toàn bộ ngành hàng trong hệ thống ReMarket."
          },
          event: createTestScript([
            ...testOkJson,
            "pm.test('Categories array is not empty', function () {",
            "    var res = pm.response.json();",
            "    pm.expect(res.data).to.be.an('array');",
            "    pm.expect(res.data.length).to.be.above(0);",
            "});"
          ])
        },
        {
          name: "Lấy danh mục đang hoạt động (Filter status=active)",
          request: {
            method: "GET",
            header: [],
            url: createUrl("/categories", [{ key: "status", value: "active" }]),
            description: "Lọc các danh mục công khai phục vụ người dùng đăng tin và xem trang chủ."
          },
          event: createTestScript([
            ...testOkJson,
            "pm.test('All returned categories have active status', function () {",
            "    var res = pm.response.json();",
            "    res.data.forEach(function(c) {",
            "        pm.expect(c.status).to.eql('active');",
            "    });",
            "});"
          ])
        },
        {
          name: "Thêm danh mục mới (Admin Action)",
          request: {
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                name: "Nhạc cụ & Thiết bị âm thanh",
                slug: "nhac-cu-{{$timestamp}}",
                icon: "fa-guitar",
                co2_quota: 18
              }, null, 2)
            },
            url: createUrl("/categories"),
            description: "Tạo ngành hàng mới với định mức giảm phát thải CO2 tiêu chuẩn."
          },
          event: createTestScript(testCreatedJson)
        },
        {
          name: "Cập nhật danh mục theo ID thực tế (PUT /categories/cat-1)",
          request: {
            method: "PUT",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                name: "Đồ điện tử & Công nghệ số",
                icon: "fa-laptop-code",
                co2_quota: 20
              }, null, 2)
            },
            url: createUrl("/categories/cat-1"),
            description: "Cập nhật tên, icon và quota CO2 của danh mục ngành hàng 'Đồ điện tử' (ID thực tế: cat-1)."
          },
          event: createTestScript(testOkJson)
        },
        {
          name: "Bật/Tắt ẩn hiện danh mục theo ID (PATCH /categories/cat-1/toggle)",
          request: {
            method: "PATCH",
            header: [],
            url: createUrl("/categories/cat-1/toggle"),
            description: "Chuyển đổi trạng thái hiển thị của danh mục cat-1 (active <-> hidden)."
          },
          event: createTestScript([
            ...testOkJson,
            "pm.test('Toggle status returned', function () {",
            "    var res = pm.response.json();",
            "    pm.expect(res.data).to.have.property('status');",
            "});"
          ])
        },
        {
          name: "Alias: Bật/Tắt trạng thái (PATCH /categories/cat-1/status)",
          request: {
            method: "PATCH",
            header: [],
            url: createUrl("/categories/cat-1/status"),
            description: "Endpoint tương thích hỗ trợ giao diện quản trị Admin cho danh mục cat-1."
          },
          event: createTestScript(testOkJson)
        }
      ]
    },

    // -------------------------------------------------------------
    // 04. Posts & Products (Tin đăng đồ cũ)
    // -------------------------------------------------------------
    {
      name: "04. Posts & Products (Tin đăng đồ cũ)",
      description: "Quản lý toàn bộ vòng đời tin đăng: Tìm kiếm, Bộ lọc nâng cao, Xem chi tiết, Đăng tin, Duyệt tin và Gỡ tin.",
      item: [
        {
          name: "Lấy danh sách tin đăng mặc định",
          request: {
            method: "GET",
            header: [],
            url: createUrl("/posts"),
            description: "Lấy danh sách các tin đăng trên sàn giao dịch, sắp xếp ưu tiên bài VIP và thời gian mới nhất."
          },
          event: createTestScript([
            ...testOkJson,
            "pm.test('Posts list returned successfully', function () {",
            "    var res = pm.response.json();",
            "    pm.expect(res.data).to.be.an('array');",
            "});"
          ])
        },
        {
          name: "Lọc tin đăng theo ngành hàng và trạng thái",
          request: {
            method: "GET",
            header: [],
            url: createUrl("/posts", [
              { key: "category", value: "do-dien-tu" },
              { key: "status", value: "active" }
            ]),
            description: "Bộ lọc kết hợp: Lọc các tin thuộc ngành Đồ điện tử và đang ở trạng thái hiển thị công khai (active)."
          },
          event: createTestScript(testOkJson)
        },
        {
          name: "Lọc tin đăng theo người bán (My Posts của usr-101)",
          request: {
            method: "GET",
            header: [],
            url: createUrl("/posts", [{ key: "seller_id", value: "usr-101" }]),
            description: "Phục vụ trang Quản lý tin đăng cá nhân (my-posts.html) của người bán Nguyễn Văn A (ID: usr-101)."
          },
          event: createTestScript(testOkJson)
        },
        {
          name: "Tìm kiếm tin đăng theo từ khóa (Search Keyword)",
          request: {
            method: "GET",
            header: [],
            url: createUrl("/posts", [{ key: "search", value: "iPhone" }]),
            description: "Tìm kiếm đa trường (Tiêu đề, Mô tả, Tên người bán) bằng biểu thức Regex."
          },
          event: createTestScript(testOkJson)
        },
        {
          name: "Lấy chi tiết tin đăng theo ID thực tế (GET /posts/post-101)",
          request: {
            method: "GET",
            header: [],
            url: createUrl("/posts/post-101"),
            description: "Lấy toàn bộ thông tin chi tiết của bài đăng iPhone 12 Pro Max (ID thực tế: post-101) và tự động tăng lượt xem."
          },
          event: createTestScript([
            ...testOkJson,
            "pm.test('Post details match requested postId post-101', function () {",
            "    var res = pm.response.json();",
            "    pm.expect(res.data.id).to.eql('post-101');",
            "});"
          ])
        },
        {
          name: "Chi tiết tin đăng không tồn tại (Negative Test - 404)",
          request: {
            method: "GET",
            header: [],
            url: createUrl("/posts/post-khong-ton-tai-99999"),
            description: "Truy vấn ID bài đăng không tồn tại trong CSDL. Hệ thống phải trả về mã lỗi 404 Not Found."
          },
          event: createTestScript(testNegative(404, "Không tìm thấy tin"))
        },
        {
          name: "Alias: Lấy danh sách sản phẩm (GET /products)",
          request: {
            method: "GET",
            header: [],
            url: createUrl("/products"),
            description: "Đường dẫn tương thích ngược với quy ước RESTful /products."
          },
          event: createTestScript(testOkJson)
        },
        {
          name: "Alias: Lấy chi tiết sản phẩm theo ID (GET /products/post-101)",
          request: {
            method: "GET",
            header: [],
            url: createUrl("/products/post-101"),
            description: "Đường dẫn tương thích ngược lấy chi tiết sản phẩm post-101."
          },
          event: createTestScript(testOkJson)
        },
        {
          name: "Đăng tin thanh lý/trao đổi mới (POST /posts)",
          request: {
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                title: "Tai Nghe Chống Ồn Sony WH-1000XM5 Fullbox",
                category: "do-dien-tu",
                category_name: "Đồ điện tử",
                trade_type: "sell",
                price: 5200000,
                original_price: 8900000,
                condition: "99% Như mới",
                location: "Hà Nội",
                description: "Tai nghe màu bạc, mua tại Sony Center còn bảo hành 6 tháng. Pin trâu, chống ồn đỉnh cao.",
                seller_id: "usr-101",
                seller_name: "Nguyễn Văn A",
                is_vip: true
              }, null, 2)
            },
            url: createUrl("/posts"),
            description: "Tạo bài đăng mới trên sàn, tự động tính toán quota CO2 tiết kiệm và cộng 10 điểm thưởng Eco cho người bán."
          },
          event: createTestScript([
            ...testCreatedJson,
            "pm.test('Post created with active status and CO2 quota', function () {",
            "    var res = pm.response.json();",
            "    pm.expect(res.data.status).to.eql('active');",
            "    pm.expect(res.data.co2_saved).to.be.above(0);",
            "});"
          ])
        },
        {
          name: "Đăng tin thất bại - Thiếu tiêu đề bắt buộc (Negative Test - 400)",
          request: {
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                price: 1000000,
                category: "do-dien-tu"
              }, null, 2)
            },
            url: createUrl("/posts"),
            description: "Kiểm thử validation khi đăng bài thiếu tiêu đề bắt buộc. Hệ thống phải trả về lỗi 400 Bad Request."
          },
          event: createTestScript(testNegative(400, "Tiêu đề tin đăng không được để trống"))
        },
        {
          name: "Cập nhật thông tin tin đăng theo ID thực tế (PUT /posts/post-101)",
          request: {
            method: "PUT",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                price: 11900000,
                description: "Giảm giá mạnh cuối tuần cho anh em sinh viên nhanh tay!"
              }, null, 2)
            },
            url: createUrl("/posts/post-101"),
            description: "Người bán cập nhật lại mức giá bán hoặc mô tả sản phẩm cho tin post-101."
          },
          event: createTestScript(testOkJson)
        },
        {
          name: "Kiểm duyệt / Đổi trạng thái tin (PATCH /posts/post-107/status)",
          request: {
            method: "PATCH",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                status: "active",
                reject_reason: ""
              }, null, 2)
            },
            url: createUrl("/posts/post-107/status"),
            description: "Quản trị viên duyệt tin đăng tai nghe Sony (ID thực tế: post-107 từ pending sang active)."
          },
          event: createTestScript([
            ...testOkJson,
            "pm.test('Post status updated successfully', function () {",
            "    var res = pm.response.json();",
            "    pm.expect(res.data.status).to.eql('active');",
            "});"
          ])
        },
        {
          name: "Gỡ / Tạm ẩn tin đăng theo ID thực tế (DELETE /posts/post-108)",
          request: {
            method: "DELETE",
            header: [],
            url: createUrl("/posts/post-108"),
            description: "Chuyển trạng thái tin đăng vợt cầu lông Yonex (ID: post-108) sang hidden (tạm ẩn khỏi sàn) an toàn."
          },
          event: createTestScript(testOkJson)
        }
      ]
    },

    // -------------------------------------------------------------
    // 05. Users & Security (Người dùng & Bảo mật)
    // -------------------------------------------------------------
    {
      name: "05. Users & Security (Người dùng & Bảo mật)",
      description: "Quản lý thành viên, xem thông tin tài khoản, cập nhật hồ sơ, đổi mật khẩu và khóa tài khoản vi phạm.",
      item: [
        {
          name: "Lấy danh sách tất cả người dùng (Admin)",
          request: {
            method: "GET",
            header: [],
            url: createUrl("/users"),
            description: "Truy vấn danh sách thành viên ReMarket phục vụ quản lý Admin."
          },
          event: createTestScript([
            ...testOkJson,
            "pm.test('Users list is returned', function () {",
            "    var res = pm.response.json();",
            "    pm.expect(res.data).to.be.an('array');",
            "    pm.expect(res.data.length).to.be.above(0);",
            "});"
          ])
        },
        {
          name: "Lọc danh sách người dùng theo vai trò (Role Filter)",
          request: {
            method: "GET",
            header: [],
            url: createUrl("/users", [{ key: "role", value: "user" }]),
            description: "Lọc riêng nhóm tài khoản thành viên (role=user) hoặc quản trị (role=admin)."
          },
          event: createTestScript(testOkJson)
        },
        {
          name: "Tìm kiếm người dùng theo tên hoặc email",
          request: {
            method: "GET",
            header: [],
            url: createUrl("/users", [{ key: "search", value: "Nguyen" }]),
            description: "Tìm kiếm theo từ khóa họ tên, email hoặc số điện thoại."
          },
          event: createTestScript(testOkJson)
        },
        {
          name: "Lấy thông tin người dùng theo ID thực tế (GET /users/usr-101)",
          request: {
            method: "GET",
            header: [],
            url: createUrl("/users/usr-101"),
            description: "Lấy thông tin cá nhân, số dư ví, điểm Eco và huy hiệu thành viên của Nguyễn Văn A (ID: usr-101)."
          },
          event: createTestScript([
            ...testOkJson,
            "pm.test('User details match requested ID usr-101', function () {",
            "    var res = pm.response.json();",
            "    pm.expect(res.data.id).to.eql('usr-101');",
            "});"
          ])
        },
        {
          name: "Cập nhật hồ sơ cá nhân (PUT /users/usr-101)",
          request: {
            method: "PUT",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                full_name: "Nguyễn Văn A (Đã cập nhật)",
                phone: "0912 345 678",
                address: "Phường Bến Nghé, Quận 1, TP. Hồ Chí Minh"
              }, null, 2)
            },
            url: createUrl("/users/usr-101"),
            description: "Cập nhật họ tên, số điện thoại và địa chỉ giao dịch mặc định của người dùng usr-101."
          },
          event: createTestScript(testOkJson)
        },
        {
          name: "Đổi mật khẩu tài khoản (PUT /users/usr-101/password)",
          request: {
            method: "PUT",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                current_password: "user123",
                new_password: "user123"
              }, null, 2)
            },
            url: createUrl("/users/usr-101/password"),
            description: "Xác thực mật khẩu hiện tại trong CSDL và cập nhật mật khẩu mới (tối thiểu 6 ký tự) cho usr-101."
          },
          event: createTestScript(testOkJson)
        },
        {
          name: "Đổi mật khẩu thất bại - Sai mật khẩu hiện tại (Negative Test - 400)",
          request: {
            method: "PUT",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                current_password: "mat_khau_cu_sai_999",
                new_password: "matkhaumoi123"
              }, null, 2)
            },
            url: createUrl("/users/usr-101/password"),
            description: "Kiểm thử nhập sai mật khẩu cũ. Hệ thống phải từ chối đổi mật khẩu và trả về mã lỗi 400."
          },
          event: createTestScript(testNegative(400, "Mật khẩu hiện tại không chính xác"))
        },
        {
          name: "Khóa / Mở khóa tài khoản thành viên (Admin Action trên usr-102)",
          request: {
            method: "PATCH",
            header: [],
            url: createUrl("/users/usr-102/toggle-lock"),
            description: "Chuyển đổi trạng thái khóa tài khoản vi phạm của usr-102 (is_locked: true <-> false). Có cơ chế bảo vệ không cho khóa tài khoản Root Admin."
          },
          event: createTestScript([
            ...testOkJson,
            "pm.test('Account lock toggle verified', function () {",
            "    var res = pm.response.json();",
            "    pm.expect(res).to.have.property('is_locked');",
            "});"
          ])
        },
        {
          name: "Alias: Khóa tài khoản (PATCH /users/usr-102/lock)",
          request: {
            method: "PATCH",
            header: [],
            url: createUrl("/users/usr-102/lock"),
            description: "Đường dẫn tương thích ngược hỗ trợ chức năng khóa người dùng usr-102."
          },
          event: createTestScript(testOkJson)
        }
      ]
    },

    // -------------------------------------------------------------
    // 06. Wallet & Payments (Ví ReMarket Pay)
    // -------------------------------------------------------------
    {
      name: "06. Wallet & Payments (Ví ReMarket Pay)",
      description: "Quản lý dòng tiền số dư ví, nạp tiền đẩy tin VIP, và yêu cầu rút tiền về ngân hàng.",
      item: [
        {
          name: "Tra cứu số dư ví người dùng (usr-101)",
          request: {
            method: "GET",
            header: [],
            url: createUrl("/wallet/balance", [{ key: "user_id", value: "usr-101" }]),
            description: "Truy vấn số dư khả dụng thực tế trong ví của thành viên Nguyễn Văn A (ID: usr-101) từ MongoDB."
          },
          event: createTestScript([
            ...testOkJson,
            "pm.test('Wallet balance is a valid number', function () {",
            "    var res = pm.response.json();",
            "    pm.expect(res.balance).to.be.a('number');",
            "});"
          ])
        },
        {
          name: "Nạp tiền vào ví ReMarket (Happy Path)",
          request: {
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                user_id: "usr-101",
                amount: 100000,
                method: "Chuyển khoản VietQR 24/7"
              }, null, 2)
            },
            url: createUrl("/wallet/deposit"),
            description: "Nạp tiền vào ví (tối thiểu 10.000đ). Số dư được cộng ngay và sinh bản ghi giao dịch mới."
          },
          event: createTestScript([
            ...testOkJson,
            "pm.test('Deposit succeeded and balance updated', function () {",
            "    var res = pm.response.json();",
            "    pm.expect(res.new_balance).to.be.above(0);",
            "    pm.expect(res.transaction).to.be.an('object');",
            "});"
          ])
        },
        {
          name: "Nạp tiền thất bại - Dưới hạn mức 10.000đ (Negative Test - 400)",
          request: {
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                user_id: "usr-101",
                amount: 5000,
                method: "VietQR"
              }, null, 2)
            },
            url: createUrl("/wallet/deposit"),
            description: "Kiểm thử nhập số tiền nạp nhỏ hơn hạn mức tối thiểu 10.000đ. Hệ thống phải báo lỗi 400."
          },
          event: createTestScript(testNegative(400, "tối thiểu là 10.000đ"))
        },
        {
          name: "Tạo lệnh rút tiền về ngân hàng (Happy Path)",
          request: {
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                user_id: "usr-101",
                amount: 50000,
                bank_info: "MBBank - 0912345678 - NGUYEN VAN A"
              }, null, 2)
            },
            url: createUrl("/wallet/withdraw"),
            description: "Tạo lệnh rút tiền về tài khoản ngân hàng (tối thiểu 50.000đ). Số dư tạm trừ và chờ kế toán Admin duyệt."
          },
          event: createTestScript([
            ...testOkJson,
            "pm.test('Withdrawal order created in pending state', function () {",
            "    var res = pm.response.json();",
            "    pm.expect(res.transaction.status).to.eql('pending');",
            "});"
          ])
        },
        {
          name: "Rút tiền thất bại - Dưới hạn mức 50.000đ (Negative Test - 400)",
          request: {
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                user_id: "usr-101",
                amount: 20000,
                bank_info: "MBBank - 0912345678"
              }, null, 2)
            },
            url: createUrl("/wallet/withdraw"),
            description: "Kiểm thử tạo lệnh rút số tiền dưới 50.000đ. Phải trả về mã lỗi 400 Bad Request."
          },
          event: createTestScript(testNegative(400, "tối thiểu là 50.000đ"))
        },
        {
          name: "Rút tiền thất bại - Số dư ví không đủ (Negative Test - 400)",
          request: {
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                user_id: "usr-101",
                amount: 999999999,
                bank_info: "MBBank - 0912345678"
              }, null, 2)
            },
            url: createUrl("/wallet/withdraw"),
            description: "Kiểm thử tạo lệnh rút số tiền vượt quá số dư khả dụng hiện có trong ví. Phải trả về mã lỗi 400."
          },
          event: createTestScript(testNegative(400, "không đủ"))
        }
      ]
    },

    // -------------------------------------------------------------
    // 07. Transactions (Giao dịch tài chính)
    // -------------------------------------------------------------
    {
      name: "07. Transactions (Giao dịch tài chính)",
      description: "Tra cứu lịch sử biến động số dư, đối soát giao dịch và phê duyệt/từ chối giải ngân lệnh rút tiền.",
      item: [
        {
          name: "Lịch sử giao dịch ví của người dùng (usr-101)",
          request: {
            method: "GET",
            header: [],
            url: createUrl("/wallet/transactions", [{ key: "user_id", value: "usr-101" }]),
            description: "Truy vấn toàn bộ các khoản nạp, rút và thanh toán phí bài đăng của người dùng usr-101."
          },
          event: createTestScript([
            ...testOkJson,
            "pm.test('User transactions array returned', function () {",
            "    var res = pm.response.json();",
            "    pm.expect(res.data).to.be.an('array');",
            "});"
          ])
        },
        {
          name: "Danh sách toàn bộ giao dịch hệ thống (Admin)",
          request: {
            method: "GET",
            header: [],
            url: createUrl("/transactions"),
            description: "Truy vấn lịch sử giao dịch toàn sàn phục vụ tab Quản lý tài chính & Duyệt rút tiền Admin."
          },
          event: createTestScript([
            ...testOkJson,
            "pm.test('All transactions returned', function () {",
            "    var res = pm.response.json();",
            "    pm.expect(res.data).to.be.an('array');",
            "});"
          ])
        },
        {
          name: "Lọc giao dịch theo loại và trạng thái (Withdraw Pending)",
          request: {
            method: "GET",
            header: [],
            url: createUrl("/transactions", [
              { key: "type", value: "withdraw" },
              { key: "status", value: "pending" }
            ]),
            description: "Lọc danh sách các yêu cầu rút tiền đang chờ kế toán ReMarket kiểm tra và giải ngân."
          },
          event: createTestScript(testOkJson)
        },
        {
          name: "Phê duyệt lệnh rút tiền theo ID thực tế (PATCH /transactions/tx-103/approve)",
          request: {
            method: "PATCH",
            header: [],
            url: createUrl("/transactions/tx-103/approve"),
            description: "Kế toán phê duyệt giải ngân lệnh rút tiền chờ duyệt (ID thực tế: tx-103), chuyển trạng thái sang 'completed'."
          },
          event: createTestScript([
            ...testOkJson,
            "pm.test('Transaction marked as completed', function () {",
            "    var res = pm.response.json();",
            "    pm.expect(res.data.status).to.eql('completed');",
            "});"
          ])
        },
        {
          name: "Từ chối lệnh rút tiền theo ID thực tế (PATCH /transactions/tx-103/reject)",
          request: {
            method: "PATCH",
            header: [],
            url: createUrl("/transactions/tx-103/reject"),
            description: "Từ chối lệnh rút tx-103 (sai thông tin STK...) và tự động hoàn trả 100% số tiền về ví người dùng."
          },
          event: createTestScript([
            ...testOkJson,
            "pm.test('Transaction marked as rejected and refunded', function () {",
            "    var res = pm.response.json();",
            "    pm.expect(res.data.status).to.eql('rejected');",
            "});"
          ])
        },
        {
          name: "Alias: Duyệt lệnh rút tiền (PATCH /wallet/withdraw/tx-103/approve)",
          request: {
            method: "PATCH",
            header: [],
            url: createUrl("/wallet/withdraw/tx-103/approve"),
            description: "Đường dẫn tương thích duyệt rút tiền qua phân hệ ví cho tx-103."
          },
          event: createTestScript(testOkJson)
        },
        {
          name: "Alias: Từ chối lệnh rút tiền (PATCH /wallet/withdraw/tx-103/reject)",
          request: {
            method: "PATCH",
            header: [],
            url: createUrl("/wallet/withdraw/tx-103/reject"),
            description: "Đường dẫn tương thích từ chối rút tiền qua phân hệ ví cho tx-103."
          },
          event: createTestScript(testOkJson)
        }
      ]
    },

    // -------------------------------------------------------------
    // 08. Eco Rewards (Điểm xanh & Kho quà)
    // -------------------------------------------------------------
    {
      name: "08. Eco Rewards (Điểm xanh & Kho quà)",
      description: "Chương trình đổi quà xanh, tích lũy điểm thưởng khi tái sử dụng đồ cũ và đối soát quà tặng.",
      item: [
        {
          name: "Lấy danh sách kho quà tặng xanh",
          request: {
            method: "GET",
            header: [],
            url: createUrl("/eco/gifts"),
            description: "Lấy danh mục quà tặng xanh (Voucher VIP, Túi vải, Cây xanh, Bình giữ nhiệt) kèm số điểm yêu cầu."
          },
          event: createTestScript([
            ...testOkJson,
            "pm.test('Gifts array is not empty', function () {",
            "    var res = pm.response.json();",
            "    pm.expect(res.data).to.be.an('array');",
            "    pm.expect(res.data.length).to.be.above(0);",
            "});"
          ])
        },
        {
          name: "Thêm quà tặng xanh mới (Admin Action)",
          request: {
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                title: "Bộ Ống Hút Inox 304 Thân Thiện Môi Trường",
                cost: 20,
                stock: 100,
                icon: "fa-leaf",
                desc: "Gồm 3 ống hút inox và cọ rửa vệ sinh tiện lợi mang theo"
              }, null, 2)
            },
            url: createUrl("/eco/gifts"),
            description: "Quản trị viên bổ sung quà tặng mới vào kho đổi thưởng."
          },
          event: createTestScript(testCreatedJson)
        },
        {
          name: "Cập nhật quà tặng xanh theo ID thực tế (PUT /eco/gifts/gift-101)",
          request: {
            method: "PUT",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                cost: 25,
                stock: 80
              }, null, 2)
            },
            url: createUrl("/eco/gifts/gift-101"),
            description: "Điều chỉnh số điểm đổi hoặc số lượng tồn kho của phần quà Túi Vải Canvas Eco (ID thực tế: gift-101)."
          },
          event: createTestScript(testOkJson)
        },
        {
          name: "Đổi điểm Eco lấy quà tặng (Happy Path)",
          request: {
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                user_id: "usr-admin",
                gift_id: "gift-101"
              }, null, 2)
            },
            url: createUrl("/eco/exchange"),
            description: "Sử dụng điểm Eco tích lũy của usr-admin để nhận voucher Túi vải Canvas (gift-101). Điểm được trừ và trừ 1 đơn vị tồn kho trong MongoDB."
          },
          event: createTestScript([
            ...testOkJson,
            "pm.test('Exchange completed with voucher ID', function () {",
            "    var res = pm.response.json();",
            "    pm.expect(res.exchange).to.be.an('object');",
            "    pm.expect(res.exchange.status).to.eql('Hoàn tất');",
            "});"
          ])
        },
        {
          name: "Lịch sử đổi quà toàn hệ thống (Admin)",
          request: {
            method: "GET",
            header: [],
            url: createUrl("/eco/exchanges"),
            description: "Xem toàn bộ danh sách các lượt đổi quà tặng của cộng đồng."
          },
          event: createTestScript(testOkJson)
        },
        {
          name: "Lịch sử đổi quà của người dùng cụ thể (usr-101)",
          request: {
            method: "GET",
            header: [],
            url: createUrl("/eco/exchanges", [{ key: "user_id", value: "usr-101" }]),
            description: "Truy vấn lịch sử các phần quà đã đổi của thành viên usr-101 phục vụ trang eco-rewards.html."
          },
          event: createTestScript(testOkJson)
        }
      ]
    },

    // -------------------------------------------------------------
    // 09. Community Reports (Báo cáo vi phạm)
    // -------------------------------------------------------------
    {
      name: "09. Community Reports (Báo cáo vi phạm)",
      description: "Tiếp nhận tố giác lừa đảo/hàng giả, thẩm định và xử phạt theo Quy chuẩn Cộng đồng.",
      item: [
        {
          name: "Lấy danh sách tin đăng bị báo cáo vi phạm",
          request: {
            method: "GET",
            header: [],
            url: createUrl("/reports"),
            description: "Lấy danh sách các bài đăng bị cộng đồng gắn cờ vi phạm để Admin thẩm định."
          },
          event: createTestScript([
            ...testOkJson,
            "pm.test('Reports array returned', function () {",
            "    var res = pm.response.json();",
            "    pm.expect(res.data).to.be.an('array');",
            "});"
          ])
        },
        {
          name: "Lọc báo cáo vi phạm đang chờ xử lý (Filter status=pending)",
          request: {
            method: "GET",
            header: [],
            url: createUrl("/reports", [{ key: "status", value: "pending" }]),
            description: "Lọc các báo cáo mới gửi chưa được Admin phê duyệt hoặc bác bỏ."
          },
          event: createTestScript(testOkJson)
        },
        {
          name: "Gửi báo cáo tin đăng vi phạm mới (POST /reports)",
          request: {
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                target_id: "post-101",
                target_title: "iPhone 12 Pro Max",
                target_seller: "Nguyễn Văn A",
                reported_by: "Trần Minh Đức",
                violation_type: "rules",
                reason: "Hình ảnh sao chép từ mạng và có dấu hiệu yêu cầu cọc tiền trước",
                severity: "medium"
              }, null, 2)
            },
            url: createUrl("/reports"),
            description: "Người dùng gửi cảnh báo tin đăng vi phạm từ trang chi tiết sản phẩm (product-detail.html)."
          },
          event: createTestScript(testCreatedJson)
        },
        {
          name: "Bác bỏ báo cáo sai sự thật theo ID thực tế (PATCH /reports/rep-101/dismiss)",
          request: {
            method: "PATCH",
            header: [],
            url: createUrl("/reports/rep-101/dismiss"),
            description: "Admin xác minh tin đăng hợp lệ và bác bỏ khiếu nại sai lệch cho báo cáo rep-101."
          },
          event: createTestScript([
            ...testOkJson,
            "pm.test('Report marked as dismissed', function () {",
            "    var res = pm.response.json();",
            "    pm.expect(res.data.status).to.eql('dismissed');",
            "});"
          ])
        },
        {
          name: "Tạm ẩn tin đăng vi phạm theo ID thực tế (PATCH /reports/rep-101/hide-post)",
          request: {
            method: "PATCH",
            header: [],
            url: createUrl("/reports/rep-101/hide-post"),
            description: "Admin tạm ẩn tin đăng vi phạm liên quan đến báo cáo rep-101 khỏi sàn mua bán công khai."
          },
          event: createTestScript([
            ...testOkJson,
            "pm.test('Post hidden state returned', function () {",
            "    var res = pm.response.json();",
            "    pm.expect(res).to.have.property('is_hidden');",
            "});"
          ])
        },
        {
          name: "Alias: Tạm ẩn tin vi phạm (PATCH /reports/rep-101/hide)",
          request: {
            method: "PATCH",
            header: [],
            url: createUrl("/reports/rep-101/hide"),
            description: "Đường dẫn tương thích tạm ẩn tin vi phạm cho rep-101."
          },
          event: createTestScript(testOkJson)
        },
        {
          name: "Khóa bài đăng vi phạm theo ID thực tế (PATCH /reports/rep-101/lock-post)",
          request: {
            method: "PATCH",
            header: [],
            url: createUrl("/reports/rep-101/lock-post"),
            description: "Chuyển bài đăng sang trạng thái rejected vĩnh viễn và đánh dấu báo cáo rep-101 resolved."
          },
          event: createTestScript(testOkJson)
        },
        {
          name: "Alias: Khóa bài đăng vi phạm (PATCH /reports/rep-101/lock)",
          request: {
            method: "PATCH",
            header: [],
            url: createUrl("/reports/rep-101/lock"),
            description: "Đường dẫn tương thích khóa bài đăng vi phạm cho rep-101."
          },
          event: createTestScript(testOkJson)
        }
      ]
    },

    // -------------------------------------------------------------
    // 10. Conversations & Chat (Hội thoại & Đàm phán)
    // -------------------------------------------------------------
    {
      name: "10. Conversations & Chat (Hội thoại & Đàm phán)",
      description: "Hệ thống tin nhắn trực tiếp giữa người mua và người bán, gắn chặt với ngữ cảnh món đồ.",
      item: [
        {
          name: "Lấy danh sách cuộc trò chuyện của người dùng (usr-101)",
          request: {
            method: "GET",
            header: [],
            url: createUrl("/conversations", [{ key: "user_id", value: "usr-101" }]),
            description: "Lấy toàn bộ các luồng đàm phán mà usr-101 đóng vai trò người mua hoặc người bán."
          },
          event: createTestScript([
            ...testOkJson,
            "pm.test('Conversations list returned', function () {",
            "    var res = pm.response.json();",
            "    pm.expect(res.data).to.be.an('array');",
            "});"
          ])
        },
        {
          name: "Tạo hoặc lấy hội thoại trao đổi (POST /conversations)",
          request: {
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                post_id: "post-101",
                buyer_id: "usr-102",
                user1_name: "Trần Minh Đức",
                user2_name: "Nguyễn Văn A"
              }, null, 2)
            },
            url: createUrl("/conversations"),
            description: "Khởi tạo cuộc hội thoại mới gắn với bài đăng post-101 hoặc trả về hội thoại đã có sẵn giữa 2 bên."
          },
          event: createTestScript([
            "pm.test('Status code is 200 or 201', function () {",
            "    pm.expect([200, 201]).to.include(pm.response.code);",
            "});",
            "pm.test('Conversation data returned', function () {",
            "    var res = pm.response.json();",
            "    pm.expect(res.success).to.eql(true);",
            "    pm.expect(res.data).to.be.an('object');",
            "});"
          ])
        },
        {
          name: "Gửi tin nhắn trong hội thoại theo ID thực tế (POST /conversations/conv-101/messages)",
          request: {
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                sender_id: "usr-102",
                sender_name: "Trần Minh Đức",
                content: "Chào bạn, sản phẩm này còn đầy đủ phụ kiện zin theo máy không bạn?"
              }, null, 2)
            },
            url: createUrl("/conversations/conv-101/messages"),
            description: "Đẩy tin nhắn văn bản vào cuộc trò chuyện thời gian thực conv-101."
          },
          event: createTestScript([
            ...testOkJson,
            "pm.test('Message sent and recorded', function () {",
            "    var res = pm.response.json();",
            "    pm.expect(res.message).to.be.an('object');",
            "    pm.expect(res.message.content).to.include('phụ kiện');",
            "});"
          ])
        }
      ]
    },

    // -------------------------------------------------------------
    // 11. Favorites (Tin yêu thích)
    // -------------------------------------------------------------
    {
      name: "11. Favorites (Tin yêu thích)",
      description: "Quản lý danh mục bài đăng đã lưu yêu thích (Bookmark) của người dùng.",
      item: [
        {
          name: "Lấy danh sách tin đã lưu yêu thích (usr-101)",
          request: {
            method: "GET",
            header: [],
            url: createUrl("/favorites", [{ key: "user_id", value: "usr-101" }]),
            description: "Truy vấn danh sách các bài đăng người dùng Nguyễn Văn A (usr-101) đã nhấp thả tim."
          },
          event: createTestScript([
            ...testOkJson,
            "pm.test('Favorites array returned', function () {",
            "    var res = pm.response.json();",
            "    pm.expect(res.data).to.be.an('array');",
            "});"
          ])
        },
        {
          name: "Bật/Tắt yêu thích tin đăng (POST /favorites/toggle)",
          request: {
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                user_id: "usr-101",
                post_id: "post-101"
              }, null, 2)
            },
            url: createUrl("/favorites/toggle"),
            description: "Thao tác Toggle (Lưu tin nếu chưa có / Bỏ lưu nếu đã có) và tự động cập nhật số like bài đăng."
          },
          event: createTestScript([
            ...testOkJson,
            "pm.test('Favorite state toggled', function () {",
            "    var res = pm.response.json();",
            "    pm.expect(res).to.have.property('is_favorited');",
            "});"
          ])
        }
      ]
    }
  ]
};

// =========================================================================
// XUẤT FILE COLLECTION VÀ ENVIRONMENT
// =========================================================================
const outputDir = path.join(__dirname, '..', 'docs', 'postman');
fs.mkdirSync(outputDir, { recursive: true });

const colPath = path.join(outputDir, 'ReMarket.postman_collection.json');
fs.writeFileSync(colPath, JSON.stringify(collection, null, 2), 'utf8');
console.log(`✅ Collection generated: ${colPath}`);

const envPath = path.join(outputDir, 'ReMarket.postman_environment.json');
fs.writeFileSync(envPath, JSON.stringify(environment, null, 2), 'utf8');
console.log(`✅ Environment generated: ${envPath}`);

let totalRequests = 0;
collection.item.forEach(folder => {
  totalRequests += folder.item.length;
});
console.log(`Folders: ${collection.item.length}`);
console.log(`Total Requests: ${totalRequests}`);
