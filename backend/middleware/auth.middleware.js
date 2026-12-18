/**
 * =============================================================================
 * FILE: backend/middleware/auth.middleware.js
 * MÔ TẢ: Middleware xác thực và phân quyền chuẩn REST API (JWT Bearer Token)
 * Chuẩn môn học WEB503 Node.js / Express
 * TRẢ VỀ JSON 100% - KHÔNG SỬ DỤNG VIEW / RENDER CỦA BACKEND
 * =============================================================================
 */

const jwt = require('../utils/jwt');

/**
 * 1. Middleware xác thực người dùng qua JWT Bearer Token
 * Header yêu cầu: Authorization: Bearer <token>
 */
function verifyToken(req, res, next) {
  const authHeader = req.headers.authorization;
  let token = null;

  if (authHeader && authHeader.startsWith('Bearer ')) {
    token = authHeader.substring(7).trim();
  } else if (req.headers['x-access-token']) {
    token = req.headers['x-access-token'];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Không tìm thấy token xác thực. Vui lòng đăng nhập (Thiếu Bearer Token).'
    });
  }

  const decoded = jwt.verify(token);
  if (!decoded) {
    return res.status(401).json({
      success: false,
      message: 'Token xác thực không hợp lệ hoặc đã hết hạn. Vui lòng đăng nhập lại.'
    });
  }

  // Gán thông tin user đã giải mã vào req.user
  req.user = decoded;
  next();
}

/**
 * 2. Middleware xác thực quyền Quản trị viên (Admin) qua JWT Token
 */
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

module.exports = {
  verifyToken,
  verifyAdminToken,
  // Alias tương thích để không bị lỗi nếu có router cũ gọi tên requireAuth/checkAdminAuth
  requireAuth: verifyToken,
  checkAdminAuth: verifyAdminToken
};
