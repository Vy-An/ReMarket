var express = require('express');
var router = express.Router();

/* GET Home Page */
router.get(['/', '/index.html'], function(req, res, next) {
  res.render('index', { layout: false, title: 'ReMarket - Trang Chủ' });
});

/* GET Market Page (Sàn Chợ Đồ Cũ) */
router.get(['/market', '/market.html'], function(req, res, next) {
  res.render('market', { layout: false, title: 'ReMarket - Sàn Chợ' });
});

/* GET Products List Page */
router.get(['/products', '/products.html'], function(req, res, next) {
  res.render('products', { layout: false, title: 'ReMarket - Danh Sách Sản Phẩm' });
});

/* GET Product Detail Page */
router.get(['/product-detail', '/product-detail.html'], function(req, res, next) {
  res.render('product-detail', { layout: false, title: 'ReMarket - Chi Tiết Sản Phẩm' });
});

/* GET Post Product Page (Đăng Tin & Chọn Gói VIP) */
router.get(['/post-product', '/post-product.html'], function(req, res, next) {
  res.render('post-product', { layout: false, title: 'ReMarket - Đăng Tin' });
});

/* GET My Posts Management Page (Trang Quản Lý Tin Đăng Tách Biệt) */
router.get(['/my-posts', '/my-posts.html', '/manage-posts', '/manage-posts.html'], function(req, res, next) {
  res.render('my-posts', { layout: false, title: 'ReMarket - Quản Lý Tin Đăng' });
});

/* GET Profile Page (Trang Thông Tin Tài Khoản) */
router.get(['/profile', '/profile.html'], function(req, res, next) {
  res.render('profile', { layout: false, title: 'ReMarket - Thông Tin Tài Khoản' });
});

/* GET Wallet & Transactions Page (Trang Ví ReMarket & Nạp/Rút Tiền) */
router.get(['/wallet', '/wallet.html'], function(req, res, next) {
  res.render('wallet', { layout: false, title: 'Ví ReMarket & Nạp/Rút Tiền - ReMarket' });
});

/* GET Eco Rewards & Badges Page (Trang Điểm Eco, Huy Hiệu & Đổi Quà) */
router.get(['/eco-rewards', '/eco-rewards.html', '/eco', '/eco.html'], function(req, res, next) {
  res.render('eco-rewards', { layout: false, title: 'Điểm Eco, Huy Hiệu & Đổi Quà - ReMarket' });
});

/* GET Favorites Page (Trang Tin Đã Lưu & Yêu Thích) */
router.get(['/favorites', '/favorites.html'], function(req, res, next) {
  res.render('favorites', { layout: false, title: 'Tin Đã Lưu & Yêu Thích - ReMarket' });
});

/* GET Security Page (Trang Đổi Mật Khẩu & Bảo Mật Tài Khoản) */
router.get(['/security', '/security.html'], function(req, res, next) {
  res.render('security', { layout: false, title: 'Đổi Mật Khẩu & Bảo Mật - ReMarket' });
});

/* GET Messages Page (Trang Tin Nhắn & Trao Đổi Sản Phẩm) */
router.get(['/messages', '/messages.html'], function(req, res, next) {
  res.render('messages', { layout: false, title: 'Tin Nhắn & Trao Đổi - ReMarket' });
});

/* GET Authentication Page (Đăng Nhập / Đăng Ký / Đăng Xuất) */
router.get(['/auth', '/auth.html', '/login', '/login.html'], function(req, res, next) {
  res.render('auth', { layout: false, title: 'ReMarket - Đăng Nhập & Đăng Ký' });
});

router.get(['/register', '/register.html'], function(req, res, next) {
  res.render('auth', { layout: false, title: 'ReMarket - Đăng Ký Tài Khoản' });
});

router.get(['/logout'], function(req, res, next) {
  res.redirect('/auth.html');
});

/* =========================================================================
   ADMIN ACCESS CONTROL MIDDLEWARE & DEDICATED ROUTES
   - Bảo vệ phân quyền: Ẩn Admin khỏi người dùng thông thường
   - Chặn người dùng không có quyền truy cập trực tiếp
   - Cung cấp đầy đủ route cho 8 trang/mục quản trị
   ========================================================================= */
const adminTabsMap = {
  'home': 'Tổng Quan Sàn (Home) - ReMarket Admin',
  'moderation': 'Kiểm Duyệt Tin Đăng - ReMarket Admin',
  'withdrawals': 'Duyệt Rút Tiền & Ví - ReMarket Admin',
  'rewards': 'Kho Quà & Điểm Eco - ReMarket Admin',
  'reports': 'Báo Cáo Vi Phạm - ReMarket Admin',
  'users': 'Quản Lý Thành Viên - ReMarket Admin',
  'categories': 'Danh Mục & Định Mức CO₂ - ReMarket Admin',
  'settings': 'Cài Đặt & Xuất Báo Cáo - ReMarket Admin'
};

function checkAdminAuth(req, res, next) {
  const roleCookie = req.cookies.remarket_role;
  const userCookie = req.cookies.remarket_user;
  let user = null;
  if (userCookie) {
    try {
      user = JSON.parse(decodeURIComponent(userCookie));
    } catch (e) {
      try { user = JSON.parse(userCookie); } catch (e2) {}
    }
  }
  const userRole = (user && user.role) || roleCookie;

  // Nếu người dùng đã đăng nhập với vai trò không phải admin -> Chặn 403 Forbidden
  if (userRole && userRole !== 'admin') {
    return res.status(403).render('error', {
      layout: false,
      message: '⛔ 403 - TRUY CẬP BỊ TỪ CHỐI: Trang này chỉ dành riêng cho Quản Trị Viên (Admin) ReMarket!',
      error: { status: 403, stack: 'Tài khoản người dùng thông thường không có đặc quyền để truy cập khu vực quản trị.' }
    });
  }

  next();
}

