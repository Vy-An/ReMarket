/**
 * =============================================================================
 * FILE: backend/middleware/validate.middleware.js
 * MÔ TẢ: Kiểm tra đầu vào nhẹ, rõ ràng cho REST API (không cần thư viện ngoài)
 * =============================================================================
 */

const { sendError } = require('../utils/response');

const ALLOWED_TRADE_TYPES = ['give', 'trade', 'sell'];
const ALLOWED_CONDITION_GRADES = ['like_new', 'very_good', 'good'];

function requireFields(fields) {
  return (req, res, next) => {
    const missing = fields.filter((field) => {
      const val = req.body ? req.body[field] : undefined;
      return val === undefined || val === null || (typeof val === 'string' && !val.trim());
    });
    if (missing.length) {
      return sendError(res, `Thiếu trường bắt buộc: ${missing.join(', ')}.`, 400);
    }
    next();
  };
}

function validatePostCreate(req, res, next) {
  const { title, trade_type, condition_grade, price, reference_price } = req.body || {};

  if (!title || typeof title !== 'string' || title.trim().length < 3) {
    return sendError(res, 'Tiêu đề tin đăng phải có ít nhất 3 ký tự.', 400);
  }

  if (trade_type && !ALLOWED_TRADE_TYPES.includes(trade_type)) {
    return sendError(res, 'Hình thức trao đổi không hợp lệ (chỉ chấp nhận: give, trade, sell).', 400);
  }

  if (condition_grade && !ALLOWED_CONDITION_GRADES.includes(condition_grade)) {
    return sendError(res, 'Mức độ mới của đồ không hợp lệ (chỉ chấp nhận: like_new, very_good, good).', 400);
  }

  const effectivePrice = reference_price !== undefined ? Number(reference_price) : Number(price);
  if (!Number.isNaN(effectivePrice) && effectivePrice < 0) {
    return sendError(res, 'Giá tham khảo không thể là số âm.', 400);
  }

  next();
}

function validatePostUpdate(req, res, next) {
  const { trade_type, condition_grade, price, reference_price } = req.body || {};

  if (trade_type !== undefined && !ALLOWED_TRADE_TYPES.includes(trade_type)) {
    return sendError(res, 'Hình thức trao đổi không hợp lệ (give, trade, sell).', 400);
  }

  if (condition_grade !== undefined && !ALLOWED_CONDITION_GRADES.includes(condition_grade)) {
    return sendError(res, 'Mức độ mới của đồ không hợp lệ (like_new, very_good, good).', 400);
  }

  const effectivePrice = reference_price !== undefined ? Number(reference_price) : (price !== undefined ? Number(price) : undefined);
  if (effectivePrice !== undefined && (Number.isNaN(effectivePrice) || effectivePrice < 0)) {
    return sendError(res, 'Giá tham khảo không thể là số âm.', 400);
  }

  next();
}

module.exports = {
  ALLOWED_TRADE_TYPES,
  ALLOWED_CONDITION_GRADES,
  requireFields,
  validatePostCreate,
  validatePostUpdate
};
