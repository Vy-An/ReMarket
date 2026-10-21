const fs = require('fs');
const path = require('path');

// 1. ENVIRONMENT CONFIGURATION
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
    { key: "conversationId", value: "conv-101", type: "default", enabled: true },
    { key: "token", value: "", type: "default", enabled: true }
  ],
  _postman_variable_scope: "environment",
  _postman_exported_at: new Date().toISOString(),
  _postman_exported_using: "Postman/11.0.0"
};

// Helper to create test script block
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

// Standard test assertions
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

// 2. COLLECTION DEFINITION
const collection = {
  info: {
    _postman_id: "8c12e34d-7a91-4e2a-9f5b-5b7d6e4a2c11",
    name: "ReMarket REST API Full Collection",
    description: "Bộ sưu tập kiểm thử RESTful API toàn diện cho sàn ReMarket (Node.js/Express + MongoDB Community Server). Bao gồm đầy đủ các phân hệ nghiệp vụ, phương thức HTTP (GET, POST, PUT, PATCH, DELETE) cùng các ca kiểm thử tích cực (Happy Paths) và kiểm thử ngoại lệ (Negative/Validation Tests).",
    schema: "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  item: [
    // 01. Health & System
    {
      name: "01. Health & System",
      description: "Kiểm tra tình trạng máy chủ API và kết nối CSDL MongoDB.",
      item: [
        {
          name: "Kiểm tra tình trạng máy chủ (Health Check)",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/health",
              host: ["{{baseUrl}}"],
              path: ["health"]
            },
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

    // 02. Authentication (Auth)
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
            url: {
              raw: "{{baseUrl}}/auth/login",
              host: ["{{baseUrl}}"],
              path: ["auth", "login"]
            },
            description: "Đăng nhập với vai trò Người dùng thông thường (User). Hệ thống cấp cookie xác thực 'remarket_user' và 'remarket_role'."
          },
          event: createTestScript([
            ...testOkJson,
            "pm.test('User credentials and role are valid', function () {",
            "    var res = pm.response.json();",
            "    pm.expect(res.data.email).to.eql('user@remarket.vn');",
            "    pm.expect(res.data.role).to.eql('user');",
            "    if (res.data.id) pm.environment.set('userId', res.data.id);",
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
            url: {
              raw: "{{baseUrl}}/auth/login",
              host: ["{{baseUrl}}"],
              path: ["auth", "login"]
            },
            description: "Đăng nhập với vai trò Quản trị viên (Admin). Nhận quyền truy cập các chức năng kiểm duyệt, duyệt rút tiền và quản lý người dùng."
          },
          event: createTestScript([
            ...testOkJson,
            "pm.test('Admin role is verified', function () {",
            "    var res = pm.response.json();",
            "    pm.expect(res.data.email).to.eql('admin@remarket.vn');",
            "    pm.expect(res.data.role).to.eql('admin');",
            "    if (res.data.id) pm.environment.set('adminId', res.data.id);",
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
            url: {
              raw: "{{baseUrl}}/auth/login",
              host: ["{{baseUrl}}"],
              path: ["auth", "login"]
            },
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
            url: {
              raw: "{{baseUrl}}/auth/login",
              host: ["{{baseUrl}}"],
              path: ["auth", "login"]
            },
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
            url: {
              raw: "{{baseUrl}}/auth/register",
              host: ["{{baseUrl}}"],
              path: ["auth", "register"]
            },
            description: "Đăng ký thành viên mới (sử dụng biến động dynamic {{$timestamp}} để luôn duy nhất), tự động khởi tạo số dư ví và cộng thưởng 50 điểm Eco tân thủ."
          },
          event: createTestScript([
            ...testCreatedJson,
            "pm.test('New user receives initial 50 eco points', function () {",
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
                full_name: "Trùng Lặp Email",
                email: "user@remarket.vn",
                password: "password123"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/auth/register",
              host: ["{{baseUrl}}"],
              path: ["auth", "register"]
            },
            description: "Kiểm tra tính toàn vẹn (Unique Constraint): Đăng ký bằng email đã có trong hệ thống phải trả về mã lỗi 400."
          },
          event: createTestScript(testNegative(400, "Email này đã được đăng ký"))
        },
        {
          name: "Kiểm tra phiên làm việc hiện tại (GET /auth/me)",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/auth/me",
              host: ["{{baseUrl}}"],
              path: ["auth", "me"]
            },
            description: "Đọc cookie phiên làm việc để lấy thông tin thành viên hiện tại mà không cần truyền mã định danh."
          },
          event: createTestScript([
            "pm.test('Status code is 200 OK', function () {",
            "    pm.response.to.have.status(200);",
            "});",
            "pm.test('Response contains authentication state', function () {",
            "    var res = pm.response.json();",
            "    pm.expect(res.success).to.eql(true);",
            "    pm.expect(res).to.have.property('authenticated');",
            "});"
          ])
        },
        {
          name: "Đăng xuất tài khoản (POST /auth/logout)",
          request: {
            method: "POST",
            header: [],
            url: {
              raw: "{{baseUrl}}/auth/logout",
              host: ["{{baseUrl}}"],
              path: ["auth", "logout"]
            },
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

    // 03. Categories (Ngành hàng)
    {
      name: "03. Categories (Ngành hàng)",
      description: "Quản lý danh mục sản phẩm đồ cũ, biểu tượng FontAwesome và định mức tiết giảm CO₂.",
      item: [
        {
          name: "Lấy danh sách tất cả danh mục",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/categories",
              host: ["{{baseUrl}}"],
              path: ["categories"]
            },
            description: "Truy vấn danh sách toàn bộ ngành hàng trong hệ thống ReMarket."
          },
          event: createTestScript([
            ...testOkJson,
            "pm.test('Categories array is not empty', function () {",
            "    var res = pm.response.json();",
            "    pm.expect(res.data).to.be.an('array');",
            "    pm.expect(res.data.length).to.be.above(0);",
            "    if (res.data[0].id) pm.environment.set('categoryId', res.data[0].id);",
            "});"
          ])
        },
        {
          name: "Lấy danh mục đang hoạt động (Filter status=active)",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/categories?status=active",
              host: ["{{baseUrl}}"],
              path: ["categories"],
              query: [{ key: "status", value: "active" }]
            },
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
            url: {
              raw: "{{baseUrl}}/categories",
              host: ["{{baseUrl}}"],
              path: ["categories"]
            },
            description: "Tạo ngành hàng mới với định mức giảm phát thải CO2 tiêu chuẩn."
          },
          event: createTestScript(testCreatedJson)
        },
        {
          name: "Cập nhật danh mục (PUT /categories/:id)",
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
            url: {
              raw: "{{baseUrl}}/categories/{{categoryId}}",
              host: ["{{baseUrl}}"],
              path: ["categories", "{{categoryId}}"]
            },
            description: "Cập nhật tên, icon và quota CO2 của danh mục ngành hàng."
          },
          event: createTestScript(testOkJson)
        },
        {
          name: "Bật/Tắt ẩn hiện danh mục (PATCH /categories/:id/toggle)",
          request: {
            method: "PATCH",
            header: [],
            url: {
              raw: "{{baseUrl}}/categories/{{categoryId}}/toggle",
              host: ["{{baseUrl}}"],
              path: ["categories", "{{categoryId}}", "toggle"]
            },
            description: "Chuyển đổi trạng thái hiển thị của danh mục (active <-> hidden)."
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
          name: "Alias: Bật/Tắt trạng thái (PATCH /categories/:id/status)",
          request: {
            method: "PATCH",
            header: [],
            url: {
              raw: "{{baseUrl}}/categories/{{categoryId}}/status",
              host: ["{{baseUrl}}"],
              path: ["categories", "{{categoryId}}", "status"]
            },
            description: "Endpoint tương thích hỗ trợ giao diện quản trị Admin."
          },
          event: createTestScript(testOkJson)
        }
      ]
    },

    // 04. Posts & Products (Tin đăng đồ cũ)
    {
      name: "04. Posts & Products (Tin đăng đồ cũ)",
      description: "Quản lý toàn bộ vòng đời tin đăng: Tìm kiếm, Bộ lọc nâng cao, Xem chi tiết, Đăng tin, Duyệt tin và Gỡ tin.",
      item: [
        {
          name: "Lấy danh sách tin đăng mặc định",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/posts",
              host: ["{{baseUrl}}"],
              path: ["posts"]
            },
            description: "Lấy danh sách các tin đăng trên sàn giao dịch, sắp xếp ưu tiên bài VIP và thời gian mới nhất."
          },
          event: createTestScript([
            ...testOkJson,
            "pm.test('Posts list returned successfully', function () {",
            "    var res = pm.response.json();",
            "    pm.expect(res.data).to.be.an('array');",
            "    if (res.data.length > 0) pm.environment.set('postId', res.data[0].id);",
            "});"
          ])
        },
        {
          name: "Lọc tin đăng theo ngành hàng và trạng thái",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/posts?category=do-dien-tu&status=active",
              host: ["{{baseUrl}}"],
              path: ["posts"],
              query: [
                { key: "category", value: "do-dien-tu" },
                { key: "status", value: "active" }
              ]
            },
            description: "Bộ lọc kết hợp: Lọc các tin thuộc ngành Đồ điện tử và đang ở trạng thái hiển thị công khai (active)."
          },
          event: createTestScript(testOkJson)
        },
        {
          name: "Lọc tin đăng theo người bán (My Posts)",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/posts?seller_id={{userId}}",
              host: ["{{baseUrl}}"],
              path: ["posts"],
              query: [{ key: "seller_id", value: "{{userId}}" }]
            },
            description: "Phục vụ trang Quản lý tin đăng cá nhân (my-posts.html) của người bán."
          },
          event: createTestScript(testOkJson)
        },
        {
          name: "Tìm kiếm tin đăng theo từ khóa (Search Keyword)",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/posts?search=iPhone",
              host: ["{{baseUrl}}"],
              path: ["posts"],
              query: [{ key: "search", value: "iPhone" }]
            },
            description: "Tìm kiếm đa trường (Tiêu đề, Mô tả, Tên người bán) bằng biểu thức Regex."
          },
          event: createTestScript(testOkJson)
        },
        {
          name: "Lấy chi tiết tin đăng theo ID (GET Details)",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/posts/{{postId}}",
              host: ["{{baseUrl}}"],
              path: ["posts", "{{postId}}"]
            },
            description: "Lấy toàn bộ thông tin chi tiết của bài đăng và tự động tăng số lượt xem (views)."
          },
          event: createTestScript([
            ...testOkJson,
            "pm.test('Post details match requested postId', function () {",
            "    var res = pm.response.json();",
            "    pm.expect(res.data.id).to.eql(pm.environment.get('postId'));",
            "});"
          ])
        },
        {
          name: "Chi tiết tin đăng không tồn tại (Negative Test - 404)",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/posts/post-khong-ton-tai-99999",
              host: ["{{baseUrl}}"],
              path: ["posts", "post-khong-ton-tai-99999"]
            },
            description: "Truy vấn ID bài đăng không tồn tại trong CSDL. Hệ thống phải trả về mã lỗi 404 Not Found."
          },
          event: createTestScript(testNegative(404, "Không tìm thấy tin"))
        },
        {
          name: "Alias: Lấy danh sách sản phẩm (GET /products)",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/products",
              host: ["{{baseUrl}}"],
              path: ["products"]
            },
            description: "Đường dẫn tương thích ngược với quy ước RESTful /products."
          },
          event: createTestScript(testOkJson)
        },
        {
          name: "Alias: Lấy chi tiết sản phẩm (GET /products/:id)",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/products/{{postId}}",
              host: ["{{baseUrl}}"],
              path: ["products", "{{postId}}"]
            },
            description: "Đường dẫn tương thích ngược lấy chi tiết sản phẩm."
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
                seller_id: "{{userId}}",
                seller_name: "Nguyễn Văn A",
                is_vip: true
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/posts",
              host: ["{{baseUrl}}"],
              path: ["posts"]
            },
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
            url: {
              raw: "{{baseUrl}}/posts",
              host: ["{{baseUrl}}"],
              path: ["posts"]
            },
            description: "Kiểm thử validation khi đăng bài thiếu tiêu đề bắt buộc. Hệ thống phải trả về lỗi 400 Bad Request."
          },
          event: createTestScript(testNegative(400, "Tiêu đề tin đăng không được để trống"))
        },
        {
          name: "Cập nhật thông tin tin đăng (PUT /posts/:id)",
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
            url: {
              raw: "{{baseUrl}}/posts/{{postId}}",
              host: ["{{baseUrl}}"],
              path: ["posts", "{{postId}}"]
            },
            description: "Người bán cập nhật lại mức giá bán hoặc mô tả sản phẩm."
          },
          event: createTestScript(testOkJson)
        },
        {
          name: "Kiểm duyệt / Đổi trạng thái tin (PATCH /posts/:id/status)",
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
            url: {
              raw: "{{baseUrl}}/posts/{{postId}}/status",
              host: ["{{baseUrl}}"],
              path: ["posts", "{{postId}}", "status"]
            },
            description: "Quản trị viên duyệt tin (active), từ chối tin (rejected) kèm lý do hoặc tạm ẩn tin."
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
          name: "Gỡ / Tạm ẩn tin đăng (DELETE /posts/:id)",
          request: {
            method: "DELETE",
            header: [],
            url: {
              raw: "{{baseUrl}}/posts/{{postId}}",
              host: ["{{baseUrl}}"],
              path: ["posts", "{{postId}}"]
            },
            description: "Chuyển trạng thái tin đăng sang hidden (tạm ẩn khỏi sàn) an toàn."
          },
          event: createTestScript(testOkJson)
        }
      ]
    },

    // 05. Users & Security (Người dùng & Bảo mật)
    {
      name: "05. Users & Security (Người dùng & Bảo mật)",
      description: "Quản lý thành viên, xem thông tin tài khoản, cập nhật hồ sơ, đổi mật khẩu và khóa tài khoản vi phạm.",
      item: [
        {
          name: "Lấy danh sách tất cả người dùng (Admin)",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/users",
              host: ["{{baseUrl}}"],
              path: ["users"]
            },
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
            url: {
              raw: "{{baseUrl}}/users?role=user",
              host: ["{{baseUrl}}"],
              path: ["users"],
              query: [{ key: "role", value: "user" }]
            },
            description: "Lọc riêng nhóm tài khoản thành viên (role=user) hoặc quản trị (role=admin)."
          },
          event: createTestScript(testOkJson)
        },
        {
          name: "Tìm kiếm người dùng theo tên hoặc email",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/users?search=Nguyen",
              host: ["{{baseUrl}}"],
              path: ["users"],
              query: [{ key: "search", value: "Nguyen" }]
            },
            description: "Tìm kiếm theo từ khóa họ tên, email hoặc số điện thoại."
          },
          event: createTestScript(testOkJson)
        },
        {
          name: "Lấy thông tin người dùng theo ID",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/users/{{userId}}",
              host: ["{{baseUrl}}"],
              path: ["users", "{{userId}}"]
            },
            description: "Lấy thông tin cá nhân, số dư ví, điểm Eco và huy hiệu thành viên."
          },
          event: createTestScript([
            ...testOkJson,
            "pm.test('User details match requested ID', function () {",
            "    var res = pm.response.json();",
            "    pm.expect(res.data.id).to.eql(pm.environment.get('userId'));",
            "});"
          ])
        },
        {
          name: "Cập nhật hồ sơ cá nhân (PUT /users/:id)",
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
            url: {
              raw: "{{baseUrl}}/users/{{userId}}",
              host: ["{{baseUrl}}"],
              path: ["users", "{{userId}}"]
            },
            description: "Cập nhật họ tên, số điện thoại và địa chỉ giao dịch mặc định."
          },
          event: createTestScript(testOkJson)
        },
        {
          name: "Đổi mật khẩu tài khoản (PUT /users/:id/password)",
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
            url: {
              raw: "{{baseUrl}}/users/{{userId}}/password",
              host: ["{{baseUrl}}"],
              path: ["users", "{{userId}}", "password"]
            },
            description: "Xác thực mật khẩu hiện tại trong CSDL và cập nhật mật khẩu mới (tối thiểu 6 ký tự)."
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
            url: {
              raw: "{{baseUrl}}/users/{{userId}}/password",
              host: ["{{baseUrl}}"],
              path: ["users", "{{userId}}", "password"]
            },
            description: "Kiểm thử nhập sai mật khẩu cũ. Hệ thống phải từ chối đổi mật khẩu và trả về mã lỗi 400."
          },
          event: createTestScript(testNegative(400, "Mật khẩu hiện tại không chính xác"))
        },
        {
          name: "Khóa / Mở khóa tài khoản thành viên (Admin Action)",
          request: {
            method: "PATCH",
            header: [],
            url: {
              raw: "{{baseUrl}}/users/{{partnerId}}/toggle-lock",
              host: ["{{baseUrl}}"],
              path: ["users", "{{partnerId}}", "toggle-lock"]
            },
            description: "Chuyển đổi trạng thái khóa tài khoản vi phạm (is_locked: true <-> false). Có cơ chế bảo vệ không cho khóa tài khoản Root Admin."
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
          name: "Alias: Khóa tài khoản (PATCH /users/:id/lock)",
          request: {
            method: "PATCH",
            header: [],
            url: {
              raw: "{{baseUrl}}/users/{{partnerId}}/lock",
              host: ["{{baseUrl}}"],
              path: ["users", "{{partnerId}}", "lock"]
            },
            description: "Đường dẫn tương thích ngược hỗ trợ chức năng khóa người dùng."
          },
          event: createTestScript(testOkJson)
        }
      ]
    },

    // 06. Wallet & Payments (Ví ReMarket Pay)
    {
      name: "06. Wallet & Payments (Ví ReMarket Pay)",
      description: "Quản lý dòng tiền số dư ví, nạp tiền đẩy tin VIP, và yêu cầu rút tiền về ngân hàng.",
      item: [
        {
          name: "Tra cứu số dư ví người dùng",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/wallet/balance?user_id={{userId}}",
              host: ["{{baseUrl}}"],
              path: ["wallet", "balance"],
              query: [{ key: "user_id", value: "{{userId}}" }]
            },
            description: "Truy vấn số dư khả dụng thực tế trong ví của thành viên từ MongoDB."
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
                user_id: "{{userId}}",
                amount: 100000,
                method: "Chuyển khoản VietQR 24/7"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/wallet/deposit",
              host: ["{{baseUrl}}"],
              path: ["wallet", "deposit"]
            },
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
                user_id: "{{userId}}",
                amount: 5000,
                method: "VietQR"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/wallet/deposit",
              host: ["{{baseUrl}}"],
              path: ["wallet", "deposit"]
            },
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
                user_id: "{{userId}}",
                amount: 50000,
                bank_info: "MBBank - 0912345678 - NGUYEN VAN A"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/wallet/withdraw",
              host: ["{{baseUrl}}"],
              path: ["wallet", "withdraw"]
            },
            description: "Tạo lệnh rút tiền về tài khoản ngân hàng (tối thiểu 50.000đ). Số dư tạm trừ và chờ kế toán Admin duyệt."
          },
          event: createTestScript([
            ...testOkJson,
            "pm.test('Withdrawal order created in pending state', function () {",
            "    var res = pm.response.json();",
            "    pm.expect(res.transaction.status).to.eql('pending');",
            "    if (res.transaction.id) pm.environment.set('transactionId', res.transaction.id);",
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
                user_id: "{{userId}}",
                amount: 20000,
                bank_info: "MBBank - 0912345678"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/wallet/withdraw",
              host: ["{{baseUrl}}"],
              path: ["wallet", "withdraw"]
            },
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
                user_id: "{{userId}}",
                amount: 999999999,
                bank_info: "MBBank - 0912345678"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/wallet/withdraw",
              host: ["{{baseUrl}}"],
              path: ["wallet", "withdraw"]
            },
            description: "Kiểm thử tạo lệnh rút số tiền vượt quá số dư khả dụng hiện có trong ví. Phải trả về mã lỗi 400."
          },
          event: createTestScript(testNegative(400, "không đủ"))
        }
      ]
    },

    // 07. Transactions (Giao dịch tài chính)
    {
      name: "07. Transactions (Giao dịch tài chính)",
      description: "Tra cứu lịch sử biến động số dư, đối soát giao dịch và phê duyệt/từ chối giải ngân lệnh rút tiền.",
      item: [
        {
          name: "Lịch sử giao dịch ví của người dùng",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/wallet/transactions?user_id={{userId}}",
              host: ["{{baseUrl}}"],
              path: ["wallet", "transactions"],
              query: [{ key: "user_id", value: "{{userId}}" }]
            },
            description: "Truy vấn toàn bộ các khoản nạp, rút và thanh toán phí bài đăng của một người dùng cụ thể."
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
            url: {
              raw: "{{baseUrl}}/transactions",
              host: ["{{baseUrl}}"],
              path: ["transactions"]
            },
            description: "Truy vấn lịch sử giao dịch toàn sàn phục vụ tab Quản lý tài chính & Duyệt rút tiền Admin."
          },
          event: createTestScript([
            ...testOkJson,
            "pm.test('All transactions returned', function () {",
            "    var res = pm.response.json();",
            "    pm.expect(res.data).to.be.an('array');",
            "    if (res.data.length > 0) pm.environment.set('transactionId', res.data[0].id);",
            "});"
          ])
        },
        {
          name: "Lọc giao dịch theo loại và trạng thái (Withdraw Pending)",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/transactions?type=withdraw&status=pending",
              host: ["{{baseUrl}}"],
              path: ["transactions"],
              query: [
                { key: "type", value: "withdraw" },
                { key: "status", value: "pending" }
              ]
            },
            description: "Lọc danh sách các yêu cầu rút tiền đang chờ kế toán ReMarket kiểm tra và giải ngân."
          },
          event: createTestScript(testOkJson)
        },
        {
          name: "Phê duyệt lệnh rút tiền (PATCH /transactions/:id/approve)",
          request: {
            method: "PATCH",
            header: [],
            url: {
              raw: "{{baseUrl}}/transactions/{{transactionId}}/approve",
              host: ["{{baseUrl}}"],
              path: ["transactions", "{{transactionId}}", "approve"]
            },
            description: "Kế toán phê duyệt giải ngân lệnh rút, chuyển trạng thái giao dịch sang 'completed'."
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
          name: "Từ chối lệnh rút tiền (PATCH /transactions/:id/reject)",
          request: {
            method: "PATCH",
            header: [],
            url: {
              raw: "{{baseUrl}}/transactions/{{transactionId}}/reject",
              host: ["{{baseUrl}}"],
              path: ["transactions", "{{transactionId}}", "reject"]
            },
            description: "Từ chối lệnh rút (sai thông tin STK...) và tự động hoàn trả 100% số tiền về ví người dùng."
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
          name: "Alias: Duyệt lệnh rút tiền (PATCH /wallet/withdraw/:id/approve)",
          request: {
            method: "PATCH",
            header: [],
            url: {
              raw: "{{baseUrl}}/wallet/withdraw/{{transactionId}}/approve",
              host: ["{{baseUrl}}"],
              path: ["wallet", "withdraw", "{{transactionId}}", "approve"]
            },
            description: "Đường dẫn tương thích duyệt rút tiền qua phân hệ ví."
          },
          event: createTestScript(testOkJson)
        },
        {
          name: "Alias: Từ chối lệnh rút tiền (PATCH /wallet/withdraw/:id/reject)",
          request: {
            method: "PATCH",
            header: [],
            url: {
              raw: "{{baseUrl}}/wallet/withdraw/{{transactionId}}/reject",
              host: ["{{baseUrl}}"],
              path: ["wallet", "withdraw", "{{transactionId}}", "reject"]
            },
            description: "Đường dẫn tương thích từ chối rút tiền qua phân hệ ví."
          },
          event: createTestScript(testOkJson)
        }
      ]
    },

    // 08. Eco Rewards (Điểm xanh & Kho quà)
    {
      name: "08. Eco Rewards (Điểm xanh & Kho quà)",
      description: "Chương trình đổi quà xanh, tích lũy điểm thưởng khi tái sử dụng đồ cũ và đối soát quà tặng.",
      item: [
        {
          name: "Lấy danh sách kho quà tặng xanh",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/eco/gifts",
              host: ["{{baseUrl}}"],
              path: ["eco", "gifts"]
            },
            description: "Lấy danh mục quà tặng xanh (Voucher VIP, Túi vải, Cây xanh, Bình giữ nhiệt) kèm số điểm yêu cầu."
          },
          event: createTestScript([
            ...testOkJson,
            "pm.test('Gifts array is not empty', function () {",
            "    var res = pm.response.json();",
            "    pm.expect(res.data).to.be.an('array');",
            "    pm.expect(res.data.length).to.be.above(0);",
            "    if (res.data.length > 0) pm.environment.set('giftId', res.data[0].id);",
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
            url: {
              raw: "{{baseUrl}}/eco/gifts",
              host: ["{{baseUrl}}"],
              path: ["eco", "gifts"]
            },
            description: "Quản trị viên bổ sung quà tặng mới vào kho đổi thưởng."
          },
          event: createTestScript(testCreatedJson)
        },
        {
          name: "Cập nhật quà tặng xanh (PUT /eco/gifts/:id)",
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
            url: {
              raw: "{{baseUrl}}/eco/gifts/{{giftId}}",
              host: ["{{baseUrl}}"],
              path: ["eco", "gifts", "{{giftId}}"]
            },
            description: "Điều chỉnh số điểm đổi hoặc số lượng tồn kho của quà tặng."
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
                user_id: "{{adminId}}",
                gift_id: "{{giftId}}"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/eco/exchange",
              host: ["{{baseUrl}}"],
              path: ["eco", "exchange"]
            },
            description: "Sử dụng điểm Eco tích lũy để nhận voucher/quà tặng xanh. Điểm được trừ và trừ 1 đơn vị tồn kho trong MongoDB."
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
            url: {
              raw: "{{baseUrl}}/eco/exchanges",
              host: ["{{baseUrl}}"],
              path: ["eco", "exchanges"]
            },
            description: "Xem toàn bộ danh sách các lượt đổi quà tặng của cộng đồng."
          },
          event: createTestScript(testOkJson)
        },
        {
          name: "Lịch sử đổi quà của người dùng cụ thể",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/eco/exchanges?user_id={{userId}}",
              host: ["{{baseUrl}}"],
              path: ["eco", "exchanges"],
              query: [{ key: "user_id", value: "{{userId}}" }]
            },
            description: "Truy vấn lịch sử các phần quà đã đổi của thành viên hiện tại phục vụ trang eco-rewards.html."
          },
          event: createTestScript(testOkJson)
        }
      ]
    },

    // 09. Community Reports (Báo cáo vi phạm)
    {
      name: "09. Community Reports (Báo cáo vi phạm)",
      description: "Tiếp nhận tố giác lừa đảo/hàng giả, thẩm định và xử phạt theo Quy chuẩn Cộng đồng.",
      item: [
        {
          name: "Lấy danh sách tin đăng bị báo cáo vi phạm",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/reports",
              host: ["{{baseUrl}}"],
              path: ["reports"]
            },
            description: "Lấy danh sách các bài đăng bị cộng đồng gắn cờ vi phạm để Admin thẩm định."
          },
          event: createTestScript([
            ...testOkJson,
            "pm.test('Reports array returned', function () {",
            "    var res = pm.response.json();",
            "    pm.expect(res.data).to.be.an('array');",
            "    if (res.data.length > 0) pm.environment.set('reportId', res.data[0].id);",
            "});"
          ])
        },
        {
          name: "Lọc báo cáo vi phạm đang chờ xử lý (Filter status=pending)",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/reports?status=pending",
              host: ["{{baseUrl}}"],
              path: ["reports"],
              query: [{ key: "status", value: "pending" }]
            },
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
                target_id: "{{postId}}",
                target_title: "iPhone 12 Pro Max",
                target_seller: "Người bán ReMarket",
                reported_by: "Người Dùng Cảnh Giác",
                violation_type: "rules",
                reason: "Hình ảnh sao chép từ mạng và có dấu hiệu yêu cầu cọc tiền trước",
                severity: "medium"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/reports",
              host: ["{{baseUrl}}"],
              path: ["reports"]
            },
            description: "Người dùng gửi cảnh báo tin đăng vi phạm từ trang chi tiết sản phẩm (product-detail.html)."
          },
          event: createTestScript(testCreatedJson)
        },
        {
          name: "Bác bỏ báo cáo sai sự thật (PATCH /reports/:id/dismiss)",
          request: {
            method: "PATCH",
            header: [],
            url: {
              raw: "{{baseUrl}}/reports/{{reportId}}/dismiss",
              host: ["{{baseUrl}}"],
              path: ["reports", "{{reportId}}", "dismiss"]
            },
            description: "Admin xác minh tin đăng hợp lệ và bác bỏ khiếu nại sai lệch."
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
          name: "Tạm ẩn tin đăng vi phạm (PATCH /reports/:id/hide-post)",
          request: {
            method: "PATCH",
            header: [],
            url: {
              raw: "{{baseUrl}}/reports/{{reportId}}/hide-post",
              host: ["{{baseUrl}}"],
              path: ["reports", "{{reportId}}", "hide-post"]
            },
            description: "Admin tạm ẩn tin đăng vi phạm khỏi sàn mua bán công khai."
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
          name: "Alias: Tạm ẩn tin vi phạm (PATCH /reports/:id/hide)",
          request: {
            method: "PATCH",
            header: [],
            url: {
              raw: "{{baseUrl}}/reports/{{reportId}}/hide",
              host: ["{{baseUrl}}"],
              path: ["reports", "{{reportId}}", "hide"]
            },
            description: "Đường dẫn tương thích tạm ẩn tin vi phạm."
          },
          event: createTestScript(testOkJson)
        },
        {
          name: "Khóa bài đăng vi phạm (PATCH /reports/:id/lock-post)",
          request: {
            method: "PATCH",
            header: [],
            url: {
              raw: "{{baseUrl}}/reports/{{reportId}}/lock-post",
              host: ["{{baseUrl}}"],
              path: ["reports", "{{reportId}}", "lock-post"]
            },
            description: "Chuyển bài đăng sang trạng thái rejected vĩnh viễn và đánh dấu báo cáo resolved."
          },
          event: createTestScript(testOkJson)
        },
        {
          name: "Alias: Khóa bài đăng vi phạm (PATCH /reports/:id/lock)",
          request: {
            method: "PATCH",
            header: [],
            url: {
              raw: "{{baseUrl}}/reports/{{reportId}}/lock",
              host: ["{{baseUrl}}"],
              path: ["reports", "{{reportId}}", "lock"]
            },
            description: "Đường dẫn tương thích khóa bài đăng vi phạm."
          },
          event: createTestScript(testOkJson)
        }
      ]
    },

    // 10. Conversations & Chat (Hội thoại & Đàm phán)
    {
      name: "10. Conversations & Chat (Hội thoại & Đàm phán)",
      description: "Hệ thống tin nhắn trực tiếp giữa người mua và người bán, gắn chặt với ngữ cảnh món đồ.",
      item: [
        {
          name: "Lấy danh sách cuộc trò chuyện của người dùng",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/conversations?user_id={{userId}}",
              host: ["{{baseUrl}}"],
              path: ["conversations"],
              query: [{ key: "user_id", value: "{{userId}}" }]
            },
            description: "Lấy toàn bộ các luồng đàm phán mà người dùng đóng vai trò người mua hoặc người bán."
          },
          event: createTestScript([
            ...testOkJson,
            "pm.test('Conversations list returned', function () {",
            "    var res = pm.response.json();",
            "    pm.expect(res.data).to.be.an('array');",
            "    if (res.data.length > 0) pm.environment.set('conversationId', res.data[0].id);",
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
                post_id: "{{postId}}",
                buyer_id: "{{userId}}",
                user1_name: "Nguyễn Văn A",
                user2_name: "Trần Minh Đức"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/conversations",
              host: ["{{baseUrl}}"],
              path: ["conversations"]
            },
            description: "Khởi tạo cuộc hội thoại mới gắn với bài đăng hoặc trả về hội thoại đã có sẵn giữa 2 bên."
          },
          event: createTestScript([
            "pm.test('Status code is 200 or 201', function () {",
            "    pm.expect([200, 201]).to.include(pm.response.code);",
            "});",
            "pm.test('Conversation data returned', function () {",
            "    var res = pm.response.json();",
            "    pm.expect(res.success).to.eql(true);",
            "    pm.expect(res.data).to.be.an('object');",
            "    if (res.data.id) pm.environment.set('conversationId', res.data.id);",
            "});"
          ])
        },
        {
          name: "Gửi tin nhắn trong hội thoại (POST /conversations/:id/messages)",
          request: {
            method: "POST",
            header: [{ key: "Content-Type", value: "application/json" }],
            body: {
              mode: "raw",
              raw: JSON.stringify({
                sender_id: "{{userId}}",
                sender_name: "Nguyễn Văn A",
                content: "Chào bạn, sản phẩm này còn đẩy đủ phụ kiện không bạn?"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/conversations/{{conversationId}}/messages",
              host: ["{{baseUrl}}"],
              path: ["conversations", "{{conversationId}}", "messages"]
            },
            description: "Đẩy tin nhắn văn bản vào cuộc trò chuyện thời gian thực."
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

    // 11. Favorites (Tin yêu thích)
    {
      name: "11. Favorites (Tin yêu thích)",
      description: "Quản lý danh mục bài đăng đã lưu yêu thích (Bookmark) của người dùng.",
      item: [
        {
          name: "Lấy danh sách tin đã lưu yêu thích",
          request: {
            method: "GET",
            header: [],
            url: {
              raw: "{{baseUrl}}/favorites?user_id={{userId}}",
              host: ["{{baseUrl}}"],
              path: ["favorites"],
              query: [{ key: "user_id", value: "{{userId}}" }]
            },
            description: "Truy vấn danh sách các bài đăng người dùng đã nhấp thả tim."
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
                user_id: "{{userId}}",
                post_id: "{{postId}}"
              }, null, 2)
            },
            url: {
              raw: "{{baseUrl}}/favorites/toggle",
              host: ["{{baseUrl}}"],
              path: ["favorites", "toggle"]
            },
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

// Write files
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
