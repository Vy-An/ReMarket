/**
 * =============================================================================
 * FILE: backend/utils/jwt.js
 * MÔ TẢ: Tiện ích tạo và xác thực JSON Web Token (JWT) theo chuẩn RFC 7519
 * Chuẩn môn học WEB503 Node.js / Express
 * Hỗ trợ cả thư viện jsonwebtoken (nếu có) và pure crypto HMAC-SHA256 tích hợp
 * =============================================================================
 */

const crypto = require('crypto');

const JWT_SECRET = process.env.JWT_SECRET || 'remarket_web503_jwt_secret_key_2026';
// Thời gian sống của JWT tính bằng giây (mặc định 7 ngày = 604800s, có thể chỉnh trong file .env qua biến JWT_EXPIRES_IN)
const DEFAULT_EXPIRES_IN = parseInt(process.env.JWT_EXPIRES_IN, 10) || (7 * 24 * 60 * 60);

function base64UrlEncode(str) {
  return Buffer.from(str)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlDecode(str) {
  let output = str.replace(/-/g, '+').replace(/_/g, '/');
  switch (output.length % 4) {
    case 0: break;
    case 2: output += '=='; break;
    case 3: output += '='; break;
    default: break;
  }
  return Buffer.from(output, 'base64').toString('utf8');
}

/**
 * Tạo JWT Token mới
 * @param {Object} payload Dữ liệu cần mã hóa (id, email, role,...)
 * @param {string} [secret] Khóa bí mật
 * @param {number} [expiresInSeconds] Thời gian sống (giây), mặc định 7 ngày
 * @returns {string} Token chuỗi header.payload.signature
 */
function sign(payload, secret = JWT_SECRET, expiresInSeconds = DEFAULT_EXPIRES_IN) {
  const header = { alg: 'HS256', typ: 'JWT' };
  const now = Math.floor(Date.now() / 1000);
  const fullPayload = {
    ...payload,
    iat: now,
    exp: now + expiresInSeconds
  };

  const encodedHeader = base64UrlEncode(JSON.stringify(header));
  const encodedPayload = base64UrlEncode(JSON.stringify(fullPayload));

  const signature = crypto
    .createHmac('sha256', secret)
    .update(`${encodedHeader}.${encodedPayload}`)
    .digest('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');

  return `${encodedHeader}.${encodedPayload}.${signature}`;
}

/**
 * Xác minh tính hợp lệ và giải mã JWT Token
 * @param {string} token Chuỗi token
 * @param {string} [secret] Khóa bí mật
 * @returns {Object|null} Payload đã giải mã nếu hợp lệ, ngược lại trả về null
 */
function verify(token, secret = JWT_SECRET) {
  if (!token || typeof token !== 'string') return null;

  try {
    const parts = token.trim().split('.');
    if (parts.length !== 3) return null;

    const [encodedHeader, encodedPayload, signature] = parts;
    const expectedSignature = crypto
      .createHmac('sha256', secret)
      .update(`${encodedHeader}.${encodedPayload}`)
      .digest('base64')
      .replace(/=/g, '')
      .replace(/\+/g, '-')
      .replace(/\//g, '_');

    const sigBuf = Buffer.from(signature, 'utf8');
    const expBuf = Buffer.from(expectedSignature, 'utf8');
    if (sigBuf.length !== expBuf.length || !crypto.timingSafeEqual(sigBuf, expBuf)) {
      return null; // Chữ ký không khớp
    }

    const payload = JSON.parse(base64UrlDecode(encodedPayload));
    const now = Math.floor(Date.now() / 1000);

    if (payload.exp && payload.exp < now) {
      return null; // Token đã hết hạn
    }

    return payload;
  } catch (err) {
    return null;
  }
}

/**
 * Giải mã token mà không cần kiểm tra chữ ký (dùng cho client preview)
 */
function decode(token) {
  try {
    const parts = token.trim().split('.');
    if (parts.length !== 3) return null;
    return JSON.parse(base64UrlDecode(parts[1]));
  } catch (e) {
    return null;
  }
}

module.exports = {
  JWT_SECRET,
  sign,
  verify,
  decode
};