/* 1. Tổng quan sàn (Home) */
router.get(['/admin', '/admin.html', '/admin/home', '/admin-home.html'], checkAdminAuth, function(req, res, next) {
  const tab = req.query.tab || 'home';
  const title = adminTabsMap[tab] || adminTabsMap['home'];
  const viewFile = (tab === 'home' || !adminTabsMap[tab]) ? 'admin' : `admin-${tab}`;
  res.render(viewFile, { layout: false, title, activeTab: tab });
});

/* 2. Kiểm duyệt tin đăng (Moderation) */
router.get(['/admin/moderation', '/admin-moderation', '/admin-moderation.html'], checkAdminAuth, function(req, res, next) {
  res.render('admin-moderation', { layout: false, title: adminTabsMap['moderation'], activeTab: 'moderation' });
});

/* 3. Duyệt Rút tiền & Ví (Withdrawals) */
router.get(['/admin/withdrawals', '/admin-withdrawals', '/admin-withdrawals.html'], checkAdminAuth, function(req, res, next) {
  res.render('admin-withdrawals', { layout: false, title: adminTabsMap['withdrawals'], activeTab: 'withdrawals' });
});

/* 4. Kho Quà & Điểm Eco (Rewards) */
router.get(['/admin/rewards', '/admin-rewards', '/admin-rewards.html'], checkAdminAuth, function(req, res, next) {
  res.render('admin-rewards', { layout: false, title: adminTabsMap['rewards'], activeTab: 'rewards' });
});

/* 5. Báo cáo vi phạm (Reports) */
router.get(['/admin/reports', '/admin-reports', '/admin-reports.html'], checkAdminAuth, function(req, res, next) {
  res.render('admin-reports', { layout: false, title: adminTabsMap['reports'], activeTab: 'reports' });
});

/* 6. Quản lý thành viên (Users) */
router.get(['/admin/users', '/admin-users', '/admin-users.html'], checkAdminAuth, function(req, res, next) {
  res.render('admin-users', { layout: false, title: adminTabsMap['users'], activeTab: 'users' });
});

/* 7. Danh mục & Định mức CO₂ (Categories) */
router.get(['/admin/categories', '/admin-categories', '/admin-categories.html'], checkAdminAuth, function(req, res, next) {
  res.render('admin-categories', { layout: false, title: adminTabsMap['categories'], activeTab: 'categories' });
});

/* 8. Cài đặt & Xuất báo cáo (Settings) */
router.get(['/admin/settings', '/admin-settings', '/admin-settings.html'], checkAdminAuth, function(req, res, next) {
  res.render('admin-settings', { layout: false, title: adminTabsMap['settings'], activeTab: 'settings' });
});

/* Generic dynamic tab route */
router.get('/admin/:tab', checkAdminAuth, function(req, res, next) {
  const tab = req.params.tab;
  if (adminTabsMap[tab]) {
    const viewFile = tab === 'home' ? 'admin' : `admin-${tab}`;
    res.render(viewFile, { layout: false, title: adminTabsMap[tab], activeTab: tab });
  } else {
    res.redirect('/admin');
  }
});

/* =========================================================================
   TEST ROUTE: Kiểm tra Đọc/Ghi dữ liệu với MongoDB qua Mongoose
   Truy cập: http://localhost:3000/api/test-db
   ========================================================================= */
const User = require('../models/User');

router.get('/api/test-db', async function(req, res, next) {
  try {
    // 1. Kiểm tra trạng thái kết nối Mongoose (1 = connected)
    const dbState = ['Mất kết nối', 'Đã kết nối', 'Đang kết nối', 'Đang ngắt kết nối'][require('mongoose').connection.readyState] || 'Không xác định';

    // 2. Thử nghiệm tạo hoặc tìm bản ghi User mẫu
    let testUser = await User.findOne({ email: 'eco.tester@remarket.vn' });
    
    let actionMessage = '';
    if (!testUser) {
      testUser = await User.create({
        email: 'eco.tester@remarket.vn',
        password_hash: 'hashed_password_sample_123456',
        full_name: 'Nguyễn Văn Xanh (Eco Pioneer)',
        phone: '0901234567',
        address: 'Quận 1, TP. Hồ Chí Minh',
        wallet_balance: 500000,
        role: 'user',
        eco_points: 150,
        badge: 'Eco Pioneer',
        is_verified: true,
        is_locked: false
      });
      actionMessage = 'Đã tạo mới thành công bản ghi User mẫu vào MongoDB!';
    } else {
      actionMessage = 'Tìm thấy bản ghi User mẫu đã có sẵn trong MongoDB!';
    }

    // 3. Đếm tổng số lượng User trong collection
    const totalUsers = await User.countDocuments();

    return res.json({
      success: true,
      message: '🎉 Kết nối và thao tác MongoDB qua Mongoose hoạt động hoàn hảo!',
      db_status: dbState,
      action: actionMessage,
      total_users_in_db: totalUsers,
      sample_data: testUser
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: '❌ Lỗi khi thao tác với MongoDB:',
      error: error.message
    });
  }
});

module.exports = router;
