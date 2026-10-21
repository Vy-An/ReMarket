/**
 * =============================================================================
 * FILE: backend/middleware/auth.middleware.js
 * MÔ TẢ: Middleware xử lý kiểm tra xác thực và phân quyền (Authentication & Authorization)
 * Chuẩn hóa theo kiến thức bài học Node.js / Express WEB503
 * =============================================================================
 */

/**
 * Middleware kiểm tra phân quyền Quản trị viên (Admin Access Control)
 * Dành cho các trang quản trị SSR trong routes/index.js
 */
function checkAdminAuth(req, res, next) {
  const roleCookie = req.cookies.remarket_role;
  const userCookie = req.cookies.remarket_user;
  let user = null;

  if (userCookie) {
    try {
      user = JSON.parse(decodeURIComponent(userCookie));
    } catch (e) {
      try {
        user = JSON.parse(userCookie);
      } catch (e2) {}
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

/**
 * Middleware yêu cầu người dùng phải đăng nhập trước khi tiếp tục
 */
function requireAuth(req, res, next) {
  const userCookie = req.cookies.remarket_user;
  if (!userCookie) {
    if (req.xhr || req.headers.accept?.includes('json')) {
      return res.status(401).json({ success: false, message: 'Vui lòng đăng nhập để tiếp tục.' });
    }
    return res.redirect('/auth.html');
  }
  next();
}

module.exports = {
  checkAdminAuth,
  requireAuth
};
